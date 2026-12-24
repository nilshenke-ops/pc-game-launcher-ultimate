// Building kit for the maps: walls with doors and windows, floors, stairs, roofs, bridges and railings, all as plain solids.
// The picture draws the very same solids (client/solids.ts), so what you see is what stops you and your bullets.
import type { Mat, Solid } from "./world";
import type { LooseDef, LooseKind, PartDef } from "./parts";

/** Opening in a wall: from … to along the wall, bottom … top. */
export type Hole = [from: number, to: number, y0: number, y1: number];
export const WALL = 0.3;
/** Where a wall is cut open: the picture puts frames, sills and lintels there. */
export interface Opening { x: boolean; at: number; from: number; to: number; y0: number; y1: number; t: number; look: string }

export class Kit {
  s: Solid[] = []; open: Opening[] = []; parts: PartDef[] = []; loose: LooseDef[] = [];
  /** Hang something into the opening that a point lies in: a door that swings to `side`, a pane or a vent cover. */
  hang(k: PartDef["k"], x: number, z: number, y: number, side: 1 | -1, mat: Mat, look: string) { const o = this.open.find((q) => Math.abs((q.x ? x : z) - q.at) < 0.4 && (q.x ? z : x) > q.from && (q.x ? z : x) < q.to && y > q.y0 && y < q.y1); if (!o) throw new Error(`no opening at ${x} ${z}`); this.parts.push({ k, x: o.x, at: o.at, t: o.t, from: o.from, to: o.to, y0: o.y0, y1: o.y1, side, mat, look }); return this; }
  /** Glass in every window that nothing else hangs in. */
  glaze() { for (const o of this.open) if (o.y0 >= 1 && o.y1 - o.y0 < 2.2 && !this.parts.some((p) => p.x === o.x && p.at === o.at && p.from === o.from && p.y0 === o.y0)) this.parts.push({ k: "pane", x: o.x, at: o.at, t: o.t, from: o.from, to: o.to, y0: o.y0, y1: o.y1, side: 1, mat: "glass", look: "pane" }); return this; }
  /** Light things on the floor. */
  put(kind: LooseKind, ...at: [x: number, z: number, y?: number][]) { for (const [x, z, y] of at) this.loose.push({ k: kind, x, z, y: y ?? 0 }); return this; }
  box(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, mat: Mat, look: string) { if (x1 - x0 > 1e-6 && z1 - z0 > 1e-6 && y1 - y0 > 1e-6) this.s.push({ x0, y0, z0, x1, y1, z1, mat, look }); return this; }
  /** Straight wall centred on the line from (x0,z0) to (x1,z1), cut open where doors and windows are. */
  wall(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, mat: Mat, look: string, holes: Hole[] = [], t = WALL) {
    const alongX = z0 === z1, h = t / 2, put = (a: number, b: number, lo: number, hi: number) => alongX ? this.box(a, z0 - h, b, z0 + h, lo, hi, mat, look) : this.box(x0 - h, a, x0 + h, b, lo, hi, mat, look);
    const lo = (alongX ? x0 : z0) - h, hi = (alongX ? x1 : z1) + h, cuts = [...new Set([lo, hi, ...holes.flatMap((q) => [q[0], q[1]])])].sort((p, q) => p - q);
    for (const [a, b, l, u] of holes) this.open.push({ x: !alongX, at: alongX ? z0 : x0, from: a, to: b, y0: l, y1: u, t, look });
    // strip by strip: what no opening takes away stays wall (a window may sit over a door); strips alike become one piece
    let from = lo, was: [number, number][] | null = null; const same = (p: [number, number][], q: [number, number][]) => p.length === q.length && p.every((v, i) => v[0] === q[i][0] && v[1] === q[i][1]), done = (to: number) => { for (const [p, q] of was ?? []) put(from, to, p, q); };
    for (let i = 0; i + 1 < cuts.length; i++) {
      const m = (cuts[i] + cuts[i + 1]) / 2, left: [number, number][] = []; let y = y0; for (const [, , l, u] of holes.filter((q) => m > q[0] && m < q[1]).sort((p, q) => p[2] - q[2])) { if (l > y) left.push([y, l]); y = Math.max(y, u); } if (y < y1) left.push([y, y1]);
      if (was && !same(was, left)) { done(cuts[i]); from = cuts[i]; } was = left;
    }
    done(hi); return this;
  }
  /** Stairs or ramp: the height runs from `a` at the low coordinate to `b` at the high one. The body is solid down to `base`. */
  ramp(x0: number, z0: number, x1: number, z1: number, ax: "x" | "z", a: number, b: number, mat: Mat, look: string, base = Math.min(a, b) - 0.2) { this.s.push({ x0, z0, x1, z1, y0: base, y1: Math.max(a, b), mat, look, rise: { ax, a, b } }); return this; }
  /** Pitched roof of two wedges, ridge along `ax`, eaves at height y, sticking out by `over` on all sides. */
  gable(x0: number, z0: number, x1: number, z1: number, y: number, h: number, ax: "x" | "z", mat: Mat, look: string, over = 0.45) {
    x0 -= over; z0 -= over; x1 += over; z1 += over;
    if (ax === "x") { const m = (z0 + z1) / 2; this.ramp(x0, z0, x1, m, "z", y, y + h, mat, look, y); this.ramp(x0, m, x1, z1, "z", y + h, y, mat, look, y); }
    else { const m = (x0 + x1) / 2; this.ramp(x0, z0, m, z1, "x", y, y + h, mat, look, y); this.ramp(m, z0, x1, z1, "x", y + h, y, mat, look, y); }
    return this;
  }
  /** Railing on a line: stops people, lets bullets and sight through. */
  rail(x0: number, z0: number, x1: number, z1: number, y: number, h = 1.02) { return this.box(x0 - (x0 === x1 ? 0.04 : 0), z0 - (z0 === z1 ? 0.04 : 0), x1 + (x0 === x1 ? 0.04 : 0), z1 + (z0 === z1 ? 0.04 : 0), y, y + h, "rail", "rail"); }
  /** Railing along a flight of stairs, one step-long piece per metre. */
  slopeRail(ax: "x" | "z", line: number, from: number, to: number, a: number, b: number) { const n = Math.ceil(to - from); for (let i = 0; i < n; i++) { const p = from + (to - from) * i / n, q = from + (to - from) * (i + 1) / n, y = Math.max(a + (b - a) * i / n, a + (b - a) * (i + 1) / n) - 0.25; if (ax === "x") this.box(p, line - 0.04, q, line + 0.04, y, y + 1.1, "rail", "sloperail"); else this.box(line - 0.04, p, line + 0.04, q, y, y + 1.1, "rail", "sloperail"); } return this; }
  crate(x0: number, z0: number, x1: number, z1: number, h = 1, y = 0) { return this.box(x0, z0, x1, z1, y, y + h, "wood", "crate"); }
  cask(x: number, z: number, y = 0) { return this.box(x, z, x + 1, z + 1, y, y + 1.1, "metal", "cask"); }
  /** House nobody can enter: masonry and a roof. Numbers in `look` choose colour and details. */
  house(x0: number, z0: number, x1: number, z1: number, h: number, roof: number, ax: "x" | "z", look: string, cover = "thatch", base = 0) { this.box(x0, z0, x1, z1, base - 0.3, h, "brick", look); return this.gable(x0, z0, x1, z1, h, roof, ax, cover === "thatch" ? "wood" : "brick", cover); }
  /** Invisible barrier, only for people or only for grenades. */
  bar(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, only: "body" | "nade") { this.s.push({ x0, z0, x1, z1, y0, y1, mat: "rail", only, look: "none" }); return this; }
}

/** Covers every cell of the given kinds with rectangles, the largest first: what nobody can enter becomes buildings. */
export function cover(grid: string[][], kinds: string, put: (x0: number, z0: number, x1: number, z1: number, n: number, small: boolean) => void, most = 22) {
  const d = grid.length, w = grid[0].length, free = grid.map((r) => r.map((c) => kinds.includes(c)));
  for (let n = 0; n < 120; n++) {
    let best = 0, b = [0, 0, 0, 0]; const h = Array(w).fill(0); // largest rectangle under a histogram, row by row
    for (let z = 0; z < d; z++) { for (let x = 0; x < w; x++) h[x] = free[z][x] ? Math.min(most, h[x] + 1) : 0; for (let x = 0; x < w; x++) { let m = h[x]; for (let e = x; e < Math.min(w, x + most) && m; e++) { m = Math.min(m, h[e]); const a = m * (e - x + 1); if (a > best) { best = a; b = [x, z - m + 1, e + 1, z + 1]; } } } }
    if (!best) break; for (let z = b[1]; z < b[3]; z++) for (let x = b[0]; x < b[2]; x++) free[z][x] = false; put(b[0], b[1], b[2], b[3], n, Math.min(b[2] - b[0], b[3] - b[1]) < 3);
  }
}
