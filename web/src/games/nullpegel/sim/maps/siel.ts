// „Siel": a North Frisian lock village behind the dike. Brick, thatch and white window frames; everything above the ground is a solid.
// West: quay → pump hall (A) with gallery and roof light. Middle: alley → lock house on two storeys → square. East: village street,
// the deep canal below it and the tunnel from the lock house cellar → boat yard (B). The canal is what floods.
import { Kit } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = {
  "#": { top: 2.6, mat: "brick", ch: "#" }, ".": { top: 0, mat: "concrete", ch: "." }, ",": { top: 0, mat: "concrete", ch: "," }, "=": { top: 0, mat: "concrete", ch: "=" },
  x: { top: 0, mat: "brick", ch: "x" }, A: { top: 0, mat: "concrete", ch: "A" }, B: { top: 0, mat: "concrete", ch: "B" }, "~": { top: -2.4, mat: "concrete", ch: "~" }, b: { top: -3, mat: "water", ch: "b" }, "%": { top: 9, mat: "concrete", ch: "%" },
};

export function buildSiel(): MapDef {
  const w = 80, d = 104, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit();

  // ---------- ground ----------
  R(30, 2, 50, 12, "."); R(14, 4, 66, 10, "."); R(14, 10, 25, 12, "."); R(60, 10, 64, 12, "."); // defence: station yard and back road
  R(4, 12, 28, 34, "="); R(10, 16, 22, 28, "A"); // pump hall
  R(28, 12, 52, 30, "."); // lock square
  R(32, 30, 48, 52, "="); R(43, 46, 48, 48, "~"); // lock house with its cellar stairs
  R(2, 34, 32, 40, "."); R(2, 40, 11, 88, "."); R(11, 40, 27, 84, "b"); // pier, quay, harbour basin
  R(52, 12, 76, 38, "="); R(56, 18, 70, 30, "B"); // boat yard
  R(58, 38, 66, 88, "."); R(58, 62, 62, 70, "#"); R(48, 42, 66, 50, "."); // village street and the lane to the lock house
  R(66, 34, 72, 89, "~"); R(48, 45, 66, 49, "~"); // canal and tunnel
  R(38, 52, 42, 88, "."); R(36, 64, 44, 70, "."); // alley
  R(2, 88, 78, 94, "."); R(66, 88, 72, 89, "~"); R(14, 94, 66, 101, ","); // attackers' meadow behind the dike

  // ---------- defence yard ----------
  k.wall(28, 12, 52, 12, 0, 4, "brick", "brickwall", [[37, 43, 0, 2.9]]).crate(34, 6, 36, 8).crate(45, 6, 47, 8).box(39.4, 9.2, 40.6, 9.8, 0, 0.5, "wood", "bench");
  k.house(1, 1, 14, 12, 3.4, 4.6, "z", "house1").house(14, 1, 30, 4, 3.2, 1.6, "x", "house2").house(50, 1, 66, 4, 3.2, 1.6, "x", "house0").house(66, 1, 79, 12, 3.4, 4.6, "z", "house2").house(44, 10, 60, 11.85, 3, 1, "x", "house1", "tiles").box(30, 1, 50, 2, -0.3, 3.2, "brick", "brickwall").box(25, 10, 30, 11.85, 0, 3.6, "brick", "brickwall");

  // ---------- pump hall (A) ----------
  const H = 7;
  k.wall(4, 12, 28, 12, 0, H, "brick", "hall", [[14, 18, 0, 2.5], [18, 19, 3.2, 5.5], [22, 24, 4.4, 6.2], [25, 27, 4.4, 6.2]]).wall(4, 34, 28, 34, 0, H, "brick", "hall", [[6, 10, 0, 2.65], [13, 15, 4.4, 6.2], [16, 19, 1.35, 2.7], [21, 23, 4.4, 6.2]])
    .wall(4, 12, 4, 34, 0, H, "brick", "hall").wall(28, 12, 28, 34, 0, H, "brick", "hall", [[14, 16, 4.4, 6.2], [20, 24, 0, 2.65], [26, 28, 4.4, 6.2]]);
  k.ramp(3.4, 11.4, 13.5, 34.6, "x", H, H + 3.4, "wood", "thatch", H).ramp(18.5, 11.4, 28.6, 34.6, "x", H + 3.4, H, "wood", "thatch", H).box(13.5, 11.4, 18.5, 34.6, H + 3.34, H + 3.4, "glass", "rooflight");
  k.box(4, 12, 7, 27, 3, 3.2, "grate", "grate").box(7, 12, 19, 14, 3, 3.2, "grate", "grate").ramp(4, 27, 6, 33, "z", 3.2, 0, "grate", "steelstairs", 0); // gallery
  k.rail(7, 14, 7, 27, 3.2).rail(7, 14, 19, 14, 3.2).rail(19, 12, 19, 14, 3.2).rail(6, 27, 7, 27, 3.2).slopeRail("z", 6, 27, 33, 3.2, 0);
  k.box(18, 10, 19, 12, 3, 3.2, "grate", "grate").ramp(19, 10, 25, 12, "x", 3.2, 0, "grate", "steelstairs", 0).rail(18, 10, 18, 12, 3.2).rail(18, 10, 19, 10, 3.2).slopeRail("x", 10, 19, 25, 3.2, 0); // outside stairs of the defence
  k.box(12, 19, 14, 21, 0, 2.2, "metal", "pump").box(18, 24, 20, 26, 0, 2.2, "metal", "pump").box(12, 24.6, 13.4, 26, 0, 1.2, "metal", "motor").crate(23, 14, 26, 16, 2.6).crate(15, 30, 17, 32).cask(22, 29).cask(23, 29).crate(25, 26, 27, 28).crate(20.5, 17.5, 21.7, 18.7, 1.2);

  // ---------- lock square ----------
  k.house(36.5, 18.5, 41.5, 21.5, 2.7, 1.5, "x", "house3", "tiles").crate(33, 25, 35, 27).cask(45, 16).cask(46, 16).crate(29, 13, 31, 14, 1.3).crate(48, 26, 50, 28, 1.3).box(44, 21, 46.4, 21.8, 0, 0.9, "concrete", "trough");
  k.house(28.15, 30, 32, 34, 3, 1.8, "z", "house1").house(48.15, 30, 52, 42, 3.2, 2, "z", "house0");

  // ---------- lock house ----------
  const U = 3, T = 6;
  k.wall(32, 30, 48, 30, 0, T, "brick", "lockhouse", [[33.5, 35.5, 1.1, 2.3], [34, 36, 4, 5.4], [38, 42, 0, 2.5], [39, 41, 4, 5.4], [44, 46, 4, 5.4]]).wall(32, 52, 48, 52, 0, T, "brick", "lockhouse", [[34, 36, 4, 5.4], [38, 42, 0, 2.5], [39, 41, 4, 5.4], [44, 46, 4, 5.4]])
    .wall(32, 30, 32, 52, 0, T, "brick", "lockhouse", [[35, 38, 0, 2.4], [36, 38, 4, 5.4], [44, 46, 4, 5.4]]).wall(48, 30, 48, 52, -0.3, T, "brick", "lockhouse", [[42, 44, 0, 2.4], [43, 45, 4, 5.4]]).gable(32, 30, 48, 52, T, 5.4, "z", "wood", "thatch", 0.6);
  k.box(32, 30, 46, 52, U - 0.22, U, "wood", "planks").box(46, 30, 48, 32, U - 0.22, U, "wood", "planks").box(46, 38, 48, 52, U - 0.22, U, "wood", "planks").ramp(46, 32, 48, 38, "z", 0, U, "wood", "woodstairs", 0).rail(46, 32, 46, 38, U).rail(46, 32, 48, 32, U).slopeRail("z", 46, 32, 38, 0, U);
  k.wall(32, 40, 38, 40, 0, U - 0.22, "brick", "whitewash", [[34, 36, 0, 2.2], [36.9, 37.7, 1.3, 1.9]], 0.2).wall(38, 40, 48, 40, 0, U - 0.22, "wood", "boards", [[42, 44, 0, 2.2]], 0.12);
  k.ramp(43, 46, 48, 48, "x", 0, -2.4, "concrete", "stonestairs", -2.6).rail(43, 46, 48, 46, 0).rail(43, 48, 48, 48, 0);
  k.crate(33, 33, 34.4, 34.4, 1.2).cask(45, 41).crate(36, 48, 38, 50).crate(33, 44, 34, 47, 1).crate(36, 42, 38, 43, 1.1, U).crate(41, 33, 43, 34, 1.1, U).crate(33, 49, 35, 50.5, 1.1, U).box(39.8, 45, 40.2, 45.4, U, T, "wood", "post").box(39.8, 36, 40.2, 36.4, U, T, "wood", "post");

  // ---------- pier, quay, harbour ----------
  k.rail(11, 40, 27, 40, 0).rail(11, 40, 11, 84, 0).bar(11.05, 40.05, 27, 84, -3, 5, "body");
  k.crate(20, 35, 22, 36.4, 1.3).cask(28, 38).crate(4, 52, 6, 54).cask(7, 66).cask(8, 66).cask(7, 67).crate(3, 76, 5, 78).crate(8.6, 58, 10.4, 59.6, 1.3).crate(2, 62, 3.6, 65, 1.3).box(2, 44, 4, 48, 0, 1, "wood", "nets").crate(2, 70, 4, 71.5, 2.6);
  k.house(27, 40, 31.85, 52, 3.2, 2.4, "z", "house2").house(27, 52, 37.9, 63, 3.6, 4.6, "z", "house0").house(27, 63, 35.9, 72, 3.4, 4, "z", "house3").house(27, 72, 37.9, 84, 3.6, 4.6, "z", "house1").house(11, 84, 25, 87.9, 3.2, 2.2, "x", "house2").house(25, 84, 37.9, 87.9, 3.2, 2.2, "x", "house0", "tiles");
  k.ramp(-8, 12, 1.9, 88, "x", 3, 3.4, "concrete", "dike", -0.3).box(1.2, 34, 2, 88, 0, 2.6, "concrete", "seawall");

  // ---------- alley ----------
  k.box(38, 74, 42, 79, 3.4, 6.2, "brick", "house1").gable(37.9, 73.4, 42.1, 79.6, 6.2, 1.6, "x", "brick", "tiles", 0.1); // room over the street
  k.crate(36, 66, 38, 68).cask(43, 69).crate(38, 56, 39.2, 57.2, 1.2);
  k.house(42.1, 50.1, 57.9, 63, 3.6, 5, "x", "house2").house(44.1, 63, 57.9, 71, 3.4, 3.8, "x", "house0").house(42.1, 71, 57.9, 80, 3.6, 4.4, "x", "house3").house(42.1, 80, 57.9, 87.9, 3.4, 4, "x", "house1").house(58, 62.1, 61.9, 69.9, 3.2, 2, "z", "house1", "tiles");

  // ---------- boat yard (B) ----------
  k.wall(52, 12, 76, 12, 0, 3.6, "brick", "brickwall", [[60, 64, 0, 2.7]]).wall(52, 12, 52, 38, 0, 3.6, "brick", "brickwall", [[22, 26, 0, 2.7]]).wall(52, 38, 66, 38, 0, 3.6, "brick", "brickwall", [[59, 64, 0, 2.7]]).wall(72, 38, 76, 38, 0, 3.6, "brick", "brickwall").wall(76, 12, 76, 38, 0, 3.6, "brick", "brickwall");
  k.box(72, 12, 76, 22, 2.7, 2.9, "wood", "planks").ramp(74, 22, 76, 28, "z", 2.9, 0, "wood", "woodstairs", 0).rail(72, 12, 72, 22, 2.9).rail(72, 22, 74, 22, 2.9).slopeRail("z", 74, 22, 28, 2.9, 0).box(71.9, 14, 72.1, 14.2, 0, 5.4, "wood", "post").box(71.9, 21.6, 72.1, 21.8, 0, 5.4, "wood", "post").ramp(71, 11.8, 76.4, 22.6, "x", 5.4, 6.6, "wood", "tiles", 5.3); // net loft
  k.box(59, 21, 62, 28, 0, 2.3, "wood", "boat").crate(57, 15, 62, 17, 2.6).crate(65, 27, 70, 29, 1.3).crate(54, 32, 56, 34).cask(68, 20).cask(53, 27).crate(65, 21, 66.4, 22.4, 1.2).crate(72.4, 17, 73.6, 18.2, 1, 2.9).crate(54, 14, 55.5, 15.5, 1.3);
  k.house(52.1, 38.2, 57.9, 41.9, 3.2, 2, "x", "house3").box(65.6, 38.3, 72.4, 41, 1.1, 5.2, "brick", "sluice").gable(65.6, 38.3, 72.4, 41, 5.2, 2, "x", "wood", "thatch", 0.5).box(65.6, 38.3, 66, 41, -2.4, 1.1, "brick", "sluice").box(72, 38.3, 72.4, 41, -2.4, 1.1, "brick", "sluice");

  // ---------- village street, canal, tunnel ----------
  k.box(48.15, 45, 66, 49, -0.35, 0, "concrete", "klinker").ramp(66, 34, 72, 40, "z", 0, -2.4, "concrete", "klinkerramp", -2.6).ramp(66, 83, 72, 89, "z", -2.4, 0, "concrete", "klinkerramp", -2.6);
  k.rail(66, 34.2, 66, 38, 0).rail(72, 34.2, 72, 38, 0).rail(66, 41, 66, 83, 0);
  k.crate(59, 52, 61, 54).cask(64, 60).crate(63, 74, 65, 76, 1.3).crate(58, 78, 59.5, 80, 1.3).crate(55, 42, 57, 43.4, 1.2).crate(67, 60, 69, 61.5, 1.1, -2.4).crate(70, 72, 72, 73.5, 1.1, -2.4).crate(66, 51, 67.4, 52.4, 1.1, -2.4);
  k.house(72.1, 41, 79, 52, 3.4, 4, "z", "house0").house(72.1, 52, 79, 64, 3.6, 4.2, "z", "house2").house(72.1, 64, 79, 75, 3.4, 4, "z", "house3").house(72.1, 75, 79, 87.9, 3.6, 4.2, "z", "house1").box(76.1, 12, 79, 41, -0.3, 3.2, "brick", "brickwall");

  // ---------- attackers' meadow ----------
  k.crate(22, 90, 24, 92).crate(56, 90, 58, 92).house(1, 94, 13.9, 103, 3.4, 4.6, "x", "house3").house(66.1, 94, 79, 103, 3.4, 4.6, "x", "house0").ramp(14, 101, 66, 108, "z", 0.6, 3.6, "concrete", "dike", -0.3).box(1, 88, 2, 94, -0.3, 2.8, "brick", "brickwall").box(78, 88, 79, 94, -0.3, 2.8, "brick", "brickwall");

  // ground under a building belongs to the building
  for (let z = 1; z < d - 1; z++) for (let x = 1; x < w - 1; x++) if (grid[z][x] === "#" && k.s.some((s) => s.y0 <= 0 && s.y1 > 2.7 && !s.rise && !s.only && s.mat === "brick" && x + 0.5 > s.x0 && x + 0.5 < s.x1 && z + 0.5 > s.z0 && z + 0.5 < s.z1)) grid[z][x] = "x";
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  const pts = (x0: number, z0: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx + 0.5, z: z0 + 0.5 }));
  const B = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  // ---------- movable world ----------
  k.hang("door", 32, 36.5, 1, 1, "wood", "planks").hang("door", 35, 40, 1, 1, "wood", "planks").hang("door", 43, 40, 1, 1, "wood", "planks").hang("door", 48, 43, 1, -1, "wood", "planks").hang("vent", 37.3, 40, 1.6, 1, "grate", "vent").glaze();
  k.put("bucket", [33.2, 24.4], [44.2, 22.4], [7.4, 53], [57, 32.6], [21.6, 28.4], [40.6, 50.8]).put("carton", [46.6, 13.4], [23.4, 31.6], [9.4, 57.4], [66.8, 26.4], [36.6, 69], [35, 47.4]).put("can", [30.6, 22], [44, 30.8], [60.4, 46.6], [39.4, 60], [5.6, 72], [16.4, 23]);

  return {
    id: "siel", name: "Siel", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 40, z: 84 },
    lanes: {
      A: [B([[6, 80], [6, 50], [8, 37]]), B([[40, 82], [40, 54], [35, 44], [33, 36], [14, 37], [8, 36]]), B([[40, 82], [40, 50], [41, 32], [34, 23], [29, 22]])],
      B: [B([[63, 84], [64, 66], [62, 45], [61, 39]]), B([[40, 82], [40, 54], [42, 47], [50, 47, -2.4], [68, 47, -2.4], [69, 36]]), B([[69, 86], [69, 60, -2.4], [69, 44, -2.4], [69, 35]]), B([[40, 82], [40, 50], [41, 32], [46, 24], [51, 24]])],
    },
    siteSpots: { A: B([[12.5, 22.5], [16.5, 18.5], [19.5, 27.5], [14.5, 27.5]]), B: B([[57.5, 20.5], [64.5, 25.5], [67.5, 22.5], [57.5, 28.5]]) },
    postplant: {
      A: [{ x: 24.5, z: 31.5, look: { x: 16, z: 14 } }, { x: 8.5, z: 37.5, look: { x: 14, z: 22 } }, { x: 21.5, z: 28.5, look: { x: 28, z: 22 } }, { x: 5.5, z: 16.5, y: 3.2, look: { x: 15, z: 22 } }],
      B: [{ x: 62.5, z: 41.5, look: { x: 63, z: 24 } }, { x: 74.5, z: 33.5, look: { x: 60, z: 14 } }, { x: 54.5, z: 30.5, look: { x: 51, z: 24 } }, { x: 73.5, z: 15.5, y: 2.9, look: { x: 62, z: 24 } }],
    },
    roam: B([[40.5, 44.5], [6.5, 60.5], [40.5, 70.5], [20.5, 37.5], [56.5, 44.5], [36.5, 45.5, 3], [69.5, 57.5, -2.4]]), push: B([[40.5, 33.5], [40.5, 45.5]]),
    spawns: [pts(34, 4, 5, 3), pts(32, 96, 5, 4)],
    sites: [{ id: "A", rect: { x0: 10, z0: 16, x1: 22, z1: 28 }, center: { x: 16, z: 22 }, y: 0 }, { id: "B", rect: { x0: 56, z0: 18, x1: 70, z1: 30 }, center: { x: 63, z: 24 }, y: 0 }],
    zones: [
      { name: "Galerie", en: "Gallery", rect: { x0: 4, z0: 10, x1: 19, z1: 28 }, y0: 2.4, inside: true },
      { name: "Speicher", en: "Attic", rect: { x0: 32, z0: 30, x1: 48, z1: 52 }, y0: 2.4, inside: true },
      { name: "Netzboden", en: "Net loft", rect: { x0: 72, z0: 12, x1: 76, z1: 22 }, y0: 2.2, inside: true },
      { name: "Tunnel", en: "Tunnel", rect: { x0: 43, z0: 45, x1: 66, z1: 49 }, y1: -0.6, inside: true },
      { name: "Pumpenhalle (A)", en: "Pump hall (A)", rect: { x0: 4, z0: 12, x1: 28, z1: 34 }, inside: true },
      { name: "Bootshof (B)", en: "Boat yard (B)", rect: { x0: 52, z0: 12, x1: 76, z1: 38 } },
      { name: "Schleusenplatz", en: "Lock square", rect: { x0: 28, z0: 12, x1: 52, z1: 30 } },
      { name: "Schleusenhaus", en: "Lock house", rect: { x0: 32, z0: 30, x1: 48, z1: 52 }, inside: true },
      { name: "Pier", en: "Pier", rect: { x0: 11, z0: 34, x1: 32, z1: 40 } },
      { name: "Kaimauer", en: "Quay wall", rect: { x0: 0, z0: 34, x1: 11, z1: 88 } },
      { name: "Hafenbecken", en: "Harbour basin", rect: { x0: 11, z0: 40, x1: 27, z1: 84 } },
      { name: "Kanal", en: "Canal", rect: { x0: 66, z0: 34, x1: 72, z1: 89 } },
      { name: "Brücke", en: "Bridge", rect: { x0: 48, z0: 42, x1: 66, z1: 50 } },
      { name: "Dorfstraße", en: "Village street", rect: { x0: 58, z0: 38, x1: 66, z1: 88 } },
      { name: "Gasse", en: "Alley", rect: { x0: 34, z0: 52, x1: 46, z1: 88 } },
      { name: "Wachhof", en: "Guard yard", rect: { x0: 12, z0: 2, x1: 68, z1: 12 } },
      { name: "Deichwiese", en: "Dike meadow", rect: { x0: 0, z0: 88, x1: 80, z1: 104 } },
    ],
    flood: [{ x0: 66, z0: 34, x1: 72, z1: 89 }, { x0: 43, z0: 45, x1: 66, z1: 49 }], floodTop: -1.95, pools: [{ x0: 11, z0: 40, x1: 27, z1: 84, y: -1.15 }],
    nadeSpots: [
      { site: "A", from: { x: 8, z: 40 }, to: { x: 8, z: 32 }, kind: "nebel" }, { site: "A", from: { x: 31, z: 27 }, to: { x: 26, z: 23 }, kind: "nebel" },
      { site: "A", from: { x: 7, z: 38 }, to: { x: 12, z: 26 }, kind: "blitz" },
      { site: "B", from: { x: 62, z: 44 }, to: { x: 62, z: 34 }, kind: "nebel" }, { site: "B", from: { x: 62, z: 43 }, to: { x: 64, z: 31 }, kind: "blitz" },
      { site: "B", from: { x: 44, z: 28 }, to: { x: 54, z: 24 }, kind: "nebel" },
    ],
    rally: { A: { x: 22.5, z: 8.5 }, B: { x: 62.5, z: 8.5 } },
    // found by search: body behind cover, one approach in view, few others
    holds: [
      { site: "A", x: 20.5, z: 24.5, look: { x: 17.5, z: 38.5 } }, { site: "A", x: 4.5, z: 26.5, look: { x: 25.5, z: 22.5 } }, { site: "A", x: 25.5, z: 30.5, look: { x: 8.5, z: 37.5 } }, { site: "A", x: 18.5, z: 10.5, y: 3.2, look: { x: 13.5, z: 28.5 } },
      { site: "B", x: 67.5, z: 21.5, look: { x: 67.5, z: 34.5 } }, { site: "B", x: 55.5, z: 12.5, look: { x: 51.5, z: 24.5 } }, { site: "B", x: 61.5, z: 13.5, look: { x: 68.5, z: 34.5 } }, { site: "B", x: 58.5, z: 22.5, look: { x: 40.5, z: 28.5 } },
      { site: "mid", x: 51.5, z: 27.5, look: { x: 38.5, z: 29.5 } }, { site: "mid", x: 37.5, z: 25.5, look: { x: 42.5, z: 41.5 } },
    ],
    start: { x: 40.5, z: 92.5 }, targets: ([[40, 72], [41, 60.5], [38, 58], [40, 46], [44, 34], [36, 34], [9, 70], [5, 50], [19, 37], [40, 24]] as const).map(([x, z]) => ({ x: x + 0.5, z: z + 0.5 })),
    ladders: [{ x: 62, z: 15, top: 2.6, face: -1 }],
  };
}
