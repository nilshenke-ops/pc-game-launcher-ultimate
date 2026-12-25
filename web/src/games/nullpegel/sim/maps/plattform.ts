// „Plattform": a drilling rig in a storm. Two decks lie over each other: the drill floor (A) on top, the pump room (B) right below it.
// The attack lands on the southern living platform. West: pipe lane → west walk (low) → pipe cellar. Middle: ramp → high bridge → balcony, or below it the low bridge → south passage.
// East: ramp → crane bridge (high) → east deck. Stairs in the pipe cellar and in the generator hall join the decks. Nothing floods here, the sea is far below.
import { Kit, cover } from "../build";
import type { Cell, MapDef, Pt } from "../map";

const GROUND: Record<string, Cell> = { "#": { top: 0, mat: "metal", ch: "x" }, ".": { top: 0, mat: "metal", ch: "." }, B: { top: 0, mat: "metal", ch: "B" }, "~": { top: -12, mat: "water", ch: "b" } };
/** Height of the upper deck. */
export const DECK = 3.6;

export function buildPlattform(): MapDef {
  const w = 80, d = 98, U = DECK, T = 0.25, L = U - T, grid: string[][] = Array.from({ length: d }, () => Array.from({ length: w }, () => "~"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), deck = (x0: number, z0: number, x1: number, z1: number) => k.box(x0, z0, x1, z1, L, U, "metal", "deckplate"), cont = (x0: number, z0: number, x1: number, z1: number, y = 0, h = 2.5) => k.box(x0, z0, x1, z1, y, y + h, "metal", "container"), kit = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0, look = "skid") => k.box(x0, z0, x1, z1, y, y + h, "metal", look);

  // ---------- ground: two platforms on legs, the sea between them ----------
  R(8, 3, 72, 44, "."); R(32, 18, 46, 31, "B"); R(8, 56, 72, 94, "#");
  R(8, 84, 72, 94, "."); R(16, 82, 32, 84, "."); R(8, 56, 16, 84, "."); R(16, 60, 32, 82, "."); R(32, 56, 46, 84, "."); R(46, 62, 64, 84, "."); R(64, 56, 72, 84, ".");

  // ---------- north platform, lower deck ----------
  const RIB = "module";
  k.wall(8, 14, 72, 14, 0, L, "metal", RIB, [[18, 21, 0, 2.5], [61, 64, 0, 2.5]]).wall(8, 36, 72, 36, 0, L, "metal", RIB, [[12, 16, 0, 2.6], [44, 47, 0, 2.5], [60, 64, 0, 2.6]])
    .wall(8, 14, 8, 44, 0, L, "metal", RIB, [[17, 19, 1.2, 2.4], [39, 41, 1.2, 2.4]]).wall(72, 14, 72, 44, 0, L, "metal", RIB, [[20, 22, 1.2, 2.4], [39, 41, 1.2, 2.4]])
    .wall(28, 14, 28, 36, 0, L, "metal", RIB, [[21, 25, 0, 2.6]]).wall(52, 14, 52, 36, 0, L, "metal", RIB, [[25, 29, 0, 2.6]]).wall(8, 44, 72, 44, 0, L, "metal", RIB, [[10, 14, 0, 2.7], [37, 43, 0, 2.7], [24, 26, 1.2, 2.4], [54, 56, 1.2, 2.4]]);
  // yard of the defence
  k.rail(8, 3, 72, 3, 0).rail(8, 3, 8, 14, 0).rail(72, 3, 72, 14, 0); cont(32, 9, 38, 11.4); k.box(43, 9.6, 48, 11.2, 0, 1.4, "metal", "lifeboat"); k.crate(29, 4.4, 31, 6.4).cask(50.4, 4.4).cask(51.4, 4.4);
  // pump room (B)
  kit(35, 20.4, 38, 22.4, 1.25, 0, "pumpset"); kit(41, 26.4, 44, 28.4, 1.25, 0, "pumpset"); k.box(47.6, 15.4, 50.4, 18.2, 0, L, "metal", "tank").box(29.6, 31.4, 32, 33.8, 0, L, "metal", "tank"); k.crate(30, 16, 32, 18).crate(48.4, 32.4, 50.4, 34.4).cask(46.4, 24).cask(33, 28.6); kit(38.4, 32.4, 42.4, 33.6, 1.2, 0, "manifold");
  // pipe cellar with its stairs
  k.ramp(10, 23, 13, 30, "z", U, 0, "metal", "gridstairs", 0); kit(15.4, 16, 17, 21, 1.2, 0, "pipestack"); k.box(21.4, 28.4, 24.4, 31.4, 0, L, "metal", "tank").crate(25.4, 16, 27.4, 18).cask(18, 33.6).cask(19, 33.6); kit(16.6, 25, 20, 26.4, 1.25, 0, "manifold");
  // generator hall with its stairs
  k.ramp(67, 23, 70, 30, "z", U, 0, "metal", "gridstairs", 0); kit(56.4, 17, 59, 21.6, 1.9, 0, "generator"); kit(61.4, 17, 64, 21.6, 1.9, 0, "generator"); kit(56.6, 29.6, 59.2, 34, 1.9, 0, "generator"); k.crate(62.4, 27, 64.4, 29).cask(70.4, 33).cask(70.4, 34);
  for (const x of [10, 13, 67, 70]) k.slopeRail("z", x, 23, 30, U, 0); // nobody squeezes out sideways below the edge of the deck
  // south passage
  cont(20, 41, 26, 43.4); k.crate(30.4, 36.6, 32.4, 38.6).crate(50, 41.4, 52, 43.4).crate(66, 36.6, 68, 38.6); kit(33.4, 42.4, 36.2, 43.7, 1.2, 0, "manifold"); kit(55, 36.4, 58.6, 37.8, 1.2, 0, "pipestack");

  // ---------- north platform, upper deck ----------
  deck(8, 14, 72, 23); deck(8, 23, 10, 30); deck(13, 23, 67, 30); deck(70, 23, 72, 30); deck(8, 30, 72, 44);
  k.ramp(23, 7, 27, 14, "z", 0, U, "metal", "gridstairs", 0).ramp(55, 7, 59, 14, "z", 0, U, "metal", "gridstairs", 0); for (const x of [23, 27, 55, 59]) k.slopeRail("z", x, 7, 14, 0, U);
  k.rail(8, 14, 23, 14, U).rail(27, 14, 28, 14, U).rail(54, 14, 55, 14, U).rail(59, 14, 72, 14, U).rail(8, 14, 8, 44, U).rail(72, 14, 72, 44, U);
  k.rail(10, 23, 10, 30, U).rail(13, 23, 13, 30, U).rail(10, 30, 13, 30, U).rail(67, 23, 67, 30, U).rail(70, 23, 70, 30, U).rail(67, 30, 70, 30, U);
  // drill floor (A) below the derrick
  const H = U + 3; k.wall(28, 14, 54, 14, U, H, "metal", RIB, [[33, 35, U + 1.2, U + 2.3], [46, 48, U + 1.2, U + 2.3]]).wall(28, 14, 28, 35, U, H, "metal", RIB, [[19, 23, U, U + 2.6]]).wall(54, 14, 54, 35, U, H, "metal", RIB, [[25, 29, U, U + 2.6]]).wall(28, 35, 54, 35, U, H, "metal", RIB, [[31, 34, U, U + 2.6], [45, 49, U, U + 2.6]]);
  for (const x of [32.3, 49]) for (const z of [17.3, 31]) { k.box(x, z, x + 0.7, z + 0.7, 0, L, "metal", "leg").box(x, z, x + 0.7, z + 0.7, U, U + 7, "metal", "derrickleg"); }
  k.box(32.3, 17.3, 49.7, 31.7, U + 7, U + 7.4, "metal", "monkeyboard"); // the tower itself is drawn from here upwards
  kit(39, 21.6, 42, 24.2, 1.3, U, "wellhead"); cont(29, 25.4, 31.5, 31.4, U); kit(44.6, 18, 50.6, 19.4, 1.25, U, "pipestack"); k.box(50.4, 30, 53.6, 34.6, U, U + 2.8, "metal", "doghouse").crate(35, 28, 37, 30, 1, U).crate(45.6, 27.4, 47.6, 29.4, 1, U).cask(36.4, 16, U).cask(37.4, 16, U); kit(38.6, 32.6, 42.4, 33.8, 1.25, U, "manifold");
  // west and east deck
  cont(14, 16.4, 20, 18.8, U); cont(20.4, 27, 22.8, 33, U); k.crate(10, 16, 12, 18, 1, U).crate(14.6, 32.6, 16.6, 34.6, 1, U).cask(25.8, 28, U);
  k.box(61, 16.4, 64.4, 19.8, U, U + 9, "metal", "cranebase"); cont(57, 31, 63, 33.4, U); k.crate(55.4, 21, 57.4, 23, 1, U).crate(64.4, 24.6, 66.4, 26.6, 1, U).cask(70.4, 20, U).cask(70.4, 34, U);
  // balcony with its wind walls
  k.wall(8, 44, 72, 44, U, U + 2.4, "metal", "windwall", [[37.5, 42.5, U, U + 2.4], [65, 70, U, U + 2.4], [16, 19, U + 1.1, U + 2.4], [54, 57, U + 1.1, U + 2.4]]); cont(26, 41, 32, 43.4, U); k.crate(46.6, 41.4, 48.6, 43.4, 1, U).crate(58, 36.6, 60, 38.6, 1, U).cask(24.6, 36.4, U).cask(50.6, 36.6, U);

  // ---------- bridges ----------
  const bridge = (x0: number, x1: number, y: number) => k.box(x0, 44, x1, 56, y - T, y, "metal", "walkway").rail(x0, 44, x0, 56, y).rail(x1, 44, x1, 56, y);
  bridge(10, 14, 0); bridge(37, 43, 0); bridge(37, 43, U); bridge(65, 70, U);
  const air = (x0: number, z0: number, x1: number, z1: number, y0 = -12, y1 = 24) => k.bar(x0, z0, x1, z1, y0, y1, "body"); // nobody falls into the sea
  air(0, 0, 8, 98); air(72, 0, 80, 98); air(8, 0, 72, 3); air(8, 94, 72, 98); air(8, 44, 10, 56); air(14, 44, 37, 56); air(43, 44, 65, 56); air(70, 44, 72, 56); air(65, 44, 70, 56, -12, U - 0.5);

  // ---------- south platform: living quarters, workshop, landing ----------
  k.wall(16, 60, 32, 60, 0, 7.2, "metal", RIB).wall(16, 82, 32, 82, 0, 7.2, "metal", RIB, [[24, 27, 0, 2.5], [28, 30, U + 1.1, U + 2.3]]).wall(16, 60, 16, 82, 0, 7.2, "metal", RIB, [[66, 69, 0, 2.5], [64, 66, U + 1.1, U + 2.3]]).wall(32, 60, 32, 82, 0, 7.2, "metal", RIB, [[77, 80, 0, 2.5], [62, 65, U, U + 2.4]]).box(15.85, 59.85, 32.15, 82.15, 7.2, 7.5, "metal", "flatroof");
  deck(16, 60, 32, 75); deck(19.4, 75, 32, 82); k.ramp(16.2, 75, 19.4, 81.8, "z", U, 0, "metal", "gridstairs", 0).rail(19.4, 75, 19.4, 82, U);
  k.box(22, 62, 26, 63.2, 0, 1.05, "metal", "counter").box(21, 68, 24.6, 69.2, 0, 0.8, "wood", "table").box(26.6, 71, 30.2, 72.2, 0, 0.8, "wood", "table").crate(29.4, 61, 31.4, 63).cask(17, 61).cask(30.6, 74); k.box(24, 71, 26, 75, U, U + 1.8, "metal", "bunk").box(28.4, 68, 31.4, 70, U, U + 1.8, "metal", "bunk").box(17, 67, 19, 70.4, U, U + 1.8, "metal", "bunk").crate(23, 61, 25, 62.4, 0.9, U);
  deck(32, 56, 46, 68); k.ramp(41, 68, 46, 75, "z", U, 0, "metal", "gridstairs", 0).slopeRail("z", 41, 68, 75, U, 0).rail(32, 68, 41, 68, U).rail(32, 56, 32, 60, U).wall(32, 56, 46, 56, U, U + 2.4, "metal", "windwall", [[37.5, 42.5, U, U + 2.4]]).wall(32, 56, 46, 56, 0, L, "metal", RIB, [[37, 43, 0, 2.7]]).wall(46, 56, 46, 62, U, U + 2.4, "metal", "windwall"); // rise to the high bridge
  k.crate(33, 63, 35, 65, 1, U).cask(44.6, 58, U).crate(33, 58, 35, 60); kit(43.4, 62, 45.6, 66, 1.25, 0, "pipestack"); cont(33, 70, 35.4, 76); k.cask(44.6, 81).cask(44.6, 82);
  k.wall(46, 62, 46, 84, 0, L, "metal", RIB, [[78, 81, 0, 2.5]]).wall(64, 68, 64, 84, 0, L, "metal", RIB, [[78, 81, 0, 2.5]]).wall(46, 62, 64, 62, 0, L, "metal", RIB).wall(64, 62, 64, 68, 0, L, "metal", RIB).wall(46, 84, 64, 84, 0, L, "metal", RIB, [[52, 56, 0, 2.6]]).box(45.85, 61.85, 64.15, 84.15, L, 6.6, "metal", "quarters");
  k.box(50, 66, 56, 67.4, 0, 1, "metal", "bench2").box(58, 72, 61, 74, 0, 1.25, "metal", "lathe").crate(48, 72, 50, 74).cask(62, 64).cask(61, 64); kit(52, 76.4, 57, 77.8, 1.2, 0, "pipestack");
  k.box(64, 56, 72, 68, 0, L, "metal", RIB); deck(64, 56, 72, 68); k.ramp(64, 68, 72, 75, "z", U, 0, "metal", "gridstairs", 0).slopeRail("z", 72, 68, 75, U, 0).rail(72, 56, 72, 68, U).wall(64, 56, 72, 56, U, U + 2.4, "metal", "windwall", [[65, 70, U, U + 2.4]]).wall(64, 56, 64, 68, U, U + 2.4, "metal", "windwall"); k.crate(64.4, 60, 66.4, 62, 1, U).cask(70.6, 64.6, U);
  k.rail(8, 56, 10, 56, 0).rail(14, 56, 16, 56, 0).rail(8, 56, 8, 94, 0).rail(72, 75, 72, 94, 0).rail(8, 94, 72, 94, 0); kit(14.2, 60, 15.7, 65, 1.25, 0, "pipestack"); k.crate(8.6, 68, 10.6, 70).cask(14.6, 76).cask(14.6, 77).crate(9, 79, 11, 81); cont(66, 78.6, 68.4, 83.6); k.crate(70, 70 + 6, 71.8, 77.8);
  cont(22, 86.4, 28, 88.8); cont(52, 86.4, 58, 88.8); k.crate(33, 84.6, 35, 86.6).cask(47, 85).cask(12, 91).crate(66, 90, 68, 92).box(16, 91, 20, 93, 0, 1.4, "metal", "lifeboat");

  // ---------- closed modules ----------
  cover(grid, "#", (x0, z0, x1, z1) => { k.box(x0, z0, x1, z1, 0, x0 >= 46 ? 6.6 : 7.5, "metal", "quarters"); });
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  const pts = (x0: number, z0: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx + 0.5, z: z0 + 0.5 })), P = (l: number[][]) => l.map(([x, z, y = 0]) => ({ x, z, y })), low = <V extends Pt>(l: V[]) => l.map((v) => ({ ...v, y: v.y ?? 0 })); // two decks: every place says on which one it is
  // ---------- movable world ----------
  k.hang("door", 19.5, 14, 1, 1, "metal", "steel").hang("door", 62.5, 14, 1, 1, "metal", "steel").hang("door", 45.5, 36, 1, -1, "metal", "steel").hang("door", 16, 67.5, 1, 1, "metal", "steel").hang("door", 32, 78.5, 1, -1, "metal", "steel").hang("door", 46, 79.5, 1, 1, "metal", "steel").hang("door", 64, 79.5, 1, -1, "metal", "steel");
  k.put("bucket", [40, 6], [30, 20], [54, 33], [18.6, 38.6], [20, 73], [50, 82.6], [38, 81.6]).put("can", [44, 35], [26, 32], [60, 40], [40, 74], [30, 66], [60, 82]).put("carton", [48, 21], [24.6, 34.6], [70, 17], [28, 80.6], [48.4, 64]);

  return {
    id: "plattform", name: "Plattform", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 40, z: 82 }, deck: U,
    spawns: [pts(36, 5, 5, 2), pts(34, 89, 5, 3)],
    sites: [{ id: "A", rect: { x0: 35, z0: 17, x1: 50, z1: 31 }, center: { x: 44, z: 22.4, y: U }, y: U }, { id: "B", rect: { x0: 32, z0: 18, x1: 46, z1: 31 }, center: { x: 36.4, z: 25, y: 0 }, y: 0 }],
    zones: [
      { name: "Bohrdeck (A)", en: "Drill floor (A)", rect: { x0: 28, z0: 14, x1: 54, z1: 35 }, y0: 2.2 }, { name: "Westdeck", en: "West deck", rect: { x0: 8, z0: 14, x1: 28, z1: 35 }, y0: 1.8 }, { name: "Ostdeck", en: "East deck", rect: { x0: 54, z0: 14, x1: 72, z1: 35 }, y0: 1.8 },
      { name: "Balkon", en: "Balcony", rect: { x0: 8, z0: 35, x1: 72, z1: 44 }, y0: 2.2 }, { name: "Hochbrücke", en: "High bridge", rect: { x0: 36, z0: 44, x1: 44, z1: 56 }, y0: 2.2 }, { name: "Kranbrücke", en: "Crane bridge", rect: { x0: 64, z0: 44, x1: 72, z1: 56 }, y0: 2.2 },
      { name: "Kojen", en: "Bunks", rect: { x0: 16, z0: 60, x1: 32, z1: 82 }, y0: 1.8, inside: true }, { name: "Aufgang", en: "Rise", rect: { x0: 32, z0: 56, x1: 46, z1: 75 }, y0: 1.2 }, { name: "Ostrampe", en: "East ramp", rect: { x0: 64, z0: 56, x1: 72, z1: 84 } },
      { name: "Pumpenraum (B)", en: "Pump room (B)", rect: { x0: 28, z0: 14, x1: 52, z1: 36 }, y1: 2.2, inside: true }, { name: "Rohrkeller", en: "Pipe cellar", rect: { x0: 8, z0: 14, x1: 28, z1: 36 }, y1: 2.2, inside: true }, { name: "Generatoren", en: "Generators", rect: { x0: 52, z0: 14, x1: 72, z1: 36 }, y1: 2.2, inside: true },
      { name: "Südgang", en: "South passage", rect: { x0: 8, z0: 36, x1: 72, z1: 44 }, y1: 2.2, inside: true }, { name: "Unterbrücke", en: "Low bridge", rect: { x0: 36, z0: 44, x1: 44, z1: 56 } }, { name: "Weststeg", en: "West walk", rect: { x0: 8, z0: 44, x1: 16, z1: 56 } },
      { name: "Kombüse", en: "Galley", rect: { x0: 16, z0: 60, x1: 32, z1: 82 }, inside: true }, { name: "Rohrgasse", en: "Pipe lane", rect: { x0: 8, z0: 56, x1: 16, z1: 84 } }, { name: "Mittelgasse", en: "Mid lane", rect: { x0: 32, z0: 56, x1: 46, z1: 84 } }, { name: "Werkstatt", en: "Workshop", rect: { x0: 46, z0: 62, x1: 64, z1: 84 }, inside: true },
      { name: "Rettungsdeck", en: "Lifeboat deck", rect: { x0: 8, z0: 0, x1: 72, z1: 14 } }, { name: "Anleger", en: "Landing", rect: { x0: 8, z0: 82, x1: 72, z1: 98 } },
    ],
    flood: [], floodTop: -9,
    nadeSpots: ([
      { site: "A", from: { x: 40, z: 48, y: U }, to: { x: 46, z: 33, y: U }, kind: "nebel" }, { site: "A", from: { x: 40, z: 46, y: U }, to: { x: 32, z: 33, y: U }, kind: "blitz" }, { site: "A", from: { x: 66, z: 40, y: U }, to: { x: 56, z: 27, y: U }, kind: "nebel" },
      { site: "B", from: { x: 12, z: 40 }, to: { x: 26, z: 23 }, kind: "nebel" }, { site: "B", from: { x: 42, z: 42 }, to: { x: 45, z: 34 }, kind: "blitz" }, { site: "B", from: { x: 58, z: 40 }, to: { x: 54, z: 27 }, kind: "nebel" },
    ] as MapDef["nadeSpots"]).map((n) => ({ ...n, from: low([n.from])[0], to: low([n.to])[0] })),
    rally: { A: { x: 24.5, z: 20.5, y: U }, B: { x: 24.5, z: 20.5, y: 0 } },
    holds: low<MapDef["holds"][number]>([
      { site: "A", x: 43.5, z: 25.5, y: U, look: { x: 47, z: 38, y: U } }, { site: "A", x: 42.5, z: 14.9, y: U, look: { x: 32.5, z: 38, y: U } }, { site: "A", x: 46.5, z: 26.9, y: U, look: { x: 47, z: 38, y: U } }, { site: "A", x: 34.5, z: 27.5, y: U, look: { x: 25, z: 21, y: U } },
      { site: "B", x: 39.5, z: 20.5, look: { x: 26, z: 23 } }, { site: "B", x: 45.5, z: 26.5, look: { x: 45.5, z: 38 } }, { site: "B", x: 40.5, z: 28.5, look: { x: 54, z: 27 } }, { site: "B", x: 41.9, z: 19.5, look: { x: 26, z: 23 } },
      { site: "mid", x: 47.5, z: 40.5, y: U, look: { x: 40, z: 46, y: U } }, { site: "mid", x: 33.5, z: 39.5, look: { x: 40, z: 46 } },
    ]),
    ladders: [],
    lanes: {
      A: [P([[12, 82], [12, 58], [12, 46], [14, 38], [15, 31], [11, 31], [11, 22, U], [25, 21, U]]), P([[38, 82], [43, 76], [43, 66, U], [40, 58, U], [40, 46, U], [46, 38, U]]), P([[25, 80], [17, 82], [17, 74, U], [30, 63, U], [36, 60, U], [40, 46, U], [32, 38, U]]), P([[53, 80], [65, 80], [68, 76], [68, 66, U], [67, 58, U], [67, 46, U], [62, 37, U], [56, 27, U]])],
      B: [P([[12, 82], [12, 58], [12, 46], [14, 38], [20, 34], [25, 23]]), P([[38, 82], [38, 66], [40, 58], [40, 46], [45, 39]]), P([[53, 80], [65, 80], [68, 76], [68, 66, U], [67, 46, U], [65, 28, U], [65, 21, U], [68, 22, U], [68, 31], [55, 27]]), P([[38, 82], [38, 66], [40, 58], [40, 46], [58, 40], [62, 35], [55, 27]])],
    },
    siteSpots: { A: P([[43.5, 20.5, U], [47.5, 24.5, U], [38.5, 26.5, U], [44.5, 29.5, U]]), B: P([[34.5, 23.5], [39.5, 24.5], [43.5, 24.5], [36.5, 28.5]]) },
    postplant: {
      A: low([{ x: 47.5, z: 37.5, y: U, look: { x: 45, z: 22, y: U } }, { x: 56.5, z: 28.5, y: U, look: { x: 45, z: 22, y: U } }, { x: 37.5, z: 31.5, y: U, look: { x: 28, z: 21, y: U } }, { x: 25.5, z: 22.5, y: U, look: { x: 41, z: 20, y: U } }]),
      B: low([{ x: 25.5, z: 24.5, look: { x: 37, z: 25 } }, { x: 45.5, z: 38.5, look: { x: 45, z: 25 } }, { x: 54.5, z: 27.5, look: { x: 40, z: 25 } }, { x: 47.5, z: 30.5, look: { x: 28, z: 23 } }]),
    },
    roam: P([[40.5, 50.5], [40.5, 50.5, U], [12.5, 62.5], [38.5, 78.5], [25.5, 65.5], [27.5, 65.5, U], [55.5, 70.5], [67.5, 50.5, U], [68.5, 64.5, U], [30.5, 40.5], [60.5, 40.5]]), push: P([[40.5, 40.5, U], [40.5, 52.5, U]]),
  };
}
