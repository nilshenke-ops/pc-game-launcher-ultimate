// Things to find and to lay hands on: the Whispering Wood behind the sports ground, and the golden stars, rune stones, cats, mounds and
// telescopes all over the map. Places and rules for server and pages; the models are built from the same numbers.
type V2 = readonly [x: number, z: number];
type Solid = readonly [x0: number, x1: number, z0: number, z1: number, h: number];
const rnd = (seed: number) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
export const WOOD = { z0: -300, z1: -222, gate: { x: 15.4, z: -222 }, stones: { x: 0, z: -247, r: 4.2 }, pond: { x: 8, z: -273, r: 5.6, bridge: 1 }, fire: { x: -12, z: -273 }, cave: { x: 29, z: -285 }, tree: { x: 28, z: -252 }, maze: { x: -27, z: -250 }, owl: { x: 11.4, z: -228.6 } } as const;
/** Ways through the wood, for the ground and for the map. */
export const WOOD_WAYS: readonly (readonly V2[])[] = [[[15.4, -193.8], [15.4, -224], [8, -235], [0, -241]], [[-5.5, -245], [-14, -237.5], [-27, -237.5], [-27, -240]], [[5, -244], [16, -240], [28, -240.5]], [[0, -252.5], [0, -262], [-4, -270], [-12, -270]], [[0, -262], [8, -265.5]], [[8, -280.5], [17, -281], [22, -274.5], [29, -276.5]], [[8, -280.5], [2, -288], [-6, -288]], [[2, -288], [2, -302], [6, -312], [6, -318.5], [10, -318.5]]];

// ───────────────────────── the maze ─────────────────────────
const CELL = 2.1, N = 9, T = 0.28;
/** Hedges of a maze with one way in from the south and a room in the middle, always the same one: [x0, x1, z0, z1]. */
export const HEDGES: readonly (readonly [number, number, number, number])[] = (() => {
  const r = rnd(20), open = new Set<string>(), seen = new Set<number>(), x0 = WOOD.maze.x - (N * CELL) / 2, z0 = WOOD.maze.z - (N * CELL) / 2, mid = (N - 1) / 2, key = (i: number, j: number) => j * N + i, pass = (i: number, j: number, di: number, dj: number) => open.add(`${Math.min(i, i + di)},${Math.min(j, j + dj)},${di ? "x" : "z"}`);
  const walk = (i: number, j: number) => { seen.add(key(i, j)); const d = [[1, 0], [-1, 0], [0, 1], [0, -1]].map((q) => ({ q, k: r() })).sort((a, b) => a.k - b.k); for (const { q: [a, b] } of d) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= N || v >= N || seen.has(key(u, v))) continue; pass(i, j, a, b); walk(u, v); } }; walk(mid, N - 1);
  for (const [i, j, a, b] of [[mid, mid, 1, 0], [mid, mid, 0, 1], [mid + 1, mid, 0, 1], [mid, mid + 1, 1, 0]]) pass(i, j, a, b); for (let k = 0; k < 5; k++) { const i = 1 + Math.floor(r() * (N - 3)), j = 1 + Math.floor(r() * (N - 3)); pass(i, j, k % 2 ? 1 : 0, k % 2 ? 0 : 1); } // a few ways round
  const out: [number, number, number, number][] = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = x0 + i * CELL, z = z0 + j * CELL; if (i < N - 1 && !open.has(`${i},${j},x`)) out.push([x + CELL - T, x + CELL + T, z - T, z + CELL + T]); if (j < N - 1 && !open.has(`${i},${j},z`)) out.push([x - T, x + CELL + T, z + CELL - T, z + CELL + T]); }
  const e = x0 + N * CELL, s = z0 + N * CELL, g = x0 + mid * CELL; out.push([x0 - T, x0 + T, z0 - T, s + T], [e - T, e + T, z0 - T, s + T], [x0 - T, e + T, z0 - T, z0 + T], [x0 - T, g, s - T, s + T], [g + CELL, e + T, s - T, s + T]); return out.map((q) => q.map((v) => Math.round(v * 100) / 100) as [number, number, number, number]);
})();
/** The room in the middle, with the chest. */
export const MAZE_HEART: V2 = [WOOD.maze.x + CELL / 2, WOOD.maze.z + CELL / 2 - 0.6];

// ───────────────────────── tree house, pond, cave ─────────────────────────
const D = WOOD.tree, H = WOOD.cave, P = WOOD.pond;
export const DECK = { x0: D.x - 2.9, x1: D.x + 2.9, z0: D.z - 2.9, z1: D.z + 2.9, y: 3.6, /** the trunk */ trunk: 0.85, stairs: { x0: D.x - 0.8, x1: D.x + 0.8, z0: D.z + 2.9, z1: D.z + 10.6 }, slide: { x0: D.x - 10.4, x1: D.x - 2.9, z0: D.z - 2.3, z1: D.z - 0.9 } } as const;
export const WOOD_RAMPS = [{ ...DECK.stairs, y0: DECK.y, y1: 0, axis: "z" as const }, { ...DECK.slide, y0: 0, y1: DECK.y, slide: true }];
export const WOOD_FLOORS = [{ x0: DECK.x0, x1: DECK.x1, z0: DECK.z0, z1: DECK.z1, y: DECK.y }, { x0: P.x - P.bridge, x1: P.x + P.bridge, z0: P.z - P.r - 0.5, z1: P.z + P.r + 0.5, y: 0.34 }];
export const CAVE = { x0: H.x - 4, x1: H.x + 4, z0: H.z - 6, z1: H.z + 6, door: { x0: H.x - 1.1, x1: H.x + 1.1, z: H.z + 6.3 }, dragon: [H.x - 1.3, H.z - 2] as V2, chest: [H.x + 1.7, H.z - 4] as V2 } as const;
const C = CAVE;
/** Walls of the cave: [x0, x1, z0, z1]; the door is a wall of its own that sinks into the ground. */
export const CAVE_WALLS = [[C.x0 - 1.4, C.x0, C.z0 - 1.4, C.z1 + 0.9], [C.x1, C.x1 + 1.4, C.z0 - 1.4, C.z1 + 0.9], [C.x0 - 1.4, C.x1 + 1.4, C.z0 - 1.4, C.z0], [C.x0, C.door.x0, C.z1, C.z1 + 0.9], [C.door.x1, C.x1, C.z1, C.z1 + 0.9]] as const;
export const CAVE_DOOR = { x0: C.door.x0, x1: C.door.x1, z0: C.door.z - 0.25, z1: C.door.z + 0.25, y0: 0, y1: 3 };
export const WOOD_SOLID: readonly Solid[] = [
  ...HEDGES.map(([a, b, c, d]): Solid => [a, b, c, d, 2.3]), ...CAVE_WALLS.map(([a, b, c, d]): Solid => [a, b, c, d, 4.2]), ...[-1, 1].map((s): Solid => [Math.min(P.x + s * 1.05, P.x + s * P.r * 0.86), Math.max(P.x + s * 1.05, P.x + s * P.r * 0.86), P.z - P.r * 0.72, P.z + P.r * 0.72, 0.6]),
  ...[-1, 1].map((s): Solid => [WOOD.gate.x + s * 3.1 - 0.6, WOOD.gate.x + s * 3.1 + 0.6, WOOD.gate.z - 0.6, WOOD.gate.z + 0.6, 5]), [-44, -42.2, WOOD.z0, -222, 6], [42.2, 44, WOOD.z0, -222, 6], [-44, -3, WOOD.z0, WOOD.z0 + 1.4, 6], [7, 44, WOOD.z0, WOOD.z0 + 1.4, 6],
];
/** Railings and the trunk high up: [x0, x1, z0, z1, from, to]. */
export const WOOD_HIGH: readonly (readonly [number, number, number, number, number, number])[] = (() => { const d = DECK, y = d.y, s = d.stairs, l = d.slide, t = 0.08, r = (a: number, b: number, c: number, e: number) => [a, b, c, e, y, y + 1] as const;
  return [r(d.x0, d.x1, d.z0 - t, d.z0 + t), r(d.x1 - t, d.x1 + t, d.z0, d.z1), r(d.x0, s.x0, d.z1 - t, d.z1 + t), r(s.x1, d.x1, d.z1 - t, d.z1 + t), r(d.x0 - t, d.x0 + t, d.z0, l.z0), r(d.x0 - t, d.x0 + t, l.z1, d.z1), [D.x - d.trunk, D.x + d.trunk, D.z - d.trunk, D.z + d.trunk, 0, 9]] as const; })();
/** Giant toadstools throw one up. */
export const SHROOMS: readonly V2[] = [[-6, -289.5], [-9.6, -291.5], [-2.6, -292.2], [19.6, -235.4]];
export const WOOD_BOUNCE = SHROOMS.map(([x, z]) => ({ x0: x - 0.95, x1: x + 0.95, z0: z - 0.95, z1: z + 0.95, y0: 0, y1: 1 }));
const way = (x: number, z: number) => { let m = 99; for (const w of WOOD_WAYS) for (let i = 1; i < w.length; i++) { const [ax, az] = w[i - 1], [bx, bz] = w[i], l = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); m = Math.min(m, Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z)); } return m; };
const inside = (x: number, z: number, x0: number, x1: number, z0: number, z1: number, r: number) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
/** Trees of the wood: [x, z, size, kind]. They leave room for the ways and for everything one comes here for. */
export const OAKS: readonly (readonly [number, number, number, 0 | 1 | 2])[] = (() => { const r = rnd(7), out: [number, number, number, 0 | 1 | 2][] = []; for (let n = 0; n < 2600 && out.length < 74; n++) { const x = -41 + r() * 82, z = WOOD.z0 + 3 + r() * 73, k = 0.8 + r() * 0.5, kind = Math.floor(r() * 3) as 0 | 1 | 2; if (way(x, z) < 2.4 || out.some((o) => Math.hypot(o[0] - x, o[1] - z) < 4.3)) continue;
  if (inside(x, z, -37.5, -16.5, -260.5, -239.5, 1.3) || Math.hypot(x, z + 247) < 7.4 || Math.hypot(x - P.x, z - P.z) < 8 || Math.hypot(x + 12, z + 273) < 5 || inside(x, z, 23, 35, -293, -277, 1.6) || inside(x, z, 17.4, 31.4, -255.5, -241, 1.6) || SHROOMS.some(([a, b]) => Math.hypot(a - x, b - z) < 3) || Math.hypot(x - 11.4, z + 228.6) < 2.4) continue; out.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(k * 100) / 100, kind]); } return out; })();
export const WOOD_PINES: readonly V2[] = [...[-1, 1].flatMap((s) => Array.from({ length: 18 }, (_, i) => [s * 43.1, -224 - i * 4.3] as const)), ...Array.from({ length: 20 }, (_, i) => [-41.6 + i * 4.4, WOOD.z0 + 1] as const).filter(([x]) => Math.abs(x - 2) > 4)];

// ───────────────────────── the Gull Mountain ─────────────────────────
/** Five steps, one on the other: [x0, x1, z0, z1, height]. Paths lead up along the front of every step. */
export const TERRACES: readonly (readonly [number, number, number, number, number])[] = [[-36, 36, -395, -320, 4], [-27, 27, -393, -333, 8.5], [-19, 19, -391, -346, 13], [-12.5, 12.5, -389, -358, 17.5], [-6.5, 6.5, -386, -369, 22]];
const climb = (x0: number, x1: number, step: number, up: 1 | -1) => { const z = TERRACES[step][3], lo = step ? TERRACES[step - 1][4] : 0, hi = TERRACES[step][4]; return { x0, x1, z0: z, z1: z + 3, y0: up > 0 ? lo : hi, y1: up > 0 ? hi : lo }; };
export const CLIMBS = [climb(8, 24, 0, 1), climb(-6, 10, 1, -1), climb(-12, 4, 2, 1), climb(-10.5, 5.5, 3, -1), climb(-6, 6.4, 4, 1)];
/** Small level places at the upper end of every path. */
export const LANDINGS = CLIMBS.map((c, i) => ({ x0: c.y1 > c.y0 ? c.x1 : c.x0 - 2.4, x1: c.y1 > c.y0 ? c.x1 + 2.4 : c.x0, z0: c.z0 - 0.2, z1: c.z1, y: TERRACES[i][4] }));
/** On the mountain: [x0, x1, z0, z1, from, to]. */
export const MOUNT = { hut: { x: -23.3, z: -352 - 0.01, y: 8.5 }, peak: { x: 0, z: -377, y: 22 }, glide: { x: 0, z: -370.2, y: 22 }, snow: { x: 8.5, z: -364, y: 17.5 }, falls: { x: 22.5, z: -333 }, goat: { x: 15.5, z: -349, y: 13 } } as const;
const HU = MOUNT.hut;
export const MOUNT_HIGH: readonly (readonly [number, number, number, number, number, number])[] = [
  ...TERRACES.map(([a, b, c, d, y], i) => [a, b, c, d, i ? TERRACES[i - 1][4] - 0.5 : 0, y - 0.06] as const), ...LANDINGS.map((l, i) => [l.x0, l.x1, l.z0, l.z1, i ? TERRACES[i - 1][4] : 0, l.y - 0.06] as const),
  // the paths are solid underneath
  ...CLIMBS.flatMap((c) => { const n = 16, w = (c.x1 - c.x0) / n; return Array.from({ length: n }, (_, k) => { const a = c.y0 + ((c.y1 - c.y0) * k) / n, b = c.y0 + ((c.y1 - c.y0) * (k + 1)) / n; return [c.x0 + k * w, c.x0 + (k + 1) * w, c.z0, c.z1, Math.min(c.y0, c.y1) - 0.3, Math.min(a, b) - 0.04] as const; }); }),
  [HU.x - 3, HU.x + 3, HU.z - 2.6, HU.z - 2.3, HU.y, HU.y + 3], [HU.x - 3, HU.x - 2.7, HU.z - 2.6, HU.z + 2.4, HU.y, HU.y + 3], [HU.x + 2.7, HU.x + 3, HU.z - 2.6, HU.z + 2.4, HU.y, HU.y + 3], [HU.x - 3, HU.x - 0.9, HU.z + 2.1, HU.z + 2.4, HU.y, HU.y + 3], [HU.x + 0.9, HU.x + 3, HU.z + 2.1, HU.z + 2.4, HU.y, HU.y + 3],
];
export const MOUNT_FLOORS = [...TERRACES.map(([x0, x1, z0, z1, y]) => ({ x0, x1, z0, z1, y })), ...LANDINGS.map((l) => ({ ...l }))];
/** Firs on the steps: [x, z, y, size]. */
export const MOUNT_FIRS: readonly (readonly [number, number, number, number])[] = (() => { const r = rnd(31), out: [number, number, number, number][] = []; TERRACES.slice(0, 3).forEach(([a, b, c, d, y], i) => { const up = TERRACES[i + 1]; for (let n = 0, k = 0; n < 400 && k < [26, 16, 9][i]; n++) { const x = a + 1.5 + r() * (b - a - 3), z = c + 1.5 + r() * (d - c - 2.6); if (inside(x, z, up[0], up[1], up[2], up[3] + 3.2, 1.3) || inside(x, z, LANDINGS[i].x0, LANDINGS[i].x1, LANDINGS[i].z0 - 5, LANDINGS[i].z1, 1.5) || (i === 1 && inside(x, z, -27, -19, -356, -345, 1)) || out.some((o) => Math.hypot(o[0] - x, o[1] - z) < 2.6) || (Math.abs(x - MOUNT.falls.x) < 3) || Math.hypot(x - MOUNT.goat.x, z - MOUNT.goat.z) < 2 || Math.hypot(x + 14, z + 323) < 3.4) continue; out.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, y, Math.round((0.55 + r() * 0.4) * 100) / 100]); k++; } }); return out; })();
export const FIR_HIGH = MOUNT_FIRS.map(([x, z, y, k]) => [x - 0.25 * k, x + 0.25 * k, z - 0.25 * k, z + 0.25 * k, y, y + 2] as const);

// ───────────────────────── to be found and laid hands on, all over the map ─────────────────────────
type V3 = readonly [x: number, z: number, y: number];
export const STARS: readonly V3[] = [[-13, 13.5, 0], [30.5, 19, 0], [-43.5, -6.5, 0], [18, -8, 0], [-18, -48, 0], [43.5, -27.5, 0], [-32, -31.5, 0], [-43.5, -57.5, 0], [31, -66, 0], [5.5, -84.5, 0], [41.5, -97, 0], [-41, -148.5, 0], [27, -101.5, 0], [-33, -214, 0], [33, -168, 0], [8.5, -218.5, 0], [-33.5, -258.5, 0], [41, -279.5, 0], [30, -254.2, 3.6], [-41.5, -226, 0], [-25, -351.2, 8.5], [-17.5, -389.5, 13], [3.5, -383.5, 22], [34, -392.5, 4]];
export const RUNES: readonly V2[] = [[11.5, -39], [-24.5, -126], [-24.5, -270.5]];
export const CATS: readonly V2[] = [[36.5, 11.5], [23, -36], [-17, -60.5], [-2, -105.5], [-11.5, -165], [18.5, -255.5]];
export const DIGS: readonly V2[] = [[-11.5, -121], [28.5, -140.5], [22, -121], [-28, -115.5], [18, -209.5], [35.5, -161.5], [-17.5, -291.5], [-32.5, -290.5], [39.5, -296.5], [-21, -136.5]];
/** How many mounds there are on one day. */
export const DIGS_A_DAY = 4;
export const SCOPES: readonly V3[] = [[-7, 16, 0], [30.3, -249.7, 3.6], [4.8, -371.4, 22], [-17, -104.5, 0]];
/** Where the balloons stand: one flies to every station somebody of the crew has been to. */
export const BALLOONS: readonly V3[] = [[-23, 1.5, 0], [14, -53, 0], [-4, -143.5, 0], [4, -167.5, 0], [14.5, -243, 0], [-14, -323, 4]];
export const PIANO = { x: -27, z: -157.4, keys: 8, wide: 0.9, deep: 2.1 } as const;
/** Places that go on the list once somebody has been there: middle, height, how near. */
export const PLACES: readonly { id: string; at: V3; r: number }[] = ([["lighthouse", 28.4, 17.5, 0, 6], ["fountain", -14, -17, 0, 5], ["clock", 0, -45.5, 0, 5], ["wheel", 0, -62, 0, 7], ["coaster", -27, -96, 0, 6], ["flume", 21, -98.5, 0, 5], ["kraken", 32, -93, 0, 8], ["sport", 11.8, -157, 0, 6], ["wood", 15.4, -226, 0, 5], ["maze", MAZE_HEART[0], MAZE_HEART[1], 0, 2.2], ["tree", D.x, D.z, 3.6, 3.4], ["stones", 0, -247, 0, 5], ["pond", P.x, P.z, 0.3, 5], ["fire", -12, -273, 0, 4], ["shrooms", -6, -290, 0, 5], ["cave", H.x, H.z, 0, 4.5], ["hut", HU.x, HU.z, HU.y, 2.6], ["peak", 0, -377, 22, 5]] as const).map(([id, x, z, y, r]) => ({ id, at: [x, z, y] as V3, r }));
export const SONG = [3, 4, 5] as const; /** seconds between two notes when the stones sing */ export const BEAT = 0.62;
export const stoneAt = (i: number): V2 => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return [WOOD.stones.x + Math.cos(a) * WOOD.stones.r, WOOD.stones.z + Math.sin(a) * WOOD.stones.r]; };
/** What the crew has found on this trip, and what is going on in the wood today. */
export interface Explore { stars: number[]; seen: number[]; runes: number[]; fly: number[]; open?: true; digs: number[]; chests: number[]; sung?: true; fire?: true; song?: { seq: number[]; /** the stones sing from here on */ at: number; step: number; round: number } }
export const SMALL_SOLID: readonly (readonly [number, number, number, number, number, number])[] = [
  ...[0, 1, 2, 3, 4].map((i) => { const [x, z] = stoneAt(i); return [x - 0.45, x + 0.45, z - 0.4, z + 0.4, 0, 2] as const; }), ...RUNES.map(([x, z]) => [x - 0.45, x + 0.45, z - 0.45, z + 0.45, 0, 2] as const), ...SCOPES.map(([x, z, y]) => [x - 0.2, x + 0.2, z - 0.2, z + 0.2, y, y + 1.3] as const),
  ...BALLOONS.map(([x, z, y]) => [x - 0.62, x + 0.62, z - 0.62, z + 0.62, y, y + 1.1] as const), [MAZE_HEART[0] - 0.5, MAZE_HEART[0] + 0.5, MAZE_HEART[1] - 0.3, MAZE_HEART[1] + 0.3, 0, 0.8], [CAVE.chest[0] - 0.5, CAVE.chest[0] + 0.5, CAVE.chest[1] - 0.3, CAVE.chest[1] + 0.3, 0, 0.8], [CAVE.dragon[0] - 1.5, CAVE.dragon[0] + 1.7, CAVE.dragon[1] - 1.1, CAVE.dragon[1] + 1.2, 0, 1.4],
  [MOUNT.snow.x - 0.45, MOUNT.snow.x + 0.45, MOUNT.snow.z - 0.45, MOUNT.snow.z + 0.45, MOUNT.snow.y, MOUNT.snow.y + 2], [MOUNT.goat.x - 0.35, MOUNT.goat.x + 0.35, MOUNT.goat.z - 0.6, MOUNT.goat.z + 0.6, MOUNT.goat.y, MOUNT.goat.y + 1.2], [PIANO.x - 1.6, PIANO.x + 1.6, PIANO.z - 1.45, PIANO.z - 1.25, 0, 1.9], [MOUNT.peak.x - 0.9, MOUNT.peak.x + 0.9, MOUNT.peak.z - 0.9, MOUNT.peak.z + 0.9, 21.98, 22.3],
];
