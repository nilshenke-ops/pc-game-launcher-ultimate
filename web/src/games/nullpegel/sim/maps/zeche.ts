// „Zeche": a coking plant in the late morning haze. West: coal store → oven yard (A) in front of the glowing battery. Middle: pipe alley → rail yard → pithead under the winding tower.
// East: loading road → blower hall (B). The sieve house has an upper floor, and from there a covered conveyor bridge runs over the tracks right onto the gallery at A.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

export const DECK = 3.2;
const GROUND: Record<string, Cell> = {
  "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "=" }, ",": { top: 0, mat: "concrete", ch: "," }, ":": { top: 0, mat: "concrete", ch: ":" },
  A: { top: 0, mat: "concrete", ch: "A" }, B: { top: 0, mat: "concrete", ch: "B" },
};

export function buildZeche(): MapDef {
  const w = 84, d = 92, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), coal = (x0: number, z0: number, x1: number, z1: number, h: number) => k.box(x0, z0, x1, z1, 0, h, "concrete", "coal"), wagon = (x0: number, z0: number, x1: number, z1: number) => k.box(x0, z0, x1, z1, 0, 2.5, "metal", "wagon"), post = (x: number, z: number, h: number, r = 0.2, y = 0) => k.box(x - r, z - r, x + r, z + r, y, h, "metal", "column");

  // ---------- ground: . = concrete, , = slag, : = ballast of the tracks ----------
  R(30, 1, 54, 6, "."); R(14, 5, 70, 10, "."); R(14, 10, 18, 14, "."); R(24, 10, 28, 14, "."); R(57, 10, 60, 12, "."); R(67, 10, 70, 12, "."); // back road of the defence
  R(8, 14, 30, 38, "."); R(11, 18, 24, 30, "A"); R(30, 23, 33, 26, "."); R(13, 38, 17, 40, "."); // oven yard
  R(33, 12, 51, 36, ","); R(39, 36, 45, 40, ","); // pithead
  R(54, 12, 80, 38, "."); R(59, 16, 73, 29, "B"); R(51, 22, 54, 26, "."); R(70, 38, 74, 40, "."); // blower hall
  R(4, 40, 80, 48, ":"); // rail yard
  R(4, 48, 12, 78, ","); R(12, 70, 14, 74, ","); // coal store
  R(14, 52, 34, 74, "."); R(27, 48, 31, 52, "."); R(34, 66, 40, 69, ","); // sieve house
  R(40, 48, 46, 78, ","); R(38, 57, 48, 63, ","); R(46, 60, 50, 63, ","); // pipe alley
  R(50, 54, 68, 72, "."); R(68, 63, 72, 66, "."); // pit baths
  R(71, 48, 78, 78, "."); // loading road
  R(21, 38, 26, 40, "."); R(21, 48, 26, 52, "."); // below the ends of the conveyor bridge, walled up
  R(3, 78, 81, 86, ","); // arrival yard of the attack

  // ---------- back road ----------
  k.crate(34, 6, 36, 8).crate(48, 6, 50, 8); k.box(20, 5, 23, 6.4, 0, 1.2, "metal", "coil").box(61, 8.6, 65, 10, 0, 1.2, "metal", "pipestack");

  // ---------- oven yard (A) ----------
  k.box(2, 14, 8, 38, 0, 6.2, "brick", "ovens"); // the battery: a row of glowing doors
  const B0 = DECK; k.wall(8, 38, 30, 38, 0, B0, "brick", "brickwall", [[13, 17, 0, B0]]).wall(30, 14, 30, 38, 0, B0, "brick", "brickwall", [[23, 26, 0, 2.8]]).wall(8, 14, 30, 14, 0, B0, "brick", "brickwall", [[14, 18, 0, B0], [24, 28, 0, B0]]);
  k.box(18.6, 34.4, 29.85, 37.85, DECK - 0.2, DECK, "grate", "grate").rail(18.6, 34.4, 27, 34.4, DECK).rail(18.6, 34.4, 18.6, 37.85, DECK).ramp(27, 28, 29, 34.4, "z", 0, DECK, "grate", "steelstairs", 0).slopeRail("z", 27, 28, 34.4, 0, DECK); for (const x of [19, 26.4]) post(x, 34.8, DECK - 0.2, 0.14); // gallery of the conveyor
  k.box(13.4, 21, 15.8, 25.4, 0, 2.3, "metal", "quenchcar").crate(24.6, 16, 26.8, 18, 1.2).cask(28.6, 19).cask(28.6, 20.2).crate(20, 28.6, 22, 30.6, 1.15).crate(9.4, 32.6, 11.4, 34.6, 1.15); coal(19.4, 17.4, 22.4, 19.6, 1.15); k.box(8, 26.6, 9.6, 29, 0, 1.15, "metal", "plates");

  // ---------- pithead ----------
  k.box(39, 19, 45, 27, 0, 4.6, "brick", "shafthouse"); k.crate(34.6, 15, 36.6, 17).crate(48, 28.6, 50, 30.6).cask(49.4, 14).cask(49.4, 15.2); k.box(34, 29, 36.6, 30.4, 0, 1.15, "metal", "plates").box(41, 30.6, 44.4, 32, 0, 1.15, "metal", "pipestack"); k.box(47.6, 19.4, 50.4, 21.4, 0, 2.6, "metal", "cabinet");

  // ---------- blower hall (B) ----------
  const H = 7.4, wall = (x0: number, z0: number, x1: number, z1: number, holes: [number, number, number, number][] = []) => k.wall(x0, z0, x1, z1, 0, H, "brick", "hall", holes, 0.5);
  wall(54.2, 12.2, 79.8, 12.2, [[57, 60, 0, 2.6], [67, 70, 0, 2.6], [62, 65, 3.6, 6.2], [73, 76, 3.6, 6.2]]); wall(54.2, 37.8, 79.8, 37.8, [[70, 74, 0, 3], [57, 60, 3.6, 6.2], [63, 66, 3.6, 6.2], [76, 78.6, 3.6, 6.2]]); wall(54.2, 12.2, 54.2, 37.8, [[22, 26, 0, 2.8], [15, 18, 3.6, 6.2], [30, 33, 3.6, 6.2]]); wall(79.8, 12.2, 79.8, 37.8, [[15, 18, 3.6, 6.2], [22, 25, 3.6, 6.2], [30, 33, 3.6, 6.2]]);
  k.gable(54, 12, 80, 38, H, 3.4, "z", "metal", "hallroof", 0.3);
  k.box(61, 19, 62.2, 23.4, 0, 3, "metal", "flywheel").box(62.2, 19.6, 66.6, 22.8, 0, 1.35, "metal", "blower").box(69.2, 24.2, 70.4, 28.6, 0, 3, "metal", "flywheel").box(70.4, 24.8, 74.4, 28, 0, 1.35, "metal", "blower");
  k.wall(54.4, 31.4, 66.4, 31.4, 0, 3, "brick", "tiled", [[58, 60.8, 0, 2.4]], 0.24).wall(66.4, 31.4, 66.4, 37.6, 0, 3, "brick", "tiled", [[33, 35.8, 0, 2.4]], 0.24).box(54.4, 31.3, 66.5, 37.6, 3, 3.2, "concrete", "slab"); // switch room in the south-west corner
  k.crate(76.6, 13.4, 78.6, 15.4).box(76.8, 20, 79.4, 23.4, 0, 2.6, "metal", "cabinet").crate(56.4, 27.4, 58.4, 29.4, 1.15).cask(55.4, 17).cask(55.4, 18.2).box(74.6, 31.4, 79.4, 32.6, 0, 1.2, "metal", "pipestack").box(69.4, 14.6, 72.4, 15.8, 0, 1.15, "metal", "plates").box(55, 35.4, 57.4, 36.6, 0, 1.15, "metal", "cabinet"); wall(69.6, 33.4, 76, 33.4, []);

  // ---------- rail yard ----------
  wagon(9.6, 44.3, 15.4, 46.9); wagon(33.6, 40.7, 38.6, 43.3); wagon(47, 44.3, 52, 46.9); wagon(62, 40.7, 67.4, 43.3); k.box(26, 44.4, 26.4, 48, 0, 2.6, "concrete", "barrier").box(57.4, 40, 57.8, 43.6, 0, 2.6, "concrete", "barrier"); k.box(40, 43.6, 45, 45.8, 0, 2.6, "brick", "signalbox"); coal(18.4, 45, 21, 47.6, 1.2); k.crate(75.6, 41, 77.6, 43);

  // ---------- conveyor bridge: belt on the west half, walkway on the east half ----------
  k.box(21, 38, 26, 40, 0, DECK - 0.24, "brick", "brickwall").box(21, 48, 26, 52, 0, DECK - 0.24, "brick", "brickwall"); const x0 = 21.4, x1 = 25.6; k.box(x0, 38, x1, 52, DECK - 0.24, DECK, "metal", "beltfloor").wall(x0 + 0.08, 38.16, x0 + 0.08, 52, DECK, 5.7, "metal", "beltwall", [[40, 43, 4.3, 5.1], [46, 49, 4.3, 5.1]], 0.16).wall(x1 - 0.08, 38.16, x1 - 0.08, 52, DECK, 5.7, "metal", "beltwall", [[40, 43, 4.3, 5.1], [46, 49, 4.3, 5.1]], 0.16).box(x0 - 0.2, 38, x1 + 0.2, 52, 5.7, 5.9, "metal", "beltroof").box(x0 + 0.3, 36, x0 + 1.8, 60, DECK, DECK + 0.85, "metal", "belt"); for (const z of [43.75, 47.5]) for (const x of [x0 + 0.3, x1 - 0.3]) post(x, z, DECK - 0.24, 0.16);

  // ---------- sieve house ----------
  const T = 7; k.wall(14, 52, 34, 52, 0, T, "brick", "brickwall", [[27, 31, 0, 2.7], [21.5, 25.5, DECK, 5.8]]).wall(14, 74, 34, 74, 0, T, "brick", "brickwall", [[18, 21, 4.3, 5.9], [27, 30, 4.3, 5.9]]).wall(14, 52, 14, 74, 0, T, "brick", "brickwall", [[70.4, 72.6, 0, 2.6], [56, 59, 4.3, 5.9]]).wall(34, 52, 34, 74, 0, T, "brick", "brickwall", [[66, 69, 0, 2.6], [56, 59, 4.3, 5.9]]);
  k.box(14.15, 52.15, 33.85, 63, DECK - 0.24, DECK, "concrete", "upperfloor").rail(17, 63, 33.85, 63, DECK).ramp(14.4, 63, 17, 70.4, "z", DECK, 0, "grate", "steelstairs", 0).slopeRail("z", 17, 63, 70.4, DECK, 0); k.gable(14, 52, 34, 74, T, 3, "x", "metal", "hallroof", 0.3);
  for (const [x, z] of [[20, 57.6], [27.4, 57.6]]) post(x, z, DECK - 0.24, 0.24); k.box(27.6, 55, 31.6, 58.4, DECK, DECK + 1.9, "metal", "sieve").crate(31, 60.4, 33, 62.4, 1.15, DECK).cask(18.6, 61, DECK).crate(22.4, 56, 24.4, 57.6, 1.15, DECK); k.box(22, 59.6, 25.6, 62.4, 0, DECK - 0.24, "metal", "hopper").crate(16, 54, 18, 56).crate(20.4, 70.4, 22.4, 72.4).box(28.4, 70, 31.6, 71.2, 0, 1.15, "metal", "pipestack").cask(32.4, 63).cask(24.8, 66.4);
  k.wall(26.8, 63.6, 26.8, 70, 0, 2.8, "metal", "partition", [], 0.16);

  // ---------- pipe alley, pit baths ----------
  k.box(39.8, 52, 46.2, 53, 4, 4.8, "metal", "pipes").box(37.8, 64.4, 48.2, 65.4, 4.4, 5.2, "metal", "pipes").box(39.8, 74, 46.2, 75, 4, 4.8, "metal", "pipes").crate(38, 58.6, 40, 60.6).cask(44.8, 69).cask(44.8, 70.2).box(43.4, 53.6, 46, 55, 0, 2.6, "metal", "cabinet");
  const Q = 4.4; k.wall(50, 54, 68, 54, 0, Q, "brick", "brickwall", [[53, 57, 2.6, 3.8], [61, 65, 2.6, 3.8]]).wall(50, 72, 68, 72, 0, Q, "brick", "brickwall", [[53, 57, 2.6, 3.8], [61, 65, 2.6, 3.8]]).wall(50, 54, 50, 72, 0, Q, "brick", "brickwall", [[60, 63, 0, 2.5]]).wall(68, 54, 68, 72, 0, Q, "brick", "brickwall", [[63, 66, 0, 2.5]]).box(49.85, 53.85, 68.15, 72.15, Q, Q + 0.3, "concrete", "slabroof");
  k.wall(59, 54, 59, 72, 0, Q, "brick", "tiled", [[56, 59, 0, 2.5], [67, 70, 0, 2.5]], 0.24); for (const [a, b] of [[56, 58.6], [66, 68.6]]) k.box(52.4, a, 53, b, 0, 0.5, "wood", "bench"); k.box(54.8, 61, 56.6, 65, 0, 1.9, "metal", "lockers").box(61.4, 60.6, 66, 61.4, 0, 1.9, "metal", "lockers").box(61.4, 66.6, 64, 67.4, 0, 1.2, "brick", "tiled").crate(65.4, 55, 67.4, 57);

  // ---------- coal store, loading road, arrival yard ----------
  coal(4, 52, 7.4, 55, 1.6); coal(9, 60, 12, 62.6, 1.25); coal(4, 67, 6.4, 70, 1.6); k.crate(4.6, 63.6, 6.6, 65.6); k.crate(76, 53, 78, 55).cask(71.4, 58).cask(71.4, 59.2).crate(71, 69, 73, 71).box(75, 73.6, 78, 74.8, 0, 1.2, "metal", "coil"); wagon(22, 80, 27, 82.6); wagon(57, 80, 62, 82.6); k.crate(30, 79.6, 32, 81.6).cask(52.4, 80).cask(52.4, 81.2);

  // ---------- everything else is built over ----------
  cover(grid, "#%", (a, b, c, e, n, small) => k.box(a, b, c, e, -0.3, small ? 3.6 : [5, 6.2, 7.4][n % 3], n % 3 === 1 && !small ? "brick" : "concrete", small ? "block3" : `block${n % 3}`));
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  const pts = (a: number, b: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: a + i * dx + 0.5, z: b + 0.5 })), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  // ---------- movable world ----------
  k.hang("door", 58.5, 12.2, 1, 1, "metal", "sheet").hang("door", 68.5, 12.2, 1, 1, "metal", "sheet").hang("door", 14, 71.5, 1, 1, "metal", "sheet").hang("door", 50, 61.5, 1, 1, "wood", "planks").hang("door", 68, 64.5, 1, -1, "wood", "planks").hang("door", 59.4, 31.4, 1, 1, "wood", "planks").glaze();
  k.put("bucket", [12, 15.6], [55.6, 33], [66.6, 70.6], [43, 66], [23, 73], [36.6, 46.6]).put("cone", [16, 42], [30, 46.6], [60, 46], [73, 46.6], [47, 34], [41.4, 9]).put("carton", [52, 70.4], [63.4, 35], [23.4, 72.6], [30, 54.4, DECK]).put("can", [44, 57], [61, 58.6], [75, 16.6], [20.4, 36.6], [10, 80], [27, 24]);

  return {
    id: "zeche", name: "Zeche", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 42, z: 76 },
    spawns: [pts(36, 2, 5, 3), pts(34, 80, 5, 4)],
    sites: [{ id: "A", rect: { x0: 11, z0: 18, x1: 24, z1: 30 }, center: { x: 18.4, z: 24 }, y: 0 }, { id: "B", rect: { x0: 59, z0: 16, x1: 73, z1: 29 }, center: { x: 67.6, z: 22 }, y: 0 }],
    zones: [
      { name: "Bandgalerie", en: "Belt gallery", rect: { x0: 18, z0: 34, x1: 30, z1: 38 }, y0: 2.4 }, { name: "Bandbrücke", en: "Belt bridge", rect: { x0: 21, z0: 38, x1: 26, z1: 52 }, y0: 2.4, inside: true }, { name: "Siebboden", en: "Sieve floor", rect: { x0: 14, z0: 52, x1: 34, z1: 63 }, y0: 2.4, inside: true },
      { name: "Ofenhof (A)", en: "Oven yard (A)", rect: { x0: 4, z0: 14, x1: 30, z1: 38 } }, { name: "Schaltraum", en: "Switch room", rect: { x0: 54, z0: 31.4, x1: 66.4, z1: 38 }, inside: true }, { name: "Gebläsehalle (B)", en: "Blower hall (B)", rect: { x0: 54, z0: 12, x1: 80, z1: 38 }, inside: true },
      { name: "Schachtplatz", en: "Pithead", rect: { x0: 30, z0: 12, x1: 54, z1: 40 } }, { name: "Gleisfeld", en: "Rail yard", rect: { x0: 4, z0: 38, x1: 80, z1: 48 } }, { name: "Kohlenlager", en: "Coal store", rect: { x0: 3, z0: 48, x1: 14, z1: 78 } }, { name: "Sieberei", en: "Sieve house", rect: { x0: 14, z0: 48, x1: 36, z1: 75 }, inside: true },
      { name: "Rohrgasse", en: "Pipe alley", rect: { x0: 36, z0: 48, x1: 50, z1: 78 } }, { name: "Waschkaue", en: "Pit baths", rect: { x0: 50, z0: 54, x1: 70, z1: 72 }, inside: true }, { name: "Ladestraße", en: "Loading road", rect: { x0: 70, z0: 48, x1: 78, z1: 78 } },
      { name: "Hinterhof", en: "Back road", rect: { x0: 12, z0: 1, x1: 72, z1: 14 } }, { name: "Haldenhof", en: "Tip yard", rect: { x0: 0, z0: 78, x1: 84, z1: 92 } },
    ],
    flood: [], floodTop: -9,
    nadeSpots: [
      { site: "A", from: { x: 10, z: 43 }, to: { x: 15, z: 34 }, kind: "nebel" }, { site: "A", from: { x: 36, z: 27 }, to: { x: 28, z: 24.5 }, kind: "nebel" }, { site: "A", from: { x: 12, z: 42 }, to: { x: 14, z: 31 }, kind: "blitz" },
      { site: "B", from: { x: 73, z: 47 }, to: { x: 72, z: 35 }, kind: "nebel" }, { site: "B", from: { x: 72, z: 43 }, to: { x: 71, z: 31 }, kind: "blitz" }, { site: "B", from: { x: 47, z: 27 }, to: { x: 56, z: 24 }, kind: "nebel" },
    ],
    rally: { A: { x: 21.5, z: 8 }, B: { x: 63.5, z: 7 } },
    holds: [
      { site: "A", x: 11.5, z: 16, y: 0, look: { x: 14.5, z: 38 } }, { site: "A", x: 25.5, z: 32.5, y: 0, look: { x: 15, z: 38 } }, { site: "A", x: 21, z: 16, y: 0, look: { x: 31, z: 24.5 } }, { site: "A", x: 26.2, z: 35.4, y: DECK, look: { x: 24.4, z: 40 } },
      { site: "B", x: 64.5, z: 24.4, y: 0, look: { x: 68, z: 34 } }, { site: "B", x: 57.5, z: 14.5, y: 0, look: { x: 54, z: 24 } }, { site: "B", x: 78, z: 25.5, y: 0, look: { x: 77.6, z: 36 } }, { site: "B", x: 67.8, z: 23.4, y: 0, look: { x: 68, z: 34 } },
      { site: "mid", x: 46.6, z: 14.5, look: { x: 46.6, z: 33 } }, { site: "mid", x: 35.5, z: 13.5, look: { x: 38, z: 35 } },
    ],
    ladders: [],
    lanes: {
      A: [P([[8, 76], [8, 50], [7.6, 42.4], [15, 41.5]]), P([[42, 78], [42, 67.5], [30, 68], [19, 72.4], [15.7, 66, 1.9], [19, 57, DECK], [24.4, 50, DECK], [24.4, 40, DECK]]), P([[42, 78], [42, 50], [30.4, 46], [22.6, 42], [15, 41.5]]), P([[42, 78], [45.2, 50], [46, 41], [42, 37], [37, 27], [32, 24.5]])],
      B: [P([[74.5, 76], [74.5, 50], [72, 41.5]]), P([[42, 78], [43, 62], [52, 61.5], [58, 68], [66, 64.5], [74, 56], [72, 41.5]]), P([[42, 78], [42, 50], [54.5, 45], [70, 46], [72, 41.5]]), P([[42, 78], [45.2, 50], [46, 41], [42, 37], [47, 26], [52, 24]])],
    },
    siteSpots: { A: P([[12.5, 19.5], [18.5, 22.5], [22.5, 26.5], [17.5, 28.5]]), B: P([[60, 25.5], [68, 18.5], [67.8, 26.5], [72, 22]]) },
    postplant: {
      A: [{ x: 24.5, z: 32.5, y: 0, look: { x: 16, z: 15 } }, { x: 15.5, z: 41, look: { x: 16, z: 26 } }, { x: 25.5, z: 35.5, y: DECK, look: { x: 17, z: 15 } }, { x: 10.5, z: 31.5, y: 0, look: { x: 26, z: 15 } }],
      B: [{ x: 78, z: 30.4, y: 0, look: { x: 68.5, z: 14 } }, { x: 67.8, z: 35.6, y: 0, look: { x: 68, z: 22 } }, { x: 57.5, z: 30.4, y: 0, look: { x: 58.5, z: 14 } }, { x: 75.5, z: 23.5, y: 0, look: { x: 68.5, z: 14 } }],
    },
    roam: P([[36.5, 46], [8, 62.5], [42.5, 70.5], [24.5, 45], [57.5, 60], [74.5, 60.5], [24, 55, DECK]]), push: P([[42.5, 38.5], [42.5, 48.5]]),
  };
}
