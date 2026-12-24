// The solid world: a ground raster plus free bodies (floors, roofs, walls, bridges, ramps, stairs) on any number of storeys.
// Bullets, movement, grenades, smoke, fire, pressure waves, sound and the bots all ask this one model. No browser needed.
import type { MapDef, Cell } from "./map";
import { Nav } from "./nav";
import { bodyOf } from "./parts";

export type Mat = "concrete" | "brick" | "plaster" | "wood" | "metal" | "grate" | "glass" | "water" | "rail";
/** A box from (x0,y0,z0) to (x1,y1,z1). With `rise` its top is a slope along x or z: height `a` at the low coordinate, `b` at the high one. */
export interface Solid {
  x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; mat: Mat;
  rise?: { ax: "x" | "z"; a: number; b: number };
  /** Invisible barrier only for bodies or only for grenades. */ only?: "body" | "nade";
  /** What the picture shows (see client); without it the material decides. */ look?: string;
  /** Stops bullets and sight, but nobody bumps into it (open door leaf at a wall). */ soft?: boolean; /** Number of the movable part it belongs to. */ part?: number;
}
export interface TraceHit { dist: number; mat: Mat | "smoke" | null; cell: number; normal: [number, number, number]; top: number; solid?: Solid }
export const topOf = (s: Solid, x: number, z: number) => { const r = s.rise; if (!r) return s.y1; const lo = r.ax === "x" ? s.x0 : s.z0, hi = r.ax === "x" ? s.x1 : s.z1, v = Math.max(lo, Math.min(hi, r.ax === "x" ? x : z)); return r.a + (r.b - r.a) * (v - lo) / (hi - lo); };

export const OUT: Cell = { top: 50, mat: "concrete", ch: "#" };
const FOOT: [number, number][] = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
const N4: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const NONE: Solid[] = [];
/** Air is divided into cubes of 1 m for smoke, fire and pressure: LAYERS storeys of cubes from LOW upwards. */
export const LOW = -4, LAYERS = 20;

/** Everything about a map that never changes, built once and shared by all matches on it. */
interface Fixed { at: Solid[][]; nav: Nav | null; open: Uint8Array; /** The same map without its movable parts: what the ways of the bots and the air are worked out on. */ bare: World | null; /** Columns next to a movable part. */ near: Uint8Array }
const fixed = new WeakMap<MapDef, Fixed>();

export class World {
  m: MapDef; w: number; d: number; flood = -9; smoke: Uint16Array; fire: Float32Array; private f: Fixed; private at: Solid[][]; /** State of the movable parts, see parts.ts. */ state: number[];
  constructor(m: MapDef) {
    this.m = m; this.w = m.w; this.d = m.d; const n = m.w * m.d * LAYERS; this.smoke = new Uint16Array(n); this.fire = new Float32Array(n);
    let f = fixed.get(m);
    if (!f) {
      const at: Solid[][] = Array(m.w * m.d).fill(NONE);
      for (const s of m.solids ?? []) for (let z = Math.max(0, Math.floor(s.z0)); z < Math.min(m.d, Math.ceil(s.z1)); z++) for (let x = Math.max(0, Math.floor(s.x0)); x < Math.min(m.w, Math.ceil(s.x1)); x++) { const i = z * m.w + x; if (at[i] === NONE) at[i] = []; at[i].push(s); }
      f = { at, nav: null, open: new Uint8Array(n * 3), bare: null, near: new Uint8Array(m.w * m.d) }; fixed.set(m, f);
      if (m.parts?.length) { f.bare = new World({ ...m, parts: undefined }); f.at = f.bare.at; for (const d of m.parts) for (const s of [...bodyOf(d, 0), ...bodyOf(d, 1)]) for (let z = Math.floor(s.z0) - 1; z <= Math.floor(s.z1) + 1; z++) for (let x = Math.floor(s.x0) - 1; x <= Math.floor(s.x1) + 1; x++) if (x >= 0 && z >= 0 && x < m.w && z < m.d) f.near[z * m.w + x] = 1; }
    }
    this.f = f; this.at = f.bare ? f.at.slice() : f.at; this.state = (m.parts ?? []).map(() => 0); this.state.forEach((_, i) => this.lay(i, 0));
  }
  get nav(): Nav { const n = this.f.nav ??= new Nav(this.f.bare ?? this); n.live = this; return n; }
  // ---------- movable parts ----------
  private lay(i: number, s: number) {
    const d = this.m.parts![i], cells = (b: Solid, f: (c: number) => void) => { for (let z = Math.floor(b.z0); z < Math.ceil(b.z1); z++) for (let x = Math.floor(b.x0); x < Math.ceil(b.x1); x++) if (x >= 0 && z >= 0 && x < this.w && z < this.d) f(z * this.w + x); };
    for (const b of bodyOf(d, this.state[i])) cells(b, (c) => { this.at[c] = this.at[c].filter((q) => q.part !== i); });
    for (const b of bodyOf(d, s)) { b.part = i; cells(b, (c) => { this.at[c] = [...this.at[c].filter((q) => q !== b), b]; }); } this.state[i] = s;
  }
  /** Open, shut, break or mend a part. True when something changed. */
  setPart(i: number, s: number) { if (!this.m.parts?.[i] || this.state[i] === s) return false; this.lay(i, s); return true; }
  resetParts() { this.state.forEach((s, i) => { if (s) this.lay(i, 0); }); }
  /** Movable part whose body a small ball touches, or -1. */
  partAt(x: number, y: number, z: number, r: number, kind?: string) { for (let iz = Math.floor(z - r); iz <= Math.floor(z + r); iz++) for (let ix = Math.floor(x - r); ix <= Math.floor(x + r); ix++) for (const s of this.bodies(ix, iz)) if (s.part !== undefined && !s.soft && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && y > s.y0 - r && y < s.y1 + r && (!kind || (kind === "door") === (this.m.parts![s.part].k === "door"))) return s.part; return -1; }
  /** Bodies that reach into a cell. */
  bodies(ix: number, iz: number): Solid[] { return ix < 0 || iz < 0 || ix >= this.w || iz >= this.d ? NONE : this.at[iz * this.w + ix]; }
  cell(x: number, z: number): Cell { const ix = Math.floor(x), iz = Math.floor(z); if (ix < 0 || iz < 0 || ix >= this.w || iz >= this.d) return OUT; return this.m.cells[iz * this.w + ix]; }
  /** Height of the ground raster alone. */
  ground(x: number, z: number) { return this.cell(x, z).top; }
  /** Highest surface at a point that is not above `y`; the ground itself always counts. */
  top(x: number, z: number, y = Infinity) {
    let g = this.cell(x, z).top; for (const s of this.bodies(Math.floor(x), Math.floor(z))) if (!s.only && !s.soft && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) { const t = topOf(s, x, z); if (t <= y && t > g) g = t; } return g;
  }
  /** Material of the surface somebody at height y stands on. */
  matAt(x: number, z: number, y: number): Mat {
    const c = this.cell(x, z); let g = c.top, mat = c.mat; for (const s of this.bodies(Math.floor(x), Math.floor(z))) if (!s.only && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) { const t = topOf(s, x, z); if (t <= y + 0.1 && t > g) { g = t; mat = s.mat; } } return mat;
  }
  inFlood(x: number, z: number) { return this.flood > -8 && this.m.flood.some((r) => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1); }
  waterAt(x: number, z: number) { return this.inFlood(x, z) ? this.flood : -9; }
  /** Name of the place; smaller storeys are listed before the ground they lie over. */
  zoneName(x: number, z: number, en = false, y?: number) { const zn = this.m.zones.find((r) => x >= r.rect.x0 && x < r.rect.x1 && z >= r.rect.z0 && z < r.rect.z1 && (y === undefined || ((r.y0 ?? -99) <= y + 0.1 && y < (r.y1 ?? 99)))); return zn ? (en ? zn.en : zn.name) : ""; }
  site(x: number, z: number, y?: number) { return this.m.sites.find((s) => x >= s.rect.x0 && x < s.rect.x1 && z >= s.rect.z0 && z < s.rect.z1 && (y === undefined || Math.abs(y - (s.y ?? y)) < 1.4))?.id ?? null; }

  // ---------- bodies ----------
  private each(x: number, z: number, r: number, f: (s: Solid, t: number) => void, kind: "body" | "nade" = "body") {
    for (let iz = Math.floor(z - r); iz <= Math.floor(z + r); iz++) for (let ix = Math.floor(x - r); ix <= Math.floor(x + r); ix++) for (const s of this.bodies(ix, iz)) {
      if ((s.only && s.only !== kind) || (s.soft && kind === "body")) continue; const cx = Math.max(s.x0, Math.min(s.x1, x)), cz = Math.max(s.z0, Math.min(s.z1, z)); if ((cx - x) ** 2 + (cz - z) ** 2 < r * r) f(s, topOf(s, cx, cz));
    }
  }
  /** Highest surface under a disc of radius r (the ground somebody stands on). */
  groundUnder(x: number, z: number, r: number, maxTop = Infinity) {
    let g = -Infinity; for (const [dx, dz] of FOOT) { const t = this.ground(x + dx * r, z + dz * r); if (t <= maxTop && t > g) g = t; }
    this.each(x, z, r, (s, t) => { if (t <= maxTop && t > g && s.only !== "body") g = t; }); return g;
  }
  /** Highest top of everything that stands in the way of a body (feet y, height h, radius r); -Infinity when free. */
  obstacle(x: number, z: number, r: number, y: number, h: number) {
    let g = -Infinity; for (const [dx, dz] of FOOT) { const t = this.ground(x + dx * r, z + dz * r); if (t > g) g = t; }
    this.each(x, z, r, (s, t) => { if (t > g && t > y && s.y0 < y + h) g = t; }); return g;
  }
  /** Is there room for a body of height h standing at y? */
  room(x: number, z: number, r: number, y: number, h: number) { return this.obstacle(x, z, r, y + 0.02, h - 0.02) <= y + 0.02; }
  /** Lowest underside over a disc, starting at height y. */
  ceiling(x: number, z: number, r: number, y: number) { let c = Infinity; this.each(x, z, r, (s) => { if (s.y0 >= y && s.y0 < c) c = s.y0; }); return c; }
  /** Is a point inside something bullets have to go through? */
  inside(x: number, y: number, z: number) {
    const c = this.cell(x, z); if (y < c.top && c.mat !== "rail") return true;
    for (const s of this.bodies(Math.floor(x), Math.floor(z))) if (!s.only && s.mat !== "rail" && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y0 && y < topOf(s, x, z)) return true; return false;
  }
  /** Does a grenade (a small ball) at this point touch something? */
  touches(x: number, y: number, z: number, r = 0.05) { if (y < this.ground(x, z)) return true; let hit = false; this.each(x, z, r, (s, t) => { if (y < t && y > s.y0 - r) hit = true; }, "nade"); return hit; }
  /** Which way the wall behind a ladder lies. */
  ladderWall(l: { x: number; z: number; top: number }) { for (const [x, z] of N4) { const X = l.x + 0.5 + x * 0.75, Z = l.z + 0.5 + z * 0.75; if (Math.abs(this.top(X, Z, l.top + 0.1) - l.top) < 0.06 && this.inside(X, l.top - 0.1, Z)) return { x, z }; } return { x: 0, z: -1 }; }

  // ---------- rays ----------
  /** First thing a ray hits: walks through the cells it crosses and tests the ground and the bodies in each of them. */
  trace(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, maxDist: number, sight = false): TraceHit {
    let ix = Math.floor(ox), iz = Math.floor(oz); const stepX = dx > 0 ? 1 : -1, stepZ = dz > 0 ? 1 : -1;
    const tDX = dx !== 0 ? Math.abs(1 / dx) : Infinity, tDZ = dz !== 0 ? Math.abs(1 / dz) : Infinity;
    let tMaxX = dx !== 0 ? ((dx > 0 ? ix + 1 - ox : ox - ix) * tDX) : Infinity, tMaxZ = dz !== 0 ? ((dz > 0 ? iz + 1 - oz : oz - iz) * tDZ) : Infinity;
    let t = 0, n = 0, normal: [number, number, number] = [0, 1, 0]; const best: TraceHit = { dist: maxDist, mat: null, cell: -1, normal, top: 0 };
    while (t < maxDist && n++ < 400) {
      const tNext = Math.min(tMaxX, tMaxZ, maxDist), i = iz * this.w + ix, out = ix < 0 || iz < 0 || ix >= this.w || iz >= this.d, c = out ? OUT : this.m.cells[i];
      const y0 = oy + dy * t, y1 = oy + dy * tNext; // height of the ray when it enters and leaves this cell
      if (Math.min(y0, y1) < c.top && c.mat !== "rail") {
        let th = t; if (y0 >= c.top && dy < 0) { th = (c.top - oy) / dy; normal = [0, 1, 0]; }
        if (th < best.dist) { best.dist = Math.max(0, th); best.mat = c.mat; best.cell = i; best.normal = normal; best.top = c.top; best.solid = undefined; }
      }
      if (!out) for (const s of this.at[i]) if (!s.only && s.mat !== "rail" && !(sight && s.mat === "glass")) this.rayBox(s, ox, oy, oz, dx, dy, dz, best, i);
      if (best.mat && best.dist <= tNext + 1e-9) return best;
      if (tMaxX < tMaxZ) { t = tMaxX; tMaxX += tDX; ix += stepX; normal = [-stepX, 0, 0]; } else { t = tMaxZ; tMaxZ += tDZ; iz += stepZ; normal = [0, 0, -stepZ]; }
    }
    return best;
  }
  private rayBox(s: Solid, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, best: TraceHit, cell: number) {
    let a = 0, b = best.dist, ax = -1, sg = 0;
    if (dx) { let p = (s.x0 - ox) / dx, q = (s.x1 - ox) / dx; if (p > q) { const k = p; p = q; q = k; } if (p > a) { a = p; ax = 0; sg = dx > 0 ? -1 : 1; } if (q < b) b = q; } else if (ox <= s.x0 || ox >= s.x1) return;
    if (dy) { let p = (s.y0 - oy) / dy, q = (s.y1 - oy) / dy; if (p > q) { const k = p; p = q; q = k; } if (p > a) { a = p; ax = 1; sg = dy > 0 ? -1 : 1; } if (q < b) b = q; } else if (oy <= s.y0 || oy >= s.y1) return;
    if (dz) { let p = (s.z0 - oz) / dz, q = (s.z1 - oz) / dz; if (p > q) { const k = p; p = q; q = k; } if (p > a) { a = p; ax = 2; sg = dz > 0 ? -1 : 1; } if (q < b) b = q; } else if (oz <= s.z0 || oz >= s.z1) return;
    if (a >= b) return;
    const nr: [number, number, number] = [0, 0, 0]; if (ax >= 0) nr[ax] = sg; else nr[1] = 1;
    if (s.rise) { // below the slope inside the box?
      const h = (t: number) => oy + dy * t - topOf(s, ox + dx * t, oz + dz * t), fa = h(a), fb = h(b);
      if (fa > 0) { if (fb >= 0) return; a += (b - a) * fa / (fa - fb); const r = s.rise, k = (r.b - r.a) / (r.ax === "x" ? s.x1 - s.x0 : s.z1 - s.z0), l = Math.hypot(1, k); nr[0] = r.ax === "x" ? -k / l : 0; nr[1] = 1 / l; nr[2] = r.ax === "z" ? -k / l : 0; }
    }
    if (a < best.dist) { best.dist = a; best.mat = s.mat; best.cell = cell; best.normal = nr; best.top = s.y1; best.solid = s; }
  }
  /** Clear line between two points; smoke optionally blocks. One sees through glass. */
  los(ax: number, ay: number, az: number, bx: number, by: number, bz: number, smoke = true, sight = true) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < 1e-4) return true;
    if (this.trace(ax, ay, az, dx / L, dy / L, dz / L, L, sight).dist < L - 0.05) return false;
    if (smoke) for (let s = 0.25; s < L; s += 0.5) if (this.smokeAt(ax + dx * s / L, ay + dy * s / L, az + dz * s / L)) return false;
    return true;
  }

  // ---------- air in cubes: smoke, fire, pressure ----------
  vox(x: number, y: number, z: number) { const ix = Math.floor(x), iz = Math.floor(z), iy = Math.floor(y) - LOW; return ix < 0 || iz < 0 || iy < 0 || ix >= this.w || iz >= this.d || iy >= LAYERS ? -1 : (iy * this.d + iz) * this.w + ix; }
  /** Middle of a cube. */
  mid(i: number): [number, number, number] { const a = this.w * this.d, iy = Math.floor(i / a), r = i - iy * a; return [r % this.w + 0.5, iy + LOW + 0.5, Math.floor(r / this.w) + 0.5]; }
  /** Floor below the middle of a cube. */
  voxFloor(i: number) { const [x, y, z] = this.mid(i); return this.top(x, z, y + 0.5); }
  smokeAt(x: number, y: number, z: number) { const i = this.vox(x, y, z); return i >= 0 && this.smoke[i] > 0; }
  fireAt(x: number, y: number, z: number) { const f = this.top(x, z, y + 0.1), i = y < f + 0.6 ? this.vox(x, f + 0.3, z) : -1; return i < 0 ? 0 : this.fire[i]; }
  /** Can air pass from a cube to its neighbour in direction +x (0), +y (1) or +z (2)? Worked out once per place. */
  private pass(i: number, ax: 0 | 1 | 2): boolean {
    const o = this.f.open, k = i * 3 + ax, n = this.f.near, a = this.w * this.d; if (n[i % a] && ax !== 1 && this.f.bare) { const [x, y, z] = this.mid(i); if (this.trace(x, y, z, ax === 0 ? 1 : 0, 0, ax === 2 ? 1 : 0, 1).solid?.part !== undefined) return false; } if (o[k]) return o[k] === 1; if (this.f.bare) { const ok = this.f.bare.pass(i, ax); o[k] = ok ? 1 : 2; return ok; } const [x, y, z] = this.mid(i), X = x + (ax === 0 ? 1 : 0), Y = y + (ax === 1 ? 1 : 0), Z = z + (ax === 2 ? 1 : 0);
    const ok = this.vox(X, Y, Z) >= 0 && !this.inside(x, y, z) && !this.inside(X, Y, Z) && this.trace(x, y, z, X - x, Y - y, Z - z, 1).mat === null; o[k] = ok ? 1 : 2; return ok;
  }
  private step(i: number, d: number) { const a = this.w * this.d; return d === 0 ? (this.pass(i, 0) ? i + 1 : -1) : d === 1 ? (i % this.w && this.pass(i - 1, 0) ? i - 1 : -1) : d === 2 ? (this.pass(i, 2) ? i + this.w : -1) : d === 3 ? (i % a >= this.w && this.pass(i - this.w, 2) ? i - this.w : -1) : d === 4 ? (this.pass(i, 1) ? i + a : -1) : i >= a && this.pass(i - a, 1) ? i - a : -1; }
  /** Cubes reachable through the open with the length of the way, nearest first. `up` makes rising dearer; stops after `budget` cubes. */
  flow(x: number, y: number, z: number, reach: number, budget = Infinity, up = 1): Map<number, number> {
    const done = new Map<number, number>(); let s = this.vox(x, y, z); if (s < 0) return done;
    { const [a, b, c] = this.mid(s); if (this.inside(a, b, c)) { const u = this.vox(x, y + 1, z); if (u < 0) return done; s = u; } }
    const best = new Map<number, number>([[s, 0]]), h = new Heap(); h.push(s, 0);
    const go = (n: number, nd: number) => { if (n >= 0 && nd <= reach && !done.has(n) && nd < (best.get(n) ?? 1e9)) { best.set(n, nd); h.push(n, nd); } };
    while (h.size && done.size < budget) {
      const c = h.pop(); if (done.has(c)) continue; const d = best.get(c)!; done.set(c, d); const e = this.step(c, 0), w = this.step(c, 1), sS = this.step(c, 2), n = this.step(c, 3);
      go(e, d + 1); go(w, d + 1); go(sS, d + 1); go(n, d + 1); go(this.step(c, 4), d + up); go(this.step(c, 5), d + 1);
      if (e >= 0 && sS >= 0 && this.step(e, 2) >= 0) go(e + this.w, d + 1.414); if (e >= 0 && n >= 0 && this.step(e, 3) >= 0) go(e - this.w, d + 1.414);
      if (w >= 0 && sS >= 0 && this.step(w, 2) >= 0) go(w + this.w, d + 1.414); if (w >= 0 && n >= 0 && this.step(w, 3) >= 0) go(w - this.w, d + 1.414);
    }
    return done;
  }
  /** Fill smoke from a point: it takes the room there is, goes round corners, through doors and up stairs, and stops at ceilings. */
  fillSmoke(x: number, y: number, z: number, radius: number, id: number) { const out = [...this.flow(x, y + 0.3, z, radius * 1.7, Math.round(radius * radius * 10.7), 1.5).keys()]; for (const i of out) this.smoke[i] = id; return out; }
  clearSmoke(cells: number[], id: number) { for (const i of cells) if (this.smoke[i] === id) this.smoke[i] = 0; }
  walkable(ix: number, iz: number) { return this.nav.has(ix, iz); }
}
export class Heap {
  private k: number[] = []; private p: number[] = [];
  get size() { return this.k.length; }
  clear() { this.k.length = this.p.length = 0; }
  push(key: number, pr: number) { this.k.push(key); this.p.push(pr); let i = this.k.length - 1; while (i > 0) { const j = (i - 1) >> 1; if (this.p[j] <= this.p[i]) break; this.swap(i, j); i = j; } }
  pop() { const top = this.k[0], lk = this.k.pop()!, lp = this.p.pop()!; if (this.k.length) { this.k[0] = lk; this.p[0] = lp; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < this.k.length && this.p[l] < this.p[m]) m = l; if (r < this.k.length && this.p[r] < this.p[m]) m = r; if (m === i) break; this.swap(i, m); i = m; } } return top; }
  private swap(a: number, b: number) { [this.k[a], this.k[b]] = [this.k[b], this.k[a]]; [this.p[a], this.p[b]] = [this.p[b], this.p[a]]; }
}
