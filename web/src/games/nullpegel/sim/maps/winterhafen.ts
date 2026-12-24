// „Winterhafen": a fishing harbour in deep frost. The basin in the middle is frozen over, one walks on the ice a good metre below the quays and between the boats that are stuck in it.
// West: slip beach → quay road → market hall (A), with a side way through the cold store. Middle: net alley → down onto the ice → up to the clock tower.
// East: inn lane → quay road → cutter quay (B), with a side way through the ice works.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

export const ICE = -1.2;
const GROUND: Record<string, Cell> = {
  "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "=" }, ",": { top: 0, mat: "wood", ch: "," }, "~": { top: ICE, mat: "concrete", ch: "~" },
  A: { top: 0, mat: "concrete", ch: "A" }, B: { top: 0, mat: "wood", ch: "B" },
};

export function buildWinterhafen(): MapDef {
  const w = 84, d = 92, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), snow = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "plaster", "snowbank"), fish = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "wood", "fishbox"), ice = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "concrete", "iceblocks"), rack = (x0: number, z0: number, x1: number, z1: number) => k.box(x0, z0, x1, z1, 0, 2.5, "wood", "netrack"), post = (x: number, z: number, h: number, r = 0.18) => k.box(x - r, z - r, x + r, z + r, 0, h, "metal", "column");

  // ---------- ground: , = snow, . = swept floor, ~ = ice ----------
  R(30, 1, 54, 6, ","); R(14, 5, 70, 10, ","); R(13, 10, 17, 13, ","); R(24, 10, 28, 13, ","); R(57, 10, 60, 13, ","); R(67, 10, 70, 13, ","); // street of the captains
  R(8, 13, 31, 38, "."); R(11, 17, 24, 30, "A"); R(31, 23, 34, 26, ","); R(13, 38, 17, 40, ","); R(20, 38, 31, 45, "."); // market hall and cold store
  R(34, 12, 51, 30, ","); R(51, 22, 54, 26, ","); // clock square
  R(54, 13, 80, 38, ","); R(59, 15, 73, 27, "B"); R(69, 38, 73, 40, ","); R(54, 29, 66, 38, "."); R(58, 38, 61, 40, ","); // cutter quay and ice works
  R(4, 40, 20, 50, ","); R(20, 45, 31, 50, ","); R(31, 40, 33, 50, ","); R(51, 40, 80, 50, ","); R(33, 30, 51, 50, "~"); // quay road and basin
  R(4, 50, 18, 78, ","); R(18, 62, 20, 65, ","); // slip beach
  R(20, 54, 34, 74, "."); R(26, 50, 29, 54, ","); R(34, 66, 36, 69, ","); // smokehouse
  R(36, 62, 43, 78, ","); R(36, 62, 48, 68, ","); R(43, 50, 48, 68, ","); R(48, 63, 52, 66, ","); // net alley with a bend
  R(52, 56, 67, 74, "."); R(58, 50, 61, 56, ","); R(67, 69, 70, 72, ","); // inn
  R(70, 50, 78, 78, ","); R(3, 78, 81, 86, ","); // lane, arrival

  // ---------- street of the captains ----------
  k.crate(35, 6.4, 37, 8.4).crate(47.4, 6.4, 49.4, 8.4); snow(20, 5, 23.6, 6.3, 1.15); snow(61, 8.7, 64.6, 10, 1.15);

  // ---------- market hall (A) ----------
  const H = 6.6; k.wall(8.2, 13.2, 30.8, 13.2, 0, H + 0.12, "brick", "market", [[13.4, 16.4, 0, 2.6], [24.6, 27.4, 0, 2.6], [18.4, 22, 3.8, 5.8]], 0.4).wall(8.2, 37.8, 30.8, 37.8, 0, H + 0.12, "brick", "market", [[13.4, 16.6, 0, 3], [26.4, 28.8, 0, 2.4], [19.4, 23, 3.8, 5.8]], 0.4).wall(8.2, 13.2, 8.2, 37.8, 0, H + 0.12, "brick", "market", [[16, 19, 3.8, 5.8], [24, 27, 3.8, 5.8], [32, 35, 3.8, 5.8]], 0.4).wall(30.8, 13.2, 30.8, 37.8, 0, H + 0.12, "brick", "market", [[23, 26, 0, 2.8], [15.6, 19, 3.8, 5.8], [30, 33, 3.8, 5.8]], 0.4);
  k.gable(8, 13, 31, 38, H, 3.2, "z", "metal", "snowroof", 0.4); for (const x of [13.4, 25.6]) for (const z of [20, 31.4]) post(x, z, H);
  k.box(14.6, 18, 20.6, 19.2, 0, 1.15, "wood", "stall").box(16.4, 27.4, 22.4, 28.6, 0, 1.15, "wood", "stall").box(26.6, 17, 29.6, 20, 0, 2.6, "wood", "kiosk"); fish(8.6, 24.4, 10.6, 26.8, 1.15); fish(23, 27.8, 25.4, 29, 1.15); k.crate(9, 27.6, 11, 29.4, 1.15).box(27, 30, 29.8, 32, 0, 2.6, "wood", "kiosk").crate(27.8, 13.8, 29.6, 15.4, 1.15); ice(22.6, 22.4, 24, 25, 1.15);
  k.wall(20.2, 38, 20.2, 44.8, 0, 3.2, "brick", "coldwall", [], 0.3).wall(20.2, 44.8, 30.8, 44.8, 0, 3.2, "brick", "coldwall", [[22.6, 25.2, 0, 2.4]], 0.3).wall(30.8, 38, 30.8, 44.8, 0, 3.2, "brick", "coldwall", [], 0.3).box(20, 38, 31, 45, 3.2, 3.5, "concrete", "coldroof"); k.box(29.2, 40, 30.6, 44, 0, 2, "metal", "shelf"); fish(20.5, 38.4, 22.4, 40.4, 1.15); ice(25.2, 40.8, 28, 42, 2.3);

  // ---------- clock square ----------
  k.box(39.4, 18, 45, 24.4, 0, 6, "brick", "clocktower"); k.crate(35, 14.4, 37, 16.4).cask(49.6, 13).cask(49.6, 14.2).box(48, 19.4, 50.6, 21.4, 0, 2.6, "wood", "kiosk"); snow(47, 26.4, 50.4, 27.7, 1.15); fish(35, 27, 37.4, 28.4, 1.15);

  // ---------- cutter quay (B) and ice works ----------
  k.box(61, 17.6, 64, 24.4, 0, 2.3, "wood", "boat").crate(55, 14, 57, 16); fish(69.6, 21.6, 71.8, 24, 1.15); rack(74.6, 16, 75.2, 20); snow(65.6, 14, 69, 15.2, 1.15); k.box(77, 24.4, 79.4, 27, 0, 1.5, "metal", "winch"); fish(75.6, 32.6, 78, 34.6, 1.15); ice(67, 30, 68.6, 32.6, 1.15); k.cask(54.4, 19.6).cask(54.4, 20.8);
  const E = 4.6; k.wall(54.2, 29.2, 65.8, 29.2, 0, E, "wood", "timber", [[55.6, 58.2, 0, 2.4], [60.4, 63, 2.6, 3.8]], 0.3).wall(54.2, 37.8, 65.8, 37.8, 0, E, "wood", "timber", [[58.2, 60.8, 0, 2.4], [62.4, 64.6, 2.6, 3.8]], 0.3).wall(54.2, 29.2, 54.2, 37.8, 0, E, "wood", "timber", [], 0.3).wall(65.8, 29.2, 65.8, 37.8, 0, E, "wood", "timber", [[33.4, 36, 0, 2.4]], 0.3).box(54, 29, 66, 38, E, E + 0.3, "wood", "flatroof"); k.box(59.6, 32, 62.4, 34.4, 0, 2.4, "metal", "icemaker"); ice(54.6, 35, 56.8, 37.2, 1.15);

  // ---------- frozen basin ----------
  k.ramp(40, 30, 44, 33.6, "z", 0, ICE, "concrete", "stonestairs", ICE - 0.2).ramp(33, 42, 36.6, 46, "x", 0, ICE, "wood", "boardramp", ICE - 0.2).ramp(47.4, 42, 51, 46, "x", ICE, 0, "wood", "boardramp", ICE - 0.2).ramp(43.4, 46.4, 47, 50, "z", ICE, 0, "concrete", "stonestairs", ICE - 0.2);
  k.box(35.4, 33.4, 38.4, 39.6, ICE, 1, "wood", "iceboat").box(46.4, 32.4, 49.4, 38.4, ICE, 1, "wood", "iceboat"); ice(41, 39.4, 43.8, 41, 1.15, ICE); snow(38.4, 47.2, 41.4, 48.6, 1.15, ICE); k.cask(45, 41.6, ICE);

  // ---------- quay road ----------
  k.crate(7, 43, 9, 45); snow(15.6, 46.4, 19, 47.7, 1.15); k.crate(26.6, 47.8, 28.6, 49.8); rack(31.6, 40, 32.2, 41.8); rack(31.4, 46.6, 32, 50); rack(52.4, 46.6, 53, 50); fish(56, 42, 58.4, 44, 1.15); snow(63, 46.6, 66.4, 47.9, 1.15); k.box(70.6, 43, 73.4, 45.4, 0, 2.5, "metal", "coldbox").crate(66.4, 40.4, 68.4, 42.4);

  // ---------- slip beach, smokehouse ----------
  k.box(6, 55, 9, 61.8, 0, 2.3, "wood", "boat").box(12.4, 66, 15.4, 72.8, 0, 2.3, "wood", "boat").crate(15.6, 52.4, 17.6, 54.4); snow(4, 66.6, 7.2, 67.9, 1.15); fish(14, 58.4, 16.2, 60.4, 1.15);
  const Q = 4.8; k.wall(20.2, 54.2, 33.8, 54.2, 0, Q + 0.24, "brick", "smokewall", [[26.2, 28.8, 0, 2.4], [21.6, 24, 2.6, 3.8]], 0.3).wall(20.2, 73.8, 33.8, 73.8, 0, Q + 0.24, "brick", "smokewall", [[23, 25.4, 2.6, 3.8], [28.6, 31, 2.6, 3.8]], 0.3).wall(20.2, 54.2, 20.2, 73.8, 0, Q + 0.24, "brick", "smokewall", [[62.2, 64.8, 0, 2.4], [68, 70.4, 2.6, 3.8]], 0.3).wall(33.8, 54.2, 33.8, 73.8, 0, Q + 0.24, "brick", "smokewall", [[66.2, 68.8, 0, 2.4], [57, 59.4, 2.6, 3.8]], 0.3).gable(20, 54, 34, 74, Q, 3.6, "z", "metal", "snowroof", 0.4);
  k.box(20.5, 55.6, 22.5, 60, 0, 2.6, "brick", "smoker").box(20.5, 66.6, 22.5, 71, 0, 2.6, "brick", "smoker").wall(27.4, 60, 27.4, 67.4, 0, 2.8, "brick", "smokewall", [], 0.3).crate(31.4, 55, 33.4, 57).cask(32.4, 62).cask(32.4, 63.2); fish(28.6, 70.8, 31, 73, 1.15); fish(23.6, 72, 25, 73.4, 0.9);

  // ---------- net alley, inn ----------
  k.crate(36.4, 72, 38.4, 74).crate(45.6, 53, 47.6, 55).cask(43.4, 58).cask(43.4, 59.2); fish(41.4, 65.2, 43.6, 67.4, 1.15); rack(39.8, 62.2, 41.8, 62.8); snow(39.8, 75, 42.8, 76.2, 1.15);
  const I = 3.4; k.wall(52.2, 56.2, 66.8, 56.2, 0, I, "wood", "inn", [[58.2, 60.8, 0, 2.4], [54, 56, 1.1, 2.4], [63, 65, 1.1, 2.4]], 0.3).wall(52.2, 73.8, 66.8, 73.8, 0, I, "wood", "inn", [[54.4, 56.4, 1.1, 2.4], [63, 65, 1.1, 2.4]], 0.3).wall(52.2, 56.2, 52.2, 73.8, 0, I, "wood", "inn", [[63.2, 65.8, 0, 2.4]], 0.3).wall(66.8, 56.2, 66.8, 73.8, 0, I, "wood", "inn", [[69.2, 71.8, 0, 2.4]], 0.3).box(52, 56, 67, 74, I, I + 0.24, "wood", "innfloor").gable(52, 56, 67, 74, I + 0.24, 4, "z", "metal", "snowroof", 0.4);
  k.wall(61.8, 56.4, 61.8, 73.6, 0, I, "wood", "panel", [[58, 60.6, 0, 2.4], [66.6, 69.2, 0, 2.4]], 0.24).box(53, 69.4, 58.4, 70.4, 0, 1.15, "wood", "bar").box(60, 63, 61.6, 65, 0, 2.2, "brick", "stove").box(54.4, 58.6, 56, 60.2, 0, 0.8, "wood", "table").box(55.8, 65.6, 57.4, 67.2, 0, 0.8, "wood", "table").box(63.4, 62.6, 65.4, 64.2, 0, 0.8, "wood", "table"); fish(62.2, 71.6, 64.2, 73.4, 1.15);

  // ---------- lane and arrival ----------
  snow(74.6, 54.4, 78, 55.7, 1.15); k.crate(70, 60, 72, 62).cask(77, 64).cask(77, 65.2).crate(74, 72.6, 76, 74.6); snow(29, 79.6, 32.4, 80.9, 1.15); k.crate(23, 80, 25, 82).cask(53.6, 80).cask(53.6, 81.2); fish(60, 80, 62.4, 82, 1.15);

  // ---------- everything else is built over ----------
  cover(grid, "#%", (a, b, c, e, n, small) => k.box(a, b, c, e, -0.3, small ? 3.6 : [4.6, 5.6, 6.6][n % 3], n % 3 === 1 && !small ? "brick" : "wood", small ? "home3" : `home${n % 3}`));
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  const pts = (a: number, b: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: a + i * dx + 0.5, z: b + 0.5 })), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  // ---------- movable world ----------
  k.hang("door", 14.9, 13.2, 1, 1, "wood", "planks").hang("door", 26, 13.2, 1, 1, "wood", "planks").hang("door", 27.6, 37.8, 1, 1, "metal", "sheet").hang("door", 20.2, 63.5, 1, 1, "wood", "planks").hang("door", 52.2, 64.5, 1, 1, "wood", "planks").hang("door", 66.8, 70.5, 1, -1, "wood", "planks").hang("door", 59.5, 37.8, 1, -1, "wood", "planks").glaze();
  k.put("bucket", [18, 21], [55.4, 32], [29.6, 55.4], [41.4, 69], [40.4, 28.6]).put("cone", [9.6, 47], [58.8, 45], [73.4, 28.6], [10.4, 63]).put("carton", [25, 36.6], [64.6, 57.4], [32.4, 71], [23.4, 43.4]).put("can", [54.8, 69], [37.4, 65], [70.8, 47.6], [12, 80]);

  return {
    id: "winterhafen", name: "Winterhafen", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 40, z: 76 },
    spawns: [pts(36, 2, 5, 3), pts(34, 80, 5, 4)],
    sites: [{ id: "A", rect: { x0: 11, z0: 17, x1: 24, z1: 30 }, center: { x: 18, z: 23.4 }, y: 0 }, { id: "B", rect: { x0: 59, z0: 15, x1: 73, z1: 27 }, center: { x: 67, z: 20.6 }, y: 0 }],
    zones: [
      { name: "Kühlhaus", en: "Cold store", rect: { x0: 20, z0: 38, x1: 31, z1: 45 }, inside: true }, { name: "Markthalle (A)", en: "Market hall (A)", rect: { x0: 8, z0: 13, x1: 31, z1: 38 }, inside: true }, { name: "Eiswerk", en: "Ice works", rect: { x0: 54, z0: 29, x1: 66, z1: 38 }, inside: true }, { name: "Kutterkai (B)", en: "Cutter quay (B)", rect: { x0: 54, z0: 13, x1: 80, z1: 38 } },
      { name: "Uhrplatz", en: "Clock square", rect: { x0: 31, z0: 12, x1: 54, z1: 30 } }, { name: "Eisbecken", en: "Frozen basin", rect: { x0: 33, z0: 30, x1: 51, z1: 50 } }, { name: "Westkai", en: "West quay", rect: { x0: 4, z0: 38, x1: 33, z1: 50 } }, { name: "Ostkai", en: "East quay", rect: { x0: 51, z0: 38, x1: 80, z1: 50 } },
      { name: "Räucherei", en: "Smokehouse", rect: { x0: 20, z0: 50, x1: 36, z1: 74 }, inside: true }, { name: "Slipstrand", en: "Slip beach", rect: { x0: 3, z0: 50, x1: 20, z1: 78 } }, { name: "Gasthaus", en: "Inn", rect: { x0: 52, z0: 56, x1: 67, z1: 74 }, inside: true }, { name: "Netzgasse", en: "Net alley", rect: { x0: 36, z0: 50, x1: 52, z1: 78 } }, { name: "Laternenweg", en: "Lantern lane", rect: { x0: 56, z0: 50, x1: 78, z1: 78 } },
      { name: "Kapitänsstraße", en: "Captains' street", rect: { x0: 12, z0: 1, x1: 72, z1: 13 } }, { name: "Eiskante", en: "Ice edge", rect: { x0: 0, z0: 78, x1: 84, z1: 92 } },
    ],
    flood: [], floodTop: -9,
    nadeSpots: [
      { site: "A", from: { x: 9.6, z: 47.6 }, to: { x: 15, z: 35 }, kind: "nebel" }, { site: "A", from: { x: 37.6, z: 26 }, to: { x: 29, z: 24.5 }, kind: "nebel" }, { site: "A", from: { x: 12, z: 43 }, to: { x: 14.6, z: 33 }, kind: "blitz" },
      { site: "B", from: { x: 73, z: 48 }, to: { x: 71, z: 34 }, kind: "nebel" }, { site: "B", from: { x: 75, z: 45.4 }, to: { x: 71, z: 31 }, kind: "blitz" }, { site: "B", from: { x: 47, z: 24.6 }, to: { x: 56, z: 24 }, kind: "nebel" },
    ],
    rally: { A: { x: 21, z: 8 }, B: { x: 63.5, z: 7.4 } },
    holds: [
      { site: "A", x: 11.4, z: 15.4, y: 0, look: { x: 15, z: 37 } }, { site: "A", x: 22, z: 26, y: 0, look: { x: 27.4, z: 36.8 } }, { site: "A", x: 21.4, z: 15.6, y: 0, look: { x: 31, z: 24.5 } }, { site: "A", x: 29.4, z: 26.8, y: 0, look: { x: 27.6, z: 37 } },
      { site: "B", x: 66.4, z: 20.4, look: { x: 71, z: 38 } }, { site: "B", x: 58, z: 16.4, look: { x: 54, z: 24 } }, { site: "B", x: 78, z: 29, look: { x: 71, z: 38 } }, { site: "B", x: 76.4, z: 21.6, look: { x: 66.4, z: 34.7 } },
      { site: "mid", x: 46.4, z: 14.6, look: { x: 46.6, z: 30 } }, { site: "mid", x: 36, z: 17.6, look: { x: 38, z: 30 } },
    ],
    ladders: [],
    lanes: {
      A: [P([[10, 76], [10.6, 63], [11, 50], [15, 41]]), P([[39, 78], [38, 68], [30.4, 68.4], [24.6, 62], [27.6, 52], [23.9, 46], [27.6, 39.4]]), P([[39, 78], [38, 65], [45.4, 62], [45, 51], [35, 44], [24, 46.4], [15, 41]]), P([[39, 78], [38, 65], [45.4, 62], [45, 48], [42, 32], [37, 25.6], [32, 24.5]])],
      B: [P([[74, 76], [74, 50], [74.6, 45], [71, 41]]), P([[39, 78], [38, 65], [50, 64.5], [59.4, 58], [59.5, 48], [59.5, 41]]), P([[39, 78], [38, 65], [45.4, 62], [45, 48], [49, 44], [62, 44.6], [71, 41]]), P([[39, 78], [38, 65], [45.4, 62], [45, 48], [42, 32], [47, 25], [52, 24]])],
    },
    siteSpots: { A: P([[12.5, 18.6], [18, 24.4], [22.5, 20.6], [14.6, 28.6]]), B: P([[60, 25.4], [66.4, 18.4], [68, 25.4], [72.6, 19.4]]) },
    postplant: {
      A: [{ x: 24.6, z: 32, y: 0, look: { x: 15, z: 14.6 } }, { x: 15.4, z: 41, look: { x: 15.2, z: 26 } }, { x: 10.6, z: 30, y: 0, look: { x: 26, z: 15 } }, { x: 27.6, z: 28.6, y: 0, look: { x: 20, z: 21 } }],
      B: [{ x: 78, z: 30.4, look: { x: 68.5, z: 14 } }, { x: 71, z: 36, look: { x: 68.5, z: 14 } }, { x: 57.2, z: 27.4, look: { x: 58.5, z: 14 } }, { x: 72.6, z: 28, look: { x: 68.5, z: 13 } }],
    },
    roam: P([[45.4, 56], [11, 57.5], [39, 70], [23, 47.4], [57, 62.6], [74, 60], [28.6, 58]]), push: P([[42, 35.4], [45.2, 51]]),
  };
}
