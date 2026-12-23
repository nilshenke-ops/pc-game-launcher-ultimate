// Building kit for the maps: walls with doors and windows, floors, stairs, roofs, bridges and railings, all as plain solids.
// The picture draws the very same solids (client/solids.ts), so what you see is what stops you and your bullets.
import type { Mat, Solid } from "./world";

/** Opening in a wall: from … to along the wall, bottom … top. */
export type Hole = [from: number, to: number, y0: number, y1: number];
export const WALL = 0.3;
/** Where a wall is cut open: the picture puts frames, sills and lintels there. */
export interface Opening { x: boolean; at: number; from: number; to: number; y0: number; y1: number; t: number; look: string }

export class Kit {
  s: Solid[] = []; open: Opening[] = [];
  box(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, mat: Mat, look: string) { if (x1 - x0 > 1e-6 && z1 - z0 > 1e-6 && y1 - y0 > 1e-6) this.s.push({ x0, y0, z0, x1, y1, z1, mat, look }); return this; }
  /** Straight wall centred on the line from (x0,z0) to (x1,z1), cut open where doors and windows are. */
  wall(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, mat: Mat, look: string, holes: Hole[] = [], t = WALL) {
    const alongX = z0 === z1, h = t / 2, put = (a: number, b: number, lo: number, hi: number) => alongX ? this.box(a, z0 - h, b, z0 + h, lo, hi, mat, look) : this.box(x0 - h, a, x0 + h, b, lo, hi, mat, look);
    let at = (alongX ? x0 : z0) - h; const end = (alongX ? x1 : z1) + h;
    for (const [a, b, lo, hi] of [...holes].sort((p, q) => p[0] - q[0])) { put(at, a, y0, y1); put(a, b, y0, lo); put(a, b, hi, y1); at = b; this.open.push({ x: !alongX, at: alongX ? z0 : x0, from: a, to: b, y0: lo, y1: hi, t, look }); }
    put(at, end, y0, y1); return this;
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
