// Which plants and stones stand where something is built. Worked out from the buildings alone, so it is right for old saves too and nothing grows through a machine.
import { BUILD } from "../data/buildings";
import { PLANTS, STONES, type PlantDef } from "../data/plants";
import { boxOf, isLine, track, turn } from "../sim/geom";
import type { Ent } from "../sim/types";
import { squareOf, type Grown } from "./flora";
import type { Geo } from "./geo";
import { places } from "./landmarks";
/** room a plant of size 1 takes: radius near the ground, height; for trees also the crown with radius, lower and upper edge */
const ROOM: Record<string, { r: number; h: number; crown?: [number, number, number] }> = {
  schwammbaum: { r: 0.8, h: 8.6, crown: [2.7, 4.6, 8.8] }, sturmkiefer: { r: 0.5, h: 9.2, crown: [2.6, 4.2, 9.4] }, kelpturm: { r: 0.9, h: 15, crown: [3.2, 1.4, 15.5] }, tentakelbaum: { r: 0.6, h: 5, crown: [2.8, 1.8, 5.2] },
  findling: { r: 2, h: 2 }, dornranke: { r: 2.3, h: 1.8 }, hirnkoralle: { r: 1.3, h: 1.6 }, faecherkoralle: { r: 1.2, h: 2.4 }, salzsaeule: { r: 1.1, h: 2.6 }, bluetenbusch: { r: 1.2, h: 1.5 }, laternenfarn: { r: 1.1, h: 1.9 }, quallenkraut: { r: 0.8, h: 2.9 }, seegras: { r: 0.6, h: 2 },
};
const ALL: PlantDef[] = [...PLANTS, ...STONES], room = (d: PlantDef) => ROOM[d.id] ?? { r: 0.5, h: 1.1 }, reach = (d: PlantDef) => { const q = room(d); return Math.max(q.r, q.crown?.[0] ?? 0) * d.size[1]; };
/** squares are asked for again and again while a factory loads */
const memo = new WeakMap<Geo, Map<number, Grown[]>[]>();
function square(geo: Geo, i: number, cx: number, cz: number): Grown[] { let m = memo.get(geo); if (!m) memo.set(geo, (m = ALL.map(() => new Map()))); const s = m[i], k = (cx + 2048) * 4096 + cz + 2048; let l = s.get(k); if (!l) { if (s.size > 6000) s.clear(); s.set(k, (l = squareOf(geo, ALL[i], cx, cz))); } return l; }
/** distance from a point to the middle line of a belt, pipe or rail, seen from above, and the height there */
interface Shape { x0: number; x1: number; z0: number; z1: number; hits: (x: number, z: number, r: number, y0: number, y1: number) => boolean }
function shape(e: Ent): Shape {
  const d = BUILD[e.def];
  if (isLine(d)) {
    const t = track(e), p = t.pts, half = d.kind === "rail" ? 1.6 : d.kind === "pipe" ? 0.45 : 0.75, top = d.kind === "rail" ? 4.5 : d.kind === "pipe" ? 0.6 : 1.3; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i <= t.n; i++) { x0 = Math.min(x0, p[i * 3]); x1 = Math.max(x1, p[i * 3]); z0 = Math.min(z0, p[i * 3 + 2]); z1 = Math.max(z1, p[i * 3 + 2]); }
    return { x0: x0 - half, x1: x1 + half, z0: z0 - half, z1: z1 + half, hits: (x, z, r, y0, y1) => { const R = (r + half) ** 2; for (let i = 0; i < t.n; i++) { const a = i * 3, ax = p[a], az = p[a + 2], bx = p[a + 3] - ax, bz = p[a + 5] - az, f = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))), y = p[a + 1] + (p[a + 4] - p[a + 1]) * f; if ((ax + bx * f - x) ** 2 + (az + bz * f - z) ** 2 < R && y - 0.5 < y1 && y + top > y0) return true; } return false; } };
  }
  const b = boxOf(d, e.x, e.y, e.z, e.rot), R = Math.hypot(d.w, d.d) / 2;
  return { x0: e.x - R, x1: e.x + R, z0: e.z - R, z1: e.z + R, hits: (x, z, r, y0, y1) => { if (b.y0 - 0.1 >= y1 || b.y1 <= y0) return false; const [u, v] = turn(x - e.x, z - e.z, -e.rot), a = Math.max(0, Math.abs(u) - d.w / 2), c = Math.max(0, Math.abs(v) - d.d / 2); return a * a + c * c < r * r; } };
}
export const under = (geo: Geo, e: Ent) => beneath(geo, shape(e));
function beneath(geo: Geo, s: Shape): Grown[] {
  const out: Grown[] = [];
  ALL.forEach((d, i) => { const R = reach(d), q = room(d), c = d.cell; for (let a = Math.floor((s.x0 - R) / c); a <= Math.floor((s.x1 + R) / c); a++) for (let b = Math.floor((s.z0 - R) / c); b <= Math.floor((s.z1 + R) / c); b++) for (const g of square(geo, i, a, b)) if (s.hits(g.x, g.z, q.r * g.s * 0.9, g.y, g.y + q.h * g.s) || (q.crown && s.hits(g.x, g.z, q.crown[0] * g.s * 0.92, g.y + q.crown[1] * g.s, g.y + q.crown[2] * g.s))) out.push(g); });
  return out;
}
export class Cover {
  private n = new Map<string, number>(); private by = new Map<number, string[]>(); /** goes up with every change */ v = 0; /** keys the picture still has to redraw */ fresh: string[] = [];
  constructor(private geo: Geo) { for (const p of places(geo)) this.disc(p.x, p.z, 4.6, p.y); }
  /** a round floor that is there from the start or comes with a lighthouse; nothing is harvested */
  disc(x: number, z: number, r: number, y: number) { for (const g of beneath(this.geo, { x0: x - r, x1: x + r, z0: z - r, z1: z + r, hits: (a, b, q, y0) => Math.hypot(a - x, b - z) < q + r && y0 < y + 4 })) { if (!this.n.has(g.key)) this.fresh.push(g.key); this.n.set(g.key, (this.n.get(g.key) ?? 0) + 1); this.v++; } }
  has(key: string) { return this.n.has(key); }
  get size() { return this.n.size; }
  /** returns the plants nobody covered before */
  add(e: Ent): Grown[] { this.del(e); const l = under(this.geo, e), first = l.filter((g) => !this.n.has(g.key)); if (!l.length) return l; this.by.set(e.id, l.map((g) => g.key)); for (const g of l) this.n.set(g.key, (this.n.get(g.key) ?? 0) + 1); if (first.length) { this.v++; for (const g of first) this.fresh.push(g.key); } return first; }
  /** returns the keys that lie open again */
  del(e: Ent): string[] { const l = this.by.get(e.id); if (!l) return []; this.by.delete(e.id); const open: string[] = []; for (const k of l) { const c = this.n.get(k)! - 1; if (c > 0) this.n.set(k, c); else { this.n.delete(k); open.push(k); this.fresh.push(k); } } if (open.length) this.v++; return open; }
}
