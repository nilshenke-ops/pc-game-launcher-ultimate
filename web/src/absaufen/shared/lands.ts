// The lands on both sides of the town: the castle in the west, the beach and the farm in the east, the lake in the north-east.
// Every number of walls, floors and ways is here; the models are built from the same numbers (absaufen-assets/blender/lands.py).
type V2 = readonly [x: number, z: number];
type Flat = readonly [x0: number, x1: number, z0: number, z1: number];
/** x0, x1, z0, z1, from, to */
type Block = readonly [number, number, number, number, number, number];
/** The whole world one can walk in. */
export const WORLD = { x: 132, north: -266, south: 20 } as const;
/** Ways out of the town and the parks to both sides: middle and half width along z. */
export const GAPS = [{ z: -119, half: 2.4 }, { z: -165, half: 2.4 }] as const;
/** The rows of houses that close the town in the west and east, with streets between them: [z0, z1]. */
export const EDGE: readonly V2[] = [[-86.6, -42.2], [-36, -22.8], [-14.8, 11]];
export const EDGE_X = { in: 43.9, out: 50 } as const;
const box = (a: number, b: number, c: number, d: number, y0: number, y1: number): Block => [Math.min(a, b), Math.max(a, b), Math.min(c, d), Math.max(c, d), y0, y1];
const around = (x: number, z: number, w: number, d: number, h: number, y = 0): Block => [x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, y + h];
/** A ramp that is solid underneath, along x. */
const under = (r: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }): Block[] => Array.from({ length: 12 }, (_, k) => { const w = (r.x1 - r.x0) / 12, a = r.y0 + ((r.y1 - r.y0) * k) / 12, b = r.y0 + ((r.y1 - r.y0) * (k + 1)) / 12; return [r.x0 + k * w, r.x0 + (k + 1) * w, r.z0, r.z1, -0.3, Math.min(a, b) - 0.04] as const; });

// ───────────────────────── the castle ─────────────────────────
export const CASTLE = { x0: -110, x1: -74, z0: -54, z1: -22, wall: 1.6, walk: 2.8, top: 4.2, tower: 2.8, /** gates: east to the town, north to the wood */ east: -38, north: -92, gate: 2 } as const;
const K = CASTLE;
export const TOWERS: readonly V2[] = [[K.x0 + 0.8, K.z0 + 0.8], [K.x1 - 0.8, K.z0 + 0.8], [K.x1 - 0.8, K.z1 - 0.8], [K.x0 + 0.8, K.z1 - 0.8]];
export const STAIR = { x0: -99, x1: -91, z0: K.z1 - K.walk - 1.7, z1: K.z1 - K.walk, y0: 0, y1: K.top } as const;
export const HALL = { x0: -106.2, x1: -96.4, z0: -48, z1: -30, h: 4.6, t: 0.5, door: -39, half: 1.5 } as const;
export const MOAT: readonly Flat[] = [[-118.5, -113.5, -62.5, -13.5], [-70.5, -65.5, -62.5, K.east - 2.2], [-70.5, -65.5, K.east + 2.2, -13.5], [-113.5, K.north - 2.2, -62.5, -57.5], [K.north + 2.2, -70.5, -62.5, -57.5], [-113.5, -70.5, -18.5, -13.5]];
const ringWalk: Flat[] = [[K.x0, K.x1, K.z0, K.z0 + K.walk], [K.x0, K.x1, K.z1 - K.walk, K.z1], [K.x0, K.x0 + K.walk, K.z0, K.z1], [K.x1 - K.walk, K.x1, K.z0, K.z1]];
const g0 = K.east - K.gate, g1 = K.east + K.gate, n0 = K.north - K.gate, n1 = K.north + K.gate, T = K.top, B = T - 0.06, L = K.wall;
const castleBlocks: Block[] = [
  box(K.x1 - L, K.x1, K.z0, g0, 0, B), box(K.x1 - L, K.x1, g1, K.z1, 0, B), box(K.x1 - L, K.x1, g0, g1, 3.5, B), box(K.x0, n0, K.z0, K.z0 + L, 0, B), box(n1, K.x1, K.z0, K.z0 + L, 0, B), box(n0, n1, K.z0, K.z0 + L, 3.5, B), box(K.x0, K.x0 + L, K.z0, K.z1, 0, B), box(K.x0, K.x1, K.z1 - L, K.z1, 0, B),
  ...ringWalk.map(([a, b, c, d]) => box(a, b, c, d, 3.9, B)), ...TOWERS.map(([x, z]) => around(x, z, K.tower * 2, K.tower * 2, B)),
  // parapets: round the towers and along the walls
  ...TOWERS.flatMap(([x, z]) => { const s = Math.sign(x + 92), q = Math.sign(z + 38), r = K.tower, o = 0.35; return [box(x + s * r, x + s * (r - o), z - r, z + r, T - 0.1, T + 1.1), box(x - r, x + r, z + q * r, z + q * (r - o), T - 0.1, T + 1.1), box(x - s * r, x - s * (r - o), z + q * 0.8, z + q * r, T - 0.1, T + 1.1), box(x + s * 0.8, x + s * r, z - q * r, z - q * (r - o), T - 0.1, T + 1.1)]; }),
  box(K.x0, K.x0 + 0.35, K.z0, K.z1, T - 0.1, T + 1.1), box(K.x1 - 0.35, K.x1, K.z0, K.z1, T - 0.1, T + 1.1), box(K.x0, K.x1, K.z0, K.z0 + 0.35, T - 0.1, T + 1.1), box(K.x0, K.x1, K.z1 - 0.35, K.z1, T - 0.1, T + 1.1),
  // the rail on the inside, open where the stairs come up
  box(K.x0 + K.walk, K.x0 + K.walk + 0.1, K.z0 + K.walk, K.z1 - K.walk, T, T + 1), box(K.x1 - K.walk - 0.1, K.x1 - K.walk, K.z0 + K.walk, K.z1 - K.walk, T, T + 1), box(K.x0 + K.walk, K.x1 - K.walk, K.z0 + K.walk, K.z0 + K.walk + 0.1, T, T + 1),
  box(K.x0 + K.walk, STAIR.x1, K.z1 - K.walk - 0.1, K.z1 - K.walk, T, T + 1), box(STAIR.x1 + 2, K.x1 - K.walk, K.z1 - K.walk - 0.1, K.z1 - K.walk, T, T + 1), box(STAIR.x1 + 2, STAIR.x1 + 2.1, STAIR.z0, STAIR.z1, T, T + 1), box(STAIR.x1, STAIR.x1 + 2, STAIR.z0 - 0.1, STAIR.z0, T, T + 1),
  ...under(STAIR), box(STAIR.x1, STAIR.x1 + 2, STAIR.z0, STAIR.z1, 0, B),
  // the great hall, its door to the east
  box(HALL.x0, HALL.x0 + HALL.t, HALL.z0, HALL.z1, 0, HALL.h), box(HALL.x0, HALL.x1, HALL.z0, HALL.z0 + HALL.t, 0, HALL.h), box(HALL.x0, HALL.x1, HALL.z1 - HALL.t, HALL.z1, 0, HALL.h), box(HALL.x1 - HALL.t, HALL.x1, HALL.z0, HALL.door - HALL.half, 0, HALL.h), box(HALL.x1 - HALL.t, HALL.x1, HALL.door + HALL.half, HALL.z1, 0, HALL.h), box(HALL.x1 - HALL.t, HALL.x1, HALL.door - HALL.half, HALL.door + HALL.half, 3, HALL.h), box(HALL.x0, HALL.x1, HALL.z0, HALL.z1, HALL.h, HALL.h + 1.6),
  ...MOAT.map(([a, b, c, d]) => box(a, b, c, d, 0, 2.2)), ...[-1, 1].flatMap((s) => [box(-71, -65, K.east + s * 2.05, K.east + s * 2.25, 0, 1.05), box(K.north + s * 2.05, K.north + s * 2.25, -63, -57, 0, 1.05)]),
];
/** In the yard: a well, two stalls, the smithy, a cart. And in the hall: the throne, a long table, the fire place. */
export const YARD = { well: [-83.5, -30.5] as V2, stalls: [[-79.4, -48], [-85.4, -49.2]] as readonly V2[], smithy: [-80, -27.4] as V2, cart: [-88.6, -45.4] as V2, throne: [-104.6, -39] as V2, table: [-100.6, -34.2] as V2, fire: [-101.4, -47.2] as V2, oak: [-88.4, -36.4] as V2 } as const;

// ───────────────────────── the beach ─────────────────────────
export const BEACH = { water: 112, pier: { x0: 106, x1: 129, z: -6, half: 1.5, y: 0.34, hut: [126.2, -6] as V2 }, sand: { x: 72, z: 1.5, half: 6.5 }, wreck: [119, -42] as V2, bar: [58.4, -37] as V2, guard: { x: 103, z: -28, y: 2.8 }, bouncy: [84, -45] as V2 } as const;
const S = BEACH.sand, G = BEACH.guard;
export const PALMS: readonly V2[] = [[53.5, 3.5], [54, -11], [63, 14.5], [84, 14], [97, 8.5], [91.6, -13.4], [100, -49], [71, -52.6], [54, -48.5], [110.5, -55], [66, -27.4], [95.2, 16.6]];
export const SHADES: readonly V2[] = [[86, -4], [90.5, 2.4], [97, -2.6], [88, -22], [94, -34.6], [79, -14], [77.6, -24.6], [101.6, -14], [106, 11.4], [109, -37]];
/** The walls of the giant sand castle: in the middle one finds something. */
export const SAND_WALLS: readonly Block[] = [box(S.x - 6.5, S.x + 6.5, S.z - 5.4, S.z - 4.4, 0, 1.9), box(S.x - 6.5, S.x - 5.5, S.z - 5.4, S.z + 5.4, 0, 1.9), box(S.x + 5.5, S.x + 6.5, S.z - 5.4, S.z + 5.4, 0, 1.9), box(S.x - 6.5, S.x - 1.2, S.z + 4.4, S.z + 5.4, 0, 1.9), box(S.x + 1.2, S.x + 6.5, S.z + 4.4, S.z + 5.4, 0, 1.9), box(S.x - 2.6, S.x + 5.5, S.z + 0.8, S.z + 1.5, 0, 1.6), box(S.x - 2.6, S.x - 1.9, S.z - 2, S.z + 1.5, 0, 1.6)];
export const GUARD = { deck: { x0: G.x - 1.7, x1: G.x + 1.7, z0: G.z - 1.7, z1: G.z + 1.7, y: G.y }, stairs: { x0: G.x - 7.7, x1: G.x - 1.7, z0: G.z - 0.7, z1: G.z + 0.7, y0: 0, y1: G.y }, slide: { x0: G.x + 1.7, x1: G.x + 8.4, z0: G.z - 0.7, z1: G.z + 0.7, y0: G.y, y1: 0, slide: true } } as const;
export const PAD = { x0: BEACH.bouncy[0] - 3, x1: BEACH.bouncy[0] + 3, z0: BEACH.bouncy[1] - 2.5, z1: BEACH.bouncy[1] + 2.5 } as const;
const beachBlocks: Block[] = [
  ...SAND_WALLS, ...PALMS.map(([x, z]) => around(x, z, 0.5, 0.5, 5)), ...SHADES.flatMap(([x, z]) => [around(x, z, 0.14, 0.14, 2.3), around(x + 1, z + 0.3, 0.7, 1.9, 0.42)]), around(BEACH.bar[0], BEACH.bar[1], 4.4, 3, 2.9),
  ...[-1, 1].map((s) => box(BEACH.pier.x0 + 1, BEACH.pier.x1, BEACH.pier.z + s * BEACH.pier.half, BEACH.pier.z + s * (BEACH.pier.half + 0.12), 0, 1.35)), box(BEACH.pier.x1 - 0.1, BEACH.pier.x1, BEACH.pier.z - 1.5, BEACH.pier.z + 1.5, 0, 1.35),
  // the old wreck: two sides, one can go in from the west
  box(BEACH.wreck[0] - 4, BEACH.wreck[0] + 5, BEACH.wreck[1] - 2.6, BEACH.wreck[1] - 2.1, 0, 2.6), box(BEACH.wreck[0] - 4, BEACH.wreck[0] + 5, BEACH.wreck[1] + 2.1, BEACH.wreck[1] + 2.6, 0, 2.6), box(BEACH.wreck[0] + 4.6, BEACH.wreck[0] + 5.1, BEACH.wreck[1] - 2.6, BEACH.wreck[1] + 2.6, 0, 2.6),
  ...[-1, 1].flatMap((s) => [-1, 1].map((q) => around(G.x + s * 1.5, G.z + q * 1.5, 0.2, 0.2, G.y))), box(G.x - 1.7, G.x + 1.7, G.z - 1.75, G.z - 1.65, G.y, G.y + 1), box(G.x - 1.7, G.x + 1.7, G.z + 1.65, G.z + 1.75, G.y, G.y + 1), box(G.x - 1.75, G.x - 1.65, G.z + 0.7, G.z + 1.7, G.y, G.y + 1), box(G.x - 1.75, G.x - 1.65, G.z - 1.7, G.z - 0.7, G.y, G.y + 1), box(G.x + 1.65, G.x + 1.75, G.z + 0.7, G.z + 1.7, G.y, G.y + 1), box(G.x + 1.65, G.x + 1.75, G.z - 1.7, G.z - 0.7, G.y, G.y + 1),
  ...[-1, 1].map((s) => box(PAD.x0 + (s < 0 ? -0.5 : 6), PAD.x0 + (s < 0 ? 0 : 6.5), PAD.z0, PAD.z1, 0, 1.6)), box(PAD.x0 - 0.5, PAD.x1 + 0.5, PAD.z0 - 0.5, PAD.z0, 0, 2.2),
];

// ───────────────────────── the farm ─────────────────────────
export const BARN = { x0: 58, x1: 74, z0: -91, z1: -79, h: 4.6, t: 0.4, south: 66, east: -84, half: 2, loft: { x0: 58, x1: 63.6, y: 2.8 } } as const;
const A = BARN;
export const LOFT_RAMP = { x0: A.loft.x1, x1: A.loft.x1 + 6.4, z0: A.z0 + 0.5, z1: A.z0 + 1.9, y0: A.loft.y, y1: 0 } as const;
export const HAY_PAD = { x0: A.loft.x1 + 0.3, x1: A.loft.x1 + 3.5, z0: -84.4, z1: -81 } as const;
export const MILL = { x: 112, z: -80, half: 2.6, h: 9, hub: 7.6 } as const;
export const FARMHOUSE = { x0: 86, x1: 96, z0: -82, z1: -75, h: 4.8 } as const;
export const TRACTOR: V2 = [80.5, -88.5];
export const FIELD_CORN = { x0: 52, x1: 74, z0: -150, z1: -128, rows: 8 } as const;
export const FIELD_SUN = { x0: 82, x1: 102, z0: -150, z1: -130, rows: 6 } as const;
/** Two rows of corn leave gaps in turn, so that one can wander from one into the next. */
export const CORN: readonly Flat[] = Array.from({ length: FIELD_CORN.rows }, (_, i) => { const f = FIELD_CORN, z = f.z0 + 1.4 + i * 2.75, gap = f.x0 + 3 + ((i * 7) % 15); return [[f.x0, gap, z - 0.4, z + 0.4], [gap + 2.2, f.x1, z - 0.4, z + 0.4]] as Flat[]; }).flat();
export const SUNFLOWERS: readonly V2[] = Array.from({ length: FIELD_SUN.rows * 9 }, (_, i) => [FIELD_SUN.x0 + 1.2 + (i % 9) * 2.2 + ((i * 7) % 5) * 0.12, FIELD_SUN.z0 + 1.6 + Math.floor(i / 9) * 3.4 + ((i * 3) % 4) * 0.15] as const);
export const PUMPKINS: readonly (readonly [number, number, number])[] = Array.from({ length: 20 }, (_, i) => [109 + (i % 5) * 3.9 + ((i * 7) % 6) * 0.25, -148 + Math.floor(i / 5) * 5 + ((i * 5) % 7) * 0.3, 0.45 + ((i * 11) % 7) * 0.09] as const);
export const BALES: readonly V2[] = [[77.5, -81.5], [78.9, -82.2], [55, -83.4], [55.2, -86], [99.5, -88.5], [104, -125.5], [78, -128.5]];
/** Fences: [x0, z0, x1, z1]. Cows, sheep and pigs live behind them; every one has a gap as a gate. */
export const FARM_FENCES: readonly (readonly [number, number, number, number])[] = [
  [78, -122, 100, -122], [78, -100, 87.4, -100], [90.6, -100, 100, -100], [78, -122, 78, -100], [100, -122, 100, -100], [104, -122, 126, -122], [104, -100, 113.4, -100], [116.6, -100, 126, -100], [104, -122, 104, -100], [126, -122, 126, -100],
  [56, -112, 70, -112], [56, -100, 61.4, -100], [64.6, -100, 70, -100], [56, -112, 56, -100], [70, -112, 70, -100],
];
const farmBlocks: Block[] = [
  box(A.x0, A.south - A.half, A.z1 - A.t, A.z1, 0, A.h), box(A.south + A.half, A.x1, A.z1 - A.t, A.z1, 0, A.h), box(A.south - A.half, A.south + A.half, A.z1 - A.t, A.z1, 3.3, A.h), box(A.x0, A.x1, A.z0, A.z0 + A.t, 0, A.h), box(A.x0, A.x0 + A.t, A.z0, A.z1, 0, A.h), box(A.x1 - A.t, A.x1, A.z0, A.east - A.half, 0, A.h), box(A.x1 - A.t, A.x1, A.east + A.half, A.z1, 0, A.h), box(A.x1 - A.t, A.x1, A.east - A.half, A.east + A.half, 3.3, A.h), box(A.x0, A.x1, A.z0, A.z1, A.h + 0.4, A.h + 3),
  box(A.x0, A.loft.x1, A.z0, A.z1, A.loft.y - 0.25, A.loft.y - 0.06), box(A.loft.x1 - 0.08, A.loft.x1, LOFT_RAMP.z1, HAY_PAD.z0, A.loft.y, A.loft.y + 1), ...under(LOFT_RAMP), around(A.loft.x1 - 0.3, -87.4, 0.3, 0.3, 2.7), around(A.loft.x1 - 0.3, -80, 0.3, 0.3, 2.7),
  around(MILL.x, MILL.z, MILL.half * 2, MILL.half * 2, MILL.h), box(FARMHOUSE.x0, FARMHOUSE.x1, FARMHOUSE.z0, FARMHOUSE.z1, 0, FARMHOUSE.h), around(TRACTOR[0], TRACTOR[1], 2, 3.4, 1.9),
  ...CORN.map(([a, b, c, d]) => box(a, b, c, d, 0, 2.3)), ...SUNFLOWERS.map(([x, z]) => around(x, z, 0.3, 0.3, 2)), ...PUMPKINS.map(([x, z, r]) => around(x, z, r * 1.7, r * 1.7, r * 1.4)), ...BALES.map(([x, z]) => around(x, z, 1.25, 1.25, 1.1)),
  ...FARM_FENCES.map(([a, b, c, d]) => box(Math.min(a, c) - 0.07, Math.max(a, c) + 0.07, Math.min(b, d) - 0.07, Math.max(b, d) + 0.07, 0, 1.15)),
];

// ───────────────────────── the lake and the meadow ─────────────────────────
export const LAKE = { x: 92, z: -208, rx: 30, rz: 22, island: { x: 94, z: -210, r: 7.5 }, jetty: { x0: 90.9, x1: 93.1, z0: -203.6, z1: -184, y: 0.34 } } as const;
/** Big lily pads that throw one up and on. */
export const PADS: readonly V2[] = [[72, -206], [77.4, -210.4], [82.6, -206.6], [105, -214.5], [110, -210], [115, -213.6], [100.5, -222]];
export const TENTS: readonly (readonly [number, number, number])[] = [[56.5, -186, 0.7], [62.6, -181.4, 0.1], [69, -184.6, -0.6]];
export const CAMP: V2 = [63, -189];
export const HIVES: readonly V2[] = [[24, -252], [26.4, -254.2], [28.8, -252.2], [31.2, -254.4]];
const ways = (w: readonly (readonly V2[])[], x: number, z: number) => { let m = 99; for (const l of w) for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], q = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / q)); m = Math.min(m, Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z)); } return m; };
/** The ways through all four lands; together with the roads of the town they make several rounds. */
export const LAND_WAYS: readonly (readonly V2[])[] = [
  // west: town, castle, shore, wood
  [[-44, -18.8], [-53, -19.4], [-60, -28], [-62, -38], [-74, -38]], [[-44, 14.6], [-60, 11], [-84, 6], [-108, 7], [-124, -4], [-126, -36], [-122, -66], [-106, -74]], [[-60, -28], [-58, -10], [-60, 11]], [[-44, -39], [-54, -37], [-62, -38]], [[-92, -54], [-92, -68], [-83, -80], [-72.6, -92]], [[-92, -68], [-106, -74]], [[-54, -37], [-54, -64], [-62, -80], [-72.6, -88]], [[-74, -38], [-95.6, -39]], [[-92, -38.6], [-92, -54]],
  // east: town, beach, farm, lake
  [[44, -18.8], [56, -20], [72, -20], [88, -12], [106, -6]], [[44, 14.6], [60, 11], [72, 8.6], [88, 8], [106, -6]], [[44, -39], [52, -44], [56, -56], [66, -66], [66, -79]], [[72, -20], [74, -40], [72, -56], [66, -66]], [[66, -66], [82, -70], [104, -70], [112, -74]], [[74, -84], [78, -96], [76, -110], [76, -125], [78, -152]], [[78, -96], [102, -97], [102, -125], [104, -152]], [[63, -96], [78, -96]], [[42, -119], [54, -119], [76, -119]],
  [[42, -165], [56, -166], [78, -160], [78, -152]], [[104, -152], [92, -160], [78, -160]], [[92, -160], [92, -184]], [[56, -166], [58, -184], [56, -204], [58, -228], [70, -240], [92, -240], [118, -232]], [[92, -160], [116, -168], [127, -190], [126, -222], [118, -232]],
  // north: the meadow between the lake and the mountain
  [[15.4, -220], [15.4, -236], [36, -240], [58, -236]], [[15.4, -236], [-10, -244], [-30, -238], [-48, -236]], [[15.4, -236], [24, -249]],
];
export const LAND_TREES: readonly (readonly [number, number, number, 0 | 1 | 2])[] = (() => {
  const out: [number, number, number, 0 | 1 | 2][] = []; let s = 77; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const inn = (x: number, z: number, a: number, b: number, c: number, d: number, e = 2) => x > a - e && x < b + e && z > c - e && z < d + e;
  for (const [x0, x1, z0, z1, most, gap] of [[-130, -51.5, -89, 17, 62, 5.6], [-42, 130, -264, -224, 44, 6], [52, 130, -224, -154, 30, 6.4], [52, 130, -126, -62, 16, 7]] as const) for (let n = 0, k = 0; n < 1800 && k < most; n++) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), q = 0.8 + r() * 0.5, kind = (r() < 0.62 ? 0 : r() < 0.5 ? 1 : 2) as 0 | 1 | 2;
    if (ways(LAND_WAYS, x, z) < 2.9 || out.some((o) => Math.hypot(o[0] - x, o[1] - z) < gap) || inn(x, z, -120, -64, -64, -12) || ((x - LAKE.x) / (LAKE.rx + 3)) ** 2 + ((z - LAKE.z) / (LAKE.rz + 3)) ** 2 < 1 || inn(x, z, 56, 76, -93, -77, 3) || inn(x, z, 84, 98, -84, -73) || inn(x, z, 106, 118, -86, -74, 3) || inn(x, z, 54, 128, -124, -98, 2.5) || inn(x, z, 52, 130, -152, -125, 1) || inn(x, z, 52, 73, -193, -177) || inn(x, z, 21, 34, -257, -249) || BALES.some(([a, b]) => Math.hypot(a - x, b - z) < 3) || Math.hypot(x - TRACTOR[0], z - TRACTOR[1]) < 4) continue;
    out.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(q * 100) / 100, kind]); k++;
  }
  return [...out, [LAKE.island.x + 2.4, LAKE.island.z - 2.2, 1.35, 0] as const, [YARD.oak[0], YARD.oak[1], 1, 0] as const, [63.4, -62.6, 1, 2] as const];
})();
const lakeBlocks: Block[] = [...LAND_TREES.map(([x, z, k]) => around(x, z, 0.8 * k, 0.8 * k, 5)), ...TENTS.map(([x, z]) => around(x, z, 2.2, 2.2, 1.7)), ...HIVES.map(([x, z]) => around(x, z, 0.8, 0.8, 1.3)), around(CAMP[0], CAMP[1], 1.5, 1.5, 0.35)];

// ───────────────────────── somebody to stroke, something to knock on ─────────────────────────
export const POKES = ["cow", "sheep", "pig", "hen", "crab", "armour", "bell", "scarecrow", "frog"] as const;
export type Poke = (typeof POKES)[number];
/** [what, x, z, height, turn] */
export const FRIENDS: readonly (readonly [Poke, number, number, number, number])[] = [
  ["cow", 84, -108, 0, 0.6], ["cow", 92.5, -114, 0, -1.1], ["cow", 95.4, -105, 0, 2.4], ["sheep", 109, -106, 0, 0.4], ["sheep", 113, -113, 0, -0.7], ["sheep", 119.6, -108, 0, 1.9], ["sheep", 121.5, -117, 0, 3], ["pig", 60, -105, 0, 0.9], ["pig", 65.6, -107.4, 0, -0.9], ["hen", 76.4, -90.6, 0, 0.4], ["hen", 78.4, -93.4, 0, 2], ["hen", 82.6, -84.4, 0, -1.3],
  ["crab", 100, 4.4, 0, 0.5], ["crab", 108.4, -22, 0, -1], ["crab", 92.6, -50.6, 0, 2], ["armour", -95.4, -42, 0, Math.PI / 2], ["armour", -95.4, -36, 0, Math.PI / 2], ["bell", TOWERS[1][0], TOWERS[1][1], K.top, 0], ["scarecrow", 79, -139, 0, 0.3], ["frog", 69.4, -194.6, 0, 1], ["frog", 117, -196, 0, -1.2],
];
const SIZE: Record<Poke, readonly [number, number, number]> = { cow: [1, 1.5, 1.4], sheep: [0.8, 1, 0.95], pig: [0.8, 1.1, 0.8], hen: [0.3, 0.3, 0.4], crab: [0.4, 0.3, 0.2], armour: [0.6, 0.6, 2], bell: [0.9, 0.9, 2.2], scarecrow: [0.5, 0.5, 2], frog: [0.4, 0.4, 0.3] };
/** A third and a fourth chest: behind the throne, and in the belly of the wreck; the fifth on the island. */
export const LAND_CHESTS: readonly V2[] = [[-104.9, -45], [BEACH.wreck[0] + 3.4, BEACH.wreck[1]], [LAKE.island.x - 2.6, LAKE.island.z - 2]];

export const LAND_BLOCKS: readonly Block[] = [
  ...[-1, 1].flatMap((s) => EDGE.map(([a, b]) => box(s * EDGE_X.in, s * EDGE_X.out, a, b, 0, 9))), ...castleBlocks, ...beachBlocks, ...farmBlocks, ...lakeBlocks,
  around(YARD.well[0], YARD.well[1], 2, 2, 0.95), ...YARD.stalls.map(([x, z]) => around(x, z, 3, 1.5, 2.5)), around(YARD.smithy[0], YARD.smithy[1], 3.4, 1.6, 2.5), around(YARD.cart[0], YARD.cart[1], 1.6, 2.8, 1.5), around(YARD.throne[0], YARD.throne[1], 1.1, 1.3, 2.2), around(YARD.table[0], YARD.table[1], 1.3, 5.2, 0.82), around(YARD.fire[0], YARD.fire[1], 2.6, 0.9, 3),
  ...FRIENDS.filter(([k]) => k !== "hen" && k !== "crab" && k !== "frog").map(([k, x, z, y]) => { const w = Math.min(SIZE[k][0], SIZE[k][1]); return around(x, z, w, w, SIZE[k][2], y); }), ...LAND_CHESTS.map(([x, z]) => around(x, z, 1, 0.7, 0.8)),
  // the shore in the south: rocks in the west, buoys at the beach
  box(-WORLD.x, -44, WORLD.south - 0.6, WORLD.south, 0, 3),
];
export const sizeOf = (k: Poke) => SIZE[k];
export const LAND_FLOORS = [
  ...ringWalk.map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, y: T })), ...TOWERS.map(([x, z]) => ({ x0: x - K.tower, x1: x + K.tower, z0: z - K.tower, z1: z + K.tower, y: T })), { x0: STAIR.x1, x1: STAIR.x1 + 2, z0: STAIR.z0, z1: STAIR.z1, y: T },
  { ...GUARD.deck }, { x0: BEACH.pier.x0, x1: BEACH.pier.x1, z0: BEACH.pier.z - BEACH.pier.half, z1: BEACH.pier.z + BEACH.pier.half, y: BEACH.pier.y }, { x0: A.x0, x1: A.loft.x1, z0: A.z0, z1: A.z1, y: A.loft.y }, { x0: LAKE.jetty.x0, x1: LAKE.jetty.x1, z0: LAKE.jetty.z0, z1: LAKE.jetty.z1, y: LAKE.jetty.y },
];
export const LAND_RAMPS = [{ ...STAIR }, { ...GUARD.stairs }, { ...GUARD.slide }, { ...LOFT_RAMP }];
export const LAND_BOUNCE = [{ ...PAD, y0: 0, y1: 0.6 }, { ...HAY_PAD, y0: 0, y1: 0.9 }, ...PADS.map(([x, z]) => ({ x0: x - 1.1, x1: x + 1.1, z0: z - 1.1, z1: z + 1.1, y0: 0, y1: 0.35 }))];
