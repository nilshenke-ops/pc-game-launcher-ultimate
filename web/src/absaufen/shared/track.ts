// A closed railway in the air: a smooth curve through a few points, and how fast a train runs along it. The speed follows from
// the height (what comes down gets faster), a chain pulls uphill, brakes catch the train before the station. Pure arithmetic: server
// and pages come to the same place at the same time.
export type Point = readonly [x: number, y: number, z: number];
export interface TrackPlan { points: readonly Point[]; /** seconds in the station */ rest: number; /** the chain pulls until here: number of a point */ chain: number; /** metres a second on the chain */ pull: number; /** slowest and fastest away from it */ min: number; max: number; /** loss by friction per metre */ drag: number }
export interface Spot { x: number; y: number; z: number; /** direction of the track, not normalised to the ground: dy is the climb */ dx: number; dy: number; dz: number; /** lean into the bend */ roll: number }
const STEP = 0.25, G = 9.8, /** seconds in which a train starts and stops as softly as a lift */ EASE = 1.6;
export class Track {
  readonly length: number; readonly lap: number; readonly rest: number;
  private p: number[][] = []; private lean: number[] = []; /** direction at every step, evened out */ private way: number[][] = []; private at: number[] = [0];
  constructor(plan: TrackPlan) {
    const c = plan.points, n = c.length, raw: number[][] = [], from: number[] = [];
    // a centripetal curve does not swing out before tight bends
    for (let i = 0; i < n; i++) {
      const q = [c[(i + n - 1) % n], c[i], c[(i + 1) % n], c[(i + 2) % n]], k = [0, 0, 0, 0]; for (let j = 1; j < 4; j++) k[j] = k[j - 1] + Math.sqrt(Math.hypot(q[j][0] - q[j - 1][0], q[j][1] - q[j - 1][1], q[j][2] - q[j - 1][2]));
      from.push(raw.length); for (let s = 0; s < 40; s++) { const t = k[1] + ((k[2] - k[1]) * s) / 40, mix = (a: number[] | Point, b: number[] | Point, u: number, v: number) => [0, 1, 2].map((d) => (a[d] * (v - t) + b[d] * (t - u)) / (v - u)); const a1 = mix(q[0], q[1], k[0], k[1]), a2 = mix(q[1], q[2], k[1], k[2]), a3 = mix(q[2], q[3], k[2], k[3]), b1 = mix(a1, a2, k[0], k[2]), b2 = mix(a2, a3, k[1], k[3]); raw.push(mix(b1, b2, k[1], k[2])); }
    }
    raw.push(raw[0].slice()); const sum = [0]; for (let i = 1; i < raw.length; i++) sum.push(sum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1], raw[i][2] - raw[i - 1][2]));
    this.length = sum[sum.length - 1]; const m = Math.round(this.length / STEP), ds = this.length / m; let j = 0;
    for (let i = 0; i < m; i++) { const s = i * ds; while (sum[j + 1] < s) j++; const u = (s - sum[j]) / (sum[j + 1] - sum[j] || 1); this.p.push([0, 1, 2].map((d) => raw[j][d] + (raw[j + 1][d] - raw[j][d]) * u)); }
    // where two arcs meet the bend would change all at once: round that off
    const even = (l: number[], w: number, times: number) => { for (let n = 0; n < times; n++) { const o = l.slice(); for (let i = 0; i < m; i++) { let q = 0; for (let j = -w; j <= w; j++) q += o[(i + j + m) % m]; l[i] = q / (2 * w + 1); } } return l; };
    { const c = [0, 1, 2].map((q) => even(this.p.map((a) => a[q]), 2, 4)); this.p = this.p.map((_, i) => [c[0][i], c[1][i], c[2][i]]); }
    this.way = this.p.map((_, i) => [0, 1, 2].map((q) => this.p[(i + 3) % m][q] - this.p[(i + m - 3) % m][q])); for (let n = 0; n < 3; n++) this.way = this.way.map((_, i) => [0, 1, 2].map((q) => { let w = 0; for (let j = -2; j <= 2; j++) w += this.way[(i + j + m) % m][q]; return w / 5; }));
    const side = Array.from({ length: m }, (_, i) => { const a = this.p[(i + m - 6) % m], b = this.p[i], c = this.p[(i + 6) % m], x1 = b[0] - a[0], z1 = b[2] - a[2], x2 = c[0] - b[0], z2 = c[2] - b[2]; return Math.atan2(x1 * z2 - z1 * x2, x1 * x2 + z1 * z2) / (6 * ds); });
    for (let i = 0; i < m; i++) { let k = 0; for (let j = -10; j <= 10; j++) k += side[(i + j + m) % m] / 21; this.lean.push(Math.max(-0.6, Math.min(0.6, k * 2.6)) * Math.max(0, Math.min(1, (this.p[i][1] - 0.6) / 1.6))); }
    // the run: metre by metre
    const top = sum[from[plan.chain]]; let v = 0.4; const speed: number[] = []; for (let i = 0; i < m; i++) {
      const s = i * ds, a = this.p[i], b = this.p[(i + 1) % m]; v = Math.sqrt(Math.max(0, v * v + 2 * G * (a[1] - b[1]) - 2 * plan.drag * v * v * ds)); v = s < top ? plan.pull : Math.max(plan.min, Math.min(plan.max, v));
      const go = Math.min(v, Math.sqrt(0.16 + 2.4 * s), Math.sqrt(0.16 + 2 * 3.4 * Math.max(0, this.length - s - ds))); speed.push(go); if (s >= top) v = Math.min(v, Math.max(go, plan.min));
    }
    even(speed, 4, 4); for (let i = 0; i < m; i++) this.at.push(this.at[i] + ds / Math.max(0.35, speed[i]));
    this.rest = plan.rest; this.lap = plan.rest + this.at[m] + EASE;
  }
  /** Metres run since the station, `t` seconds after the train came to rest there. */
  run(t: number): number {
    const w = (((t % this.lap) + this.lap) % this.lap) - this.rest; if (w <= 0) return 0; const all = this.at[this.at.length - 1], end = all + EASE - w, soft = (k: number) => EASE * k * k * k * (1 - k / 2), u = w < EASE ? soft(w / EASE) : end < EASE ? all - soft(end / EASE) : w - EASE / 2;
    let a = 0, b = this.at.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (this.at[c] <= u) a = c; else b = c; }
    // between two steps the speed changes evenly too: a train never jerks
    const h = this.at[b] - this.at[a], k = (u - this.at[a]) / h, m0 = a ? (2 * h) / (this.at[b] - this.at[a - 1]) : 0, m1 = b < this.at.length - 1 ? (2 * h) / (this.at[b + 1] - this.at[a]) : 0;
    return ((a + k * m0 + k * k * (3 - 2 * m0 - m1) + k * k * k * (m0 + m1 - 2)) * this.length) / this.p.length;
  }
  resting(t: number) { return ((t % this.lap) + this.lap) % this.lap <= this.rest; }
  spot(s: number, out: Spot): Spot {
    const m = this.p.length, k = ((((s / this.length) % 1) + 1) % 1) * m, i = Math.floor(k) % m, u = k - Math.floor(k), a = this.p[i], b = this.p[(i + 1) % m], e = this.p[(i + m - 1) % m], f = this.p[(i + 2) % m], c = this.way[i], d = this.way[(i + 1) % m];
    // a cubic curve through the steps and a direction that turns evenly: otherwise everybody on board feels every single step
    const soft = (q: number) => a[q] + 0.5 * u * (b[q] - e[q] + u * (2 * e[q] - 5 * a[q] + 4 * b[q] - f[q] + u * (3 * (a[q] - b[q]) + f[q] - e[q])));
    out.x = soft(0); out.y = soft(1); out.z = soft(2); out.dx = c[0] + (d[0] - c[0]) * u; out.dy = c[1] + (d[1] - c[1]) * u; out.dz = c[2] + (d[2] - c[2]) * u; out.roll = this.lean[i] + (this.lean[(i + 1) % m] - this.lean[i]) * u; return out;
  }
}
