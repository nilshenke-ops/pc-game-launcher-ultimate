// The four halls of the ship. Each one is a big room of its own, 40 × 30 m and up to 11 m high, with a gallery, stairs and
// short cuts. The server picks a seed per round; client and server build the same hall from it. x runs across, the lift
// stands in the middle of the front wall (+z) and everybody who steps out looks along the hall towards -z.
import { QUIET, type ChoreId, type GameId } from "./balance";
import { CABIN, FINALE_Y, PIT, GALLERY, GROTTO, HALL_X, HALL_Z, drawTables, hallY, mulberry32, shuffled, solids, type Box, type Block, type BlockLook, type ChoreSpot, type Decor, type Push, type Level, type Platform, type Ramp, type Secret, type TableSpot, type Zone } from "./level";

type At = [x: number, z: number];
type Thing = [model: string, x: number, z: number, rot?: number, y?: number];
interface Plan {
  id: string;
  /** floors above the ground: x0, x1, z0, z1, height */
  floors: [number, number, number, number, number][];
  ramps: Ramp[];
  /** rails and low walls: x0, x1, z0, z1, foot, height */
  walls: [number, number, number, number, number, number][];
  floor: At[]; upper: At[];
  chores: [ChoreId, number, number, number?][];
  things: Thing[];
  /** groups that fill the places without a table, drawn anew every round */
  nooks: Thing[][];
  bounce: [number, number, number, number, number][]; // x, z, half width, foot, throw
  climb: [number, number, number, number, number][]; // x, z, radius, foot, top
  zones: [string, number, number, number, number][]; // id, x, z, height, radius
  secret: 1 | -1;
  /** a plaza sunk into the floor: half width, front and back edge */
  pit?: { x: number; z0: number; z1: number };
  /** where work turns up during an event */
  spots: At[];
  /** quarter-round corners: [which side in x, in z] */
  round?: [1 | -1, 1 | -1][];
  /** three floor plans, one is drawn by lot */
  variants: Variant[];
}
interface Variant {
  things?: Thing[];
  /** x0, x1, z0, z1, foot, height, look */
  blocks?: [number, number, number, number, number, number, BlockLook][];
  /** conveyor belts: x0, x1, z0, z1, vx */
  belts?: [number, number, number, number, number][];
  /** revolving discs: x, z, radius, height, turn per second */
  discs?: [number, number, number, number, number][];
  /** steam nozzles: x, z, throw to x, to z */
  jets?: [number, number, number, number][];
}
/** A partition along x with a door in it, mirrored to both sides of the middle aisle. */
const screens = (z: number, look: BlockLook, h: number, ...runs: [number, number][]): NonNullable<Variant["blocks"]> => runs.flatMap(([a, b]) => [[a, b, z - 0.1, z + 0.1, 0, h, look], [-b, -a, z - 0.1, z + 0.1, 0, h, look]]);
/** Box seats on the two side galleries: a velvet wall between one table and the next. */
const boxes = (...zs: number[]): NonNullable<Variant["blocks"]> => zs.flatMap((z) => [[17.6, HALL_X, z - 0.08, z + 0.08, G, 1.3, "velvet"], [-HALL_X, -17.6, z - 0.08, z + 0.08, G, 1.3, "velvet"]]);
const G = GALLERY, SIDE = 14.4, BACK = -10.4, STAIR = 12.6, RAIL = 1;
const up = (from: number, to: number, z0 = STAIR, z1 = HALL_Z): Ramp => ({ x0: Math.min(from, to), x1: Math.max(from, to), z0, z1, y0: from < to ? 0 : G, y1: from < to ? G : 0 });
const along = (x0: number, x1: number, foot: number, top: number, extra: Partial<Ramp> = {}): Ramp => ({ x0, x1, z0: Math.min(foot, top), z1: Math.max(foot, top), y0: foot < top ? 0 : G, y1: foot < top ? G : 0, axis: "z", ...extra });
/** Three steps of a side wall: closes the room under a flight and keeps people on its lower half. */
const flight = (r: Ramp): Plan["walls"] => [0, 1, 2].map((i) => {
  const z = r.axis === "z", a = z ? r.z0 : r.x0, l = ((z ? r.z1 : r.x1) - a) / 3, rises = r.y1 > r.y0, k = rises ? i : 2 - i, h = 0.75 + k * 1.15;
  const from = a + i * l + (k === 0 ? (rises ? 1.1 : 0) : 0), to = a + (i + 1) * l - (k === 0 && !rises ? 1.1 : 0);
  return z ? [r.x0 - 0.06, r.x0 + 0.06, from, to, 0, h] : [from, to, r.z0 - 0.06, r.z0 + 0.06, 0, h];
});
/** A rail along x or z with gaps [from, to]. */
const rail = (axis: "x" | "z", at: number, from: number, to: number, y: number, ...gaps: [number, number][]): Plan["walls"] => {
  const out: Plan["walls"] = []; let c = from;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0]).concat([[to, to]])) { if (a - c > 0.2) out.push(axis === "x" ? [c, a, at - 0.05, at + 0.05, y, RAIL] : [at - 0.05, at + 0.05, c, a, y, RAIL]); c = b; }
  return out;
};
/** The machine hall begins in a narrow way between two walls of pipes, which then opens into the hall. */
const GANG: NonNullable<Variant["blocks"]> = [[2.45, 2.9, 4.6, 11.4, 0, 2.7, "pipes"], [-2.9, -2.45, 4.6, 11.4, 0, 2.7, "pipes"]];
const FLOOR: At[] = [-6.2, -0.8, 4.6].flatMap((z) => [-10.6, -5.6, 5.6, 10.6].map((x): At => [x, z]));
const UNDER: At[] = [[-17.1, -5.6], [-17.1, 0.4], [17.1, -5.6], [17.1, 0.4]];
const UP_SIDE: At[] = [[-17.1, -7.4], [-17.1, -1.2], [-17.1, 5], [17.1, -7.4], [17.1, -1.2], [17.1, 5]];
const UP_BACK: At[] = [[-9.4, -13.4], [9.4, -13.4]];
const seats = (model: string): Thing[] => [[model, -1.2, 0.2, 0.7], [model, 1.2, 0.2, -0.7]];

const PLANS: Plan[] = [
  (() => { // Promenade: glass dome, palms, a gallery round three sides
    const right = up(5.8, SIDE), left = up(-5.8, -SIDE), slide = along(-14.3, -13.1, 4.4, -4, { slide: true });
    return {
      id: "promenade",
      floors: [[-HALL_X, -SIDE, -HALL_Z, HALL_Z, G], [SIDE, HALL_X, -HALL_Z, HALL_Z, G], [-SIDE, SIDE, -HALL_Z, BACK, G], [-SIDE, -13.1, -5.6, -4, G]],
      ramps: [right, left, slide],
      walls: [...flight(right), ...flight(left), ...rail("z", -SIDE, BACK, STAIR, G, [-5.6, -3.9]), ...rail("z", SIDE, BACK, STAIR, G, [6.6, 9]), ...rail("x", BACK, -SIDE, SIDE, G), [-13.16, -13.04, -4, 0.6, 0, 1.6]],
      floor: [...FLOOR, ...UNDER], upper: [...UP_SIDE, ...UP_BACK],
      chores: [["porthole", -9.2, -14.6], ["glasses", 4.4, -11.4], ["bottles", -13, 9.2], ["freight", 16, 8.6], ["crabfeed", -16.4, 8.8]],
      things: [
        ["bar_counter", 0, -12.6], ["stool", -1.6, -11.3], ["stool", 0, -11.3], ["stool", 1.6, -11.3], ["x_shelf", 0, -14.6],
        ["x_wc", 11.4, -13.4], ["x_exit", 6.6, -14.75], ["x_vent", 19.2, 9.6],
        ["palm", -2.9, 2], ["palm", 2.9, 2], ["palm", -3.4, -8.4], ["palm", 3.4, -8.4], ["palm", -13.3, 11], ["palm", 13.3, 11], ["x_statue", 0, -7.6], ["x_popcorn", 7.8, 9.6, -0.5],
        ["x_cork", -7.6, 9.8, 0.6], ["x_cork", -9.2, 9.4, -0.4], ["side_table", -8.4, 8.9], ["parasol", -8.4, 10.6], ["telescope", 0, -11.6, 0, G], ["globe", 13.2, -11.6, 0, G], ["ship_wheel", 0, -14.4, 0, G],
        ["deck_chair", -4.2, -13.4, 0.4, G], ["deck_chair", 4.2, -13.4, -0.4, G], ["palm", -13.4, -13.8, 0, G],
      ],
      nooks: [[...seats("deck_chair"), ["parasol", 0, -0.4]], [...seats("x_cork"), ["side_table", 0, 0.5]], [["palm", 0, 0], ["bench", 0, 1.3]], [["gramophone", 0, 0], ["sofa", 0, -1]]],
      bounce: [[13.4, 7.8, 1, 0, 12.2]], climb: [[-3.4, 8.6, 0.75, 0, 3.05], [3.4, 8.6, 0.75, 0, 3.05], [-3.4, -8.4, 0.75, 0, 3.05], [3.4, -8.4, 0.75, 0, 3.05], [0, -7.6, 0.95, 0, 2.3]],
      pit: { x: 3.4, z0: -5.6, z1: 3 },
      zones: [["bar", 0, -10.6, 0, 3.4], ["gallery", 0, -12.6, G, 4], ["statue", 0, -6, 0, 3.2]], secret: -1, spots: [[-5.2, -14.6], [-12.4, -14.6]],
      // an open long hall under the dome; where the fountain plays changes
      variants: [
        { things: [["x_fountain", 0, -2.4]] },
        { things: [["x_fountain", 0, -0.2], ["bench", 0, -3.6, Math.PI], ["palm", -2.2, -4], ["palm", 2.2, -4]] },
        { things: [["x_fountain", 0, -3.1], ["parasol", -1.8, 0.2], ["parasol", 1.8, 0.2], ["side_table", -1.8, 1.4], ["side_table", 1.8, 1.4]] },
      ],
    };
  })(),
  (() => { // Machine hall: catwalks across, pistons through two floors
    const right = up(5.8, SIDE), belt = along(-14.3, -13.1, 5, -3.4);
    return {
      id: "machine",
      floors: [[-HALL_X, -SIDE, -HALL_Z, HALL_Z, G], [SIDE, HALL_X, -HALL_Z, HALL_Z, G], [-SIDE, SIDE, -9.9, -7.7, G], [-SIDE, -13.1, -5, -3.4, G], [15, 19, -12.4, -10.1, G + 3]],
      ramps: [right, belt],
      walls: [...flight(right), ...rail("z", -SIDE, -HALL_Z, HALL_Z, G, [-9.9, -7.7], [-5, -3.3]), ...rail("z", SIDE, -HALL_Z, STAIR, G, [-9.9, -7.7], [6.6, 9]), ...rail("x", -9.9, -SIDE, SIDE, G), ...rail("x", -7.7, -SIDE, SIDE, G, [-1.4, 1.4]), [-13.16, -13.04, -3.4, 1.6, 0, 1.6],
        [-9.6, 9.6, -HALL_Z, -11.6, 0, 8.6], [18, 18.8, -10.4, -10.12, G, 3.3]],
      floor: [...FLOOR.filter(([, z]) => z > -6), [-10.6, -5.4], [-5.6, -5.4], [5.6, -5.4], [10.6, -5.4], ...UNDER], upper: UP_SIDE,
      chores: [["leak", -12.2, -14.6], ["pipes", 13.8, -13.4], ["coal", 4.6, -10.8], ["bottles", 16, 8.6], ["freight", -16.2, 9]],
      things: [
        ["x_pistons", 0, -13.2], ["bar_counter", -17, -13.2], ["stool", -18, -12], ["stool", -16.2, -12], ["x_wc", 11.2, -13.2], ["x_exit", -19.75, 6.6, Math.PI / 2], ["x_vent", 19.2, 9.6],
        ["coal_pile", 6.6, -10.7], ["gear_stack", -8.6, 9.4, 0.4], ["gear_stack", 8.6, 9.4, -0.4], ["boiler_tank", -13.2, 11.4], ["boiler_tank", 13.2, 10.8], ["steam_vent", -3.4, -9], ["barrel", 9.2, 10.4], ["barrel", 10, 9.7], ["crate", -9, 10.6], ["crate", -8, 10.2, 0.4], ["x_popcorn", -6, 10.6, 0.5],
        ["toolbox", 8, 11], ["pipe_rack", -16.8, -14.6, 0, G], ["pipe_rack", 16.8, -14.6, 0, G], ["gauge_panel", 17, 12, Math.PI, G], ["valve_wheel", -19.4, 9.8, Math.PI / 2, G], ["valve_wheel", 19.4, 9.8, -Math.PI / 2, G],
      ],
      nooks: [[["gear_stack", 0, 0], ["barrel", 1.5, 0.6]], [["pump", 0, 0], ["bucket", 1.3, 0.7]], [["crate", -0.8, 0], ["crate", 0.2, -0.3, 0.5], ["barrel", 1.3, 0.2]], [["steam_vent", -0.8, 0], ["toolbox", 0.8, 0.3]]],
      bounce: [[13.4, 7.8, 1, 0, 12.2], [0, -5.4, 1.1, 0, 12.6]], climb: [[-3.8, 8.8, 0.9, 0, 1.7], [4, 8.8, 0.9, 0, 1.7], [-13.2, 11.4, 1.15, 0, 2.6], [0, -7.3, 0.4, 0, G], [18.4, -10.05, 0.45, G, G + 3]], // the last two are ladders: to the catwalk and on to the crane stand
      zones: [["bar", -17, -10.8, 0, 3.2], ["bridge", 0, -8.8, G, 4], ["gallery", 17, -13, G, 3.5]], secret: 1, spots: [[-10.6, -14.6], [-14, -14.6]],
      // narrow ways between the machines, belts that carry you off and nozzles that blow you away
      variants: [
        { belts: [[-12, -3, 1.9, 3.1, 2.2], [3, 12, 1.9, 3.1, -2.2]], jets: [[-2, 2.4, -7, 0], [2, 2.4, 7, 0]], blocks: [...GANG, ...screens(-2.3, "iron", 1.3, [4.2, 6.6], [9, 12.4])] },
        { belts: [[-12, 12, 1.9, 3.2, 2.4]], jets: [[0, -3, 0, -6], [-14.2, -2.2, 7, 0], [14.2, -2.2, -7, 0]], blocks: [...GANG, ...screens(-2.3, "iron", 1.3, [3, 6], [8.2, 11])] },
        { belts: [[-1, 1, -3.9, 2.6, 0]], jets: [[-7.8, -2.25, 0, 7], [7.8, -2.25, 0, 7]], blocks: [...GANG, ...screens(-2.3, "iron", 1.3, [2.2, 6]), ...screens(2.4, "iron", 1.3, [7, 12.4])] },
      ],
    };
  })(),
  (() => { // Ballroom: a flight of stairs in the middle, a stage, a chandelier low enough to swing on
    const left = up(-5.8, -SIDE), grand = { ...along(-2.6, 2.6, -4.4, BACK) };
    return {
      id: "ballroom",
      floors: [[-HALL_X, -SIDE, -HALL_Z, HALL_Z, G], [SIDE, HALL_X, -HALL_Z, HALL_Z, G], [-4.2, SIDE, -HALL_Z, BACK, G], [-13.6, -5, -HALL_Z, -10.6, 0.8]],
      ramps: [left, grand],
      walls: [...flight(left), ...flight(grand).flatMap((w): Plan["walls"] => [w, [2.54, 2.66, w[2], w[3], w[4], w[5]]]), ...rail("z", -SIDE, -HALL_Z, STAIR, G, [6.6, 9]), ...rail("z", SIDE, BACK, HALL_Z, G, [1, 3]), ...rail("x", BACK, -4.2, SIDE, G, [-2.6, 2.6]), ...rail("z", -4.2, -HALL_Z, BACK, G)],
      floor: [...FLOOR, ...UNDER], upper: [...UP_SIDE, [9.6, -13.4]],
      chores: [["glasses", 14.8, -11.2], ["bottles", 16, 8.8], ["porthole", 8.2, -14.6], ["freight", -16.2, 9]],
      things: [
        ["piano", -11.4, -13, 2.6, 0.8], ["double_bass", -8.4, -13.6, 0, 0.8], ["music_stand", -7, -12.8, 0, 0.8], ["curtain", -13, -14.6, 0, 0.8], ["curtain", -5.6, -14.6, 0, 0.8], ["bar_counter", 12.4, -13], ["stool", 11.4, -11.8], ["stool", 13, -11.8],
        ["x_wc", 5.6, -13.2], ["x_exit", -19.75, 6.6, Math.PI / 2], ["x_vent", 19.2, 9.6], ["champagne_tower", 3.8, 9], ["x_statue", -9.4, 9], ["column", -14, -10.4], ["column", 14, -10.4], ["clock", 0, -14.4, 0, G], ["mirror", 3, -14.6, 0, G], ["mirror", -3, -14.6, 0, G],
        ["sofa", 9, 11.4, Math.PI], ["armchair", 7, 10.4, 1.2], ["x_popcorn", 12.6, 9.6, -0.5], ["buffet", -9.4, 10.6, Math.PI], ["armchair", -18.6, 8.4, 1.6, G], ["armchair", 18.6, 8.4, -1.6, G], ["fish_tank", 13, 13.6, Math.PI], 
      ],
      nooks: [[...seats("armchair"), ["vase", 0, -0.4]], [["sofa", 0, -0.6], ["side_table", 0, 0.7]], [["velvet_rope", 0, 0.9], ["x_statue", 0, -0.4]], [["fish_tank", 0, 0], ["bench", 0, 1.3]]],
      bounce: [[-13.4, 7.8, 1, 0, 12.2], [0, 7.6, 1.15, 0, 12.6]], climb: [[-3.9, 9, 0.95, 0, 2.3]],
      zones: [["stage", -9, -9.4, 0, 3.6], ["gallery", 0, -12.4, G, 3.6], ["bar", 12.4, -11, 0, 3]], secret: -1, spots: [[10.4, -14.6], [2.2, -14.6]],
      // round, with a revolving dance floor and box seats; secret corner stays square
      round: [[1, 1], [-1, 1], [1, -1]],
      variants: [
        { discs: [[0, 1.2, 2.8, 0, 0.5]], blocks: boxes(-4.3, 2.2) },
        { discs: [[0, -1.4, 2.5, 0, -0.7], [0, 4, 2.3, 0, 0.7]], blocks: boxes(-4.3) },
        { discs: [[0, 0, 2.9, 0, 0.9]], things: [["velvet_rope", -3.4, -3, Math.PI / 2], ["velvet_rope", 3.4, -3, Math.PI / 2]], blocks: boxes(2.2, 8.4) },
      ],
    };
  })(),
  (() => { // Deep sea vault: a wall of glass, a mountain of gold to climb
    const right = up(5.8, SIDE), slide = along(13.1, 14.3, 5.2, -3.4, { slide: true });
    return {
      id: "vault",
      floors: [[SIDE, HALL_X, -HALL_Z, HALL_Z, G], [-HALL_X, -SIDE, -HALL_Z, 1.6, G], [-SIDE, SIDE, -0.9, 1.3, G], [-HALL_X, -14.2, 1.6, 3.4, 3.36], [-HALL_X, -14, 3.4, 5.2, 2.52], [-HALL_X, -13.8, 5.2, 7, 1.68], [-HALL_X, -13.6, 7, 8.8, 0.84],
        [-HALL_X, -14.2, 1.6, 2.5, 3.78], [-HALL_X, -14, 3.4, 4.3, 2.94], [-HALL_X, -13.8, 5.2, 6.1, 2.1], [-HALL_X, -13.6, 7, 7.9, 1.26], [-HALL_X, -13.4, 8.8, 9.7, 0.42], [13.1, SIDE, -5, -3.4, G]],
      ramps: [right, slide],
      walls: [...flight(right), ...rail("z", SIDE, -HALL_Z, STAIR, G, [-0.9, 1.3], [-5, -3.3], [8, 10.4]), ...rail("z", -SIDE, -HALL_Z, 1.6, G, [-0.9, 1.3]), ...rail("x", -0.9, -SIDE, SIDE, G), ...rail("x", 1.3, -SIDE, SIDE, G, [-1.4, 1.4]), [13.04, 13.16, -3.4, 1.6, 0, 1.6],
        ...([[1.6, 3.2], [3.4, 2.3], [5.2, 1.5]] as At[]).map(([z, h]): Plan["walls"][0] => [-HALL_X, -14.4, z - 0.02, z + 0.02, 0, h])],
      floor: [...FLOOR.filter(([, z]) => z > -6), [-10.6, -5.4], [-5.6, -5.4], [5.6, -5.4], [10.6, -5.4], [17.1, -5.6], [17.1, 0.4], [-17.1, -5.6]], upper: [[-17.1, -7.4], [-17.1, -1.2], [17.1, -7.4], [17.1, -1.2], [17.1, 5]],
      chores: [["leak", -12.6, -14.6], ["pipes", 11, -13.4], ["freight", 16, 8.6], ["bottles", -5.2, 13.6], ["crabfeed", 5.4, -12.6]],
      things: [
        ["bar_counter", -17, -13.2], ["stool", -18, -12], ["stool", -16.2, -12], ["x_wc", -11.8, 13.4, Math.PI], ["x_exit", 19.75, 5.4, -Math.PI / 2], ["x_vent", 19.2, 9.6], ["vault_door", -8.6, 14.4, Math.PI],
        ["gold_bars", -3.8, 8.8, 0.3], ["gold_bars", 3.9, 8.8, -0.3], ["treasure_pile", -13, 10.6], ["treasure_pile", 9.6, 10.6], ["giant_shell", 0, -13.2], ["coral_lamp", -3.6, -9.9], ["coral_lamp", 3.6, -9.9], ["coral_reef", -8.4, -13.6], ["coral_reef", 8.4, -13.6, 0.4], ["x_popcorn", -6.4, 10.4, 0.5],
        ["treasure_pile", -18.4, -12, 0, G], ["sea_chest", 17, 12.4, Math.PI, G], ["gold_bars", 18.6, -13.4, 0.5, G], ["x_statue", -8, 8.4], ["x_statue", 8, 8.4],
      ],
      nooks: [[["treasure_pile", 0, 0], ["gold_bars", 1.6, 0.4]], [["coral_reef", 0, 0], ["coral_lamp", 1.5, 0.5]], [["giant_shell", 0, 0]], [["sea_chest", 0, 0], ["gold_bars", -1.5, 0.3]]],
      bounce: [[13.4, 9.2, 1, 0, 12.2], [0, 3.6, 1.1, 0, 12.6]], climb: [[-8, 8.4, 0.95, 0, 2.3], [8, 8.4, 0.95, 0, 2.3]],
      zones: [["bar", -17, -10.8, 0, 3.2], ["bridge", 0, 0.2, G, 4], ["window", 0, -11.6, 0, 3.6]], secret: 1, spots: [[-14.2, -14.6], [13.4, -14.6]],
      // chambers and corridors of glass around the big dome
      variants: [
        { things: [["x_dome", 0, -2.2]], blocks: [...screens(-2.3, "glass", 2.4, [3.4, 6.4], [8.4, 13]), ...screens(2.4, "glass", 2.4, [5.6, 10.6])] },
        { things: [["x_dome", 0, 0]], blocks: [...screens(-2.3, "glass", 2.4, [4.4, 9]), ...screens(2.4, "glass", 2.4, [3, 6], [8.2, 12.4])] },
        { things: [["x_dome", 0, -3.6]], blocks: [...screens(2.4, "glass", 2.4, [2.6, 7.4], [9.6, 12.4])] },
      ],
    };
  })(),
];
export const HALL_IDS = PLANS.map((p) => p.id);
/** How many tables stand in each hall when so many halls are open, and how many of them on the gallery. */
export const HALL_TABLES: [all: number, upper: number][] = [[11, 4], [11, 4], [10, 4], [10, 4]];

const FINALE_DECOR: Thing[] = [["treasure_pile", -7, -3], ["treasure_pile", 7.2, -6.4], ["globe", -7.4, 2], ["telescope", 7.4, -2, 1.6]];

export function buildLevel(seed: number, section = 0): Level {
  const rnd = mulberry32(seed), halls = section + 1;
  const platforms: Platform[] = [], ramps: Ramp[] = [], walls: Box[] = [], doors: Box[] = [], bounce: Level["bounce"] = [], climb: Box[] = [], rails: Box[] = [];
  const tables: TableSpot[] = [], chores: ChoreSpot[] = [], decor: Decor[] = [], modules: Level["modules"] = [], zones: Zone[] = [], spots: Level["spots"] = [];
  const copies = new Map<GameId, number>(), own = mulberry32(seed ^ 0x5ec2e7), hide = Math.floor(own() * halls);
  let secret: Secret | undefined;
  const pits: NonNullable<Level["pits"]> = [], blocks: Block[] = [], push: Push[] = [], curves: NonNullable<Level["curves"]> = [];

  for (let deck = 0; deck < halls; deck++) {
    const p = PLANS[deck], y = hallY(deck), m = rnd() < 0.5 ? -1 : 1; // half of the time the whole hall is mirrored
    const wall = (x0: number, x1: number, z0: number, z1: number, y0: number, h: number): Box => { const b = { x0: Math.min(x0 * m, x1 * m), x1: Math.max(x0 * m, x1 * m), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0: y + y0, y1: y + y0 + h }; walls.push(b); return b; };
    const v = p.variants[Math.floor(mulberry32((seed ^ 0x7a11e7) + deck * 7919)() * p.variants.length)];
    for (const [x0, x1, z0, z1, a, hh, look] of v.blocks ?? []) blocks.push({ ...wall(x0, x1, z0, z1, a, hh), look });
    for (const [x0, x1, z0, z1, vx] of v.belts ?? []) push.push({ x0: Math.min(x0 * m, x1 * m), x1: Math.max(x0 * m, x1 * m), z0, z1, y, vx: vx * m, vz: vx ? 0 : 2 });
    for (const [x, z, r, a, spin] of v.discs ?? []) push.push({ x0: x * m - r, x1: x * m + r, z0: z - r, z1: z + r, y: y + a, vx: 0, vz: 0, spin });
    for (const [x, z, tx, tz] of v.jets ?? []) bounce.push({ x0: x * m - 0.55, x1: x * m + 0.55, z0: z - 0.55, z1: z + 0.55, y0: y - 0.1, y1: y + 0.5, v: 7, push: [tx * m, tz] });
    for (const [sx, sz] of p.round ?? []) { // a quarter circle, built of steps behind a curved wall
      const R = 6, cx = HALL_X - R, cz = HALL_Z - R;
      for (let i = 0; i < R * 2; i++) { const a = i / 2, edge = cx + Math.sqrt(R * R - (a + 0.25) ** 2); blocks.push({ ...wall(sx * edge, sx * HALL_X, sz * (cz + a), sz * (cz + a + 0.5), 0, 11), look: "round" }); }
      curves.push({ x: sx * m * cx, y, z: sz * cz, r: R, sx: (sx * m) as 1 | -1, sz });
    }
    modules.push({ id: p.id, floor: p.id, deck, x: 0, y, mirror: m < 0 });
    const pit = p.pit;
    if (!pit) platforms.push({ x0: -HALL_X, x1: HALL_X, z0: -HALL_Z, z1: HALL_Z, y });
    else { // the floor round the plaza, a first step all round and the middle one step lower
      const ring = (x: number, z0: number, z1: number, i: number, at: number) => platforms.push({ x0: -x, x1: -x + i, z0, z1, y: at }, { x0: x - i, x1: x, z0, z1, y: at }, { x0: -x + i, x1: x - i, z0, z1: z0 + i, y: at }, { x0: -x + i, x1: x - i, z0: z1 - i, z1, y: at });
      platforms.push({ x0: -HALL_X, x1: -pit.x, z0: -HALL_Z, z1: HALL_Z, y }, { x0: pit.x, x1: HALL_X, z0: -HALL_Z, z1: HALL_Z, y }, { x0: -pit.x, x1: pit.x, z0: -HALL_Z, z1: pit.z0, y }, { x0: -pit.x, x1: pit.x, z0: pit.z1, z1: HALL_Z, y });
      ring(pit.x, pit.z0, pit.z1, PIT.inset, y - PIT.drop);
      platforms.push({ x0: -pit.x + PIT.inset, x1: pit.x - PIT.inset, z0: pit.z0 + PIT.inset, z1: pit.z1 - PIT.inset, y: y - PIT.drop * 2 });
      pits.push({ ...pit, y });
    }
    /** how far something that stands at this place has sunk */
    const sunk = (x: number, z: number) => (!pit || Math.abs(x) >= pit.x || z <= pit.z0 || z >= pit.z1 ? 0 : Math.abs(x) < pit.x - PIT.inset && z > pit.z0 + PIT.inset && z < pit.z1 - PIT.inset ? PIT.drop * 2 : PIT.drop);
    for (const [x0, x1, z0, z1, h] of p.floors) platforms.push({ x0: Math.min(x0 * m, x1 * m), x1: Math.max(x0 * m, x1 * m), z0, z1, y: y + h });
    for (const r of p.ramps) {
      const flip = m < 0 && r.axis !== "z";
      ramps.push({ ...r, x0: Math.min(r.x0 * m, r.x1 * m), x1: Math.max(r.x0 * m, r.x1 * m), y0: y + (flip ? r.y1 : r.y0), y1: y + (flip ? r.y0 : r.y1), deck });
    }
    for (const [x0, x1, z0, z1, a, h] of p.walls) { const b = wall(x0, x1, z0, z1, a, h); if (a >= 1 && h === RAIL) rails.push(b); }
    wall(-HALL_X - 0.5, -HALL_X, -HALL_Z, HALL_Z, 0, 11); wall(HALL_X, HALL_X + 0.5, -HALL_Z, HALL_Z, 0, 11);
    wall(-HALL_X, HALL_X, -HALL_Z - 0.5, -HALL_Z, 0, 11); wall(-HALL_X, HALL_X, HALL_Z, HALL_Z + 0.5, 0, 11);
    // the lift: two side walls and its door
    for (const s of [-1, 1]) wall(s < 0 ? -CABIN.half - 0.16 : CABIN.half, s < 0 ? -CABIN.half : CABIN.half + 0.16, CABIN.z0, CABIN.z1, 0, CABIN.height);
    doors.push({ x0: -CABIN.half, x1: CABIN.half, z0: CABIN.z0, z1: CABIN.z0 + 0.15, y0: y, y1: y + CABIN.height });
    platforms.push({ x0: -CABIN.half - 0.16, x1: CABIN.half + 0.16, z0: CABIN.z0, z1: CABIN.z1, y: y + CABIN.height });
    for (const [x, z, r, a, v] of p.bounce) bounce.push({ x0: x * m - r, x1: x * m + r, z0: z - r, z1: z + r, y0: y + a - 0.1, y1: y + a + 0.5, v });
    for (const [x, z, r, a, top] of p.climb) { climb.push({ x0: x * m - r, x1: x * m + r, z0: z - r, z1: z + r, y0: y + a, y1: y + top }); platforms.push({ x0: x * m - r * 0.8, x1: x * m + r * 0.8, z0: z - r * 0.8, z1: z + r * 0.8, y: y + top }); }
    for (const [id, x, z, h, r] of p.zones) zones.push({ id, deck, x: x * m, y: y + h, z, r });

    const add = ([model, x, z, rot, h]: Thing, ox = 0, oz = 0, k = m) => decor.push({ model, x: x * k + ox, y: y + (h ?? 0) - (h ? 0 : sunk(x * k + ox, z + oz)), z: z + oz, rot: (rot ?? 0) * k });
    p.things.forEach((t) => add(t)); v.things?.forEach((t) => add(t));

    // tables: some always stand on the gallery, so that enough of them stay dry
    const [count, high] = HALL_TABLES[halls - 1], games = shuffled(drawTables(rnd, deck, count, deck === halls - 1), rnd), big = games.indexOf("allin");
    const low = shuffled(p.floor, rnd), top = shuffled(p.upper, rnd);
    if (big > 0) { games.splice(big, 1); games.unshift("allin"); }
    { // up on the gallery one or two quiet games and at least one of the others: only these tables stay dry until the end
      const first = games[0] === "allin" ? 1 : 0, rest = games.splice(first), calm = rnd() < 0.5 ? 1 : 2, kinds = [...new Set(rest)], still = kinds.filter((g) => QUIET.includes(g)).slice(0, calm);
      const up = [...still, ...kinds.filter((g) => !QUIET.includes(g))].slice(0, high - first); for (const g of up) rest.splice(rest.indexOf(g), 1);
      // two of a kind on the floor stand next to each other: the second one gets the free place closest to the first
      const many = (g: GameId) => rest.filter((o) => o === g).length, pairs = [...rest].sort((a, b) => many(b) - many(a) || rest.indexOf(a) - rest.indexOf(b)), free = low.splice(0), step = (a: At, b: At) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 2);
      pairs.forEach((g, k) => { const next = k && pairs[k - 1] === g ? free.reduce((best, q, n) => (step(q, low[k - 1]) < step(free[best], low[k - 1]) ? n : best), 0) : 0; low.push(...free.splice(next, 1)); });
      low.push(...free); games.push(...up, ...pairs);
    }
    games.forEach((game, i) => {
      const n = (copies.get(game) ?? 0) + 1, upper = i < high, [x, z] = upper ? top[i] : low[i - high];
      copies.set(game, n); tables.push({ id: `${game}${n}`, game, ...(i === high && game !== "allin" ? { vip: true } : {}), x: x * m, y: y + (upper ? G : 0), z, rot: 0, deck });
    });
    // … and what is left over gets a place to sit or something to look at
    const nooks = shuffled(p.nooks, rnd);
    low.slice(count - high).forEach(([x, z], i) => { if (i < 6) nooks[i % nooks.length].forEach((t) => add(t, x * m, z, 1)); });
    top.slice(high).forEach(([x, z], i) => { if (i < 2) nooks[(i + 1) % nooks.length].forEach((t) => add([t[0], t[1], t[2], t[3], G], x * m, z, 1)); });

    for (const [x, z] of p.spots) spots.push({ deck, x: x * m, y, z });
    p.chores.forEach(([kind, x, z, rot], i) => chores.push({ id: `d${deck}m${i}_${kind}`, kind, x: x * m, y, z, deck, rot: (rot ?? 0) * m }));
    if (deck === hide) secret = hiddenRoom(deck, (p.secret * m) as 1 | -1, walls, decor);
    if (deck === halls - 1) { // delivery hatch, closing bell and Barnabas stand where the crew starts
      decor.push({ model: "lift_hatch", x: 3.5, y, z: 14.4, rot: Math.PI }, { model: "barnabas", x: 4.9, y, z: 14.2, rot: Math.PI }, { model: "closing_bell", x: -3.2, y, z: 14.2, rot: 0 });
    }
  }
  platforms.push({ x0: -9, x1: 9, z0: -9, z1: 9, y: FINALE_Y });
  const fin = (x0: number, x1: number, z0: number, z1: number) => walls.push({ x0, x1, z0, z1, y0: FINALE_Y, y1: FINALE_Y + 3 });
  fin(-9.5, -9, -9, 9); fin(9, 9.5, -9, 9); fin(-9, 9, -9.5, -9); fin(-9, 9, 9, 9.5);
  { const d = GROTTO.desk, f = GROTTO.safe, b = GROTTO.scales;
    fin(d.x - 1.7, d.x + 1.7, d.z - 0.6, d.z + 0.7); fin(f.x - 1, f.x + 1, f.z - 1, f.z + 0.8); fin(b.x - 0.45, b.x + 0.45, b.z - 0.45, b.z + 0.45);
    for (const s of [-2.6, 2.6]) walls.push({ x0: b.x + s - 1.1, x1: b.x + s + 1.1, z0: b.z - 0.9, z1: b.z + 0.9, y0: FINALE_Y, y1: FINALE_Y + 1.3 }); }
  for (const [model, x, z, rot] of FINALE_DECOR) decor.push({ model, x, y: FINALE_Y, z, rot: rot ?? 0 });

  const y = hallY(section);
  walls.push(...doors);
  solids({ decor, tables, walls, platforms });
  return {
    platforms, ramps, walls, rails, tables, chores, decor, modules, zones, bounce, climb, spots, doors, secret, section, halls, blocks, push, curves, pits,
    lift: { x: 3.5, y, z: 13.4 }, bell: { x: -3.2, y, z: 14.2 },
    spawn: { x: 0, y, z: 10.6 }, finaleSpawn: { x: 0, y: FINALE_Y, z: GROTTO.spawnZ }, lever: { x: GROTTO.lever.x, y: FINALE_Y, z: GROTTO.lever.z },
  };
}

// What stands in the hidden room, by hall: [model, distance from its middle, z, turn]
const HIDEOUT: Thing[][] = [
  [["hammock", 0.4, -14.3], ["barrel", 1.6, -13.4]], [["toolbox", 0.6, -14.4, -0.5], ["barrel", 1.6, -13.6]],
  [["vase", 1.6, -13.4], ["armchair", 0.2, -14.2, 0.4]], [["coral_lamp", 1.6, -13.4], ["giant_shell", 0, -14.2]],
];
/** A walled-off corner under the gallery. Its loose panel opens for good once somebody pushes it, so nobody is ever locked in. */
function hiddenRoom(deck: number, side: 1 | -1, walls: Box[], decor: Decor[]): Secret {
  const y = hallY(deck), z = -11.2, box = (a: number, b: number, z0: number, z1: number): Box => ({ x0: Math.min(a * side, b * side), x1: Math.max(a * side, b * side), z0, z1, y0: y, y1: y + GALLERY });
  const panel = box(16.4, 18, z - 0.1, z + 0.1);
  const own = [box(15.1, 16.4, z - 0.1, z + 0.1), box(18, HALL_X, z - 0.1, z + 0.1), box(15, 15.2, -HALL_Z, z + 0.1), panel]; walls.push(...own);
  for (const [model, dx, dz, rot] of HIDEOUT[deck]) decor.push({ model, x: (17.4 + dx) * side, y, z: dz, rot: (rot ?? 0) * side });
  return { deck, side, panel, walls: own, clue: { x: 17.2 * side, y, z: z + 0.3 }, chest: { x: 15.8 * side, y, z: -14.3 } };
}
