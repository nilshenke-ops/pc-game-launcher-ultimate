// Loose things: throwing, stacking, kicking, snacks, helmets that come off, and walking hand in hand.
import { PLAYER } from "../shared/balance";
import { type Level, HALL_X, HALL_Z, HARBOUR, hallOf, hallY, TOPS, PIT } from "../shared/level";
import { groundAt } from "../shared/movement";
import { rideAt, rideGround, ridePose } from "../shared/rides";
import type { Pose } from "../shared/wreck";
import { BITE_PAUSE, EMPTY, HEALS, isEmpty, lookOf, isSnack, LITTER, SNACK_MAX, SNACKS, snackFrom, thingOf, type SnackId } from "../shared/things";
import type { PropRow } from "../shared/protocol";
import { DT, type Player, type Prop } from "./base";
import { RoomCrowd } from "./crowd";

const RIDE_A: Pose = { x: 0, y: 0, z: 0, on: true }, RIDE_B: Pose = { x: 0, y: 0, z: 0, on: true };
export abstract class RoomThings extends RoomCrowd {
  protected scorer = "";
  private hoopAt = new Map<string, number>();
  private swings: { p: Player; at: number; yaw: number; force: number }[] = [];
  protected abstract onPush(p: Player, yaw: number, force?: number): void;

  /** Things to throw about: on free floor, and glasses on every table top without a game. */
  protected roundProps(): Prop[] {
    const out: Prop[] = [], l = this.level, clear = (x: number, z: number, y: number) => !l.walls.some((w) => !w.off && x > w.x0 - 0.5 && x < w.x1 + 0.5 && z > w.z0 - 0.5 && z < w.z1 + 0.5 && w.y0 < y + 1.2 && w.y1 > y + 0.05) && Math.abs(groundAt(l, x, z, y + 0.3) - y) < 0.05;
    for (let h = 0; h < l.halls; h++) {
      const y = hallY(h);
      for (const [i, kind] of LITTER[h].entries()) {
        let x = (i % 2 ? 1 : -1) * 1.8, z = 5 - i * 1.6;
        for (let k = 0; k < 40; k++) { const a = (this.rng.float() * 2 - 1) * (HALL_X - 2), b = (this.rng.float() * 2 - 1) * (HALL_Z - 3); if (clear(a, b, y) && Math.hypot(a, b - l.spawn.z) > 2.5 && !l.tables.some((t) => t.deck === h && Math.abs(a - t.x) < 2.6 && b > t.z && b < t.z + 3.4)) { /* never in front of a table: a chair there hides it */ x = a; z = b; break; } }
        out.push(this.prop(kind, x, y + 0.2, z, `${kind}${h}${i}`));
      }
      let n = 0;
      for (const d of l.decor) if (n < 4 && Math.abs(d.y - y) < 0.1 && ["bar_counter", "side_table", "buffet"].includes(d.model)) out.push(this.prop("glass", d.x + (n % 2 ? 0.12 : -0.12), d.y + TOPS[d.model] + 0.2, d.z, `glass${h}${n++}`));
    }
    return out;
  }

  /** A new place, new things: helmets are back on and nobody holds hands. */
  protected setProps(list: Prop[]) { this.props = list; this.sentProps.clear(); this.fullAt = 0; for (const p of this.players.values()) { p.carrying = ""; p.pub.bare = undefined; p.pub.pulledBy = undefined; } }
  private sentProps = new Map<string, string>(); protected fullAt = 0;
  /** Only what has moved since the last time; once a second all of them. */
  protected propRows(): { o: PropRow[]; all?: true } {
    const r = (v: number) => Math.round(v * 100) / 100, all = this.now >= this.fullAt, o: PropRow[] = [];
    if (all) { this.fullAt = this.now + 1; this.sentProps.clear(); }
    for (const q of this.props) { const row: PropRow = [q.id, isSnack(q.kind) && q.left !== undefined ? lookOf(q.kind, q.left) : q.kind, r(q.x), r(q.y), r(q.z), q.held], key = row.join(); if (this.sentProps.get(q.id) === key) continue; this.sentProps.set(q.id, key); o.push(row); }
    return all ? { o, all } : { o };
  }

  // ───────────────────────── snacks and helmets ─────────────────────────
  private bitAt = new WeakMap<Player, number>();
  /** Popcorn from the cart, lemonade from the counter, a pretzel from the buffet: free, one thing in the hands at a time. */
  protected onSnack(p: Player, i: number) {
    const d = this.level.decor[i], kind = d && snackFrom(d.model);
    this.dropEmpty(p); if (!d || !kind || p.carrying || !this.near(p, d.x, d.y, d.z, 2.4)) return;
    this.serve(p, kind);
  }
  /** An empty bag in the hands is never in the way of the next one. */
  protected dropEmpty(p: Player) { const o = this.props.find((x) => x.id === p.carrying); if (o && isEmpty(o.kind)) { o.held = ""; o.at = undefined; o.still = 0; p.carrying = ""; } }
  /** A portion straight into the hands, or in front of the feet when they are full. */
  protected serve(p: Player, kind: SnackId) {
    const lying = this.props.filter((o) => isSnack(o.kind) && o.kind !== "glass");
    if (lying.length >= SNACK_MAX) { const old = lying.find((o) => !o.held); if (!old) return; this.props.splice(this.props.indexOf(old), 1); }
    const o = this.prop(kind, p.body.x, p.body.y + 1, p.body.z); o.left = SNACKS[kind].bites; this.props.push(o);
    if (!p.carrying) { o.held = p.id; p.carrying = o.id; } this.dirty = true; this.fx(kind === "popbag" ? "popcorn" : "pickup", { pid: p.id, n: 1 });
  }
  /** One bite or sip of what is in your hands; after the last one it is gone. */
  protected onConsume(p: Player) {
    const o = this.heldItem(p);
    if (o?.kind === "squeaky" && p.ragdollUntil <= this.now && this.now >= (this.bitAt.get(p) ?? 0)) { this.bitAt.set(p, this.now + 0.3); this.fx("squeak", { pid: p.id, x: o.x, y: o.y, z: o.z }); return; }
    if (!o || !isSnack(o.kind) || p.ragdollUntil > this.now || this.now < (this.bitAt.get(p) ?? 0)) return;
    this.bitAt.set(p, this.now + BITE_PAUSE);
    o.left = (o.left ?? SNACKS[o.kind].bites) - 1;
    this.health(p, HEALS[o.kind] / SNACKS[o.kind].bites);
    this.fx(SNACKS[o.kind].drink ? "sip" : "eat", { pid: p.id, n: o.left });
    if (o.left > 0) return;
    // a bag, a cup or a bowl stays behind empty, everything else is gone
    if (EMPTY[o.kind]) { o.kind = EMPTY[o.kind]; o.left = undefined; o.at = this.now + 1.6; const old = this.props.filter((x) => !x.held && isEmpty(x.kind)); if (old.length > SNACK_MAX) this.props.splice(this.props.indexOf(old[0]), 1); }
    else { this.props.splice(this.props.indexOf(o), 1); p.carrying = ""; }
    this.fullAt = 0; this.dirty = true;
  }
  /** On the pier a hard fall knocks the helmet off: a ball like any other until its owner has it back. */
  protected loseHelmet(p: Player) {
    if (p.pub.bare || (this.st.phase !== "harbour" && this.st.phase !== "lobby")) return;
    p.pub.bare = true; this.dirty = true;
    const o = this.prop(`helm_${p.pub.helmet}`, p.body.x, p.body.y + 1.5, p.body.z, `helm-${p.id}`);
    { const a = this.rng.float() * Math.PI * 2; o.vx = p.body.vx * 0.6 + Math.sin(a) * 2.6; o.vz = p.body.vz * 0.6 + Math.cos(a) * 2.6; o.vy = 5; } this.props.push(o); this.freeSince.set(o.id, this.now); this.fx("pop", { x: o.x, y: o.y, z: o.z });
  }
  protected wearHelmet(p: Player) {
    p.pub.bare = undefined; this.dirty = true;
    const i = this.props.findIndex((o) => o.id === `helm-${p.id}`); if (i < 0) return;
    for (const q of this.players.values()) if (q.carrying === this.props[i].id) q.carrying = "";
    this.props.splice(i, 1);
  }
  private updateHelmets() {
    for (const p of this.players.values()) if (p.pub.bare) {
      const o = this.props.find((x) => x.id === `helm-${p.id}`);
      if (!o || this.now - (this.freeSince.get(o.id) ?? 0) > 45) { this.wearHelmet(p); continue; }
      if (!o.held && p.ragdollUntil <= this.now && this.now - (this.freeSince.get(o.id) ?? 0) > 4 && Math.hypot(o.vx, o.vz) < 2.5 && Math.hypot(o.x - p.body.x, o.z - p.body.z) < 0.7 && Math.abs(o.y - p.body.y) < 1) { this.wearHelmet(p); this.fx("pickup", { pid: p.id }); }
    }
  }

  // ───────────────────────── the paddle ─────────────────────────
  /** A proper backswing: the blow lands a moment later. */
  protected swing(p: Player, yaw: number, force: number) { this.swings.push({ p, at: this.now + 0.26, yaw, force }); }

  // ───────────────────────── hand in hand ─────────────────────────
  protected onPull(p: Player, q: Player) {
    if (q.pub.pulledBy) { if (q.pub.pulledBy === p.id) this.letGo(q); return; }
    if (p.pub.pulledBy || p.carrying || q.carriedBy.length || !this.st.rules.grab || q.ragdollUntil > this.now || this.now < q.safeUntil) return;
    for (const c of this.players.values()) if (c.pub.pulledBy === p.id) this.letGo(c);
    q.pub.pulledBy = p.id; q.pulledSince = this.now; q.wriggles = 0; this.fx("pickup", { pid: p.id }); this.dirty = true;
  }
  protected letGo(q: Player) { if (!q.pub.pulledBy) return; q.pub.pulledBy = undefined; q.safeUntil = Math.max(q.safeUntil, this.now + 1); this.dirty = true; }
  protected updatePulled() {
    for (const q of this.players.values()) {
      if (!q.pub.pulledBy) continue;
      const a = this.players.get(q.pub.pulledBy), dx = a ? a.body.x - q.body.x : 0, dz = a ? a.body.z - q.body.z : 0, d = Math.hypot(dx, dz) || 1;
      if (!a || a.conn === null || a.carriedBy.length || q.carriedBy.length || a.ragdollUntil > this.now || d > 4 || Math.abs(a.body.y - q.body.y) > 2.2 || this.now - q.pulledSince > PLAYER.pullMax) { this.letGo(q); continue; }
      if (d > 1.05) { const v = Math.min(7, (d - 1.05) * 9); q.body.vx = q.body.vx * 0.5 + (dx / d) * v; q.body.vz = q.body.vz * 0.5 + (dz / d) * v; }
    }
  }

  // ───────────────────────── physics ─────────────────────────
  /** What a thing of this radius would stick in, at this height. Whatever ends just below it carries it instead. */
  private wallCells = new Map<number, Level["walls"]>(); private wallsOf: Level | null = null; private wallsN = 0;
  /** The walls near a point, in their own order. The town has more than a thousand of them, and every thing that lies about asks several times a step. */
  private wallsAt(x: number, z: number): Level["walls"] {
    const l = this.level; if (this.wallsOf !== l || this.wallsN !== l.walls.length) { this.wallsOf = l; this.wallsN = l.walls.length; this.wallCells.clear(); }
    const i = Math.floor(x / 4), j = Math.floor(z / 4), key = i * 4096 + j; let c = this.wallCells.get(key);
    if (!c) this.wallCells.set(key, c = l.walls.filter((w) => w.x0 < i * 4 + 6 && w.x1 > i * 4 - 2 && w.z0 < j * 4 + 6 && w.z1 > j * 4 - 2)); return c;
  }
  private blocked(x: number, y: number, z: number, r: number) { return this.wallsAt(x, z).find((w) => !w.off && x > w.x0 - r && x < w.x1 + r && z > w.z0 - r && z < w.z1 + r && y > w.y0 && y - 0.2 < w.y1 - 0.12); }
  /** The top of a counter, a table or a crate stack below a thing: it stays there instead of sinking in. */
  private topBelow(x: number, foot: number, z: number) { let top = -100; for (const w of this.wallsAt(x, z)) if (!w.off && w.y1 > top && foot >= w.y1 - 0.12 && x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1) top = w.y1; return top; }
  protected updateProps() {
    for (let i = 0; i < this.swings.length; i++) { const s = this.swings[i]; if (s.at > this.now) continue; this.swings.splice(i--, 1); if (this.players.has(s.p.id)) this.onPush(s.p, s.yaw, s.force); }
    this.updatePulled(); this.updateHelmets();
    const harbour = this.st.phase === "harbour"; if (harbour) this.friendsInHoop();
    for (const [i, o] of this.props.entries()) {
      if (o.held) {
        const p = this.players.get(o.held);
        if (!p) { o.held = ""; continue; }
        if (isEmpty(o.kind) && o.at !== undefined && this.now > o.at) { o.held = ""; o.at = undefined; if (p.carrying === o.id) p.carrying = ""; o.vx = -Math.sin(p.yaw) * 1.6; o.vz = -Math.cos(p.yaw) * 1.6; o.vy = 1.5; o.still = 0; this.dirty = true; continue; } // empty: a look at it, then down it goes, and the hands are free
        o.y = p.body.y + 1.0; const r = Math.min(0.3, thingOf(o.kind).r); // never pushed through a wall by whoever stands in front of it
        for (const d of [0.8, 0.6, 0.4, 0.2, 0]) { o.x = p.body.x - Math.sin(p.yaw) * d; o.z = p.body.z - Math.cos(p.yaw) * d; if (!d || !this.blocked(o.x, o.y, o.z, r)) break; }
        o.vx = o.vy = o.vz = 0; o.still = 0; o.ride = -1;
        continue;
      }
      const T = thingOf(o.kind), water = harbour ? -1 : this.water(hallOf(o.y)), floating = water > o.y - 0.1;
      // walking into light things kicks them
      if (T.kick) for (const q of this.players.values()) {
        const dx = o.x - q.body.x, dz = o.z - q.body.z, d = Math.hypot(dx, dz), v = Math.hypot(q.body.vx, q.body.vz);
        if (d < T.r + 0.35 && Math.abs(o.y - q.body.y) < 1.2 && (v > 1 || o.kind === "ball")) { const k = o.kind === "ball" || o.kind.startsWith("helm") ? 4.5 : 1 + v * 0.45; o.vx = (dx / (d || 1)) * k; o.vz = (dz / (d || 1)) * k; o.vy = o.kind === "ball" ? 2.5 : 1.4; this.scorer = q.id; o.still = 0; }
      }
      // on a ride of the fair, the cable car or a turning floor a thing goes along
      const rides = harbour && !!this.level.rides;
      if (rides && (o.ride ?? -1) >= 0) { const a = ridePose(o.ride!, o.at!, RIDE_A), b = ridePose(o.ride!, this.now, RIDE_B); o.x += b.x - a.x; o.y += b.y - a.y; o.z += b.z - a.z; o.at = this.now; o.still = 0; }
      const belt = this.level.push?.find((q) => Math.abs(o.y - 0.2 - q.y) < 0.06 && o.x > q.x0 && o.x < q.x1 && o.z > q.z0 && o.z < q.z1);
      if (belt) { o.still = 0; if (belt.spin) { const cx = (belt.x0 + belt.x1) / 2, cz = (belt.z0 + belt.z1) / 2, dx = o.x - cx, dz = o.z - cz, c = Math.cos(belt.spin * DT), s = Math.sin(belt.spin * DT); if (Math.hypot(dx, dz) < (belt.x1 - belt.x0) / 2) { o.x = cx + dx * c - dz * s; o.z = cz + dx * s + dz * c; } } else { const x = o.x + belt.vx * DT, z = o.z + belt.vz * DT; if (!this.blocked(x, o.y, z, T.r)) { o.x = x; o.z = z; } } }
      // whatever has come to rest is only looked at now and then
      if (!floating && Math.abs(o.vx) + Math.abs(o.vy) + Math.abs(o.vz) < 0.05) { o.still = (o.still ?? 0) + 1; if (o.still > 12 && (Math.round(this.now * 30) + i) % 6) continue; } else o.still = 0;
      if (floating) { o.vy += (water - o.y) * 12 * DT; o.vy *= 0.92; o.vx *= 0.98; o.vz *= 0.98; }
      o.vy -= (floating ? 2 : 14) * DT;
      const speed = Math.hypot(o.vx, o.vz);
      if (speed > 5.5) this.hitSomebody(o, speed, T.weight);
      const nx = o.x + o.vx * DT, nz = o.z + o.vz * DT;
      const stuck = this.blocked(o.x, o.y, o.z, T.r), wall = this.blocked(nx, o.y, nz, T.r);
      if (stuck) { // dropped too close to something: slide out through the nearest side
        const out = [[stuck.x0 - T.r - o.x, 0], [stuck.x1 + T.r - o.x, 0], [0, stuck.z0 - T.r - o.z], [0, stuck.z1 + T.r - o.z]].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1])), [dx, dz] = out.find(([a, b]) => !this.blocked(o.x + a * 1.01, o.y, o.z + b * 1.01, T.r)) ?? out[0], d = Math.hypot(dx, dz) || 1, k = Math.min(1.01, (3 * DT) / d);
        o.x += dx * k; o.z += dz * k; o.vx = o.vz = 0; o.still = 0;
      } else if (!wall && speed > 0 && groundAt(this.level, nx, nz, o.y - 0.05) > o.y + 0.05 && groundAt(this.level, o.x, o.z, o.y - 0.05) <= o.y + 0.05) { o.vx *= -0.5; o.vz *= -0.5; this.spill(o, speed); } // the side of a stair or a slide
      else if (wall) { if (o.x <= wall.x0 - T.r || o.x >= wall.x1 + T.r) { o.vx *= -0.5; o.vz *= 0.8; } else { o.vz *= -0.5; o.vx *= 0.8; } this.spill(o, speed); }
      else { o.x = nx; o.z = nz; }
      const prevY = o.y;
      o.y += o.vy * DT;
      if (harbour) { this.hoop(o, prevY); if (o.kind === "ball" && speed > 2.5) this.knockCans(o); }
      let floor = Math.max(hallY(harbour ? 0 : hallOf(prevY)) - (PIT.drop * 2 + 0.2), groundAt(this.level, o.x, o.z, prevY - 0.05), this.topBelow(o.x, prevY - 0.2, o.z), rides ? rideGround(this.now, o.x, o.z, prevY - 0.05) : -100);
      for (const q of this.props) { // a pile
        const top = q === o || q.held ? 0 : thingOf(q.kind).top, y = q.y - 0.2 + top;
        if (top && y > floor && prevY - 0.2 >= y - 0.12 && Math.hypot(q.x - o.x, q.z - o.z) < thingOf(q.kind).r) floor = y;
      }
      if (o.y < floor + 0.2) { this.spill(o, Math.abs(o.vy)); o.y = floor + 0.2; o.vy = Math.abs(o.vy) > 2 ? -o.vy * T.bounce : 0; o.vx *= 0.9; o.vz *= 0.9; if (Math.hypot(o.vx, o.vz) < 0.12) o.vx = o.vz = 0; }
      if (rides) { o.ride = rideAt(this.now, o.x, o.y - 0.2, o.z); o.at = this.now; }
      // nothing ever gets lost outside the walls
      const half = harbour ? HARBOUR.half : null;
      if (half && (Math.abs(o.x) > half.x || o.z > half.z + 2.6 || o.z < HARBOUR.north)) { o.x = o.z = 0; o.y = 1; o.vx = o.vy = o.vz = 0; }
      if (o.y < -2 || (!half && (Math.abs(o.x) > HALL_X || Math.abs(o.z) > HALL_Z + 0.2))) { // the quarter is wider than a hall: its own fence is above
        const s = this.level.spawn; o.x = s.x; o.y = s.y + 1; o.z = s.z - 1; o.vx = o.vy = o.vz = 0; }
    }
  }
  /** Popcorn bursts out of its bag when it lands hard. */
  /** A thrown ball takes along whatever cans it meets; they are put up again after a while. */
  private knockCans(ball: Prop) {
    for (const c of this.props) {
      if (c.kind !== "can" || c.held || Math.hypot(c.x - ball.x, c.y - ball.y, c.z - ball.z) > 0.45) continue;
      c.vx = ball.vx * 0.55 + (c.z - ball.z) * 2; c.vz = ball.vz * 0.55 + (c.z - ball.z) * 4; c.vy = 2 + Math.abs(c.y - ball.y) * 4; c.still = 0;
      this.fx("clunk", { x: c.x, y: c.y, z: c.z }); this.cansAt = this.now + 9;
    }
  }
  protected cansAt = 0;
  private spill(o: Prop, speed: number) { if (o.kind === "squeaky") { if (speed > 2.4) this.fx("squeak", { x: o.x, y: o.y, z: o.z }); } else if (o.kind === "popbag" && speed > 4) this.fx("popcorn", { x: o.x, y: o.y, z: o.z }); else if (speed > 3.5 && o.kind !== "ball") this.fx("clunk", { x: o.x, y: o.y, z: o.z, n: Math.round(thingOf(o.kind).weight * 10) }); }
  private hitSomebody(o: Prop, speed: number, weight: number) {
    for (const q of this.players.values()) {
      if (Math.hypot(q.body.x - o.x, q.body.z - o.z) > 0.55 || o.y - q.body.y < 0 || o.y - q.body.y > 1.9 || q.carrying === o.id || q.ragdollUntil > this.now - 1 || q.carriedBy.length || (q.body.x - o.x) * o.vx + (q.body.z - o.z) * o.vz <= 0) continue;
      if (o.kind === "tophat" && !q.pub.topper) { q.pub.topper = 4; o.held = ""; this.props.splice(this.props.indexOf(o), 1); this.fx("pop", { x: o.x, y: o.y, z: o.z }); this.dirty = true; return; } // a hit: now they wear it
      if (weight >= 0.7) { this.knock(q, o.vx * 0.5, 3, o.vz * 0.5, true); this.fx("bonk", { pid: q.id, n: 1 }); }
      else { this.knock(q, o.vx * 0.25, 1.2, o.vz * 0.25, false); this.fx("bonk", { pid: q.id }); }
      this.spill(o, speed); o.vx *= -0.3; o.vz *= -0.3; return;
    }
    const p = this.players.get(this.scorer);
    if (p && this.pushGuest(p, o.vx / speed, o.vz / speed, 0.75, weight >= 0.7 ? 8 : 5, o)) { this.spill(o, speed); o.vx *= -0.3; o.vz *= -0.3; }
  }
  /** A friend who is thrown through the ring counts as well. */
  protected friendsInHoop() {
    const h = HARBOUR.hoop;
    for (const q of this.players.values()) {
      const y = q.body.y + 0.8, before = this.flown.get(q.id) ?? y; this.flown.set(q.id, y);
      if (!q.thrownBy || q.ragdollUntil <= this.now || q.carriedBy.length || before <= h.y || y > h.y || Math.hypot(q.body.x - h.x, q.body.z - h.z) > h.r + 0.4 || (this.hoopAt.get(q.id) ?? 0) > this.now) continue;
      this.score(q.id, q.thrownBy, "note.hoopFriend", { name: q.pub.name });
    }
  }
  private flown = new Map<string, number>();
  private hoop(o: Prop, prevY: number) {
    const h = HARBOUR.hoop;
    if (prevY <= h.y || o.y > h.y || Math.hypot(o.x - h.x, o.z - h.z) > h.r || (this.hoopAt.get(o.id) ?? 0) > this.now) return;
    this.score(o.id, this.scorer, "note.hoop");
  }
  private score(what: string, by: string, note: string, more: Record<string, string> = {}) {
    const h = HARBOUR.hoop; this.hoopAt.set(what, this.now + 1);
    this.st.hoops++; this.st.bestHoops = Math.max(this.st.bestHoops, this.st.hoops);
    this.fx("hoop", { pid: by, n: this.st.hoops, x: h.x, y: h.y, z: h.z }); this.note(note, { ...more, n: this.st.hoops }, "good"); this.dirty = true;
  }
}
