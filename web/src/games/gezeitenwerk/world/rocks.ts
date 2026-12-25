// Set stones of the landscape: ledges on cliffs, scree at their feet, tilted spikes on the plateau. They follow from the map alone; the picture and the feet ask the same function.
import type { Geo } from "./geo";
import { hash2, noise2, smooth } from "./noise";
import { CAVES, HALF, PATHS, caveDist, regionWeights } from "./terrain";
export type RockKind = "ledge" | "scree" | "spike" | "slab";
export interface Rock { x: number; y: number; z: number; s: number; r: number; /** lean along x and z */ lx: number; lz: number; v: number; /** half width to keep feet out, 0 = walk over it */ solid: number }
export const ROCKS: Record<RockKind, { cell: number; per: number; salt: number }> = { ledge: { cell: 14, per: 3, salt: 1201 }, scree: { cell: 12, per: 2, salt: 1231 }, spike: { cell: 34, per: 4, salt: 1261 }, slab: { cell: 30, per: 3, salt: 1291 } };
const grad = (geo: Geo, x: number, z: number, e: number): [number, number, number] => { const t = geo.terrain, a = (t.at(x + e, z) - t.at(x - e, z)) / (2 * e), b = (t.at(x, z + e) - t.at(x, z - e)) / (2 * e); return [a, b, Math.hypot(a, b)]; };
const onPath = (x: number, z: number) => PATHS.some((p) => caveDist({ pts: p.pts.map((q) => [q[0], q[1]] as [number, number]), y: 0, w: 0, id: 0 }, x, z) < p.w + 5);
export function rocksOf(geo: Geo, kind: RockKind, cx: number, cz: number, out: Rock[] = []): Rock[] {
  const d = ROCKS[kind], c = d.cell, mx = (cx + 0.5) * c, mz = (cz + 0.5) * c; if (Math.abs(mx) > HALF - 50 || Math.abs(mz) > HALF - 50) return out; const w = regionWeights(mx, mz), krone = w[6], hang = w[4] + w[5] * 0.6; if (kind === "spike" && krone < 0.3) return out; if (kind === "slab" && hang + krone * 0.5 < 0.25) return out; const base = grad(geo, mx, mz, 7); if ((kind === "ledge" || kind === "scree") && base[2] < 0.12) return out;
  for (let i = 0; i < d.per; i++) {
    const x = (cx + hash2(cx * 11 + i, cz, d.salt)) * c, z = (cz + hash2(cx, cz * 11 + i, d.salt + 1)) * c, h = hash2(cx + i * 7, cz - i, d.salt + 2), q = hash2(cx - i, cz + i * 9, d.salt + 3), v = Math.floor(hash2(cx + i, cz + i, d.salt + 4) * 64), g = grad(geo, x, z, 2.2), y = geo.terrain.at(x, z); let r: Rock | null = null;
    if (kind === "ledge") { if (g[2] < 0.95 || h > 0.8) continue; const wide = grad(geo, x, z, 5)[2]; if (wide < 0.75) continue; const s = 2.4 + q * 3.4; r = { x, y: y - s * 0.62, z, s, r: Math.atan2(-g[0], -g[1]), lx: 0, lz: 0, v, solid: 0 }; }
    else if (kind === "scree") { if (g[2] > 0.62) continue; let up = 0; for (const e of [7, 13]) { const [a, b, l] = grad(geo, x, z, e); if (l > 0.05) up = Math.max(up, (geo.terrain.at(x + (a / l) * e, z + (b / l) * e) - y) / e); } if (up < 0.75 || h > 0.85) continue; r = { x, y: y - 0.12, z, s: 0.8 + q * 1.1, r: h * 40, lx: -g[0] * 0.8, lz: -g[1] * 0.8, v, solid: 0 }; }
    else if (kind === "spike") { const pat = noise2(x / 58, z / 58, d.salt + 5); if (h > krone * (0.16 + 0.95 * smooth(0.02, 0.55, pat)) || g[2] > 0.8) continue; const s = 1.3 + q * q * 5.2 * smooth(-0.2, 0.7, pat) + q * 0.8; r = { x, y: y - s * 0.22, z, s, r: 0.5 + (q - 0.5) * 0.9, lx: 0.34 + h * 0.25, lz: 0.12 + (q - 0.5) * 0.3, v, solid: s * 0.42 }; }
    else { const pat = noise2(x / 44, z / 44, d.salt + 5); if (h > (hang + krone * 0.35) * (0.2 + 0.8 * smooth(-0.1, 0.5, pat)) || g[2] > 0.9 || y < -40) continue; const s = 1.0 + q * 2.4; r = { x, y: y - s * 0.16, z, s, r: 0.9 + (h - 0.5) * 0.8, lx: -g[0] * 0.5, lz: -g[1] * 0.5, v, solid: s > 1.5 ? s * 0.62 : 0 }; }
    if (kind !== "ledge" && geo.sites.pads.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + r!.s)) continue; if (onPath(x, z) || CAVES.some((k) => caveDist(k, x, z) < 17)) continue; out.push(r);
  }
  return out;
}
const buf: Rock[] = [], memo = new WeakMap<Geo, Map<string, Rock[]>>();
/** stones that stop feet */
export function solidRocks(geo: Geo, x: number, z: number): Rock[] { buf.length = 0; if (regionWeights(x, z)[6] + regionWeights(x, z)[4] + regionWeights(x, z)[5] < 0.05) return buf; let m = memo.get(geo); if (!m) memo.set(geo, (m = new Map())); if (m.size > 900) m.clear(); for (const k of ["spike", "slab"] as const) { const c = ROCKS[k].cell, a = Math.floor(x / c), b = Math.floor(z / c); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const key = `${k}${i}:${j}`; let l = m.get(key); if (!l) m.set(key, (l = rocksOf(geo, k, i, j).filter((r) => r.solid > 0))); for (const r of l) if (Math.abs(r.x - x) < 8 && Math.abs(r.z - z) < 8) buf.push(r); } } return buf; }
