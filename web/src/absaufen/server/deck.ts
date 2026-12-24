// Life on deck: jobs, loose things, pushing, carrying people, events.
import { BIG_ITEMS, CHORE_COOLDOWN, CHORE_SECONDS, EVENTS, ITEMS, JOB_TIME, PLAYER, type ChoreId, type EventId, type ItemId } from "../shared/balance";
import { HALL_X, HALL_Z, HARBOUR, hallOf, hallY } from "../shared/level";
import { groundAt } from "../shared/movement";
import { dealStep, judge, tooLate } from "../shared/jobs";
import type { ChoreState, JobStep } from "../shared/protocol";
import { DT, type Player, type Prop } from "./base";
import { RoomCrowd } from "./crowd";

export abstract class RoomDeck extends RoomCrowd {
  protected scorer = "";
  private hoopAt = new Map<string, number>();
  /** Loose things to throw, in the doorways where no furniture stands. */
  protected roundProps(): Prop[] {
    const out: Prop[] = [];
    for (let h = 0; h < this.level.halls; h++) for (const [i, kind] of (["bottle", "crate", "ball", "bottle", "crate"] as const).entries())
      out.push(this.prop(kind, (i % 2 ? 1 : -1) * (1.6 + this.rng.float()), hallY(h) + 0.4, 6 - i * 3, `${kind}${h}${i}`));
    return out;
  }

  // ───────────────────────── reaching for things ─────────────────────────
  protected abstract onSeat(p: Player): void;
  protected onInteract(p: Player, target: string) {
    if (p.ragdollUntil > this.now || (p.carriedBy.length && !target.startsWith("player:"))) return; // from up there one can still lift the next one
    if (target === "horn" && (this.st.phase === "lobby" || this.st.phase === "harbour")) { this.fx("horn", { pid: p.id }); return; }
    const [kind, id, way] = target.split(":");
    if (kind === "press") return this.onSeat(p);
    if (kind === "lift") return this.onLift(p);
    if (kind === "secret") return this.onSecret(p, id);
    if (kind === "prop") {
      if (id === "stow") return this.catchStow(p);
      const o = this.props.find((x) => x.id === id);
      if (!o || o.held || p.carrying || !this.near(p, o.x, o.y - 0.3, o.z, 2.2)) return;
      this.take(p, o);
    } else if (kind === "guest") this.onGuest(p, id);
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

  protected take(p: Player, o: Prop) { o.held = p.id; p.carrying = o.id; this.fx("pickup", { pid: p.id }); this.dirty = true; }

  private passItem(from: Player, to: Player, o: Prop) {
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
      const list = q.carriedBy.filter((id) => { const c = this.players.get(id); return c && c.conn !== null && !c.idle && c.ragdollUntil <= this.now; });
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
    st.stats.chores += 1; this.dayOf(p.id).chores++;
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
      this.knock(q, fx * force, force > 7 ? 5 : 2.5, fz * force, force > 7 || (p.input.run && this.rng.float() < 0.6));
      this.fx("push", { pid: q.id }); hit = true;
      if (force <= 7) return;
    }
    if (!hit) hit = this.pushGuest(p, fx, fz, reach, force);
    if (force > 7) for (const o of this.props) if (!o.held && Math.hypot(o.x - p.body.x, o.z - p.body.z) < reach && Math.abs(o.y - p.body.y) < 1.6) { o.vx = fx * force; o.vz = fz * force; o.vy = 5; this.scorer = p.id; hit = true; }
    if (force > 7) this.fx(hit ? "bonk" : "throw", { pid: p.id });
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

  // ───────────────────────── loose things ─────────────────────────
  protected updateProps() {
    const harbour = this.st.phase === "harbour";
    for (const o of this.props) {
      if (o.held) {
        const p = this.players.get(o.held);
        if (!p) { o.held = ""; continue; }
        o.x = p.body.x - Math.sin(p.yaw) * 0.8; o.z = p.body.z - Math.cos(p.yaw) * 0.8; o.y = p.body.y + 1.0;
        o.vx = o.vy = o.vz = 0;
        continue;
      }
      const water = this.water(hallOf(o.y)), floating = water > o.y - 0.1;
      if (floating) { o.vy += (water - o.y) * 12 * DT; o.vy *= 0.92; o.vx *= 0.98; o.vz *= 0.98; }
      o.vy -= (floating ? 2 : 14) * DT;
      const speed = Math.hypot(o.vx, o.vz);
      if (speed > 5.5) for (const q of this.players.values()) {
        if (Math.hypot(q.body.x - o.x, q.body.z - o.z) < 0.55 && o.y - q.body.y > 0 && o.y - q.body.y < 1.8 && q.carrying !== o.id && q.ragdollUntil < this.now - 1 && !q.carriedBy.length && (q.body.x - o.x) * o.vx + (q.body.z - o.z) * o.vz > 0) {
          this.knock(q, o.vx * 0.5, 3, o.vz * 0.5, true); o.vx *= -0.3; o.vz *= -0.3; this.fx("bonk", { pid: q.id });
        }
      }
      const nx = o.x + o.vx * DT, nz = o.z + o.vz * DT;
      if (this.level.walls.some((w) => !w.off && nx > w.x0 - 0.2 && nx < w.x1 + 0.2 && nz > w.z0 - 0.2 && nz < w.z1 + 0.2 && o.y > w.y0 && o.y < w.y1)) { o.vx *= -0.5; o.vz *= -0.5; }
      else { o.x = nx; o.z = nz; }
      const prevY = o.y;
      o.y += o.vy * DT;
      if (harbour) this.hoop(o, prevY);
      const floor = Math.max(hallY(hallOf(prevY)) - 0.2, groundAt(this.level, o.x, o.z, prevY - 0.4));
      if (o.y < floor + 0.2) { o.y = floor + 0.2; o.vy = Math.abs(o.vy) > 2 ? -o.vy * (o.kind === "ball" ? 0.62 : 0.4) : 0; o.vx *= 0.9; o.vz *= 0.9; }
      // nothing ever gets lost outside the walls
      const half = harbour ? HARBOUR.half : null;
      if (half && (Math.abs(o.x) > half.x || Math.abs(o.z) > half.z + 2.6)) { o.x = o.z = 0; o.y = 1; o.vx = o.vy = o.vz = 0; }
      if (o.y < -2 || Math.abs(o.x) > HALL_X || Math.abs(o.z) > HALL_Z + 0.2) { const s = this.level.spawn; o.x = s.x; o.y = s.y + 1; o.z = s.z - 1; o.vx = o.vy = o.vz = 0; }
      // walking into the ball kicks it
      if (o.kind === "ball") for (const q of this.players.values()) {
        const dx = o.x - q.body.x, dz = o.z - q.body.z, d = Math.hypot(dx, dz);
        if (d < 0.65 && Math.abs(o.y - q.body.y) < 1.2) { o.vx = (dx / (d || 1)) * 4.5; o.vz = (dz / (d || 1)) * 4.5; o.vy = 2.5; this.scorer = q.id; }
      }
    }
  }
  private hoop(o: Prop, prevY: number) {
    const h = HARBOUR.hoop;
    if (prevY <= h.y || o.y > h.y || Math.hypot(o.x - h.x, o.z - h.z) > h.r || (this.hoopAt.get(o.id) ?? 0) > this.now) return;
    this.hoopAt.set(o.id, this.now + 1);
    this.st.hoops++; this.st.bestHoops = Math.max(this.st.bestHoops, this.st.hoops);
    this.fx("hoop", { pid: this.scorer, n: this.st.hoops, x: h.x, y: h.y, z: h.z }); this.dirty = true;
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
    this.props = [];
  }
}
