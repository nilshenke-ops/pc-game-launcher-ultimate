// The walk net of the bots: one node per standing place, on every storey of every 1 m cell, with links for walking, ducking,
// jumping up, dropping down and ladders. Built from the same solids that stop players and bullets.
import { Heap } from "./world";
import type { World } from "./world";

export interface Way { x: number; z: number; y: number; /** How to get here from the point before. */ how: "walk" | "jump" | "drop" | "ladder"; low: boolean }
const HOW = ["walk", "jump", "drop", "ladder"] as const, R = 0.34, DUCK = 1.3, TALL = 1.84;
const N8: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export class Nav {
  /** Per node: cell, height, needs ducking, next to a wall. */ cell: number[] = []; y: number[] = []; low: boolean[] = []; wall: boolean[] = [];
  /** Per node: target, price, kind – three numbers a link. */ links: number[][] = []; private at: number[][]; private seen: Uint32Array; private cost: Float32Array; private from: Int32Array; private how: Uint8Array; private run = 0; private open = new Heap();
  /** The match that asks: its fires make ways dearer. */ live: World;
  constructor(private w: World) {
    this.live = w;
    const W = w.w, D = w.d, at: number[][] = this.at = Array.from({ length: W * D }, () => []);
    for (let z = 1; z < D - 1; z++) for (let x = 1; x < W - 1; x++) for (const y of this.floors(x, z)) { const cx = x + 0.5, cz = z + 0.5; if (!this.fits(cx, cz, R, y, 0.5, DUCK)) continue; at[z * W + x].push(this.y.length); this.cell.push(z * W + x); this.y.push(y); this.low.push(!this.fits(cx, cz, R, y, 0.5, TALL)); this.wall.push(false); this.links.push([]); }
    for (let i = 0; i < this.y.length; i++) this.link(i);
    for (const l of w.m.ladders) { const a = this.near(l.x + 0.5, l.z + 0.5, 0), v = w.ladderWall(l), b = this.pick(l.x + v.x, l.z + v.z, l.top, 0.4) ?? this.pick(l.x + v.x * 2, l.z + v.z * 2, l.top, 0.4); if (a >= 0 && b !== null) this.links[a].push(b, 6 + l.top * 1.6, 3); }
    // only what can be reached from a starting place counts
    const ok = new Uint8Array(this.y.length), q: number[] = []; for (const s of [...w.m.spawns, ...(w.m.plots ?? []).flatMap((p) => p.spawns)].flat()) { const i = this.near(s.x, s.z, s.y ?? w.ground(s.x, s.z)); if (i >= 0 && !ok[i]) { ok[i] = 1; q.push(i); } }
    while (q.length) { const l = this.links[q.pop()!]; for (let k = 0; k < l.length; k += 3) if (!ok[l[k]]) { ok[l[k]] = 1; q.push(l[k]); } }
    for (const c of at) for (let k = c.length - 1; k >= 0; k--) if (!ok[c[k]]) c.splice(k, 1);
    const n = this.y.length; this.seen = new Uint32Array(n); this.cost = new Float32Array(n); this.from = new Int32Array(n); this.how = new Uint8Array(n);
  }
  private floors(ix: number, iz: number) {
    const w = this.w, x = ix + 0.5, z = iz + 0.5, c = w.cell(x, z), l: number[] = c.mat === "rail" || c.top < -3.6 || c.mat === "water" ? [] : [c.top];
    for (const s of w.bodies(ix, iz)) if (!s.only && s.mat !== "rail" && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) l.push(w.top(x, z, s.rise ? Math.max(s.rise.a, s.rise.b) : s.y1));
    l.sort((a, b) => a - b); return l.filter((y, i) => i === l.length - 1 || l[i + 1] - y > 0.5);
  }
  /** Free of everything that sticks out higher than `knee` over y up to `h`. */
  private fits(x: number, z: number, r: number, y: number, knee: number, h: number) { return this.w.obstacle(x, z, r, y + knee, h - knee) <= y + knee; }
  private pick(x: number, z: number, y: number, tol: number) { let b: number | null = null, d = tol; const l = this.at[z * this.w.w + x]; if (l) for (const n of l) { const k = Math.abs(this.y[n] - y); if (k <= d) { d = k; b = n; } } return b; }
  private link(i: number) {
    const w = this.w, W = w.w, x = this.cell[i] % W, z = (this.cell[i] / W) | 0, y = this.y[i], out = this.links[i], cx = x + 0.5, cz = z + 0.5;
    for (const [dx, dz] of N8) {
      const diag = dx !== 0 && dz !== 0, L = diag ? 1.414 : 1, mx = cx + dx / 2, mz = cz + dz / 2, tol = diag ? 0.8 : 0.58; let any = false;
      for (const n of this.at[(z + dz) * W + x + dx] ?? []) {
        const v = this.y[n], hi = Math.max(y, v);
        if (Math.abs(v - y) <= tol) {
          if (diag && (this.pick(x + dx, z, y, 0.6) === null || this.pick(x, z + dz, y, 0.6) === null)) continue;
          if (!this.fits(mx, mz, 0.3, hi, 0.3, DUCK) || w.groundUnder(mx, mz, 0.1, hi + 0.3) < Math.min(y, v) - 0.45) continue;
          out.push(n, L + (this.low[n] ? 1.2 : 0), 0); any = true;
        } else if (!diag && Math.abs(v - y) < 3.4 && this.fits(mx, mz, 0.3, hi, 0.1, DUCK) && this.fits(v < y ? cx + dx : cx, v < y ? cz + dz : cz, R, hi, 0.1, DUCK)) {
          if (v < y) { if (w.groundUnder(cx + dx, cz + dz, 0.3, hi + 0.2) > v + 0.6) continue; /* a floor in between */ out.push(n, L + 1.5 + (y - v) * 0.6, 2); any = true; } else if (v - y < 1.12) { out.push(n, L + 3.5, 1); any = true; }
        }
      }
      if (!any) this.wall[i] = true;
    }
  }
  /** Standing places of a cell, lowest first. */ of(ix: number, iz: number) { return this.at[iz * this.w.w + ix] ?? []; }
  has(ix: number, iz: number) { return ix >= 0 && iz >= 0 && ix < this.w.w && iz < this.w.d && this.at[iz * this.w.w + ix].length > 0; }
  /** Nearest standing place to a point: the same cell and storey first, then around it. */
  near(x: number, z: number, y?: number): number {
    const cx = Math.floor(x), cz = Math.floor(z); let b = -1, bd = 1e9;
    // first the own storey: next to a box on the upper deck the free floor right below must not win
    if (y !== undefined) { for (let r = 0; r < 3 && b < 0; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r || cx + dx < 0 || cx + dx >= this.w.w) continue; for (const n of this.at[(cz + dz) * this.w.w + cx + dx] ?? []) { const h = Math.abs(this.y[n] - y), d = Math.hypot(cx + dx + 0.5 - x, cz + dz + 0.5 - z) + h * (this.y[n] > y + 0.6 ? 3 : 1); if (h < 1.7 && d < bd) { bd = d; b = n; } } } if (b >= 0) return b; }
    for (let r = 0; r < 7 && b < 0; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r || cx + dx < 0 || cx + dx >= this.w.w) continue; for (const n of this.at[(cz + dz) * this.w.w + cx + dx] ?? []) { const h = y === undefined ? this.y[n] * 0.5 : Math.abs(this.y[n] - y) * (this.y[n] > y + 0.6 ? 3 : 1), d = Math.hypot(dx, dz) + h; if ((y === undefined || h < 4 || r > 2) && d < bd) { bd = d; b = n; } } }
    return b;
  }
  point(n: number) { const c = this.cell[n]; return { x: c % this.w.w + 0.5, z: ((c / this.w.w) | 0) + 0.5, y: this.y[n] }; }
  /** Cheapest way between two places (A*). Fire is avoided, walls are given a little room. */
  path(sx: number, sz: number, sy: number | undefined, tx: number, tz: number, ty: number | undefined): Way[] | null {
    const s = this.near(sx, sz, sy), t = this.near(tx, tz, ty); if (s < 0 || t < 0) return null; const W = this.w.w, gx = this.cell[t] % W, gz = (this.cell[t] / W) | 0, gy = this.y[t], run = ++this.run, { seen, cost, from, how, open, w } = this;
    const h = (n: number) => { const a = Math.abs(this.cell[n] % W - gx), b = Math.abs(((this.cell[n] / W) | 0) - gz); return Math.max(a, b) + 0.414 * Math.min(a, b) + Math.abs(this.y[n] - gy) * 0.3; };
    open.clear(); seen[s] = run; cost[s] = 0; from[s] = -1; open.push(s, h(s)); let it = 0; const closed = new Set<number>();
    while (open.size && it++ < 40000) {
      const c = open.pop(); if (closed.has(c)) continue; closed.add(c);
      if (c === t) { const p: Way[] = []; for (let n = t; n !== s; n = from[n]) p.push({ ...this.point(n), how: HOW[how[n]], low: this.low[n] }); return p.reverse(); }
      const l = this.links[c]; for (let k = 0; k < l.length; k += 3) { const n = l[k]; let g = cost[c] + l[k + 1] + (this.wall[n] ? 0.6 : 0); if (seen[n] === run && cost[n] <= g) continue; const f = w.vox(this.cell[n] % W, this.y[n] + 0.3, (this.cell[n] / W) | 0); if (f >= 0 && this.live.fire[f] > 0) { g += 30; if (seen[n] === run && cost[n] <= g) continue; } seen[n] = run; cost[n] = g; from[n] = c; how[n] = l[k + 2]; open.push(n, g + h(n)); }
    }
    return null;
  }
  /** Standing places around a point that can be walked to within r metres (for burning oil: it runs down steps, not up). */
  around(x: number, z: number, y: number, r: number) {
    const s = this.near(x, z, y), out: number[] = []; if (s < 0) return out; const best = new Map<number, number>([[s, 0]]), h = new Heap(), done = new Set<number>(), W = this.w.w; h.push(s, 0);
    while (h.size) { const c = h.pop(); if (done.has(c)) continue; done.add(c); out.push(c); const l = this.links[c]; for (let k = 0; k < l.length; k += 3) { const n = l[k], v = this.y[n]; if (l[k + 2] === 1 || l[k + 2] === 3 || v > this.y[c] + 0.3) continue; const d = best.get(c)! + Math.hypot(this.cell[n] % W - this.cell[c] % W, ((this.cell[n] / W) | 0) - ((this.cell[c] / W) | 0)); if (d <= r && d < (best.get(n) ?? 1e9)) { best.set(n, d); h.push(n, d); } } }
    return out;
  }
}
