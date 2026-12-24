// „Übungsplatz": training ground on a disused quay yard. South: the start. West: firing range with lanes and marks at 10, 20, 30 and 38 m.
// Middle: recoil wall and behind it a house for grenades and corners. East: course for jumping, ducking, ladder and gangways.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = { "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, "=": { top: 0, mat: "concrete", ch: "=" } };

export function buildUebungsplatz(): MapDef {
  const w = 58, d = 60, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  for (let z = 4; z < 56; z++) for (let x = 4; x < 54; x++) grid[z][x] = "=";
  const k = new Kit(), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));

  // ---------- firing range: three lanes ----------
  k.wall(20, 4, 20, 46, 0, 3.2, "concrete", "block2", [[36, 38.4, 0, 2.3], [12, 14.4, 0, 2.3]], 0.4);
  for (const x of [9.4, 14.6]) for (const z of [8, 17, 26, 35]) k.box(x - 0.3, z, x + 0.3, z + 5, 0, 1.1, "concrete", "barrier");
  k.box(4.4, 45, 19.4, 45.6, 0, 1, "wood", "crate");

  // ---------- recoil wall, 10 m in front of the start ----------
  k.wall(23, 34, 35, 34, 0, 3.4, "metal", "depotwall", [], 0.4);

  // ---------- house for grenades and corners ----------
  const H = 3; k.wall(24, 12, 34, 12, 0, H, "brick", "block0", [[28, 30.4, 0, 2.3], [25.4, 26.8, 1, 2.2]]).wall(24, 24, 34, 24, 0, H, "brick", "block0", [[25.4, 27.8, 0, 2.3], [31, 32.6, 1, 2.2]]).wall(24, 12, 24, 24, 0, H, "brick", "block0", [[16, 17.6, 1, 2.2]]).wall(34, 12, 34, 24, 0, H, "brick", "block0", [[19, 21.4, 0, 2.3], [14, 15.6, 1, 2.2]]);
  k.wall(24.2, 18, 33.8, 18, 0, H, "brick", "block0", [[30, 32.4, 0, 2.3]]).box(23.6, 11.6, 34.4, 24.4, H, H + 0.3, "concrete", "flatroof");
  k.ramp(34.4, 7, 36.6, 12.4, "z", 0, H + 0.3, "grate", "steelstairs", 0).box(34.4, 12.4, 36.6, 14, H + 0.1, H + 0.3, "grate", "grate").rail(36.6, 12.4, 36.6, 14, H + 0.3).rail(34.4, 14, 36.6, 14, H + 0.3);
  k.crate(21.4, 27, 23.4, 29, 1.3).crate(33, 27.6, 35, 29.6, 2.6).box(27, 28, 30, 29.2, 0, 1.2, "metal", "coil").box(22, 6.4, 24.6, 7.6, 0, 1.2, "metal", "plates");

  // ---------- course ----------
  k.wall(38, 4, 38, 44, 0, 3.2, "concrete", "block3", [[38, 40.4, 0, 2.3], [8, 10.4, 0, 2.3]], 0.4);
  k.crate(41, 38, 43, 40, 0.5).crate(41, 35, 43, 37, 0.95).crate(41, 32, 43, 34, 1.4).crate(41, 28.4, 43, 30.4, 1.4).crate(41, 24, 43, 26, 1.4); // jumps, every gap wider than the last
  k.box(47, 30, 52, 38, 1.35, 1.6, "metal", "plates").box(47, 30, 47.4, 38, 0, 1.35, "metal", "partition").box(51.6, 30, 52, 38, 0, 1.35, "metal", "partition"); // crawl underneath
  k.box(41, 10, 52.6, 12.4, 3, 3.2, "grate", "grate").box(41, 18, 52.6, 20.4, 3, 3.2, "grate", "grate").box(41, 12.4, 43, 18, 3, 3.2, "grate", "grate").box(50.6, 13.4, 52.6, 17, 3, 3.2, "grate", "grate"); // gangways, on the right with two gaps to jump
  for (const [x, z] of [[41.1, 10.1], [41.1, 19.9], [52.1, 10.1], [52.1, 19.9]]) k.box(x, z, x + 0.4, z + 0.4, 0, 3, "metal", "column");
  k.ramp(44.6, 20.4, 47, 25.8, "z", 3.2, 0, "grate", "steelstairs", 0);

  cover(grid, "#%", (a, b, c, e, _n, small) => k.box(a, b, c, e, -0.3, small ? 4 : 5, "concrete", small ? "block3" : "block2"));
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  k.hang("door", 20, 37, 1, 1, "metal", "sheet").hang("door", 20, 13, 1, 1, "metal", "sheet").hang("door", 29, 12, 1, -1, "wood", "planks").hang("door", 26.6, 24, 1, 1, "wood", "planks").hang("door", 34, 20, 1, 1, "wood", "planks").hang("door", 38, 39, 1, 1, "metal", "sheet").glaze();
  k.put("bucket", [22, 45], [36.6, 25]).put("cone", [40, 42], [45, 34], [45, 28], [40, 15]).put("carton", [31, 14], [26, 20], [22, 33]).put("can", [25, 45], [33, 45], [29, 9]);

  return {
    id: "uebungsplatz", name: "Übungsplatz", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 29, z: 34 },
    spawns: [P([[22, 5], [28, 6], [30, 5], [32, 6], [26, 5]]), P([[29, 48.5], [27, 50], [31, 50], [25, 49], [33, 49]])],
    sites: [], start: { x: 29, z: 48.5 },
    targets: [
      { x: 7, z: 35 }, { x: 12, z: 25 }, { x: 17, z: 15 }, { x: 12, z: 7 }, { x: 7, z: 20, drill: "strafe" }, { x: 17, z: 28, drill: "strafe" }, { x: 7, z: 9, drill: "duck" },
      { x: 27, z: 15 }, { x: 32, z: 22, drill: "duck" }, { x: 26, z: 21.6 }, { x: 29, z: 9 }, { x: 31, z: 14.6, y: 3.3 }, { x: 46, z: 11.2, y: 3.2 }, { x: 49.4, z: 27 },
    ],
    zones: [
      { name: "Hausdach", en: "House roof", rect: { x0: 23, z0: 7, x1: 37, z1: 25 }, y0: 2.6 }, { name: "Laufstege", en: "Gangways", rect: { x0: 40, z0: 9, x1: 54, z1: 26 }, y0: 2.4 }, { name: "Schießbahn", en: "Firing range", rect: { x0: 0, z0: 0, x1: 20, z1: 46 } },
      { name: "Granatenhaus", en: "Grenade house", rect: { x0: 24, z0: 12, x1: 34, z1: 24 }, inside: true }, { name: "Rückstoßwand", en: "Recoil wall", rect: { x0: 20, z0: 34, x1: 38, z1: 46 } }, { name: "Hof", en: "Yard", rect: { x0: 20, z0: 0, x1: 38, z1: 34 } },
      { name: "Parcours", en: "Course", rect: { x0: 38, z0: 0, x1: 58, z1: 46 } }, { name: "Start", en: "Start", rect: { x0: 0, z0: 46, x1: 58, z1: 60 } },
    ],
    flood: [], floodTop: -9, nadeSpots: [], holds: [], ladders: [], lanes: { A: [], B: [] }, siteSpots: { A: [], B: [] }, postplant: { A: [], B: [] },
    roam: P([[7, 40], [12, 14], [17, 22], [22, 38], [36, 38], [29, 31], [22, 20], [36, 20], [28, 15], [28, 21], [40, 30], [45, 40], [45, 14], [40, 6]]), push: P([[29, 40], [29, 9]]),
  };
}
