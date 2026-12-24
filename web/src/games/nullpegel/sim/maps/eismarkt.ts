// „Eismarkt": round arena for the arms race – a snowed-in market square. Everything stands twice, turned by half a circle.
// In the middle the warming hall: doors on all four sides, and two stairs up to its flat roof.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = { "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "." }, ",": { top: 0, mat: "wood", ch: "," } };

export function buildEismarkt(): MapDef {
  const w = 44, d = 44, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), both = (f: (x0: number, z0: number, x1: number, z1: number, a: number) => void, x0: number, z0: number, x1: number, z1: number) => { f(x0, z0, x1, z1, 0); f(w - x1, d - z1, w - x0, d - z0, 1); };
  const put = (look: string, mat: "wood" | "plaster" | "concrete" | "metal", h: number, ...at: [number, number, number, number][]) => { for (const [a, b, c, e] of at) both((x0, z0, x1, z1) => k.box(x0, z0, x1, z1, 0, h, mat, look), a, b, c, e); };

  // ---------- ground: a square with a house in every corner and four short lanes ----------
  R(4, 10, 40, 34, ","); R(10, 4, 34, 40, ","); R(7, 7, 37, 37, ","); R(16, 16, 28, 28, ".");

  // ---------- warming hall ----------
  const H = 3.3; k.wall(16, 16, 28, 16, 0, H, "wood", "timber", [[20.6, 23.4, 0, 2.4]], 0.3).wall(16, 28, 28, 28, 0, H, "wood", "timber", [[20.6, 23.4, 0, 2.4]], 0.3).wall(16, 16, 16, 28, 0, H, "wood", "timber", [[20.6, 23.4, 0, 2.4]], 0.3).wall(28, 16, 28, 28, 0, H, "wood", "timber", [[20.6, 23.4, 0, 2.4]], 0.3).box(15.8, 15.8, 28.2, 28.2, H, H + 0.3, "wood", "flatroof");
  k.box(21, 21, 23, 23, 0, 2.2, "brick", "stove"); both((a, b, c, e) => k.box(a, b, c, e, 0, 0.8, "wood", "table"), 17.4, 18, 19, 19.6); both((a, b, c, e) => k.box(a, b, c, e, 0, 1.15, "wood", "fishbox"), 25, 17, 27, 18.6);
  k.ramp(15.8 - 6.4, 24, 15.8, 26.4, "x", 0, H + 0.3, "wood", "boardramp", 0).ramp(28.2, 17.6, 34.6, 20, "x", H + 0.3, 0, "wood", "boardramp", 0);
  both((a, b, c, e) => k.box(a, b, c, e, H + 0.3, H + 1.45, "wood", "fishbox"), 18, 16.6, 20.6, 18); both((a, b, c, e) => k.box(a, b, c, e, H + 0.3, H + 1.4, "plaster", "snowbank"), 24.4, 21, 26.8, 22.2);

  // ---------- market stalls and cover ----------
  put("kiosk", "wood", 2.6, [10, 12, 12.8, 14.4], [30, 11, 32.4, 13.4]); put("stall", "wood", 1.15, [19, 8, 25, 9.2]); put("snowbank", "plaster", 1.15, [8, 17.6, 9.4, 21], [14.4, 12.4, 17.4, 13.6]); put("iceblocks", "concrete", 1.15, [12, 20, 13.6, 21.8]); put("fishbox", "wood", 1.15, [26, 12, 28, 13.6], [11, 28.6, 13, 30.2]); put("netrack", "wood", 2.5, [15.6, 5, 16.2, 8]); put("boat", "wood", 2.3, [35, 12, 38, 18]);
  both((a, b, c, e) => k.crate(a, b, c, e), 28.4, 5, 30.4, 7); both((a, b) => k.cask(a, b), 12, 8.4, 13, 9.4);

  cover(grid, "#%", (a, b, c, e, n, small) => k.box(a, b, c, e, -0.3, small ? 3.6 : [4.6, 5.6, 6.6][n % 3], n % 3 === 1 && !small ? "brick" : "wood", small ? "home3" : `home${n % 3}`));
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch])), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  k.hang("door", 22, 16, 1, 1, "wood", "planks").hang("door", 22, 28, 1, -1, "wood", "planks").hang("door", 16, 22, 1, 1, "wood", "planks").hang("door", 28, 22, 1, -1, "wood", "planks").glaze();
  k.put("bucket", [20.4, 26.8], [23.8, 24.6], [33.6, 33.6]).put("cone", [9, 31], [35, 21]).put("carton", [19.4, 25.6], [24.8, 19.6], [10.4, 34.4]).put("can", [22, 12], [22, 32], [13.8, 26.8]);

  return {
    id: "eismarkt", name: "Eismarkt", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 22, z: 22 },
    spawns: [P([[18.5, 5.5], [24.5, 5.5], [12.5, 6.5], [32.5, 5.5], [21.5, 6.5]]), P([[25.5, 38.5], [19.5, 38.5], [31.5, 37.5], [11.5, 38.5], [22.5, 37.5]])],
    sites: [],
    zones: [
      { name: "Hüttendach", en: "Hut roof", rect: { x0: 15, z0: 15, x1: 29, z1: 29 }, y0: 2.9 }, { name: "Wärmehalle", en: "Warming hall", rect: { x0: 16, z0: 16, x1: 28, z1: 28 }, inside: true }, { name: "Nordmarkt", en: "North market", rect: { x0: 0, z0: 0, x1: 44, z1: 16 } },
      { name: "Südmarkt", en: "South market", rect: { x0: 0, z0: 28, x1: 44, z1: 44 } }, { name: "Westgasse", en: "West lane", rect: { x0: 0, z0: 16, x1: 16, z1: 28 } }, { name: "Ostgasse", en: "East lane", rect: { x0: 28, z0: 16, x1: 44, z1: 28 } },
    ],
    flood: [], floodTop: -9, nadeSpots: [], holds: [], ladders: [], lanes: { A: [], B: [] }, siteSpots: { A: [], B: [] }, postplant: { A: [], B: [] },
    roam: P([[6, 15], [6, 23.4], [10, 31], [38, 29], [38, 20.6], [37.6, 11], [14, 18], [30, 26], [18.6, 21.6], [25.4, 22.4], [18, 20.4, 3.6], [26, 23.6, 3.6], [22, 10.6], [22, 33.4], [28.6, 9.6], [15.4, 34.4]]), push: P([[22, 13], [22, 31]]),
  };
}
