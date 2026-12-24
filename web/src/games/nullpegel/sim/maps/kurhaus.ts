// „Kurhaus": a seaside spa hotel, made for the rescue mode. The Brandung holds the house in the north, the Deichwacht comes from the promenade in the south.
// West: beach path → terrace door or side door into the ballroom. Middle: bandstand garden → main door and lobby. East: delivery path → reading room or side door of the guest wing.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = { "#": { top: 0, mat: "brick", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "." }, ",": { top: 0, mat: "concrete", ch: "," }, "=": { top: 0, mat: "wood", ch: "=" }, A: { top: 0, mat: "wood", ch: "A" }, B: { top: 0, mat: "wood", ch: "B" } };

export function buildKurhaus(): MapDef {
  const w = 60, d = 88, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), W = "whitewash";

  // ---------- ground ----------
  R(4, 3, 56, 9, "."); R(4, 9, 11, 62, "."); R(49, 9, 56, 62, "."); R(4, 62, 10, 72, "."); R(50, 62, 56, 72, "."); // service lane, beach path, delivery path
  R(10, 9, 50, 11, "."); R(10, 42, 50, 62, ","); R(10, 42, 50, 46, "."); R(27, 46, 33, 72, "."); R(10, 52, 50, 55, "."); // garden with gravel paths
  R(4, 68, 56, 85, "."); // promenade
  R(11, 11, 49, 42, "="); R(13, 15, 23, 25, "A"); R(38, 14, 47, 23, "B");

  // ---------- the house: outer walls ----------
  const H = 3.6, T = 6.4;
  k.wall(11, 11, 25, 11, 0, T, "brick", W, [[17, 19, 0, 2.5], [12.4, 14.4, 4, 5.6], [20.6, 22.6, 4, 5.6]]).wall(25, 11, 49, 11, 0, H, "brick", W, [[40, 42, 0, 2.5], [44.6, 46.6, 1.1, 2.6]]);
  k.wall(11, 11, 11, 29, 0, T, "brick", W, [[21, 23, 0, 2.5], [14, 16, 1.1, 3], [25.4, 27.4, 1.1, 3], [17.6, 19.6, 3.6, 5.6]]).wall(11, 29, 11, 42, 0, H, "brick", W, [[32, 34, 1.1, 2.6], [37, 39, 1.1, 2.6]]);
  k.wall(49, 11, 49, 42, 0, H, "brick", W, [[25.4, 27.4, 0, 2.5], [15, 17, 1.1, 2.6], [33, 35, 1.1, 2.6], [37.6, 39.6, 1.1, 2.6]]);
  k.wall(11, 42, 49, 42, 0, H, "brick", W, [[16, 18.4, 0, 2.5], [21, 23, 1.1, 2.6], [28.4, 31.6, 0, 2.7], [38, 40, 1.1, 2.6], [43, 45, 0, 2.5]]);
  // ---------- inside ----------
  k.wall(25, 11, 25, 29, 0, T, "brick", W, [[24.4, 26.6, 0, 2.5]]).wall(11, 29, 25, 29, 0, T, "brick", W, [[13, 15.2, 0, 2.5]]).wall(25, 29, 25, 42, 0, H, "brick", W, [[34, 36.2, 0, 2.5]]);
  k.wall(35, 11, 35, 42, 0, H, "brick", W, [[19, 21, 0, 2.5], [35.6, 37.8, 0, 2.5]]).wall(35, 29, 49, 29, 0, H, "brick", W, [[44.6, 46.6, 0, 2.5]]).wall(35, 24.4, 49, 24.4, 0, H, "brick", W, [[37, 39, 0, 2.5], [44, 46.4, 0, 2.5]]);
  k.wall(25, 23, 35, 23, 0, H, "brick", W, [[31.4, 33.4, 0, 2.5]]); // office behind the reception
  k.wall(27.4, 38.6, 32.6, 38.6, 0, H, "brick", W); // screen behind the main door: no view through the whole house
  // ceilings
  k.box(11.15, 11.15, 24.85, 28.85, T, T + 0.3, "wood", "stucco").box(25.15, 11.15, 48.85, 41.85, H, H + 0.3, "wood", "stucco").box(11.15, 29.15, 25.15, 41.85, H, H + 0.3, "wood", "stucco");
  // ballroom: gallery with stairs, stage, grand piano, tables
  k.box(11.15, 11.15, 24.85, 14, 2.8, 3, "wood", "planks").ramp(22.8, 14, 24.85, 19.6, "z", 3, 0, "wood", "woodstairs", 0).rail(11.15, 14, 22.8, 14, 3).slopeRail("z", 22.8, 14, 19.6, 3, 0);
  k.box(11.15, 13.7, 11.4, 13.95, 0, 2.8, "wood", "post").box(16, 13.7, 16.25, 13.95, 0, 2.8, "wood", "post").box(20, 13.7, 20.25, 13.95, 0, 2.8, "wood", "post");
  k.box(13.2, 16, 15.8, 17.6, 0, 1.25, "wood", "piano").box(19.4, 21, 21, 22.6, 0, 1.1, "wood", "bar").box(12.6, 26.6, 16, 27.4, 0, 1.15, "wood", "bar").box(21.4, 26, 23.4, 28, 0, 2, "wood", "wardrobe");
  // lobby: reception as the pivot, pillars, sofas
  k.box(27.6, 27.4, 32.4, 28.6, 0, 1.15, "wood", "bar").box(27, 32.4, 27.7, 33.1, 0, H, "concrete", "pillar").box(32.3, 32.4, 33, 33.1, 0, H, "concrete", "pillar").box(29, 34.4, 31, 36.4, 0, 1.3, "wood", "sofa").box(33.8, 31, 34.8, 34, 0, 1, "wood", "sofa").box(26, 12, 27.4, 16, 0, 2.2, "wood", "wardrobe").box(29.4, 17, 31.4, 18.4, 0, 1, "wood", "bar");
  // café
  k.box(12, 30.2, 20, 31.2, 0, 1.15, "wood", "bar").box(14.8, 33, 18.6, 33.7, 0, 2.1, "wood", "shelf").box(20.6, 36, 22.2, 37.6, 0, 1, "wood", "table").box(14, 35.4, 15.6, 37, 0, 1, "wood", "table").box(22, 39.6, 24, 41, 0, 1, "wood", "sofa");
  // guest wing: two rooms with a wall between, corridor south of them
  k.wall(42.6, 11, 42.6, 18, 0, H, "brick", W).box(36.2, 11.8, 38.4, 13.6, 0, 0.8, "wood", "bed").box(46.4, 18.6, 48.6, 20.4, 0, 0.8, "wood", "bed").box(47.6, 11.6, 48.6, 14, 0, 2.1, "wood", "wardrobe").box(39.4, 20.4, 41.2, 21.8, 0, 1.1, "wood", "bar").box(41.2, 26.6, 42.8, 28.4, 0, 1.1, "wood", "sofa").box(35.4, 21.6, 36.4, 23.8, 0, 2.1, "wood", "wardrobe");
  // reading room
  k.box(38, 32, 42.4, 32.9, 0, 2.2, "wood", "shelf").box(38, 36.4, 42.4, 37.3, 0, 2.2, "wood", "shelf").box(45.4, 33, 47.2, 35, 0, 1, "wood", "table").box(36, 40.4, 39, 41.6, 0, 1, "wood", "sofa");
  // tower over the main door
  k.box(26.6, 36.6, 33.4, 42.1, H + 0.3, 8.4, "brick", W).box(26.2, 36.2, 33.8, 42.5, 8.4, 12.4, "metal", "dome");

  // ---------- garden ----------
  k.box(26.6, 49.4, 33.4, 56.2, 0, 0.5, "wood", "planks").ramp(28.6, 56.2, 31.4, 57.4, "z", 0.5, 0, "wood", "woodstairs", 0).ramp(28.6, 48.2, 31.4, 49.4, "z", 0, 0.5, "wood", "woodstairs", 0); // bandstand
  for (const [x, z] of [[26.7, 49.5], [33.06, 49.5], [26.7, 55.86], [33.06, 55.86]]) k.box(x, z, x + 0.24, z + 0.24, 0.5, 3.2, "wood", "post");
  k.box(26, 48.8, 34, 56.8, 3.2, 5, "metal", "pavilion").box(28.6, 52, 31.4, 53.6, 0.5, 1.7, "wood", "piano");
  k.rail(26.6, 49.44, 28.6, 49.44, 0.5).rail(31.4, 49.44, 33.4, 49.44, 0.5).rail(26.64, 49.4, 26.64, 56.2, 0.5).rail(33.36, 49.4, 33.36, 56.2, 0.5);
  for (const [a, b, c, e] of [[12, 47, 19, 48.2], [22, 47, 24.6, 48.2], [35.4, 47, 38, 48.2], [41, 47, 48, 48.2], [12, 57.6, 16, 58.8], [19, 57.6, 25, 58.8], [35, 57.6, 41, 58.8], [44, 57.6, 48, 58.8]]) k.box(a, b, c, e, 0, 1.5, "wood", "hedge");
  for (const [x, z] of [[14, 50], [20.4, 55.6], [38.4, 50], [44.6, 55.4], [21, 43.6], [38, 44], [6.4, 30], [4.4, 46], [5, 60], [54.2, 18], [54.2, 43], [50.2, 56], [13, 73], [44, 74], [21, 71], [36.4, 70.4]]) k.box(x, z, x + 1.5, z + 1.3, 0, 1.75, "wood", "basket");
  // ---------- lanes and promenade ----------
  k.crate(4.3, 14.2, 6.3, 16.2).cask(8.6, 44).box(7, 20, 9, 21.4, 0, 1.2, "wood", "hedge")
    .box(4.3, 49, 7, 50.2, 0, 1.5, "wood", "hedge").crate(53.6, 28, 55.6, 30).cask(54.4, 11).box(53, 47, 55.7, 48.2, 0, 1.5, "wood", "hedge").crate(52, 60, 54, 62).crate(24, 3.4, 26, 5.4).crate(35, 6.4, 37, 8.4).cask(12.6, 9.4);
  for (const [a, b, c, e] of [[4, 12, 7.6, 14], [7.4, 33, 11, 36], [4, 40, 7.8, 43], [7.6, 55, 10, 58], [52.4, 12.6, 56, 15.4], [49, 21, 52.4, 23], [52.6, 33, 56, 36], [49, 38.6, 52.6, 41], [52.4, 50, 56, 53]]) k.box(a, b, c, e, 0, 2.7, "wood", "cabin"); // bathing huts: no straight view along the paths
  k.box(27, 63.4, 28.4, 65.4, 0, 1.2, "wood", "hedge").box(31.6, 66.6, 33, 68.6, 0, 1.2, "wood", "hedge");
  for (const x of [8, 18, 40, 50]) k.box(x, 83, x + 2, 83.6, 0, 0.5, "wood", "bench");

  // ---------- everything else is houses of the resort ----------
  cover(grid, "#%", (a, b, c, e, n, small) => { const h = small ? 4 : [5, 5.8, 5.4][n % 3]; k.box(a, b, c, e, -0.3, h, "brick", `house${n % 2 ? 2 : 0}`); if (!small) k.gable(a, b, c, e, h, Math.min(c - a, e - b) * 0.4, c - a > e - b ? "x" : "z", "brick", "tiles", 0.1); }, 14);
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch])), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  k.hang("door", 25, 25.5, 1, 1, "wood", "planks").hang("door", 35, 20, 1, -1, "wood", "planks").hang("door", 45.6, 29, 1, 1, "wood", "planks").hang("door", 49, 26.4, 1, 1, "wood", "planks").hang("door", 11, 22, 1, -1, "wood", "planks").glaze();
  k.put("bucket", [9, 26], [51, 44], [33.6, 12.4]).put("carton", [26.4, 21], [34, 26.4], [48, 40.6]).put("can", [30, 47], [16, 53.4], [43, 53.6], [24, 74]).put("cone", [51, 66], [8.6, 68.6]);

  return {
    id: "kurhaus", name: "Kurhaus", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 30, z: 46 },
    spawns: [P([[30, 79.5], [26, 80.5], [34, 80.5], [22, 79.5], [38, 79.5]]), P([[30, 5.5], [21, 6.5], [39.5, 6], [15, 6], [45, 6]])],
    sites: [{ id: "A", rect: { x0: 13, z0: 15, x1: 23, z1: 25 }, center: { x: 18, z: 20 }, y: 0 }, { id: "B", rect: { x0: 38, z0: 14, x1: 47, z1: 23 }, center: { x: 43.4, z: 20.4 }, y: 0 }],
    captives: { A: P([[12.4, 24], [17.6, 18.8], [13, 12.6, 0], [18, 12.4, 3]]), B: P([[41.6, 12.6], [44, 13], [47.6, 22.6], [37.6, 16]]) },
    safe: [{ x0: 20, z0: 75, x1: 40, z1: 84 }],
    cut: [{ x: 28.4, z: 40.4, look: { x: 30, z: 58 } }, { x: 9, z: 44, look: { x: 7, z: 62 } }, { x: 51.4, z: 45, look: { x: 53, z: 62 } }, { x: 24, z: 60.4, look: { x: 30, z: 70 } }, { x: 42.6, z: 60.4, look: { x: 34, z: 70 } }],
    zones: [
      { name: "Galerie", en: "Gallery", rect: { x0: 11, z0: 11, x1: 25, z1: 14 }, y0: 2 }, { name: "Ballsaal (A)", en: "Ballroom (A)", rect: { x0: 11, z0: 11, x1: 25, z1: 29 }, inside: true }, { name: "Café", en: "Café", rect: { x0: 11, z0: 29, x1: 25, z1: 42 }, inside: true },
      { name: "Büro", en: "Office", rect: { x0: 25, z0: 11, x1: 35, z1: 23 }, inside: true }, { name: "Empfang", en: "Lobby", rect: { x0: 25, z0: 23, x1: 35, z1: 42 }, inside: true }, { name: "Flur", en: "Corridor", rect: { x0: 35, z0: 24.4, x1: 49, z1: 29 }, inside: true }, { name: "Gästezimmer (B)", en: "Guest rooms (B)", rect: { x0: 35, z0: 11, x1: 49, z1: 24.4 }, inside: true }, { name: "Lesesaal", en: "Reading room", rect: { x0: 35, z0: 29, x1: 49, z1: 42 }, inside: true },
      { name: "Hinterhof", en: "Back lane", rect: { x0: 4, z0: 3, x1: 56, z1: 11 } }, { name: "Strandweg", en: "Beach path", rect: { x0: 4, z0: 11, x1: 10, z1: 68 } }, { name: "Lieferweg", en: "Delivery path", rect: { x0: 50, z0: 11, x1: 56, z1: 68 } }, { name: "Terrasse", en: "Terrace", rect: { x0: 10, z0: 42, x1: 50, z1: 47 } }, { name: "Pavillon", en: "Bandstand", rect: { x0: 25, z0: 47, x1: 35, z1: 58 } }, { name: "Kurgarten", en: "Garden", rect: { x0: 10, z0: 47, x1: 50, z1: 62 } }, { name: "Durchgang", en: "Passage", rect: { x0: 27, z0: 62, x1: 33, z1: 68 } }, { name: "Promenade", en: "Promenade", rect: { x0: 4, z0: 68, x1: 56, z1: 85 } },
    ],
    flood: [], floodTop: -9,
    nadeSpots: [{ site: "A", from: { x: 7, z: 27 }, to: { x: 13, z: 21 }, kind: "blitz" }, { site: "A", from: { x: 17, z: 39 }, to: { x: 14, z: 27 }, kind: "nebel" }, { site: "B", from: { x: 53, z: 32 }, to: { x: 47, z: 26 }, kind: "blitz" }, { site: "B", from: { x: 44, z: 39 }, to: { x: 45, z: 27 }, kind: "nebel" }],
    rally: { A: { x: 7, z: 48 }, B: { x: 51, z: 50 } },
    holds: [
      { site: "A", x: 14, z: 12.6, y: 3, look: { x: 14, z: 29 } }, { site: "A", x: 21.8, z: 24.6, y: 0, look: { x: 12, z: 22 } }, { site: "A", x: 12.4, z: 18.6, y: 0, look: { x: 14, z: 29 } }, { site: "A", x: 17, z: 25.6, y: 0, look: { x: 24.8, z: 25.4 } }, { site: "A", x: 23.6, z: 33, y: 0, look: { x: 17, z: 42 } },
      { site: "B", x: 37, z: 18, y: 0, look: { x: 38, z: 25 } }, { site: "B", x: 47.6, z: 16.6, y: 0, look: { x: 45, z: 25 } }, { site: "B", x: 37, z: 27, y: 0, look: { x: 48.8, z: 26.4 } }, { site: "B", x: 41, z: 34.4, y: 0, look: { x: 44, z: 42 } }, { site: "B", x: 43.6, z: 22.6, y: 0, look: { x: 45.4, z: 28 } },
      { site: "mid", x: 25.8, z: 29.6, y: 0, look: { x: 30, z: 42 } }, { site: "mid", x: 34.2, z: 29.6, y: 0, look: { x: 30, z: 42 } }, { site: "mid", x: 30, z: 26, y: 0, look: { x: 30, z: 42 } }, { site: "mid", x: 23.6, z: 45, y: 0, look: { x: 30, z: 58 } },
    ],
    ladders: [],
    lanes: { A: [P([[6, 66], [8.6, 51], [9, 42], [6, 36], [6, 28], [9, 22]]), P([[22, 66], [20, 60.4], [17, 44], [17, 39], [14, 31.6]].map(([x, z], i) => i ? [x, z] : [30, 66])), P([[30, 66], [24.6, 58.9], [25, 46], [30, 43], [26, 38], [26, 31], [26.2, 26]])], B: [P([[53, 66], [51, 48], [54, 40], [51, 34], [51, 26.4]]), P([[30, 66], [42, 60], [44, 44], [44, 39], [45, 30]]), P([[30, 66], [34.4, 59.4], [35, 46], [30, 43], [33.4, 38], [33.4, 30], [33.6, 25], [32, 21.4], [34, 19.6]])] },
    siteSpots: { A: P([[17, 21], [20.6, 24], [14, 23.4], [21, 18]]), B: P([[43.6, 21.6], [45, 16], [39, 18], [40.6, 23]]) },
    postplant: { A: [{ x: 21.8, z: 24.6, y: 0, look: { x: 12, z: 22 } }, { x: 14, z: 12.6, y: 3, look: { x: 14, z: 29 } }, { x: 23.6, z: 33, y: 0, look: { x: 17, z: 42 } }, { x: 17, z: 25.6, y: 0, look: { x: 24.8, z: 25.4 } }], B: [{ x: 37, z: 18, y: 0, look: { x: 38, z: 25 } }, { x: 47.6, z: 16.6, y: 0, look: { x: 45, z: 25 } }, { x: 37, z: 27, y: 0, look: { x: 48.8, z: 26.4 } }, { x: 43.6, z: 22.6, y: 0, look: { x: 45.4, z: 28 } }] },
    roam: P([[30, 44.6], [6, 38], [54, 38], [18, 34], [44, 39], [30, 26], [30, 60], [18, 22], [44, 21], [30, 70]]), push: P([[30, 40.6], [30, 45]]),
  };
}
