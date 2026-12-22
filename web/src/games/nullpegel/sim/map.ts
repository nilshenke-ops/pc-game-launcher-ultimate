// Map „Siel": an old lock with harbour basin. The world is a 1 m height field: every cell has a solid top height and a
// material. That gives exact, fast collision, bullet traces (2D DDA + height) and a walk grid for the bots in one model.
export type Mat = "concrete" | "wood" | "metal" | "grate" | "water" | "rail";
export interface Cell { top: number; mat: Mat; ch: string }
export interface Rect { x0: number; z0: number; x1: number; z1: number }
export interface MapDef {
  name: string; w: number; d: number; cells: Cell[];
  spawns: [{ x: number; z: number }[], { x: number; z: number }[]]; // [defence, attack]
  sites: { id: "A" | "B"; rect: Rect; center: { x: number; z: number } }[];
  zones: { name: string; en: string; rect: Rect }[];
  flood: Rect[]; floodTop: number;
  nadeSpots: { site: "A" | "B"; from: { x: number; z: number }; to: { x: number; z: number }; kind: "nebel" | "blitz" }[];
  holds: { site: "A" | "B" | "mid"; x: number; z: number; look: { x: number; z: number } }[];
  ladders: { x: number; z: number; top: number; face: number }[];
}

const LEGEND: Record<string, Cell> = {
  "#": { top: 5.5, mat: "concrete", ch: "#" }, W: { top: 3.2, mat: "wood", ch: "W" }, M: { top: 3.2, mat: "metal", ch: "M" },
  ".": { top: 0, mat: "concrete", ch: "." }, A: { top: 0, mat: "concrete", ch: "A" }, B: { top: 0, mat: "concrete", ch: "B" },
  "~": { top: -0.5, mat: "concrete", ch: "~" }, c: { top: 1.0, mat: "wood", ch: "c" }, C: { top: 2.6, mat: "metal", ch: "C" },
  o: { top: 1.1, mat: "metal", ch: "o" }, s: { top: 0.5, mat: "grate", ch: "s" }, h: { top: 1.0, mat: "grate", ch: "h" },
  w: { top: 1.6, mat: "rail", ch: "w" }, b: { top: -1.2, mat: "water", ch: "b" }, L: { top: 0, mat: "metal", ch: "L" }, P: { top: 2.0, mat: "metal", ch: "P" }, g: { top: 0, mat: "concrete", ch: "g" },
};

export function buildSiel(): MapDef {
  const w = 80, d = 104, grid: string[][] = Array.from({ length: d }, () => Array(w).fill("#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (x >= 0 && z >= 0 && x < w && z < d) grid[z][x] = ch; };
  // defence base and the back corridor that links both stations
  R(30, 2, 50, 12, "."); R(14, 4, 66, 10, ".");
  R(34, 6, 36, 8, "c"); R(45, 6, 47, 8, "c");
  // station A – pump hall with a catwalk along the west wall
  R(4, 12, 28, 34, "."); R(10, 16, 22, 28, "A");
  R(14, 10, 18, 12, "."); R(28, 20, 30, 24, "."); R(6, 34, 10, 36, ".");
  R(12, 19, 14, 21, "P"); R(18, 24, 20, 26, "P"); R(23, 14, 26, 16, "C"); R(15, 30, 17, 32, "c"); R(22, 29, 24, 30, "o");
  R(4, 13, 7, 31, "h"); R(4, 31, 7, 33, "s"); R(7, 22, 8, 23, "s"); R(25, 26, 27, 28, "c");
  // station B – dry dock with boats on blocks and a crane foot
  R(52, 12, 76, 38, "."); R(56, 18, 70, 30, "B");
  R(60, 10, 64, 12, "."); R(50, 22, 52, 26, "."); R(66, 38, 72, 40, ".");
  R(57, 15, 62, 17, "C"); R(62, 15, 63, 16, "L"); R(65, 27, 72, 29, "C"); R(73, 19, 76, 22, "C"); R(54, 32, 56, 34, "c"); R(61, 22, 63, 24, "c"); R(68, 20, 69, 21, "o"); R(53, 25, 54, 26, "o");
  // Schleusenplatz (mid square) between the stations
  R(30, 14, 50, 30, "."); R(36, 12, 44, 14, "."); R(39, 19, 41, 21, "c"); R(33, 25, 35, 27, "c"); R(45, 16, 47, 17, "o");
  // Schleusenhaus (lock house) – raised floor inside, wooden partition
  R(32, 32, 48, 52, "."); R(38, 30, 42, 32, "."); R(38, 52, 42, 54, ".");
  R(33, 44, 38, 51, "h"); R(38, 47, 39, 50, "s"); R(40, 40, 47, 41, "W"); R(43, 40, 44, 41, "."); R(34, 34, 36, 36, "c"); R(45, 35, 47, 37, "o");
  // Pier: from the lock house west door past the basin to the quay
  R(10, 36, 32, 39, "."); R(30, 40, 32, 43, "."); R(20, 36, 22, 37, "c");
  // Kaimauer (quay wall) – long, open lane next to the harbour basin
  R(2, 36, 11, 92, "."); R(11, 40, 27, 84, "b"); R(11, 40, 12, 84, "w"); R(11, 40, 27, 41, "w"); R(11, 83, 27, 84, "w"); R(26, 40, 27, 84, "w"); R(4, 52, 6, 54, "c"); R(7, 66, 9, 68, "o"); R(3, 76, 5, 78, "c");
  // Spülkanal (flush channel, floods) and the underpass from the lock house
  R(66, 40, 72, 88, "~"); R(48, 45, 66, 49, "~"); R(57, 45, 58, 46, "o");
  // Gasse from the attackers' yard to the lock house
  R(38, 54, 42, 88, "."); R(36, 64, 44, 70, "."); R(36, 66, 38, 68, "c");
  // attackers' yard (south)
  R(2, 88, 78, 94, "."); R(14, 94, 66, 101, "."); R(22, 90, 24, 92, "c"); R(56, 90, 58, 92, "c"); R(66, 88, 72, 89, "~");
  const cells: Cell[] = []; for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) cells.push(LEGEND[grid[z][x]] ?? LEGEND["#"]);
  const pts = (x0: number, z0: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx + 0.5, z: z0 + 0.5 }));
  return {
    name: "Siel", w, d, cells,
    spawns: [[...pts(34, 4, 5, 3)], [...pts(32, 96, 5, 4)]],
    sites: [{ id: "A", rect: { x0: 10, z0: 16, x1: 22, z1: 28 }, center: { x: 16, z: 22 } }, { id: "B", rect: { x0: 56, z0: 18, x1: 70, z1: 30 }, center: { x: 63, z: 24 } }],
    zones: [
      { name: "Pumpenhalle (A)", en: "Pump hall (A)", rect: { x0: 4, z0: 12, x1: 28, z1: 34 } },
      { name: "Trockendock (B)", en: "Dry dock (B)", rect: { x0: 52, z0: 12, x1: 76, z1: 40 } },
      { name: "Schleusenplatz", en: "Lock square", rect: { x0: 28, z0: 12, x1: 52, z1: 30 } },
      { name: "Schleusenhaus", en: "Lock house", rect: { x0: 32, z0: 30, x1: 48, z1: 54 } },
      { name: "Pier", en: "Pier", rect: { x0: 10, z0: 36, x1: 32, z1: 44 } },
      { name: "Kaimauer", en: "Quay wall", rect: { x0: 0, z0: 34, x1: 11, z1: 88 } },
      { name: "Hafenbecken", en: "Harbour basin", rect: { x0: 11, z0: 40, x1: 27, z1: 84 } },
      { name: "Unterführung", en: "Underpass", rect: { x0: 48, z0: 44, x1: 66, z1: 50 } },
      { name: "Spülkanal", en: "Flush channel", rect: { x0: 66, z0: 40, x1: 72, z1: 88 } },
      { name: "Gasse", en: "Alley", rect: { x0: 34, z0: 54, x1: 46, z1: 88 } },
      { name: "Verbindungsgang", en: "Back corridor", rect: { x0: 12, z0: 3, x1: 68, z1: 12 } },
      { name: "Brandungslager", en: "Raiders' yard", rect: { x0: 0, z0: 88, x1: 80, z1: 104 } },
    ],
    flood: [{ x0: 66, z0: 40, x1: 72, z1: 89 }, { x0: 48, z0: 45, x1: 66, z1: 49 }], floodTop: -0.5 + 0.45,
    nadeSpots: [
      { site: "A", from: { x: 8, z: 40 }, to: { x: 8, z: 32 }, kind: "nebel" }, { site: "A", from: { x: 31, z: 38 }, to: { x: 26, z: 25 }, kind: "nebel" },
      { site: "A", from: { x: 7, z: 38 }, to: { x: 12, z: 26 }, kind: "blitz" },
      { site: "B", from: { x: 69, z: 44 }, to: { x: 69, z: 34 }, kind: "nebel" }, { site: "B", from: { x: 69, z: 46 }, to: { x: 64, z: 30 }, kind: "blitz" },
      { site: "B", from: { x: 40, z: 31 }, to: { x: 51, z: 24 }, kind: "nebel" },
    ],
    holds: [
      { site: "A", x: 14.5, z: 14.5, look: { x: 8, z: 34 } }, { site: "A", x: 24.5, z: 18.5, look: { x: 29, z: 22 } }, { site: "A", x: 5.5, z: 20.5, look: { x: 8, z: 34 } },
      { site: "B", x: 66.5, z: 14.5, look: { x: 69, z: 39 } }, { site: "B", x: 58.5, z: 31.5, look: { x: 51, z: 24 } }, { site: "B", x: 74.5, z: 34.5, look: { x: 69, z: 39 } },
      { site: "mid", x: 40.5, z: 15.5, look: { x: 40, z: 31 } }, { site: "mid", x: 31.5, z: 16.5, look: { x: 40, z: 31 } },
    ],
    ladders: [{ x: 62, z: 15, top: 2.6, face: -1 }],
  };
}

export class World {
  m: MapDef; w: number; d: number; flood = -9; smoke: Uint16Array; fire: Float32Array;
  constructor(m: MapDef) { this.m = m; this.w = m.w; this.d = m.d; this.smoke = new Uint16Array(m.w * m.d); this.fire = new Float32Array(m.w * m.d); }
  cell(x: number, z: number): Cell { const ix = Math.floor(x), iz = Math.floor(z); if (ix < 0 || iz < 0 || ix >= this.w || iz >= this.d) return OUT; return this.m.cells[iz * this.w + ix]; }
  top(x: number, z: number) { return this.cell(x, z).top; }
  inFlood(x: number, z: number) { return this.flood > -8 && this.m.flood.some((r) => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1); }
  waterAt(x: number, z: number) { return this.inFlood(x, z) ? this.flood : -9; }
  zoneName(x: number, z: number, en = false) { const zn = this.m.zones.find((r) => x >= r.rect.x0 && x < r.rect.x1 && z >= r.rect.z0 && z < r.rect.z1); return zn ? (en ? zn.en : zn.name) : ""; }
  site(x: number, z: number) { return this.m.sites.find((s) => x >= s.rect.x0 && x < s.rect.x1 && z >= s.rect.z0 && z < s.rect.z1)?.id ?? null; }
  /** Highest solid top under a disc of radius r (the ground a player stands on). */
  groundUnder(x: number, z: number, r: number, maxTop = Infinity) {
    let g = -Infinity;
    for (const [dx, dz] of FOOT) { const t = this.top(x + dx * r, z + dz * r); if (t <= maxTop && t > g) g = t; }
    return g;
  }
  /** Does a vertical body (feet y, height h, radius r) at (x,z) overlap any cell whose top is above the feet + step? */
  blocked(x: number, z: number, y: number, r: number, h: number) {
    for (const [dx, dz] of FOOT) { const t = this.top(x + dx * r, z + dz * r); if (t > y + 0.001 && t < y + h + 10) if (t > y) return true; }
    return false;
  }
  smokeAt(x: number, y: number, z: number) { const ix = Math.floor(x), iz = Math.floor(z); if (ix < 0 || iz < 0 || ix >= this.w || iz >= this.d) return false; return this.smoke[iz * this.w + ix] > 0 && y < this.top(x, z) + 3.4; }
  /** Ray through the height field. Returns distance to the first solid hit (or maxDist) and the walls crossed. */
  trace(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, maxDist: number, opts: { smoke?: boolean } = {}): TraceHit {
    // march in small steps along the ray inside the cell grid (DDA on x/z, exact height test per cell span)
    let ix = Math.floor(ox), iz = Math.floor(oz);
    const stepX = dx > 0 ? 1 : -1, stepZ = dz > 0 ? 1 : -1;
    const tDX = dx !== 0 ? Math.abs(1 / dx) : Infinity, tDZ = dz !== 0 ? Math.abs(1 / dz) : Infinity;
    let tMaxX = dx !== 0 ? ((dx > 0 ? ix + 1 - ox : ox - ix) * tDX) : Infinity, tMaxZ = dz !== 0 ? ((dz > 0 ? iz + 1 - oz : oz - iz) * tDZ) : Infinity;
    let t = 0, n = 0, normal: [number, number, number] = [0, 1, 0];
    while (t < maxDist && n++ < 400) {
      const tNext = Math.min(tMaxX, tMaxZ, maxDist);
      const c = ix < 0 || iz < 0 || ix >= this.w || iz >= this.d ? OUT : this.m.cells[iz * this.w + ix];
      // height of the ray when it enters and leaves this cell
      const y0 = oy + dy * t, y1 = oy + dy * tNext;
      if (Math.min(y0, y1) < c.top && c.mat !== "rail") {
        // enter through the side (y0 below top) or through the top surface
        let th = t; if (y0 >= c.top && dy < 0) { th = (c.top - oy) / dy; normal = [0, 1, 0]; }
        return { dist: Math.max(0, th), mat: c.mat, cell: iz * this.w + ix, normal, top: c.top };
      }
      if (opts.smoke && this.smoke[iz * this.w + ix] > 0 && Math.min(y0, y1) < c.top + 3.4) return { dist: t, mat: "smoke", cell: iz * this.w + ix, normal, top: c.top };
      if (tMaxX < tMaxZ) { t = tMaxX; tMaxX += tDX; ix += stepX; normal = [-stepX, 0, 0]; } else { t = tMaxZ; tMaxZ += tDZ; iz += stepZ; normal = [0, 0, -stepZ]; }
      if (t >= maxDist) break;
    }
    // below the floor plane far away
    return { dist: maxDist, mat: null, cell: -1, normal, top: 0 };
  }
  /** Clear line between two points (eye to body point); smoke optionally blocks. */
  los(ax: number, ay: number, az: number, bx: number, by: number, bz: number, smoke = true) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < 1e-4) return true;
    const h = this.trace(ax, ay, az, dx / L, dy / L, dz / L, L, { smoke });
    return h.dist >= L - 0.05;
  }
  /** Fill smoke from a point: breadth-first over walkable cells, limited by walls and a cell budget (flows around corners). */
  fillSmoke(x: number, z: number, radius: number, id: number) {
    const start = Math.floor(z) * this.w + Math.floor(x), budget = Math.round(Math.PI * radius * radius), out: number[] = [];
    const seen = new Set<number>([start]), q = [start], base = this.m.cells[start]?.top ?? 0;
    while (q.length && out.length < budget) {
      const i = q.shift()!; out.push(i); this.smoke[i] = id;
      const cx = i % this.w, cz = (i / this.w) | 0;
      for (const [ax, az] of N4) {
        const nx = cx + ax, nz = cz + az; if (nx < 0 || nz < 0 || nx >= this.w || nz >= this.d) continue;
        const j = nz * this.w + nx; if (seen.has(j)) continue; seen.add(j);
        const c = this.m.cells[j]; if (c.top > base + 2.2) continue; // walls stop the smoke
        if (Math.hypot(nx - x, nz - z) > radius * 1.6) continue;
        q.push(j);
      }
    }
    return out;
  }
  clearSmoke(cells: number[], id: number) { for (const i of cells) if (this.smoke[i] === id) this.smoke[i] = 0; }
  walkable(ix: number, iz: number) { const c = this.m.cells[iz * this.w + ix]; return !!c && c.top < 1.2 && c.mat !== "rail" && c.top > -1; }
}
export interface TraceHit { dist: number; mat: Mat | "smoke" | null; cell: number; normal: [number, number, number]; top: number }
const OUT: Cell = { top: 50, mat: "concrete", ch: "#" };
const FOOT: [number, number][] = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
const N4: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** A* on the 1 m grid (8 neighbours, no corner cutting, step height ≤ 0.55 m). Returns cell centres. */
export function findPath(wd: World, sx: number, sz: number, tx: number, tz: number, maxIter = 12000): { x: number; z: number }[] | null {
  const W = wd.w, start = Math.floor(sz) * W + Math.floor(sx); let goal = Math.floor(tz) * W + Math.floor(tx);
  if (!wd.walkable(goal % W, (goal / W) | 0)) { // nearest walkable cell to the goal
    let best = -1, bd = 1e9; for (let r = 1; r < 4 && best < 0; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { const x = Math.floor(tx) + dx, z = Math.floor(tz) + dz; if (x >= 0 && z >= 0 && x < W && z < wd.d && wd.walkable(x, z)) { const dd = dx * dx + dz * dz; if (dd < bd) { bd = dd; best = z * W + x; } } }
    if (best < 0) return null; goal = best;
  }
  const g = new Map<number, number>([[start, 0]]), from = new Map<number, number>(), open = new Heap();
  const h = (i: number) => { const ax = Math.abs((i % W) - (goal % W)), az = Math.abs(((i / W) | 0) - ((goal / W) | 0)); return Math.max(ax, az) + 0.414 * Math.min(ax, az); };
  open.push(start, h(start)); let it = 0;
  while (open.size && it++ < maxIter) {
    const cur = open.pop();
    if (cur === goal) { const path: { x: number; z: number }[] = []; let c = cur; while (c !== start) { path.push({ x: (c % W) + 0.5, z: ((c / W) | 0) + 0.5 }); c = from.get(c)!; } return path.reverse(); }
    const cx = cur % W, cz = (cur / W) | 0, ct = wd.m.cells[cur].top, gc = g.get(cur)!;
    for (const [dx, dz] of N8) {
      const nx = cx + dx, nz = cz + dz; if (nx < 1 || nz < 1 || nx >= W - 1 || nz >= wd.d - 1 || !wd.walkable(nx, nz)) continue;
      if (dx && dz && (!wd.walkable(cx + dx, cz) || !wd.walkable(cx, cz + dz))) continue;
      const j = nz * W + nx, nt = wd.m.cells[j].top; if (Math.abs(nt - ct) > 0.55) continue;
      // keep a little distance to walls: cells next to walls cost more
      const near = wallNear(wd, nx, nz) ? 0.6 : 0;
      const cost = gc + (dx && dz ? 1.414 : 1) + near + (wd.fire[j] > 0 ? 30 : 0);
      if (cost < (g.get(j) ?? Infinity)) { g.set(j, cost); from.set(j, cur); open.push(j, cost + h(j)); }
    }
  }
  return null;
}
const N8: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const wallNear = (wd: World, x: number, z: number) => { for (const [dx, dz] of N8) { const c = wd.m.cells[(z + dz) * wd.w + x + dx]; if (c && c.top > 1.2) return true; } return false; };
class Heap {
  private k: number[] = []; private p: number[] = [];
  get size() { return this.k.length; }
  push(key: number, pr: number) { this.k.push(key); this.p.push(pr); let i = this.k.length - 1; while (i > 0) { const j = (i - 1) >> 1; if (this.p[j] <= this.p[i]) break; this.swap(i, j); i = j; } }
  pop() { const top = this.k[0], lk = this.k.pop()!, lp = this.p.pop()!; if (this.k.length) { this.k[0] = lk; this.p[0] = lp; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < this.k.length && this.p[l] < this.p[m]) m = l; if (r < this.k.length && this.p[r] < this.p[m]) m = r; if (m === i) break; this.swap(i, m); i = m; } } return top; }
  private swap(a: number, b: number) { [this.k[a], this.k[b]] = [this.k[b], this.k[a]]; [this.p[a], this.p[b]] = [this.p[b], this.p[a]]; }
}
