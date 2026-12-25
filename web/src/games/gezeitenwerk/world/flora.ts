import { PLANTS, REGROW, STONES, type PlantDef } from "../data/plants";
import { hash2, noise2, smooth } from "./noise";
import { CAVES, HALF, caveDist, regionWeights } from "./terrain";
import type { Geo } from "./geo";
export interface Grown { x: number; y: number; z: number; s: number; r: number; key: string; def: PlantDef; nx: number; nz: number }
const ALL = [...PLANTS, ...STONES], IDX = new Map(ALL.map((d, i) => [d.id, i]));
/** the plants of one square; empty where the ground, the height or the neighbours forbid it */
export function squareOf(geo: Geo, d: PlantDef, cx: number, cz: number, out: Grown[] = []): Grown[] {
  const t = geo.terrain, k = IDX.get(d.id)! * 13 + 700, mx = (cx + 0.5) * d.cell, mz = (cz + 0.5) * d.cell; if (Math.abs(mx) > HALF - 60 || Math.abs(mz) > HALF - 60) return out;
  const w = regionWeights(mx, mz); let dens = 0; for (let i = 0; i < 7; i++) dens += w[i] * d.reg[i]; const cave = d.id === "hoehlenlicht"; if (cave) dens = CAVES.some((c) => caveDist(c, mx, mz) < 8) ? 0.7 : 0; if (dens <= 0.004) return out;
  const grove = d.far > 400 && d.id !== "findling", q = noise2(mx / 62, mz / 62, k + 5), clump = grove ? 2.6 * smooth(-0.12, 0.42, q) : 0.35 + 1.3 * noise2(mx / 46, mz / 46, k + 5); // trees stand in groves with clearings between them
  for (let i = 0; i < d.per; i++) {
    if (hash2(cx * 7 + i, cz, k) > dens * clump) continue; const x = (cx + hash2(cx, cz * 7 + i, k + 1)) * d.cell, z = (cz + hash2(cx * 5 + i, cz * 3, k + 2)) * d.cell, y = t.at(x, z); if (y < d.lo || y > d.hi) continue;
    const e = 1.2, dx = (t.at(x + e, z) - t.at(x - e, z)) / (2 * e), dz = (t.at(x, z + e) - t.at(x, z - e)) / (2 * e); if (Math.hypot(dx, dz) > d.slope) continue;
    if (geo.sites.pads.some((q) => Math.hypot(q.x - x, q.z - z) < (q.r > 50 ? (d.solid ? 40 : d.id === "windhalm" || d.id === "perlmoos" ? 0 : 26) : q.r * 0.9))) continue; if (!cave && d.solid && CAVES.some((c) => caveDist(c, x, z) < 14)) continue;
    out.push({ x, y, z, s: d.size[0] + (d.size[1] - d.size[0]) * hash2(cx + i * 3, cz - i, k + 3), r: hash2(cx - i, cz + i * 5, k + 4) * 6.283, key: `${d.id}:${cx}:${cz}:${i}`, def: d, nx: dx, nz: dz });
  }
  return out;
}
const buf: Grown[] = [];
/** all plants near a point that are not cut */
export function plantsNear(geo: Geo, x: number, z: number, r: number, cut: Record<string, number>, sec: number, filter: (d: PlantDef) => boolean, hidden?: { has(key: string): boolean }): Grown[] {
  const res: Grown[] = []; for (const d of ALL) { if (!filter(d)) continue; for (let a = Math.floor((x - r) / d.cell); a <= Math.floor((x + r) / d.cell); a++) for (let b = Math.floor((z - r) / d.cell); b <= Math.floor((z + r) / d.cell); b++) { buf.length = 0; squareOf(geo, d, a, b, buf); for (const g of buf) if (Math.hypot(g.x - x, g.z - z) <= r && !gone(cut, g.key, sec) && !hidden?.has(g.key)) res.push(g); } } return res;
}
export const gone = (cut: Record<string, number>, key: string, sec: number) => cut[key] !== undefined && (cut[key] < 0 || sec - cut[key] < REGROW);
/** stones give what the ground around holds */
export const stoneItem = (region: number, id: string, k: number): string => (id === "muscheln" ? "muschelkalk" : (["rosterz", "rosterz", "salzkristall", "muschelkalk", "schwarztorf", "gruenspat", "gruenspat"] as const)[region] && k % 3 === 0 ? ["gruenspat", "gruenspat", "quarzsand", "quarzsand", "rosterz", "rosterz", "rosterz"][region] : ["rosterz", "rosterz", "salzkristall", "muschelkalk", "schwarztorf", "gruenspat", "gruenspat"][region]);
/** what a plant or stone gives; null when there is nothing to keep */
export const yieldOf = (g: Grown, region: number): [string, number] | null => (g.def.harvest ? g.def.harvest : ["findling", "brocken", "muscheln"].includes(g.def.id) ? [stoneItem(region, g.def.id, Math.abs(Math.round(g.x * 3))), g.def.id === "findling" ? 8 : g.def.id === "muscheln" ? 2 : 3] : null);
