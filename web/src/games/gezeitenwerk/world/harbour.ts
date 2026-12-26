// Where people, traders and ships settle once a lighthouse burns again. Follows from the map alone, so every save agrees.
import { FLOOD } from "../sim/env";
import type { Geo } from "./geo";
import { landmarks } from "./landmarks";
export interface Quay { /** the trader's stall, turned to the tower */ stall: { x: number; y: number; z: number; rot: number }; folk: { x: number; z: number; a: number; r: number }[]; ships: { x: number; z: number; rot: number }[]; lamps: { x: number; z: number; a: number }[] }
let cache: { geo: Geo; l: Quay[] } | null = null;
export function quays(geo: Geo): Quay[] {
  if (cache?.geo === geo) return cache.l; const t = geo.terrain, marks = landmarks(geo), l = geo.sites.towers.map((w): Quay => {
    const flat = (x: number, z: number, r: number) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < 8; i++) { const y = t.at(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [hi - lo, lo]; };
    let stall = { x: w.x + 13, y: w.y, z: w.z, rot: 0 }, best = 1e9; for (let i = 0; i < 48; i++) for (const r of [12, 14, 16]) { const a = (i / 48) * Math.PI * 2, x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r, [d, lo] = flat(x, z, 2.2), q = d + Math.abs(lo - w.y) * 0.2 + (lo < FLOOD + 1 ? 50 : 0) + (Math.abs(Math.sin(a - 0.78)) < 0.3 ? 4 : 0); if (q < best) { best = q; stall = { x, y: t.at(x, z), z, rot: (Math.atan2(w.x - x, w.z - z) * 180) / Math.PI }; } }
    const folk: Quay["folk"] = [], lamps: Quay["lamps"] = []; for (let i = 0; i < 24 && folk.length < 7; i++) { const a = i * 2.4 + 0.7, r = 9 + (i % 4) * 2.6, x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r, [d, lo] = flat(x, z, 1.5); if (d < 1.4 && lo > FLOOD + 0.6 && Math.hypot(x - stall.x, z - stall.z) > 4.5) folk.push({ x, z, a, r }); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.26, r = 19, x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r, [d, lo] = flat(x, z, 1); if (d < 2.4 && lo > FLOOD) lamps.push({ x, z, a }); }
    const ships: Quay["ships"] = []; for (let r = 40; r < 620 && ships.length < 3; r += 14) for (let i = 0; i < 36 && ships.length < 3; i++) { const a = i * 0.1745 + r, x = w.x + Math.cos(a) * r, z = w.z + Math.sin(a) * r; if (Math.abs(x) > 1400 || Math.abs(z) > 1400) continue; const [d, lo] = flat(x, z, 9); if (lo > -5 || t.at(x, z) > -4 || d > 3 || ships.some((s) => Math.hypot(s.x - x, s.z - z) < 38) || marks.some((m) => Math.hypot(m.x - x, m.z - z) < m.r + 13)) continue; ships.push({ x, z, rot: a + 0.4 }); }
    return { stall, folk, ships, lamps }; }); cache = { geo, l }; return l;
}
