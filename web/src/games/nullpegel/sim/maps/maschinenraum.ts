// „Maschinenraum": arena for the arms race – the engine hall of a laid-up ship, all indoors and on two levels.
// Below: engines, pipes and plates. Above: two galleries of grating and a bridge between them. Everything stands twice, turned by half a circle.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = { "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, "=": { top: 0, mat: "concrete", ch: "=" } };

export function buildMaschinenraum(): MapDef {
  const w = 42, d = 42, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  for (let z = 3; z < 39; z++) for (let x = 3; x < 39; x++) grid[z][x] = "=";
  const k = new Kit(), both = (f: (x0: number, z0: number, x1: number, z1: number, a: number) => void, x0: number, z0: number, x1: number, z1: number) => { f(x0, z0, x1, z1, 0); f(w - x1, d - z1, w - x0, d - z0, 1); };
  const put = (look: string, h: number, ...at: [number, number, number, number][]) => { for (const [a, b, c, e] of at) both((x0, z0, x1, z1) => k.box(x0, z0, x1, z1, 0, h, "metal", look), a, b, c, e); };

  // ---------- hall ----------
  const H = 7.4, U = 3; k.wall(3, 3, 39, 3, 0, H, "metal", "depotwall").wall(3, 39, 39, 39, 0, H, "metal", "depotwall").wall(3, 3, 3, 39, 0, H, "metal", "depotwall").wall(39, 3, 39, 39, 0, H, "metal", "depotwall");
  for (const [a, b] of [[2.8, 11], [14, 28], [31, 39.2]]) k.box(a, 2.8, b, 39.2, H, H + 0.3, "metal", "depotroof"); for (const a of [11, 28]) k.box(a, 2.8, a + 3, 39.2, H, H + 0.06, "glass", "rooflight");

  // ---------- galleries and bridge ----------
  both((a, b, c, e) => k.box(a, b, c, e, U - 0.2, U, "grate", "grate"), 3.2, 9, 7, 33); k.box(7, 19.4, 35, 22.6, U - 0.2, U, "grate", "grate");
  k.rail(7, 11.6, 7, 19.4, U).rail(7, 22.6, 7, 33, U).rail(35, 9, 35, 19.4, U).rail(35, 22.6, 35, 30.4, U).rail(7, 19.4, 19, 19.4, U).rail(23, 19.4, 35, 19.4, U).rail(7, 22.6, 19, 22.6, U).rail(23, 22.6, 35, 22.6, U).rail(5.6, 33, 7, 33, U).rail(35, 9, 36.4, 9, U).rail(3.2, 9, 7, 9, U).rail(35, 33, 38.8, 33, U);
  k.ramp(3.2, 33, 5.6, 38.6, "z", U, 0, "grate", "steelstairs", 0).ramp(36.4, 3.4, 38.8, 9, "z", 0, U, "grate", "steelstairs", 0).slopeRail("z", 5.6, 33, 38.6, U, 0).slopeRail("z", 36.4, 3.4, 9, 0, U);
  k.ramp(7, 9, 12.6, 11.6, "x", U, 0, "grate", "steelstairs", 0).ramp(29.4, 30.4, 35, 33, "x", 0, U, "grate", "steelstairs", 0); // second way up on either side
  for (const x of [12.8, 28.8]) for (const z of [19.5, 22.1]) k.box(x, z, x + 0.4, z + 0.4, 0, U - 0.2, "metal", "column"); both((a, b, c, e) => k.crate(a, b, c, e, 1.1, U), 3.4, 14, 5, 16); both((a, b, c, e) => k.box(a, b, c, e, U, U + 1.2, "metal", "plates"), 5.4, 25.4, 6.8, 28);

  // ---------- bulkheads with doors in front of either start ----------
  k.wall(13, 10, 35, 10, 0, 2.8, "metal", "depotwall", [[18, 21, 0, 2.3], [27.4, 30.4, 0, 2.3]], 0.3).wall(7, 32, 29, 32, 0, 2.8, "metal", "depotwall", [[11.6, 14.6, 0, 2.3], [21, 24, 0, 2.3]], 0.3);
  for (const [x, z, f] of [[19.5, 10, -1], [28.9, 10, -1], [13.1, 32, 1], [22.5, 32, 1]] as const) k.hang("door", x, z, 1, f, "metal", "sheet"); k.glaze();

  // ---------- floor ----------
  put("engine", 1.9, [15, 11, 16.8, 13], [25, 11, 26.8, 13]); put("plates", 1.2, [18.6, 6, 22.4, 7.4]); put("container", 2.6, [9, 25, 11.5, 31]); put("pipestack", 1.2, [19, 15, 23, 16.2], [29, 14.6, 30.2, 18]); put("barrier", 1.1, [9.6, 14.6, 10.4, 17.6]); put("coil", 1.2, [27.6, 6, 31, 7.2]); put("motor", 1.2, [17, 24.8, 18.4, 26.2]);
  both((a, b, c, e) => k.crate(a, b, c, e, 1.3), 13, 4, 15, 6); both((a, b, c, e) => k.crate(a, b, c, e, 2.6), 21, 28, 23, 30); both((a, b) => k.cask(a, b), 8, 5, 9, 6); both((a, b) => k.cask(a, b), 33.4, 24.6, 34.4, 25.6);

  cover(grid, "#%", (a, b, c, e, _n, small) => k.box(a, b, c, e, -0.3, H, "concrete", small ? "block3" : "block2"));
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch])), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  k.put("cone", [16, 18], [26, 24]).put("bucket", [24, 9], [18, 33], [36.6, 12]).put("carton", [6, 7], [36, 35], [20, 29]).put("can", [13, 22], [29, 20], [21, 12]);

  return {
    id: "maschinenraum", name: "Maschinenraum", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 21, z: 21 },
    spawns: [P([[17, 4.6], [24, 4.6], [11, 7.4], [33, 5], [20.6, 9.4]]), P([[25, 37.4], [18, 37.4], [31, 34.6], [9, 37], [21.4, 32.6]])],
    sites: [],
    zones: [
      { name: "Brücke", en: "Bridge", rect: { x0: 7, z0: 19, x1: 35, z1: 23 }, y0: 2.4, inside: true }, { name: "Westgalerie", en: "West gallery", rect: { x0: 3, z0: 9, x1: 7, z1: 34 }, y0: 2.4, inside: true }, { name: "Ostgalerie", en: "East gallery", rect: { x0: 35, z0: 8, x1: 39, z1: 33 }, y0: 2.4, inside: true },
      { name: "Bugseite", en: "Bow side", rect: { x0: 3, z0: 3, x1: 39, z1: 19 }, inside: true }, { name: "Unter der Brücke", en: "Under the bridge", rect: { x0: 3, z0: 19, x1: 39, z1: 23 }, inside: true }, { name: "Heckseite", en: "Stern side", rect: { x0: 3, z0: 23, x1: 39, z1: 39 }, inside: true },
    ],
    flood: [], floodTop: -9, nadeSpots: [], holds: [], ladders: [], lanes: { A: [], B: [] }, siteSpots: { A: [], B: [] }, postplant: { A: [], B: [] },
    roam: P([[5, 21, 3], [37, 21, 3], [21, 21, 3], [5, 30.4, 3], [37, 11.6, 3], [14, 21], [28, 21], [21, 21], [13, 9], [29, 33], [23.6, 13], [18.4, 29], [33.4, 12], [8.4, 33], [13.4, 27], [27.6, 15.6]]), push: P([[24.4, 13.6], [17.6, 28.4]]),
  };
}
