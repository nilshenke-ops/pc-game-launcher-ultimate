// „Containerhof": a small map for two against two – a freight yard at first light, one site only.
// West: rail lane between container stacks. Middle: through the customs shed. East: truck lane; from the stack beside the site one looks down on both.
import { Kit, cover } from "../build";
import type { Cell, MapDef } from "../map";

const GROUND: Record<string, Cell> = { "#": { top: 0, mat: "concrete", ch: "x" }, "%": { top: 9, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "." }, "=": { top: 0, mat: "concrete", ch: "=" }, A: { top: 0, mat: "concrete", ch: "A" } };

export function buildContainerhof(): MapDef {
  const w = 48, d = 68, grid: string[][] = Array.from({ length: d }, (_, z) => Array.from({ length: w }, (_, x) => x < 1 || z < 1 || x >= w - 1 || z >= d - 1 ? "%" : "#"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), can = (x0: number, z0: number, x1: number, z1: number, y = 0) => k.box(x0, z0, x1, z1, y, y + 2.6, "metal", "container");

  // ---------- ground ----------
  R(10, 3, 38, 8, "."); R(9, 8, 14, 11, "."); R(33, 8, 38, 11, "."); // gate house road of the defence
  R(6, 11, 42, 30, "."); R(18, 16, 30, 26, "A"); // the yard
  R(18, 30, 30, 46, "="); R(20, 46, 28, 58, "."); // customs shed and its ramp
  R(5, 30, 12, 58, "."); R(12, 35, 18, 39, "."); R(35, 30, 42, 58, "."); // rail lane, side gate, truck lane
  R(5, 58, 43, 64, "."); // turning place

  // ---------- gate house road ----------
  k.crate(23, 5.6, 25, 7.6).box(17, 3.2, 20, 4, 0, 1.1, "concrete", "barrier");

  // ---------- yard (A) ----------
  can(20, 14.4, 22.5, 20.4); can(37, 14, 39.5, 20); can(37, 20, 39.5, 26); k.ramp(37, 26, 39.5, 31, "z", 2.6, 0, "metal", "steelstairs", 0); can(8, 17, 10.5, 23); can(11.4, 12, 17.4, 14.5);
  k.crate(26.6, 18.4, 28.6, 20.4, 2.6).crate(32.4, 29, 34.4, 30, 1.3).box(28.4, 25, 31.6, 26.2, 0, 1.2, "metal", "coil").box(31.6, 12, 34.6, 13.2, 0, 1.1, "concrete", "barrier").box(14.4, 21, 15.2, 24.4, 0, 1.1, "concrete", "barrier").box(19, 26.6, 21.4, 28, 0, 1.2, "metal", "pipestack").cask(33.4, 21).cask(33.4, 22.2).crate(12, 27.4, 14, 29.4, 1.3);

  // ---------- customs shed ----------
  const H = 5; k.wall(18, 30, 30, 30, 0, H, "metal", "depotwall", [[22, 25.4, 0, 2.7]]).wall(18, 46, 30, 46, 0, H, "metal", "depotwall", [[22.6, 26, 0, 2.7]]).wall(18, 30, 18, 46, 0, H, "metal", "depotwall", [[35.6, 38.4, 0, 2.5], [41, 44, 2.9, 4.1]]).wall(30, 30, 30, 46, 0, H, "metal", "depotwall", [[33, 36, 2.9, 4.1], [40, 43, 2.9, 4.1]]).box(17.7, 29.7, 30.3, 46.3, H, H + 0.3, "metal", "depotroof");
  k.box(27.6, 31.4, 29.6, 36.4, 0, 2, "metal", "plates").crate(18.6, 41, 20.6, 43).box(23.4, 38.4, 25.8, 40, 0, 1.2, "metal", "pipestack").crate(27.4, 43, 29.4, 45, 1.3).cask(18.6, 32);

  // ---------- lanes ----------
  can(5.2, 40, 7.7, 46); k.crate(9.4, 32, 11.4, 34).crate(9.6, 50, 11.6, 52).cask(5.4, 53).box(5.4, 35, 8.4, 36.2, 0, 1.1, "concrete", "barrier"); can(39.4, 38, 41.9, 44); k.box(35.4, 34.6, 38, 35.8, 0, 1.1, "concrete", "barrier").crate(35.2, 47, 37.2, 49).cask(40.6, 51).cask(40.6, 52.2).box(20.4, 52, 21.4, 55, 0, 1.2, "metal", "coil").crate(25.8, 49, 27.8, 51); can(29, 60.8, 35, 63.3); k.crate(12, 60, 14, 62);

  // ---------- everything else is halls ----------
  cover(grid, "#%", (a, b, c, e, n, small) => k.box(a, b, c, e, -0.3, small ? 4 : [5.4, 6.2, 7][n % 3], n % 3 === 1 && !small ? "brick" : "concrete", small ? "block3" : `block${n % 3}`));
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch])), P = (l: number[][]) => l.map(([x, z, y]) => (y === undefined ? { x, z } : { x, z, y }));
  k.hang("door", 18, 37, 1, 1, "metal", "sheet").hang("door", 23.7, 30, 1, -1, "metal", "sheet").hang("door", 24.3, 46, 1, 1, "metal", "sheet").glaze();
  k.put("cone", [26.4, 27], [9, 38], [38.6, 46]).put("bucket", [28.6, 38], [16.4, 16]).put("carton", [20.4, 44.6], [36, 29]).put("can", [23.4, 57], [11, 25], [32, 60]);

  return {
    id: "containerhof", name: "Containerhof", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 24, z: 56 },
    spawns: [P([[21.5, 4.5], [27.5, 4.5], [14.5, 5.5], [32.5, 5.5], [36.5, 4.5]]), P([[22.5, 60.5], [26.5, 60.5], [17.5, 61.5], [38.5, 61.5], [8.5, 60.5]])],
    sites: [{ id: "A", rect: { x0: 18, z0: 16, x1: 30, z1: 26 }, center: { x: 25, z: 21.6 }, y: 0 }],
    zones: [
      { name: "Containerdach", en: "Container top", rect: { x0: 37, z0: 14, x1: 40, z1: 26 }, y0: 2 }, { name: "Zollschuppen", en: "Customs shed", rect: { x0: 18, z0: 30, x1: 30, z1: 46 }, inside: true }, { name: "Umschlag (A)", en: "Freight yard (A)", rect: { x0: 6, z0: 11, x1: 42, z1: 30 } }, { name: "Torstraße", en: "Gate road", rect: { x0: 8, z0: 1, x1: 40, z1: 11 } },
      { name: "Gleisgasse", en: "Rail lane", rect: { x0: 4, z0: 30, x1: 18, z1: 58 } }, { name: "Lkw-Gasse", en: "Truck lane", rect: { x0: 34, z0: 30, x1: 43, z1: 58 } }, { name: "Rampe", en: "Ramp", rect: { x0: 19, z0: 46, x1: 29, z1: 58 } }, { name: "Wendeplatz", en: "Turning place", rect: { x0: 0, z0: 58, x1: 48, z1: 68 } },
    ],
    flood: [], floodTop: -9,
    nadeSpots: [{ site: "A", from: { x: 8, z: 34 }, to: { x: 14, z: 19 }, kind: "nebel" }, { site: "A", from: { x: 24, z: 34 }, to: { x: 24, z: 25 }, kind: "blitz" }, { site: "A", from: { x: 37, z: 37 }, to: { x: 33, z: 18 }, kind: "nebel" }],
    rally: { A: { x: 24, z: 4.6 }, B: { x: 24, z: 4.6 } },
    holds: [
      { site: "A", x: 34, z: 12.2, look: { x: 24, z: 29 } }, { site: "A", x: 18.8, z: 19, look: { x: 9, z: 31 } }, { site: "A", x: 32.4, z: 17, look: { x: 36, z: 31 } }, { site: "A", x: 27.4, z: 22, look: { x: 36, z: 31 } },
      { site: "mid", x: 34, z: 15, look: { x: 36, z: 31 } }, { site: "mid", x: 13, z: 16, look: { x: 9, z: 31 } },
    ],
    ladders: [],
    lanes: { A: [P([[8.6, 56], [8.7, 42], [8.6, 31]]), P([[24, 56], [24.3, 47], [22, 40], [23.6, 31]]), P([[38, 56], [37.6, 42], [38.8, 33.4], [35.4, 30]]), P([[8.6, 56], [8.7, 42], [14, 37], [21.4, 36], [23.6, 31]])], B: [] },
    siteSpots: { A: P([[24, 17], [25, 24], [29.4, 21.4], [19, 24]]), B: [] },
    postplant: { A: [{ x: 23.6, z: 31.6, y: 0, look: { x: 24.6, z: 18 } }, { x: 7, z: 25, look: { x: 24, z: 22.4 } }, { x: 35, z: 28.6, look: { x: 35.4, z: 10 } }, { x: 32.8, z: 25.6, look: { x: 35, z: 10 } }], B: [] },
    roam: P([[22, 36], [8.7, 38], [38, 37], [24, 50], [38.2, 23, 2.6]]), push: P([[22, 42], [38, 41]]),
  };
}
