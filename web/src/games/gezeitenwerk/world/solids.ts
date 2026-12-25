// Fixed things feet can stand on and bump into that nobody built: towers from the inside, houses in the coral, the wreck, the ribs. One list for the whole map.
import type { Geo } from "./geo";
import { landmarks } from "./landmarks";
const TAU = Math.PI * 2;
/** r at height y runs from ra at y0 to rb at y1 */
export type Solid = { x: number; z: number; y0: number; y1: number } & (
  | { k: "post"; r: number }
  | { k: "wall"; ra: number; rb: number; /** openings: direction (0 = +z, turning to +x), half width in metres, from, to */ gap: [number, number, number, number][] }
  | { k: "disc"; r0: number; r1: number; /** missing slice, and how far out it goes */ cut?: [number, number]; cutR?: number }
  | { k: "spiral"; r0: number; r1: number; a0: number; turns: number }
  | { k: "box"; w: number; d: number; rot: number; /** rises along its z by this much */ rise?: number; thin?: boolean });
/** inner measures of the lighthouses, shared by picture and feet. y from the ground of the tower */
export interface Shaft { y0: number; y1: number; ra: number; rb: number; stair: number; door: number; deck: number; turns: number }
export const SHAFTS: Shaft[] = [
  { y0: 0.42, y1: 23.2, ra: 3.3, rb: 2.12, stair: 1.72, door: 0, deck: 3.7, turns: 7 },
  { y0: 3.6, y1: 27, ra: 3.0, rb: 2.2, stair: 1.75, door: 0, deck: 3.9, turns: 7 },
  { y0: 0.6, y1: 25, ra: 3.1, rb: 2.2, stair: 1.75, door: 0, deck: 4.2, turns: 7 },
  { y0: 1.7, y1: 26, ra: 3.4, rb: 2.2, stair: 1.75, door: 0, deck: 3.9, turns: 7 },
  { y0: 1.0, y1: 32, ra: 3.0, rb: 2.2, stair: 1.75, door: 0, deck: 4.0, turns: 9 },
];
/** share of a turn that stays open in the upper floor so that the stair can come through */
export const HATCH = 0.36;
export const stairEnd = (s: Shaft) => s.door + 1.0;
export const angle = (dx: number, dz: number) => Math.atan2(dx, dz);
const between = (a: number, from: number, len: number) => (((a - from) % TAU) + TAU) % TAU < len;
function tower(i: number, x: number, y: number, z: number): Solid[] {
  const s = SHAFTS[i], o: Solid[] = [], end = stairEnd(s), at = { x, z };
  o.push({ k: "wall", ...at, y0: y + s.y0 - 0.5, y1: y + s.y1, ra: s.ra + 0.2, rb: s.rb + 0.2, gap: [[s.door, 0.75, y - 1, y + s.y0 + 2.4]] }, { k: "disc", ...at, y0: y + s.y0 - 0.4, y1: y + s.y0, r0: 0, r1: s.ra + 0.6 }, { k: "spiral", ...at, y0: y + s.y0, y1: y + s.y1, r0: 0.3, r1: s.stair + 0.15, a0: end - s.turns * TAU, turns: s.turns }, { k: "post", ...at, y0: y + s.y0, y1: y + s.y1 - 0.4, r: 0.16 });
  o.push({ k: "disc", ...at, y0: y + s.y1 - 0.3, y1: y + s.y1, r0: 0, r1: s.deck, cut: [end - HATCH * TAU, HATCH * TAU], cutR: s.stair + 0.12 }, { k: "disc", ...at, y0: y + s.y1 - 0.3, y1: y + s.y1, r0: s.stair + 0.12, r1: s.deck }, { k: "wall", ...at, y0: y + s.y1, y1: y + s.y1 + 1.15, ra: s.deck, rb: s.deck, gap: [] }, { k: "wall", ...at, y0: y + s.y1 + 0.1, y1: y + s.y1 + 3, ra: s.rb - 0.1, rb: s.rb - 0.1, gap: [[s.door + Math.PI, 0.7, y, y + s.y1 + 2.4]] }, { k: "post", ...at, y0: y + s.y1 + 0.3, y1: y + s.y1 + 3, r: 0.5 });
  if (i === 0) { o.push({ k: "box", x: x - 2.6, z: z + 0.6, y0: y - 5, y1: y + 0.4, w: 17.5, d: 15.5, rot: 0 }); for (const q of [-1.14, 1.14]) o.push({ k: "box", x: x + q, z: z + 4.15, y0: y, y1: y + 3.2, w: 0.42, d: 1.75, rot: 0 }); for (const q of [-0.4, 2.8]) o.push({ k: "post", x: x - 7.6, z: z + q, y0: y - 1, y1: y + 6, r: 2.7 }); }
  if (i === 1) { o.push({ k: "disc", ...at, y0: y + 3.2, y1: y + 3.6, r0: 0, r1: 7.4 }, { k: "box", x, z: z + 11.2, y0: y - 0.2, y1: y - 0.2, w: 2.6, d: 7.8, rot: 180, rise: 3.8, thin: true }, { k: "wall", ...at, y0: y + 3.6, y1: y + 4.6, ra: 7.3, rb: 7.3, gap: [[0, 1.3, y, y + 9]] }); for (let q = 0; q < 8; q++) o.push({ k: "post", x: x + Math.sin((q + 0.5) / 8 * TAU) * 6.2, z: z + Math.cos((q + 0.5) / 8 * TAU) * 6.2, y0: y - 3, y1: y + 3.1, r: 0.35 }); }
  if (i === 2) o.push({ k: "disc", ...at, y0: y - 2, y1: y + 0.35, r0: 0, r1: 5.7 });
  if (i === 3) o.push({ k: "disc", ...at, y0: y + 1.2, y1: y + 1.7, r0: 0, r1: 6.4 }, { k: "box", x, z: z + 9.4, y0: y + 0.5, y1: y + 0.5, w: 2, d: 6.2, rot: 180, rise: 1.2, thin: true }, { k: "wall", ...at, y0: y - 1, y1: y + 1.1, ra: 6.3, rb: 6.3, gap: [] });
  if (i === 4) o.push({ k: "disc", ...at, y0: y - 1, y1: y + 0.5, r0: 0, r1: 6.4 }, { k: "disc", ...at, y0: y - 1, y1: y + 1, r0: 0, r1: 5 });
  return o;
}
const CELL = 24, key = (a: number, b: number) => (a + 512) * 1024 + b + 512;
const reach = (s: Solid) => (s.k === "post" ? s.r : s.k === "wall" ? Math.max(s.ra, s.rb) : s.k === "disc" || s.k === "spiral" ? s.r1 : Math.hypot(s.w, s.d) / 2) + 0.6;
let grid: { geo: Geo; m: Map<number, Solid[]> } | null = null; const NONE: Solid[] = [];
export function solidsNear(geo: Geo, x: number, z: number): Solid[] {
  if (grid?.geo !== geo) { const m = new Map<number, Solid[]>(), all = [...geo.sites.towers.flatMap((t, i) => tower(i, t.x, t.y, t.z)), ...landmarks(geo).flatMap((l) => l.solids)]; for (const s of all) { const r = reach(s); for (let a = Math.floor((s.x - r) / CELL); a <= Math.floor((s.x + r) / CELL); a++) for (let b = Math.floor((s.z - r) / CELL); b <= Math.floor((s.z + r) / CELL); b++) { const k = key(a, b); (m.get(k) ?? m.set(k, []).get(k)!).push(s); } } grid = { geo, m }; }
  return grid.m.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? NONE;
}
const local = (s: Solid & { k: "box" }, x: number, z: number): [number, number] => { const a = (s.rot * Math.PI) / 180, dx = x - s.x, dz = z - s.z; return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)]; };
const topOf = (s: Solid & { k: "box" }, lz: number) => s.y1 + (s.rise ?? 0) * Math.max(0, Math.min(1, 0.5 + lz / s.d));
/** highest fixed floor that is not above `top`, or -1e9 */
export function solidFloor(geo: Geo, x: number, z: number, top: number): number {
  let best = -1e9; const put = (y: number) => { if (y <= top && y > best) best = y; };
  for (const s of solidsNear(geo, x, z)) {
    if (s.k === "wall") continue; if (s.k === "box") { const [a, b] = local(s, x, z); if (Math.abs(a) <= s.w / 2 + 0.1 && Math.abs(b) <= s.d / 2 + 0.1) put(topOf(s, b)); continue; }
    const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz); if (s.k === "post") { if (d < s.r) put(s.y1); }
    else if (s.k === "disc") { if (d >= s.r0 && d <= s.r1 && !(s.cut && d < (s.cutR ?? 99) && between(angle(dx, dz), s.cut[0], s.cut[1]))) put(s.y1); }
    else if (d >= s.r0 && d <= s.r1) { const pitch = (s.y1 - s.y0) / s.turns, f = ((((angle(dx, dz) - s.a0) % TAU) + TAU) % TAU) / TAU; for (let k = Math.min(Math.ceil(s.turns) - 1, Math.floor((top - s.y0) / pitch - f)); k >= 0; k--) if (k + f <= s.turns) { put(s.y0 + (k + f) * pitch); break; } }
  }
  return best;
}
/** pushes a standing body out of fixed walls */
export function solidPush(geo: Geo, p: { x: number; y: number; z: number }, r: number, h: number, step: number): boolean {
  let hit = false; for (const s of solidsNear(geo, p.x, p.z)) {
    if (s.k === "disc" || s.k === "spiral") continue; if (s.k === "box") { const [a, b] = local(s, p.x, p.z), t = topOf(s, b); if (t <= p.y + step || (s.thin ? t - 0.4 : s.y0) >= p.y + h || Math.abs(a) > s.w / 2 + r || Math.abs(b) > s.d / 2 + r) continue; const ox = s.w / 2 + r - Math.abs(a), oz = s.d / 2 + r - Math.abs(b), na = ox < oz ? Math.sign(a || 1) * (s.w / 2 + r) : a, nb = ox < oz ? b : Math.sign(b || 1) * (s.d / 2 + r), q = (s.rot * Math.PI) / 180; p.x = s.x + na * Math.cos(q) + nb * Math.sin(q); p.z = s.z - na * Math.sin(q) + nb * Math.cos(q); hit = true; continue; }
    if (s.y1 <= p.y + step || s.y0 >= p.y + h) continue; const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz) || 1e-4;
    if (s.k === "post") { const m = s.r + r; if (d < m) { p.x = s.x + (dx / d) * m; p.z = s.z + (dz / d) * m; hit = true; } continue; }
    const R = s.ra + (s.rb - s.ra) * Math.max(0, Math.min(1, (p.y + 1 - s.y0) / (s.y1 - s.y0))), t = 0.18 + r; if (Math.abs(d - R) >= t) continue; const a = angle(dx, dz); if (s.gap.some(([g, w, lo, hi]) => { let e = a - g; e = Math.atan2(Math.sin(e), Math.cos(e)); return Math.abs(e) * d < w - r * 0.55 && p.y >= lo && p.y + h * 0.6 < hi; })) continue;
    const m = d < R ? R - t : R + t; p.x = s.x + (dx / d) * m; p.z = s.z + (dz / d) * m; hit = true;
  }
  return hit;
}
/** a floor, wall or basin stands here, so nothing grows */
export function solidCovers(geo: Geo, x: number, z: number): boolean {
  for (const s of solidsNear(geo, x, z)) { if (s.k === "wall" || s.k === "spiral" || (s.k === "box" && s.thin)) continue; if (s.k === "box") { const [a, b] = local(s, x, z); if (Math.abs(a) < s.w / 2 + 0.2 && Math.abs(b) < s.d / 2 + 0.2) return true; } else { const r = s.k === "post" ? s.r : s.r1, d = Math.hypot(x - s.x, z - s.z); if (r > 0.6 && d < r + 0.25 && (s.k === "post" || d >= s.r0 - 0.2)) return true; } }
  return false;
}
