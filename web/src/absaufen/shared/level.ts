// The ship: three decks on a 4 m grid plus the captain's hall for the finale, and the floating harbour between
// the rounds. The server picks a seed per round; client and server build identical geometry from seed and section.
import { GAME_INFO, MAX_COPIES, SECTION_GAMES, TABLES_PER_ROUND, type ChoreId, type GameClass, type GameId } from "./balance";

export const DECK_HEIGHT = 3.4;
export const DECK_X = 18;      // decks span x in [-18, 18]
export const DECK_Z = 8;       // open floor spans z in [-8, 8]
export const STAIR_Z = 11;     // stair galleries span |z| in [8, 11]
export const MODULE = 12;
export const FINALE_Y = 14;    // the captain's hall sits above the ship

export interface Box { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; /** a door that is open right now */ off?: boolean }
export interface Platform { x0: number; x1: number; z0: number; z1: number; y: number }
export interface Ramp { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number } // rises along +x from y0 to y1
export interface TableSpot { id: string; game: GameId; x: number; y: number; z: number; rot: number; deck: number }
export interface ChoreSpot { id: string; kind: ChoreId; x: number; y: number; z: number; deck: number }
export interface Decor { model: string; x: number; y: number; z: number; rot: number }
export interface Level {
  platforms: Platform[]; ramps: Ramp[]; walls: Box[];
  tables: TableSpot[]; chores: ChoreSpot[]; decor: Decor[];
  modules: { id: string; floor: string; deck: number; x: number; y: number }[];
  spawn: { x: number; y: number; z: number };
  finaleSpawn: { x: number; y: number; z: number };
  lever: { x: number; y: number; z: number };
  section: number;
  /** delivery hatch and closing bell of the round */
  lift: { x: number; y: number; z: number }; bell: { x: number; y: number; z: number };
  /** trampolines: standing here throws you up again */
  bounce?: Box[];
  /** the passenger lift: one door per deck */
  doors?: Box[];
  /** the hidden room behind a loose wall */
  secret?: Secret;
}
export interface Secret { deck: number; side: 1 | -1; panel: Box; /** where you push */ clue: { x: number; y: number; z: number }; chest: { x: number; y: number; z: number } }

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
function shuffled<T>(items: T[], rnd: () => number): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** The lift stands in the middle of one gallery, on every deck at the same place. */
export const CABIN = { x: 0, half: 1.12, z0: 8.4, z1: STAIR_Z, height: 2.9 };
export const inCabin = (x: number, y: number, z: number, deck: number) => Math.abs(x - CABIN.x) < CABIN.half + 0.05 && z > CABIN.z0 + 0.05 && y > deck * DECK_HEIGHT - 0.5 && y < (deck + 1) * DECK_HEIGHT - 0.3;
/** Where the lift is and where it goes. `to` is missing while it waits with open doors. */
export interface LiftState { deck: number; to?: number; closeAt?: number; shiftAt?: number; openAt?: number; /** called meanwhile */ next?: number; /** keeps its doors open at least until then */ restUntil?: number }
/** Opens and closes everything that can be open: the same on the server and in the prediction. */
export function setGates(level: Level, lift: LiftState | undefined, secretOpen: boolean, now: number) {
  level.doors?.forEach((d, i) => { d.off = !!lift && lift.deck === i && (lift.closeAt === undefined || now < lift.closeAt); });
  if (level.secret) level.secret.panel.off = secretOpen;
}

interface ModuleDef { id: string; floor?: string; chores: ChoreId[]; decor: [string, number, number, number?][] }
// Room modules, 12 × 16 m each, for the four sections of the trip. Coordinates are relative to the module centre.
const ROOMS: ModuleDef[][] = [
  [ // promenade: portholes, wood, palms, evening light
    { id: "boiler_bar", chores: ["porthole", "glasses"], decor: [["bar_counter", 0, -6.2], ["stool", -1.6, -5], ["stool", 0, -5], ["stool", 1.6, -5], ["palm", -4.9, -6.6], ["palm", 4.9, -6.6], ["deck_chair", -4, 5.2, 2.6], ["lamp_warm", 0, 0]] },
    { id: "dice_lounge", chores: ["bottles"], decor: [["sofa", -3.8, -6.6], ["side_table", -1.6, -6.4], ["palm", 4.9, 6.4], ["globe", 4.2, -6.2], ["gramophone", -4.6, 5.8], ["lamp_warm", 0, 0], ["umbrella_stand", 1.8, -7]] },
    { id: "chest_cabin", chores: ["porthole", "freight"], decor: [["sea_chest", -4.4, -6.4], ["sea_chest", 4.4, -6.4, 0.3], ["treasure_pile", 0, -6.8], ["ship_wheel", -4.6, 5.6], ["telescope", 4.4, 5.4, 2.4], ["rope_coil", -2.4, 6.6], ["lamp_warm", 0, 0], ["lifebuoy", 2.4, -7.6]] },
    { id: "palm_court", floor: "palm_court", chores: ["glasses"], decor: [["palm", -4.9, -6.6], ["palm", 0, -7], ["palm", 4.9, -6.6], ["palm", -5, 6.6], ["deck_chair", 3.6, 5.4, 3.6], ["deck_chair", 4.9, 5.2, 3.2], ["side_table", -3.2, -6.2], ["parasol", 4.2, 6.6], ["lamp_warm", 0, 0]] },
    { id: "crab_dock", chores: ["crabfeed", "freight"], decor: [["crate", -4.4, -6], ["crate", -3.3, -6.3, 0.4], ["net_pile", 4.3, -5.8], ["anchor", -4.6, 5.4], ["rope_coil", 4.6, 5.4], ["bucket", 2.6, -6.4], ["lamp_warm", 0, 0], ["sea_chest", 0, 7]] },
  ],
  [ // machine world: steam, pipes, red light
    { id: "boiler_room", chores: ["coal"], decor: [["pipe_rack", -4, -7], ["boiler_tank", 4, -5.9], ["coal_pile", -4.6, 5.6], ["valve_wheel", 0, -7.7], ["barrel", 4.6, 5.8], ["barrel", 3.7, 6.4], ["crate", -2.6, 6.6], ["lamp_red", 0, 0]] },
    { id: "pump_room", chores: ["leak", "pipes"], decor: [["pump", 0, -6.4], ["pump", 4.6, 6, 1.6], ["pipe_rack", 4, -7], ["gauge_panel", -4.5, -7.4], ["toolbox", -4.6, 5.2], ["barrel", -4.8, 6.6], ["lamp_red", 0, 0], ["mop", 3, 6.8]] },
    { id: "gear_hall", floor: "gear_hall", chores: ["pipes", "bottles"], decor: [["gear_stack", -4.2, -6.6], ["gear_stack", 4.4, -6.6, 1.2], ["valve_wheel", 0, -7.7], ["gauge_panel", 2.4, -7.4], ["steam_vent", -4.8, 5.8], ["steam_vent", 4.8, 5.8], ["toolbox", 1.8, 6.6], ["lamp_red", 0, 0]] },
    { id: "coal_bunker", floor: "boiler_room", chores: ["coal", "leak"], decor: [["coal_pile", -4.4, -6.4], ["coal_pile", -3, -7], ["boiler_tank", 4.2, -6.2], ["barrel", 1.8, -7], ["pipe_rack", 3.6, 7], ["crate", -4.8, 5.8], ["steam_vent", 0, -7], ["lamp_red", 0, 0]] },
    { id: "crab_dock", chores: ["crabfeed", "freight"], decor: [["crate", -4.4, -6], ["crate", -3.3, -6.3, 0.4], ["net_pile", 4.3, -5.8], ["anchor", -4.6, 5.4], ["rope_coil", 4.6, 5.4], ["bucket", 2.6, -6.4], ["lamp_red", 0, 0], ["sea_chest", 0, 7]] },
  ],
  [ // ballroom: chandeliers, stage, velvet
    { id: "cannon_stage", chores: ["bottles"], decor: [["stage", 0, -6.4], ["curtain", -4.6, -7.4], ["curtain", 4.6, -7.4], ["music_stand", -3.6, -6], ["double_bass", 3.8, -6.2], ["velvet_rope", -3, 5.6], ["velvet_rope", 3, 5.6], ["chandelier", 0, 0]] },
    { id: "card_salon", chores: ["glasses"], decor: [["fish_tank", -4.4, -6.8], ["armchair", 4.2, -6.2, -0.6], ["armchair", -4.4, 5.8, 2.4], ["column", -5.4, -7.4], ["column", 5.4, -7.4], ["vase", 4.8, 6.6], ["chandelier", 0, 0], ["piano", 3.4, 6.2, 3.1]] },
    { id: "grand_hall", chores: ["porthole", "glasses"], decor: [["column", -5.4, -7.4], ["column", 5.4, -7.4], ["clock", 0, -7.5], ["buffet", -3.4, -6.8], ["champagne_tower", 3.6, -6.6], ["chandelier", 0, 0], ["ship_bell", 4.8, 6.4]] },
    { id: "mirror_salon", floor: "mirror_salon", chores: ["bottles"], decor: [["mirror", -3, -7.5], ["mirror", 0, -7.5], ["mirror", 3, -7.5], ["column", -5.4, 6.8], ["column", 5.4, 6.8], ["sofa", 0, 6.8, 3.14], ["vase", -5, -7], ["vase", 5, -7], ["chandelier", 0, 0]] },
    { id: "winter_stage", floor: "cannon_stage", chores: ["porthole", "freight"], decor: [["curtain", -4.8, -7.4], ["curtain", 0, -7.4], ["curtain", 4.8, -7.4], ["piano", -3.2, -6.4], ["music_stand", 2, -6.4], ["palm", 5, 6.4], ["palm", -5, 6.4], ["chandelier", 0, 0]] },
  ],
  [ // deep sea vault: glass tunnels, glowing fish, gold
    { id: "glass_tunnel", floor: "glass_tunnel", chores: ["leak", "pipes"], decor: [["aquarium_wall", -3.2, -7.3], ["aquarium_wall", 3.2, -7.3], ["coral_lamp", -5, 6], ["coral_lamp", 5, 6], ["treasure_pile", 0, 7], ["glow_jelly", -2.6, 5.6], ["glow_jelly", 3, -5.4], ["lamp_deep", 0, 0]] },
    { id: "gold_vault", floor: "gold_vault", chores: ["freight"], decor: [["vault_door", 0, -7.4], ["gold_bars", -4, -6.6], ["gold_bars", 4, -6.6, 0.4], ["treasure_pile", -4.6, 6], ["gold_bars", 4.6, 6, 1], ["column", -5.4, -7.4], ["column", 5.4, -7.4], ["lamp_deep", 0, 0]] },
    { id: "reef_garden", floor: "reef_garden", chores: ["crabfeed"], decor: [["coral_lamp", -4.6, -6.6], ["coral_lamp", 4.6, -6.6], ["coral_reef", 0, -7], ["coral_reef", -4.4, 6.2, 1], ["sea_chest", 3.6, 6.6], ["glow_jelly", 1.6, -5.6], ["glow_jelly", 4.6, 5], ["lamp_deep", 0, 0]] },
    { id: "pearl_hall", floor: "pearl_hall", chores: ["porthole", "bottles"], decor: [["giant_shell", 0, -6.8], ["column", -5.4, -7.4], ["column", 5.4, -7.4], ["coral_lamp", -3.4, -7], ["coral_lamp", 3.4, -7], ["vase", 5, 6.6], ["vase", -5, 6.6], ["lamp_deep", 0, 0]] },
    { id: "trench_bar", floor: "glass_tunnel", chores: ["glasses", "bottles"], decor: [["bar_counter", 0, -6.4], ["stool", -1.6, -5.2], ["stool", 0, -5.2], ["stool", 1.6, -5.2], ["aquarium_wall", 4.2, -7.3], ["coral_lamp", -4.8, -6.6], ["glow_jelly", -4.4, 5.6], ["gold_bars", 4.6, 6.2], ["lamp_deep", 0, 0]] },
  ],
];

/** The tables of one round: every kind of table the section needs, then more copies of the ones people share. */
export function drawTables(rnd: () => number, section: number): GameId[] {
  const pool = shuffled(SECTION_GAMES[section], rnd), kinds: GameId[] = [], want: GameClass[] = ["simple", "simple", "shared", "shared", "risky", "risky"];
  const count = (c: GameClass) => kinds.filter((g) => GAME_INFO[g].is.includes(c)).length;
  for (const c of want) if (count(c) < 2) { const g = pool.find((x) => !kinds.includes(x) && GAME_INFO[x].is.includes(c)); if (g) kinds.push(g); }
  for (const g of pool) if (kinds.length < 8 && !kinds.includes(g)) kinds.push(g);
  if (rnd() < 0.6) kinds.push("dice");
  const out = kinds.slice();
  if (rnd() < 0.75) out.push("allin");
  for (let i = 0, twice = shuffled(kinds, rnd); out.length < TABLES_PER_ROUND; i = (i + 1) % twice.length) if (out.filter((g) => g === twice[i]).length < MAX_COPIES) out.push(twice[i]);
  return out;
}
const TABLE_AT: [number, number][][] = [[], [[0, 0.5]], [[-2.9, -2.2], [2.9, -2.2]], [[-2.9, -2.4], [2.9, -2.4], [0, 2.3]]];

const FINALE_DECOR: [string, number, number, number?][] = [
  ["column", -7, -7], ["column", 7, -7], ["column", -7, 7], ["column", 7, 7], ["ship_wheel", 0, -7], ["chandelier", -4.6, 1.2], ["chandelier", 4.6, 1.2],
  ["treasure_pile", -4, -5], ["treasure_pile", 4, -5], ["globe", -6, 0], ["telescope", 6, 0, 1.6],
];

// Solid footprints (half width, half depth); anything missing here can be walked through.
const SOLID: Record<string, [number, number]> = {
  barrel: [0.4, 0.4], crate: [0.4, 0.4], pipe_rack: [1.55, 0.22], boiler_tank: [0.85, 0.85], coal_pile: [0.6, 0.5], valve_wheel: [0.4, 0.2],
  anchor: [0.5, 0.15], sea_chest: [0.5, 0.35], pump: [0.65, 0.4], gauge_panel: [0.8, 0.12], bar_counter: [1.95, 0.5], stool: [0.24, 0.24],
  palm: [0.32, 0.32], deck_chair: [0.42, 0.6], sofa: [1.25, 0.5], armchair: [0.62, 0.45], side_table: [0.38, 0.38], globe: [0.45, 0.4],
  gramophone: [0.32, 0.32], umbrella_stand: [0.2, 0.2], treasure_pile: [0.7, 0.5], ship_wheel: [0.7, 0.2], telescope: [0.3, 0.3],
  curtain: [0.95, 0.25], music_stand: [0.18, 0.18], double_bass: [0.35, 0.18], velvet_rope: [1.1, 0.1], fish_tank: [0.9, 0.31],
  column: [0.33, 0.33], vase: [0.27, 0.27], piano: [0.95, 1.1], clock: [0.42, 0.42], buffet: [1.5, 0.5], champagne_tower: [0.5, 0.5],
  parasol: [0.25, 0.25], gear_stack: [0.95, 0.35], steam_vent: [0.35, 0.35], mirror: [0.7, 0.15], aquarium_wall: [1.55, 0.3], coral_lamp: [0.35, 0.35], coral_reef: [1.1, 0.5],
  vault_door: [1.35, 0.35], gold_bars: [0.65, 0.45], giant_shell: [1.15, 0.6], lift_hatch: [0.75, 0.35], closing_bell: [0.3, 0.3],
  office: [2.1, 1.0], shop_shelf: [2.4, 0.4], shop_till: [0.75, 0.5], wardrobe: [1.2, 0.5], pawn_press: [0.95, 0.75], notice_board: [0.2, 1.5], hoop: [0.12, 0.12], barnabas: [0.45, 0.4],
  ship_bell: [0.5, 0.3], hammock: [1.2, 0.3], locker: [0.5, 0.36], bench: [1.1, 0.27], horn: [0.36, 0.36], diving_suit_stand: [0.38, 0.38],
};
export const TABLE_SOLID: Record<GameId, [number, number, number]> = { // half width, half depth, z offset
  boiler: [1.24, 0.72, 0], cannon: [1.25, 1.0, 0.12], slots: [1.0, 0.55, 0], crabs: [1.75, 0.9, 0],
  allin: [1.05, 1.05, 0], dice: [1.1, 1.1, 0], chests: [1.7, 0.65, 0], blackjack: [1.5, 0.85, 0],
  roulette: [1.75, 0.9, 0], helm: [1.2, 0.6, 0.1], baccarat: [1.5, 0.85, 0], poker: [1.0, 0.6, 0], crossing: [1.7, 0.7, 0], keno: [1.4, 0.65, 0],
  tower: [0.95, 0.55, 0], plinko: [1.1, 0.5, 0], depth: [1.1, 0.6, 0], craps: [1.6, 0.8, 0], mines: [1.2, 0.8, 0],
};
function solids(level: { decor: Decor[]; tables: TableSpot[]; walls: Box[] }) {
  for (const d of level.decor) {
    const b = SOLID[d.model];
    if (!b) continue;
    const c = Math.abs(Math.cos(d.rot)), s = Math.abs(Math.sin(d.rot));
    const hx = c * b[0] + s * b[1], hz = s * b[0] + c * b[1];
    level.walls.push({ x0: d.x - hx, x1: d.x + hx, z0: d.z - hz, z1: d.z + hz, y0: d.y, y1: d.y + 1.6 });
  }
  for (const t of level.tables) {
    const [hx, hz, dz] = TABLE_SOLID[t.game];
    level.walls.push({ x0: t.x - hx, x1: t.x + hx, z0: t.z + dz - hz, z1: t.z + dz + hz, y0: t.y, y1: t.y + 1.8 });
  }
}
/** Jobs at the ship's side stand against the hull, in the free stretches between the stairs. */
export const HULL_Z = 10.6;

export function buildLevel(seed: number, section = 0): Level {
  const rnd = mulberry32(seed);
  const platforms: Platform[] = [], ramps: Ramp[] = [], walls: Box[] = [];
  const tables: TableSpot[] = [], chores: ChoreSpot[] = [], decor: Decor[] = [], modules: Level["modules"] = [];
  const wall = (x0: number, x1: number, z0: number, z1: number, y0: number, h: number) => walls.push({ x0, x1, z0, z1, y0, y1: y0 + h });

  // Stair pair per floor change; one gallery on each side of the ship, so every room has two ways up.
  const flip = rnd() < 0.5;
  const stairs = [ // [deckFrom, ramp start x]
    { from: 0, x0: flip ? 2 : -12 },
    { from: 1, x0: flip ? -12 : 2 },
  ];

  // rooms: every kind of the section once, then repeats that are mirrored
  const kinds = ROOMS[section], rooms = shuffled([...kinds, ...shuffled(kinds, rnd).slice(0, 9 - kinds.length)], rnd);
  // tables: the lowest deck floods early, so it gets fewer; "Alle Mann!" stands alone and dry
  const all = shuffled(drawTables(rnd, section), rnd), big = all.includes("allin"), games = all.filter((g) => g !== "allin");
  const seats: number[] = shuffled([1, 1, 1], rnd).concat(shuffled(big ? [2, 2, 1] : [2, 2, 2], rnd), shuffled(big ? [2, 2, 1] : [2, 2, 2], rnd));
  const allinRoom = big ? seats.lastIndexOf(1) : -1;
  for (let i = 0, n = seats.reduce((a, b) => a + b, 0) - (big ? 1 : 0); n < games.length; i = (i + 1) % 9) if (seats[(i * 4 + 3) % 9] < 3 && (i * 4 + 3) % 9 !== allinRoom) { seats[(i * 4 + 3) % 9]++; n++; }
  const copies = new Map<GameId, number>();
  const put = (game: GameId, x: number, y: number, z: number, deck: number) => { const n = (copies.get(game) ?? 0) + 1; copies.set(game, n); tables.push({ id: `${game}${n}`, game, x, y, z, rot: 0, deck }); };

  // the hidden room has a sequence of its own, so the rooms stay as they were
  const own = mulberry32(seed ^ 0x5ec2e7), hide = { deck: Math.floor(own() * 3), side: own() < 0.5 ? 1 as const : -1 as const };
  const doors: Box[] = [];

  for (let deck = 0; deck < 3; deck++) {
    const y = deck * DECK_HEIGHT;
    for (const sx of [-1, 1]) wall(CABIN.x + (sx < 0 ? -CABIN.half - 0.16 : CABIN.half), CABIN.x + (sx < 0 ? -CABIN.half : CABIN.half + 0.16), CABIN.z0, CABIN.z1, y, CABIN.height);
    doors.push({ x0: CABIN.x - CABIN.half, x1: CABIN.x + CABIN.half, z0: CABIN.z0, z1: CABIN.z0 + 0.15, y0: y, y1: y + CABIN.height });
    platforms.push({ x0: -DECK_X, x1: DECK_X, z0: -DECK_Z, z1: DECK_Z, y });
    // outer walls: bow, stern, and the far sides of the galleries
    wall(-DECK_X - 0.5, -DECK_X, -STAIR_Z, STAIR_Z, y, DECK_HEIGHT);
    wall(DECK_X, DECK_X + 0.5, -STAIR_Z, STAIR_Z, y, DECK_HEIGHT);
    wall(-DECK_X, DECK_X, -STAIR_Z - 0.5, -STAIR_Z, y, DECK_HEIGHT);
    wall(-DECK_X, DECK_X, STAIR_Z, STAIR_Z + 0.5, y, DECK_HEIGHT);

    for (const side of [-1, 1]) {
      const gz0 = side < 0 ? -STAIR_Z : DECK_Z, gz1 = side < 0 ? -DECK_Z : STAIR_Z;
      const up = stairs.find((s) => s.from === deck);
      const down = stairs.find((s) => s.from === deck - 1);
      // Gallery floor: everything except the hole above the flight coming from below.
      const holes = down ? [[down.x0, down.x0 + 10]] : [];
      let cursor = -DECK_X;
      for (const [a, b] of holes) { if (a > cursor) platforms.push({ x0: cursor, x1: a, z0: gz0, z1: gz1, y }); cursor = b; }
      if (cursor < DECK_X) platforms.push({ x0: cursor, x1: DECK_X, z0: gz0, z1: gz1, y });
      if (down) { // railings around the opening (the flight ends at down.x0 + 10)
        const inner = side < 0 ? -DECK_Z : DECK_Z;
        wall(down.x0, down.x0 + 9, inner - 0.1, inner + 0.1, y, 1);
        wall(down.x0 - 0.2, down.x0, gz0, gz1, y, 1);
      }
      if (up) {
        ramps.push({ x0: up.x0, x1: up.x0 + 10, z0: gz0, z1: gz1, y0: y, y1: y + DECK_HEIGHT });
        const inner = side < 0 ? -DECK_Z : DECK_Z;
        wall(up.x0 + 1.5, up.x0 + 9, inner - 0.1, inner + 0.1, y, DECK_HEIGHT - 1.2); // side of the flight
      }
    }

    for (let i = 0; i < 3; i++) {
      const m = rooms[deck * 3 + i], cx = -DECK_X + MODULE / 2 + i * MODULE, flipX = rnd() < 0.5 ? -1 : 1;
      modules.push({ id: m.id, floor: `floor_${m.floor ?? m.id}`, deck, x: cx, y });
      if (deck * 3 + i === allinRoom) put("allin", cx, y, 0.5, deck);
      else for (const [dx, dz] of TABLE_AT[seats[deck * 3 + i]]) { const g = games.pop(); if (g) put(g, cx + dx, y, dz, deck); }
      let floor = 0;
      for (const kind of m.chores) chores.push(kind === "porthole" || kind === "leak"
        ? { id: `d${deck}m${i}_${kind}`, kind, x: cx * 1.25, y, z: -HULL_Z, deck }
        : { id: `d${deck}m${i}_${kind}`, kind, x: cx + (floor++ ? 3.4 : -3.4), y, z: 4.07, deck });
      const spawnRoom = deck === 1 && i === 1;
      for (const [model, dx, dz, rot] of m.decor) {
        if (spawnRoom && dz > 5) continue; // room for the crew, the delivery hatch and the closing bell
        if (i === 1 && dz > 5 && Math.abs(dx) < 2.2) continue; // nothing in front of the lift
        if (deck === hide.deck && dz > 4.6 && Math.sign(cx) === hide.side && Math.abs(Math.abs(cx + dx * flipX) - 14.2) < 3.4) continue; // … or the hidden room and the stairs beside it
        decor.push({ model, x: cx + dx * flipX, y, z: dz, rot: (rot ?? 0) * flipX });
      }
      // Partition walls between modules with a wide doorway at fixed door points (z = -4 … 4).
      if (i > 0) {
        const x = cx - MODULE / 2;
        wall(x - 0.2, x + 0.2, -DECK_Z, -3, y, DECK_HEIGHT - 0.3);
        wall(x - 0.2, x + 0.2, 3, DECK_Z - 0.6, y, DECK_HEIGHT - 0.3);
      }
    }
  }

  // Captain's hall (finale only): a glass-domed square far above the ship.
  platforms.push({ x0: -9, x1: 9, z0: -9, z1: 9, y: FINALE_Y });
  wall(-9.5, -9, -9, 9, FINALE_Y, 3); wall(9, 9.5, -9, 9, FINALE_Y, 3);
  wall(-9, 9, -9.5, -9, FINALE_Y, 3); wall(-9, 9, 9, 9.5, FINALE_Y, 3);
  for (const [model, x, z, rot] of FINALE_DECOR) decor.push({ model, x, y: FINALE_Y, z, rot: rot ?? 0 });

  const lift = { x: 4.4, y: DECK_HEIGHT, z: 6.6 }, bell = { x: -4.6, y: DECK_HEIGHT, z: 6.4 };
  decor.push({ model: "lift_hatch", ...lift, z: 7.3, rot: Math.PI }, { model: "barnabas", x: 5.5, y: DECK_HEIGHT, z: 6.9, rot: Math.PI }, { model: "closing_bell", ...bell, rot: 0 });
  walls.push(...doors);
  const secret = hiddenRoom(hide.deck, hide.side, section, walls, decor);
  // the ballroom stage is a low step you can climb
  for (const d of decor) if (d.model === "stage") platforms.push({ x0: d.x - 2.6, x1: d.x + 2.6, z0: d.z - 1.1, z1: d.z + 1.2, y: d.y + 0.34 });
  solids({ decor, tables, walls });
  return {
    platforms, ramps, walls, tables, chores, decor, modules,
    section, lift, bell, doors, secret,
    spawn: { x: 0, y: DECK_HEIGHT, z: 5.4 },
    finaleSpawn: { x: 0, y: FINALE_Y, z: 4 },
    lever: { x: 0, y: FINALE_Y, z: -2 },
  };
}

// What stands in the hidden room, by section: [model, distance from its middle along the ship, distance across, turn]
const HIDEOUT: [string, number, number, number?][][] = [
  [["hammock", -1.15, 0.75], ["barrel", 1.9, 0.75], ["crate", 1.85, -0.5, 0.4]],
  [["hammock", -1.15, 0.75], ["toolbox", 1.8, 0.7, -0.5], ["barrel", 1.95, -0.4]],
  [["mirror", -1.4, 0.95, Math.PI], ["vase", -2.1, 0.2], ["armchair", 1.75, -0.35, -1.2]],
  [["giant_shell", -1.1, 0.75, Math.PI], ["coral_lamp", 2.0, 0.8], ["coral_lamp", -2.05, -0.6]],
];
/** A walled-off corner of a gallery. Its loose panel opens for good once somebody pushes it, so nobody is ever locked in. */
function hiddenRoom(deck: number, side: 1 | -1, section: number, walls: Box[], decor: Decor[]): Secret {
  const y = deck * DECK_HEIGHT, h = DECK_HEIGHT - 0.3, box = (a: number, b: number, z0: number, z1: number): Box => ({ x0: Math.min(a * side, b * side), x1: Math.max(a * side, b * side), z0, z1, y0: y, y1: y + h });
  const panel = box(14.8, 16.4, 8.02, 8.22);
  walls.push(box(13.1, 14.8, 8.02, 8.22), box(16.4, DECK_X, 8.02, 8.22), box(13.0, 13.2, 8.02, STAIR_Z), panel);
  for (const [model, dx, dz, rot] of HIDEOUT[section]) decor.push({ model, x: (15.6 + dx) * side, y, z: 9.7 + dz, rot: (rot ?? 0) * (model === "armchair" ? side : 1) });
  return { deck, side, panel, clue: { x: 15.6 * side, y, z: 7.9 }, chest: { x: 16.15 * side, y, z: 10.35 } };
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
    tables: [], chores: [], modules: [{ id: "locker_room", floor: "floor_locker_room", deck: 0, x: 0, y: 0 }], section: 0, lift: { x: 0, y: 0, z: 0 }, bell: { x: 0, y: 0, z: 0 },
    decor: [d("locker", -4, -4.6), d("locker", -2.8, -4.6), d("locker", -1.6, -4.6), d("locker", 1.6, -4.6), d("locker", 2.8, -4.6), d("locker", 4, -4.6),
      d("bench", -4.6, 0, 1.57), d("bench", 4.6, 0, 1.57), d("horn", 0, -4.4), d("diving_suit_stand", -5.2, 4.2, 0.8), d("lifebuoy", 5.2, -4.8), d("lamp_warm", 0, 0), d("rug", 0, 0)],
    spawn: { x: 0, y: 0, z: 2.5 }, finaleSpawn: { x: 0, y: 0, z: 0 }, lever: { x: 0, y: 0, z: -4.4 },
  };
  solids(level);
  return level;
}

// ───────────────────────── the floating harbour ─────────────────────────
/** Everything you can walk up to in the harbour: where it stands and how close you have to be. */
export const HARBOUR = {
  half: { x: 14, z: 9 },
  office: { x: -10, z: -6.6, r: 2.6 }, till: { x: -0.6, z: -6.4, r: 1.9 }, wardrobe: { x: 4.6, z: -7.4, r: 2.2 }, press: { x: 9.8, z: -6.8, r: 2.4 }, board: { x: 13.3, z: -1.5, r: 2.4 },
  shelf: [0, 1, 2, 3, 4].map((i) => ({ x: -6.2 + i * 0.9, y: 1.12, z: -7.5 })),
  hoop: { x: 3.4, y: 2.55, z: 7.6, r: 0.42 }, horn: { x: 5.4, z: 7.9 },
  trampoline: { x0: -4.6, x1: -2.4, z0: 4.6, z1: 6.8, y0: 0, y1: 0.9 },
  seesaw: { x: 0.2, z: 5.4, half: 1.7 },
  boat: { x0: 8, x1: 12.4, z0: 9.2, z1: 11.6 },
  crate: { x: 0.9, z: -5.9 },
} as const;
export const inBoat = (x: number, z: number) => x > HARBOUR.boat.x0 && x < HARBOUR.boat.x1 && z > HARBOUR.boat.z0 - 0.1 && z < HARBOUR.boat.z1;

export function harbourLevel(section = 0): Level {
  const { x: hx, z: hz } = HARBOUR.half, b = HARBOUR.boat, t = HARBOUR.trampoline, s = HARBOUR.seesaw;
  const wall = (x0: number, x1: number, z0: number, z1: number, h = 2.4, y = 0): Box => ({ x0, x1, z0, z1, y0: y, y1: y + h });
  const walls: Box[] = [
    wall(-hx - 0.5, -hx, -hz, hz), wall(hx, hx + 0.5, -hz, hz), wall(-hx, hx, -hz - 0.5, -hz),
    wall(-hx, b.x0 + 1, hz, hz + 0.3), wall(b.x1 - 1, hx, hz, hz + 0.3), // the gap is the gangway
    wall(b.x0 - 0.3, b.x0, hz + 0.2, b.z1 + 0.3), wall(b.x1, b.x1 + 0.3, hz + 0.2, b.z1 + 0.3), wall(b.x0, b.x1, b.z1, b.z1 + 0.3),
    wall(-9.6, -8, 6.0, 6.2, 3), wall(-9.6, -8, 7.8, 8, 3), // sides of the slide tower
  ];
  const d = (model: string, x: number, z: number, rot = 0, y = 0): Decor => ({ model, x, y, z, rot });
  const steps = [0, 1, 2, 3].map((i) => ({ x0: -8 + (3 - i) * 0.6, x1: -7.4 + (3 - i) * 0.6, z0: 6.2, z1: 7.8, y: 0.4 * (i + 1) }));
  const level: Level = {
    platforms: [
      { x0: -hx, x1: hx, z0: -hz, z1: hz + 0.4, y: 0 }, { x0: b.x0, x1: b.x1, z0: hz + 0.2, z1: b.z1, y: 0.05 }, ...steps, { x0: -9.6, x1: -8, z0: 6.2, z1: 7.8, y: 2 },
      { x0: t.x0, x1: t.x1, z0: t.z0, z1: t.z1, y: 0.42 }, { x0: s.x - s.half, x1: s.x + s.half, z0: s.z - 0.35, z1: s.z + 0.35, y: 0.4 },
    ],
    ramps: [{ x0: -13, x1: -9.6, z0: 6.2, z1: 7.8, y0: 0, y1: 2 }], walls,
    tables: [], chores: [], modules: [{ id: "harbour", floor: "floor_harbour", deck: 0, x: 0, y: 0 }],
    decor: [
      d("office", HARBOUR.office.x, -7.4), d("shop_shelf", -4.4, -7.9), d("shop_till", HARBOUR.till.x, -7.3), d("wardrobe", HARBOUR.wardrobe.x, -8.2), d("mirror", 6.6, -8.4), d("pawn_press", HARBOUR.press.x, -7.7),
      d("notice_board", 13.5, HARBOUR.board.z), d("hoop", HARBOUR.hoop.x, 8.2), d("horn", HARBOUR.horn.x, HARBOUR.horn.z, Math.PI), d("slide", 0, 0), d("trampoline", (t.x0 + t.x1) / 2, (t.z0 + t.z1) / 2),
      d("harbour_lamp", -7, 0), d("harbour_lamp", 1.4, 8.3), d("harbour_lamp", 7, 0), d("harbour_lamp", -11, 3), d("harbour_lamp", 11.6, 6),
      d("barrel", -13, -3.4), d("crate", -13, -2.2, 0.3), d("rope_coil", 12.8, 7.6), d("lifebuoy", 2.6, -8.7), d("anchor", 13, 3.4, 1.57), d("palm", -13, 2.6), d("palm", 12.9, -7.4),
    ],
    section, lift: { x: 0, y: 0, z: 0 }, bell: { x: 0, y: 0, z: 0 }, bounce: [{ ...t }],
    spawn: { x: 0, y: 0, z: 0 }, finaleSpawn: { x: 0, y: 0, z: 0 }, lever: { x: 0, y: 0, z: 0 },
  };
  solids(level);
  return level;
}
