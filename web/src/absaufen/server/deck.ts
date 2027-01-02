// Life on deck: jobs, loose things, pushing, carrying people, events.
import { BIG_ITEMS, CHORE_COOLDOWN, CHORE_SECONDS, EMOTE_TIME, EVENTS, ITEMS, JOB_TIME, PLAYER, type ChoreId, type EventId, type ItemId } from "../shared/balance";
import { CANS, HARBOUR, hallOf, TABLE_SOLID } from "../shared/level";
import { TOUCH } from "../shared/errands";
import { placesOn } from "../shared/guests";
import { dealStep, judge, tooLate } from "../shared/jobs";
import type { ChoreState, JobStep } from "../shared/protocol";
import type { Player, Prop } from "./base";
import { RoomThings } from "./things";

export abstract class RoomDeck extends RoomThings {
  protected abstract errandTouch(n: number): void;
  protected abstract onBuy(p: Player, id: string): void;
  protected abstract onBed(p: Player, i: number): void;
  /** Onto a chair, sofa or stool: the nearest place nobody has. Walking off is getting up. */
  private onSit(p: Player, i: number) {
    const d = this.level.decor[i]; if (!d || p.carriedBy.length || this.riding() || !this.near(p, d.x, d.y, d.z, 2.6)) return;
    const free = placesOn(d).filter((s) => ![...this.players.values()].some((q) => q !== p && Math.hypot(q.body.x - s.x, q.body.z - s.z) < 0.45 && Math.abs(q.body.y - s.y) < 0.8));
    const at = free.sort((a, b) => Math.hypot(a.x - p.body.x, a.z - p.body.z) - Math.hypot(b.x - p.body.x, b.z - p.body.z))[0];
    if (!at) return this.tell(p, "err.seat");
    this.put(p, at.x, at.y, at.z); p.yaw = d.rot + Math.PI; p.emote = "sit"; p.emoteUntil = this.now + EMOTE_TIME.sit; this.fx("sit", { pid: p.id, n: i });
  }
  // ───────────────────────── reaching for things ─────────────────────────
  protected abstract onSeat(p: Player): void;
  protected abstract onExplore(p: Player, what: string, n: number): void;
  protected onInteract(p: Player, target: string) {
    if (p.ragdollUntil > this.now || (p.carriedBy.length && !target.startsWith("player:"))) return; // from up there one can still lift the next one
    if (target === "horn" && (this.st.phase === "lobby" || this.st.phase === "harbour")) { this.fx("horn", { pid: p.id }); return; }
    const [kind, id, way] = target.split(":");
    if (kind === "buy") return this.onBuy(p, id);
    if (kind === "bed") return this.onBed(p, Number(id));
    if (kind === "wheels") return this.onWheels(p, id);
    if (kind === "take") return this.onTake(p, Number(id));
    if (kind === "cart") return this.onCart(p, Number(id));
    if (kind === "touch") { const n = Number(id), at = TOUCH[n]; if (at && this.st.phase === "harbour" && this.near(p, at.x, 0, at.z, 2.4)) { this.fx("touch", { pid: p.id, n, x: at.x, y: 1.2, z: at.z }); this.errandTouch(n); } return; }
    if (kind === "ex") return this.onExplore(p, id, Number(way ?? 0));
    if (kind === "fish") return this.onFish(p);
    if (kind === "press") return this.onSeat(p);
    if (kind === "sit") return this.onSit(p, Number(id));
    if (kind === "lift") return this.onLift(p);
    if (kind === "secret") return this.onSecret(p, id);
    if (kind === "prop") {
      if (id === "stow") return this.catchStow(p);
      const o = this.props.find((x) => x.id === id);
      if (!o || o.held || p.carrying || !this.near(p, o.x, o.y - 0.3, o.z, 2.2)) return;
      if (o.id === `helm-${p.id}`) { this.wearHelmet(p); this.fx("pickup", { pid: p.id }); return; } // your own: straight onto the head
      this.take(p, o);
    } else if (kind === "guest") this.onGuest(p, id);
    else if (kind === "popcorn") this.onSnack(p, Number(id));
    else if (kind === "player" && way === "hand") { const q = this.players.get(id); if (q && q !== p && this.near(p, q.body.x, q.body.y, q.body.z, 2)) this.onPull(p, q); }
    else if (kind === "player") this.onPerson(p, id);
    else if (kind === "bell" && this.st.phase === "round") {
      const b = this.level.bell;
      if (!this.near(p, b.x, b.y, b.z, 2.6) || this.closing) return;
      const l = this.st.levers;
      if (l.includes(p.id)) l.splice(l.indexOf(p.id), 1); else l.push(p.id);
      this.fx("bell", { pid: p.id });
      this.note(l.includes(p.id) ? "note.bellOn" : "note.bellOff", { name: p.pub.name }, "info");
      if (this.everybody(l)) this.closeEarly();
    } else if (kind === "chore" && this.st.phase === "round") {
      const c = this.st.chores.find((x) => x.id === id), spot = this.level.chores.find((x) => x.id === id);
      if (!c || !spot || c.by || c.readyAt > this.now || !this.near(p, spot.x, spot.y, spot.z, 2.4)) return;
      if (this.st.chores.some((x) => x.by === p.id)) return;
      c.by = p.id; delete c.until; this.steps.delete(p.id);
      if (way === "hold") c.until = this.now + CHORE_SECONDS[c.kind];
      else this.sendStep(p, c, dealStep(c.kind, 0, this.now + 0.4, () => this.rng.float()));
      this.fx("chore_start", { pid: p.id });
    }
  }
  protected abstract closeEarly(): void;
  protected abstract onWheels(p: Player, what: string): void;
  protected abstract onCart(p: Player, n: number): void;
  protected abstract onTake(p: Player, ride: number): void;

  protected take(p: Player, o: Prop) { o.held = p.id; p.carrying = o.id; this.fx("pickup", { pid: p.id }); this.dirty = true; }

  protected passItem(from: Player, to: Player, o: Prop) {
    if (!BIG_ITEMS.includes(o.item!) && to.pub.items.length < ITEMS.slots) { to.pub.items.push(o.item!); this.props.splice(this.props.indexOf(o), 1); }
    else if (!to.carrying) { o.held = to.id; to.carrying = o.id; }
    else return this.tell(from, "err.handsFull");
    from.carrying = ""; this.dirty = true; this.fx("pickup", { pid: to.id }); this.note("note.gave", { name: from.pub.name, other: to.pub.name, item: o.item! }, "info");
  }
  /** Hand something over, take what is held out, or pick a person up who cannot walk. */
  private onPerson(p: Player, id: string) {
    const q = this.players.get(id);
    if (!q || q === p || !this.near(p, q.body.x, q.body.y, q.body.z, 2)) return;
    const o = this.heldItem(p);
    if (o?.item) { this.passItem(p, q, o); return; }
    if (p.carrying) return;
    const offered = this.heldItem(q); // held out: whoever wants it takes it
    if (offered?.item && !this.weak(q)) { this.passItem(q, p, offered); return; }
    if (q.carriedBy.includes(p.id)) return this.drop(p);
    if (q.pub.pulledBy) this.letGo(q);
    if (!this.weak(q) && !q.carriedBy.length && (!this.st.rules.grab || this.now < q.safeUntil)) return this.tell(p, "err.walks");
    if (q.carriedBy.length >= 2) return;
    for (const c of this.players.values()) if (c.carriedBy.includes(p.id)) return; // one person at a time
    for (let c: Player | undefined = p; c; c = this.players.get(c.carriedBy[0] ?? "")) if (c === q) return; // nobody carries the one below
    if (q.carrying) this.drop(q); if (!q.carriedBy.length) { q.carriedSince = this.now; q.wriggles = 0; }
    q.carriedBy.push(p.id); q.pub.carriedBy = q.carriedBy; this.fx("pickup", { pid: p.id });
  }
  protected weak(q: Player) { return q.pub.off.includes("legs") || q.pub.asleep || q.ragdollUntil > this.now; }
  protected updateCarried() {
    // from the bottom of a stack to the top
    const depth = (q: Player, n = 0): number => (q.carriedBy.length && n < 7 ? depth(this.players.get(q.carriedBy[0]) ?? q, n + 1) : n);
    for (const q of [...this.players.values()].sort((a, b) => depth(a) - depth(b))) {
      if (!q.carriedBy.length) continue;
      if (this.now - q.carriedSince > PLAYER.carryMax && !this.weak(q)) { this.release(q); q.safeUntil = this.now + PLAYER.safe; continue; }
      const list = q.carriedBy.filter((id) => { const c = this.players.get(id); return c && (c.conn !== null || c.pub.bot) && !c.idle && c.ragdollUntil <= this.now; });
      if (!list.length) { this.release(q); continue; }
      const a = this.players.get(list[0])!, b = list[1] ? this.players.get(list[1])! : null;
      if (b && Math.hypot(a.body.x - b.body.x, a.body.z - b.body.z) > 2.6) list.pop();
      if (list.length !== q.carriedBy.length) { q.carriedBy = list; q.pub.carriedBy = list; this.dirty = true; }
      q.body.x = a.body.x - Math.sin(a.yaw) * 0.5; q.body.z = a.body.z - Math.cos(a.yaw) * 0.5; q.body.y = a.body.y + PLAYER.carryHeight;
      q.body.vx = q.body.vy = q.body.vz = 0; q.body.grounded = true;
    }
  }

  /** Whoever flies into somebody takes them along. */
  protected updateFlights() {
    for (const a of this.players.values()) {
      if (a.ragdollUntil <= this.now || a.carriedBy.length || Math.hypot(a.body.vx, a.body.vz) < 3.5) continue;
      for (const b of this.players.values()) {
        if (b === a || (b.id === a.thrownBy && a.ragdollUntil - this.now > PLAYER.ragdoll - 0.7) || b.ragdollUntil > this.now || b.carriedBy.length || this.now < b.safeUntil || Math.hypot(a.body.x - b.body.x, a.body.z - b.body.z) > 0.75 || Math.abs(a.body.y - b.body.y) > 1.4) continue;
        this.knock(b, a.body.vx * 0.6, 3, a.body.vz * 0.6, true); this.fx("bonk", { pid: b.id }); a.body.vx *= 0.4; a.body.vz *= 0.4; break;
      }
    }
  }

  // ───────────────────────── jobs ─────────────────────────
  /** what the person at a job has to do now */
  private steps = new Map<string, { id: string; step: JobStep; at: number }>();
  private sendStep(p: Player, c: ChoreState, step: JobStep, ok?: boolean) {
    this.steps.set(p.id, { id: c.id, step, at: this.now });
    if (p.conn) this.opts.send(p.conn, { t: "job", id: c.id, step: { ...step }, ok });
  }
  private stopWork(c: ChoreState, ok = false) {
    const p = this.players.get(c.by ?? "");
    if (c.by && this.steps.delete(c.by) && p?.conn) this.opts.send(p.conn, { t: "job", id: c.id, step: null, ok });
    delete c.by; delete c.until; this.dirty = true;
  }
  protected onRelease(p: Player) { for (const c of this.st.chores) if (c.by === p.id) this.stopWork(c); }

  /** One move at a job. The time comes from the person's clock, but only within what a slow line explains. */
  protected onWork(p: Player, k: number, at: number) {
    const w = this.steps.get(p.id), c = this.st.chores.find((x) => x.by === p.id);
    if (!w || !c || c.id !== w.id || p.ragdollUntil > this.now) return;
    const when = Math.max(this.now - JOB_TIME.grace, Math.min(this.now + 0.05, at)), s = w.step, r = judge(c.kind, s, k, when);
    if (!r) return;
    if (r === "more") { this.sendStep(p, c, s, true); return; }
    if (r === "slip") return this.slip(p, c, s);
    if (s.n + 1 < s.of) { this.sendStep(p, c, dealStep(c.kind, s.n + 1, this.now + (JOB_TIME.next * (c.kind === "leak" || c.kind === "safe" ? 0.5 : 1)), () => this.rng.float(), s.want), true); return; }
    this.finishJob(p, c);
  }
  /** A wrong move costs a moment, and with the glasses one of them. */
  private slip(p: Player, c: ChoreState, s: JobStep) {
    this.sendStep(p, c, { ...dealStep(c.kind, c.kind === "glasses" ? Math.max(0, s.n - 1) : s.n, this.now + JOB_TIME.slip, () => this.rng.float(), s.want), slip: this.now }, false);
  }
  private finishJob(p: Player, c: ChoreState) {
    const st = this.st, event = c.id.startsWith("event_");
    this.stopWork(c, true);
    const amount = this.pay(p, c.id === "event_leak" ? 2 : c.id === "event_safe" ? EVENTS.safePay : 0, "chore");
    st.stats.chores += 1; this.dayOf(p.id).chores++; this.spyJob(p.id);
    this.note(c.id === "event_safe" ? "note.safe" : "note.chore", { name: p.pub.name, amount, chore: c.kind }, "good");
    if (event) { this.dropEventChore(c.id); if (c.id === `event_${st.event?.id}`) delete st.event; }
    else c.readyAt = this.now + CHORE_COOLDOWN;
    this.task("chores3", (st.tasks.find((t) => t.id === "chores3")?.progress ?? 0) + 1, true);
  }
  /** A workplace that is only there during an event. It never stands in the hidden room. */
  private eventChore(id: string, kind: ChoreId, deck: number) {
    const free = this.level.spots!.filter((s) => s.deck === deck), at = free[this.rng.int(free.length)], spot = { id, kind, x: at.x, y: at.y, z: at.z, deck };
    this.dropEventChore(id);
    this.level.chores.push(spot);
    this.st.chores.push({ id, kind, readyAt: 0, at: [spot.x, spot.y, spot.z] });
    return spot;
  }
  protected dropEventChore(id: string) {
    const c = this.st.chores.find((x) => x.id === id); if (c?.by) this.stopWork(c);
    this.level.chores = this.level.chores.filter((x) => x.id !== id); this.st.chores = this.st.chores.filter((x) => x.id !== id);
  }
  /** After a restart: nobody is at work, and places of events are where they were. */
  protected settleChores() {
    for (const c of this.st.chores) { delete c.by; delete c.until; if (c.at) this.level.chores.push({ id: c.id, kind: c.kind, x: c.at[0], y: c.at[1], z: c.at[2], deck: hallOf(c.at[1]) }); }
  }

  protected updateChores() {
    for (const c of [...this.st.chores]) {
      if (!c.by) continue;
      const p = this.players.get(c.by), spot = this.level.chores.find((x) => x.id === c.id), w = this.steps.get(c.by);
      if (!p || !spot || p.conn === null || !this.near(p, spot.x, spot.y, spot.z, 2.8) || (!c.until && (!w || this.now - w.at > JOB_TIME.idle))) { this.stopWork(c); continue; }
      if (c.until) { if (this.now >= c.until) this.finishJob(p, c); }
      else if (tooLate(c.kind, w!.step, this.now)) this.slip(p, c, w!.step);
    }
  }

  // ───────────────────────── throwing and pushing ─────────────────────────
  protected onThrow(p: Player, yaw: number, pitch: number, soft: boolean) {
    for (const q of this.players.values()) if (q.carriedBy.includes(p.id)) { this.release(q, soft ? 0 : PLAYER.throwFriend, yaw); if (!soft) { q.thrownBy = p.id; q.ragdollUntil = this.now + PLAYER.ragdoll; q.safeUntil = q.ragdollUntil + PLAYER.safe; this.scorer = p.id; this.fx("tumble", { pid: q.id }); } this.fx("throw", { pid: p.id }); return; }
    const o = this.heldItem(p);
    if (!o) return;
    const speed = soft ? 1 : 9;
    o.held = ""; p.carrying = "";
    o.vx = -Math.sin(yaw) * Math.cos(pitch) * speed; o.vz = -Math.cos(yaw) * Math.cos(pitch) * speed; o.vy = soft ? 0 : Math.sin(pitch) * speed + 2;
    this.scorer = p.id; if (o.kind === "guest") this.guestThrown(p, o);
    this.fx(soft ? "putdown" : "throw", { pid: p.id });
  }

  protected onPush(p: Player, yaw: number, force = 7) {
    if (p.ragdollUntil > this.now || p.carriedBy.length) return;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), reach = force > 7 ? 2.4 : 1.7;
    let hit = false;
    for (const q of this.players.values()) {
      if (q === p || q.carriedBy.length) continue;
      const dx = q.body.x - p.body.x, dz = q.body.z - p.body.z, d = Math.hypot(dx, dz);
      if (d > reach || Math.abs(q.body.y - p.body.y) > 1.2 || (dx * fx + dz * fz) / (d || 1) < 0.4) continue;
      this.knock(q, fx * force, force > 7 ? 6.2 : 2.5, fz * force, force > 7 || (p.input.run && this.rng.float() < 0.6));
      this.fx(force > 7 ? "whack" : "push", { pid: q.id }); hit = true;
      if (force <= 7) return;
    }
    if (!hit) hit = this.pushGuest(p, fx, fz, reach, force);
    // nobody in the way, but a table: somebody bangs on it
    if (!hit && force <= 7) { const t = this.level.tables.find((t) => { const [hx, hz, dz] = TABLE_SOLID[t.game], ex = p.body.x + fx * 0.9 - t.x, ez = p.body.z + fz * 0.9 - (t.z + dz); return Math.abs(t.y - p.body.y) < 1.2 && Math.abs(ex) < hx + 0.3 && Math.abs(ez) < hz + 0.3; }); if (t) this.fx("bang", { table: t.id, pid: p.id }); }
    if (force > 7) for (const o of this.props) if (!o.held && Math.hypot(o.x - p.body.x, o.z - p.body.z) < reach && Math.abs(o.y - p.body.y) < 1.6) { o.vx = fx * force; o.vz = fz * force; o.vy = 5; o.still = 0; this.scorer = p.id; hit = true; }
    if (force > 7 && !hit) this.fx("throw", { pid: p.id });
  }

  protected aimTarget(p: Player, yaw: number, range: number): Player | undefined {
    let best: Player | undefined, score = 0.8;
    for (const q of this.players.values()) {
      if (q === p) continue;
      const dx = q.body.x - p.body.x, dz = q.body.z - p.body.z, d = Math.hypot(dx, dz);
      if (d > range || Math.abs(q.body.y - p.body.y) > 2.5) continue;
      const dot = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (d || 1);
      if (dot > score) { score = dot; best = q; }
    }
    return best;
  }

  // ───────────────────────── events ─────────────────────────
  protected hatsBackAt = 0;
  protected startEvent(id: EventId) {
    const st = this.st;
    st.event = { id, until: this.now + EVENTS[id], from: this.now };
    const wet = this.water() > 1, halls = this.level.halls, hall = wet && halls > 1 ? 1 + this.rng.int(halls - 1) : this.rng.int(halls);
    if (id === "leak" || id === "safe") {
      const at = this.eventChore(`event_${id}`, id, hall); st.event.deck = at.deck;
      this.fx(`${id}_at`, { x: at.x, y: at.y, z: at.z });
    }
    if (id === "jellies") st.event.deck = hall;
    if (id === "stowaway") this.hideStow();
    if (id === "seagull") {
      for (const p of this.players.values()) if (p.pub.hat) { p.pub.hat = false; if (++p.robbed === 2) this.feat("gull2", p.id); }
      this.hatsBackAt = this.now + EVENTS.hatsBack;
    }
    let game = "";
    if (id === "happy") {
      // only tables that can really be used until the hour is over
      const t = this.level.tables.filter((x) => this.dry(x) && x.game !== "allin");
      const pick = t[this.rng.int(t.length)]; game = pick.game;
      st.happyGame = pick.id; st.happyUntil = st.event.until;
    }
    if (id === "moray") {
      const t = this.level.tables.filter((x) => this.dry(x) && x.game !== "allin" && x.id !== st.happyGame), pick = t[this.rng.int(t.length)]; game = pick.game;
      st.event.table = pick.id; st.event.deck = pick.deck;
    }
    this.note(`event.${id}`, { ...(game ? { game } : {}), ...(st.event.deck !== undefined ? { deck: st.event.deck + 1 } : {}) }, "info");
    this.fx(`event_${id}`);
    if (id === "tilt") for (const o of this.props) { o.vx += 2.5; o.vy += 1; }
    this.dirty = true;
  }

  // ───────────────────────── the pier ─────────────────────────
  // ───────────────────────── the toys of the harbour ─────────────────────────
  private lines = new Map<string, { bite: number; told: boolean }>();
  private gullAt = 0;
  private hatBack: { id: string; at: number }[] = [];
  private cleared = false;
  /** Fishing: cast, wait for the float to dip, pull in time. When it bites and what hangs on it is decided here. */
  private onFish(p: Player) {
    const s = HARBOUR.fishing;
    if (this.st.phase !== "harbour" || !this.near(p, s.x, 0, s.z, 3)) return;
    const line = this.lines.get(p.id);
    if (!line) { this.lines.set(p.id, { bite: this.now + 2 + this.rng.int(300) / 100, told: false }); this.fx("cast", { pid: p.id }); return; }
    this.lines.delete(p.id); this.fx("reel", { pid: p.id });
    if (this.now < line.bite) this.tell(p, "note.fishEarly", "info"); else this.note(`note.fish${this.rng.int(4)}`, { name: p.pub.name }, "good");
  }
  protected updateToys() {
    for (const [id, line] of this.lines) {
      const p = this.players.get(id), s = HARBOUR.fishing;
      if (p && this.near(p, s.x, 0, s.z, 4) && this.now <= line.bite + 1.8) { if (!line.told && this.now >= line.bite) { line.told = true; this.fx("bite", { pid: id }); } continue; }
      this.lines.delete(id); this.fx("reel", { pid: id }); if (p && line.told) this.tell(p, "note.fishGone", "info");
    }
    if (this.cansAt) {
      const cans = this.props.filter((o) => o.kind === "can"), home = (o: typeof cans[number]) => { const c = CANS[Number(o.id.slice(3))]; return Math.hypot(o.x - c.x, o.y - c.y, o.z - c.z) < 0.15; };
      if (!this.cleared && !cans.some((o) => home(o))) { this.cleared = true; this.note("note.cans", {}, "good"); }
      if (this.now >= this.cansAt) { this.cansAt = 0; this.cleared = false; for (const o of cans) { const c = CANS[Number(o.id.slice(3))]; if (!o.held) Object.assign(o, c, { vx: 0, vy: 0, vz: 0, still: 0 }); } }
    }
    // a gull takes the hat of somebody who stands about, and brings it back when she is bored with it
    this.hatBack = this.hatBack.filter((h) => { if (this.now < h.at) return true; const p = this.players.get(h.id); if (p) { p.pub.hat = true; this.dirty = true; } return false; });
    // no dice here: the order of the random numbers decides cards and wheels and must not depend on who stands about
    if (!this.gullAt || this.gullAt > this.now + 60) this.gullAt = this.now + 32;
    if (this.now < this.gullAt) return;
    this.gullAt = this.now + 41;
    const idle = [...this.players.values()].filter((p) => p.pub.hat && !p.pub.bot && !this.st.sports?.some((m) => m.phase !== "wait" && m.seats.some((s) => s.pid === p.id)) && Math.hypot(p.body.vx, p.body.vz) < 0.5 && p.body.y < 4);
    if (!idle.length) return;
    const p = idle[Math.floor(this.now * 7) % idle.length]; p.pub.hat = false; this.hatBack.push({ id: p.id, at: this.now + 12 }); this.dirty = true;
    this.fx("gull_hat", { pid: p.id, x: p.body.x, y: p.body.y, z: p.body.z }); this.note("note.gull", { name: p.pub.name }, "info");
  }

  /** Seesaw: whoever lands on one end throws the other end up. */
  protected updateSeesaw(landed: Player[]) {
    const s = HARBOUR.seesaw;
    for (const p of landed) {
      if (Math.abs(p.body.z - s.z) > 0.6 || Math.abs(p.body.x - s.x) > s.half) continue;
      for (const q of this.players.values()) if (q !== p && Math.abs(q.body.z - s.z) < 0.6 && (q.body.x - s.x) * (p.body.x - s.x) < 0 && Math.abs(q.body.x - s.x) < s.half && q.body.grounded) { this.knock(q, 0, 7.5, 0, false); this.fx("seesaw", { pid: q.id }); }
    }
  }
  /** Things nobody took along are collected by the smuggler and delivered again. */
  protected collectItems() {
    for (const o of this.props) if (o.item) this.st.orders.push(o.item as ItemId);
    for (const p of this.players.values()) p.carrying = "";
    this.setProps([]);
  }
}
