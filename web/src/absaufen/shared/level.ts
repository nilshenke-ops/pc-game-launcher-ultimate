// The ship: three decks on a 4 m grid plus the captain's hall for the finale. The server picks the
// module order per run from a seed; client and server build identical geometry from that seed.
import type { ChoreId, GameId } from "./balance";

export const DECK_HEIGHT = 3.4;
export const DECK_X = 18;      // decks span x in [-18, 18]
export const DECK_Z = 8;       // open floor spans z in [-8, 8]
export const STAIR_Z = 11;     // stair galleries span |z| in [8, 11]
export const MODULE = 12;
export const FINALE_Y = 14;    // the captain's hall sits above the ship

export interface Box { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }
export interface Platform { x0: number; x1: number; z0: number; z1: number; y: number }
export interface Ramp { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number } // rises along +x from y0 to y1
export interface TableSpot { game: GameId; x: number; y: number; z: number; rot: number; deck: number }
export interface ChoreSpot { id: string; kind: ChoreId; x: number; y: number; z: number; deck: number }
export interface Decor { model: string; x: number; y: number; z: number; rot: number }
export interface Level {
  platforms: Platform[]; ramps: Ramp[]; walls: Box[];
  tables: TableSpot[]; chores: ChoreSpot[]; decor: Decor[];
  modules: { id: string; deck: number; x: number; y: number }[];
  spawn: { x: number; y: number; z: number };
  finaleSpawn: { x: number; y: number; z: number };
  lever: { x: number; y: number; z: number };
}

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

interface ModuleDef { id: string; games: GameId[]; chores: ChoreId[]; decor: [string, number, number, number?][] }
// Ten room modules, 12 × 16 m each. Coordinates are relative to the module centre.
const DECKS: ModuleDef[][] = [
  [ // lower deck: engine room, cheap games
    { id: "boiler_room", games: ["slots"], chores: ["leak"], decor: [["pipe_rack", -4, -7], ["boiler_tank", 4, -5.6], ["coal_pile", -4.6, 5.6], ["valve_wheel", 0, -7.7], ["barrel", 4.6, 5.8], ["barrel", 3.7, 6.4], ["crate", -2.6, 6.6], ["lamp_red", 0, 0]] },
    { id: "crab_dock", games: ["crabs"], chores: ["crabfeed"], decor: [["crate", -4.4, -6], ["crate", -3.3, -6.3, 0.4], ["net_pile", 4.3, -5.8], ["anchor", -4.6, 4.6], ["rope_coil", 4.6, 5.4], ["bucket", 2.6, -6.4], ["lamp_red", 0, 0], ["sea_chest", 0, 7]] },
    { id: "pump_room", games: [], chores: ["leak", "bottles"], decor: [["pump", 0, -4], ["pump", 3.6, 3.6, 1.6], ["pipe_rack", 4, -7], ["gauge_panel", -4.5, -7.4], ["toolbox", -4, 4.5], ["barrel", -4.8, 6.2], ["lamp_red", 0, 0], ["mop", 4.8, 6.8]] },
  ],
  [ // promenade: portholes, wood, palms
    { id: "boiler_bar", games: ["boiler"], chores: ["porthole"], decor: [["bar_counter", 0, -6.2], ["stool", -1.6, -5], ["stool", 0, -5], ["stool", 1.6, -5], ["palm", -4.9, -6.6], ["palm", 4.9, -6.6], ["deck_chair", -4, 5.2, 2.6], ["lamp_warm", 0, 0]] },
    { id: "dice_lounge", games: ["dice"], chores: ["bottles"], decor: [["sofa", -3.8, -6.6], ["side_table", -1.6, -6.4], ["palm", 4.9, 6.4], ["globe", 4.2, -6.2], ["gramophone", -4.6, 5.8], ["rug", 0, 0], ["lamp_warm", 0, 0], ["umbrella_stand", 1.8, -7]] },
    { id: "chest_cabin", games: ["chests"], chores: ["porthole"], decor: [["sea_chest", -4.4, -6.4], ["sea_chest", 4.4, -6.4, 0.3], ["treasure_pile", 0, -6.8], ["ship_wheel", -4.6, 5.6], ["telescope", 4.4, 5.4, 2.4], ["rope_coil", -2.4, 6.6], ["lamp_warm", 0, 0], ["lifebuoy", 2.4, -7.6]] },
  ],
  [ // ballroom: chandeliers, stage, velvet
    { id: "cannon_stage", games: ["cannon"], chores: [], decor: [["stage", 0, -6], ["curtain", -4.6, -7.4], ["curtain", 4.6, -7.4], ["music_stand", -3.6, -5], ["double_bass", 3.8, -5.4], ["velvet_rope", -3, 4.6], ["velvet_rope", 3, 4.6], ["chandelier", 0, 0]] },
    { id: "card_salon", games: ["blackjack"], chores: ["bottles"], decor: [["fish_tank", -4.4, -6.8], ["armchair", 4.2, -5.8, -0.6], ["armchair", -4.2, 5.6, 2.4], ["column", -5.4, -7.4], ["column", 5.4, -7.4], ["vase", 4.8, 6.6], ["chandelier", 0, 0], ["piano", 3.6, 5.6, 3.1]] },
    { id: "grand_hall", games: ["allin"], chores: [], decor: [["column", -5.4, -7.4], ["column", 5.4, -7.4], ["clock", 0, -7.5], ["buffet", -3.4, -6.6], ["champagne_tower", 3.6, -6.4], ["rug", 0, 0], ["chandelier", 0, 0], ["ship_bell", 4.8, 6.4]] },
  ],
];
const FINALE_DECOR: [string, number, number, number?][] = [
  ["column", -7, -7], ["column", 7, -7], ["column", -7, 7], ["column", 7, 7], ["ship_wheel", 0, -7], ["chandelier", 0, 0],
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
  ship_bell: [0.5, 0.3], locker: [0.5, 0.36], bench: [1.1, 0.27], horn: [0.36, 0.36], diving_suit_stand: [0.38, 0.38],
};
const TABLE_SOLID: Record<GameId, [number, number, number]> = { // half width, half depth, z offset
  boiler: [1.24, 0.72, 0], cannon: [1.25, 1.0, 0.12], slots: [1.0, 0.55, 0], crabs: [1.75, 0.9, 0],
  allin: [1.05, 1.05, 0], dice: [1.1, 1.1, 0], chests: [1.7, 0.65, 0], blackjack: [1.5, 0.85, 0],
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

export function buildLevel(seed: number): Level {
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

  for (let deck = 0; deck < 3; deck++) {
    const y = deck * DECK_HEIGHT;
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

    const order = shuffled(DECKS[deck], rnd);
    order.forEach((m, i) => {
      const cx = -DECK_X + MODULE / 2 + i * MODULE;
      modules.push({ id: m.id, deck, x: cx, y });
      for (const g of m.games) tables.push({ game: g, x: cx, y, z: 0.5, rot: 0, deck });
      m.chores.forEach((kind, k) => chores.push(kind === "porthole" || kind === "leak"
        ? { id: `${m.id}_${kind}`, kind, x: cx * 1.25, y, z: -HULL_Z, deck }
        : { id: `${m.id}_${kind}`, kind, x: cx + (k ? 3 : -3), y, z: 4.07, deck }));
      for (const [model, dx, dz, rot] of m.decor) decor.push({ model, x: cx + dx, y, z: dz, rot: rot ?? 0 });
      // Partition walls between modules with a wide doorway at fixed door points (z = -4 … 4).
      if (i > 0) {
        const x = cx - MODULE / 2;
        wall(x - 0.2, x + 0.2, -DECK_Z, -3, y, DECK_HEIGHT - 0.3);
        wall(x - 0.2, x + 0.2, 3, DECK_Z - 0.6, y, DECK_HEIGHT - 0.3);
      }
    });
  }

  // Captain's hall (finale only): a glass-domed square far above the ship.
  platforms.push({ x0: -9, x1: 9, z0: -9, z1: 9, y: FINALE_Y });
  wall(-9.5, -9, -9, 9, FINALE_Y, 3); wall(9, 9.5, -9, 9, FINALE_Y, 3);
  wall(-9, 9, -9.5, -9, FINALE_Y, 3); wall(-9, 9, 9, 9.5, FINALE_Y, 3);
  for (const [model, x, z, rot] of FINALE_DECOR) decor.push({ model, x, y: FINALE_Y, z, rot: rot ?? 0 });

  const promenade = modules.find((m) => m.deck === 1 && m.x === 0)!;
  // the ballroom stage is a low step you can climb
  for (const d of decor) if (d.model === "stage") platforms.push({ x0: d.x - 2.6, x1: d.x + 2.6, z0: d.z - 1.1, z1: d.z + 1.2, y: d.y + 0.34 });
  solids({ decor, tables, walls });
  return {
    platforms, ramps, walls, tables, chores, decor, modules,
    spawn: { x: promenade.x, y: DECK_HEIGHT, z: 4.5 },
    finaleSpawn: { x: 0, y: FINALE_Y, z: 4 },
    lever: { x: 0, y: FINALE_Y, z: -2 },
  };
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
    tables: [], chores: [], modules: [{ id: "locker_room", deck: 0, x: 0, y: 0 }],
    decor: [d("locker", -4, -4.6), d("locker", -2.8, -4.6), d("locker", -1.6, -4.6), d("locker", 1.6, -4.6), d("locker", 2.8, -4.6), d("locker", 4, -4.6),
      d("bench", -4.6, 0, 1.57), d("bench", 4.6, 0, 1.57), d("horn", 0, -4.4), d("diving_suit_stand", -5.2, 4.2, 0.8), d("lifebuoy", 5.2, -4.8), d("lamp_warm", 0, 0), d("rug", 0, 0)],
    spawn: { x: 0, y: 0, z: 2.5 }, finaleSpawn: { x: 0, y: 0, z: 0 }, lever: { x: 0, y: 0, z: -4.4 },
  };
  solids(level);
  return level;
}
