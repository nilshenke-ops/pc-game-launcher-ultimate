// „Fähre": a car ferry at the quay, made for the rescue mode. Two decks lie over each other: the car deck (A) and the salon (B) above it.
// The Deichwacht comes from the quay in the south. West: pontoon along the hull → pilot door. Middle: bow ramp → car deck, stairs up to the restaurant. East: gangway → upper deck.
import { Kit, cover } from "../build";
import type { Cell, MapDef, Pt } from "../map";

const GROUND: Record<string, Cell> = { "#": { top: 0, mat: "concrete", ch: "x" }, ".": { top: 0, mat: "concrete", ch: "." }, "=": { top: 0, mat: "metal", ch: "=" }, A: { top: 0, mat: "metal", ch: "A" }, "~": { top: -12, mat: "water", ch: "b" } };

export function buildFaehre(): MapDef {
  const w = 54, d = 92, U = 3.4, L = U - 0.25, V = U + 3, grid: string[][] = Array.from({ length: d }, () => Array.from({ length: w }, () => "~"));
  const R = (x0: number, z0: number, x1: number, z1: number, ch: string) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z][x] = ch; };
  const k = new Kit(), deck = (x0: number, z0: number, x1: number, z1: number) => k.box(x0, z0, x1, z1, L, U, "metal", "shipdeck"), P = (l: number[][]) => l.map(([x, z, y = 0]) => ({ x, z, y })), low = <T extends Pt>(l: T[]) => l.map((v) => ({ ...v, y: v.y ?? 0 }));
  /** Car along z: body and cabin are two solids, so the bonnet can be shot over. */
  const car = (x: number, z: number) => k.box(x, z, x + 1.8, z + 4.2, 0, 0.9, "metal", "carbody").box(x + 0.12, z + 1.1, x + 1.68, z + 3.5, 0.9, 1.45, "metal", "carcab");
  const van = (x: number, z: number) => k.box(x, z, x + 2, z + 4.8, 0, 2.15, "metal", "van"), truck = (x: number, z: number) => k.box(x, z, x + 2.4, z + 5.8, 0, 2.95, "metal", "trailer").box(x + 0.1, z + 6, x + 2.3, z + 7.8, 0, 2.5, "metal", "truckcab");

  // ---------- ground ----------
  R(8, 4, 46, 56, "="); R(10, 17, 23, 30, "A"); R(19, 56, 35, 62, "="); R(2, 24, 8, 62, "."); R(2, 62, 50, 84, "."); R(2, 84, 50, 90, "#"); R(2, 74, 10, 84, "#");
  // ---------- hull and car deck ----------
  k.wall(8, 14, 8, 56, 0, L, "metal", "shiphull", [[28, 30.4, 0, 2.5], [18, 20, 1.1, 2.2], [40, 42, 1.1, 2.2]]).wall(46, 14, 46, 56, 0, L, "metal", "shiphull", [[18, 20, 1.1, 2.2], [34, 36, 1.1, 2.2], [48, 50, 1.1, 2.2]]);
  k.wall(8, 14, 46, 14, 0, L, "metal", "shiphull", [[13, 15.4, 0, 2.5], [32, 34.4, 0, 2.5]]).wall(8, 56, 46, 56, 0, L, "metal", "shiphull", [[20.5, 33.5, 0, 2.95]]);
  k.wall(8, 4, 46, 4, 0, 1.15, "metal", "bulwark").wall(8, 4, 8, 14, 0, 1.15, "metal", "bulwark").wall(46, 4, 46, 14, 0, 1.15, "metal", "bulwark");
  k.box(24, 24, 30, 43, 0, L, "metal", "casing").box(24, 14.15, 24.3, 20, 0, L, "metal", "casing"); // engine casing in the middle of the deck
  car(11, 18.4); car(20.2, 16.4); van(16, 24); car(11, 32.4); car(20.4, 31); truck(14.6, 36.2); car(9.4, 44.6); truck(20.8, 45); car(38, 17); car(43, 23.4); truck(38.4, 27); car(43.2, 36.6); van(37.8, 43); car(43, 47.4); van(28.6, 46.4); van(31, 49.4);
  k.crate(26, 16.4, 28, 18.4).cask(33, 26).crate(8.6, 23, 10, 24.6).cask(31, 22.4).cask(9, 40);
  k.ramp(31, 34, 34, 42, "z", U, 0, "metal", "gridstairs", 0).slopeRail("z", 31, 34, 42, U, 0).slopeRail("z", 34, 34, 42, U, 0); // up to the restaurant
  // stern: mooring deck with winches and the stairs of the guards
  k.ramp(37, 6, 40, 14, "z", 0, U, "metal", "gridstairs", 0).slopeRail("z", 37, 6, 14, 0, U).slopeRail("z", 40, 6, 14, 0, U); k.box(17, 7, 20, 8.6, 0, 1.2, "metal", "winch").box(28, 7, 31, 8.6, 0, 1.2, "metal", "winch").crate(10, 10.4, 12, 12.4).cask(43.6, 6).cask(43.6, 7);
  // ---------- upper deck ----------
  deck(8, 14, 46, 34); deck(8, 34, 31, 42); deck(34, 34, 46, 42); deck(8, 42, 46, 56);
  k.rail(8, 14, 37, 14, U).rail(40, 14, 46, 14, U).rail(8, 14, 8, 56, U).rail(46, 14, 46, 56, U).rail(8, 56, 40, 56, U).rail(43.4, 56, 46, 56, U).rail(31, 34, 31, 42, U).rail(34, 34, 34, 42, U).rail(31, 42, 34, 42, U);
  const S = "shipwall";
  k.wall(12, 18, 42, 18, U, V, "metal", S, [[29, 31.2, U, U + 2.4], [16, 18, U + 1.1, U + 2.2], [36, 38, U + 1.1, U + 2.2]]).wall(12, 18, 12, 50, U, V, "metal", S, [[36, 38.2, U, U + 2.4], [23, 25, U + 1.1, U + 2.2], [44, 46, U + 1.1, U + 2.2]]);
  k.wall(42, 18, 42, 50, U, V, "metal", S, [[24.4, 26.6, U, U + 2.4], [43.6, 45.8, U, U + 2.4], [36, 38, U + 1.1, U + 2.2]]).wall(12, 50, 42, 50, U, V, "metal", S, [[18, 20.2, U, U + 2.4], [36, 38.4, U, U + 2.4], [26, 28, U + 1.1, U + 2.2]]);
  k.wall(12, 32, 42, 32, U, V, "metal", S, [[15, 17.2, U, U + 2.4], [28, 30.2, U, U + 2.4], [38, 40.2, U, U + 2.4]]).wall(25, 18, 25, 32, U, V, "metal", S, [[23, 25.2, U, U + 2.4]]).wall(18.6, 18, 18.6, 27, U, V, "metal", S);
  k.box(11.85, 17.85, 42.15, 50.15, V, V + 0.3, "metal", "shiproof").box(20, 22, 28, 30, V + 0.3, V + 6, "metal", "funnel2").box(13, 40, 41, 49, V + 0.3, V + 3, "metal", "wheelhouse"); // the funnel shows from everywhere where the ship lies
  // salon (B)
  k.box(33, 21, 37, 22, U, U + 1.15, "wood", "bar").box(28, 26.4, 29.8, 28.2, U, U + 1, "wood", "table").box(39.4, 20.6, 41.4, 22, U, U + 1, "wood", "sofa").box(32.4, 27, 35.4, 28, U, U + 1, "wood", "sofa").box(39.6, 28.4, 41.2, 30, U, U + 1, "wood", "table").box(25.4, 19, 26.4, 21.4, U, U + 2.1, "wood", "wardrobe");
  // cabins
  k.box(13, 19, 15.2, 20.6, U, U + 0.8, "wood", "bed").box(16.6, 24, 18.2, 26, U, U + 0.8, "wood", "bed").box(20, 19, 22.2, 20.6, U, U + 0.8, "wood", "bed").box(23.6, 28.4, 24.6, 31, U, U + 2.1, "wood", "wardrobe").box(20, 27.6, 22, 28.8, U, U + 1, "wood", "sofa");
  // restaurant around the stairs
  k.box(14, 40, 20, 41, U, U + 1.15, "wood", "bar").box(22, 34.6, 23.6, 36.2, U, U + 1, "wood", "table").box(25.6, 38.6, 27.2, 40.2, U, U + 1, "wood", "table").box(22.6, 44.6, 24.2, 46.2, U, U + 1, "wood", "table").box(37.4, 39.4, 39, 41, U, U + 1, "wood", "table").box(30, 45, 33.6, 46, U, U + 1.15, "wood", "bar").box(14, 46, 17, 47, U, U + 1, "wood", "sofa").box(37, 34, 38.4, 35.4, U, U + 1, "wood", "table");
  // walks outside
  k.box(8.2, 40, 10, 45, U, U + 1.5, "metal", "lifeboat").box(8.2, 24, 10, 29, U, U + 1.5, "metal", "lifeboat").box(44, 30, 45.8, 35, U, U + 1.5, "metal", "lifeboat").box(44, 17, 45.8, 21.6, U, U + 1.5, "metal", "lifeboat").crate(22, 52.6, 24, 54.6, 1, U).crate(33, 51, 35, 53, 1, U).crate(20, 15, 22, 16.6, 1, U).box(42.3, 47.4, 43.6, 49.6, U, U + 2, "metal", "locker");
  // ---------- quay ----------
  k.box(40, 56, 43.4, 62, L, U, "metal", "walkway").rail(40, 56, 40, 62, U).rail(43.4, 56, 43.4, 62, U).ramp(40, 62, 43.4, 70, "z", U, 0, "metal", "gridstairs", 0).slopeRail("z", 40, 62, 70, U, 0).slopeRail("z", 43.4, 62, 70, U, 0); // gangway
  k.rail(19, 56, 19, 62, 0).rail(35, 56, 35, 62, 0).rail(2, 24, 2, 74, 0).rail(2, 24, 8, 24, 0).rail(8, 56, 8, 62, 0).rail(8, 62, 19, 62, 0).rail(35, 62, 40, 62, 0).rail(43.4, 62, 50, 62, 0).rail(50, 62, 50, 84, 0);
  const cont = (x0: number, z0: number, x1: number, z1: number, h = 2.5) => k.box(x0, z0, x1, z1, 0, h, "metal", "container");
  cont(4.6, 54, 7.4, 60); cont(2.2, 42, 4.8, 48); cont(5, 33, 7.6, 37.4); cont(18, 64.4, 24, 67); cont(29.4, 67.6, 35.4, 70.2); cont(36, 64, 38.6, 67.4, 5); cont(10, 65, 12.6, 71); k.crate(3, 38, 5, 40).crate(14, 63, 16, 65).cask(30.6, 64).cask(31.6, 64).crate(44.6, 66, 46.6, 68).cask(46, 74); car(46.4, 76); car(12.4, 77); van(16, 78);
  const air = (x0: number, z0: number, x1: number, z1: number, y0 = -12, y1 = 24) => k.bar(x0, z0, x1, z1, y0, y1, "body"); // nobody falls into the water
  air(0, 0, 2, 92); air(2, 0, 8, 24); air(8, 0, 46, 4); air(46, 0, 54, 62); air(50, 62, 54, 92); air(8, 56, 19, 62); air(35, 56, 40, 62); air(43.4, 56, 46, 62); air(40, 56, 43.4, 62, -12, L - 0.1); air(2, 90, 50, 92);
  cover(grid, "#", (a, b, c, e, n) => k.box(a, b, c, e, -0.3, [5, 6, 5.4][n % 3], n % 2 ? "brick" : "concrete", `block${n % 2}`));
  const cells = grid.flatMap((row) => row.map((ch) => GROUND[ch]));
  k.hang("door", 8, 29, 1, -1, "metal", "steel").hang("door", 14, 14, 1, 1, "metal", "steel").hang("door", 33, 14, 1, -1, "metal", "steel").hang("door", 25, 24, U + 1, -1, "wood", "planks").hang("door", 42, 25.5, U + 1, 1, "metal", "steel").hang("door", 19, 50, U + 1, 1, "metal", "steel").glaze();
  k.put("bucket", [22, 12], [30.6, 20.6], [36, 58 + 14]).put("can", [18, 34.6], [35.4, 40.4], [28, 74]).put("carton", [36, 15.2], [12.4, 60 + 12], [40.8, 46.6, U], [14, 34, U]).put("cone", [18.6, 59], [35.2, 63], [27, 71.6]);

  return {
    id: "faehre", name: "Fähre", style: "solids", w, d, cells, solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, aim: { x: 27, z: 40 }, deck: U,
    spawns: [P([[27, 79.5], [23.4, 80.5], [30.6, 80.5], [21, 77.6], [34, 78]]), P([[23.6, 7], [25.4, 10], [21.6, 10.6], [33.6, 7.4], [14.4, 7]])],
    sites: [{ id: "A", rect: { x0: 10, z0: 17, x1: 23, z1: 30 }, center: { x: 14.6, z: 23.4, y: 0 }, y: 0 }, { id: "B", rect: { x0: 26, z0: 19, x1: 41, z1: 31 }, center: { x: 36, z: 24.6, y: U }, y: U }],
    captives: { A: P([[9.4, 17], [22.8, 21.8], [19.4, 28.6], [13.6, 30.4]]), B: P([[40.6, 19.4, U], [27, 30.4, U], [36.6, 30.6, U], [28, 19.8, U]]) },
    safe: [{ x0: 18.4, z0: 72, x1: 36, z1: 83 }],
    cut: low<Pt & { look: Pt }>([{ x: 26, z: 45.4, look: { x: 27, z: 62 } }, { x: 41.6, z: 53.4, y: U, look: { x: 41.6, z: 68 } }, { x: 6, z: 50, look: { x: 4, z: 64 } }, { x: 27.6, z: 54.8, y: U, look: { x: 27, z: 72 } }, { x: 18.6, z: 53.6, look: { x: 27, z: 70 } }]),
    zones: [
      { name: "Salon (B)", en: "Salon (B)", rect: { x0: 25, z0: 18, x1: 42, z1: 32 }, y0: 2, inside: true }, { name: "Kabinen", en: "Cabins", rect: { x0: 12, z0: 18, x1: 25, z1: 32 }, y0: 2, inside: true }, { name: "Restaurant", en: "Restaurant", rect: { x0: 12, z0: 32, x1: 42, z1: 50 }, y0: 2, inside: true }, { name: "Westgang", en: "West walk", rect: { x0: 8, z0: 14, x1: 12, z1: 50 }, y0: 2 }, { name: "Ostgang", en: "East walk", rect: { x0: 42, z0: 14, x1: 46, z1: 50 }, y0: 2 }, { name: "Achterdeck", en: "Aft deck", rect: { x0: 12, z0: 14, x1: 42, z1: 18 }, y0: 2 }, { name: "Vordeck", en: "Foredeck", rect: { x0: 8, z0: 50, x1: 46, z1: 56 }, y0: 2 }, { name: "Gangway", en: "Gangway", rect: { x0: 39, z0: 56, x1: 45, z1: 70 } },
      { name: "Autodeck West (A)", en: "Car deck west (A)", rect: { x0: 8, z0: 14, x1: 24, z1: 44 }, y1: 2.2, inside: true }, { name: "Autodeck Ost", en: "Car deck east", rect: { x0: 24, z0: 14, x1: 46, z1: 44 }, y1: 2.2, inside: true }, { name: "Bug", en: "Bow", rect: { x0: 8, z0: 44, x1: 46, z1: 56 }, y1: 2.2, inside: true }, { name: "Heck", en: "Stern", rect: { x0: 8, z0: 4, x1: 46, z1: 14 } }, { name: "Bugklappe", en: "Bow ramp", rect: { x0: 19, z0: 56, x1: 35, z1: 62 } }, { name: "Ponton", en: "Pontoon", rect: { x0: 2, z0: 24, x1: 8, z1: 62 } }, { name: "Kai", en: "Quay", rect: { x0: 2, z0: 62, x1: 50, z1: 90 } },
    ],
    flood: [], floodTop: -9,
    nadeSpots: low1([{ site: "A", from: { x: 6, z: 31 }, to: { x: 12, z: 28 }, kind: "blitz" }, { site: "A", from: { x: 18, z: 46 }, to: { x: 18, z: 32 }, kind: "nebel" }, { site: "B", from: { x: 44, z: 38, y: U }, to: { x: 41, z: 26, y: U }, kind: "blitz" }, { site: "B", from: { x: 28, z: 42, y: U }, to: { x: 29, z: 30, y: U }, kind: "nebel" }]),
    rally: { A: { x: 27, z: 59, y: 0 }, B: { x: 41.6, z: 58, y: U } },
    holds: low<MapDef["holds"][number]>([
      { site: "A", x: 14, z: 20, look: { x: 9, z: 29 } }, { site: "A", x: 19.4, z: 22.6, look: { x: 18.8, z: 42 } }, { site: "A", x: 22.8, z: 26, look: { x: 18.6, z: 44 } }, { site: "A", x: 9.4, z: 26.6, look: { x: 10, z: 42 } }, { site: "A", x: 26, z: 15.4, look: { x: 38, z: 22 } },
      { site: "B", x: 34.6, z: 19.8, y: U, look: { x: 39, z: 32, y: U } }, { site: "B", x: 27.4, z: 24, y: U, look: { x: 29, z: 33, y: U } }, { site: "B", x: 37.4, z: 28.6, y: U, look: { x: 42, z: 25.5, y: U } }, { site: "B", x: 35.8, z: 36.6, y: U, look: { x: 32.4, z: 42 } }, { site: "B", x: 43.2, z: 29, y: U, look: { x: 43, z: 49, y: U } },
      { site: "mid", x: 35.4, z: 45, look: { x: 27, z: 58 } }, { site: "mid", x: 18.6, z: 45.4, look: { x: 27, z: 60 } }, { site: "mid", x: 34.6, z: 47.6, y: U, look: { x: 37, z: 54, y: U } },
    ]),
    ladders: [],
    lanes: {
      A: [P([[4, 64], [3.6, 52], [6.4, 45], [6.4, 39.4], [4, 35], [6, 29.2]]), P([[27, 64], [26.4, 54.6], [18.4, 54], [18.4, 44.8], [19, 40], [19, 32]]), P([[27, 64], [26.4, 54.6], [12.6, 51], [12.4, 41], [10, 34], [9.6, 27]])],
      B: [P([[41.6, 73], [41.6, 66, U * 0.5], [41.6, 58, U], [44.6, 46, U], [43, 38, U], [43, 26, U]]), P([[27, 64], [27, 54], [26.4, 45], [32.4, 43.6], [32.4, 38, U * 0.5], [32.4, 33.2, U], [29, 31, U]]), P([[41.6, 73], [41.6, 66, U * 0.5], [41.6, 58, U], [37.2, 51.4, U], [36, 43, U], [39, 33.4, U], [39, 30.6, U]])],
    },
    siteSpots: { A: P([[14, 21], [18.6, 21], [14.6, 28], [21.4, 25.6]]), B: P([[36, 24.6, U], [30, 24, U], [38, 27, U], [31, 29.6, U]]) },
    postplant: { A: low([{ x: 14, z: 20, look: { x: 9, z: 29 } }, { x: 19.4, z: 22.6, look: { x: 18.8, z: 42 } }, { x: 9.4, z: 26.6, look: { x: 10, z: 42 } }, { x: 26, z: 15.4, look: { x: 38, z: 22 } }]), B: low([{ x: 34.6, z: 19.8, y: U, look: { x: 39, z: 32, y: U } }, { x: 27.4, z: 24, y: U, look: { x: 29, z: 33, y: U } }, { x: 37.4, z: 28.6, y: U, look: { x: 42, z: 25.5, y: U } }, { x: 35.8, z: 36.6, y: U, look: { x: 32.4, z: 42 } }]) },
    roam: P([[27, 58], [6, 50], [44.4, 44, U], [27, 20], [36, 38], [28, 48, U], [16, 34, U], [12.4, 42], [36, 24.6, U], [27, 72]]), push: P([[27, 52], [27, 58]]),
  };
}
const low1 = (l: MapDef["nadeSpots"]) => l.map((n) => ({ ...n, from: { ...n.from, y: n.from.y ?? 0 }, to: { ...n.to, y: n.to.y ?? 0 } }));
