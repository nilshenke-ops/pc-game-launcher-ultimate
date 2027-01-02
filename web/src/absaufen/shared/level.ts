// What a place looks like for client and server: floors, walls, tables, things. The halls of the ship are drawn in halls.ts,
// the lobby and the floating harbour between the rounds stand here.
import { LAND_BLOCKS, LAND_BOUNCE, LAND_FLOORS, LAND_RAMPS, WORLD } from "./lands";
import { SMALL_SOLID, CLIMBS, FIR_HIGH, MOUNT_FLOORS, MOUNT_HIGH, CAVE_DOOR, WOOD_BOUNCE, WOOD_FLOORS, WOOD_HIGH, WOOD_RAMPS, WOOD_SOLID } from "./explore";
import { TOWN_SOLID } from "./solid-town";
import { PARK_FLOORS, PARK_SOLID } from "./park";
import { CAROUSEL } from "./rides";
import { WRECK } from "./wreck";
import { CARD_AT, DUEL_AT } from "./spice";
import { BED, BEDS, bedStands, CITY_BOUNCE, CITY_DECOR, CITY_HOUSES, ROOM_WALLS, SOLIDS } from "./city";
import { GAME_INFO, QUIET, SECTION_GAMES, TWICE, type ChoreId, type GameClass, type GameId } from "./balance";

export const HALL_STEP = 14;   // one hall every so many metres; only the one you are in is ever drawn
export const HALLS = 4;
export const HALL_X = 20;      // a hall spans x in [-20, 20] and z in [-15, 15]
export const HALL_Z = 15;
export const GALLERY = 4.2;    // height of the gallery above the floor of its hall
export const FINALE_Y = 60;    // the captain's hall sits above the ship
/** Muräne's grotto above the sea (at FINALE_Y): where the bill is paid and the trip ends. */
export const GROTTO = {
  half: 9, spawnZ: 4.6, lever: { x: 0, z: 0.4 }, scales: { x: 0, z: -3.6 }, desk: { x: 0, z: -7 }, safe: { x: -6.6, z: -7 },
  /** the two big buttons of the last decision: stand on one to say what you want */
  plates: [{ x: -3.4, z: 2.6, coin: false }, { x: 3.4, z: 2.6, coin: true }], plate: 1.15,
  /** the splash pool at the end of the slide */
  pool: { x: 6.4, z: 2, r: 1.8 },
};
export const hallY = (hall: number) => hall * HALL_STEP;
/** The hall at this height; 4 is the captain's hall. */
export const hallOf = (y: number) => (y > FINALE_Y - 2 ? HALLS : Math.max(0, Math.min(HALLS - 1, Math.floor((y + 1.6) / HALL_STEP))));

export interface Box { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; /** a door that is open right now */ off?: boolean }
export interface Platform { x0: number; x1: number; z0: number; z1: number; y: number; /** not there right now */ off?: boolean }
/** Goes evenly from y0 to y1 along x (or z). On a slide everybody goes down. */
export interface Ramp { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; axis?: "z"; slide?: boolean; deck?: number }
export interface TableSpot { /** the golden table of its hall */ vip?: boolean; id: string; game: GameId; x: number; y: number; z: number; rot: number; deck: number }
export interface ChoreSpot { id: string; kind: ChoreId; x: number; y: number; z: number; deck: number; rot?: number }
/** A part of a hall that has a name of its own. */
export interface Zone { id: string; deck: number; x: number; y: number; z: number; r: number }
export interface Decor { model: string; x: number; y: number; z: number; rot: number }
export interface Level {
  platforms: Platform[]; ramps: Ramp[]; walls: Box[];
  tables: TableSpot[]; chores: ChoreSpot[]; decor: Decor[];
  modules: { id: string; floor: string; deck: number; x: number; y: number; mirror?: boolean }[];
  zones: Zone[];
  /** free places for work that comes with an event */
  spots?: { deck: number; x: number; y: number; z: number }[];
  /** the beds of the town, in the order of BEDS */ beds?: Box[]; mattresses?: Platform[];
  /** the wreck course in front of the quay: what has given way there, and how fast it moves */ wreck?: { fell: Record<string, number>; bridge: number; tempo: number };
  /** the stone door of the cave in the wood */ cave?: Box;
  /** the rides of the town are running */ rides?: boolean;
  /** how many halls are open */
  halls: number;
  /** the part of the walls that is drawn as a railing */
  rails?: Box[];
  /** sunken plazas: two steps down into the floor of a hall */
  pits?: { x: number; z0: number; z1: number; y: number }[];
  spawn: { x: number; y: number; z: number };
  finaleSpawn: { x: number; y: number; z: number };
  lever: { x: number; y: number; z: number };
  section: number;
  /** delivery hatch and closing bell of the round */
  lift: { x: number; y: number; z: number }; bell: { x: number; y: number; z: number };
  /** trampolines and vents: standing here throws you up again, with this speed; a steam nozzle also throws you sideways */
  bounce?: (Box & { v?: number; push?: [number, number] })[];
  /** moving floors: conveyor belts and revolving stages */
  push?: Push[];
  /** what gives a hall its floor plan: partitions, machines, glass walls (also in `walls`) */
  blocks?: Block[];
  /** quarter-round corners: centre, radius, which way they open */
  curves?: { x: number; y: number; z: number; r: number; sx: 1 | -1; sz: 1 | -1 }[];
  /** trunks and statues: walking into one takes you up */
  climb?: Box[];
  /** the passenger lift: one door per hall */
  doors?: Box[];
  /** the hidden room behind a loose wall */
  secret?: Secret;
}
export type BlockLook = "iron" | "velvet" | "glass" | "round" | "pipes";
export interface Block extends Box { look: BlockLook }
/** `vx`/`vz` for a belt; `spin` (radians per second) around the middle of the box for a disc. */
export interface Push { x0: number; x1: number; z0: number; z1: number; y: number; vx: number; vz: number; spin?: number }
export interface Secret { walls: Box[]; deck: number; side: 1 | -1; panel: Box; /** where you push */ clue: { x: number; y: number; z: number }; chest: { x: number; y: number; z: number } }

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffled<T>(items: T[], rnd: () => number): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** The lift stands in the middle of the front wall, in every hall at the same place. */
/** A sunken plaza: two steps of `drop` each, the second one `inset` further in. */
export const PIT = { drop: 0.4, inset: 0.9 };
export const CABIN = { x: 0, half: 1.12, z0: 12.4, z1: HALL_Z, height: 2.9 };
export const inCabin = (x: number, y: number, z: number, hall: number) => Math.abs(x - CABIN.x) < CABIN.half + 0.05 && z > CABIN.z0 + 0.05 && y > hallY(hall) - 0.5 && y < hallY(hall) + CABIN.height - 0.3;
/** Where the lift is and where it goes. `to` is missing while it waits with open doors. */
export interface LiftState { deck: number; to?: number; closeAt?: number; shiftAt?: number; openAt?: number; /** called meanwhile */ next?: number; /** keeps its doors open at least until then */ restUntil?: number }
/** Opens and closes everything that can be open: the same on the server and in the prediction. */
export function setGates(level: Level, lift: LiftState | undefined, secretOpen: boolean, now: number) {
  level.doors?.forEach((d, i) => { d.off = !!lift && lift.deck === i && (lift.closeAt === undefined || now < lift.closeAt); });
  if (level.secret) level.secret.panel.off = secretOpen;
}

/** The tables of one hall: some of every class and as many different ones as possible. "Alle Mann!" only stands in the newest hall. */
export function drawTables(rnd: () => number, hall: number, count: number, newest: boolean): GameId[] {
  const pool = shuffled(SECTION_GAMES[hall], rnd), kinds: GameId[] = [], want: GameClass[] = ["simple", "simple", "shared", "shared", "risky", "risky"];
  const has = (c: GameClass) => kinds.filter((g) => GAME_INFO[g].is.includes(c)).length;
  if (newest && rnd() < 0.75) kinds.push("allin"); if (rnd() < 0.6 || pool.length + kinds.length < count) kinds.push("dice");
  for (const c of want) if (kinds.length < count && has(c) < 2) { const g = pool.find((x) => !kinds.includes(x) && GAME_INFO[x].is.includes(c)); if (g) kinds.push(g); }
  for (const g of pool) if (kinds.length < count && !kinds.includes(g)) kinds.push(g);
  if (!kinds.some((g) => QUIET.includes(g))) { const g = pool.find((x) => QUIET.includes(x)); if (g) kinds[kinds.length - 1] = g; } // always something for quiet people
  const twice = [...TWICE.filter((g) => kinds.includes(g)), ...shuffled(kinds.filter((g) => !TWICE.includes(g) && g !== "allin"), rnd)];
  return [...kinds, ...twice.slice(0, count - kinds.length)];
}

// Solid footprints (half width, half depth); anything missing here can be walked through.
const SOLID: Record<string, [number, number]> = {
  barrel: [0.4, 0.4], crate: [0.4, 0.4], pipe_rack: [1.55, 0.22], boiler_tank: [0.85, 0.85], coal_pile: [0.6, 0.5], valve_wheel: [0.4, 0.2],
  anchor: [0.5, 0.15], sea_chest: [0.5, 0.35], pump: [0.65, 0.4], gauge_panel: [0.8, 0.12], bar_counter: [1.95, 0.5], stool: [0.24, 0.24],
  palm: [0.32, 0.32], deck_chair: [0.42, 0.6], sofa: [1.25, 0.5], armchair: [0.62, 0.45], side_table: [0.38, 0.38], globe: [0.45, 0.4],
  gramophone: [0.32, 0.32], umbrella_stand: [0.2, 0.2], treasure_pile: [0.7, 0.5], ship_wheel: [0.7, 0.2], telescope: [0.3, 0.3],
  curtain: [0.95, 0.25], music_stand: [0.18, 0.18], double_bass: [0.35, 0.18], velvet_rope: [1.1, 0.1], fish_tank: [0.9, 0.31],
  column: [0.33, 0.33], vase: [0.27, 0.27], piano: [0.95, 1.1], clock: [0.42, 0.42], buffet: [1.5, 0.5], champagne_tower: [0.5, 0.5],
  parasol: [0.25, 0.25], gear_stack: [0.95, 0.35], steam_vent: [0.35, 0.35], mirror: [0.7, 0.15], aquarium_wall: [1.55, 0.3], coral_lamp: [0.35, 0.35], coral_reef: [1.1, 0.5],
  vault_door: [1.35, 0.35], x_fountain: [1.45, 1.45], x_dome: [1.9, 1.9], gold_bars: [0.65, 0.45], giant_shell: [1.15, 0.6], lift_hatch: [0.75, 0.35], closing_bell: [0.3, 0.3],
  office: [2.1, 1.0], shop_shelf: [2.4, 0.4], shop_till: [0.75, 0.5], wardrobe: [1.2, 0.5], pawn_press: [0.95, 0.75], notice_board: [0.2, 1.5], hoop: [0.12, 0.12], barnabas: [0.45, 0.4],
  x_statue: [0.55, 0.55], x_popcorn: [0.75, 0.45], x_cork: [0.42, 0.42], x_shelf: [1.7, 0.25],
  ship_bell: [0.5, 0.3], toolbox: [0.42, 0.26], harbour_lamp: [0.16, 0.16], hammock: [1.2, 0.3], locker: [0.5, 0.36], bench: [1.1, 0.27], horn: [0.36, 0.36], diving_suit_stand: [0.38, 0.38],
};
export const TABLE_SOLID: Record<GameId, [number, number, number]> = { // half width, half depth, z offset
  boiler: [1.24, 0.72, 0], cannon: [1.25, 1.0, 0.12], slots: [1.0, 0.55, 0], crabs: [1.75, 0.9, 0],
  allin: [1.05, 1.05, 0], dice: [1.1, 1.1, 0], chests: [1.7, 0.65, 0], blackjack: [1.5, 0.85, 0],
  roulette: [1.75, 0.9, 0], helm: [1.2, 0.6, 0.1], baccarat: [1.5, 0.85, 0], poker: [1.0, 0.6, 0], crossing: [1.7, 0.7, 0], keno: [1.4, 0.65, 0],
  tower: [0.95, 0.55, 0], plinko: [1.1, 0.5, 0], depth: [1.1, 0.6, 0], craps: [1.6, 0.8, 0], mines: [1.2, 0.8, 0],
};
/** Where the console of a table stands, seen from the middle of the table: at the right end of its front. */
export const DESK = { half: 0.44, depth: 0.24, height: 1.02 };
/** The sheet with the wins on its brass stand, left of these machines: x, z, turn. */
export const NOTES: Partial<Record<GameId, readonly [x: number, z: number, turn: number]>> = { slots: [-1.55, 0.1, 0.34], poker: [-1.62, -0.1, 0.32] };
export const deskAt = (game: GameId): [x: number, z: number] => { const [hx, hz, dz] = TABLE_SOLID[game]; return [hx + 0.42, dz + hz - 0.1]; };
/** The two tables somebody stands at, nearest first. All face +z: one you stand behind only counts when there is none in front of you. */
export function tablesAt(tables: readonly { id: string; game: GameId; x: number; y: number; z: number }[], b: { x: number; y: number; z: number }): string[] {
  const l: [number, string][] = [];
  for (const t of tables) {
    if (Math.abs(t.y - b.y) > 1.6 || Math.hypot(t.x - b.x, t.z - b.z) >= 4.15) continue;
    const [hx, hz, dz] = TABLE_SOLID[t.game], d = Math.hypot(Math.max(0, Math.abs(t.x - b.x) - hx - 0.9), Math.max(0, Math.abs(t.z + dz - b.z) - hz));
    if (d < 1.9) l.push([b.z < t.z + dz - hz ? d + 2 : d, t.id]);
  }
  return l.sort((a, c) => a[0] - c[0]).slice(0, 2).map((x) => x[1]);
}
/** Things with a flat top: you can stand on them. */
export const TOPS: Record<string, number> = { crate: 0.8, bench: 0.48, sofa: 0.5, side_table: 0.62, buffet: 0.9, piano: 1.0, armchair: 0.46, deck_chair: 0.42, x_cork: 0.48, bar_counter: 1.05, stool: 0.72, sea_chest: 0.7, x_popcorn: 1.15, x_fountain: 0.55, toolbox: 0.4, pawn_press: 0.92 };
/** The flat tables are tipped toward whoever stands in front, so that the whole field can be seen. The number is the rise per metre of depth. */
export const LEAN: Partial<Record<GameId, number>> = { roulette: 0.28, craps: 0.3, crabs: 0.24, blackjack: 0.22, baccarat: 0.22 };
export const leanBy = (game: GameId, y: number, z: number) => (LEAN[game] ?? 0) * (TABLE_SOLID[game][1] - z) * Math.max(0, Math.min(1, y / 0.9));
export const TABLE_TOP: Partial<Record<GameId, number>> = { blackjack: 0.94, baccarat: 0.94, roulette: 0.94, craps: 0.94, dice: 0.94, crabs: 0.94 };
export function solids(level: { decor: Decor[]; tables: TableSpot[]; walls: Box[]; platforms: Platform[] }) {
  const box = (x0: number, x1: number, z0: number, z1: number, y: number, h: number, top?: number) => { level.walls.push({ x0, x1, z0, z1, y0: y, y1: y + (top ?? h) }); if (top) level.platforms.push({ x0, x1, z0, z1, y: y + top }); };
  for (const d of level.decor) {
    if (d.model === "x_wc") { // a cubicle with an open door
      const f = Math.cos(d.rot) < 0 ? -1 : 1, w = (x0: number, x1: number, z0: number, z1: number) => level.walls.push({ x0: d.x + x0, x1: d.x + x1, z0: d.z + Math.min(z0 * f, z1 * f), z1: d.z + Math.max(z0 * f, z1 * f), y0: d.y, y1: d.y + 2.4 });
      w(-1.2, 1.2, -1.2, -1.1); w(-1.2, -1.1, -1.2, 1.2); w(1.1, 1.2, -1.2, 1.2); w(-1.2, -0.5, 1.1, 1.2); w(0.5, 1.2, 1.1, 1.2); w(...(f > 0 ? [0.72, 1.14] : [-1.14, -0.72]) as [number, number], 1.2, 2.05); /* the door leaf itself */ continue;
    }
    if (d.model === "x_vent") { // a duct you can only crawl through
      const s = d.x < 0 ? -1 : 1, a = d.x - 0.7 * s, b = d.x + 0.8 * s, x0 = Math.min(a, b), x1 = Math.max(a, b);
      level.walls.push({ x0: Math.min(a, a - 0.08 * s), x1: Math.max(a, a - 0.08 * s), z0: d.z - 2, z1: d.z + 2, y0: d.y, y1: d.y + 1.3 }, { x0, x1, z0: d.z - 2, z1: d.z + 2, y0: d.y + 1.06, y1: d.y + 1.3 });
      level.platforms.push({ x0, x1, z0: d.z - 2, z1: d.z + 2, y: d.y + 1.3 });
      const m = d.x - 0.2 * s; level.walls.push({ x0: m - 0.45, x1: m + 0.45, z0: d.z + 2.35, z1: d.z + 2.85, y0: d.y, y1: d.y + 0.9 }); continue; // the cover that leans beside it
    }
    if (d.model === "x_exit") { // the wall behind it, and its open door
      const c = Math.cos(d.rot), s = Math.sin(d.rot); for (const [x, z, r] of [[-0.5, 0, 0.2], [0, 0, 0.2], [0.5, 0, 0.2], [1.2, 0.2, 0.17], [0.98, 0.52, 0.17], [0.76, 0.85, 0.17]]) { const px = d.x + x * c + z * s, pz = d.z - x * s + z * c; level.walls.push({ x0: px - r - 0.06, x1: px + r + 0.06, z0: pz - r - 0.06, z1: pz + r + 0.06, y0: d.y, y1: d.y + 2.2 }); }
      continue;
    }
    const b = SOLID[d.model];
    if (!b) continue;
    const c = Math.abs(Math.cos(d.rot)), s = Math.abs(Math.sin(d.rot));
    const hx = c * b[0] + s * b[1], hz = s * b[0] + c * b[1];
    box(d.x - hx, d.x + hx, d.z - hz, d.z + hz, d.y, 1.6, TOPS[d.model]);
  }
  for (const t of level.tables) {
    const [hx, hz, dz] = TABLE_SOLID[t.game], [cx, cz] = deskAt(t.game);
    box(t.x - hx, t.x + hx, t.z + dz - hz, t.z + dz + hz, t.y, 1.8, TABLE_TOP[t.game]);
    box(t.x + cx - DESK.half, t.x + cx + DESK.half, t.z + cz - DESK.depth, t.z + cz + DESK.depth, t.y, DESK.height);
    const note = NOTES[t.game]; if (note) box(t.x + note[0] - 0.42, t.x + note[0] + 0.42, t.z + note[1] - 0.14, t.z + note[1] + 0.2, t.y, 2);
  }
}
/** The dressing room of the lobby: a small closed box with a ball and a horn. */
export function lobbyLevel(): Level {
  const walls: Box[] = [
    { x0: -6.5, x1: -6, z0: -5, z1: 5, y0: 0, y1: 3 }, { x0: 6, x1: 6.5, z0: -5, z1: 5, y0: 0, y1: 3 },
    { x0: -6, x1: 6, z0: -5.5, z1: -5, y0: 0, y1: 3 }, { x0: -6, x1: 6, z0: 5, z1: 5.5, y0: 0, y1: 3 },
  ];
  const d = (model: string, x: number, z: number, rot = 0): Decor => ({ model, x, y: 0, z, rot });
  const level: Level = {
    platforms: [{ x0: -6, x1: 6, z0: -5, z1: 5, y: 0 }], ramps: [], walls,
    tables: [], chores: [], zones: [], halls: 1, modules: [{ id: "locker_room", floor: "floor_locker_room", deck: 0, x: 0, y: 0 }], section: 0, lift: { x: 0, y: 0, z: 0 }, bell: { x: 0, y: 0, z: 0 },
    decor: [d("locker", -4, -4.6), d("locker", -2.8, -4.6), d("locker", -1.6, -4.6), d("locker", 1.6, -4.6), d("locker", 2.8, -4.6), d("locker", 4, -4.6),
      d("bench", -4.6, 0, 1.57), d("bench", 4.6, 0, 1.57), d("horn", 0, -4.4), d("diving_suit_stand", -5.2, 4.2, 0.8), d("lifebuoy", 5.2, -4.8), d("lamp_warm", 0, 0), d("rug", 0, 0)],
    spawn: { x: 0, y: 0, z: 2.5 }, finaleSpawn: { x: 0, y: 0, z: 0 }, lever: { x: 0, y: 0, z: -4.4 },
  };
  solids(level);
  return level;
}

// ───────────────────────── the floating harbour ─────────────────────────
/** Everything you can walk up to in the harbour: where it stands and how close you have to be. The old quarter is 40 by 40
 *  metres (the town around it: city.ts): the quay with the boat in the south, a square, a row of four houses with a station each, two alleys and a back lane. */
export const HARBOUR = {
  half: { x: WORLD.x, z: WORLD.south }, /** the last wall behind the town */ north: WORLD.north,
  office: { x: -13.75, z: -9.6, r: 2.6 }, till: { x: -0.9, z: -9.8, r: 1.9 }, wardrobe: { x: 5.2, z: -10.2, r: 2.2 }, press: { x: 14, z: -9.8, r: 2.4 }, /** whoever sits in here gets asked */ seat: { x: 14, y: 0.92, z: -10.6 }, crank: { x: -0.92, y: 1.14, z: -10.76 }, board: { x: 19.3, z: 2, r: 2.4 },
  shelf: [0, 1, 2, 3, 4].map((i) => ({ x: -7.4 + i * 0.9, y: 1.12, z: -10.9 })),
  hoop: { x: 6.4, y: 2.55, z: 14.6, r: 0.42 }, horn: { x: 6.8, z: 18.6 },
  trampoline: { x0: -6.6, x1: -4.4, z0: 2.6, z1: 4.8, y0: 0, y1: 0.9 },
  frame: { x: 15.4, z: 6.4 },
  seesaw: { x: 2.2, z: 6.4, half: 1.7 },
  /** the stern lies at the quay, the bow points to the steamer */ boat: { x0: 8.9, x1: 11.3, z0: 20.2, z1: 24.8 }, /** the lit door the boat is heading for */ steamer: { x: 11.6, z: 57 },
  crate: { x: 0.6, z: -9.4 },
  /** one thing to lay hands on in every house, in the order of HOUSES: stamp, shop bell, hat stand, steam valve */
  touch: [{ x: -11.2, z: -7.7 }, { x: 0.6, z: -7.7 }, { x: 8.0, z: -7.7 }, { x: 11.6, z: -7.7 }],
  /** the alcoves of the toys: fishing off the quay, the can stall, the lighthouse */
  fishing: { x: -10, z: 19.3 }, cans: { x: -16.6, z: 4 }, lighthouse: { x: 28.4, z: 17.55 }, /** where one meets, in the middle of the old quarter */ fountain: { x: -14, z: -17 },
} as const;

/** A house of the quarter: walls you cannot walk through, a doorway to the south and a flat roof you can stand on. */
export interface House { id: "office" | "shop" | "wardrobe" | "press"; x0: number; x1: number; z0: number; z1: number; h: number; door: number; wall: string; roof: string }
export const HOUSES: readonly House[] = [
  { id: "office", x0: -17.4, x1: -10.2, z0: -12, z1: -6.4, h: 3.2, door: 2.8, wall: "#7B3F6B", roof: "#4A2245" },
  { id: "shop", x0: -8.4, x1: 1.6, z0: -12, z1: -6.4, h: 3.2, door: 5.6, wall: "#1F8A80", roof: "#0F5C57" },
  { id: "wardrobe", x0: 3, x1: 8.8, z0: -12, z1: -6.4, h: 3.2, door: 2.8, wall: "#E0714B", roof: "#9C4327" },
  { id: "press", x0: 10.8, x1: 17.4, z0: -12, z1: -6.4, h: 3.2, door: 3, wall: "#3D6FB5", roof: "#27497A" },
];
/** Stacked crates up to the roofs, and planks over the alleys: a way along the top. */
export const ROOFWAY = {
  steps: [[-19.3, -6.6, 0.8], [-19.3, -7.9, 1.6], [-19.3, -9.2, 2.4]] as const,
  planks: [[-10.2, -8.4], [1.6, 3], [8.8, 10.8]] as const,
  from: { x0: -20, x1: -17.4, z0: -11.8, z1: -10.2 },
};
/** Where the six cans of the can stall stand: three, two on top of them, one at the very top. */
export const CANS = [[0, -0.34], [0, 0], [0, 0.34], [1, -0.17], [1, 0.17], [2, 0]].map(([row, dz]) => ({ x: HARBOUR.cans.x - 0.3, y: 1.29 + row * 0.26, z: HARBOUR.cans.z + dz }));
/** The neighbours one can have a word with. */
export const RESIDENTS = [{ x: -16.8, z: 9.1, turn: 0 }, { x: -7.4, z: 2.2, turn: 0.9 }, { x: -11.3, z: -15.2, turn: 0.5 }, { x: 4.4, z: 15.6, turn: Math.PI }] as const;
export const onSeat = (x: number, y: number, z: number) => Math.abs(x - HARBOUR.seat.x) < 0.7 && Math.abs(z - HARBOUR.seat.z) < 0.6 && y > 0.7 && y < 1.6;
export const inBoat = (x: number, z: number) => x > HARBOUR.boat.x0 && x < HARBOUR.boat.x1 && z > HARBOUR.boat.z0 - 0.1 && z < HARBOUR.boat.z1;

/** As many beds as there are people; the others are not there. */
export function makeBeds(l: Level, crew: number) { l.beds?.forEach((b, i) => { b.off = !bedStands(i, crew); l.mattresses![i].off = b.off; }); }
export function harbourLevel(section = 0): Level {
  const { x: hx, z: hz } = HARBOUR.half, north = HARBOUR.north, b = HARBOUR.boat, t = HARBOUR.trampoline, s = HARBOUR.seesaw, f = HARBOUR.frame, lh = HARBOUR.lighthouse;
  const wall = (x0: number, x1: number, z0: number, z1: number, h = 2.4, y = 0): Box => ({ x0, x1, z0, z1, y0: y, y1: y + h });
  const sx = -4.2, sz = 6.6; // the slide tower, moved to the west of the square
  const walls: Box[] = [
    wall(-hx - 0.5, -hx, north, hz, 60), wall(hx, hx + 0.5, north, hz, 60), wall(-hx, hx, north - 0.5, north, 60),
    wall(-hx, WRECK.gate[0], hz, hz + 0.3), wall(WRECK.gate[1], b.x0 + 0.2, hz, hz + 0.3), wall(b.x1 - 0.2, hx, hz, hz + 0.3), // the gap is the gangway
    wall(b.x0 - 0.3, b.x0, hz + 0.2, b.z1 + 0.3), wall(b.x1, b.x1 + 0.3, hz + 0.2, b.z1 + 0.3), wall(b.x0, b.x1, b.z1, b.z1 + 0.3),
    wall(-9.6 + sx, -8 + sx, 6.0 + sz, 6.2 + sz, 3), wall(-9.6 + sx, -8 + sx, 7.8 + sz, 8 + sz, 3), // sides of the slide tower
    wall(lh.x - 1.7, lh.x + 1.7, lh.z - 1.7, lh.z + 1.7, 9), wall(HARBOUR.fountain.x - 1.75, HARBOUR.fountain.x + 1.75, HARBOUR.fountain.z - 1.75, HARBOUR.fountain.z + 1.75, 0.55), // the lighthouse at the water and the fountain
    wall(HARBOUR.cans.x - 0.75, HARBOUR.cans.x, HARBOUR.cans.z - 1.05, HARBOUR.cans.z + 1.05, 1.0), wall(HARBOUR.cans.x - 1.1, HARBOUR.cans.x - 0.85, HARBOUR.cans.z - 1.3, HARBOUR.cans.z + 1.3, 2.2),
    wall(-18.1, -15.5, 9.65, 10.75, 0.95), // the fish stall
    wall(f.x - 0.22, f.x + 0.22, f.z - 0.22, f.z + 0.22, 3.6), // the mast of the net: one walks against it and climbs
  ];
  walls.push(wall(DUEL_AT.x - DUEL_AT.half, DUEL_AT.x + DUEL_AT.half, DUEL_AT.z - DUEL_AT.half, DUEL_AT.z + DUEL_AT.half, 0.97), wall(CARD_AT.x - 1.75, CARD_AT.x + 1.75, CARD_AT.z - 0.55, CARD_AT.z + 0.4, 2.3));
  const platforms: Platform[] = [];
  for (const h of [...HOUSES, ...CITY_HOUSES]) {
    const mid = (h.x0 + h.x1) / 2, a = mid - h.door / 2, c = mid + h.door / 2, top = "top" in h ? h.top : h.h;
    walls.push(wall(h.x0, h.x1, h.z0, h.z0 + 0.3, h.h), wall(h.x0, h.x0 + 0.3, h.z0, h.z1, h.h), wall(h.x1 - 0.3, h.x1, h.z0, h.z1, h.h),
      wall(h.x0, a, h.z1 - 0.3, h.z1, h.h), wall(c, h.x1, h.z1 - 0.3, h.z1, h.h));
    if (top > h.h) { // the flats above the shop
      walls.push({ x0: h.x0, x1: h.x1, z0: h.z0, z1: h.z1, y0: h.h - 0.1, y1: top - 0.05 });
      if ("cx" in h && h.id !== "home") walls.push(wall(h.cx - 1.5, h.cx + 1.5, h.z0 + 1.7, h.z0 + 2.3, 1));
    }
    platforms.push({ x0: h.x0, x1: h.x1, z0: h.z0, z1: h.z1, y: top });
  }
  for (const [x0, x1, z0, z1, h] of SOLIDS) { walls.push(wall(x0, x1, z0, z1, h - 0.05)); platforms.push({ x0, x1, z0, z1, y: h }); }
  for (const [x0, x1, z0, z1, h] of PARK_SOLID) walls.push({ x0, x1, z0, z1, y0: 0, y1: h });
  platforms.push(...PARK_FLOORS, ...WOOD_FLOORS, ...MOUNT_FLOORS, ...LAND_FLOORS); for (const [x0, x1, z0, z1, h] of WOOD_SOLID) walls.push({ x0, x1, z0, z1, y0: 0, y1: h }); for (const [x0, x1, z0, z1, y0, y1] of [...WOOD_HIGH, ...MOUNT_HIGH, ...FIR_HIGH, ...SMALL_SOLID, ...LAND_BLOCKS]) walls.push({ x0, x1, z0, z1, y0, y1 }); const cave = { ...CAVE_DOOR }; walls.push(cave);
  for (const [x0, x1, z0, z1, h] of TOWN_SOLID) walls.push({ x0, x1, z0, z1, y0: 0, y1: h });
  // beds: the ones nobody needs are switched off (see makeBeds)
  for (const [x0, x1, z0, z1] of ROOM_WALLS) walls.push(wall(x0, x1, z0, z1, 3.1));
  const beds = BEDS.map((q) => wall(q.x - BED.half, q.x + BED.half, q.z - BED.long, q.z + BED.long, BED.y)); walls.push(...beds);
  const mattresses: Platform[] = beds.map((b) => ({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y: b.y1 })); platforms.push(...mattresses);
  for (const [a, b] of [[4.6, 1.9], [1.9, 4.6], [3.3, 3.3]]) platforms.push({ x0: CAROUSEL.x - a, x1: CAROUSEL.x + a, z0: CAROUSEL.z - b, z1: CAROUSEL.z + b, y: CAROUSEL.y });
  for (const [x, z, y] of ROOFWAY.steps) { platforms.push({ x0: x - 0.65, x1: x + 0.65, z0: z - 0.65, z1: z + 0.65, y }); walls.push(wall(x - 0.65, x + 0.65, z - 0.65, z + 0.65, y - 0.05)); }
  platforms.push({ ...ROOFWAY.from, y: 3.2 }, ...ROOFWAY.planks.map(([x0, x1]) => ({ x0, x1, z0: -9.8, z1: -8.8, y: 3.2 })));
  const d = (model: string, x: number, z: number, rot = 0, y = 0): Decor => ({ model, x, y, z, rot });
  const steps = [0, 1, 2, 3].map((i) => ({ x0: -8 + (3 - i) * 0.6 + sx, x1: -7.4 + (3 - i) * 0.6 + sx, z0: 6.2 + sz, z1: 7.8 + sz, y: 0.4 * (i + 1) }));
  const level: Level = {
    platforms: [
      { x0: -hx, x1: hx, z0: north, z1: hz + 0.4, y: 0 }, { x0: b.x0, x1: b.x1, z0: hz + 0.2, z1: b.z1, y: 0.05 }, ...steps, { x0: -9.6 + sx, x1: -8 + sx, z0: 6.2 + sz, z1: 7.8 + sz, y: 2 },
      { x0: t.x0, x1: t.x1, z0: t.z0, z1: t.z1, y: 0.42 }, { x0: s.x - s.half, x1: s.x + s.half, z0: s.z - 0.35, z1: s.z + 0.35, y: 0.4 }, { x0: f.x - 1.2, x1: f.x + 1.2, z0: f.z - 1.2, z1: f.z + 1.2, y: 4.1 },
      { x0: HARBOUR.cans.x - 0.7, x1: HARBOUR.cans.x + 0.1, z0: HARBOUR.cans.z - 1.1, z1: HARBOUR.cans.z + 1.1, y: 1.09 },
      ...platforms,
    ],
    rides: true, push: [{ x0: CAROUSEL.x - CAROUSEL.r, x1: CAROUSEL.x + CAROUSEL.r, z0: CAROUSEL.z - CAROUSEL.r, z1: CAROUSEL.z + CAROUSEL.r, y: CAROUSEL.y, vx: 0, vz: 0, spin: CAROUSEL.spin }],
    wreck: { fell: {}, bridge: 0, tempo: WRECK.tempo[section] ?? 1 },
    cave, ramps: [...LAND_RAMPS, ...WOOD_RAMPS, ...CLIMBS, { ...WRECK.slide, axis: "z", slide: true }, { x0: -13 + sx, x1: -9.6 + sx, z0: 6.2 + sz, z1: 7.8 + sz, y0: 0, y1: 2, slide: true }], walls,
    tables: [], chores: [], zones: [], halls: 1, modules: [{ id: "harbour", floor: "floor_harbour", deck: 0, x: 0, y: 0 }],
    decor: [
      d("office", HARBOUR.office.x, HARBOUR.office.z - 0.8), d("shop_shelf", -5.6, HARBOUR.shelf[0].z - 0.4), d("shop_till", HARBOUR.till.x, HARBOUR.till.z - 0.9), d("wardrobe", HARBOUR.wardrobe.x - 0.6, HARBOUR.wardrobe.z - 0.8), d("mirror", 7.7, -11.3), d("pawn_press", HARBOUR.press.x, HARBOUR.press.z - 0.9),
      d("notice_board", HARBOUR.board.x + 0.2, HARBOUR.board.z), d("hoop", HARBOUR.hoop.x, HARBOUR.hoop.z + 0.6), d("horn", HARBOUR.horn.x, HARBOUR.horn.z, Math.PI), d("slide", sx, sz), d("trampoline", (t.x0 + t.x1) / 2, (t.z0 + t.z1) / 2),
      d("harbour_lamp", -7, 1), d("harbour_lamp", 7, 1), d("harbour_lamp", -7.9, -5.4), d("harbour_lamp", 8.3, -5.4), d("harbour_lamp", -18, 17), d("harbour_lamp", 18, 17), d("harbour_lamp", 6, 19), d("harbour_lamp", -6, -14.6), d("harbour_lamp", 7, -14.6),
      d("barrel", -18.6, 16), d("crate", -17.4, 16.4, 0.3), d("rope_coil", 13, 18.8), d("lifebuoy", 2.6, -11.6), d("anchor", 18.6, 12, 1.57), d("palm", -18.6, 0), d("palm", 18.4, -3), d("palm", -3, 17.6), d("x_popcorn", -5.4, 11.2, 0.3), d("bar_counter", 2.8, 11.4, -0.25), d("x_frame", HARBOUR.frame.x, HARBOUR.frame.z),
      ...CITY_DECOR.map(([model, x, z, rot]) => d(model, x, z, rot)),
    ],
    section, lift: { x: 0, y: 0, z: 0 }, bell: { x: 0, y: 0, z: 0 }, bounce: [{ ...t }, { ...CITY_BOUNCE }, ...WOOD_BOUNCE, ...LAND_BOUNCE], beds, mattresses, climb: [{ x0: f.x - 1.15, x1: f.x + 1.15, z0: f.z - 1.15, z1: f.z + 1.15, y0: 0, y1: 4.05 }],
    spawn: { x: 0, y: 0, z: 13 }, finaleSpawn: { x: 0, y: 0, z: 13 }, lever: { x: 0, y: 0, z: 0 },
  };
  solids(level);
  return level;
}
