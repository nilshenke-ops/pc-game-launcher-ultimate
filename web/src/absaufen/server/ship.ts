// What the ship itself does: the passenger lift, the hidden room, and visitors that come with an event.
import { plainBill, CRATE, EVENTS, FLOOD, LIFT, SECRET, bonusPay, wageNow, ITEMS, type ItemId } from "../shared/balance";
import { CABIN, hallOf, hallY, inCabin, setGates, type LiftState } from "../shared/level";
import { newBody, stepBody, type Body } from "../shared/movement";
import { jellies } from "../shared/jobs";
import { DT, type Player } from "./base";
import { RoomHands } from "./hands";

export abstract class RoomShip extends RoomHands {
  // ───────────────────────── lift ─────────────────────────
  protected gates() { setGates(this.level, this.st.lift, !!this.st.secret?.by, this.now); }
  private depart(l: LiftState, to: number) {
    l.to = to; l.closeAt = this.now + LIFT.close; delete l.next;
    this.fx("lift_call", { n: l.deck }); this.dirty = true;
  }
  /** Inside: one floor further with every press, all round. Outside: it comes to you. */
  protected onLift(p: Player) {
    const l = this.st.lift, b = p.body;
    if (!l || !this.level.doors) return;
    const inside = [0, 1, 2, 3].find((d) => inCabin(b.x, b.y, b.z, d)), n = this.level.halls;
    if (inside !== undefined) {
      if (l.closeAt === undefined) this.depart(l, (l.deck + 1) % n); // with one hall only it closes, plays its tune and opens again
      else if (this.now < l.closeAt && n > 1) { l.to = (l.to! + 1) % n; if (l.to === l.deck) l.to = (l.to + 1) % n; this.fx("lift_call", { n: l.deck }); this.dirty = true; }
      return;
    }
    const deck = hallOf(b.y);
    if (deck >= n || !this.near(p, 0, hallY(deck), CABIN.z0 - 0.4, 3)) return;
    if (l.closeAt === undefined && l.deck === deck) return;
    this.fx("lift_call", { n: deck });
    if (l.closeAt === undefined && (l.restUntil ?? 0) <= this.now) this.depart(l, deck); else if (l.to !== deck) { l.next = deck; this.dirty = true; }
  }
  protected updateLift() {
    const l = this.st.lift;
    if (!l) return;
    if (l.closeAt === undefined) { if (l.next !== undefined && (l.restUntil ?? 0) <= this.now) { if (l.next === l.deck) { delete l.next; this.dirty = true; } else this.depart(l, l.next); } this.gates(); return; }
    if (l.shiftAt === undefined && this.now >= l.closeAt) {
      // the doors shut now: whoever stands in the frame is pushed out by the wall, things are put inside
      l.shiftAt = this.now + LIFT.start + LIFT.perDeck * Math.abs(l.to! - l.deck); l.openAt = l.shiftAt + LIFT.stop;
      const y = hallY(l.deck), d = this.level.doors![l.deck];
      for (const o of this.props) if (!o.held && o.y > y - 0.3 && o.y < y + 2.9 && Math.abs(o.x) < 1.35 && o.z > d.z0 - 0.25 && o.z < d.z1 + 0.25) { o.z = d.z1 + 0.35; o.x = Math.max(-0.85, Math.min(0.85, o.x)); o.vx = o.vz = 0; }
      this.fx("lift_go", { n: l.deck, to: String(l.to) }); this.dirty = true;
    }
    if (l.shiftAt !== undefined && l.deck !== l.to && this.now >= l.shiftAt) {
      const from = l.deck, dy = hallY(l.to!) - hallY(from);
      for (const p of this.players.values()) if (inCabin(p.body.x, p.body.y, p.body.z, from)) p.body.y += dy;
      for (const o of this.props) if (!o.held && inCabin(o.x, o.y, o.z, from)) o.y += dy;
      if (this.stow && inCabin(this.stow.x, this.stow.y, this.stow.z, from)) this.stow.y += dy;
      l.deck = l.to!; this.dirty = true;
    }
    if (l.openAt !== undefined && this.now >= l.openAt) {
      delete l.to; delete l.closeAt; delete l.shiftAt; delete l.openAt; l.restUntil = this.now + LIFT.stay;
      this.fx("lift_open", { n: l.deck }); this.dirty = true;
    }
    this.gates();
  }
  /** After a restart the lift stands with open doors wherever its people are. */
  protected settleLift() { const l = this.st.lift; if (l) this.st.lift = { deck: l.deck }; this.gates(); }

  // ───────────────────────── hidden room ─────────────────────────
  protected onSecret(p: Player, what: string) {
    const s = this.level.secret, st = this.st;
    if (!s || !st.secret || (st.phase !== "round" && st.phase !== "briefing")) return;
    if (what === "wall") {
      if (st.secret.by || !this.near(p, s.clue.x, s.clue.y, s.clue.z, 2.4)) return;
      st.secret.by = p.id; this.gates(); this.fx("secret", { pid: p.id, x: s.clue.x, y: s.clue.y, z: s.clue.z }); this.note("note.secret", { name: p.pub.name }, "good"); this.dirty = true;
    } else if (what === "chest" && st.secret.by && !st.secret.took && st.phase === "round" && this.near(p, s.chest.x, s.chest.y, s.chest.z, 2)) {
      const r = this.rng.float(), c = SECRET.chance, name = p.pub.name;
      st.secret.took = p.id;
      if (r < c.chips) {
        const n = this.pay(p, SECRET.chips, "secret"); st.secret.what = "chips"; st.secret.n = n; this.note("note.secretChips", { name, amount: n }, "good");
      } else if (r < c.chips + c.mark) {
        this.bonusMark(SECRET.marks); st.secret.what = "mark"; st.secret.n = SECRET.marks; this.note("note.secretMark", { name, n: SECRET.marks }, "good");
      } else { const item = this.fromCrate(); this.giveItem(p, item); st.secret.what = "item"; this.note("note.secretItem", { name, item }, "good"); }
      this.fx("hoard", { pid: p.id, x: s.chest.x, y: s.chest.y, z: s.chest.z }); this.dirty = true;
    }
  }
  /** Marks found on the way count as side work on payday. */
  protected bonusMark(n: number) { this.addMarks(n); this.taskMarks += n; }
  /** The wage of an ordinary job (`times` 0), or so many shares of the bonus pay. */
  protected pay(p: Player, times: number, reason: string): number {
    const st = this.st, n = times ? Math.round(bonusPay(plainBill(st.bill, st.rules), st.round, st.rules.difficulty, this.crew) * times) : wageNow(st);
    if (!times) st.jobs++;
    this.book(p.id, reason, n); this.tally(p.id, n, "job"); st.sums[p.id] = (st.sums[p.id] ?? 0) + n; this.fx("coin", { pid: p.id });
    return n;
  }
  protected fromCrate(): ItemId {
    let n = this.rng.int(CRATE.reduce((a, [, w]) => a + w, 0));
    for (const [id, w] of CRATE) if ((n -= w) < 0) return id;
    return CRATE[0][0];
  }
  protected giveItem(p: Player, item: ItemId) { if (p.pub.items.length < ITEMS.slots) p.pub.items.push(item); else this.itemProp(item, p.body.x, p.body.y + 0.5, p.body.z); }

  // ───────────────────────── water ─────────────────────────
  private warned = false;
  protected resetWarning() { this.warned = false; }
  /** Says in good time that the tables of the lowest deck close. */
  protected warnFlood(left: number, at: number) {
    if (left > at + FLOOD.warn) this.warned = false; // the hourglass turned the time back
    else if (!this.warned && left > at) { this.warned = true; this.note(this.tide ? "note.floodSoonTide" : "note.floodSoon", { seconds: Math.round(left - at) }, "bad"); this.fx("flood_warn"); }
  }

  // ───────────────────────── visitors ─────────────────────────
  /** the walking suitcase */
  protected stow: Body | null = null;
  private stowYaw = 0; private stowSeq = 0; private stowTurn = 0;
  private stung = new Map<string, number>();
  protected hideStow() {
    const m = this.level.zones.filter((x) => x.y === hallY(x.deck)), r = m[this.rng.int(m.length)];
    this.stow = newBody(r.x, r.y, r.z); this.stowYaw = this.rng.float() * 6.28; this.stowTurn = 0;
  }
  protected clearVisitors() { this.stow = null; this.stung.clear(); }
  protected stowRow(): [string, string, number, number, number, string] | null { const b = this.stow, r = (v: number) => Math.round(v * 100) / 100; return b && ["stow", "suitcase", r(b.x), r(b.y), r(b.z), ""]; }
  protected catchStow(p: Player) {
    const b = this.stow;
    if (!b || this.st.event?.id !== "stowaway" || !this.near(p, b.x, b.y, b.z, 2.2)) return;
    this.stow = null; delete this.st.event;
    this.note("note.stowCaught", { name: p.pub.name, amount: this.pay(p, EVENTS.stowPay, "fare") }, "good");
    this.fx("stow_caught", { pid: p.id, x: b.x, y: b.y, z: b.z }); this.dirty = true;
  }
  protected updateVisitors() {
    const ev = this.st.event;
    if (ev?.id === "jellies") {
      const list = jellies(ev.from, ev.deck!, EVENTS.jellyCount, this.now);
      for (const p of this.players.values()) {
        const b = p.body;
        if (p.carriedBy.length || (this.stung.get(p.id) ?? 0) > this.now || !list.some((j) => Math.hypot(j.x - b.x, j.z - b.z) < 0.75 && j.y - b.y > -0.3 && j.y - b.y < 1.9)) continue;
        this.stung.set(p.id, this.now + EVENTS.jellyRest); p.floatUntil = Math.max(p.floatUntil, this.now + EVENTS.jellyLift); this.fx("sting", { pid: p.id });
      }
    }
    const b = this.stow;
    if (!b || ev?.id !== "stowaway") { this.stow = null; return; }
    // walks about, runs from people, and turns round whenever something is in its way
    let fear = 99, fx = 0, fz = 0;
    for (const p of this.players.values()) { const dx = b.x - p.body.x, dz = b.z - p.body.z, d = Math.hypot(dx, dz); if (Math.abs(p.body.y - b.y) < 1.5 && d < fear) { fear = d; fx = dx; fz = dz; } }
    const blocked = Math.hypot(b.vx, b.vz) < 1, edge = Math.abs(b.z) > 13.6;
    if (this.now > this.stowTurn && (blocked || edge || fear < 4.5 || this.rng.float() < 0.01)) {
      this.stowTurn = this.now + (blocked || edge ? 0.7 : 0.35);
      const away = Math.atan2(-fx, -fz);
      this.stowYaw = edge ? (b.z > 0 ? 0 : Math.PI) + (this.rng.float() - 0.5) * 1.4 : blocked ? this.stowYaw + 1.2 + this.rng.float() * 2.4 : fear < 4.5 ? away + (this.rng.float() - 0.5) * 0.9 : this.stowYaw + (this.rng.float() - 0.5) * 1.5;
    }
    const was = { x: b.x, y: b.y, z: b.z };
    stepBody(this.level, b, { seq: ++this.stowSeq, mx: 0, mz: fear < 4.5 ? 0.8 : 0.55, yaw: this.stowYaw, run: fear < 4.5, jump: false, crouch: false }, { water: this.water(hallOf(b.y)), boots: true, frozen: false, float: false }, DT);
    // a suitcase does not do steps: at the edge of a sunken plaza it turns round
    if (b.y < hallY(hallOf(was.y)) - 0.05) { Object.assign(b, was, { vx: 0, vy: 0, vz: 0 }); this.stowTurn = this.now; }
  }
}
