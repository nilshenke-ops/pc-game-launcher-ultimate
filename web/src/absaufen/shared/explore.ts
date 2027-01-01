// Things to find and to lay hands on, everywhere in the world: golden stars, rune stones, cats, mounds, telescopes, balloons, animals. Places and
// rules for server and pages. The wood and the mountain come from wild.ts and are moved to the north-west here.
import * as W from "./wild";
import { LAND_CHESTS, TOWERS, BEACH, CASTLE, GUARD, LAKE, MILL, YARD, BARN, CAMP, HIVES } from "./lands";
type V2 = readonly [x: number, z: number];
/** From the measures of wild.ts to those of the world. */
export const MOVED = { x: -88, z: 130 } as const;
const X = MOVED.x, Z = MOVED.z;
/** Moves whatever has x and z in its names. */
const moved = <T>(o: T): T => { if (!o || typeof o !== "object" || Array.isArray(o)) return o; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? (/^x\d?$/.test(k) ? v + X : /^z\d?$/.test(k) ? v + Z : v) : k === "dragon" || k === "chest" ? [v[0] + X, v[1] + Z] : moved(v)])) as T; };
const spot = <T extends readonly number[]>(l: readonly T[]): readonly T[] => l.map((q) => q.map((v, i) => (i === 0 ? v + X : i === 1 ? v + Z : v)) as unknown as T), area = <T extends readonly number[]>(l: readonly T[]): readonly T[] => l.map((q) => q.map((v, i) => (i < 2 ? v + X : i < 4 ? v + Z : v)) as unknown as T);
export const WOOD = moved(W.WOOD) as unknown as { z0: number; z1: number; gate: P2; stones: P2 & { r: number }; pond: P2 & { r: number; bridge: number }; fire: P2; cave: P2; tree: P2; maze: P2; owl: P2 };
interface P2 { x: number; z: number }
export const WOOD_WAYS = W.WOOD_WAYS.map((w) => spot(w)), HEDGES = area(W.HEDGES), MAZE_HEART = spot([W.MAZE_HEART])[0], DECK = moved<Deck>(W.DECK), WOOD_RAMPS = W.WOOD_RAMPS.map(moved), WOOD_FLOORS = W.WOOD_FLOORS.map(moved), CAVE = moved<Cave>(W.CAVE), CAVE_DOOR = moved(W.CAVE_DOOR), WOOD_SOLID = area(W.WOOD_SOLID), WOOD_HIGH = area(W.WOOD_HIGH), SHROOMS = spot(W.SHROOMS), WOOD_BOUNCE = W.WOOD_BOUNCE.map(moved), OAKS = spot(W.OAKS), WOOD_PINES = spot(W.WOOD_PINES);
export const TERRACES = area(W.TERRACES), CLIMBS = W.CLIMBS.map(moved), MOUNT = moved(W.MOUNT) as unknown as Record<"hut" | "peak" | "glide" | "snow" | "goat", P2 & { y: number }> & { falls: P2 }, MOUNT_HIGH = area(W.MOUNT_HIGH), MOUNT_FLOORS = W.MOUNT_FLOORS.map(moved), MOUNT_FIRS = spot(W.MOUNT_FIRS), FIR_HIGH = area(W.FIR_HIGH);
interface Area { x0: number; x1: number; z0: number; z1: number }
interface Deck extends Area { y: number; trunk: number; stairs: Area; slide: Area }
interface Cave extends Area { door: { x0: number; x1: number; z: number }; dragon: V2; chest: V2 }
const D = WOOD.tree, H = WOOD.cave, P = WOOD.pond, HU = MOUNT.hut;
/** Lists for the whole world: what was noted behind z = -222 stands in the wood or on the mountain. */
const all = <T extends readonly number[]>(l: readonly T[]): readonly T[] => l.map((q) => (q[1] < -222 ? spot([q])[0] : q));

// ───────────────────────── to be found and laid hands on ─────────────────────────
const S2 = BEACH.sand, PALM = [128.6, 15.6] as const;
type V3 = readonly [x: number, z: number, y: number];
export const STARS: readonly V3[] = [...all([[-13, 13.5, 0], [30.5, 19, 0], [-43.5, -6.5, 0], [18, -8, 0], [-18, -48, 0], [43.5, -27.5, 0], [-32, -31.5, 0], [-43.5, -57.5, 0], [31, -66, 0], [5.5, -84.5, 0], [39.2, -95.2, 0], [-38.4, -146.4, 0], [27, -101.5, 0], [-33, -214, 0], [33, -168, 0], [8.5, -218.5, 0], [-33.5, -258.5, 0], [41, -279.5, 0], [30, -254.2, 3.6], [-41.5, -226, 0], [-25, -351.2, 8.5], [-17.5, -389.5, 13], [3.5, -383.5, 22], [34, -392.5, 4]] as V3[]), [TOWERS[0][0], TOWERS[0][1], CASTLE.top], [-105.2, -32, 0], [-128, 15, 0], [-56, -84, 0], [-60, -50, 0], [S2.x + 2, S2.z - 2, 0], [BEACH.pier.hut[0] - 2.4, BEACH.pier.z, 0.34], [PALM[0], PALM[1], 0], [60.5, -90, BARN.loft.y], [MILL.x, MILL.z - 4.6, 0], [63, -139.2, 0], [LAKE.island.x + 4.4, LAKE.island.z + 1.6, 0]];
export const RUNES: readonly V2[] = [[-76.6 - 2, -30.6], [119, -128.4], [-24.5 + X, -270.5 + Z]];
export const CATS: readonly V2[] = [...all([[36.5, 11.5], [23, -36], [-17, -60.5], [-2, -105.5], [-11.5, -165], [18.5, -255.5]] as V2[]), [-79.6, -45.4], [98, -79.4]];
export const DIGS: readonly V2[] = [...all([[-11.5, -121], [28.5, -140.5], [22, -121], [-28, -115.5], [18, -209.5], [35.5, -161.5], [-17.5, -291.5], [-32.5, -290.5], [39.5, -296.5], [-21, -136.5]] as V2[]), [-64, 13], [-127, -52], [66, 17], [91, -55], [121, 10], [54, -72], [122, -240], [8, -258]];
/** How many mounds there are on one day. */
export const DIGS_A_DAY = 6;
export const SCOPES: readonly V3[] = [...all([[-7, 16, 0], [30.3, -249.7, 3.6], [4.8, -371.4, 22], [-17, -104.5, 0]] as V3[]), [TOWERS[3][0], TOWERS[3][1], CASTLE.top], [GUARD.deck.x0 + 2.6, GUARD.deck.z0 + 0.7, GUARD.deck.y]];
/** Where the balloons stand: one flies to every station somebody of the crew has been to. */
export const BALLOONS: readonly V3[] = [...all([[-23, 1.5, 0], [14, -55.2, 0], [-4, -143.5, 0], [4, -167.5, 0], [14.5, -243, 0], [-14, -323, 4]] as V3[]), [-55.5, -12, 0], [57.5, -5.5, 0], [84, -93.4, 0], [78, -176, 0]];
export const PIANO = { x: -27, z: -157.4, keys: 8, wide: 0.9, deep: 2.1 } as const;
/** Places that go on the list once somebody has been there: middle, height, how near. */
export const PLACES: readonly { id: string; at: V3; r: number }[] = ([["lighthouse", 28.4, 17.5, 0, 6], ["fountain", -14, -17, 0, 5], ["clock", 0, -45.5, 0, 5], ["wheel", 0, -62, 0, 7], ["coaster", -27, -96, 0, 6], ["flume", 21, -98.5, 0, 5], ["kraken", 32, -93, 0, 8], ["sport", 11.8, -157, 0, 6], ["wood", WOOD.gate.x, WOOD.gate.z - 4, 0, 5], ["maze", MAZE_HEART[0], MAZE_HEART[1], 0, 2.2], ["tree", D.x, D.z, 3.6, 3.4], ["stones", WOOD.stones.x, WOOD.stones.z, 0, 5], ["pond", P.x, P.z, 0.3, 5], ["fire", WOOD.fire.x, WOOD.fire.z, 0, 4], ["shrooms", -6 + X, -290 + Z, 0, 5], ["cave", H.x, H.z, 0, 4.5], ["hut", HU.x, HU.z, HU.y, 2.6], ["peak", MOUNT.peak.x, MOUNT.peak.z, 22, 5], ["castle", -92, -38, 0, 9], ["throne", YARD.throne[0] + 2, YARD.throne[1], 0, 3.4], ["beach", 86, 4, 0, 9], ["sandcastle", S2.x + 2, S2.z - 2, 0, 3], ["pier", BEACH.pier.hut[0] - 2, BEACH.pier.z, 0.34, 4], ["wreck", BEACH.wreck[0], BEACH.wreck[1], 0, 3.4], ["farm", 76, -96, 0, 7], ["mill", MILL.x, MILL.z, 0, 6], ["corn", 63, -139, 0, 5], ["lake", 92, -186, 0.34, 5], ["camp", CAMP[0], CAMP[1], 0, 5], ["bees", HIVES[1][0], HIVES[1][1], 0, 5]] as const).map(([id, x, z, y, r]) => ({ id, at: [x, z, y] as V3, r }));
export const SONG = [3, 4, 5] as const; /** seconds between two notes when the stones sing */ export const BEAT = 0.62;
export const stoneAt = (i: number): V2 => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return [WOOD.stones.x + Math.cos(a) * WOOD.stones.r, WOOD.stones.z + Math.sin(a) * WOOD.stones.r]; };
/** What the crew has found on this trip, and what is going on in the wood today. */
export interface Explore { stars: number[]; seen: number[]; runes: number[]; fly: number[]; open?: true; digs: number[]; chests: number[]; sung?: true; /** sports the crew has won in on this trip: one cup each */ cups?: string[]; /** the best blow on the strongman of this trip */ lukas?: { n: number; name: string }; /** the bell has rung today */ rang?: true; fire?: true; song?: { seq: number[]; /** the stones sing from here on */ at: number; step: number; round: number } }
export const SMALL_SOLID: readonly (readonly [number, number, number, number, number, number])[] = [
  ...[0, 1, 2, 3, 4].map((i) => { const [x, z] = stoneAt(i); return [x - 0.45, x + 0.45, z - 0.4, z + 0.4, 0, 2] as const; }), ...RUNES.map(([x, z]) => [x - 0.45, x + 0.45, z - 0.45, z + 0.45, 0, 2] as const), ...SCOPES.map(([x, z, y]) => [x - 0.2, x + 0.2, z - 0.2, z + 0.2, y, y + 1.3] as const),
  ...BALLOONS.map(([x, z, y]) => [x - 0.62, x + 0.62, z - 0.62, z + 0.62, y, y + 1.1] as const), [MAZE_HEART[0] - 0.5, MAZE_HEART[0] + 0.5, MAZE_HEART[1] - 0.3, MAZE_HEART[1] + 0.3, 0, 0.8], [CAVE.chest[0] - 0.5, CAVE.chest[0] + 0.5, CAVE.chest[1] - 0.3, CAVE.chest[1] + 0.3, 0, 0.8], [CAVE.dragon[0] - 1.5, CAVE.dragon[0] + 1.7, CAVE.dragon[1] - 1.1, CAVE.dragon[1] + 1.2, 0, 1.4],
  [MOUNT.snow.x - 0.45, MOUNT.snow.x + 0.45, MOUNT.snow.z - 0.45, MOUNT.snow.z + 0.45, MOUNT.snow.y, MOUNT.snow.y + 2], [MOUNT.goat.x - 0.35, MOUNT.goat.x + 0.35, MOUNT.goat.z - 0.6, MOUNT.goat.z + 0.6, MOUNT.goat.y, MOUNT.goat.y + 1.2], [PIANO.x - 1.6, PIANO.x + 1.6, PIANO.z - 1.45, PIANO.z - 1.25, 0, 1.9], [MOUNT.peak.x - 0.9, MOUNT.peak.x + 0.9, MOUNT.peak.z - 0.9, MOUNT.peak.z + 0.9, 21.98, 22.3],
];
/** Every chest: the maze, the cave, the castle, the wreck, the island; and how many marks are in it. */
export const CHESTS: readonly V2[] = [MAZE_HEART, CAVE.chest, ...LAND_CHESTS], CHEST_MARKS = [2, 4, 2, 2, 3] as const;
export { FRIENDS, POKES, type Poke } from "./lands";
