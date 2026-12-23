// The maps: ground raster of 1 m cells plus free solids above it (see world.ts), and what the bots know about each place.
import type { Mat, Solid } from "./world";
export { World, topOf } from "./world";
export type { Mat, Solid, TraceHit } from "./world";
import type { World } from "./world";
import type { Way } from "./nav";
export interface Cell { top: number; mat: Mat; ch: string }
/** Which house of the town a wall cell belongs to: blocks of about 9 × 11 m with staggered seams. The client builds its houses from the same rule. */
export function house(x: number, z: number) { const row = Math.floor((z + 3) / 11), r = Math.abs(Math.sin(row * 91.7 + 3.1) * 7919) % 1, col = Math.floor((x + r * 8) / 9), id = Math.floor(Math.abs(Math.sin(row * 127.1 + col * 311.7 + 1.7) * 43758.5453) % 1 * 4096); return { key: row * 100 + col, id, top: [5.5, 6.2, 6.9, 7.8][id & 3] }; }
/** Turns a drawn grid into cells; every house gets its own height. */
const toCells = (grid: string[][]) => grid.flatMap((row, z) => row.map((ch, x): Cell => { const c = LEGEND[ch] ?? LEGEND["#"]; return c.ch === "#" ? { ...c, top: house(x, z).top } : c; }));
export interface Rect { x0: number; z0: number; x1: number; z1: number }
export type MapId = "siel" | "werft";
/** A place; y only where several storeys lie above each other. */
export interface Pt { x: number; z: number; y?: number }
export interface MapDef {
  id: MapId; name: string; w: number; d: number; cells: Cell[]; /** Everything above the ground: walls, floors, roofs, bridges, stairs. */ solids?: Solid[];
  spawns: [Pt[], Pt[]]; // [defence, attack]
  sites: { id: "A" | "B"; rect: Rect; center: Pt; y?: number }[];
  zones: { name: string; en: string; rect: Rect; /** Only between these heights. */ y0?: number; y1?: number; /** Under a roof. */ inside?: boolean }[];
  flood: Rect[]; floodTop: number;
  nadeSpots: { site: "A" | "B"; from: Pt; to: Pt; kind: "nebel" | "blitz" }[];
  holds: { site: "A" | "B" | "mid"; x: number; z: number; y?: number; look: Pt }[];
  ladders: { x: number; z: number; top: number; face: number; base?: number }[];
  /** Bot knowledge: three ways into each site, waiting spots on it, after-plant positions, places worth roaming, where a pushing defender goes. */
  lanes: Record<"A" | "B", Pt[][]>; siteSpots: Record<"A" | "B", Pt[]>; postplant: Record<"A" | "B", (Pt & { look: Pt })[]>; roam: Pt[]; push: Pt[];
  /** Point the attackers face when a round starts. */
  aim: Pt;
}

const LEGEND: Record<string, Cell> = {
  "#": { top: 5.5, mat: "concrete", ch: "#" }, W: { top: 3.2, mat: "wood", ch: "W" }, M: { top: 3.2, mat: "metal", ch: "M" },
  ".": { top: 0, mat: "concrete", ch: "." }, A: { top: 0, mat: "concrete", ch: "A" }, B: { top: 0, mat: "concrete", ch: "B" },
  "~": { top: -0.5, mat: "concrete", ch: "~" }, c: { top: 1.0, mat: "wood", ch: "c" }, C: { top: 2.6, mat: "metal", ch: "C" },
  o: { top: 1.1, mat: "metal", ch: "o" }, s: { top: 0.5, mat: "grate", ch: "s" }, h: { top: 1.0, mat: "grate", ch: "h" },
  w: { top: 1.6, mat: "rail", ch: "w" }, b: { top: -1.2, mat: "water", ch: "b" }, L: { top: 0, mat: "metal", ch: "L" }, P: { top: 2.0, mat: "metal", ch: "P" }, g: { top: 0, mat: "concrete", ch: "g" }, H: { top: 4.2, mat: "metal", ch: "H" },
};

export function buildSiel(): MapDef {
  const w = 80, d = 104, grid: string[][] = Array.from({ length: d }, () => Array(w).fill("#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (x >= 0 && z >= 0 && x < w && z < d) grid[z][x] = ch; };
  // defence base and the back corridor that links both stations
  R(30, 2, 50, 12, "."); R(14, 4, 66, 10, ".");
  R(34, 6, 36, 8, "c"); R(45, 6, 47, 8, "c");
  // station A – pump hall with a catwalk along the west wall
  R(4, 12, 28, 34, "."); R(10, 16, 22, 28, "A");
  R(14, 10, 18, 12, "."); R(28, 20, 30, 24, "."); R(6, 34, 10, 36, ".");
  R(12, 19, 14, 21, "P"); R(18, 24, 20, 26, "P"); R(23, 14, 26, 16, "C"); R(15, 30, 17, 32, "c"); R(22, 29, 24, 30, "o");
  R(4, 13, 7, 31, "h"); R(4, 31, 7, 33, "s"); R(7, 22, 8, 23, "s"); R(25, 26, 27, 28, "c");
  // station B – dry dock with boats on blocks and a crane foot
  R(52, 12, 76, 38, "."); R(56, 18, 70, 30, "B");
  R(60, 10, 64, 12, "."); R(50, 22, 52, 26, "."); R(66, 38, 72, 40, ".");
  R(57, 15, 62, 17, "C"); R(62, 15, 63, 16, "L"); R(65, 27, 72, 29, "C"); R(73, 19, 76, 22, "C"); R(54, 32, 56, 34, "c"); R(61, 22, 63, 24, "c"); R(68, 20, 69, 21, "o"); R(53, 25, 54, 26, "o");
  // Schleusenplatz (mid square) between the stations
  R(30, 14, 50, 30, "."); R(36, 12, 44, 14, "."); R(38, 18, 42, 20, "C"); R(33, 25, 35, 27, "c"); R(45, 16, 47, 17, "o");
  // Schleusenhaus (lock house) – raised floor inside, wooden partition
  R(32, 32, 48, 52, "."); R(38, 30, 42, 32, "."); R(38, 52, 42, 54, ".");
  R(33, 44, 38, 51, "h"); R(38, 47, 39, 50, "s"); R(40, 40, 47, 41, "W"); R(43, 40, 44, 41, "."); R(34, 34, 36, 36, "c"); R(45, 35, 47, 37, "o");
  // Pier: from the lock house west door past the basin to the quay
  R(10, 36, 32, 39, "."); R(30, 40, 32, 43, "."); R(20, 36, 22, 37, "c");
  // Kaimauer (quay wall) – long, open lane next to the harbour basin
  R(2, 36, 11, 92, "."); R(11, 40, 27, 84, "b"); R(11, 40, 12, 84, "w"); R(11, 40, 27, 41, "w"); R(11, 83, 27, 84, "w"); R(26, 40, 27, 84, "w"); R(4, 52, 6, 54, "c"); R(7, 66, 9, 68, "o"); R(3, 76, 5, 78, "c");
  // Spülkanal (flush channel, floods) and the underpass from the lock house
  R(66, 40, 72, 88, "~"); R(48, 45, 66, 49, "~"); R(57, 45, 58, 46, "o");
  // Gasse from the attackers' yard to the lock house
  R(38, 54, 42, 88, "."); R(36, 64, 44, 70, "."); R(36, 66, 38, 68, "c");
  // attackers' yard (south)
  R(2, 88, 78, 94, "."); R(14, 94, 66, 101, "."); R(22, 90, 24, 92, "c"); R(56, 90, 58, 92, "c"); R(66, 88, 72, 89, "~");
  const cells = toCells(grid);
  const pts = (x0: number, z0: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx + 0.5, z: z0 + 0.5 }));
  const B = (l: [number, number][]) => l.map(([x, z]) => ({ x, z }));
  return {
    id: "siel", name: "Siel", w, d, cells, aim: { x: 40, z: 84 },
    lanes: {
      A: [B([[6, 80], [6, 50], [8, 37]]), B([[40, 78], [40, 50], [34, 40], [20, 37], [8, 36]]), B([[40, 78], [40, 50], [40, 33], [34, 22], [29, 22]])],
      B: [B([[69, 86], [69, 52], [69, 40]]), B([[40, 78], [44, 48], [57, 47], [68, 44], [69, 39]]), B([[40, 78], [40, 50], [40, 33], [46, 24], [51, 24]])],
    },
    siteSpots: { A: B([[12.5, 22.5], [16.5, 18.5], [19.5, 26.5], [14.5, 26.5]]), B: B([[60.5, 20.5], [64.5, 25.5], [67.5, 21.5], [58.5, 27.5]]) },
    postplant: {
      A: [{ x: 24.5, z: 31.5, look: { x: 16, z: 14 } }, { x: 8.5, z: 37.5, look: { x: 14, z: 22 } }, { x: 21.5, z: 29.5, look: { x: 28, z: 22 } }, { x: 17.5, z: 12.5, look: { x: 15, z: 22 } }],
      B: [{ x: 69.5, z: 41.5, look: { x: 63, z: 24 } }, { x: 74.5, z: 33.5, look: { x: 60, z: 14 } }, { x: 54.5, z: 30.5, look: { x: 51, z: 24 } }, { x: 66.5, z: 36.5, look: { x: 62, z: 11 } }],
    },
    roam: B([[40.5, 44.5], [6.5, 60.5], [40.5, 70.5], [20.5, 37.5], [56.5, 47.5]]), push: B([[40.5, 33.5], [40.5, 45.5]]),
    spawns: [[...pts(34, 4, 5, 3)], [...pts(32, 96, 5, 4)]],
    sites: [{ id: "A", rect: { x0: 10, z0: 16, x1: 22, z1: 28 }, center: { x: 16, z: 22 } }, { id: "B", rect: { x0: 56, z0: 18, x1: 70, z1: 30 }, center: { x: 63, z: 24 } }],
    zones: [
      { name: "Pumpenhalle (A)", en: "Pump hall (A)", rect: { x0: 4, z0: 12, x1: 28, z1: 34 } },
      { name: "Trockendock (B)", en: "Dry dock (B)", rect: { x0: 52, z0: 12, x1: 76, z1: 40 } },
      { name: "Schleusenplatz", en: "Lock square", rect: { x0: 28, z0: 12, x1: 52, z1: 30 } },
      { name: "Schleusenhaus", en: "Lock house", rect: { x0: 32, z0: 30, x1: 48, z1: 54 } },
      { name: "Pier", en: "Pier", rect: { x0: 10, z0: 36, x1: 32, z1: 44 } },
      { name: "Kaimauer", en: "Quay wall", rect: { x0: 0, z0: 34, x1: 11, z1: 88 } },
      { name: "Hafenbecken", en: "Harbour basin", rect: { x0: 11, z0: 40, x1: 27, z1: 84 } },
      { name: "Unterführung", en: "Underpass", rect: { x0: 48, z0: 44, x1: 66, z1: 50 } },
      { name: "Spülkanal", en: "Flush channel", rect: { x0: 66, z0: 40, x1: 72, z1: 88 } },
      { name: "Gasse", en: "Alley", rect: { x0: 34, z0: 54, x1: 46, z1: 88 } },
      { name: "Verbindungsgang", en: "Back corridor", rect: { x0: 12, z0: 3, x1: 68, z1: 12 } },
      { name: "Brandungslager", en: "Raiders' yard", rect: { x0: 0, z0: 88, x1: 80, z1: 104 } },
    ],
    flood: [{ x0: 66, z0: 40, x1: 72, z1: 89 }, { x0: 48, z0: 45, x1: 66, z1: 49 }], floodTop: -0.5 + 0.45,
    nadeSpots: [
      { site: "A", from: { x: 8, z: 40 }, to: { x: 8, z: 32 }, kind: "nebel" }, { site: "A", from: { x: 31, z: 38 }, to: { x: 26, z: 25 }, kind: "nebel" },
      { site: "A", from: { x: 7, z: 38 }, to: { x: 12, z: 26 }, kind: "blitz" },
      { site: "B", from: { x: 69, z: 44 }, to: { x: 69, z: 34 }, kind: "nebel" }, { site: "B", from: { x: 69, z: 46 }, to: { x: 64, z: 30 }, kind: "blitz" },
      { site: "B", from: { x: 40, z: 31 }, to: { x: 51, z: 24 }, kind: "nebel" },
    ],
    holds: [
      { site: "A", x: 14.5, z: 14.5, look: { x: 8, z: 34 } }, { site: "A", x: 24.5, z: 18.5, look: { x: 29, z: 22 } }, { site: "A", x: 5.5, z: 20.5, look: { x: 8, z: 34 } },
      { site: "B", x: 66.5, z: 14.5, look: { x: 69, z: 39 } }, { site: "B", x: 58.5, z: 31.5, look: { x: 51, z: 24 } }, { site: "B", x: 74.5, z: 34.5, look: { x: 69, z: 39 } },
      { site: "mid", x: 40.5, z: 15.5, look: { x: 40, z: 31 } }, { site: "mid", x: 31.5, z: 16.5, look: { x: 40, z: 31 } },
    ],
    ladders: [{ x: 62, z: 15, top: 2.6, face: -1 }],
  };
}

/** „Werft": shipyard with a hull in the dock, a slipway in the middle and a sail loft between two lanes. */
export function buildWerft(): MapDef {
  const w = 84, d = 102, grid: string[][] = Array.from({ length: d }, () => Array(w).fill("#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  // defence base with the passage behind both sites
  R(30, 3, 54, 12, "."); R(12, 5, 72, 10, "."); R(34, 8, 36, 10, "c"); R(48, 8, 50, 10, "c");
  // site A – shipbuilding hall
  R(4, 12, 30, 38, "."); R(10, 17, 23, 29, "A"); R(14, 10, 18, 12, "."); R(30, 23, 33, 26, "."); R(8, 38, 13, 42, ".");
  R(15, 21, 17, 23, "c"); R(25, 14, 28, 16, "C"); R(5, 31, 7, 33, "c"); R(24, 30, 26, 31, "o"); R(26, 27, 28, 29, "c"); R(4, 14, 7, 26, "h"); R(4, 26, 7, 28, "s"); R(18, 33, 22, 35, "C");
  // site B – crane yard
  R(54, 12, 80, 38, "."); R(60, 17, 74, 29, "B"); R(66, 10, 70, 12, "."); R(51, 23, 54, 26, "."); R(71, 38, 76, 42, ".");
  R(64, 14, 69, 16, "C"); R(77, 20, 80, 24, "C"); R(63, 21, 65, 23, "c"); R(69, 25, 71, 27, "c"); R(57, 31, 59, 32, "o"); R(63, 32, 68, 34, "C"); R(75, 14, 77, 16, "c");
  // slipway (mid)
  R(33, 14, 51, 34, "."); R(40, 12, 44, 14, "."); R(39, 34, 45, 42, "."); R(40, 21, 44, 25, "C"); R(35, 17, 37, 19, "c"); R(47, 29, 49, 30, "o"); R(34, 30, 36, 32, "c");
  // cross street
  R(4, 42, 80, 48, "."); R(13, 48, 34, 50, "."); R(26, 42, 27, 45, "W"); R(56, 45, 57, 48, "W"); R(16, 45, 18, 47, "c"); R(62, 43, 64, 45, "c"); R(40, 44, 45, 46, "C"); R(8, 44, 12, 46, "C");
  // dock: quay, basin and the hull (its cells follow the pointed bow)
  R(4, 48, 13, 88, "."); R(13, 50, 34, 76, "b"); R(13, 50, 14, 76, "w"); R(13, 50, 34, 51, "w"); R(13, 75, 34, 76, "w"); R(33, 50, 34, 76, "w"); R(6, 56, 8, 58, "c"); R(10, 68, 12, 70, "o"); R(4, 74, 6, 76, "c");
  for (let z = 53; z < 73; z++) { const half = Math.min(4, 1 + (z - 53)); R(23 - half, z, 23 + half, z + 1, "H"); }
  // boiler alley
  R(40, 48, 45, 88, "."); R(38, 58, 47, 66, "."); R(38, 60, 40, 62, "c");
  // sail loft between alley and channel
  R(50, 54, 68, 72, "."); R(47, 60, 50, 64, "."); R(68, 60, 71, 64, "."); R(58, 54, 59, 60, "W"); R(58, 65, 59, 72, "W"); R(53, 56, 55, 58, "c"); R(63, 67, 65, 69, "c"); R(64, 57, 65, 58, "o");
  // flood channel
  R(71, 48, 77, 89, "~"); R(75, 56, 76, 57, "o");
  // attackers' yard
  R(2, 88, 82, 95, "."); R(71, 88, 77, 89, "~"); R(16, 95, 68, 100, "."); R(24, 90, 26, 92, "c"); R(58, 90, 60, 92, "c");
  const cells = toCells(grid);
  const pts = (x0: number, z0: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx + 0.5, z: z0 + 0.5 })), P = (l: [number, number][]) => l.map(([x, z]) => ({ x, z }));
  return {
    id: "werft", name: "Werft", w, d, cells, aim: { x: 42, z: 84 },
    spawns: [pts(36, 5, 5, 3), pts(34, 96, 5, 4)],
    sites: [{ id: "A", rect: { x0: 10, z0: 17, x1: 23, z1: 29 }, center: { x: 16.5, z: 23 } }, { id: "B", rect: { x0: 60, z0: 17, x1: 74, z1: 29 }, center: { x: 67, z: 23 } }],
    zones: [
      { name: "Schiffbauhalle (A)", en: "Building hall (A)", rect: { x0: 4, z0: 12, x1: 30, z1: 42 } }, { name: "Kranhof (B)", en: "Crane yard (B)", rect: { x0: 54, z0: 12, x1: 80, z1: 42 } },
      { name: "Helling", en: "Slipway", rect: { x0: 30, z0: 12, x1: 54, z1: 42 } }, { name: "Querstraße", en: "Cross street", rect: { x0: 4, z0: 42, x1: 80, z1: 50 } },
      { name: "Dockkai", en: "Dock quay", rect: { x0: 4, z0: 50, x1: 13, z1: 88 } }, { name: "Trockendock", en: "Dry dock", rect: { x0: 13, z0: 50, x1: 34, z1: 76 } },
      { name: "Kesselgasse", en: "Boiler alley", rect: { x0: 38, z0: 50, x1: 47, z1: 88 } }, { name: "Segelhaus", en: "Sail loft", rect: { x0: 47, z0: 54, x1: 71, z1: 72 } },
      { name: "Flutrinne", en: "Flood channel", rect: { x0: 71, z0: 48, x1: 77, z1: 89 } }, { name: "Werftleitung", en: "Yard office", rect: { x0: 12, z0: 3, x1: 72, z1: 12 } },
      { name: "Brandungslager", en: "Raiders' yard", rect: { x0: 0, z0: 88, x1: 84, z1: 102 } },
    ],
    flood: [{ x0: 71, z0: 48, x1: 77, z1: 89 }], floodTop: -0.05,
    nadeSpots: [
      { site: "A", from: { x: 10, z: 42 }, to: { x: 10, z: 34 }, kind: "nebel" }, { site: "A", from: { x: 40, z: 30 }, to: { x: 30, z: 24 }, kind: "nebel" }, { site: "A", from: { x: 10, z: 43 }, to: { x: 13, z: 28 }, kind: "blitz" },
      { site: "B", from: { x: 73, z: 42 }, to: { x: 73, z: 34 }, kind: "nebel" }, { site: "B", from: { x: 73, z: 43 }, to: { x: 70, z: 29 }, kind: "blitz" }, { site: "B", from: { x: 44, z: 31 }, to: { x: 53, z: 24 }, kind: "nebel" },
    ],
    holds: [
      { site: "A", x: 12.5, z: 14.5, look: { x: 10, z: 38 } }, { site: "A", x: 27.5, z: 30.5, look: { x: 31, z: 24.5 } }, { site: "A", x: 5.5, z: 20.5, look: { x: 10, z: 38 } },
      { site: "B", x: 69.5, z: 32.5, look: { x: 73, z: 40 } }, { site: "B", x: 58.5, z: 15.5, look: { x: 54, z: 25 } }, { site: "B", x: 78.5, z: 33.5, look: { x: 73, z: 40 } },
      { site: "mid", x: 46.5, z: 15.5, look: { x: 42, z: 35 } }, { site: "mid", x: 34.5, z: 15.5, look: { x: 41, z: 35 } },
    ],
    ladders: [{ x: 66, z: 16, top: 2.6, face: 1 }],
    lanes: {
      A: [P([[8, 86], [8, 52], [10, 40]]), P([[42, 84], [42, 51], [24, 47], [10, 41]]), P([[42, 84], [42, 50], [42, 36], [37, 27], [31, 24]])],
      B: [P([[73, 88], [73, 52], [73, 40]]), P([[42, 84], [45, 62], [58, 62], [69, 62], [73, 46], [73, 40]]), P([[42, 84], [42, 50], [42, 36], [47, 27], [52, 24]])],
    },
    siteSpots: { A: P([[12.5, 22.5], [16.5, 18.5], [20.5, 26.5], [13.5, 26.5]]), B: P([[61.5, 20.5], [66.5, 25.5], [71.5, 21.5], [62.5, 27.5]]) },
    postplant: {
      A: [{ x: 24.5, z: 33.5, look: { x: 16, z: 13 } }, { x: 10.5, z: 39.5, look: { x: 13, z: 22 } }, { x: 21.5, z: 31.5, look: { x: 31, z: 24 } }, { x: 6.5, z: 30.5, look: { x: 16, z: 13 } }],
      B: [{ x: 73.5, z: 40.5, look: { x: 67, z: 24 } }, { x: 78.5, z: 33.5, look: { x: 67, z: 13 } }, { x: 56.5, z: 33.5, look: { x: 53, z: 24 } }, { x: 70.5, z: 35.5, look: { x: 68, z: 12 } }],
    },
    roam: P([[36.5, 45.5], [8.5, 62.5], [42.5, 70.5], [22.5, 48.5], [62.5, 63.5], [73.5, 60.5]]), push: P([[42.5, 36.5], [42.5, 46.5]]),
  };
}
const built = new Map<MapId, MapDef>(), once = (id: MapId, f: () => MapDef) => () => { let m = built.get(id); if (!m) built.set(id, m = f()); return m; };
/** Every map is built once; matches only read it. */
export const MAPS: Record<MapId, () => MapDef> = { siel: once("siel", buildSiel), werft: once("werft", buildWerft) };
/** Way for the bots across all storeys (without heights: the lowest place there). */
export const findPath = (w: World, sx: number, sz: number, tx: number, tz: number, sy?: number, ty?: number): Way[] | null => w.nav.path(sx, sz, sy, tx, tz, ty);


