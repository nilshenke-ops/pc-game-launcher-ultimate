// Basketball with two teams: who has the ball, where it flies, what counts, and how the computer players play. People walk and jump
// with the same legs as everywhere; only the ball and the whistle belong to this file.
import { aimZ, flyAt, greenHalf, guardOf, HOOPS, other, startAt, toss, type HoopBall, type HoopMatch, type HoopNote, type HoopSeat, type Team } from "../shared/hoops";
import type { Level } from "../shared/level";
import { newBody, stepBody, type Body, type Input } from "../shared/movement";
import type { Match } from "../shared/sport";
import { DT } from "./base";
import { RoomHarbour } from "./harbour";

/** pace = how much of the full speed, off = how badly they time a shot, close = how near they guard, reach = how often they go for the ball, jump = how often they jump against a shot, think = seconds between two ideas */
const SKILL = [{ pace: 0.66, off: 0.15, close: 1.9, reach: 0.1, jump: 0.2, think: 0.55 }, { pace: 0.82, off: 0.095, close: 1.35, reach: 0.2, jump: 0.42, think: 0.38 }, { pace: 0.96, off: 0.06, close: 1.05, reach: 0.32, jump: 0.66, think: 0.24 }] as const;
interface Mind { body: Body; yaw: number; next: number; tx: number; tz: number; run: boolean; jumpAt: number; letGo: number; p: number; seq: number; side: number; reachAt: number }
type Fly = Extract<HoopBall, { k: "fly" }>;
const KEEP = { x: HOOPS.x, z: HOOPS.z, hx: HOOPS.bx, hz: HOOPS.bz };
export abstract class RoomHoops extends RoomHarbour {
  private heads = new Map<string, Mind>(); private noGrab = new Map<number, number>(); private reached = new Map<number, number>(); private tried = new Set<number>(); private nextBall: { at: number; team: Team } | null = null;
  protected abstract won(m: Match, pid: string): void;
  protected get hoopKeep() { return KEEP; }
  protected freshHoops() { this.heads.clear(); this.noGrab.clear(); this.reached.clear(); this.tried.clear(); this.nextBall = null; }
  protected newHoops(): HoopMatch { return { sport: "hoops", phase: "wait", level: 1, size: 2, seats: [], points: [0, 0], until: 0, end: 0 }; }
  protected hoopJoin(m: HoopMatch, pid: string) { const n = m.seats.filter((s) => !s.team).length; m.seats.push({ pid, team: n * 2 > m.seats.length ? 1 : 0, score: 0 }); this.hoopSize(m, m.size); }
  /** At least as many a side as there are people on the fuller one. */
  protected hoopSize(m: HoopMatch, n: number) { const real = m.seats.filter((s) => s.bot === undefined), a = real.filter((s) => !s.team).length; m.size = Math.max(1, Math.min(3, Math.floor(n)), a, real.length - a) as 1 | 2 | 3; }
  protected hoopSide(m: HoopMatch, seat: number) { const s = m.seats[seat], to = other(s.team); if (m.seats.filter((x) => x.bot === undefined && x.team === to).length < 3) { s.team = to; this.hoopSize(m, m.size); } }
  protected hoopStart(m: HoopMatch) {
    this.freshHoops(); const real = m.seats.filter((s) => s.bot === undefined), first = this.rng.int(6); m.seats = real.map((s) => ({ pid: s.pid, team: s.team, score: 0 })); this.hoopSize(m, m.size);
    for (const t of [0, 1] as const) while (m.seats.filter((s) => s.team === t).length < m.size) m.seats.push({ pid: `bot-hoops-${m.seats.length}`, bot: (first + m.seats.length) % 6, team: t, score: 0 });
    m.phase = "play"; m.points = [0, 0]; m.end = this.now + HOOPS.time + 1.2; m.until = 0; delete m.note; delete m.best; delete m.own; delete m.clockAt; const count = [0, 0];
    for (const s of m.seats) { const at = startAt(s.team, count[s.team]++), p = this.players.get(s.pid), body = newBody(HOOPS.x + at.x, 0, HOOPS.z + at.z); if (p) { Object.assign(p.body, body); p.yaw = at.yaw; p.emote = ""; } else this.heads.set(s.pid, this.mind(body, at.yaw)); }
    this.fly(m, { k: "fly", p: [0, 1.2, 0], v: [0, 7.2, 0], t0: this.now + 1.2 }); // the referee throws it up
  }
  private mind(body: Body, yaw: number): Mind { return { body, yaw, next: 0, tx: body.x - HOOPS.x, tz: body.z - HOOPS.z, run: false, jumpAt: 0, letGo: 0, p: 0, seq: 0, side: this.rng.float() < 0.5 ? -1 : 1, reachAt: 0 }; }
  /** Whoever goes is replaced by the computer on the spot: the others play on. */
  protected hoopLeave(m: HoopMatch, seat: number, b: Body, yaw: number) { const s = m.seats[seat], pid = `bot-hoops-${seat}-${Math.floor(this.now)}`; m.seats[seat] = { pid, bot: seat % 6, team: s.team, score: s.score }; this.heads.set(pid, this.mind({ ...b }, yaw)); this.dirty = true; }
  /** Where everybody is, counted from the middle of the court. */
  private at(s: HoopSeat) { const p = this.players.get(s.pid), q = this.heads.get(s.pid), b = p?.body ?? q!.body; return { x: b.x - HOOPS.x, y: b.y, z: b.z - HOOPS.z, vx: b.vx, vz: b.vz, yaw: p?.yaw ?? q!.yaw, team: s.team, air: !b.grounded }; }
  protected hoopRows(): number[][] | undefined { const m = this.st.sports?.find((x): x is HoopMatch => x.sport === "hoops" && x.phase !== "wait"); if (!m) return undefined; const r = (v: number) => Math.round(v * 100) / 100, out: number[][] = []; m.seats.forEach((s, i) => { const q = this.heads.get(s.pid); if (q && s.bot !== undefined) out.push([i, r(q.body.x), r(q.body.y), r(q.body.z), r(q.yaw), r(q.body.vx), r(q.body.vz)]); }); return out; }
  private note4(m: HoopMatch, k: HoopNote["k"], team: Team, seat?: number, grade?: number) { m.note = { k, team, at: this.now, ...(seat !== undefined ? { seat } : {}), ...(grade !== undefined ? { grade } : {}) }; this.dirty = true; }
  private sound(name: string, p: readonly number[], pid?: string, n?: number) { this.fx(name, { x: HOOPS.x + p[0], y: p[1], z: HOOPS.z + p[2], ...(pid ? { pid } : {}), ...(n !== undefined ? { n } : {}) }); }
  private fly(m: HoopMatch, b: Fly) { m.ball = b; this.tried.clear(); this.dirty = true; }
  private hold(m: HoopMatch, i: number) {
    const s = m.seats[i]; if (m.own !== s.team || m.clockAt === undefined) m.clockAt = this.now + HOOPS.clock; m.own = s.team; m.ball = { k: "held", by: i, since: this.now }; for (const x of m.seats) delete x.charge; const q = this.heads.get(s.pid); if (q) { q.next = this.now + 0.25; q.letGo = 0; } this.dirty = true;
  }

  protected hoopAct(m: HoopMatch, i: number, what: string, p = 0, yaw?: number) {
    if (m.phase !== "play") return; const s = m.seats[i], has = m.ball?.k === "held" && m.ball.by === i;
    if (what === "charge") { if (has && !s.charge) { s.charge = this.now; this.dirty = true; } }
    else if (what === "shoot") { if (has && s.charge) { const held = (this.now - s.charge) / HOOPS.fill; this.shoot(m, i, Math.abs(held - p) < 0.45 ? p : Math.min(1, held)); } } // the page times the shot, as far as the line allows it
    else if (what === "pass") { if (has) this.pass(m, i, yaw); }
    else if (what === "steal" && !has) this.steal(m, i);
  }
  private shoot(m: HoopMatch, i: number, p: number) {
    const s = m.seats[i], a = this.at(s), hz = aimZ(s.team), d = Math.hypot(a.x, hz - a.z), all = m.seats.map((x) => this.at(x)), half = greenHalf(d, guardOf(a.x, a.z, s.team, all), Math.hypot(a.vx, a.vz) > 4.4), off = Math.abs(p - HOOPS.zone), dunk = d < 1.6 && a.air && a.y > 0.25;
    const grade = dunk || off <= half * 0.35 ? 2 : off <= half ? 1 : off <= half * 1.7 ? 0 : p < HOOPS.zone ? -1 : -2, goes = grade > 0 || (grade === 0 && this.rng.float() < 0.4), from = [a.x, a.y + (dunk ? 1.9 : 1.75), a.z], n = d > HOOPS.arc ? 3 : 2, t = dunk ? 0.24 : 0.62 + d * 0.06, w = this.rng.float() * Math.PI * 2, miss = goes ? 0 : 0.27;
    delete s.charge; this.noGrab.set(i, this.now + 0.55); m.note = { k: "miss", team: s.team, seat: i, at: this.now, grade };
    this.fly(m, { k: "fly", p: from, v: toss(from, [Math.cos(w) * miss, HOOPS.rim + 0.06, hz + Math.sin(w) * miss], t), t0: this.now, by: i, shot: { team: s.team, in: goes, n, t1: this.now + t, ...(dunk ? { dunk: true as const } : {}) } }); this.sound("sport_basket", from, s.pid, Math.max(0, grade));
  }
  private pass(m: HoopMatch, i: number, yaw?: number, to?: number) {
    const s = m.seats[i], a = this.at(s), look = yaw ?? a.yaw; let best = to ?? -1, score = -9;
    if (to === undefined) m.seats.forEach((o, k) => { if (k === i || o.team !== s.team) return; const q = this.at(o), dx = q.x - a.x, dz = q.z - a.z, d = Math.hypot(dx, dz) || 1, v = (-Math.sin(look) * dx - Math.cos(look) * dz) / d - d * 0.012; if (v > score) { score = v; best = k; } });
    if (best < 0) return; const q = this.at(m.seats[best]), d = Math.hypot(q.x - a.x, q.z - a.z), t = 0.26 + d * 0.052, x = Math.max(-HOOPS.bx, Math.min(HOOPS.bx, q.x + q.vx * t * 0.8)), z = Math.max(-HOOPS.bz, Math.min(HOOPS.bz, q.z + q.vz * t * 0.8)), from = [a.x, a.y + 1.15, a.z]; delete s.charge; this.noGrab.set(i, this.now + 0.4);
    this.fly(m, { k: "fly", p: from, v: toss(from, [x, 1.15, z], t), t0: this.now, by: i, to: best }); this.sound("sport_toss", from, s.pid);
  }
  private steal(m: HoopMatch, i: number) {
    if (this.now < (this.reached.get(i) ?? 0)) return; this.reached.set(i, this.now + 0.9); const s = m.seats[i], b = m.ball; s.reach = this.now; this.dirty = true; if (b?.k !== "held" || m.seats[b.by].team === s.team) return;
    const o = m.seats[b.by], a = this.at(s), q = this.at(o), d = Math.hypot(a.x - q.x, a.z - q.z); if (d > HOOPS.reach || this.now - b.since < 0.5) return; const front = (-Math.sin(q.yaw) * (a.x - q.x) - Math.cos(q.yaw) * (a.z - q.z)) / (d || 1); // the back shields the ball
    if (this.rng.float() > (front > 0.1 ? 0.46 : 0.2) * (o.charge ? 0.6 : 1)) return; this.noGrab.set(b.by, this.now + 1); this.note4(m, "steal", s.team, i); this.hold(m, i); this.sound("sport_steal", [a.x, 1, a.z], s.pid);
  }

  protected hoopTick(m: HoopMatch) {
    if (m.phase !== "play") return; for (const [pid] of [...this.heads]) if (!m.seats.some((s) => s.pid === pid)) this.heads.delete(pid);
    if (this.nextBall && this.now >= this.nextBall.at) { const t = this.nextBall.team, z = -aimZ(t), from = [0.9, 1.3, z * 1.08]; this.nextBall = null; let best = -1, near = 99; m.seats.forEach((s, i) => { if (s.team !== t) return; const a = this.at(s), d = Math.hypot(a.x, a.z - z); if (d < near) { near = d; best = i; } }); if (best >= 0) { const a = this.at(m.seats[best]), d = Math.hypot(a.x - from[0], a.z - from[2]), at = 0.3 + d * 0.055; m.own = t; m.clockAt = this.now + HOOPS.clock + at; this.fly(m, { k: "fly", p: from, v: toss(from, [a.x + a.vx * at * 0.7, 1.15, a.z + a.vz * at * 0.7], at), t0: this.now, to: best }); this.sound("sport_toss", from); } }
    const b = m.ball; if (b?.k === "fly") { this.flying(m, b); if ((m.phase as string) === "over") return; } else if (b) { const s = m.seats[b.by]; if (s.charge && this.now - s.charge > HOOPS.fill * 1.5) this.shoot(m, b.by, 1); else if (m.clockAt && this.now > m.clockAt && !s.charge) { const t = other(s.team), a = this.at(s); this.note4(m, "clock", s.team); this.noGrab.set(b.by, this.now + 1.5); this.sound("sport_start", [a.x, 1.5, a.z]); this.fly(m, { k: "fly", p: [a.x, 1, a.z], v: [0, 1, 0], t0: this.now }); this.nextBall = { at: this.now + 0.9, team: t }; m.own = t; } }
    m.seats.forEach((s, i) => { if (s.bot !== undefined) this.think(m, s, i); });
    if (this.now > m.end && m.end > 0 && !(m.ball?.k === "fly" && m.ball.shot)) { if (m.points[0] === m.points[1]) { m.end = 0; this.note4(m, "extra", 0); this.sound("sport_start", [0, 1.5, 0]); } else this.hoopEnd(m); }
  }
  private hoopEnd(m: HoopMatch) {
    const t: Team = m.points[0] > m.points[1] ? 0 : 1; m.phase = "over"; m.until = this.now + 90; delete m.ball; delete m.clockAt; for (const s of m.seats) delete s.charge; const own = m.seats.map((s, i) => ({ s, i })).filter((x) => x.s.team === t).sort((a, b) => b.s.score - a.s.score); m.best = own[0].i; this.won(m, (own.find((x) => x.s.bot === undefined) ?? own[0]).s.pid); this.dirty = true;
  }
  private flying(m: HoopMatch, b: Fly) {
    if (this.now < b.t0) return; const p = flyAt(b, this.now), t = this.now - b.t0;
    if (b.shot) {
      if (t < 0.34) for (const [i, s] of m.seats.entries()) { // a hand in the way
        const a = this.at(s); if (s.team === b.shot.team || !a.air || a.y < 0.2 || this.tried.has(i) || Math.hypot(a.x - p[0], a.z - p[2]) > 0.95 || p[1] > a.y + 2.35) continue; this.tried.add(i); if (b.shot.dunk && this.rng.float() < 0.6) continue;
        this.note4(m, "block", s.team, i); this.sound("sport_block", p, s.pid); const out = Math.sign(-aimZ(b.shot.team)); this.fly(m, { k: "fly", p: [...p], v: [(this.rng.float() - 0.5) * 5, 2.2, out * (2 + this.rng.float() * 2.5)], t0: this.now }); return;
      }
      if (this.now < b.shot.t1) return; const hz = aimZ(b.shot.team), { team, n, dunk } = b.shot, i = b.by!, s = m.seats[i];
      if (b.shot.in) { s.score += n; m.points[team] += n; this.note4(m, dunk ? "dunk" : n === 3 ? "three" : "goal", team, i, m.note?.grade); this.sound(dunk ? "sport_dunk" : "sport_swish", [0, HOOPS.rim, hz], s.pid); this.fly(m, { k: "fly", p: [0, HOOPS.rim, hz], v: [0, dunk ? -5 : -1.6, 0], t0: this.now }); delete m.own; delete m.clockAt; this.nextBall = { at: this.now + 1.7, team: other(team) }; this.sound("sport_point", [0, 2, hz], s.pid); if (m.end === 0) this.hoopEnd(m); }
      else { const w = this.rng.float() * 2 - 1, k = 1.2 + this.rng.float() * 1.9; this.sound("sport_rim", [0, HOOPS.rim, hz]); delete m.clockAt; this.fly(m, { k: "fly", p: [p[0], HOOPS.rim + 0.1, p[2]], v: [w * k, 2.3 + this.rng.float() * 1.6, -Math.sign(hz) * k], t0: this.now }); }
      return;
    }
    // anybody near enough takes it, the one it was meant for from a little further away
    if (!this.nextBall) for (const [i, s] of m.seats.entries()) {
      if (this.now < (this.noGrab.get(i) ?? 0)) continue; const a = this.at(s), d = Math.hypot(a.x - p[0], a.z - p[2]), meant = b.to === i, foe = b.to !== undefined && m.seats[b.to].team !== s.team; if (d > (meant ? 1.15 : foe ? 0.62 : 0.8) || p[1] > a.y + 2.15) continue;
      if (b.to !== undefined && !meant) { if (!foe || this.tried.has(i)) continue; this.tried.add(i); if (b.by === undefined || this.rng.float() > 0.5) continue; this.note4(m, "steal", s.team, i); this.sound("sport_steal", p, s.pid); }
      this.hold(m, i); return;
    }
    if (b.rest) return; const side = Math.abs(p[0]) > HOOPS.bx + 0.35 && p[0] * b.v[0] > 0, end = Math.abs(p[2]) > HOOPS.bz + 0.5 && p[2] * b.v[2] > 0, vy = b.v[1] - HOOPS.g * t, floor = p[1] <= HOOPS.ball + 0.001 && vy < 0; if (!side && !end && !floor) return;
    const v = [side ? -b.v[0] * 0.6 : b.v[0], vy, end ? -b.v[2] * 0.6 : b.v[2]]; if (floor) { v[1] = -vy * 0.66; v[0] *= 0.82; v[2] *= 0.82; if (-vy > 1.6) this.sound("sport_bounce", p); } const rest = floor && v[1] < 0.9; if (rest) v[0] = v[1] = v[2] = 0; this.fly(m, { k: "fly", p: [p[0], Math.max(HOOPS.ball, p[1]), p[2]], v, t0: this.now, ...(rest ? { rest: true as const } : {}) });
  }

  // ───────────────────────── the computer players ─────────────────────────
  private think(m: HoopMatch, s: HoopSeat, i: number) {
    const q = this.heads.get(s.pid)!, k = SKILL[m.level], a = this.at(s), b = m.ball!, all = m.seats.map((x) => this.at(x)), has = b.k === "held" && b.by === i, hz = aimZ(s.team), d = Math.hypot(a.x, hz - a.z), guard = guardOf(a.x, a.z, s.team, all); let jump = false, face: [number, number] = [0, hz];
    if (has) {
      const late = (m.clockAt ?? 1e9) - this.now < 5 || (m.end > 0 && m.end - this.now < 3);
      if (s.charge) { if (this.now >= q.letGo) this.shoot(m, i, q.p); else if (this.now - s.charge < 0.1) jump = true; }
      else if (this.now >= q.next) {
        q.next = this.now + k.think * (0.8 + this.rng.float() * 0.5); const open = guard > 1.5, want = d < 2.4 ? 0.95 : open && d < 7.1 ? 0.5 : d < 5 ? 0.14 : 0.02;
        const mates = m.seats.map((o, n) => ({ n, o })).filter((x) => x.n !== i && x.o.team === s.team).map((x) => { const c = all[x.n]; return { n: x.n, free: guardOf(c.x, c.z, s.team, all), d: Math.hypot(c.x, hz - c.z), far: Math.hypot(c.x - a.x, c.z - a.z) }; }).filter((x) => x.far > 2).sort((x, y) => y.free - y.d * 0.25 - (x.free - x.d * 0.25)), mate = mates[0];
        if (this.rng.float() < (late && d < 8 ? 1 : want)) { s.charge = this.now; const off = (this.rng.float() + this.rng.float() + this.rng.float() - 1.5) / 0.5; q.p = Math.max(0.15, Math.min(1, HOOPS.zone + off * k.off)); q.letGo = this.now + q.p * HOOPS.fill; this.dirty = true; }
        else if (mate && this.now - b.since > 0.7 && ((!open && mate.free > guard + 0.5 && this.rng.float() < 0.55) || (mate.d < 4 && mate.free > 2.2 && this.rng.float() < 0.5))) this.pass(m, i, undefined, mate.n);
        else { if (!open && this.rng.float() < 0.45) q.side = -q.side; const ahead = d > 6.5 ? 3.2 : 2; q.tx = Math.max(-5.6, Math.min(5.6, a.x * 0.72 + q.side * (open ? 0.3 : 1.9))); q.tz = a.z + Math.sign(hz - a.z) * Math.min(Math.abs(hz - a.z) - 0.6, ahead); if (d < 3.4) { q.tx = a.x * 0.3; q.tz = hz - Math.sign(hz) * 0.9; } q.run = true; }
      }
    } else if (b.k === "fly" && !b.shot && !this.nextBall) { // after the ball, but not all of them at once
      const p = flyAt(b, this.now + 0.3), mine = b.to === i, order = m.seats.map((o, n) => ({ n, t: o.team, r: Math.hypot(all[n].x - p[0], all[n].z - p[2]) })).filter((x) => x.t === s.team).sort((x, y) => x.r - y.r)[0]; face = [p[0], p[2]];
      if (mine || (order.n === i && (b.to === undefined || m.seats[b.to].team !== s.team))) { q.tx = p[0]; q.tz = p[2]; q.run = true; if (p[1] > 1.9 && p[1] < 3 && Math.hypot(a.x - p[0], a.z - p[2]) < 0.9 && this.rng.float() < 0.1) jump = true; } else this.spread(m, s, i, q, all);
    } else {
      this.spread(m, s, i, q, all); const o = b.k === "held" ? m.seats[b.by] : undefined; if (o) face = [all[m.seats.indexOf(o)].x, all[m.seats.indexOf(o)].z];
      if (o && o.team !== s.team) { const c = all[m.seats.indexOf(o)], r = Math.hypot(c.x - a.x, c.z - a.z);
        if (o.charge && r < 1.7 && !a.air) { if (q.jumpAt !== o.charge) { q.jumpAt = o.charge; q.reachAt = this.rng.float() < k.jump ? o.charge + 0.16 + this.rng.float() * 0.2 : 0; } if (q.reachAt && this.now >= q.reachAt) { jump = true; q.reachAt = 0; } }
        else if (r < HOOPS.reach && this.now >= q.next && !o.charge) { q.next = this.now + 1 + this.rng.float() * 0.6; if (this.rng.float() < k.reach) this.steal(m, i); } }
    }
    const dx = q.tx - a.x, dz = q.tz - a.z, r = Math.hypot(dx, dz), turn = Math.atan2(-(face[0] - a.x), -(face[1] - a.z)) - q.yaw; q.yaw += Math.max(-0.24, Math.min(0.24, Math.atan2(Math.sin(turn), Math.cos(turn))));
    const pace = r < 0.25 ? 0 : Math.min(1, r / 0.9) * k.pace * (has ? 0.9 : 1) * (s.charge ? 0.25 : 1), ux = r ? dx / r : 0, uz = r ? dz / r : 0, sn = Math.sin(q.yaw), cs = Math.cos(q.yaw), input: Input = { seq: ++q.seq, mx: (ux * cs - uz * sn) * pace, mz: (-ux * sn - uz * cs) * pace, yaw: q.yaw, run: q.run || r > 2.2, jump, crouch: false };
    stepBody(this.level as Level, q.body, input, { water: -1, boots: false, frozen: false, float: false, keep: KEEP }, DT);
    m.seats.forEach((_, n) => { if (n === i) return; const c = all[n], ex = q.body.x - HOOPS.x - c.x, ez = q.body.z - HOOPS.z - c.z, e = Math.hypot(ex, ez); if (e < 0.72 && Math.abs(c.y - q.body.y) < 1.2) { const w = Math.min(0.07, 0.72 - e); q.body.x += e > 0.01 ? (ex / e) * w : w * (i % 2 ? 1 : -1); q.body.z += e > 0.01 ? (ez / e) * w : 0; } });
  }
  /** Without the ball: one makes room in front, or stays between the own man and the own hoop. */
  private spread(m: HoopMatch, s: HoopSeat, i: number, q: Mind, all: ReturnType<RoomHoops["at"]>[]) {
    const mine = m.seats.map((x, n) => ({ x, n })).filter((x) => x.x.team === s.team).map((x) => x.n), rank = mine.indexOf(i), foes = m.seats.map((x, n) => ({ x, n })).filter((x) => x.x.team !== s.team).map((x) => x.n), k = SKILL[m.level], b = m.ball!;
    if (m.own === s.team) { if (this.now < q.next) return; q.next = this.now + 1.1 + this.rng.float() * 1.3; const hz = aimZ(s.team), spots = [[-4.6, 3.2], [4.6, 3.2], [-3.2, 6], [3.2, 6], [0, 2], [0, 6.6]], free = spots.map(([x, z]) => ({ x, z: hz - Math.sign(hz) * z })).filter((p) => !mine.some((n) => n !== i && Math.hypot(all[n].x - p.x, all[n].z - p.z) < 2.6)), to = free[this.rng.int(Math.max(1, free.length))] ?? { x: 0, z: 0 }; q.tx = to.x; q.tz = to.z; q.run = this.rng.float() < 0.6; return; }
    // the nearest one takes the ball, the others share the rest in their order
    const holder = b.k === "held" && m.seats[b.by].team !== s.team ? b.by : -1, first = holder < 0 ? -1 : [...mine].sort((x, y) => Math.hypot(all[x].x - all[holder].x, all[x].z - all[holder].z) - Math.hypot(all[y].x - all[holder].x, all[y].z - all[holder].z))[0], rest = foes.filter((n) => n !== holder), man = first === i ? holder : rest[(first < 0 ? rank : mine.filter((n) => n !== first).indexOf(i)) % Math.max(1, rest.length)] ?? foes[0];
    const c = all[man], hz = aimZ(other(s.team)), ex = -c.x, ez = hz - c.z, e = Math.hypot(ex, ez) || 1, gap = Math.min(e * 0.6, man === holder ? k.close * 0.8 : k.close + 0.7); q.tx = c.x + (ex / e) * gap; q.tz = c.z + (ez / e) * gap; q.run = true;
  }
}
