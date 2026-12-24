// „Werft": a steel shipyard on the North Sea coast. West: quay → building hall (A) with crane runway and gallery. Middle: cross street,
// the dry dock with a hull you can walk through, boiler alley → slipway. East: flood channel → crane yard (B) under the big gantry.
import { Kit } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = {
  "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "=" }, A: { top: 0, mat: "concrete", ch: "A" }, B: { top: 0, mat: "concrete", ch: "B" },
  "~": { top: -0.5, mat: "concrete", ch: "~" }, d: { top: -3, mat: "concrete", ch: "d" },
};

export function buildWerft(): MapDef {
  const w = 84, d = 102, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), box = (x0: number, z0: number, x1: number, z1: number, h: number, y = 0) => k.box(x0, z0, x1, z1, y, y + h, "metal", "container"), post = (x: number, z: number, h: number, r = 0.22) => k.box(x - r, z - r, x + r, z + r, 0, h, "metal", "column");

  // ---------- ground ----------
  R(30, 3, 54, 12, "."); R(12, 5, 72, 10, "."); R(14, 10, 18, 12, "."); R(66, 10, 70, 12, "."); R(24, 10, 28, 12, "."); R(56, 10, 60, 12, "."); // defence: yard office and back road
  R(4, 12, 30, 38, "."); R(10, 17, 23, 29, "A"); R(30, 23, 33, 26, "."); R(8, 38, 13, 42, "."); // building hall
  R(54, 12, 80, 38, "."); R(60, 17, 74, 29, "B"); R(51, 23, 54, 26, "."); R(71, 38, 76, 42, "."); // crane yard
  R(33, 14, 51, 34, "."); R(40, 12, 44, 14, "."); R(39, 34, 45, 42, "."); // slipway
  R(4, 42, 80, 48, "."); R(13, 48, 34, 50, "."); // cross street
  R(4, 48, 13, 88, "."); R(13, 50, 34, 74, "d"); R(13, 74, 34, 76, "."); // quay, dry dock and its gate
  R(40, 48, 45, 88, "."); R(38, 58, 47, 66, "."); R(34, 66, 40, 68, "."); // boiler alley and the way to the hull
  R(50, 54, 68, 72, "."); R(47, 60, 50, 64, "."); R(68, 60, 71, 64, "."); // pipe shop
  R(71, 48, 77, 89, "~"); // flood channel
  R(2, 88, 82, 95, "."); R(71, 88, 77, 89, "~"); R(16, 95, 68, 100, "."); // attackers' yard

  // ---------- defence yard ----------
  k.crate(34, 8, 36, 10).crate(48, 8, 50, 10); box(20, 5, 26, 6.4, 2.6); box(58, 8.6, 64, 10, 2.6);

  // ---------- building hall (A) ----------
  const H = 9;
  k.wall(4, 12, 30, 12, 0, H, "metal", "steelhall", [[14, 18, 0, 2.8], [24.4, 27.6, 0, 2.8], [6, 9, 5.4, 7.4], [21, 27, 5.4, 7.4]]).wall(4, 38, 30, 38, 0, H, "metal", "steelhall", [[8, 13, 0, 2.9], [16, 20, 5.4, 7.4], [22, 28, 5.4, 7.4]])
    .wall(4, 12, 4, 38, 0, H, "metal", "steelhall", [[15, 20, 5.4, 7.4], [24, 29, 5.4, 7.4]]).wall(30, 12, 30, 38, 0, H, "metal", "steelhall", [[23, 26, 0, 2.8], [15, 20, 5.4, 7.4], [29, 35, 5.4, 7.4]]);
  for (let i = 0; i < 4; i++) { const z = 11.7 + i * 6.65; k.ramp(3.6, z, 30.4, z + 4.65, "z", H + 2.1, H, "metal", "shed", H).box(3.6, z + 4.65, 30.4, z + 6.65, H, H + 0.06, "glass", "rooflight"); } // saw-tooth roof
  for (const z of [15, 21.5, 28.5, 35]) for (const x of [4.5, 29.5]) post(x, z, 6.6);
  for (const x of [4.5, 29.5]) k.box(x - 0.24, 12.2, x + 0.24, 37.8, 6.6, 7.2, "metal", "girder"); k.box(4.4, 24.4, 29.6, 25.8, 7.2, 8.3, "metal", "crane"); // crane runway and bridge
  k.box(4.15, 13, 7, 26, 3, 3.2, "grate", "grate").rail(7, 13, 7, 26, 3.2).rail(4.15, 13, 7, 13, 3.2).ramp(5, 26, 7, 32, "z", 3.2, 0, "grate", "steelstairs", 0).slopeRail("z", 7, 26, 32, 3.2, 0).slopeRail("z", 5, 26, 32, 3.2, 0); // gallery
  k.box(14, 20, 17, 23.6, 0, 1.15, "metal", "plates").crate(25, 14, 28, 16, 2.6).box(23.6, 29.4, 26, 31, 0, 1.15, "metal", "coil").crate(26, 27, 28, 29).crate(10.4, 14, 11.6, 15.2, 1.2).cask(20, 28); box(18, 33, 22, 35, 2.6);

  // ---------- slipway ----------
  k.box(39.6, 20.6, 44.4, 25.4, 0, 2.7, "metal", "section").crate(35, 17, 37, 19).cask(47, 29).cask(48, 29).crate(34, 30, 36, 32).box(46.8, 18, 49.4, 19.2, 0, 1.15, "metal", "plates");
  k.box(37.9, 34, 46.1, 35, 3.4, 4.6, "metal", "girder");

  // ---------- cross street ----------
  k.box(26, 42, 26.5, 45, 0, 2.6, "concrete", "barrier").box(56, 45, 56.5, 48, 0, 2.6, "concrete", "barrier").crate(16, 45, 18, 47).crate(62, 43, 64, 45); box(39.8, 43.8, 45.2, 46.2, 2.6); box(7.4, 44, 12, 46.2, 2.6);

  // ---------- dry dock with the hull ----------
  k.ramp(13, 50, 15, 57, "z", 0, -3, "concrete", "stonestairs", -3.2).slopeRail("z", 15, 50, 57, 0, -3).rail(13, 50, 13, 59, 0).rail(13, 61, 13, 74, 0).rail(15, 50, 34, 50, 0);
  k.ramp(32, 67, 34, 74, "z", -3, 0, "concrete", "stonestairs", -3.2).slopeRail("z", 32, 67, 74, -3, 0).rail(13, 74, 22, 74, 0).rail(24, 74, 32, 74, 0).rail(33.9, 62, 33.9, 66, 0);
  k.box(13, 59, 19, 61, -0.2, 0, "grate", "grate").rail(13, 59, 19, 59, 0).rail(13, 61, 19, 61, 0).box(27, 66, 34, 68, -0.2, 0, "grate", "grate").rail(27, 66, 34, 66, 0).rail(27, 68, 34, 68, 0).box(22, 72, 24, 74, -0.2, 0, "grate", "grate").rail(22, 72, 22, 74, 0).rail(24, 72, 24, 74, 0); // gangways
  const D = 3.4;
  k.box(20.4, 56, 25.6, 71, -3, -2.2, "wood", "keel").box(18.88, 57, 27.12, 72.12, -2.2, 0, "metal", "hullfloor");
  k.wall(19, 57, 19, 72, 0, D, "metal", "hull", [[59, 61, 0, 2.2], [64, 66, 1.15, 2.05]], 0.24).wall(27, 57, 27, 72, 0, D, "metal", "hull", [[66, 68, 0, 2.2], [60, 62, 1.15, 2.05]], 0.24).wall(19, 72, 27, 72, 0, D, "metal", "hull", [[22, 24, 0, 2.2]], 0.24).wall(19, 57, 27, 57, 0, D, "metal", "hull", [], 0.24);
  k.box(18.88, 56.88, 27.12, 62, D, D + 0.2, "metal", "deck").box(18.88, 67, 27.12, 72.12, D, D + 0.2, "metal", "deck").box(18.88, 62, 21, 67, D, D + 0.2, "metal", "deck").box(25, 62, 27.12, 67, D, D + 0.2, "metal", "deck").rail(21, 62, 25, 62, D + 0.2).rail(21, 67, 25, 67, D + 0.2).rail(21, 62, 21, 67, D + 0.2).rail(25, 62, 25, 67, D + 0.2);
  for (let i = 0; i < 4; i++) k.box(19.4 + i * 0.95, 56 - i, 26.6 - i * 0.95, 57 - i, -2.2, D + 0.2, "metal", "bow"); // the pointed bow, drawn as one piece
  k.box(20.4, 67.6, 25.6, 71.6, D + 0.2, D + 3, "metal", "deckhouse").box(22, 68.6, 24, 70.6, D + 3, D + 5.2, "metal", "funnel");
  k.box(21.8, 58, 24.2, 60, 0, 1.6, "metal", "engine").crate(19.3, 69.6, 20.9, 71.2, 1.2).cask(25.6, 63.4);
  k.crate(6, 56, 8, 58).cask(10, 68).cask(11, 68).crate(4, 74, 6, 76).crate(17, 65, 18.4, 66.4, 1.2, -3).crate(28.6, 57, 30, 58.4, 1.2, -3).box(8.4, 80, 10.6, 81.4, 0, 1.15, "metal", "coil");

  // ---------- boiler alley, pipe shop ----------
  k.crate(38, 60, 40, 62).box(39.8, 52, 45.2, 52.9, 4, 4.8, "metal", "pipes").box(37.8, 64.4, 47.2, 65.3, 4.4, 5.2, "metal", "pipes").box(39.8, 76, 45.2, 76.9, 4, 4.8, "metal", "pipes").cask(44, 72);
  const P = 5.4;
  k.wall(50, 54, 68, 54, 0, P, "brick", "brickwall").wall(50, 72, 68, 72, 0, P, "brick", "brickwall").wall(50, 54, 50, 72, 0, P, "brick", "brickwall", [[60, 64, 0, 2.7]]).wall(68, 54, 68, 72, 0, P, "brick", "brickwall", [[60, 64, 0, 2.7]]).wall(58.5, 54, 58.5, 72, 0, P, "metal", "partition", [[60, 65, 0, 2.7], [56, 58, 1.2, 2.2]], 0.2);
  for (let i = 0; i < 3; i++) { const x = 49.7 + i * 6.2; k.ramp(x, 53.7, x + 4.2, 72.3, "x", P + 1.7, P, "metal", "shed", P).box(x + 4.2, 53.7, x + 6.2, 72.3, P, P + 0.06, "glass", "rooflight"); }
  k.crate(53, 56, 55, 58).crate(63, 67, 65, 69).cask(64, 57).box(51, 66.6, 56.6, 68.4, 0, 1.1, "metal", "pipestack").box(60, 55, 61.2, 58.6, 0, 1.1, "metal", "pipestack");

  // ---------- crane yard (B) ----------
  box(64, 14, 69.2, 16.2, 2.6); box(77.4, 19.6, 80, 24.6, 2.6); box(62.4, 32, 68, 34.2, 2.6); box(62.4, 32, 68, 34.2, 2.6, 2.6); box(77.4, 19.6, 80, 24.6, 2.6, 2.6); k.crate(63, 21, 65, 23).crate(69, 25, 71, 27).cask(57, 31).cask(58, 31).crate(75, 14, 77, 16).box(55, 15, 57.4, 16.2, 0, 1.15, "metal", "coil");
  for (const z of [19.4, 30.2]) for (const x of [55.9, 78.1]) post(x, z, z < 25 ? 11 : 11, 0.34); k.box(55.4, 23.9, 78.6, 25.7, 11, 13, "metal", "gantry"); for (const x of [55.9, 78.1]) k.box(x - 0.34, 19, x + 0.34, 30.6, 10.4, 11, "metal", "girder");

  // ---------- channel and attackers' yard ----------
  k.cask(75, 56, -0.5).crate(71, 74, 72.4, 75.4, 1.2, -0.5); k.crate(24, 90, 26, 92).crate(58, 90, 60, 92); box(34, 97.4, 40, 100, 2.6); box(46, 97.4, 52, 100, 2.6);

  // ---------- everything else is built over: the largest block that fits comes first ----------
  const free = grid.map((r) => r.map((c) => c === "#" || c === "%"));
  for (let n = 0; n < 90; n++) {
    let best = 0, b = [0, 0, 0, 0]; const h = Array(w).fill(0); // largest rectangle under a histogram, row by row
    for (let z = 0; z < d; z++) { for (let x = 0; x < w; x++) h[x] = free[z][x] ? Math.min(22, h[x] + 1) : 0; for (let x = 0; x < w; x++) { let m = h[x]; for (let e = x; e < Math.min(w, x + 22) && m; e++) { m = Math.min(m, h[e]); const a = m * (e - x + 1); if (a > best) { best = a; b = [x, z - m + 1, e + 1, z + 1]; } } } }
    if (!best) break; for (let z = b[1]; z < b[3]; z++) for (let x = b[0]; x < b[2]; x++) free[z][x] = false; const small = Math.min(b[2] - b[0], b[3] - b[1]) < 3;
    k.box(b[0], b[1], b[2], b[3], -0.3, small ? 3.6 : [4.6, 5.6, 6.6][n % 3], n % 3 === 1 && !small ? "brick" : "concrete", small ? "block3" : `block${n % 3}`);
  }
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  const pts = (x0: number, z0: number, n: number, dx: number) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx + 0.5, z: z0 + 0.5 })), B = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  // ---------- movable world ----------
  k.hang("door", 26, 12, 1, 1, "metal", "sheet").hang("door", 19, 60, 1, 1, "metal", "sheet").hang("door", 23, 72, 1, -1, "metal", "sheet").hang("vent", 19, 65, 1.6, 1, "grate", "vent").hang("vent", 27, 61, 1.6, 1, "grate", "vent").glaze();
  k.put("bucket", [15, 30], [55.6, 58], [66, 34.6], [42.6, 60], [9.6, 60], [24, 46.4]).put("cone", [12.4, 44], [36, 46.4], [58, 46], [74, 44], [56.6, 13.6], [41.4, 10.6], [9, 26]).put("carton", [60.6, 70.6], [52, 70.4], [28.6, 20.6], [6, 34]).put("can", [21, 47], [44, 53], [62.6, 57], [70, 20], [11, 88]);

  return {
    id: "werft", name: "Werft", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 42, z: 84 },
    spawns: [pts(36, 7, 5, 3), pts(34, 96, 5, 4)],
    sites: [{ id: "A", rect: { x0: 10, z0: 17, x1: 23, z1: 29 }, center: { x: 16.5, z: 24.5 }, y: 0 }, { id: "B", rect: { x0: 60, z0: 17, x1: 74, z1: 29 }, center: { x: 67, z: 23 }, y: 0 }],
    zones: [
      { name: "Galerie", en: "Gallery", rect: { x0: 4, z0: 12, x1: 7, z1: 28 }, y0: 2.4, inside: true }, { name: "Dockboden", en: "Dock floor", rect: { x0: 13, z0: 50, x1: 34, z1: 74 }, y1: -1 },
      { name: "Schiffsrumpf", en: "Hull", rect: { x0: 19, z0: 57, x1: 27, z1: 72 }, inside: true }, { name: "Trockendock", en: "Dry dock", rect: { x0: 13, z0: 50, x1: 38, z1: 76 } },
      { name: "Schiffbauhalle (A)", en: "Building hall (A)", rect: { x0: 4, z0: 12, x1: 30, z1: 38 }, inside: true }, { name: "Hallentor", en: "Hall gate", rect: { x0: 4, z0: 38, x1: 30, z1: 42 } }, { name: "Kranhof (B)", en: "Crane yard (B)", rect: { x0: 54, z0: 12, x1: 80, z1: 42 } },
      { name: "Helling", en: "Slipway", rect: { x0: 30, z0: 12, x1: 54, z1: 42 } }, { name: "Querstraße", en: "Cross street", rect: { x0: 4, z0: 42, x1: 80, z1: 50 } },
      { name: "Dockkai", en: "Dock quay", rect: { x0: 4, z0: 50, x1: 13, z1: 88 } }, { name: "Kesselgasse", en: "Boiler alley", rect: { x0: 38, z0: 50, x1: 47, z1: 88 } }, { name: "Rohrwerkstatt", en: "Pipe shop", rect: { x0: 47, z0: 54, x1: 71, z1: 72 }, inside: true },
      { name: "Flutrinne", en: "Flood channel", rect: { x0: 71, z0: 48, x1: 77, z1: 89 } }, { name: "Werftleitung", en: "Yard office", rect: { x0: 12, z0: 3, x1: 72, z1: 12 } }, { name: "Brandungslager", en: "Raiders' yard", rect: { x0: 0, z0: 88, x1: 84, z1: 102 } },
    ],
    flood: [{ x0: 71, z0: 48, x1: 77, z1: 89 }], floodTop: -0.05,
    nadeSpots: [
      { site: "A", from: { x: 10, z: 43 }, to: { x: 10, z: 35 }, kind: "nebel" }, { site: "A", from: { x: 38, z: 28 }, to: { x: 29, z: 24 }, kind: "nebel" }, { site: "A", from: { x: 10, z: 42 }, to: { x: 13, z: 30 }, kind: "blitz" },
      { site: "B", from: { x: 73, z: 42 }, to: { x: 73, z: 34 }, kind: "nebel" }, { site: "B", from: { x: 73, z: 43 }, to: { x: 71, z: 30 }, kind: "blitz" }, { site: "B", from: { x: 46, z: 31 }, to: { x: 53, z: 24 }, kind: "nebel" },
    ],
    rally: { A: { x: 22.5, z: 7.5 }, B: { x: 61.5, z: 7.5 } },
    holds: [
      { site: "A", x: 12.5, z: 13.5, look: { x: 10, z: 38 } }, { site: "A", x: 27.5, z: 30.5, look: { x: 31, z: 24.5 } }, { site: "A", x: 5.5, z: 18.5, y: 3.2, look: { x: 11, z: 38 } }, { site: "A", x: 24.5, z: 34.5, look: { x: 10, z: 39 } },
      { site: "B", x: 69.5, z: 32.5, look: { x: 73, z: 40 } }, { site: "B", x: 58.5, z: 14.5, look: { x: 54, z: 25 } }, { site: "B", x: 78.5, z: 33.5, look: { x: 73, z: 40 } }, { site: "B", x: 61.5, z: 34.5, look: { x: 73, z: 40 } },
      { site: "mid", x: 46.5, z: 15.5, look: { x: 42, z: 35 } }, { site: "mid", x: 34.5, z: 15.5, look: { x: 41, z: 35 } },
    ],
    ladders: [{ x: 66, z: 16, top: 2.6, face: 1 }],
    lanes: {
      A: [B([[8, 86], [8, 52], [10, 40]]), B([[42, 84], [42, 67], [30, 67], [23, 65], [16, 60], [8, 52], [10, 41]]), B([[42, 84], [42, 50], [38, 45], [24, 47], [10, 41]]), B([[42, 84], [42, 50], [42, 36], [37, 27], [31, 24]])],
      B: [B([[73, 88], [73, 52], [73, 40]]), B([[42, 84], [45, 62], [56, 62], [66, 62], [73, 52], [73, 40]]), B([[42, 84], [42, 50], [42, 36], [47, 27], [52, 24]])],
    },
    siteSpots: { A: B([[12.5, 22.5], [16.5, 18.5], [20.5, 26.5], [13.5, 26.5]]), B: B([[61.5, 20.5], [66.5, 25.5], [71.5, 21.5], [62.5, 27.5]]) },
    postplant: {
      A: [{ x: 24.5, z: 34.5, look: { x: 16, z: 13 } }, { x: 10.5, z: 39.5, look: { x: 13, z: 22 } }, { x: 22.5, z: 31.5, look: { x: 31, z: 24 } }, { x: 5.5, z: 16.5, y: 3.2, look: { x: 16, z: 13 } }],
      B: [{ x: 73.5, z: 40.5, look: { x: 67, z: 24 } }, { x: 78.5, z: 33.5, look: { x: 67, z: 13 } }, { x: 56.5, z: 33.5, look: { x: 53, z: 24 } }, { x: 70.5, z: 35.5, look: { x: 68, z: 12 } }],
    },
    roam: B([[36.5, 45.5], [8.5, 62.5], [42.5, 70.5], [22.5, 48.5], [62.5, 63.5], [73.5, 60.5], [23.5, 64.5, 0]]), push: B([[42.5, 36.5], [42.5, 47.5]]),
  };
}
