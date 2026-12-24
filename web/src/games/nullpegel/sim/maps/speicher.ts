// „Speicher": the old warehouse quarter behind the customs line, at low tide. A canal runs right across the middle, three bridges lead over it.
// West: packers' lane → west bridge → coffee store (A), from the spice store a high footbridge leads to its storage floor. Middle: lane → mid bridge → weigh square.
// East: lane → east bridge → crane square (B). Down on the canal bed: water stairs into both sites. The canal is what floods.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = {
  "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 12, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "." }, "=": { top: 0, mat: "wood", ch: "=" }, A: { top: 0, mat: "wood", ch: "A" }, B: { top: 0, mat: "concrete", ch: "B" },
  "~": { top: -2.4, mat: "concrete", ch: "~" }, b: { top: -3, mat: "water", ch: "b" },
};

export function buildSpeicher(): MapDef {
  const w = 84, d = 103, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), sacks = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "wood", "sacks"), bales = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "wood", "bales");

  // ---------- ground ----------
  R(30, 3, 54, 12, "."); R(12, 5, 72, 10, "."); R(14, 10, 18, 12, "."); R(24, 10, 28, 12, "."); R(56, 10, 60, 12, "."); R(66, 10, 70, 12, "."); // customs yard and back road
  R(4, 12, 30, 40, "="); R(10, 17, 23, 29, "A"); R(24, 34, 28, 40, "~"); R(30, 22, 34, 26, "."); // coffee store with its water stairs
  R(54, 12, 80, 40, "."); R(60, 17, 74, 29, "B"); R(58, 34, 62, 40, "~"); R(51, 22, 54, 26, "."); // crane square with its water stairs
  R(34, 14, 51, 40, "."); R(40, 12, 45, 14, "."); // weigh square
  R(1, 40, 14, 50, "b"); R(14, 40, 66, 50, "~"); R(66, 40, 83, 50, "b"); // canal
  R(5, 50, 78, 56, "."); // south quay
  R(6, 56, 14, 72, "."); R(5, 72, 12, 88, "."); // packers' lane
  R(14, 56, 34, 76, "="); R(34, 64, 38, 67, "."); // spice store
  R(38, 56, 46, 88, "."); R(46, 61, 50, 64, "."); // mid lane
  R(50, 58, 69, 74, "="); R(69, 61, 71, 64, "."); // counting house
  R(71, 56, 78, 74, "."); R(70, 74, 77, 88, "."); // east lane
  R(3, 88, 81, 95, "."); R(18, 95, 66, 101, "."); // loading yard

  // ---------- customs yard ----------
  k.crate(34, 8, 36, 10).crate(48, 8, 50, 10); sacks(21, 5, 24, 6.4, 1.3); bales(60, 8.4, 63, 10, 2.4); k.cask(28, 8).cask(29, 8);

  // ---------- coffee store (A) ----------
  const H = 9, U = 3.2;
  k.wall(4, 12, 30, 12, 0, H, "brick", "store", [[14, 18, 0, 2.7], [24, 28, 0, 2.7], [7, 9, 4.4, 6.2], [20, 22, 4.4, 6.2]]).wall(4, 40, 30, 40, 0, H, "brick", "store", [[8, 12, 0, 2.7], [18, 20, U, 5.6], [14, 16, 4.3, 5.6], [6, 8, 4.3, 5.6]])
    .wall(4, 12, 4, 40, 0, H, "brick", "store").wall(30, 12, 30, 40, 0, H, "brick", "store", [[22, 26, 0, 2.7], [16, 18, 4.4, 6.2], [30, 32, 4.4, 6.2]]);
  k.box(4, 20, 9, 40, U - 0.22, U, "wood", "planks").box(9, 34, 22, 40, U - 0.22, U, "wood", "planks").ramp(5, 14, 7, 20, "z", 0, U, "wood", "woodstairs", 0); // storage floor
  k.rail(9, 20, 9, 34, U).rail(9, 34, 22, 34, U).rail(22, 34, 22, 40, U).rail(7, 20, 9, 20, U).rail(4.2, 20, 5, 20, U).slopeRail("z", 7, 14, 20, 0, U);
  for (const [x, z] of [[8.8, 27], [8.8, 33.8], [15, 33.8], [21.8, 33.8]]) k.box(x - 0.16, z - 0.16, x + 0.16, z + 0.16, 0, U - 0.22, "metal", "castiron"); for (const z of [16, 23, 30, 37]) k.box(16.8, z - 0.2, 17.2, z + 0.2, z > 34 ? U : z > 15 && z < 30 ? 0 : 0, H, "metal", "castiron");
  k.ramp(24, 34, 28, 40, "z", 0, -2.4, "concrete", "stonestairs", -2.6).rail(24, 34, 24, 40, 0).rail(28, 34, 28, 40, 0); // water stairs
  sacks(12, 19.4, 15, 21, 1.2); sacks(20, 24, 22.6, 25.4, 1.2); bales(26.6, 16.4, 29.6, 18, 2.4); sacks(10.4, 30.6, 13, 32, 1.2); k.crate(24.4, 29, 26.4, 31).crate(4.2, 36, 5.6, 37.4, 1.2, U).cask(28.6, 27.4).cask(14.4, 13.4); sacks(12, 36.8, 13.6, 39.4, 1.1, U);

  // ---------- weigh square with the clock tower ----------
  k.box(38, 24, 47, 29, -0.3, 3.4, "brick", "weigh").gable(38, 24, 47, 29, 3.4, 2, "x", "metal", "copper", 0.7); k.box(30.15, 34, 34, 38.4, -0.3, 19, "brick", "clock");
  k.crate(34.2, 15, 36.2, 17).cask(49.4, 17).cask(49.4, 18).crate(48, 30, 50, 32); sacks(34.6, 29.4, 36.4, 31, 1.2); k.box(43.4, 34.6, 46.4, 36, 0, 1.1, "wood", "cart"); k.wall(34, 40, 51, 40, 0, 3.6, "brick", "brickwall", [[39.4, 44.6, 0, 2.9], [47.5, 49.5, 1.3, 2.4]]); // customs wall with its gate

  // ---------- canal ----------
  const bridge = (x0: number, x1: number) => { k.box(x0, 40, x1, 50, -0.3, 0, "concrete", "bridge").rail(x0, 40, x0, 50, 0).rail(x1, 40, x1, 50, 0); };
  bridge(8, 12); bridge(39, 45); bridge(71, 76); k.box(18, 40, 20, 56, U - 0.2, U, "grate", "grate").rail(18, 40, 18, 56, U).rail(20, 40, 20, 56, U); // three bridges and the high footbridge
  for (const z of [43, 46.4]) for (const x of [39.4, 43.8]) k.box(x, z, x + 0.8, z + 0.6, -2.4, -0.3, "brick", "pier");
  k.box(13.5, 40, 14, 50, -3, 0.5, "wood", "lockgate").box(66, 40, 66.5, 50, -3, 0.5, "wood", "lockgate"); // the gates keep the water in the basins
  for (const [a, b] of [[1, 8], [12, 13.5], [66.5, 71], [76, 83]]) k.bar(a, 40, b, 50, -3, 6, "body"); k.bar(8, 40.2, 12, 49.8, -3, -0.35, "body").bar(71, 40.2, 76, 49.8, -3, -0.35, "body");
  k.box(14, 48, 15.5, 50, -2.4, 0, "concrete", "landing").ramp(15.5, 48, 22, 50, "x", 0, -2.4, "concrete", "stonestairs", -2.6).rail(14, 48, 15.5, 48, 0).slopeRail("x", 48, 15.5, 22, 0, -2.4);
  k.box(62.5, 48, 64, 50, -2.4, 0, "concrete", "landing").ramp(56, 48, 62.5, 50, "x", -2.4, 0, "concrete", "stonestairs", -2.6).rail(62.5, 48, 64, 48, 0).slopeRail("x", 48, 56, 62.5, -2.4, 0);
  k.rail(5, 50, 8, 50, 0).rail(12, 50, 14, 50, 0).rail(16, 50, 39, 50, 0).rail(45, 50, 62, 50, 0).rail(64, 50, 71, 50, 0).rail(76, 50, 78, 50, 0);
  k.box(28.5, 42.4, 37, 45, -2.4, -1.05, "wood", "barge").box(48, 45.6, 55, 48, -2.4, -1.05, "wood", "barge"); k.crate(23.4, 44.6, 24.8, 46, 1.2, -2.4).crate(46.6, 41, 48, 42.4, 1.2, -2.4); sacks(31, 42.9, 33.6, 44.5, 1, -1.05);

  // ---------- south quay ----------
  k.box(29.5, 50.4, 32.5, 54, 0, 5.4, "brick", "stairtower").gable(29.5, 50.4, 32.5, 54, 5.4, 1.4, "z", "metal", "copper", 0.25).box(52, 52, 55, 56, 0, 5.4, "brick", "stairtower").gable(52, 52, 55, 56, 5.4, 1.4, "z", "metal", "copper", 0.25);
  sacks(15.4, 54.2, 17.4, 55.7, 1.2); k.crate(35, 54, 37, 55.8).crate(62, 53.8, 64, 55.6).cask(47, 54.7).cask(48, 54.7).cask(12.6, 52);

  // ---------- spice store ----------
  k.wall(14, 56, 34, 56, 0, H - 1, "brick", "store", [[24, 27, 0, 2.6], [18, 20, U, 5.6], [22, 24, 4.3, 5.6], [29, 31, 4.3, 5.6]]).wall(14, 76, 34, 76, 0, H - 1, "brick", "store", [[17, 19, 4.3, 5.6], [28, 30, 4.3, 5.6]]).wall(14, 56, 14, 76, 0, H - 1, "brick", "store", [[63, 66, 0, 2.6], [59, 61, 4.3, 5.6]]).wall(34, 56, 34, 76, 0, H - 1, "brick", "store", [[64, 67, 0, 2.6], [70, 72, 4.3, 5.6]]).gable(14, 56, 34, 76, H - 1, 5, "z", "metal", "copper", 0.3);
  k.box(14, 56, 26, 73.8, U - 0.22, U, "wood", "planks").box(29, 56, 34, 73.8, U - 0.22, U, "wood", "planks").box(26, 56, 29, 62, U - 0.22, U, "wood", "planks").box(26, 65, 29, 73.8, U - 0.22, U, "wood", "planks").box(14, 73.8, 20, 76, U - 0.22, U, "wood", "planks").ramp(20, 73.8, 27, 76, "x", U, 0, "wood", "woodstairs", 0);
  k.rail(20, 73.8, 34, 73.8, U).slopeRail("x", 73.8, 20, 27, U, 0).rail(26, 62, 29, 62, U).rail(26, 65, 29, 65, U).rail(26, 62, 26, 65, U).rail(29, 62, 29, 65, U); // hoist hatch in the floor
  for (const x of [20, 28]) for (const z of [60, 69]) k.box(x - 0.16, z - 0.16, x + 0.16, z + 0.16, 0, U - 0.22, "wood", "post").box(x - 0.16, z - 0.16, x + 0.16, z + 0.16, U, H - 1, "wood", "post");
  sacks(16, 58, 19, 59.6, 1.2); sacks(22, 67.4, 24.6, 69, 1.2); bales(30.6, 58, 33, 61, 2.2); k.cask(16, 70).cask(17, 70).cask(16, 71).crate(30, 68.6, 32, 70.6).crate(22, 58.6, 23.4, 60, 1.2, U); sacks(16, 66, 18, 68.6, 1.1, U); bales(30.4, 66.4, 33, 69, 2, U);

  // ---------- counting house ----------
  k.wall(50, 58, 69, 58, 0, 3.4, "brick", "store").wall(50, 74, 69, 74, 0, 3.4, "brick", "store").wall(50, 58, 50, 74, 0, 3.4, "brick", "store", [[61, 64, 0, 2.6], [67, 69, 1.1, 2.3]]).wall(69, 58, 69, 74, 0, 3.4, "brick", "store", [[61, 64, 0, 2.6], [67, 69, 1.1, 2.3]]).wall(59.5, 58, 59.5, 74, 0, 3.18, "wood", "boards", [[63.6, 66.4, 0, 2.5], [69, 70.6, 1.1, 2.1]], 0.14);
  k.box(49.85, 57.85, 69.15, 74.15, 3.4, 10, "brick", "store0").gable(49.85, 57.85, 69.15, 74.15, 10, 5, "x", "metal", "copper", 0.4);
  k.box(50, 58, 59.4, 74, 3.18, 3.4, "wood", "planks").box(59.6, 58, 69, 74, 3.18, 3.4, "wood", "planks"); k.crate(53, 60, 55, 62); sacks(55, 70.6, 58, 72.2, 1.2); k.box(62, 58.6, 66, 59.4, 0, 1.05, "wood", "counter").crate(64, 70, 66, 72).cask(61, 61.4); k.box(64, 65.2, 65.2, 67.6, 0, 1.05, "wood", "counter");

  // ---------- crane square (B) ----------
  k.wall(54, 12, 80, 12, 0, 3.6, "brick", "brickwall", [[56, 60, 0, 2.7], [66, 70, 0, 2.7]]).wall(54, 12, 54, 40, 0, 3.6, "brick", "brickwall", [[22, 26, 0, 2.7]]).wall(54, 40, 80, 40, 0, 3.6, "brick", "brickwall", [[71, 76, 0, 2.9], [65, 67, 1.3, 2.5]]);
  k.box(77, 15, 80, 28, 0, 1.1, "concrete", "platform").ramp(77, 28, 80, 32, "z", 1.1, 0, "concrete", "stonestairs", 0).box(64, 14, 69.2, 16.2, 0, 2.6, "metal", "wagon"); bales(62.6, 21.4, 65, 23.2, 1.3); sacks(70, 25, 73, 26.6, 1.2); k.crate(56, 30, 58, 32).cask(56, 17).cask(57, 17); sacks(65, 32.4, 69, 34, 1.3); bales(74.6, 33.6, 77, 36, 2.4); k.crate(78, 18, 79.8, 19.8, 1.2, 1.1);
  k.ramp(58, 34, 62, 40, "z", 0, -2.4, "concrete", "stonestairs", -2.6).rail(58, 34, 58, 40, 0).rail(62, 34, 62, 40, 0); // water stairs
  for (const [x, z] of [[66, 18.6], [71.6, 18.6], [66, 24], [71.6, 24]]) k.box(x - 0.22, z - 0.22, x + 0.22, z + 0.22, 0, 5, "metal", "craneleg"); k.box(65.4, 18, 72.2, 24.6, 5, 5.5, "metal", "cranedeck").box(66.6, 19.2, 71, 23.4, 5.5, 8.4, "metal", "cranehouse");

  // ---------- lanes and loading yard ----------
  sacks(6, 60, 8, 62, 1.2); k.crate(12, 69, 14, 71).cask(5, 78).cask(6, 78); bales(9.6, 82, 12, 84, 2.4); k.crate(38, 60, 40, 62).cask(44.6, 70).cask(44.6, 71); sacks(38, 76, 40.4, 78, 1.3); k.crate(76, 60, 78, 62); sacks(70, 78, 72, 80, 1.2); k.cask(75.6, 84).cask(75.6, 85);
  k.box(38, 66.6, 46, 70, 4, 7, "wood", "gangway").box(70, 80, 77, 83, 4, 7, "wood", "gangway"); // covered ways between the stores
  k.crate(26, 90, 28, 92).crate(56, 90, 58, 92); k.box(33, 97.6, 39, 100, 0, 2.6, "metal", "wagon").box(47, 97.6, 53, 100, 0, 2.6, "metal", "wagon"); bales(20, 97, 23, 99, 2.4);

  // ---------- everything else is warehouses ----------
  cover(grid, "#%", (x0, z0, x1, z1, n, small) => { const h = small ? 7 : [10, 11.5, 9][n % 3]; k.box(x0, z0, x1, z1, -0.3, h, "brick", small ? "store3" : `store${n % 3}`); if (Math.min(x1 - x0, z1 - z0) >= 5) k.gable(x0, z0, x1, z1, h, Math.min(x1 - x0, z1 - z0) * 0.32, x1 - x0 > z1 - z0 ? "x" : "z", "metal", "copper", 0.3); });
  k.gable(4, 12, 30, 40, H, 6.5, "z", "metal", "copper", 0.35);
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  const pts = (x0: number, z0: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx + 0.5, z: z0 + 0.5 })), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  // ---------- movable world ----------
  k.hang("door", 26, 12, 1, 1, "wood", "planks").hang("door", 14, 64.5, 1, 1, "wood", "planks").hang("door", 34, 65.5, 1, -1, "wood", "planks").hang("door", 59.5, 65, 1, 1, "wood", "planks").hang("door", 69, 62.5, 1, -1, "wood", "planks").glaze();
  k.put("bucket", [28.8, 20], [52.4, 71.6], [48.4, 15.4], [39, 58.4], [7, 74]).put("carton", [21.4, 14], [61.4, 71.4], [26, 57.4], [79, 25, 1.1], [16, 61.6, 3.2], [36, 26.6]).put("can", [47.6, 28], [41, 73], [74.6, 58], [22, 52], [60.6, 31.6], [30, 89]);

  return {
    id: "speicher", name: "Speicher", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 42, z: 84 },
    spawns: [pts(36, 6, 5, 3), pts(34, 95, 5, 4)],
    sites: [{ id: "A", rect: { x0: 10, z0: 17, x1: 23, z1: 29 }, center: { x: 18, z: 23 }, y: 0 }, { id: "B", rect: { x0: 60, z0: 17, x1: 74, z1: 29 }, center: { x: 68.8, z: 21.3 }, y: 0 }],
    zones: [
      { name: "Lagerboden", en: "Storage floor", rect: { x0: 4, z0: 14, x1: 22, z1: 40 }, y0: 1.8, inside: true }, { name: "Hochsteg", en: "High bridge", rect: { x0: 17, z0: 40, x1: 21, z1: 56 }, y0: 2.4 }, { name: "Winde", en: "Hoist loft", rect: { x0: 14, z0: 56, x1: 34, z1: 76 }, y0: 1.8, inside: true },
      { name: "Fleet", en: "Canal", rect: { x0: 14, z0: 34, x1: 66, z1: 50 }, y1: -0.6 }, { name: "Kaffeelager (A)", en: "Coffee store (A)", rect: { x0: 4, z0: 12, x1: 30, z1: 40 }, inside: true }, { name: "Kranplatz (B)", en: "Crane square (B)", rect: { x0: 54, z0: 12, x1: 80, z1: 40 } },
      { name: "Waagplatz", en: "Weigh square", rect: { x0: 30, z0: 12, x1: 54, z1: 40 } }, { name: "Weststeg", en: "West bridge", rect: { x0: 1, z0: 40, x1: 14, z1: 50 } }, { name: "Mittelbrücke", en: "Mid bridge", rect: { x0: 14, z0: 40, x1: 66, z1: 50 } }, { name: "Ostbrücke", en: "East bridge", rect: { x0: 66, z0: 40, x1: 83, z1: 50 } },
      { name: "Südkai", en: "South quay", rect: { x0: 5, z0: 50, x1: 78, z1: 56 } }, { name: "Packgasse", en: "Packers' lane", rect: { x0: 4, z0: 56, x1: 14, z1: 88 } }, { name: "Gewürzspeicher", en: "Spice store", rect: { x0: 14, z0: 56, x1: 36, z1: 76 }, inside: true },
      { name: "Mittelgasse", en: "Mid lane", rect: { x0: 36, z0: 56, x1: 48, z1: 88 } }, { name: "Kontorhaus", en: "Counting house", rect: { x0: 48, z0: 58, x1: 70, z1: 74 }, inside: true }, { name: "Ostgasse", en: "East lane", rect: { x0: 70, z0: 56, x1: 78, z1: 88 } },
      { name: "Zollhof", en: "Customs yard", rect: { x0: 12, z0: 3, x1: 72, z1: 12 } }, { name: "Ladehof", en: "Loading yard", rect: { x0: 0, z0: 88, x1: 84, z1: 103 } },
    ],
    flood: [{ x0: 14, z0: 40, x1: 66, z1: 50 }, { x0: 24, z0: 34, x1: 28, z1: 40 }, { x0: 58, z0: 34, x1: 62, z1: 40 }], floodTop: -1.95, pools: [{ x0: 1, z0: 40, x1: 13.6, z1: 50, y: -1.1 }, { x0: 66.4, z0: 40, x1: 83, z1: 50, y: -1.1 }, { x0: 14, z0: 40, x1: 66, z1: 50, y: -2.3 }],
    nadeSpots: [
      { site: "A", from: { x: 10, z: 48 }, to: { x: 10, z: 37 }, kind: "nebel" }, { site: "A", from: { x: 36, z: 28 }, to: { x: 28, z: 24 }, kind: "nebel" }, { site: "A", from: { x: 10, z: 46 }, to: { x: 14, z: 30 }, kind: "blitz" },
      { site: "B", from: { x: 73, z: 48 }, to: { x: 73, z: 36 }, kind: "nebel" }, { site: "B", from: { x: 73, z: 46 }, to: { x: 71, z: 31 }, kind: "blitz" }, { site: "B", from: { x: 47, z: 29 }, to: { x: 56, z: 24 }, kind: "nebel" },
    ],
    rally: { A: { x: 22.5, z: 7.5 }, B: { x: 61.5, z: 6.5 } },
    // found by measurement: head over cover, one approach in view, few other places that can see the post
    holds: [
      { site: "A", x: 23.5, z: 21.5, look: { x: 10, z: 42 } }, { site: "A", x: 21.5, z: 31.5, look: { x: 31.5, z: 24 } }, { site: "A", x: 19.5, z: 22.5, look: { x: 26, z: 38 } }, { site: "A", x: 15.5, z: 18.5, look: { x: 10, z: 42 } },
      { site: "B", x: 62.5, z: 19.5, look: { x: 73.5, z: 42 } }, { site: "B", x: 60.5, z: 14.5, look: { x: 53, z: 24 } }, { site: "B", x: 78.5, z: 31.5, look: { x: 60, z: 38 } }, { site: "B", x: 56.5, z: 25.5, look: { x: 73.5, z: 42 } },
      { site: "mid", x: 34.5, z: 27.5, look: { x: 42, z: 42 } }, { site: "mid", x: 48.5, z: 26.5, look: { x: 42, z: 42 } },
    ],
    ladders: [{ x: 66, z: 17, top: 2.6, face: 1 }],
    lanes: {
      A: [P([[8, 86], [9, 60], [10, 52], [10, 42]]), P([[42, 84], [41, 65], [35, 65], [18, 71, 3.2], [19, 58, 3.2], [19, 42, 3.2]]), P([[42, 84], [42, 58], [16, 51], [23, 47, -2.4], [26, 42, -2.4]]), P([[42, 84], [42, 52], [42, 38], [37, 27], [32, 24]])],
      B: [P([[73, 86], [74, 58], [73, 52], [73, 42]]), P([[42, 84], [47, 62], [57, 65], [66, 63], [73, 57], [73, 42]]), P([[42, 84], [42, 58], [63, 51], [55, 44, -2.4], [60, 42, -2.4]]), P([[42, 84], [42, 52], [42, 38], [48, 27], [52, 24]])],
    },
    siteSpots: { A: P([[13.5, 23.5], [18.5, 18.5], [19.5, 27.5], [14.5, 27.5]]), B: P([[61.5, 19.5], [68.5, 27.5], [73.5, 21.5], [63.5, 26.5]]) },
    postplant: {
      A: [{ x: 23.5, z: 32.5, look: { x: 18, z: 13 } }, { x: 10.5, z: 42.5, look: { x: 14, z: 22 } }, { x: 28.5, z: 30.5, look: { x: 26, z: 13 } }, { x: 5.5, z: 26.5, y: 3.2, look: { x: 16, z: 13 } }],
      B: [{ x: 73.5, z: 42.5, look: { x: 68, z: 22 } }, { x: 78.5, z: 26.5, y: 1.1, look: { x: 68, z: 13 } }, { x: 56.5, z: 33.5, look: { x: 58, z: 13 } }, { x: 66.5, z: 35.5, look: { x: 68, z: 13 } }],
    },
    roam: P([[42.5, 48.5], [9.5, 58.5], [42.5, 72.5], [27.5, 52.5], [66.5, 52.5], [74.5, 66.5], [25.5, 70.5, 0], [32.5, 47.5, -2.4]]), push: P([[42.5, 38.5], [42.5, 52.5]]),
  };
}
