// What the use key does right now: the thing in front of the figure and what can be done with it.
import { BUILD } from "../data/buildings";
import { REGROW, type PlantDef } from "../data/plants";
import type { Sim } from "../sim/sim";
import type { Ent, Vehicle } from "../sim/types";
import { plantsNear, type Grown } from "../world/flora";
import { ray, type Hit } from "./space";
export type Focus =
  | { t: "ent"; e: Ent; d: number; hit: Hit } | { t: "node"; id: number; item: string; purity: number; d: number; x: number; y: number; z: number } | { t: "plant"; g: Grown; d: number } | { t: "stone"; g: Grown; d: number }
  | { t: "bottle" | "wreck" | "page" | "ruin" | "tower" | "crash" | "buoy"; id: number; d: number; x: number; y: number; z: number } | { t: "vehicle"; v: Vehicle; d: number } | { t: "animal"; id: number; kind: string; d: number };
export interface Eye { x: number; y: number; z: number; dx: number; dy: number; dz: number }
const REACH = 5.5;
const cut = (d: PlantDef) => !!d.harvest || d.id === "brocken" || d.id === "muscheln" || d.id === "findling";
let cache: { x: number; z: number; t: number; n: number; l: Grown[] } | null = null;
export const forgetPlants = () => { cache = null; };
export function nearPlants(sim: Sim, x: number, z: number): Grown[] { const n = Object.keys(sim.g.prog.plants).length; if (!cache || Math.hypot(cache.x - x, cache.z - z) > 2.5 || sim.sec - cache.t > 5 || cache.n !== n) cache = { x, z, t: sim.sec, n, l: plantsNear(sim.geo, x, z, 11, sim.g.prog.plants, sim.sec, (d) => cut(d) || !!d.solid) }; return cache.l; }
const TALL: Record<string, number> = { kelpturm: 6, schwammbaum: 4, laternenfarn: 1.6, findling: 1.4 };
export function findFocus(sim: Sim, eye: Eye, extra: { id: number; kind: string; x: number; y: number; z: number; r: number }[] = []): Focus | null {
  const p = sim.g.player, g = sim.g, s = sim.geo.sites, hit = ray(sim, eye.x, eye.y, eye.z, eye.dx, eye.dy, eye.dz, 9); let best: Focus | null = null, score = 1e9;
  const wall = hit && !hit.ground ? hit.t : 1e9;
  /** how well the view points at a place: distance of the view line */
  const aim = (x: number, y: number, z: number, r: number, reach: number): [number, number] | null => { const vx = x - eye.x, vy = y - eye.y, vz = z - eye.z, along = vx * eye.dx + vy * eye.dy + vz * eye.dz; if (along < -0.3) return null; const k = Math.max(0, along), off = Math.max(0, Math.hypot(vx - eye.dx * k, vy - eye.dy * k, vz - eye.dz * k) - r), d = Math.hypot(vx, vy, vz) - r; if (d > reach || off > 0.55 + d * 0.12 || d > wall + 1.5) return null; return [off * 2 + d * 0.35, d]; };
  const tryIt = (a: [number, number] | null, f: (d: number) => Focus, bonus = 0) => { if (a && a[0] - bonus < score) { score = a[0] - bonus; best = f(a[1]); } };
  if (hit?.ent && hit.t < 8) { score = hit.t * 0.35; best = { t: "ent", e: hit.ent, d: hit.t, hit }; }
  for (const o of extra) tryIt(aim(o.x, o.y, o.z, o.r, REACH), (d) => ({ t: "animal", id: o.id, kind: o.kind, d }), 0.5);
  for (const v of g.vehicles) if (Math.abs(v.x - p.x) < 9 && Math.abs(v.z - p.z) < 9) tryIt(aim(v.x, v.y + 1.2, v.z, 1.8, REACH), (d) => ({ t: "vehicle", v, d }), 0.6);
  const near = (l: { id: number; x: number; y: number; z: number }[], t: "bottle" | "wreck" | "page" | "ruin" | "tower" | "buoy", r: number, h: number, reach: number, done?: number[]) => { for (const o of l) { if (Math.abs(o.x - p.x) > r + reach || Math.abs(o.z - p.z) > r + reach || done?.includes(o.id)) continue; tryIt(aim(o.x, o.y + h, o.z, r, reach), (d) => ({ t, id: o.id, d, x: o.x, y: o.y, z: o.z }), 1); } };
  near(s.bottles, "bottle", 0.4, 0.3, 4, g.prog.bottles); near(s.pages, "page", 0.4, 0.4, 4, g.prog.pages); near(s.wrecks, "wreck", 2.6, 1.2, 4, g.prog.wrecks); near(s.ruins, "ruin", 1.4, 2.2, 5, g.prog.ruins); near(g.buoys, "buoy", 0.8, 0.6, 5); near(s.towers.map((t, id) => ({ ...t, id })), "tower", 5.5, 3, 6); near([{ ...s.crash }], "buoy", 4.5, 2, 5); if (best && (best as Focus).t === "buoy" && Math.hypot(s.crash.x - p.x, s.crash.z - p.z) < 14 && !g.buoys.some((b) => b.id === (best as { id: number }).id && Math.hypot(b.x - p.x, b.z - p.z) < 6)) best = { t: "crash", id: 0, d: (best as Focus).d, x: s.crash.x, y: s.crash.y, z: s.crash.z };
  if (!best || (best as Focus).t !== "ent" || (best as Focus).d > 4) {
    for (const n of s.nodes) if (Math.abs(n.x - p.x) < 8 && Math.abs(n.z - p.z) < 8) tryIt(aim(n.x, n.y + 0.4, n.z, 1.9, 4), (d) => ({ t: "node", id: n.id, item: n.item, purity: n.purity, d, x: n.x, y: n.y, z: n.z }), 0.3);
    for (const q of nearPlants(sim, p.x, p.z)) { if (!cut(q.def)) continue; const h = (TALL[q.def.id] ?? 0.5) * q.s; for (const f of h > 2 ? [0.15, 0.3, 0.6] : [0.6]) tryIt(aim(q.x, q.y + h * f, q.z, 0.35 * q.s, 4), (d) => ({ t: q.def.harvest ? "plant" : "stone", g: q, d }), q.def.harvest ? 0.2 : 0); }
  }
  if (best && (best as Focus).t === "ent" && BUILD[(best as { e: Ent }).e.def].kind === "arch" && (best as Focus).d > 5) best = null; return best;
}
/** stones give what the ground around holds */
export const stoneItem = (region: number, id: string, k: number): string => (id === "muscheln" ? "muschelkalk" : (["rosterz", "rosterz", "salzkristall", "muschelkalk", "schwarztorf", "gruenspat", "gruenspat"] as const)[region] && k % 3 === 0 ? ["gruenspat", "gruenspat", "quarzsand", "quarzsand", "rosterz", "rosterz", "rosterz"][region] : ["rosterz", "rosterz", "salzkristall", "muschelkalk", "schwarztorf", "gruenspat", "gruenspat"][region]);
void REGROW;
