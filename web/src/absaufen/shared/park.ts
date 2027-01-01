// The park with the big rides behind the cinema: what stands where. The models are built from the same numbers (absaufen-assets/park-data.mjs).
import { GAPS } from "./lands";
import { COASTER_TRACK, FLUME_TRACK, KRAKEN, LUKAS, SHIP, TOWER } from "./rides";
import type { Spot, Track } from "./track";
export type Solid = readonly [x0: number, x1: number, z0: number, z1: number, h: number];
export interface Post { x: number; z: number; /** up to here */ y: number }
const Q: Spot = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, roll: 0 };
/** Every few metres a post holds the track up, except where it would stand in the way of a lower part of it. */
function posts(t: Track, gap: number, wide: number): Post[] {
  const all: Post[] = [], out: Post[] = []; for (let s = 0; s < t.length; s += 0.5) { const q = t.spot(s, Q); all.push({ x: q.x, y: q.y, z: q.z }); }
  let last = -gap; for (let i = 0; i < all.length; i++) { const p = all[i]; if (p.y < 1.3 || Math.abs(all[(i + 1) % all.length].y - p.y) > 0.3 || (i * 0.5) - last < gap) continue; if (all.some((q) => q.y < p.y - 1.6 && Math.hypot(q.x - p.x, q.z - p.z) < wide)) continue; out.push(p); last = i * 0.5; } return out;
}
export const COASTER_POSTS = posts(COASTER_TRACK, 4.5, 1.7), FLUME_POSTS = posts(FLUME_TRACK, 4.5, 1.8);
/** Where a track is as low as a person nobody can walk through it; the stations stay open. */
function low(t: Track, half: number, open: (x: number, z: number) => boolean): Solid[] {
  const out: Solid[] = []; for (let s = 0; s < t.length; s += 0.6) { const q = t.spot(s, Q); if (q.y > 2.3 || open(q.x, q.z)) continue; out.push([q.x - half, q.x + half, q.z - half, q.z + half, Math.max(0.5, q.y - 0.12)]); } return out;
}
/** Stations: [x0, x1, z0, z1] of the floor beside the track, its height, and the side people come from is z1. */
export const STATIONS = { coaster: [-33.5, -20.8, -99.2, -96.6, 0.3], flume: [17, 26, -102.1, -99.6, 0.3] } as const;
/** Railings: from, to. */
export const FENCES: readonly (readonly [number, number, number, number])[] = [
  [-33.5, -96.6, -28.8, -96.6], [-25.4, -96.6, -20.8, -96.6], [-33.5, -99.2, -33.5, -96.6], [-20.8, -99.2, -20.8, -96.6], [-34, -100.9, -20.6, -100.9],
  [17, -99.6, 19.8, -99.6], [23, -99.6, 26, -99.6], [17, -101.8, 17, -99.6], [26, -101.8, 26, -99.6], [16.6, -103.95, 26.6, -103.95],
  [-7.2, -93.6, -2.4, -93.6], [2.4, -93.6, 7.2, -93.6], [-7.2, -98.2, 7.2, -98.2], [-7.2, -98.2, -7.2, -93.6], [7.2, -98.2, 7.2, -93.6],
  [TOWER.x - 2.7, TOWER.z + 2.7, TOWER.x - 1.1, TOWER.z + 2.7], [TOWER.x + 1.1, TOWER.z + 2.7, TOWER.x + 2.7, TOWER.z + 2.7], [TOWER.x - 2.7, TOWER.z - 2.7, TOWER.x + 2.7, TOWER.z - 2.7], [TOWER.x - 2.7, TOWER.z - 2.7, TOWER.x - 2.7, TOWER.z + 2.7], [TOWER.x + 2.7, TOWER.z - 2.7, TOWER.x + 2.7, TOWER.z + 2.7],
];
/** Ticket houses: x, z, colour number, which ride. */
export const BOOTHS: readonly (readonly [number, number, number])[] = [[-36.4, -95.2, 0], [15.2, -96.4, 1], [-9.6, -92.2, 2], [24.4, -89, 3], [-31.4, -61.8, 1], [24.4, -60, 0]];
export const PARK_TREES: readonly (readonly [number, number, number])[] = [[-40.6, -88.6, 1], [-33.8, -89.4, 0.85], [-24.6, -88.4, 1.1], [-14.6, -91.6, 0.9], [13.6, -91.4, 1], [19.4, -87.4, 0.85], [40.8, -87.6, 1.1], [41, -99.2, 0.95], [-41.4, -112, 1.1], [-41.6, -120, 0.9], [-41.4, -147.6, 1.2], [-18, -111.6, 1.1], [-14, -108.6, 0.85], [-29.6, -115.4, 0.9], [-20.4, -137.4, 1], [-29, -135.4, 1.15], [-8, -135.8, 0.95], [19.4, -146.8, 1.1], [26, -146.4, 1.2], [36, -146.8, 1], [24.4, -124.4, 1.1], [29.8, -120, 0.9], [27.4, -130.4, 1], [22.4, -114, 0.9], [32, -112.6, 1], [8.4, -135.6, 1], [41.6, -134, 1], [-0.6, -134.4, 0.9], [-1.6, -113.4, 0.9]];
export const PARK_LAMPS: readonly (readonly [number, number])[] = [[-18, -94.4], [-38.4, -97.4], [-9.4, -88.6], [9.4, -88.6], [14.6, -98.4], [27.6, -100.6], [24, -94], [-10.6, -105.4], [12.4, -107.6], [40.4, -103.4], [-26, -92.2]];
export const PARK_BENCHES: readonly (readonly [number, number, number])[] = [[-16, -96.2, 0], [12, -94.6, -Math.PI / 2], [-29.6, -91.4, 0], [19.6, -91.4, 0], [-5, -89, 0], [5, -89, 0]];
/** The dark firs around the park, and somebody behind every counter. */
export const PINES: readonly (readonly [number, number])[] = ([...[-1, 1].flatMap((s) => Array.from({ length: 15 }, (_, i) => [s * 43.1, -88.5 - i * 4.3] as const)), ...Array.from({ length: 19 }, (_, i) => [-40 + i * 4.45, -151] as const).filter(([x]) => Math.abs(x - 11.8) > 5), ...[-1, 1].flatMap((s) => Array.from({ length: 15 }, (_, i) => [s * 43.3, -156.4 - i * 4.4] as const)), ...Array.from({ length: 20 }, (_, i) => [-41.6 + i * 4.4, -221.2] as const).filter(([x]) => Math.abs(x - 15.4) > 4)] as [number, number][]).filter(([x, z]) => Math.abs(x) < 42 || !GAPS.some((g) => Math.abs(z - g.z) < 6));
export const PRIZES: readonly (readonly [number, number])[] = [[-38.6, -53.6], [38.6, -53.6]];
/** The signs where the town carts stop. */
export const HALTS: readonly (readonly [number, number])[] = [[2.4, -20.2], [2.4, -36.6]];
export const PARK_GATE = { x: 0, z: -87, half: 5.4 } as const;
const fence = ([x0, z0, x1, z1]: readonly [number, number, number, number]): Solid => [Math.min(x0, x1) - 0.06, Math.max(x0, x1) + 0.06, Math.min(z0, z1) - 0.06, Math.max(z0, z1) + 0.06, 1.05];
/** The low parts of the tracks: the cars run on top of these. */
export const TRACK_SOLID: readonly Solid[] = [...low(COASTER_TRACK, 0.62, (x, z) => z > -101.3 && x > -34.6 && x < -20.2), ...low(FLUME_TRACK, 0.72, (x, z) => z > -104.4 && x > 16.2 && x < 26.8)];
export const PARK_SOLID: readonly Solid[] = [
  ...[...COASTER_POSTS, ...FLUME_POSTS].map((p): Solid => [p.x - 0.22, p.x + 0.22, p.z - 0.22, p.z + 0.22, p.y - 0.9]),
  ...HALTS.map(([x, z]): Solid => [x - 0.12, x + 0.12, z - 0.12, z + 0.12, 2.4]), ...TRACK_SOLID, ...FENCES.map(fence),
  ...BOOTHS.map(([x, z]): Solid => [x - 1.15, x + 1.15, z - 1, z + 1.05, 2.6]), ...PARK_TREES.map(([x, z]): Solid => [x - 0.35, x + 0.35, z - 0.35, z + 0.35, 5]),
  ...[-1, 1].map((s): Solid => [PARK_GATE.x + s * PARK_GATE.half - 0.7, PARK_GATE.x + s * PARK_GATE.half + 0.7, PARK_GATE.z - 0.7, PARK_GATE.z + 0.7, 5]),
  ...[-1, 1].flatMap((s) => [-1, 1].map((q): Solid => [SHIP.x + s * 4.2 - 0.3, SHIP.x + s * 4.2 + 0.3, SHIP.z + q * 1.8 - 0.25, SHIP.z + q * 1.8 + 0.25, 3])),
  ...[-1, 1].flatMap((s) => { const c = [-222, ...GAPS.map((g) => g.z).sort((a, b) => a - b).flatMap((z) => [z - 2.4, z + 2.4]), -86.6]; return [0, 2, 4].map((i): Solid => [s < 0 ? -44 : 42.2, s < 0 ? -42.2 : 44, c[i], c[i + 1], 6]); }), [-44, 7.6, -152, -150.2, 6], [16, 44, -152, -150.2, 6], [-44, 12.4, -222, -220.6, 6], [18.4, 44, -222, -220.6, 6], ...PRIZES.map(([x, z]): Solid => [x - 1.6, x + 1.6, z - 1.35, z + 0.5, 2.6]),
  [LUKAS.x - 0.55, LUKAS.x + 0.55, LUKAS.z - 0.45, LUKAS.z + 0.2, 5], [KRAKEN.x - 1.5, KRAKEN.x + 1.5, KRAKEN.z - 1.5, KRAKEN.z + 1.5, 3.4],
];
export const PARK_FLOORS = [...Object.values(STATIONS).map(([x0, x1, z0, z1, y]) => ({ x0, x1, z0, z1, y })), /* the deck under the drop tower stays below when the seats go up */ { x0: TOWER.x - 2.6, x1: TOWER.x + 2.6, z0: TOWER.z - 2.6, z1: TOWER.z + 2.6, y: TOWER.low }];
