// The climbable world: pieces, their movement (a pure function of the shared clock) and collision queries.
import type { Shape, Shapes } from "./shapes";
export type Kind = "mv" | "rot" | "crumble" | "bounce" | "vent" | "whale" | "swing" | "timed" | "lift" | "belt";
export interface Piece {
  a: string; x: number; y: number; z: number; r: number; s: number;
  /** behaviour: kind and numbers. mv: [dx,dy,dz,period,phase] · rot: [speed] · crumble: [] · bounce: [speed] · vent: [speed,period,phase] · whale: [phase, x1,y1,z1 … see whalePose]
   *  swing: [rope length, angle, period, phase, dx, dz] · timed: [period, phase, share that it is there] · lift: [height, period, phase] · belt: [vx, vz] */
  k?: Kind; p?: number[];
  /** biome 0…7 */ b: number;
  /** hub number: rest fire and, in checkpoint mode, a place to come back to */ hub?: number;
  /** route: 0 main, 1 side way, 2 shortcut, 3 scenery that can be stood on */ w: number;
  /** surface: 1 = ice, 2 = sticky syrup, 3 = butter */ ice?: 1 | 2 | 3;
}
/** gusts between two heights: push in direction a, on for a share of the period */
export interface Wind { y0: number; y1: number; a: number; f: number; T: number; ph: number }
export const gust = (w: Wind, t: number): number => { const q = ((t / w.T + w.ph) % 1 + 1) % 1; return q < 0.45 ? Math.sin(q / 0.45 * Math.PI) : 0; };
/** a bell that starts a timed run to the next rest fire */
export interface Trial { x: number; y: number; z: number; from: number; to: number; s: number }
export interface Lift { x: number; z: number; y0: number; y1: number; r: number; b: number }
export interface Coin { x: number; y: number; z: number; v: number }
export interface Sign { x: number; y: number; z: number; r: number; id: number }
export interface Edge { a: number; b: number; /** window in metres in which the take-off works */ m: number; w: number }
export interface Level { v: number; pieces: Piece[]; edges: Edge[]; coins: Coin[]; signs: Sign[]; lifts: Lift[]; winds: Wind[]; trials: Trial[]; hubs: number[]; traders: number[]; bands: number[]; top: number; goal: number }
export interface Pose { x: number; y: number; z: number; r: number; off: boolean }

const TAU = Math.PI * 2, smooth = (t: number) => t * t * (3 - 2 * t);
/** The star whale: waits at the lower pulpit, climbs, waits at the upper one, dives back in a wide arc. p = [phase, x0,y0,z0, x1,y1,z1, turns] */
export const WHALE = { wait: 10, up: 46, down: 40 };
export function whalePose(p: number[], t: number, o: Pose) {
  const { wait, up, down } = WHALE, T = wait * 2 + up + down; let q = (((t + p[0]) % T) + T) % T;
  const a0 = Math.atan2(p[3], p[1]), r0 = Math.hypot(p[1], p[3]), a1 = Math.atan2(p[6], p[4]) , r1 = Math.hypot(p[4], p[6]); let da = ((a1 - a0) % TAU + TAU) % TAU; if (da < 1.2) da += TAU;
  let f: number, out = 0;
  if (q < wait) f = 0; else if ((q -= wait) < up) { f = smooth(q / up); out = Math.sin(Math.PI * q / up) * 16; } else if ((q -= up) < wait) f = 1; else { q -= wait; f = 1 - smooth(q / down); out = Math.sin(Math.PI * q / down) * 60; }
  const a = a0 + da * f, r = r0 + (r1 - r0) * f + out; o.x = Math.cos(a) * r; o.z = Math.sin(a) * r; o.y = p[2] + (p[5] - p[2]) * f + Math.sin(t * 0.7) * 0.12; o.r = -a - Math.PI / 2; o.off = false; return o;
}
export class World {
  time = 0;
  /** pieces that gave way: index → time of the first touch */
  touched = new Map<number, number>();
  private grid = new Map<number, number[]>(); private dyn: number[] = [];
  private static C = 10;
  pieces: Piece[] = []; private sh: Shape[] = []; private big: number[] = [];
  lifts: Lift[] = []; winds: Wind[] = [];
  private pose0: Pose = { x: 0, y: 0, z: 0, r: 0, off: false };
  constructor(public shapes: Shapes) {}
  static of(l: Level, s: Shapes) { const w = new World(s); for (const p of l.pieces) w.add(p); w.lifts = l.lifts; w.winds = l.winds ?? []; return w; }
  private key(x: number, y: number, z: number) { return (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512); }
  add(o: Piece): number {
    // always the same fields in the same order: the collision loops run several times faster
    const p: Piece = { a: o.a, x: o.x, y: o.y, z: o.z, r: o.r, s: o.s, k: o.k, p: o.p, b: o.b, hub: o.hub, w: o.w, ice: o.ice }, i = this.pieces.push(p) - 1, h = this.shapes[p.a]; if (!h) throw new Error("no shape " + p.a); this.sh.push(h);
    if (p.k === "mv" || p.k === "whale" || p.k === "rot" || p.k === "swing" || p.k === "lift") { this.dyn.push(i); return i; }
    const C = World.C, R = h.r * p.s; if (R > 60) { this.big.push(i); return i; }
    for (let x = Math.floor((p.x - R) / C); x <= Math.floor((p.x + R) / C); x++) for (let z = Math.floor((p.z - R) / C); z <= Math.floor((p.z + R) / C); z++) for (let y = Math.floor((p.y + h.min[1] * p.s) / C); y <= Math.floor((p.y + h.max[1] * p.s) / C); y++) { const k = this.key(x, y, z), l = this.grid.get(k); if (l) l.push(i); else this.grid.set(k, [i]); }
    return i;
  }
  /** takes the newest pieces away again (level building) */
  cut(n: number) { while (this.pieces.length > n) { const i = this.pieces.length - 1; for (const [k, l] of this.grid) if (l.includes(i)) { const m = l.filter((q) => q !== i); if (m.length) this.grid.set(k, m); else this.grid.delete(k); } this.dyn = this.dyn.filter((q) => q !== i); this.pieces.pop(); this.sh.pop(); } }
  shape(i: number) { return this.sh[i]; }
  pose(i: number, t: number, o: Pose = this.pose0): Pose {
    const p = this.pieces[i], q = p.p as number[]; o.x = p.x; o.y = p.y; o.z = p.z; o.r = p.r; o.off = false; if (p.k === undefined) return o;
    if (p.k === "mv") { const f = Math.sin((t / q[3] + q[4]) * TAU); o.x += q[0] * f; o.y += q[1] * f; o.z += q[2] * f; }
    else if (p.k === "swing") { const a = q[1] * Math.sin((t / q[2] + q[3]) * TAU), s = Math.sin(a) * q[0]; o.x += q[4] * s; o.z += q[5] * s; o.y += q[0] * (1 - Math.cos(a)); }
    else if (p.k === "lift") { let f = ((t / q[1] + q[2]) % 1 + 1) % 1; f = f < 0.25 ? 0 : f < 0.5 ? smooth((f - 0.25) * 4) : f < 0.75 ? 1 : 1 - smooth((f - 0.75) * 4); o.y += q[0] * f; }
    else if (p.k === "timed") o.off = ((t / q[0] + q[1]) % 1 + 1) % 1 > q[2];
    else if (p.k === "rot") o.r += t * q[0];
    else if (p.k === "whale") whalePose(q, t, o);
    else if (p.k === "crumble") { const a = this.touched.get(i); if (a !== undefined) { const d = t - a; if (d > 5.5) this.touched.delete(i); else if (d > 1.1) { o.y -= 10 * (d - 1.1) ** 2; o.off = true; } } }
    return o;
  }
  private L: number[] = [];
  near(x: number, y: number, z: number, r: number): number[] {
    const L = this.L; L.length = 0; const C = World.C;
    for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let k = Math.floor((z - r) / C); k <= Math.floor((z + r) / C); k++) for (let j = Math.floor((y - r) / C); j <= Math.floor((y + r + 1.8) / C); j++) { const l = this.grid.get(this.key(i, j, k)); if (l) for (const q of l) if (!L.includes(q)) L.push(q); }
    for (const q of this.dyn) { const p = this.pieces[q]; if (p.k === "whale" || (Math.abs(p.y - y) < 20 && Math.abs(p.x - x) < 26 && Math.abs(p.z - z) < 26)) L.push(q); } for (const q of this.big) L.push(q); return L;
  }
  private qp: Pose = { x: 0, y: 0, z: 0, r: 0, off: false };
  /** height of the ground under a point between y1 and y0 */
  down(x: number, z: number, y1: number, y0: number, out?: { ny: number; i: number }): number {
    let best = -Infinity; const nn = { ny: 1 };
    for (const i of this.near(x, y0, z, 0.1).slice()) this.one(i, x, z, y1, y0, best, nn, (h) => { best = h; if (out) { out.ny = nn.ny; out.i = i; } });
    if (y1 - y0 > 9) for (let y = y0 + 9; y < y1 + 9; y += 9) for (const i of this.near(x, Math.min(y, y1), z, 0.1).slice()) this.one(i, x, z, y1, y0, best, nn, (h) => { best = h; if (out) { out.ny = nn.ny; out.i = i; } });
    return best;
  }
  private one(i: number, x: number, z: number, y1: number, y0: number, best: number, nn: { ny: number }, hit: (h: number) => void) {
    const o = this.pose(i, this.time, this.qp); if (o.off) return; const p = this.pieces[i], h = this.sh[i], dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz > (h.r * p.s) ** 2) return;
    const c = Math.cos(o.r), s = Math.sin(o.r), k = p.s, y = h.down((dx * c - dz * s) / k, (dx * s + dz * c) / k, (y1 - o.y) / k, (y0 - o.y) / k, nn) * k + o.y; if (y > best) hit(y);
  }
  /** deepest contact of a ball; calls back with push-out vector and piece */
  ball(cx: number, cy: number, cz: number, r: number, list: number[], f: (nx: number, ny: number, nz: number, depth: number, i: number) => void) {
    for (const i of list) {
      const p = this.pieces[i], h = this.sh[i], o = this.pose(i, this.time, this.qp); if (o.off) continue; const k = p.s, dx = cx - o.x, dz = cz - o.z, dy = cy - o.y;
      if (dx * dx + dz * dz > (h.r * k + r) ** 2 || dy > h.max[1] * k + r || dy < h.min[1] * k - r) continue;
      const c = Math.cos(o.r), s = Math.sin(o.r), x = (dx * c - dz * s) / k, z = (dx * s + dz * c) / k, y = dy / k, rr = r / k, t = h.t, n = h.n; let bd = rr, bx = 0, by = 0, bz = 0, hit = false;
      h.near(x, z, rr, (q) => {
        const e = q * 9, nx = n[q * 3], ny = n[q * 3 + 1], nz = n[q * 3 + 2], d0 = (x - t[e]) * nx + (y - t[e + 1]) * ny + (z - t[e + 2]) * nz; if (d0 < -rr || d0 > rr) return;
        closest(x, y, z, t, e); const gx = x - C0, gy = y - C1, gz = z - C2; let d = Math.hypot(gx, gy, gz); if (d >= bd && !(d0 < 0 && d < rr)) return;
        if (d0 < 0) { if (d > 0.6 * rr) return; if (hit && bd <= -d) return; bd = -d; bx = nx; by = ny; bz = nz; hit = true; return; }
        if (d < 1e-6) { bx = nx; by = ny; bz = nz; d = 0; } else { bx = gx / d; by = gy / d; bz = gz / d; } if (d < bd) { bd = d; hit = true; }
      });
      if (hit) f(bx * c + bz * s, by, -bx * s + bz * c, (rr - bd) * k, i);
    }
  }
}
let C0 = 0, C1 = 0, C2 = 0;
/** closest point of a triangle (Ericson) */
function closest(px: number, py: number, pz: number, t: Float32Array, o: number) {
  const ax = t[o], ay = t[o + 1], az = t[o + 2], abx = t[o + 3] - ax, aby = t[o + 4] - ay, abz = t[o + 5] - az, acx = t[o + 6] - ax, acy = t[o + 7] - ay, acz = t[o + 8] - az;
  const apx = px - ax, apy = py - ay, apz = pz - az, d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) { C0 = ax; C1 = ay; C2 = az; return; }
  const bpx = apx - abx, bpy = apy - aby, bpz = apz - abz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) { C0 = ax + abx; C1 = ay + aby; C2 = az + abz; return; }
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); C0 = ax + abx * v; C1 = ay + aby * v; C2 = az + abz * v; return; }
  const cpx = apx - acx, cpy = apy - acy, cpz = apz - acz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) { C0 = ax + acx; C1 = ay + acy; C2 = az + acz; return; }
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); C0 = ax + acx * w; C1 = ay + acy * w; C2 = az + acz * w; return; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); C0 = ax + abx + (acx - abx) * w; C1 = ay + aby + (acy - aby) * w; C2 = az + abz + (acz - abz) * w; return; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; C0 = ax + abx * v + acx * w; C1 = ay + aby * v + acy * w; C2 = az + abz * v + acz * w;
}
