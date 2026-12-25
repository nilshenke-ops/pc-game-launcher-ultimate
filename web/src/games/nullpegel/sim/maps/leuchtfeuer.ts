// „Leuchtfeuer": a dune island in the evening. A tidal creek cuts it in two, three bridges lead over it.
// West: boardwalk → west bridge → lighthouse yard (A), a walled plateau one and a half metres up. Middle: over the dune crest → footbridge → the hollow with the old beacon.
// East: sunken path → slab bridge → the bunker (B) with its broken roof. Between the lanes: keeper's house and gun battery. The creek is what floods.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

export const YARD = 1.5;
const BED = -1.6, CREST = 1;
const GROUND: Record<string, Cell> = {
  "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 12, mat: "concrete", ch: "%" }, ",": { top: 0, mat: "wood", ch: "," }, ".": { top: 0, mat: "concrete", ch: "." }, "=": { top: 0, mat: "wood", ch: "=" }, "-": { top: 0, mat: "wood", ch: "-" },
  P: { top: YARD, mat: "concrete", ch: "P" }, A: { top: YARD, mat: "concrete", ch: "A" }, B: { top: 0, mat: "concrete", ch: "B" }, "^": { top: CREST, mat: "wood", ch: "^" }, "~": { top: BED, mat: "wood", ch: "~" }, b: { top: -3, mat: "water", ch: "b" },
};

export function buildLeuchtfeuer(): MapDef {
  const w = 84, d = 92, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), bags = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "plaster", "sandbags"), drift = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "wood", "drift"), ammo = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "metal", "ammo");

  // ---------- ground ----------
  R(30, 1, 54, 6, ","); R(30, 6, 33, 8, ","); R(51, 6, 54, 8, ","); R(12, 8, 72, 12, ","); R(15, 10, 19, 14, ","); R(56, 10, 60, 14, ","); R(66, 10, 70, 14, ","); // north beach with the boat shed
  R(4, 14, 30, 36, "P"); R(9, 18, 25, 31, "A"); R(30, 22, 34, 26, ","); // lighthouse yard
  R(34, 12, 51, 38, ","); R(39, 38, 45, 44, ","); // hollow
  R(54, 14, 80, 38, "."); R(58, 17, 73, 30, "B"); R(51, 22, 54, 26, ","); // bunker
  R(4, 36, 30, 44, ","); R(54, 38, 80, 44, ","); R(20, 39, 24, 44, "~"); R(58, 40, 62, 44, "~"); // north bank with two ways down
  R(1, 44, 14, 52, "b"); R(14, 44, 66, 52, "~"); R(66, 44, 83, 52, "b"); // creek
  R(5, 52, 78, 58, ","); // south bank
  R(6, 58, 13, 78, "-"); // boardwalk
  R(14, 58, 34, 76, "="); R(34, 64, 38, 67, ","); R(13, 64, 14, 67, ","); // keeper's house
  R(38, 58, 46, 78, ","); R(38, 72, 46, 74, "^"); R(46, 65, 50, 68, ","); // way over the crest
  R(50, 60, 69, 76, "."); R(69, 65, 71, 68, ","); // battery
  R(71, 58, 78, 78, ","); // sunken path
  R(3, 78, 81, 87, ","); R(0, 87, 84, 92, "b"); // landing beach and the open sea

  // ---------- north beach ----------
  k.crate(36, 10, 38, 12).crate(47, 10, 49, 12); drift(22, 8, 25.6, 9.2, 1.2); drift(61, 8, 64.6, 9.2, 1.2); k.cask(12.2, 10.8).cask(70.6, 10.8);

  // ---------- lighthouse yard (A) ----------
  for (let i = 0; i < 8; i++) { const r = 3.3, a = -r + i * r / 4, h = Math.sqrt(r * r - Math.min(a * a, (a + r / 4) ** 2)); k.box(13.5 - h, 21.4 + a, 13.5 + h, 21.4 + a + r / 4, YARD - 0.3, 24, "brick", "tower"); }
  k.ramp(15, 10, 19, 14, "z", 0, YARD, "concrete", "slabramp", -0.2).ramp(8, 36, 12, 40, "z", YARD, 0, "wood", "boardramp", -0.2).ramp(25, 36, 28, 39.5, "z", YARD, 0, "concrete", "stonestairs", -0.2).ramp(30, 22, 34, 26, "x", YARD, 0, "concrete", "stonestairs", -0.2);
  const Y = YARD, low = (x0: number, z0: number, x1: number, z1: number, h = 1) => k.box(x0, z0, x1, z1, Y - 0.2, Y + h, "brick", "drystone");
  low(4, 35.5, 8, 36, 2.1); low(12, 35.5, 25, 36, 2.1); low(28, 35.5, 30, 36, 2.1); low(29.5, 14, 30, 22, 2.1); low(29.5, 26, 30, 36, 2.1); low(4, 14, 15, 14.5); low(19, 14, 30, 14.5);
  k.box(24, 15.4, 28.6, 20, Y - 0.2, Y + 3, "brick", "whitewash").gable(24, 15.4, 28.6, 20, Y + 3, 1.7, "x", "brick", "tiles", 0.3); // fog horn house
  k.box(4, 26, 7.4, 33, Y - 0.2, Y + 2.7, "brick", "whitewash").gable(4, 26, 7.4, 33, Y + 2.7, 1.5, "z", "brick", "tiles", 0.25); // oil store
  k.crate(20, 17, 22, 19, 1.2, Y).crate(18.4, 30.4, 20.4, 32.4, 1.1, Y).cask(26.4, 27.6, Y).cask(26.4, 28.6, Y).cask(10.4, 32.6, Y); k.box(14.6, 27.4, 17.4, 28.8, Y, Y + 1.1, "metal", "buoy"); bags(22.2, 23.2, 24.8, 24.4, 1.1, Y); bags(5, 21.4, 8, 22.6, 1.1, Y);

  // ---------- the hollow with the beacon ----------
  k.box(38.5, 24, 46, 29, -0.3, 3.2, "concrete", "post").box(38.3, 23.8, 46.2, 29.2, 3.2, 3.5, "concrete", "slab"); // observation post, the beacon stands on it
  k.crate(34.4, 15, 36.4, 17).cask(49.2, 17).cask(49.2, 18).crate(48, 31, 50, 33); bags(34.6, 29.6, 36.6, 30.9, 1.15); drift(42.6, 34.4, 46.4, 35.6, 1.1);

  // ---------- bunker (B) ----------
  const H = 3.2, T = 0.8, wall = (x0: number, z0: number, x1: number, z1: number, holes: [number, number, number, number][] = [], t = T) => k.wall(x0, z0, x1, z1, 0, H, "concrete", "bunker", holes, t);
  wall(54.4, 14.4, 79.6, 14.4, [[56.4, 59.6, 0, 2.5], [66.4, 69.6, 0, 2.5]]); wall(54.4, 14.4, 54.4, 37.6, [[22.4, 25.6, 0, 2.5]]); wall(79.6, 14.4, 79.6, 37.6); wall(54.4, 37.6, 79.6, 37.6, [[57.4, 60.4, 0, 2.5], [72, 74.6, 0, 2.5]]);
  wall(54.4, 31, 79.6, 31, [[66.4, 69.2, 0, 2.5]], 0.5); wall(74.4, 14.4, 74.4, 31, [[18, 20.4, 0, 2.5], [26, 28.4, 0, 2.5]], 0.5);
  for (const [x0, z0, x1, z1] of [[54, 14, 64, 38], [68, 14, 80, 38], [64, 14, 68, 20.6], [64, 24.6, 68, 38]]) k.box(x0, z0, x1, z1, H, H + 0.6, "concrete", "bunkerroof"); // the roof has fallen in over the gun hall
  for (const [x, z] of [[62, 20], [69.4, 20], [62, 26.4], [69.4, 26.4]]) k.box(x, z, x + 0.8, z + 0.8, 0, H, "concrete", "pillar");
  k.box(64.6, 21.4, 66.8, 23.4, 0, 0.55, "concrete", "rubble").box(65.2, 22, 66.6, 23.2, 0.55, 1.05, "concrete", "rubble"); ammo(57, 18.6, 58.4, 21, 1.1); ammo(71.4, 22.4, 73.6, 23.6, 1.1); k.crate(58.4, 27.4, 60.4, 29.4).crate(71.6, 28, 73.6, 30, 1.2).cask(72.4, 15.4).cask(77.8, 22).cask(77.8, 23); ammo(76.6, 15.4, 79, 16.6, 1.8); k.wall(70.4, 31, 70.4, 33.4, 0, H, "concrete", "bunker", [], 0.4); k.crate(77, 32, 79, 34);

  // ---------- creek ----------
  const bridge = (x0: number, x1: number, look: string, mat: "wood" | "concrete") => { k.box(x0, 44, x1, 52, -0.25, 0, mat, look).rail(x0, 44, x0, 52, 0).rail(x1, 44, x1, 52, 0); };
  bridge(8, 12, "planks", "wood"); bridge(39.5, 44.5, "planks", "wood"); bridge(71, 76, "slab", "concrete"); for (const x of [39.8, 43.9]) for (const z of [45.4, 50.2]) k.box(x, z, x + 0.3, z + 0.3, BED, -0.25, "wood", "pile");
  k.box(13.4, 44, 14, 52, -3, 0.4, "wood", "groyne").box(66, 44, 66.6, 52, -3, 0.4, "wood", "groyne"); for (const [a, b] of [[1, 8], [12, 13.4], [66.6, 71], [76, 83]]) k.bar(a, 44, b, 52, -3, 6, "body"); k.bar(8, 44.2, 12, 51.8, -3, -0.3, "body").bar(71, 44.2, 76, 51.8, -3, -0.3, "body");
  k.ramp(20, 39, 24, 44, "z", 0, BED, "wood", "sandramp", BED - 0.2).ramp(58, 40, 62, 44, "z", 0, BED, "wood", "sandramp", BED - 0.2).ramp(15, 50, 21, 52, "x", 0, BED, "wood", "sandramp", BED - 0.2).ramp(57, 50, 63, 52, "x", 0, BED, "wood", "sandramp", BED - 0.2);
  k.box(14, 50, 15, 52, BED, 0, "wood", "bankblock").box(56, 50, 57, 52, BED, 0, "wood", "bankblock");
  k.box(27.6, 45.6, 34.6, 48.2, BED, BED + 1.25, "wood", "hull").box(48.4, 47.6, 54.6, 50, BED, BED + 1.25, "wood", "hull"); drift(24.6, 48.6, 27, 49.8, 1.2, BED); k.crate(46.4, 45, 47.8, 46.4, 1.2, BED);

  // ---------- south bank ----------
  k.box(24.6, 52.8, 27.6, 55.4, 0, 2.6, "brick", "whitewash").gable(24.6, 52.8, 27.6, 55.4, 2.6, 1.1, "x", "brick", "tiles", 0.2).box(6.4, 54.6, 11, 56.4, 0, 2.5, "wood", "boards").box(51.6, 53.6, 54.6, 56.6, 0, 2.6, "concrete", "post"); // gauge hut and a watch post
  k.box(39, 55.4, 45, 56.8, 0, 2.6, "wood", "boards").box(47, 53, 51, 54.4, 0, 2.6, "wood", "boards").box(33.4, 53, 37.2, 54.4, 0, 2.6, "wood", "boards"); // landing board and net sheds break the long view over the creek
  bags(15.6, 55.4, 18.2, 56.7, 1.15); k.cask(48, 56.4).cask(49, 56.4); drift(61, 55.4, 64.6, 56.6, 1.2); k.cask(23.4, 53.4);

  // ---------- keeper's house ----------
  const E = 3; k.wall(14, 58, 34, 58, 0, E, "brick", "whitewash", [[24, 27, 0, 2.4], [18, 20, 1, 2.2], [30, 32, 1, 2.2]]).wall(14, 76, 34, 76, 0, E, "brick", "whitewash", [[18, 20, 1, 2.2], [27, 29, 1, 2.2]]).wall(14, 58, 14, 76, 0, E, "brick", "whitewash", [[64, 67, 0, 2.4], [70.5, 72.5, 1, 2.2]]).wall(34, 58, 34, 76, 0, E, "brick", "whitewash", [[64, 67, 0, 2.4], [70, 72, 1, 2.2]]);
  k.box(14, 58, 34, 76, E, E + 0.2, "wood", "planks").gable(14, 58, 34, 76, E + 0.2, 5.4, "x", "wood", "thatch", 0.5);
  k.wall(23, 58, 23, 68, 0, E, "brick", "whitewash", [[62.4, 65, 0, 2.4]], 0.2).wall(14, 69, 34, 69, 0, E, "brick", "whitewash", [[17, 19.6, 0, 2.4], [29, 31.4, 0, 2.4]], 0.2);
  k.box(20.6, 58.4, 22.6, 60, 0, 1.6, "brick", "stove").box(17, 61, 19.4, 62.4, 0, 0.95, "wood", "table").box(26.4, 61.6, 29, 63, 0, 0.95, "wood", "table").crate(31.6, 59, 33.6, 61).box(15, 74, 17, 75.6, 0, 1.15, "wood", "chest").box(23.6, 71, 26.4, 73.4, 0, 1.1, "wood", "bed").cask(32.6, 73.8).cask(16, 67.6);

  // ---------- battery ----------
  const bw = (x0: number, z0: number, x1: number, z1: number, holes: [number, number, number, number][] = []) => k.wall(x0, z0, x1, z1, 0, 2.7, "concrete", "bunker", holes, 0.6);
  bw(50.3, 60.3, 68.7, 60.3, [[57, 62, 1.15, 2.7]]); bw(50.3, 75.7, 68.7, 75.7); bw(50.3, 60.3, 50.3, 75.7, [[65, 68, 0, 2.7]]); bw(68.7, 60.3, 68.7, 75.7, [[65, 68, 0, 2.7]]); k.box(50, 70.4, 58, 76, 2.7, 3.1, "concrete", "slab"); // a roofed corner for the crew
  k.box(57.4, 63.2, 61.4, 67.2, 0, 0.45, "concrete", "slab").box(58.2, 62, 60.6, 66.6, 0.45, 2.1, "metal", "gun"); wall(58, 70.4, 58, 73, [], 0.4); ammo(64, 70, 66.4, 71.4, 1.1); bags(64.6, 62.4, 67.4, 63.6, 1.15); k.crate(53, 62, 55, 64); ammo(52, 73, 54.4, 74.4, 1.1); bags(62, 72.6, 63.3, 75, 1.15);

  // ---------- lanes and landing beach ----------
  k.ramp(38, 69, 46, 72, "z", 0, CREST, "wood", "sandramp", -0.2).ramp(38, 74, 46, 77, "z", CREST, 0, "wood", "sandramp", -0.2); // over the crest
  bags(6, 61, 8.6, 62.3, 1.15); k.crate(11, 70, 13, 72).cask(6, 75).cask(6, 76); k.crate(38, 61, 40, 63).cask(44.8, 63.4); drift(38, 72.4, 40.6, 73.5, 1.2, CREST); k.crate(76, 61, 78, 63); bags(71, 74.4, 73.6, 75.7, 1.15); drift(74.4, 71, 78, 72.2, 1.2);
  k.box(20, 79.4, 26, 82, 0, 1.5, "wood", "hull").box(57, 79.6, 63, 82.2, 0, 1.5, "wood", "hull"); k.crate(29, 79, 31, 81).cask(53, 79.4).cask(54, 79.4); for (const x of [14, 42, 70]) k.box(x, 84, x + 0.6, 87, -1, 0.9, "wood", "groyne");
  k.bar(0, 87, 84, 87.6, -3, 14, "body");

  // ---------- everything else is dunes: the further from the path, the higher ----------
  const near = (x: number, z: number) => { let m = 9; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const c = grid[z + j]?.[x + i]; if (c !== undefined && c !== "#" && c !== "%") m = Math.min(m, Math.max(Math.abs(i), Math.abs(j))); } return m; };
  const ring = grid.map((r, z) => r.map((c, x) => (c === "#" || c === "%" ? String(Math.min(5, near(x, z))) : "."))); for (const [n, h] of [["1", 2.3], ["2", 3], ["3", 3.6], ["4", 4.1], ["5", 4.5]] as const) cover(ring, n, (x0, z0, x1, z1) => { k.box(x0, z0, x1, z1, BED - 1, h, "plaster", "dune"); }, 40);
  cover(ring, "12345", (x0, z0, x1, z1) => { k.bar(x0, z0, x1, z1, 2.3, 14, "body"); }, 60);
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  const pts = (x0: number, z0: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx + 0.5, z: z0 + 0.5 })), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  // ---------- movable world ----------
  k.hang("door", 25.5, 58, 1, 1, "wood", "planks").hang("door", 14, 65.5, 1, 1, "wood", "planks").hang("door", 34, 65.5, 1, -1, "wood", "planks").hang("door", 73.3, 37.6, 1, -1, "metal", "steel").hang("door", 54.4, 24, 1, 1, "metal", "steel").glaze();
  k.put("bucket", [28.6, 24.4, Y], [52.6, 70], [48.4, 15.4], [39, 59.4], [7, 73.4], [15.4, 59.6]).put("carton", [76.4, 24.6], [61.6, 74.4], [32.6, 71.2], [56.4, 33]).put("can", [47.4, 28], [41, 69.4], [74.6, 59], [22, 54], [30, 81], [21.4, 28.6, Y]);

  return {
    id: "leuchtfeuer", name: "Leuchtfeuer", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 42, z: 76 },
    spawns: [pts(36, 2, 5, 3), pts(34, 80, 5, 4)],
    sites: [{ id: "A", rect: { x0: 9, z0: 18, x1: 25, z1: 31 }, center: { x: 20, z: 25.6 }, y: YARD }, { id: "B", rect: { x0: 58, z0: 17, x1: 73, z1: 30 }, center: { x: 66.4, z: 25.6 }, y: 0 }],
    zones: [
      { name: "Leuchtturm (A)", en: "Lighthouse (A)", rect: { x0: 4, z0: 14, x1: 30, z1: 36 } }, { name: "Bunker (B)", en: "Bunker (B)", rect: { x0: 54, z0: 14, x1: 74.4, z1: 31 }, inside: true }, { name: "Munition", en: "Magazine", rect: { x0: 74.4, z0: 14, x1: 80, z1: 31 }, inside: true }, { name: "Bunkergang", en: "Bunker hall", rect: { x0: 54, z0: 31, x1: 80, z1: 38 }, inside: true },
      { name: "Senke", en: "Hollow", rect: { x0: 30, z0: 12, x1: 54, z1: 44 } }, { name: "Westufer", en: "West bank", rect: { x0: 4, z0: 36, x1: 30, z1: 44 }, y0: -0.7 }, { name: "Ostufer", en: "East bank", rect: { x0: 54, z0: 38, x1: 80, z1: 44 }, y0: -0.7 },
      { name: "Priel", en: "Creek", rect: { x0: 14, z0: 39, x1: 66, z1: 52 }, y1: -0.6 }, { name: "Weststeg", en: "West bridge", rect: { x0: 1, z0: 44, x1: 14, z1: 52 } }, { name: "Mittelsteg", en: "Mid bridge", rect: { x0: 14, z0: 44, x1: 66, z1: 52 } }, { name: "Betonsteg", en: "Slab bridge", rect: { x0: 66, z0: 44, x1: 83, z1: 52 } },
      { name: "Südufer", en: "South bank", rect: { x0: 5, z0: 52, x1: 78, z1: 58 } }, { name: "Bohlenweg", en: "Boardwalk", rect: { x0: 4, z0: 58, x1: 14, z1: 78 } }, { name: "Wärterhaus", en: "Keeper's house", rect: { x0: 14, z0: 58, x1: 36, z1: 76 }, inside: true }, { name: "Dünenkamm", en: "Dune crest", rect: { x0: 36, z0: 58, x1: 48, z1: 78 } },
      { name: "Geschütz", en: "Battery", rect: { x0: 48, z0: 58, x1: 70, z1: 76 } }, { name: "Hohlweg", en: "Sunken path", rect: { x0: 70, z0: 58, x1: 78, z1: 78 } }, { name: "Nordstrand", en: "North beach", rect: { x0: 12, z0: 1, x1: 72, z1: 14 } }, { name: "Landestrand", en: "Landing beach", rect: { x0: 0, z0: 78, x1: 84, z1: 92 } },
    ],
    flood: [{ x0: 14, z0: 44, x1: 66, z1: 52 }, { x0: 20, z0: 39, x1: 24, z1: 44 }, { x0: 58, z0: 40, x1: 62, z1: 44 }], floodTop: BED + 0.5, pools: [{ x0: 1, z0: 44, x1: 13.5, z1: 52, y: -1 }, { x0: 66.5, z0: 44, x1: 83, z1: 52, y: -1 }],
    nadeSpots: [
      { site: "A", from: { x: 10, z: 50 }, to: { x: 14, z: 31, y: YARD }, kind: "nebel" }, { site: "A", from: { x: 36, z: 28 }, to: { x: 27, z: 24, y: YARD }, kind: "nebel" }, { site: "A", from: { x: 10, z: 48 }, to: { x: 18, z: 27, y: YARD }, kind: "blitz" },
      { site: "B", from: { x: 73, z: 50 }, to: { x: 68, z: 34 }, kind: "nebel" }, { site: "B", from: { x: 73.5, z: 40 }, to: { x: 67, z: 29 }, kind: "blitz" }, { site: "B", from: { x: 47, z: 29 }, to: { x: 56, z: 24 }, kind: "nebel" },
    ],
    rally: { A: { x: 22.5, z: 10.5 }, B: { x: 60.5, z: 10.5 } },
    holds: [
      { site: "A", x: 19.6, z: 29.4, look: { x: 9, z: 34 } }, { site: "A", x: 12.5, z: 16.5, look: { x: 31.5, z: 24 } }, { site: "A", x: 20.8, z: 29.6, look: { x: 26.5, z: 37.6 } }, { site: "A", x: 23.4, z: 22.4, look: { x: 11, z: 33 } },
      { site: "B", x: 68.5, z: 17.5, y: 0, look: { x: 67, z: 32 } }, { site: "B", x: 66.5, z: 20.4, y: 0, look: { x: 67, z: 32 } }, { site: "B", x: 52.9, z: 23.1, y: 0, look: { x: 61, z: 25.5 } }, { site: "B", x: 75.6, z: 26.6, y: 0, look: { x: 61, z: 25.5 } },
      { site: "mid", x: 35.4, z: 28.4, look: { x: 41, z: 40 } }, { site: "mid", x: 49.2, z: 29.9, look: { x: 42, z: 40 } },
    ],
    ladders: [],
    lanes: {
      A: [P([[9.5, 79], [9.5, 60], [12.4, 55], [10, 53], [10, 42]]), P([[42, 78], [41, 66], [35, 65.5], [25.5, 63], [25.5, 56.4], [21, 54], [10, 53], [10, 42]]), P([[42, 78], [42, 60], [37, 56], [18, 54], [22, 47, BED], [22, 38]]), P([[42, 78], [42, 54], [42, 41], [37, 27], [34, 24]])],
      B: [P([[74.5, 79], [74.5, 60], [73.5, 54], [73.5, 42]]), P([[42, 78], [47, 66.5], [55, 68.5], [67, 66.5], [74, 60], [73.5, 42]]), P([[42, 78], [42, 60], [46.6, 56], [56, 54], [63.6, 49, BED], [60, 39.5]]), P([[42, 78], [42, 54], [42, 41], [48, 28], [52, 24]])],
    },
    siteSpots: { A: P([[11.5, 26.5, Y], [18.5, 21.5, Y], [21.5, 28.5, Y], [16.5, 25.5, Y]]), B: P([[61.5, 23.5, 0], [68.5, 28.5, 0], [70.5, 18.5, 0], [60.5, 25.5, 0]]) },
    postplant: {
      A: [{ x: 22.5, z: 32.5, y: Y, look: { x: 17, z: 15 } }, { x: 10.5, z: 42.5, look: { x: 12, z: 30 } }, { x: 28.5, z: 30.5, y: Y, look: { x: 22, z: 15 } }, { x: 8.5, z: 24.5, y: Y, look: { x: 17, z: 15 } }],
      B: [{ x: 71.5, z: 34.5, y: 0, look: { x: 68, z: 16 } }, { x: 77.5, z: 27.5, y: 0, look: { x: 70, z: 27 } }, { x: 76.5, z: 20.5, y: 0, look: { x: 68, z: 16 } }, { x: 57.5, z: 28.5, y: 0, look: { x: 58, z: 15 } }],
    },
    roam: P([[42.5, 50.5], [9.5, 58.5], [42.5, 72.5], [28.5, 57], [66.5, 54.5], [74.5, 66.5], [28.5, 72.5], [36.5, 48.5, BED]]), push: P([[42.5, 40.5], [42.5, 53.5]]),
  };
}
