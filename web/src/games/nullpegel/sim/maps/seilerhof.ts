// „Seilerhof": a small map for two against two – the yard of a ropemaker behind the dike, one site only.
// West: garden path → yard, below the drying loft. Middle: straight through the rope hall. East: carters' lane with a side door into the hall.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = { "#": { top: 0, mat: "brick", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "." }, "=": { top: 0, mat: "concrete", ch: "=" }, A: { top: 0, mat: "concrete", ch: "A" } };

export function buildSeilerhof(): MapDef {
  const w = 46, d = 66, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit();

  // ---------- ground ----------
  R(9, 3, 37, 8, "."); R(10, 8, 14, 11, "."); R(31, 8, 35, 11, "."); // church lane of the defence
  R(8, 11, 38, 29, "."); R(17, 14, 29, 24, "A"); // the yard
  R(17, 29, 27, 47, "="); R(18, 47, 26, 57, "."); // rope hall and its forecourt
  R(4, 24, 9, 57, "."); R(31, 29, 37, 57, "."); R(27, 35, 31, 39, "."); // garden path, carters' lane, side door
  R(4, 57, 42, 62, "."); // meadow lane

  // ---------- church lane ----------
  k.crate(22, 5.6, 24, 7.6).cask(16, 3.4).cask(17, 3.4);

  // ---------- yard (A) ----------
  k.box(8, 11, 13, 18, 2.7, 2.9, "wood", "planks").ramp(8, 18, 10, 24, "z", 2.9, 0, "wood", "woodstairs", 0).rail(13, 11, 13, 18, 2.9).rail(10, 18, 13, 18, 2.9).slopeRail("z", 10, 18, 24, 2.9, 0).box(12.7, 17.7, 12.9, 17.9, 0, 2.7, "wood", "post").box(12.7, 14.2, 12.9, 14.4, 0, 2.7, "wood", "post"); // drying loft
  k.box(19, 16, 22, 22, 0, 2.3, "wood", "boat").crate(25.4, 20, 27.4, 22).crate(24.6, 11.2, 27, 12.8, 2.6).crate(33.6, 17, 35.6, 19).box(35.6, 23, 37.6, 27, 0, 1, "wood", "nets").cask(28.4, 27.2).cask(29.4, 27.2).crate(14, 25.6, 16, 27.6, 1.3).box(15.4, 11.3, 17.8, 12.1, 0, 0.9, "concrete", "trough").crate(30.6, 12, 32, 13.4, 1.2);

  // ---------- rope hall ----------
  const H = 4.6;
  k.wall(17, 29, 27, 29, 0, H, "brick", "hall", [[20.4, 23.6, 0, 2.6]]).wall(17, 47, 27, 47, 0, H, "brick", "hall", [[20.4, 23.6, 0, 2.6]]).wall(17, 29, 17, 47, 0, H, "brick", "hall", [[33, 35, 2.9, 4.1], [40, 42, 2.9, 4.1]]).wall(27, 29, 27, 47, 0, H, "brick", "hall", [[35.8, 38.2, 0, 2.5], [42, 44, 2.9, 4.1]]).gable(17, 29, 27, 47, H, 3.8, "z", "wood", "thatch", 0.4);
  k.crate(17.4, 38, 19.4, 40).box(23.4, 31, 24.8, 33.4, 0, 2.2, "metal", "pump").crate(24.6, 43, 26.6, 45, 1.3).cask(18, 31).box(20.8, 41.6, 22.4, 43, 0, 1.2, "metal", "motor");

  // ---------- forecourt, garden path, carters' lane ----------
  k.crate(18.4, 52, 20.4, 54).cask(24.6, 49.4).crate(4.4, 36, 6.4, 38).cask(7.6, 46).cask(7.6, 47).box(4.2, 29, 5.2, 32, 0, 1, "wood", "nets").crate(34.4, 31.6, 36.8, 33.6, 2.6).crate(31.3, 41.6, 34, 43.6, 2.6).cask(35.6, 50).crate(31.4, 51, 33.4, 53).crate(28, 58, 30, 60).crate(10, 59.4, 12, 61.4);

  // ---------- everything else is houses ----------
  cover(grid, "#%", (a, b, c, e, n, small) => { const h = small ? 3.6 : [3.6, 4, 3.8][n % 3]; const near = a <= 27 && c >= 17 && b < 47 && e > 29; if (small || near) { k.box(a, b, c, e, -0.3, h, "brick", `house${n % 4}`); if (!small) k.gable(a, b, c, e, h, Math.min(c - a, e - b) * 0.42, "z", "brick", "tiles", -0.16); } else k.house(a, b, c, e, h, Math.min(c - a, e - b) * 0.42, c - a > e - b ? "x" : "z", `house${n % 4}`, n % 3 === 1 ? "tiles" : "thatch"); }, 13);
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch])), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  k.hang("door", 27, 37, 1, -1, "wood", "planks").hang("door", 22, 29, 1, -1, "wood", "planks").hang("door", 22, 47, 1, 1, "wood", "planks").glaze();
  k.put("bucket", [24.4, 28], [6, 41.4], [25.6, 40.6], [35.6, 12.4]).put("cone", [30, 24.6], [33, 47]).put("carton", [18.4, 45], [12, 9.4]).put("can", [16.4, 19], [24, 55.4], [32.4, 55.6]);

  return {
    id: "seilerhof", name: "Seilerhof", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 22, z: 54 },
    spawns: [P([[19.5, 4.5], [26.5, 4.5], [14.5, 5.5], [30.5, 5.5], [34.5, 4.5]]), P([[20.5, 59.5], [24.5, 59.5], [16.5, 60.5], [32.5, 60.5], [36.5, 59.5]])],
    sites: [{ id: "A", rect: { x0: 17, z0: 14, x1: 29, z1: 24 }, center: { x: 24, z: 18.6 }, y: 0 }],
    zones: [
      { name: "Trockenboden", en: "Drying loft", rect: { x0: 8, z0: 11, x1: 13, z1: 18 }, y0: 2 }, { name: "Seilhalle", en: "Rope hall", rect: { x0: 17, z0: 29, x1: 27, z1: 47 }, inside: true }, { name: "Hof (A)", en: "Yard (A)", rect: { x0: 8, z0: 11, x1: 38, z1: 29 } }, { name: "Kirchgang", en: "Church lane", rect: { x0: 8, z0: 1, x1: 38, z1: 11 } },
      { name: "Gartenweg", en: "Garden path", rect: { x0: 3, z0: 24, x1: 9, z1: 57 } }, { name: "Fuhrgasse", en: "Carters' lane", rect: { x0: 27, z0: 29, x1: 38, z1: 57 } }, { name: "Vorhof", en: "Forecourt", rect: { x0: 17, z0: 47, x1: 27, z1: 57 } }, { name: "Wiesenweg", en: "Meadow lane", rect: { x0: 0, z0: 57, x1: 46, z1: 66 } },
    ],
    flood: [], floodTop: -9,
    nadeSpots: [{ site: "A", from: { x: 6.4, z: 30 }, to: { x: 13, z: 20 }, kind: "nebel" }, { site: "A", from: { x: 22, z: 33 }, to: { x: 24, z: 24 }, kind: "blitz" }, { site: "A", from: { x: 34, z: 36 }, to: { x: 31, z: 20 }, kind: "nebel" }],
    rally: { A: { x: 22, z: 5 }, B: { x: 22, z: 5 } },
    holds: [
      { site: "A", x: 10.6, z: 13, y: 2.9, look: { x: 22, z: 29 } }, { site: "A", x: 28, z: 13, look: { x: 22, z: 29 } }, { site: "A", x: 24, z: 23, look: { x: 34, z: 30 } }, { site: "A", x: 34.6, z: 16, look: { x: 22, z: 28 } }, { site: "A", x: 18, z: 15, look: { x: 9, z: 26 } },
      { site: "mid", x: 30, z: 14.6, look: { x: 34, z: 30 } }, { site: "mid", x: 15.4, z: 14.6, look: { x: 9, z: 26 } },
    ],
    ladders: [],
    lanes: { A: [P([[6.5, 55], [6.6, 40], [7.4, 27]]), P([[22, 55], [22, 45], [22, 30.6]]), P([[34, 55], [35.6, 44], [33, 36], [33.4, 30]]), P([[34, 55], [35.6, 44], [29, 37], [22, 36], [22, 30.6]])], B: [] },
    siteSpots: { A: P([[23.4, 15.4], [24.2, 21], [18, 23], [28, 19]]), B: [] },
    postplant: { A: [{ x: 22, z: 30.4, y: 0, look: { x: 23, z: 19 } }, { x: 9.4, z: 26, look: { x: 12.4, z: 12 } }, { x: 33.4, z: 27.4, look: { x: 32.6, z: 10 } }, { x: 29.6, z: 25.6, look: { x: 32.6, z: 10 } }], B: [] },
    roam: P([[22, 35], [6.6, 34], [34, 40], [22, 50], [11, 15, 2.9]]), push: P([[22, 40], [34, 38]]),
  };
}
