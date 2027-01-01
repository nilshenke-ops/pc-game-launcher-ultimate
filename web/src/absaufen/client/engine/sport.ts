// The sports ground in the picture: balls, pins, targets and cans, the computer players, the ring that closes when one has to strike, and
// the camera behind the own figure. Every movement follows from the state of the match and the clock of the server.
import * as THREE from "three";
import { hoopsOf, soloOf, SPORT_SPOTS, ARCHERY, ballAt, BASKET, CANS, COURTS, FULL, knock, LANE, PINS, RALLY, rallyOf, roll, runAt, sgn, shoot, STACKS, stackFull, stageOf, standOf, swayAt, type Match, type RallyMatch, type Rolled, type SoloMatch, type SoloSeat, type SportId } from "../../shared/sport";
import { FLAG, lookOf } from "../../shared/protocol";
import type { Level as Quality } from "../graphics";
import { sportIn, sportOut } from "../sportin";
import type { Assets } from "./assets";
import { Avatar } from "./avatar";
import { BigCourt } from "./hoops";
import type { Still } from "./fair";

const s1 = (name: string, x: number, z: number, rot = 0, size = 1): Still => ({ name, x, z, rot, size });
/** What stands still on the ground; the solid places follow from it (tests/solid.test.ts). */
export const SPORT_STILLS: readonly { far: number; parts: readonly Still[] }[] = [
  { far: 90, parts: [s1("s_ground", 0, 0), s1("s_gate", 11.8, -152.6)] },
  ...(["tennis", "volley", "pingpong", "basket", "bowling", "archery", "cans"] as const).map((k) => ({ far: 75, parts: [s1(`s_${k}`, COURTS[k].x, COURTS[k].z), s1(`s_board_${k}`, COURTS[k].board.x, COURTS[k].board.z)] })),
  { far: 60, parts: [s1("s_board_hoops", COURTS.hoops.board.x, COURTS.hoops.board.z)] },
  { far: 70, parts: [...SPORT_SPOTS.stands.map(([x, z, r]) => s1("s_stands", x, z, r)), s1("s_podium", SPORT_SPOTS.cup[0], SPORT_SPOTS.cup[1]), s1("s_windsock", COURTS.archery.x - 6.2, COURTS.archery.z - 3), ...SPORT_SPOTS.trees.map(([x, z, k], i) => s1("p_tree", x, z, i * 1.7, k)), s1("p_balloons", 8, -154.4), s1("p_balloons", 15.6, -154.4)] },
];
/** The people of the computer: names like the boats in the harbour, never translated. */
export const BOTS = [{ name: "Ebba", look: { color: 3, helmet: 2, back: 1, pattern: 1 } }, { name: "Tjark", look: { color: 1, helmet: 5, back: 2, pattern: 3 } }, { name: "Smilla", look: { color: 6, helmet: 1, back: 3, pattern: 2 } }, { name: "Okke", look: { color: 2, helmet: 6, back: 4, pattern: 4 } }, { name: "Wiebke", look: { color: 5, helmet: 3, back: 2, pattern: 5 } }, { name: "Hauke", look: { color: 0, helmet: 4, back: 1, pattern: 2 } }] as const;
const TOOL: Partial<Record<SportId, string>> = { tennis: "s_racket", pingpong: "s_bat", archery: "s_bow" };
const GOLD = new THREE.Color("#FFE08A"), GREEN = new THREE.Color("#7DE08A"), RED = new THREE.Color("#FF6B57");
type Say = (name: string, x: number, y: number, z: number, gain?: number, rate?: number) => void;

class Court {
  root = new THREE.Group(); private ball: THREE.Mesh; private dark: THREE.Mesh; private ring: THREE.Mesh; private aim: THREE.Mesh; private bots = new Map<string, Avatar>(); private tools = new Map<Avatar, THREE.Mesh>(); private trail: THREE.Mesh[] = [];
  private lanes: Lane[] = []; private lastHit = -1; private lastBounce = -1;
  constructor(private assets: Assets, private mat: THREE.Material, private quality: Quality, readonly sport: SportId, private say: Say) {
    const c = COURTS[sport]; this.root.position.set(c.x, 0, c.z); const basic = (color: string, o = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, toneMapped: false, fog: false });
    this.ball = this.mesh(`s_ball_${sport === "archery" ? "tennis" : sport}`); this.ball.visible = false; this.dark = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), basic("#1B0F2E", 0.42)); this.dark.renderOrder = 4; this.ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), basic("#FFE08A", 0.95)); this.ring.renderOrder = 30; (this.ring.material as THREE.MeshBasicMaterial).depthTest = false;
    this.aim = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 30).rotateX(-Math.PI / 2), basic("#FFF2DC", 0.7)); this.aim.renderOrder = 5; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), basic("#FFB24A", 0.3 - i * 0.035)); m.visible = false; this.trail.push(m); this.root.add(m); }
    this.dark.visible = this.ring.visible = this.aim.visible = false; this.root.add(this.dark, this.ring, this.aim);
  }
  mesh(name: string) { const m = new THREE.Mesh(this.assets.geometry(name), this.mat); m.castShadow = true; this.root.add(m); return m; }
  /** Racket, bat or bow in the right glove of a figure. */
  arm(a: Avatar) { const t = TOOL[this.sport]; if (!t || this.tools.has(a)) return; const m = new THREE.Mesh(this.assets.geometry(t), this.mat); m.castShadow = true; if (this.sport === "archery") { m.position.set(0, -0.06, 0.1); m.rotation.set(Math.PI / 2, 0, 0); a.bones.handL.add(m); } else { m.position.set(0, -0.05, 0.04); m.rotation.set(this.sport === "tennis" ? 2.1 : 2.4, Math.PI / 2, 0); m.scale.setScalar(this.sport === "tennis" ? 1.25 : 1.3); a.bones.handR.add(m); } this.tools.set(a, m); }
  update(m: Match, now: number, dt: number, you: string, cam: THREE.Camera, figure: (pid: string) => Avatar | null) {
    const c = COURTS[this.sport];
    m.seats.forEach((s, i) => { // the computer players have figures of their own
      let a = figure(s.pid); if (s.bot !== undefined) { a = this.bots.get(s.pid) ?? null; if (!a) { const b = BOTS[s.bot % BOTS.length]; a = new Avatar(this.assets, this.quality, { ...lookOf(b.look), off: [], hat: true } as never, b.name); this.bots.set(s.pid, a); this.root.parent?.add(a.root); } }
      if (!a) return; if (m.phase !== "wait") this.arm(a); if (s.bot === undefined) return; const p = placeOf(m, i, now); a.root.position.set(p.x, p.y, p.z); a.root.rotation.set(0, p.yaw + Math.PI, 0); const r = rallyOf(m) ? m.ball : undefined;
      a.update(dt, { speed: p.speed, flags: FLAG.grounded, emote: this.mood(m, i), pitch: 0, vy: 0, vx: p.vx, vz: 0, gaze: r ? { x: c.x + this.ball.position.x, y: this.ball.position.y, z: c.z + this.ball.position.z } : null } as never); a.label.visible = true;
    });
    for (const [id, a] of this.bots) if (!m.seats.some((s) => s.pid === id)) { a.root.removeFromParent(); a.dispose(); this.bots.delete(id); this.tools.delete(a); }
    if (rallyOf(m)) this.rally(m, now, you, cam, figure); else if (soloOf(m)) this.solo(m, now, you, cam, figure);
  }
  private mood(m: Match, i: number) { return m.phase === "over" ? ((rallyOf(m) ? m.winner : m.best) === i ? "cheer" : "cry") : ""; }
  private swing(a: Avatar | null | undefined, big: boolean) { a?.trigger(big ? "throw" : "push"); }
  private rally(m: RallyMatch, now: number, you: string, cam: THREE.Camera, figure: (pid: string) => Avatar | null) {
    const f = m.ball, r = RALLY[m.sport], me = m.seats.findIndex((s) => s.pid === you) as 0 | 1 | -1, size = m.sport === "volley" ? 0.16 : m.sport === "tennis" ? 0.09 : 0.05; this.ball.visible = !!f; this.dark.visible = !!f; this.ring.visible = this.aim.visible = false; for (const t of this.trail) t.visible = false; if (!f) return;
    const p = ballAt(f, now, r.floor), spin = now * 9; this.ball.position.set(p[0], p[1], p[2]); this.ball.rotation.set(spin, spin * 0.6, 0); const on = m.sport === "pingpong" && Math.abs(p[0]) < 1.05 && Math.abs(p[2]) < 1.9 ? 0.812 : 0.05; this.dark.position.set(p[0], on, p[2]); this.dark.scale.setScalar(size * (1.5 + (p[1] - on) * 0.35)); (this.dark.material as THREE.MeshBasicMaterial).opacity = Math.max(0.12, 0.5 - (p[1] - on) * 0.09);
    if (f.t0 !== this.lastHit) { this.lastHit = f.t0; this.lastBounce = -1; if (m.phase !== "toss") { const by = f.stroke === "bump" || f.stroke === "set" ? f.next : ((1 - f.next) as 0 | 1), s = m.seats[f.stroke === "block" ? 1 - by : by]; if (s) this.swing(this.bots.get(s.pid) ?? figure(s.pid), f.stroke !== "bump"); } }
    if (f.bounce > 0 && this.lastBounce !== f.t0 && now > f.t0 + (f.t1 - f.t0) * f.bounce) { this.lastBounce = f.t0; this.say(m.sport === "pingpong" ? "sport_tick" : "sport_bounce", this.root.position.x + p[0], p[1], this.root.position.z + p[2]); }
    const fast = f.grade === 2 && m.phase === "play" && (f.stroke === "drive" || f.stroke === "spike" || f.stroke === "serve"); if (fast) this.trail.forEach((t, i) => { const q = ballAt(f, Math.max(f.t0, now - 0.022 * (i + 1)), r.floor); t.visible = now - 0.022 * (i + 1) > f.t0; t.position.set(q[0], q[1], q[2]); t.scale.setScalar(size * (1 - i * 0.11)); });
    if (me >= 0 && (m.phase === "toss" || m.phase === "play") && f.next === me) { // the ring closes: strike when it is as big as the ball
      const left = f.t1 - now, near = Math.abs(left); this.ring.visible = left > -0.25; this.ring.position.set(f.to[0], f.to[1], f.to[2]); this.ring.quaternion.copy(cam.quaternion); const k = size * 1.5 + Math.max(0, Math.min(0.9, left)) * (m.sport === "pingpong" ? 0.55 : 1.15); this.ring.scale.setScalar(k); (this.ring.material as THREE.MeshBasicMaterial).color.copy(near < 0.07 ? GREEN : left < 0 ? RED : GOLD);
      if (m.sport !== "volley" || m.touch >= 2) { const side = me as 0 | 1; this.aim.visible = true; this.aim.position.set(aimOf() * sgn(side) * r.half * 0.92, m.sport === "pingpong" ? 0.815 : 0.06, -sgn(side) * (m.sport === "pingpong" ? 1.35 : r.base * 0.82)); this.aim.scale.setScalar(m.sport === "pingpong" ? 0.16 : 0.6); }
    }
  }
  private solo(m: SoloMatch, now: number, you: string, cam: THREE.Camera, figure: (pid: string) => Avatar | null) {
    if (m.phase === "wait") return; m.seats.forEach((s, i) => { let l = this.lanes[i]; if (!l) { l = this.lanes[i] = m.sport === "bowling" ? new Bowls(this, i, this.say) : m.sport === "archery" ? new Range(this, i, this.say) : m.sport === "basket" ? new Hoops(this, i, this.say) : new Shelf(this, i, this.say); } l.update(m, s, now, s.pid === you, cam, () => this.swing(this.bots.get(s.pid) ?? figure(s.pid), true)); });
  }
  dispose() { for (const a of this.bots.values()) { a.root.removeFromParent(); a.dispose(); } for (const t of this.tools.values()) t.removeFromParent(); this.root.removeFromParent(); for (const m of [this.dark, this.ring, this.aim, ...this.trail]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } for (const l of this.lanes) l.dispose(); }
}
/** Pointing left or right, for the games over the net. */
export const aimOf = () => Math.max(-1, Math.min(1, sportIn.keys ? sportIn.x : sportIn.x * 1.5));
/** Where a player stands in the world right now. */
export function placeOf(m: Match, seat: number, now: number): { x: number; y: number; z: number; yaw: number; speed: number; vx: number } {
  const c = COURTS[m.sport]; if (hoopsOf(m)) return { ...standOf("hoops", seat), y: 0, speed: 0, vx: 0 }; if (!rallyOf(m)) { const s = m.seats[seat], held = s.shot && now < s.shot.at + 0.9 && m.sport !== "bowling" ? { ...s, tries: s.tries.slice(0, -1) } : s, p = standOf(m.sport, seat, m.sport === "basket" ? held : s); return { ...p, y: 0, speed: 0, vx: 0 }; }
  const s = m.seats[seat], a = runAt(s.run, now), b = runAt(s.run, now + 0.05), f = m.ball, jump = f && f.stroke === "set" && f.next === seat && m.sport === "volley" && m.touch === 3 ? Math.max(0, Math.sin(Math.max(0, Math.min(1, (now - f.t1 + 0.35) / 0.7)) * Math.PI)) * 0.75 : 0; return { x: c.x + a.x, y: jump, z: c.z + a.z, yaw: seat ? Math.PI : 0, speed: a.moving ? Math.min(6, Math.hypot(b.x - a.x, b.z - a.z) / 0.05) : 0, vx: (b.x - a.x) / 0.05 };
}

/** Everything that belongs to one player who plays alone. */
abstract class Lane {
  protected x: number; protected seen = 0; protected group = new THREE.Group(); protected line: THREE.Mesh; protected own: (THREE.BufferGeometry | THREE.Material)[] = [];
  constructor(protected court: Court, protected seat: number, protected say: Say) { this.x = (seat - 1.5) * COURTS[court.sport].lane; court.root.add(this.group); const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = new THREE.MeshBasicMaterial({ color: "#FFF2DC", transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false, fog: false }); this.own.push(g, m); this.line = new THREE.Mesh(g, m); this.line.visible = false; this.group.add(this.line); }
  protected make(name: string) { const m = this.court.mesh(name); this.group.add(m); return m; }
  protected at(name: string, x: number, y: number, z: number, gain = 1, rate = 1) { this.say(name, this.court.root.position.x + x, y, this.court.root.position.z + z, gain, rate); }
  abstract update(m: SoloMatch, s: SoloSeat, now: number, mine: boolean, cam: THREE.Camera, swing: () => void): void;
  dispose() { this.group.removeFromParent(); for (const o of this.own) o.dispose(); }
}
const v = new THREE.Vector3(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), Z = new THREE.Vector3(0, 0, 1);
/** The point on an upright plane one points at. */
function pointed(cam: THREE.Camera, z: number): THREE.Vector3 { ray.setFromCamera(ndc.set(sportIn.x, sportIn.y), cam as THREE.PerspectiveCamera); const p = new THREE.Plane(Z, -z); return ray.ray.intersectPlane(p, v) ?? v.set(0, 1, z); }

class Bowls extends Lane {
  private ball = this.make("s_ball_bowling"); private pins = PINS.map(() => this.make("s_pin")); private rolled: Rolled | null = null; private shot = 0; private dots: THREE.Mesh[] = [];
  update(m: SoloMatch, s: SoloSeat, now: number, mine: boolean, _cam: THREE.Camera, swing: () => void) {
    if (s.shot && s.shot.n !== this.shot) { this.shot = s.shot.n; this.rolled = roll(s.shot.t, s.shot.was); this.seen = 0; swing(); } if (!s.shot) { this.shot = 0; this.rolled = null; }
    const f = this.rolled && s.shot ? (now - s.shot.at - 0.25) * 60 : -1, r = this.rolled, live = r && f >= 0 && f < 60 * 3.3; if (live) {
      const i = Math.min(r.ball.length - 1, Math.floor(f)), b = r.ball[i]; this.ball.visible = b[1] < LANE.long + 1.6; this.ball.position.set(this.x + b[0], 0.05 + LANE.ball - (Math.abs(b[0]) > LANE.half ? 0.09 : 0), -b[1]); this.ball.rotation.set(-b[1] / LANE.ball, 0, 0);
      PINS.forEach((_, k) => { const p = this.pins[k], q = r.pins[i][k], hit = r.hit[k], was = (s.shot!.was >> k) & 1, down = hit >= 0 && !((r.left >> k) & 1), t = down ? Math.max(0, Math.min(1, (f - hit) / 16)) : 0, z = r.pins[r.pins.length - 1][k]; p.visible = !!was && !(down && f - hit > 70); const dx = z[0] - PINS[k][0], dy = z[1] - PINS[k][1], a = Math.atan2(dx, dy || 0.01); p.position.set(this.x + q[0], 0.05 + Math.sin(t * Math.PI) * 0.12, -q[1]); p.rotation.set(0, 0, 0); if (t > 0) { p.rotateY(-a + Math.PI); p.rotateX(t * t * 1.5); p.rotateY(t * 2); } else if (hit >= 0) p.rotation.z = Math.sin(f * 0.6) * 0.08 * Math.max(0, 1 - (f - hit) / 60); });
      const first = r.hit.filter((h) => h >= 0), many = 10 - countBits(r.left ^ (FULL & ~s.shot!.was)); if (first.length && !this.seen && f >= Math.min(...first)) { this.seen = 1; this.at("sport_pins", this.x, 0.4, -LANE.long, Math.min(1, 0.4 + many * 0.08)); } if (r.gutter && !this.seen && b[1] > LANE.long * 0.5) { this.seen = 1; this.at("sport_gutter", this.x, 0.1, -b[1]); }
    } else { const fresh = Math.max(0, 1 - (r ? (f - 60 * 3.3) / 24 : 1)); PINS.forEach(([px, py], k) => { const p = this.pins[k]; p.visible = !!((s.left >> k) & 1); p.position.set(this.x + px, 0.05 + fresh * 0.9, -py); p.rotation.set(0, 0, 0); }); this.ball.visible = !s.done && m.phase === "play"; const a = mine && !s.done ? this.start() : 0.1; this.ball.position.set(this.x + a, 0.05 + LANE.ball, 0.12); this.ball.rotation.set(0, 0, 0); }
    // a dotted line shows where the ball will go: straight, or in a curve
    const show = mine && !live && m.phase === "play" && !s.done; if (show && !this.dots.length) this.dots = Array.from({ length: 12 }, () => { const d = new THREE.Mesh(this.line.geometry, this.line.material); this.group.add(d); return d; }); this.dots.forEach((d) => (d.visible = false)); if (show) { const t = bowlNow(now), p = roll({ ...t, p: Math.min(0.9, Math.max(0.5, t.p)) }, 0).ball; this.dots.forEach((d, i) => { const q = p[Math.min(p.length - 1, Math.floor((i + 1) * 7.5))]; d.visible = q[1] < LANE.long * 0.86 && Math.abs(q[0]) < LANE.half; d.position.set(this.x + q[0], 0.066, -q[1]); d.scale.set(0.05, 1, 0.26); }); sportOut.throwNow = () => bowlNow(now); } else if (mine) sportOut.throwNow = null;
  }
  private start() { return bowlNow(0).a * (LANE.half - LANE.ball); }
}
const countBits = (n: number) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
/** The throw as it would be now: before the press one shifts the ball, while pressing one bends its way. */
export function bowlNow(now: number) { const held = sportIn.since > 0, a = Math.max(-1, Math.min(1, (held ? sportIn.x0 : sportIn.x) * 2.2)), b = held ? Math.max(-1, Math.min(1, (sportIn.x - sportIn.x0) * 2.6)) : 0; return { a, b, p: held && now ? Math.min(1, (now - sportIn.since) / 1.25) : 0 }; }

class Range extends Lane {
  private target = this.make("s_target"); private fly = this.make("s_arrow"); private stuck: THREE.Mesh[] = []; private stage = -1; private shot = 0; private flag = this.make("s_flag"); private cross: THREE.Group;
  constructor(c: Court, seat: number, say: Say) { super(c, seat, say); this.cross = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color: "#FFF2DC", depthTest: false, transparent: true, toneMapped: false, fog: false }), ringGeo = new THREE.RingGeometry(0.86, 1, 36), dot = new THREE.CircleGeometry(0.16, 16); this.own.push(mat, ringGeo, dot); this.cross.add(new THREE.Mesh(ringGeo, mat), new THREE.Mesh(dot, mat)); this.cross.renderOrder = 31; this.cross.children.forEach((q) => (q.renderOrder = 31)); this.group.add(this.cross); this.flag.position.set(seat === 0 ? COURTS.archery.lane * -1.5 - 1.7 : 99, 2.1, -3); this.flag.visible = seat === 0; }
  update(m: SoloMatch, s: SoloSeat, now: number, mine: boolean, cam: THREE.Camera, swing: () => void) {
    const flying = !!s.shot && now < s.shot.at + 0.95, stage = flying ? s.shot!.stage : stageOf("archery", s), far = ARCHERY.far[stage]; if (stage !== this.stage) { this.stage = stage; for (const a of this.stuck) a.removeFromParent(); this.stuck = []; } this.target.position.set(this.x, 0, -far); if (!s.shot) this.shot = 0; this.fly.visible = false;
    if (s.shot && s.shot.n !== this.shot) { this.shot = s.shot.n; this.seen = 0; swing(); }
    if (s.shot && this.seen < 2) { const h = shoot(s.shot.t, far, m.wind[s.shot.stage] ?? 0), k = (now - s.shot.at) / (0.25 + far * 0.02), y1 = ARCHERY.height + h.y; if (k < 1) { this.fly.visible = true; const e = Math.max(0, k); this.fly.position.set(this.x + 0.1 + (h.x - 0.1) * e, 1.35 + (y1 - 1.35) * e + Math.sin(e * Math.PI) * 0.25, -0.5 - (far - 0.5) * e); this.fly.rotation.set(-Math.cos(e * Math.PI) * 0.06, Math.PI, 0); }
      else { this.seen = 2; if (h.points > 0) { const a = this.make("s_arrow"); a.position.set(this.x + h.x, y1, -far - 0.09); a.rotation.set(0.05, Math.PI, 0); a.scale.setScalar(1.7); this.stuck.push(a); } this.at(h.points ? "sport_thunk" : "sport_miss", this.x + h.x, 1.3, -far, 1, 1 + h.points * 0.02); } }
    const wind = m.wind[stage] ?? 0; this.flag.rotation.set(0, wind >= 0 ? 0 : Math.PI, (0.9 - Math.min(0.85, Math.abs(wind) * 0.3)) * (wind >= 0 ? -1 : -1) + Math.sin(now * 5) * 0.06);
    const show = mine && !flying && m.phase === "play" && !s.done; this.cross.visible = show; if (mine) sportOut.throwNow = null;
    if (show) { const z = this.court.root.position.z - far, held = sportIn.since ? now - sportIn.since : 0, p = pointed(cam, z), w = sportIn.since ? swayAt(now, held) : [0, 0], k = far / ARCHERY.far[0], X = p.x + w[0] * k, Y = p.y + w[1] * k; this.cross.position.set(X - this.court.root.position.x, Y, -far + 0.15); this.cross.quaternion.copy(cam.quaternion); this.cross.scale.setScalar((0.11 + (sportIn.since ? Math.max(0, 0.5 - held) * 0.5 : 0.1)) * (1 + stage * 0.35)); const a = Math.max(-1, Math.min(1, (X - this.court.root.position.x - this.x) / 3)), b = Math.max(-1, Math.min(1, (Y - ARCHERY.height) / 3)); sportOut.throwNow = (h) => ({ a, b, p: Math.min(1, h / 0.7) }); }
  }
}
class Hoops extends Lane {
  private racks = this.seat === 0 ? this.make("s_racks") : null;
  private ball = this.make("s_ball_basket"); private gold = this.make("s_ball_gold"); private shot = 0;
  update(m: SoloMatch, s: SoloSeat, now: number, mine: boolean, _cam: THREE.Camera, swing: () => void) {
    this.racks?.position.set(0, 0, 0); if (!s.shot) this.shot = 0; if (s.shot && s.shot.n !== this.shot) { this.shot = s.shot.n; this.seen = 0; swing(); } this.ball.visible = this.gold.visible = false; const c = COURTS.basket, t = s.shot ? (now - s.shot.at) / 1.0 : 9, n = s.tries.length - (t < 1.2 ? 1 : 0), ball = n % BASKET.balls === BASKET.balls - 1 ? this.gold : this.ball;
    if (s.shot && t < 1.25) { const from = standOf("basket", this.seat, { ...s, tries: s.tries.slice(0, -1) }), fx = from.x - c.x, fz = from.z - c.z, got = s.tries[s.tries.length - 1] > 0, off = s.shot.t.p - BASKET.zone[s.shot.stage]; ball.visible = true; const e = Math.max(0, Math.min(1, t / 0.8)), over = got ? 0 : off > 0 ? -0.34 : 0.32, d = Math.hypot(fx, fz) || 1, hx = (fx / d) * over, hz = (fz / d) * over;
      if (t < 0.8) ball.position.set(fx * 0.94 + (hx - fx * 0.94) * e, 1.75 + (BASKET.hoop + 0.12 - 1.75) * e + 4 * 1.25 * e * (1 - e), fz * 0.94 + (hz - fz * 0.94) * e); else { const g = (t - 0.8) / 0.45; if (got) ball.position.set(0, BASKET.hoop + 0.1 - g * g * 2.4 - g * 0.3, 0); else ball.position.set(hx * (1 + g * 4), BASKET.hoop + 0.1 + g * 0.8 - g * g * 3.2, hz * (1 + g * 4)); if (!this.seen) { this.seen = 1; this.at(got ? "sport_swish" : "sport_rim", 0, BASKET.hoop, 0); } } ball.rotation.set(-now * 7, 0, 0); }
    else if (!s.done && m.phase === "play") { const p = standOf("basket", this.seat, s), held = mine && sportIn.since ? 0.25 : 0; ball.visible = true; ball.position.set(p.x - c.x - Math.sin(p.yaw) * 0.42, 1.12 + held, p.z - c.z - Math.cos(p.yaw) * 0.42); ball.rotation.set(0, p.yaw, 0); }
    if (mine) sportOut.throwNow = m.phase === "play" && !s.done && t > 1.2 ? (h) => ({ a: 0, b: 0, p: Math.min(1, h / BASKET.fill) }) : null;
  }
}
class Shelf extends Lane {
  private ball = this.make("s_ball_cans"); private cans: THREE.Mesh[] = []; private stage = -1; private shot = 0; private hit: ReturnType<typeof knock> | null = null; private aim: THREE.Mesh;
  constructor(c: Court, seat: number, say: Say) { super(c, seat, say); const g = new THREE.RingGeometry(0.09, 0.12, 28), m = new THREE.MeshBasicMaterial({ color: "#FFF2DC", depthTest: false, transparent: true, toneMapped: false, fog: false }); this.own.push(g, m); this.aim = new THREE.Mesh(g, m); this.aim.renderOrder = 31; this.group.add(this.aim); }
  update(m: SoloMatch, s: SoloSeat, now: number, mine: boolean, cam: THREE.Camera, swing: () => void) {
    const t = s.shot ? now - s.shot.at : 99, live = t < 1.5, stage = live ? s.shot!.stage : stageOf("cans", s), FLY = 0.38; if (stage !== this.stage) { this.stage = stage; for (const c of this.cans) c.removeFromParent(); this.cans = STACKS[stage].map((_, i) => this.make(`s_can${i % 3}`)); }
    if (!s.shot) { this.shot = 0; this.hit = null; } if (s.shot && s.shot.n !== this.shot) { this.shot = s.shot.n; this.hit = knock(s.shot.t, s.shot.stage, s.shot.was); this.seen = 0; swing(); }
    const stand = live ? s.shot!.was : s.left || (s.done ? 0 : stackFull(stage)); STACKS[stage].forEach((c, i) => { const q = this.cans[i], f = live ? this.hit?.fall.find((x) => x.i === i) : undefined, k = f ? t - FLY - f.late : -1; q.visible = !!((stand >> i) & 1); q.position.set(this.x + c.x, CANS.shelf + c.y, -CANS.far); q.rotation.set(0, i * 1.3, 0); if (f && k > 0) { q.position.x += f.push * k * 1.7; q.position.y = Math.max(0.05, q.position.y + 1.1 * k - 5.2 * k * k); q.position.z -= k * 0.9; q.rotation.set(-k * 7, i * 1.3, -f.push * k * 8); q.visible = k < 0.95; } });
    if (live && this.hit && t > FLY && !this.seen) { this.seen = 1; this.at(this.hit.fall.length ? "sport_clank" : "sport_miss", this.x, 1, -CANS.far, Math.min(1, 0.45 + this.hit.fall.length * 0.09)); }
    this.ball.visible = !s.done && m.phase === "play"; if (live && this.hit) { const e = Math.min(1, t / FLY), h = this.hit; this.ball.visible = t < 0.9; const over = Math.max(0, t - FLY); this.ball.position.set(this.x + 0.2 + (h.x - 0.2) * e, 1.45 + (CANS.shelf + h.y - 1.45) * e + Math.sin(e * Math.PI) * 0.35 - over * over * 4, 0.1 - (CANS.far + 0.1) * e - over * 1.6); this.ball.rotation.set(-now * 12, 0, 0); } else this.ball.position.set(this.x + 0.28, 1.18, 0.02);
    const show = mine && !live && m.phase === "play" && !s.done; this.aim.visible = show; if (mine) sportOut.throwNow = null; if (show) { const p = pointed(cam, this.court.root.position.z - CANS.far), X = p.x - this.court.root.position.x - this.x, Y = p.y - CANS.shelf; this.aim.position.set(this.x + X, p.y, -CANS.far + 0.3); this.aim.quaternion.copy(cam.quaternion); const a = Math.max(-1, Math.min(1, X / 2.2)), b = Math.max(-1, Math.min(1, Y / 1.6)); sportOut.throwNow = (h) => ({ a, b, p: Math.min(1, 0.25 + h / 0.9) }); }
  }
}

/** All courts together, with the camera of the own match. */
export class Sports {
  private courts = new Map<SportId, Court>(); private big: BigCourt | null = null;
  /** The computer players on the big court. */
  rows(m: Match | undefined, now: number, rows: readonly number[][]) { if (hoopsOf(m)) this.big?.rows(m, now, rows); }
  constructor(private assets: Assets, private mat: THREE.Material, private quality: Quality, private root: THREE.Object3D, private say: Say) {}
  update(list: readonly Match[] | undefined, now: number, dt: number, you: string, cam: THREE.Camera, figure: (pid: string) => Avatar | null) {
    if (!this.assets.has("s_gate")) return; for (const [k, c] of this.courts) if (!list?.some((m) => m.sport === k && m.phase !== "wait")) { c.dispose(); this.courts.delete(k); }
    const h = list?.find((m) => hoopsOf(m) && m.phase !== "wait"); if (!hoopsOf(h)) { this.big?.dispose(); this.big = null; } else { if (!this.big) { this.big = new BigCourt(this.assets, this.mat, this.quality, this.say); this.root.add(this.big.root); } this.big.update(h, now, dt, you, cam, figure); }
    for (const m of list ?? []) { if (m.phase === "wait" || hoopsOf(m)) continue; let c = this.courts.get(m.sport); if (!c) { c = new Court(this.assets, this.mat, this.quality, m.sport, this.say); this.root.add(c.root); this.courts.set(m.sport, c); } c.update(m, now, dt, you, cam, figure); }
  }
  /** Behind the own figure over the net; at the line for everybody else. Returns the angle of view. */
  shot(m: Match, seat: number, now: number, out: { from: THREE.Vector3; at: THREE.Vector3 }): number {
    const c = COURTS[m.sport], p = placeOf(m, seat, now); if (rallyOf(m)) { const k = sgn(seat as 0 | 1), q = { tennis: [3.5, 5, 48], pingpong: [3.15, 1.75, 50], volley: [2.9, 5.6, 50] }[m.sport]; out.from.set(c.x + (p.x - c.x) * 0.55, q[0], c.z + k * (RALLY[m.sport].base + q[1])); out.at.set(c.x + (p.x - c.x) * 0.25, m.sport === "pingpong" ? 0.75 : m.sport === "volley" ? 1.5 : 0.7, c.z - k * RALLY[m.sport].base * 0.35); return q[2]; } if (!soloOf(m)) return 55;
    const s = m.seats[seat]; if (m.sport === "bowling") { const l = s.shot ? now - s.shot.at : 9, k = l < 3.2 ? Math.max(0, Math.min(1, (l - 0.3) / 1.5)) : 0, e = k * k * (3 - 2 * k); const x = c.x + (seat - 1.5) * c.lane; out.from.set(x, 2.35 - e * 0.95, c.z + 2.5 - e * 9.6); out.at.set(x, 0.15, c.z - LANE.long * (0.62 + e * 0.38)); return 44; }
    if (m.sport === "archery") { const st = s.shot && now < s.shot.at + 1.1 ? s.shot.stage : stageOf("archery", s), far = ARCHERY.far[st]; out.from.set(p.x + 0.42, 1.62, p.z + 0.75); out.at.set(p.x, ARCHERY.height + 0.1, c.z - far); return Math.max(9, (Math.atan(1.35 / (far + 1)) * 360) / Math.PI); }
    if (m.sport === "basket") { const d = Math.hypot(p.x - c.x, p.z - c.z); out.from.set(c.x + ((p.x - c.x) * (d + 2.5)) / d + Math.cos(p.yaw) * 0.7, 2.1, c.z + ((p.z - c.z) * (d + 2.5)) / d - Math.sin(p.yaw) * 0.7); out.at.set(c.x, 2.25, c.z); return 50; }
    out.from.set(p.x + 0.3, 2.3, p.z + 1.25); out.at.set(p.x, 1.15, c.z - CANS.far); return 36;
  }
  dispose() { this.big?.dispose(); this.big = null; for (const c of this.courts.values()) c.dispose(); this.courts.clear(); }
}
export const playing = (m: Match | undefined): m is Match => !!m && m.phase !== "wait";
