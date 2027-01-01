// The matches on the sports ground: who plays, what the balls do, how the computer players play. The pages send only presses; what
// counts is worked out here.
import { ARCHERY, BASKET, basket, bits, bowlScore, CANS, COURTS, CUPS, decided, FULL, GAMES, hoopsOf, home, isRally, knock, LANE, MOST, PAUSE, rallyOf, roll, runAt, sgn, shoot, sideOf, soloOf, SPORTS, stackFull, STACKS, stageOf, standOf, teamSum, TRIES, TWIN, type Grade, type Match, type RallyId, type RallyMatch, type SoloId, type SoloMatch, type SoloSeat, type SportId, type SportLevel, type Stroke, type Throw } from "../shared/sport";
import { aimed, aimSpot, ballAt, contact, FIELD, flight, gradeAt, HELP, fieldFor, mayHit, meet, passSpot, tossed } from "../shared/rally";
import { newBody } from "../shared/movement";
import { aboard } from "../shared/vehicles";
import type { Player } from "./base";
import { RoomHoops } from "./hoops";

/** How the computer players are: pace = how fast they run, miss = how often they do not get the ball, off = how exact, away = how often they aim where nobody stands, aim = how near the middle (throwing), hard = how hard they strike. */
const BOT = [{ pace: 0.72, miss: 0.17, off: 1.5, away: 0.15, aim: 1.9, hard: 0.8 }, { pace: 0.88, miss: 0.085, off: 1, away: 0.5, aim: 1.1, hard: 0.92 }, { pace: 1, miss: 0.035, off: 0.6, away: 0.85, aim: 0.6, hard: 1.14 }] as const;
/** Somebody has swung: for a moment the racket is there, and the ball may still come into reach. */
interface Swing { until: number; yaw: number; pitch: number; alt: boolean }
export abstract class RoomSport extends RoomHoops {
  /** what the computer players are about to do: match and seat → when, how */
  private plans = new Map<string, { at: number; go: () => void }>();
  private rackets = new Map<string, Swing>(); private tired = new Map<string, number>(); private judged = -1; private marksToday = 0; private wonToday = new Set<string>();
  protected freshSport() { this.st.sports = []; this.freshHoops(); this.plans.clear(); this.rackets.clear(); this.tired.clear(); this.marksToday = 0; this.wonToday.clear(); }
  private get list(): Match[] { return (this.st.sports ??= []); }
  protected matchOf(pid: string) { return this.st.phase === "harbour" ? this.st.sports?.find((m) => m.seats.some((s) => s.pid === pid)) : undefined; }
  /** Plays right now: the body belongs to the match. */
  protected atSport(p: Player) { const m = this.matchOf(p.id); return !!m && m.phase !== "wait"; }
  /** During a match everybody walks with their own legs, but not out of the field. */
  protected atHoops(p: Player) { const m = this.matchOf(p.id); return !!m && m.phase !== "wait" && m.phase !== "over"; }
  protected keepFor(p: Player) { const m = this.matchOf(p.id); return m ? fieldFor(m, m.seats.findIndex((s) => s.pid === p.id)) : undefined; }
  private gauss() { return (this.rng.float() + this.rng.float() + this.rng.float() - 1.5) / 0.5; }

  protected onSport(p: Player, m: { do: string; sport?: SportId; level?: number; aim?: number; yaw?: number; pitch?: number; alt?: boolean; at?: number; a?: number; b?: number; p?: number }) {
    if (this.st.phase !== "harbour" || this.riding() || p.pub.bot) return; const mine = this.matchOf(p.id);
    if (m.do === "join" && m.sport) return this.joinSport(p, m.sport);
    if (!mine) return; const seat = mine.seats.findIndex((s) => s.pid === p.id);
    switch (m.do) {
      case "leave": return this.leaveSport(p);
      case "level": if (seat === 0 && mine.phase === "wait") { mine.level = Math.max(0, Math.min(2, Math.floor(m.level ?? 1))) as SportLevel; this.dirty = true; } return;
      case "start": if (seat === 0 && (mine.phase === "wait" || mine.phase === "over")) this.startSport(mine); return;
      case "size": if (seat === 0 && mine.phase === "wait") this.setSize(mine, (m.level ?? 0) + 1); return;
      case "side": if (mine.phase === "wait") this.setSide(mine, seat); return;
      case "charge": case "shoot": case "pass": case "steal": if (hoopsOf(mine)) this.hoopAct(mine, seat, m.do, m.p, m.do === "pass" ? m.at : m.yaw); return;
      case "hit": if (rallyOf(mine)) this.press(mine, seat, { until: 0, yaw: m.yaw ?? p.yaw, pitch: m.pitch ?? 0, alt: m.alt === true }, Math.max(this.now - 0.25, Math.min(this.now, m.at ?? this.now))); return;
      case "throw": if (soloOf(mine) && this.rightPlace(mine, seat, p)) this.attempt(mine, seat, this.thrown(mine, seat, p, { a: Math.max(-1, Math.min(1, m.a ?? 0)), b: Math.max(-1, Math.min(1, m.b ?? 0)), p: Math.max(0, Math.min(1, m.p ?? 0)) }, m.yaw ?? p.yaw)); return;
    }
  }
  private joinSport(p: Player, sport: SportId) {
    const b = COURTS[sport].board; if (!this.near(p, b.x, 0, b.z, 4) || aboard(this.st.vehicles, p.id) || p.carriedBy.length || this.matchOf(p.id)) return; let m = this.list.find((x) => x.sport === sport);
    if (m && m.phase !== "wait") return this.tell(p, "err.court", "info");
    const twin = this.list.find((x) => x.sport === TWIN[sport]); if (twin) return this.tell(p, "err.court", "info");
    if (!m) { m = sport === "hoops" ? this.newHoops() : isRally(sport) ? { sport, phase: "wait", level: 1, size: sport === "volley" ? 2 : 1, seats: [], serve: 0, hits: 0, touch: 0, until: 0 } : { sport, phase: "wait", level: 1, size: 1, seats: [], until: 0, wind: [] }; this.list.push(m); }
    if (m.seats.length >= MOST(sport)) return this.tell(p, "err.court", "info");
    const team = (m.seats.filter((s) => !s.team).length * 2 > m.seats.length ? 1 : 0) as 0 | 1; // one after the other on both sides: whoever wants to play together changes over
    this.drop(p); this.letGo(p); if (hoopsOf(m)) m.seats.push({ pid: p.id, team, score: 0 }); else if (rallyOf(m)) m.seats.push(this.rallySeat(p.id, m.sport, team, 1)); else m.seats.push(this.soloSeat(p.id, m.sport, team)); this.setSize(m, m.size); this.fx("sport_join", { pid: p.id }); this.dirty = true;
  }
  /** At least as many a side as there are people on the fuller one. */
  private setSize(m: Match, n: number) { const real = m.seats.filter((s) => s.bot === undefined), a = real.filter((s) => !s.team).length, full = soloOf(m) ? 1 : m.sport === "volley" ? 2 : Math.max(a, real.length - a); (m as { size: number }).size = Math.max(1, Math.min(MOST(m.sport) / 2, Math.floor(n)), full); this.dirty = true; }
  private setSide(m: Match, seat: number) { const s = m.seats[seat], to = (1 - s.team) as 0 | 1; if (m.seats.filter((x) => x.bot === undefined && x.team === to).length < MOST(m.sport) / 2) { s.team = to; this.setSize(m, m.size); } }
  private rallySeat(pid: string, sport: RallyId, seat: number, size: number, bot?: number) { const h = home(sport, seat, size); return { pid, team: sideOf(seat), ...(bot !== undefined ? { bot } : {}), score: 0, games: 0, heat: 0, run: { x0: h.x, x1: h.x, z0: h.z, z1: h.z, t0: 0, t1: 0 } }; }
  private soloSeat(pid: string, sport: SoloId, team: 0 | 1, bot?: number): SoloSeat { return { pid, team, ...(bot !== undefined ? { bot } : {}), score: 0, tries: [], left: sport === "bowling" ? FULL : sport === "cans" ? stackFull(0) : 0, done: false, streak: 0, next: 0 }; }
  /** Somebody for an empty place: first the shipmates who came along, then the people of the sports ground. */
  protected filler(m: Match, taken: readonly string[], n: number): { pid: string; bot: number } {
    const bot = (Math.floor(this.now) + n) % 6; for (const q of this.players.values()) if (q.pub.bot && !q.pub.asleep && !q.carriedBy.length && q.ragdollUntil <= this.now && !taken.includes(q.id) && [undefined, m].includes(this.matchOf(q.id))) { this.drop(q); return { pid: q.id, bot }; } return { pid: `bot-${m.sport}-${n}`, bot };
  }
  /** Who takes part, in the order of the seats: 0 and 2 for one side, 1 and 3 for the other, empty places filled up. */
  private line(m: Match): { pid: string; bot?: number }[] {
    const real = m.seats.filter((s) => s.bot === undefined).map((s) => ({ pid: s.pid, team: s.team })), out: { pid: string; bot?: number }[] = [], side = [real.filter((s) => !s.team), real.filter((s) => s.team)], ids = real.map((s) => s.pid);
    for (let i = 0; i < m.size * 2; i++) { const s = side[i % 2][i >> 1]; if (s) out.push({ pid: s.pid }); else { const f = this.filler(m, ids, i); ids.push(f.pid); out.push(f); } } return out;
  }
  protected leaveSport(p: Player) {
    const m = this.matchOf(p.id); if (!m) return; const i = m.seats.findIndex((s) => s.pid === p.id), b = COURTS[m.sport].board, on = m.phase !== "wait" && m.phase !== "over", was = m.phase, body = { ...p.body }; if (was !== "wait") Object.assign(p.body, newBody(b.x, 0, b.z + 0.9)); this.fx("sport_leave", { pid: p.id }); this.goes(m, i, on, body, p.yaw);
  }
  /** A place becomes free. In a team the computer takes over at once; alone against one other the other has won. */
  private goes(m: Match, i: number, on: boolean, body: Player["body"], yaw: number) {
    const rest = m.seats.some((s, n) => n !== i && s.bot === undefined); if (!rest) return this.closeSport(m);
    if (hoopsOf(m) && on) this.hoopLeave(m, i, body, yaw);
    else if (on && m.size > 1) { const pid = `bot-${m.sport}-${i}-${Math.floor(this.now)}`; Object.assign(m.seats[i], { pid, bot: i % 6 }); if (rallyOf(m)  && m.ball) this.plot(m); }
    else { m.seats.splice(i, 1); if (on && rallyOf(m)) { m.seats[0].team = 0; m.phase = "over"; m.winner = 0; m.until = this.now + 90; delete m.ball; } } this.dirty = true;
  }
  private closeSport(m: Match) { this.st.sports = this.list.filter((x) => x !== m); const b = COURTS[m.sport].board; if (m.phase !== "wait") m.seats.forEach((s, i) => { const q = s.bot !== undefined && this.players.get(s.pid); if (q) Object.assign(q.body, newBody(b.x + (i % 2 ? 1.2 : -1.2), 0, b.z + 1.6)); }); this.forget(m); this.dirty = true; }
  private forget(m: Match) { for (const k of [...this.plans.keys()]) if (k.startsWith(`${m.sport}/`)) this.plans.delete(k); }
  private startSport(m: Match) {
    if (!m.seats.some((s) => s.bot === undefined)) return; this.forget(m); delete m.mark;
    if (hoopsOf(m)) { this.setSize(m, m.size); this.hoopStart(m); }
    else if (rallyOf(m)) { this.setSize(m, m.size); m.seats = this.line(m).map((s, i) => this.rallySeat(s.pid, m.sport, i, m.size, s.bot)); delete m.winner; delete m.last; delete m.note; m.serve = 0; this.newPoint(m, 2.6); m.seats.forEach((q, n) => { const b = q.bot === undefined ? this.players.get(q.pid) : undefined, h = home(m.sport, n, m.size), c = COURTS[m.sport]; if (b) { Object.assign(b.body, newBody(c.x + h.x, 0, c.z + h.z)); b.yaw = sideOf(n) ? Math.PI : 0; b.emote = ""; } }); }
    else { if (m.size > 1) m.seats = this.line(m).map((s, i) => this.soloSeat(s.pid, m.sport, sideOf(i), s.bot)); else { const ids = m.seats.filter((s) => s.bot === undefined).map((s) => s.pid); m.seats = ids.map((id, i) => this.soloSeat(id, m.sport, sideOf(i))); while (m.seats.length < 2) { const f = this.filler(m, ids, m.seats.length); ids.push(f.pid); m.seats.push(this.soloSeat(f.pid, m.sport, 1, f.bot)); } }
      m.phase = "play"; m.until = this.now + 40; delete m.best; delete m.top; m.wind = ARCHERY.far.map((_, i) => Math.round((this.rng.float() * 2 - 1) * (1 + i * 1.1) * 10) / 10); m.seats.forEach((s, i) => { s.next = this.now + 1.2; const b = s.bot === undefined ? this.players.get(s.pid) : undefined; if (b) { const at = standOf(m.sport, i, s); Object.assign(b.body, newBody(at.x, 0, at.z)); b.yaw = at.yaw; b.emote = ""; } }); }
    this.fx("sport_start", { x: COURTS[m.sport].x, y: 1, z: COURTS[m.sport].z }); this.dirty = true;
  }

  // ───────────────────────── over the net ─────────────────────────
  /** Where a player stands right now: people where their legs have taken them, computer players on their run. */
  private whereAt(m: RallyMatch, i: number, t = this.now): { x: number; y: number; z: number } { const s = m.seats[i], p = s.bot === undefined ? this.players.get(s.pid) : undefined, c = COURTS[m.sport]; if (p) return { x: p.body.x - c.x, y: p.body.y, z: p.body.z - c.z }; const a = runAt(s.run, t); return { x: a.x, y: 0, z: a.z }; }
  private newPoint(m: RallyMatch, wait: number) { m.phase = "serve"; delete m.fails; m.hits = 0; m.touch = 0; delete m.ball; this.rackets.clear(); m.until = this.now + wait; m.seats.forEach((s, i) => { if (s.bot === undefined) return; const h = home(m.sport, i, m.size); this.move(m, i, h.x, h.z, this.now, this.now + 1.4); }); this.forget(m); this.dirty = true; }
  private toss(m: RallyMatch) {
    const at = this.whereAt(m, m.serve); m.phase = "toss"; m.ball = tossed(m.sport, sideOf(m.serve), at.x, at.z, this.now); m.until = m.ball.end; this.rackets.clear(); this.fx("sport_toss", this.spot(m, m.ball.legs[0].p)); this.dirty = true;
    if (m.seats[m.serve].bot !== undefined) { const f = m.ball, k = m.serve, t = this.now + f.legs[0].v[1] / FIELD[m.sport].g + 0.12; this.plans.set(`${m.sport}/s`, { at: t, go: () => { if (m.ball === f) this.botStrike(m, k, t); } }); }
  }
  private spot(m: RallyMatch, at: readonly number[]) { const c = COURTS[m.sport]; return { x: c.x + at[0], y: at[1], z: c.z + at[2] }; }
  /** The button: it throws the ball up for a serve, or swings. Whoever swings a moment too early still gets it if it comes into reach at once. */
  private press(m: RallyMatch, seat: number, w: Swing, at: number) {
    if (m.phase === "serve") { if (seat === m.serve && this.now > m.until - 1.9) this.toss(m); return; } if ((m.phase !== "toss" && m.phase !== "play") || !m.ball || (m.phase === "toss" && seat !== m.serve)) return;
    const k = `${m.sport}/${seat}`; if (this.now < (this.tired.get(k) ?? 0)) return; this.fx("sport_swing", { pid: m.seats[seat].pid }); w.until = this.now + 0.16; this.tired.set(k, this.now + 0.42); if (!this.reachBall(m, seat, w, at)) this.rackets.set(k, w);
  }
  private reachBall(m: RallyMatch, seat: number, w: Swing, at: number): boolean {
    const f = m.ball!, t = Math.max(f.t0, at); if (m.phase === "toss" && this.now < f.t0 + 0.2) return false; if (!mayHit(m.sport, f, seat, m.size, t)) { if (m.sport === "volley" && f.by === seat && contact(m.sport, ballAt(f, m.sport, t), ...this.xyz(m, seat)) <= 1) { m.note = { side: sideOf(seat), seat, grade: -2, at: this.now }; this.dirty = true; } return false; }
    const ball = ballAt(f, m.sport, t), q = contact(m.sport, ball, ...this.xyz(m, seat), HELP[m.level]); if (q > 1.02) return false; this.strike(m, seat, ball, gradeAt(q), w); return true;
  }
  private xyz(m: RallyMatch, i: number): [number, number, number] { const a = this.whereAt(m, i); return [a.x, a.y, a.z]; }
  private strike(m: RallyMatch, seat: number, p: readonly number[], g: Grade, w: Swing) {
    const side = sideOf(seat), me = this.whereAt(m, seat), F = FIELD[m.sport], serving = m.phase === "toss", volley = m.sport === "volley", mate = m.size > 1 ? this.whereAt(m, (seat + 2) % 4) : undefined, wide = F.scatter * [2, 0.45, 0.14][g];
    const smash = !serving && p[1] > (volley ? 2.05 : m.sport === "tennis" ? 1.9 : 1.45) && (!volley || (me.y > 0.15 && Math.abs(p[2]) < 3.6)), pass = volley && !serving && w.alt && m.touch < 2, n = () => this.gauss() * 0.5 * wide;
    const [x, z] = pass ? passSpot(side, me.x, me.z, w.yaw, mate) : aimSpot(m.sport, side, me.x, me.z, w.yaw, w.pitch), stroke: Stroke = serving ? "serve" : pass ? (m.touch ? "set" : "bump") : smash ? "spike" : w.alt ? "lob" : "drive";
    this.launch(m, seat, p, x + n(), z + n() * 1.3, stroke, g);
  }
  /** The ball leaves the racket, the bat or the hands for a place on the ground. */
  private launch(m: RallyMatch, seat: number, p: readonly number[], x: number, z: number, stroke: Stroke, g: Grade, hard = 1) {
    const F = FIELD[m.sport], s = m.seats[seat], side = sideOf(seat), pass = stroke === "bump" || stroke === "set", slow = pass ? 2.05 : stroke === "lob" ? (m.sport === "pingpong" ? 1.05 : 1.9) : 0, speed = F.speed[g] * hard * (stroke === "spike" ? 1.5 : stroke === "serve" ? 0.95 : 1) * (1 + s.heat * 0.04); s.heat = g === 2 ? Math.min(3, s.heat + 1) : g === 1 ? s.heat : 0;
    const near = m.ball && m.ball.by >= 0 && sideOf(m.ball.by) === side; m.ball = flight(m.sport, p, aimed(m.sport, p, x, z, speed, slow), this.now, seat, stroke, g); m.touch = m.sport !== "volley" ? 0 : pass ? (near || m.touch ? m.touch + 1 : 1) : 0; m.hits++; m.phase = "play"; m.until = m.ball.end; m.note = { side, seat, grade: g, at: this.now }; this.judged = -1; this.rackets.clear(); this.forget(m); this.plot(m);
    this.fx(`sport_${m.sport}`, { ...this.spot(m, p), pid: s.pid, n: g + (stroke === "spike" ? 3 : 0) }); this.dirty = true;
  }
  /** The computer players look where the ball comes down and run there. People go first: a mate who stands nearer is left the ball. */
  private plot(m: RallyMatch) {
    const f = m.ball!, b = BOT[m.level], own = m.sport === "volley" && m.touch > 0, side = (own ? sideOf(f.by) : 1 - sideOf(f.by)) as 0 | 1, seats = m.seats.map((_, i) => i).filter((i) => sideOf(i) === side && mayHit(m.sport, f, i, m.size, m.sport === "volley" ? this.now : f.end - 0.01)), high = m.sport === "volley" && m.touch === 2;
    if (f.out && this.rng.float() < 0.5 + m.level * 0.2) return; // lets it go
    const plans = seats.map((i) => { const at = this.whereAt(m, i), bot = m.seats[i].bot !== undefined; return { i, bot, at, q: meet(m.sport, f, side, at, this.now + 0.12, bot ? b.pace : 0.95, high && bot) ?? meet(m.sport, f, side, at, this.now + 0.12, bot ? b.pace : 0.95) }; }).filter((x) => x.q).sort((a, c) => a.q!.late - c.q!.late + (a.bot ? 0.25 : 0) - (c.bot ? 0.25 : 0)), who = plans[0]; 
    for (const q of m.seats.keys()) if (m.seats[q].bot !== undefined && q !== who?.i) { const h = home(m.sport, q, m.size), near = m.sport === "volley" && sideOf(q) === side; this.move(m, q, near ? h.x : h.x, near && m.touch === 1 ? h.z * 0.6 : h.z, this.now + 0.1, this.now + 1.5); }
    if (!who || !who.bot) return; const k = who.i, q = who.q!, far = Math.max(0, q.late), t = q.t; this.move(m, k, q.x - 0.3 * sgn(side), q.z, this.now + 0.1, Math.max(this.now + 0.25, t - 0.08)); if (far > 0.12) return; // too far away
    if (this.rng.float() < b.miss + Math.max(0, 0.25 + q.late) * 0.35 + (f.stroke === "spike" ? 0.16 : 0) + Math.min(0.12, m.hits * 0.006)) return;
    this.plans.set(`${m.sport}/${k}`, { at: t, go: () => { if (m.ball === f && m.phase === "play") this.botStrike(m, k, t); } });
  }
  private botStrike(m: RallyMatch, k: number, t: number) {
    const b = BOT[m.level], f = m.ball!, p = ballAt(f, m.sport, t), side = sideOf(k), F = FIELD[m.sport], r = this.rng.float(), g: Grade = r < 0.2 + m.level * 0.22 ? 2 : r < 0.78 + m.level * 0.1 ? 1 : 0, s = sgn(side), foes = m.seats.map((_, i) => i).filter((i) => sideOf(i) !== side).map((i) => this.whereAt(m, i)), serving = m.phase === "toss", e = () => this.gauss() * 0.4 * F.scatter * b.off;
    if (m.sport === "volley" && !serving && m.touch < 2) { const mate = this.whereAt(m, (k + 2) % 4); this.launch(m, k, p, Math.max(-3, Math.min(3, mate.x * 0.8)) + e() * 0.4, s * (m.touch ? 1.5 : 2.3) + e() * 0.3, m.touch ? "set" : "bump", g); return; }
    let x = (this.rng.float() * 2 - 1) * F.hw * 0.7, z = -s * F.hl * (0.55 + this.rng.float() * 0.35); if (this.rng.float() < b.away) { let best = -1; for (let n = 0; n < 7; n++) { const cx = (this.rng.float() * 2 - 1) * F.hw * 0.85, cz = -s * F.hl * (0.4 + this.rng.float() * 0.5), d = Math.min(...foes.map((o) => Math.hypot(o.x - cx, (o.z - cz) * 0.5))); if (d > best) { best = d; x = cx; z = cz; } } }
    this.launch(m, k, p, x + e(), z + e(), serving ? "serve" : p[1] > (m.sport === "volley" ? 2 : 1.9) ? "spike" : this.rng.float() < 0.1 ? "lob" : "drive", g, b.hard);
  }
  /** A computer player runs as fast as it can and no faster. */
  private move(m: RallyMatch, i: number, x: number, z: number, t0: number, t1: number) { const s = m.seats[i], at = runAt(s.run, t0), k = FIELD[m.sport].keep, sz = sgn(sideOf(i)), tx = Math.max(-k.hx, Math.min(k.hx, x)), tz = sz * Math.max(k.near, Math.min(k.far, z * sz)), far = Math.hypot(tx - at.x, tz - at.z), can = FIELD[m.sport].run * BOT[m.level].pace * 1.3 * Math.max(0.05, t1 - t0), q = far > can ? can / far : 1; s.run = { x0: at.x, z0: at.z, x1: at.x + (tx - at.x) * q, z1: at.z + (tz - at.z) * q, t0, t1 }; }
  private point(m: RallyMatch, side: 0 | 1, why: NonNullable<RallyMatch["last"]>["why"], pause = 1.7) {
    const s = m.seats[side]; s.score++; m.last = { side, why }; m.phase = "point"; m.until = this.now + pause; m.seats.forEach((q, n) => { if (sideOf(n) !== side) q.heat = 0; }); this.forget(m); this.fx("sport_point", { pid: s.pid, ...this.spot(m, [0, 1.5, 0]) }); const w = decided(m.sport, m.seats[0].score, m.seats[1].score);
    if (w >= 0) { const v = m.seats[w]; v.games++; if (m.sport !== "tennis" || v.games >= GAMES) { m.winner = w as 0 | 1; this.won(m, (m.seats.find((q, n) => sideOf(n) === w && q.bot === undefined) ?? v).pid); } }
    this.dirty = true;
  }

  // ───────────────────────── everybody for himself ─────────────────────────
  /** One walks from rack to rack by oneself: a throw counts only from the place whose turn it is. */
  private rightPlace(m: SoloMatch, seat: number, p: Player) { if (m.sport !== "basket") return true; const at = standOf("basket", seat, m.seats[seat]); return Math.hypot(p.body.x - at.x, p.body.z - at.z) < 1.3; }
  /** What the body says and not the page: where somebody stands and which way they look. */
  private thrown(m: SoloMatch, seat: number, p: Player, t: Throw, yaw: number): Throw {
    if (m.sport === "bowling") { const c = COURTS.bowling; return { a: (p.body.x - c.x - (seat - 1.5) * c.lane) / (LANE.half - LANE.ball), b: t.b, p: t.p, c: Math.max(-0.14, Math.min(0.14, -Math.tan(Math.max(-0.5, Math.min(0.5, Math.atan2(Math.sin(yaw), Math.cos(yaw))))))) }; }
    if (m.sport === "basket") { const c = COURTS.basket, x = p.body.x - c.x, z = p.body.z - c.z, d = Math.hypot(x, z), e = yaw - Math.atan2(x, z); return { a: Math.max(-1, Math.min(1, (-Math.tan(Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(e), Math.cos(e))))) * d) / 1.5)), b: 0, p: t.p }; } return t;
  }
  private attempt(m: SoloMatch, seat: number, t: Throw) {
    const s = m.seats[seat]; if (!s || m.phase !== "play" || s.done || this.now < s.next) return; const stage = stageOf(m.sport, s), was = s.left, n = s.tries.length; let got: number, name = `sport_${m.sport}`, good = 0;
    if (m.sport === "bowling") { const r = roll(t, s.left); got = bits(s.left) - bits(r.left); s.left = r.left; s.tries.push(got); const c = bowlScore(s.tries); s.score = c.total; if (c.fresh || !c.over && c.frame !== stage) s.left = FULL; s.done = c.over; good = got === 10 && was === FULL ? 2 : r.left === 0 ? 1 : 0; }
    else if (m.sport === "archery") { got = shoot(t, ARCHERY.far[stage], m.wind[stage]).points; s.tries.push(got); s.score += got; good = got >= 9 ? 2 : got >= 6 ? 1 : 0; }
    else if (m.sport === "basket") { const b = basket(t.p, stage, n % BASKET.balls === BASKET.balls - 1, s.streak, t.a * 1.5); got = b.points; s.tries.push(got); s.score += got; s.streak = b.in ? s.streak + 1 : 0; good = b.swish ? 2 : b.in ? 1 : 0; }
    else { const k = knock(t, stage, s.left); got = bits(s.left) - bits(k.left); s.left = k.left; const ball = n % CANS.balls; s.tries.push(got); let plus = got; if (!k.left) { plus += CANS.clear + (CANS.balls - 1 - ball) * CANS.spare; while (s.tries.length % CANS.balls) s.tries.push(0); } s.score += plus; good = !k.left ? 2 : got > 2 ? 1 : 0; if (s.tries.length % CANS.balls === 0 && s.tries.length < TRIES.cans) s.left = stackFull(s.tries.length / CANS.balls); }
    if (m.sport !== "bowling") s.done = s.tries.length >= TRIES[m.sport as keyof typeof TRIES]; s.shot = { n: (s.shot?.n ?? 0) + 1, at: this.now, t, was, stage }; s.next = this.now + PAUSE[m.sport]; m.until = this.now + 40; if (m.sport === "bowling" && t.p < 0.01) name = "sport_toss";
    const at = standOf(m.sport, seat, { ...s, tries: s.tries.slice(0, n) }); this.fx(name, { pid: s.pid, x: at.x, y: 1, z: at.z, n: good }); this.dirty = true;
  }
  private botTry(m: SoloMatch, i: number) {
    const s = m.seats[i], e = this.gauss() * BOT[m.level].aim, e2 = this.gauss() * BOT[m.level].aim, stage = stageOf(m.sport, s); let t: Throw;
    if (m.sport === "bowling") { let best = -1; t = { a: 0, b: 0, p: 0.7 }; for (let k = 0; k < [1, 2, 4][m.level]; k++) { const one = [...Array(10).keys()].filter((q) => (s.left >> q) & 1), mid = s.left === FULL ? (this.rng.float() < 0.5 ? 0.2 : -0.2) : one.reduce((a, q) => a + PIN_X[q], 0) / Math.max(1, one.length) / 0.41, c = { a: Math.max(-1, Math.min(1, mid + this.gauss() * 0.28)), b: this.gauss() * 0.16, p: 0.62 + this.rng.float() * 0.25 }, n = bits(s.left) - bits(roll(c, s.left).left); if (n > best) { best = n; t = c; } } } // the better ones think longer
    else if (m.sport === "archery") { const far = ARCHERY.far[stage], d = this.leftover(far, m.wind[stage]), w = 0.12 * (1 + stage * 0.35); t = { a: (e * w - d.x) / 3, b: (e2 * w - d.y) / 3, p: 1 }; }
    else if (m.sport === "basket") t = { a: 0, b: 0, p: BASKET.zone[stage] + e * 0.062 };
    else { const c = STACKS[stage].filter((_, k) => (s.left >> k) & 1), low = c.length ? c.reduce((a, q) => (q.y < a.y || (q.y === a.y && Math.abs(q.x) < Math.abs(a.x)) ? q : a)) : { x: 0, y: 0 }; t = { a: (low.x + e * 0.13) / 2.2, b: (low.y + 0.18 + e2 * 0.1) / 1.6, p: 0.95 }; }
    this.attempt(m, i, t);
  }
  private leftover(far: number, wind: number) { const a = shoot({ a: 0, b: 0, p: 1 }, far, wind); return { x: a.x, y: a.y }; }
  private endSolo(m: SoloMatch) { m.phase = "over"; m.until = this.now + 90; if (m.size > 1) m.top = teamSum(m, 1) > teamSum(m, 0) ? 1 : 0; const in1 = m.seats.filter((s) => m.size < 2 || s.team === m.top), top = Math.max(...in1.map((s) => s.score)); m.best = m.seats.findIndex((s) => s.score === top && in1.includes(s)); this.won(m, ((m.size > 1 && in1.find((s) => s.bot === undefined)) || m.seats[m.best]).pid); this.dirty = true; }
  /** The first victory of a day in every sport brings a mark, three a day at most. */
  protected won(m: Match, pid: string) { const p = this.players.get(pid); this.fx("sport_win", { pid, x: COURTS[m.sport].x, y: 2, z: COURTS[m.sport].z }); if (!p || p.pub.bot) return; this.note("note.sport", { name: p.pub.name, sport: m.sport }, "good"); if (this.marksToday < 3 && !this.wonToday.has(m.sport)) { this.wonToday.add(m.sport); this.marksToday++; this.addMarks(1); m.mark = true; this.keepSoon(); } this.cup(p, m.sport); }
  /** The first win in every sport of a trip brings a cup for the whole crew. */
  private cup(p: Player, sport: SportId) {
    const e = this.st.explore; if (!e) return; const cups = (e.cups ??= []); if (cups.includes(sport)) return; cups.push(sport); const n = cups.length, marks = CUPS[n] ?? 0; this.note(marks ? "ex.cups" : "ex.cup", { name: p.pub.name, sport, n, m: SPORTS.length, marks }, "good"); if (marks) this.addMarks(marks); this.dirty = true; this.keepSoon();
  }

  protected updateSport() {
    for (const [k, q] of [...this.plans]) if (this.now >= q.at) { this.plans.delete(k); q.go(); }
    for (const m of [...(this.st.sports ?? [])]) {
      for (const s of [...m.seats]) if (s.bot === undefined) { const p = this.players.get(s.pid); if (!p) { this.goes(m, m.seats.indexOf(s as never), m.phase !== "wait" && m.phase !== "over", newBody(COURTS.hoops.x, 0, COURTS.hoops.z), 0); break; } else if (p.pub.asleep || p.carriedBy.length || p.ragdollUntil > this.now || (m.phase === "wait" && !this.near(p, COURTS[m.sport].board.x, 0, COURTS[m.sport].board.z, 9))) this.leaveSport(p); }
      if (!this.st.sports?.includes(m) || m.phase === "wait") continue;
      if (m.phase === "over") { if (this.now > m.until) for (const s of [...m.seats]) { const p = this.players.get(s.pid); if (p) this.leaveSport(p); } if (!this.st.sports?.includes(m)) continue; }
      if (hoopsOf(m)) { this.hoopTick(m); continue; }
      if (rallyOf(m)) this.updateRally(m); else this.updateSolo(m);
      // computer players stand where the match puts them; people walk by themselves
      m.seats.forEach((s, i) => { const p = s.bot !== undefined ? this.players.get(s.pid) : undefined; if (!p || !this.st.sports?.includes(m)) return; const c = COURTS[m.sport], at = rallyOf(m) ? { ...runAt(m.seats[i].run, this.now), yaw: sideOf(i) ? Math.PI : 0 } : standOf(m.sport, i, m.seats[i]); Object.assign(p.body, { x: rallyOf(m) ? c.x + at.x : at.x, y: 0, z: rallyOf(m) ? c.z + at.z : at.z, vx: 0, vy: 0, vz: 0, grounded: true, ride: -1 }); p.yaw = at.yaw; if (p.emote === "sit") p.emote = ""; });
    }
  }
  /** The serve changes over; with two a side they take turns. */
  private serves(m: RallyMatch, side: number) { m.serve = side; if (m.size > 1 && m.seats[0].score + m.seats[1].score + m.seats[0].games + m.seats[1].games > 0) { const k = this.served.get(`${m.sport}${side}`) ?? 1; this.served.set(`${m.sport}${side}`, k + 1); m.serve = side + 2 * (k % 2); } }
  private served = new Map<string, number>();
  private updateRally(m: RallyMatch) {
    if (m.phase === "serve") { if (this.now > m.until + (m.seats[m.serve].bot !== undefined ? 0 : 14)) this.toss(m); return; }
    if (m.phase === "toss" || m.phase === "play") { for (const [k, w] of this.rackets) { const [sport, n] = k.split("/"); if (sport !== m.sport) continue; if (this.reachBall(m, Number(n), w, this.now)) break; if (this.now > w.until) { this.rackets.delete(k); this.tired.set(k, this.now + 0.75); /* a stroke into the air takes longer to recover from: wild clicking is no way to win */ m.note = { side: sideOf(Number(n)), seat: Number(n), grade: -1, at: this.now }; this.dirty = true; } } if (m.sport === "volley" && m.phase === "play") this.block(m); }
    const f = m.ball; if (m.phase === "toss") { if (this.now < m.until) return; if (m.fails) { delete m.fails; return this.point(m, (1 - sideOf(m.serve)) as 0 | 1, "serve"); } m.fails = 1; m.phase = "serve"; delete m.ball; m.until = this.now + 0.5; this.rackets.clear(); this.dirty = true; return; } // let it drop: once more
    if (m.phase === "play" && f) {
      if (this.now >= f.land[2] && this.judged !== f.t0) { // the first touch of the ground decides whether it was in
        this.judged = f.t0; const by = sideOf(f.by), on = (f.land[1] > 0 ? 0 : 1) as 0 | 1, other = (1 - by) as 0 | 1;
        if (m.sport === "volley") return f.out ? this.point(m, other, "out") : this.point(m, (1 - on) as 0 | 1, f.stroke === "block" ? "block" : f.stroke === "serve" && on !== by ? "ace" : "down"); if (f.out || on === by) return this.point(m, other, "out");
      }
      if (this.now >= f.end) this.point(m, sideOf(f.by), f.stroke === "serve" ? "ace" : "down"); return;
    }
    if (this.now < m.until) return;
    if (m.phase === "point") { if (m.winner !== undefined) { m.phase = "over"; m.until = this.now + 90; delete m.ball; this.dirty = true; return; } if (decided(m.sport, m.seats[0].score, m.seats[1].score) >= 0) { for (const s of m.seats) s.score = 0; this.serves(m, 1 - sideOf(m.serve)); } else if (m.sport === "volley") { if (m.last!.side !== sideOf(m.serve)) this.serves(m, m.last!.side); } else if (m.sport === "pingpong" && (m.seats[0].score + m.seats[1].score) % 2 === 0) this.serves(m, 1 - sideOf(m.serve)); this.newPoint(m, 1.5); }
  }
  /** Somebody jumps at the net with the arms up: a hard ball that flies into them comes straight back. */
  private block(m: RallyMatch) {
    const f = m.ball!; if (f.stroke === "block" || f.stroke === "bump" || f.stroke === "set") return; const p = ballAt(f, "volley", this.now), to = (1 - sideOf(f.by)) as 0 | 1; if (Math.abs(p[2]) > 0.75 || p[2] * sgn(to) < -0.35) return;
    for (const i of [to, to + 2]) { const s = m.seats[i]; if (!s || s.bot !== undefined) continue; const a = this.whereAt(m, i); if (a.y < 0.22 || Math.abs(a.x - p[0]) > 0.85 || Math.abs(a.z) > 1.9 || p[1] > a.y + 2.75) continue; m.ball = flight("volley", p, [(p[0] - a.x) * 1.5, -0.6, -sgn(to) * 5.5], this.now, i, "block", 2); m.touch = 0; m.hits++; m.note = { side: to, seat: i, grade: 2, at: this.now }; this.judged = -1; this.forget(m); this.plot(m); this.fx("sport_block", { ...this.spot(m, p), pid: s.pid }); this.dirty = true; return; }
  }
  private updateSolo(m: SoloMatch) {
    if (m.phase !== "play") return; m.seats.forEach((s, i) => { const k = `${m.sport}/${i}`; if (s.bot !== undefined && !s.done && !this.plans.has(k) && this.now >= s.next) this.plans.set(k, { at: this.now + 1.4 + this.rng.float() * 2.2, go: () => { if (m.phase === "play") this.botTry(m, i); } }); });
    // whoever dreams loses the try, so that the others need not wait for ever
    if (this.now > m.until) m.seats.forEach((s, i) => { if (s.bot === undefined && !s.done) this.attempt(m, i, { a: 1, b: 1, p: 0 }); }); if (m.seats.every((s) => s.done && this.now > s.next)) this.endSolo(m);
  }
}
const PIN_X = [0, -0.155, 0.155, -0.31, 0, 0.31, -0.465, -0.155, 0.155, 0.465];
