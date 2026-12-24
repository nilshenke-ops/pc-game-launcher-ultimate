// „Sturmlauf": fifteen small arenas side by side on one map, so nothing has to load between two rounds. Twelve open ones (the same
// for both sides, turned by half a circle), a fortress for each side and one for the last round. A match draws seven of the open ones.
import { Kit } from "../build";
import type { Hole } from "../build";
import type { LooseKind } from "../parts";
import type { Mat } from "../world";
import type { Cell, MapDef, Plot, Pt } from "../map";

export const PW = 22, PD = 28, COLS = 5, GAP = 2;
const CELLS: Record<string, Cell> = { "%": { top: 9, mat: "concrete", ch: "%" }, ".": { top: 0, mat: "concrete", ch: "." }, ",": { top: 0, mat: "wood", ch: "," }, x: { top: 0, mat: "concrete", ch: "x" } };
type Four = [x0: number, z0: number, x1: number, z1: number];

/** One arena in its own coordinates. Everything is put down twice, the second time turned by half a circle, unless `one` is set. */
class Field {
  one = false;
  constructor(private k: Kit, readonly ox: number, readonly oz: number) {}
  private both(f: (r: Four, turned: boolean) => void, r: Four) { const { ox, oz } = this; f([r[0] + ox, r[1] + oz, r[2] + ox, r[3] + oz], false); const t: Four = [PW - r[2] + ox, PD - r[3] + oz, PW - r[0] + ox, PD - r[1] + oz]; if (!this.one && Math.hypot(t[0] - r[0] - ox, t[1] - r[1] - oz) > 0.01) f(t, true); }
  box(look: string, mat: Mat, h: number, ...at: Four[]) { return this.at(look, mat, 0, h, ...at); }
  at(look: string, mat: Mat, y0: number, y1: number, ...at: Four[]) { for (const r of at) this.both(([a, b, c, e]) => this.k.box(a, b, c, e, y0, y1, mat, look), r); return this; }
  wall(look: string, mat: Mat, r: Four, h: number, holes: Hole[] = [], y = 0) { const X = r[1] === r[3], o = X ? this.ox : this.oz, L = X ? PW : PD; this.both(([a, b, c, e], t) => this.k.wall(a, b, c, e, y, h, mat, look, holes.map(([p, q, l, u]): Hole => t ? [L - q + o, L - p + o, l, u] : [p + o, q + o, l, u])), r); return this; }
  ramp(look: string, mat: Mat, r: Four, ax: "x" | "z", a: number, b: number) { this.both(([p, q, c, e], t) => this.k.ramp(p, q, c, e, ax, t ? b : a, t ? a : b, mat, look, 0), r); return this; }
  rail(r: Four, y: number) { this.both(([a, b, c, e]) => this.k.rail(a, b, c, e, y), r); return this; }
  crate(...at: Four[]) { for (const r of at) this.both(([a, b, c, e]) => this.k.crate(a, b, c, e, 1.1), r); return this; }
  cask(...at: [number, number][]) { for (const [x, z] of at) this.both(([a, b]) => this.k.cask(a, b), [x, z, x + 1, z + 1]); return this; }
  put(kind: LooseKind, ...at: [number, number][]) { for (const [x, z] of at) this.both(([a, b]) => this.k.put(kind, [a, b]), [x, z, x, z]); return this; }
  door(x: number, z: number, side: 1 | -1, look = "planks") { this.both(([a, b], t) => this.k.hang("door", a, b, 1, t ? (side === 1 ? -1 : 1) : side, "wood", look), [x, z, x, z]); return this; }
}
interface Plan { name: string; en: string; /** which kit draws it */ look: Plot["look"]; ring: [look: string, mat: Mat]; ground?: string; y?: number; /** half width and depth of the tower */ size?: [number, number]; build(f: Field): void; /** Where bots stand on the tower, if the corners are full. */ spots?: [number, number][]; screen?: [look: string, mat: Mat] }
const deck = (f: Field, look: string, mat: Mat, h: number, a: number, b: number, stair: string, sm: Mat = mat) => f.box(look, mat, h, [11 - a, 14 - b, 11 + a, 14 + b]).ramp(stair, sm, [9.8, 14 - b - h * 2, 12.2, 14 - b], "z", 0, h);

export const PLANS: Plan[] = [
  { name: "Marktplatz", en: "Market square", look: "resort", ring: ["house1", "brick"], y: 1.2, build(f) { deck(f, "planks", "wood", 1.2, 2.6, 2.6, "woodstairs"); f.at("crate", "wood", 1.2, 2.2, [8.6, 12, 9.6, 13]).crate([3.6, 9, 5.4, 10.4], [16.4, 8.6, 18, 10.2]).box("stucco", "plaster", 2.8, [3, 12.6, 3.6, 16]).cask([6.2, 7.2]).put("bucket", [2, 8], [19, 6.5]).put("carton", [14.4, 6.2]); } },
  { name: "Kuhstall", en: "Barn", look: "resort", ring: ["house2", "brick"], ground: ",", size: [3, 3], build(f) { f.wall("boards", "wood", [6.5, 10, 15.5, 10], 3, [[9.8, 12.2, 0, 2.3], [7.4, 8.6, 1.2, 2.1]]).wall("boards", "wood", [6.5, 10, 6.5, 18], 3, [[12.8, 15.2, 0, 2.3]]).at("planks", "wood", 3, 3.25, [6.3, 9.8, 15.7, 14]).box("trough", "wood", 0.9, [8, 12.4, 9, 14.6]).crate([2.2, 7.6, 4, 9], [17.4, 9.4, 19, 11.4]).cask([4.6, 12]).put("bucket", [3, 6], [14, 11.2]).door(11, 10, 1).door(6.5, 14, -1); } },
  { name: "Seebrücke", en: "Pier", look: "resort", ring: ["cabin", "wood"], y: 1.6, size: [2.2, 3.4], spots: [[11, 14], [9.6, 11.5], [12.4, 16.5]], screen: ["cabin", "wood"], build(f) { deck(f, "planks", "wood", 1.6, 2.2, 3.4, "woodstairs"); f.rail([8.9, 10.7, 8.9, 13], 1.6).at("crate", "wood", 1.6, 2.6, [12, 11.2, 13, 12.2]).box("basket", "wood", 1.75, [3, 9, 4.4, 10.2], [4.4, 13.4, 5.8, 14.6], [17, 7.4, 18.4, 8.6]).box("hedge", "wood", 1.5, [16.4, 11, 19.4, 12]).put("cone", [2, 12], [15, 7]); } },
  { name: "Containerhafen", en: "Container port", look: "depot", ring: ["container", "metal"], y: 2.5, size: [1.2, 3], spots: [[10.5, 14.5], [10.6, 16.1], [11.4, 11.9]], screen: ["container", "metal"], build(f) { f.box("container", "metal", 2.5, [9.8, 11, 12.2, 17]).ramp("steelstairs", "metal", [12.2, 11.2, 17, 12.8], "x", 2.5, 0).box("container", "metal", 2.6, [3, 8, 5.4, 14]).crate([14, 8, 15.6, 9.4]).cask([7.4, 9], [18.6, 9.6]).at("crate", "wood", 2.5, 3.3, [9.9, 12.6, 10.9, 13.6]).put("cone", [7, 6], [16, 6.4]).put("can", [2, 10]); } },
  { name: "Schmiede", en: "Forge", look: "yard", ring: ["brickwall", "brick"], size: [2.8, 2.8], build(f) { f.box("column", "metal", 3.6, [7.6, 10.6, 8.2, 11.2], [13.8, 10.6, 14.4, 11.2]).at("plates", "metal", 0, 0.9, [9.6, 9.4, 12.4, 10.6]).box("engine", "metal", 1.7, [3, 10, 5.4, 13.2]).box("partition", "metal", 2.4, [16.4, 9.6, 16.7, 13]).crate([17.6, 7, 19, 8.6]).cask([6.4, 7.4], [14.8, 7.6]).put("bucket", [8, 7.4], [2, 7]).put("can", [18, 12]); } },
  { name: "Rohrwerk", en: "Pipeworks", look: "yard", ring: ["section", "metal"], y: 1.2, size: [3, 2], screen: ["partition", "metal"], build(f) { deck(f, "deck", "metal", 1.2, 3, 2, "steelstairs"); f.at("plates", "metal", 1.2, 2.1, [8.2, 12.2, 9.4, 13.2]).box("pipestack", "metal", 1.3, [2.6, 9, 6.4, 10.6], [15.6, 7.6, 19.4, 9]).box("container", "metal", 2.6, [3.4, 13, 5.8, 15]).cask([17, 11.6]).put("cone", [8, 7], [14, 6.6]).put("can", [2, 7]); } },
  { name: "Eislager", en: "Ice store", look: "frost", ring: ["coldwall", "metal"], size: [2.6, 2.6], screen: ["coldwall", "metal"], build(f) { f.box("iceblocks", "concrete", 1.15, [7.4, 9.6, 9.2, 11], [12.8, 9.6, 14.6, 11]).box("coldbox", "metal", 2.4, [3, 8.4, 5, 11.4], [16.2, 12, 18.4, 13.6]).box("fishbox", "wood", 1.1, [5.8, 13, 7, 14.6], [17.4, 7.4, 19.2, 8.8]).cask([10.5, 7.2]).put("bucket", [2, 7], [14.6, 7.6]).put("carton", [19, 11]); } },
  { name: "Hüttendorf", en: "Hut village", look: "frost", ring: ["home1", "wood"], ground: ",", y: 1.2, screen: ["timber", "wood"], spots: [[11, 14], [9.2, 12.3], [12.8, 15.7]], build(f) { deck(f, "snowbank", "plaster", 1.2, 2.6, 2.4, "boardramp", "wood"); f.at("fishbox", "wood", 1.2, 2.2, [12, 11.8, 13.4, 12.8]).box("kiosk", "wood", 2.6, [3, 8.6, 5.4, 11]).box("stall", "wood", 1.15, [15.6, 8, 19, 9.2]).box("snowbank", "plaster", 1.15, [3.4, 13.2, 6.4, 14.4]).cask([17.4, 11.6]).put("can", [7.4, 7.4], [18, 6.6]).put("bucket", [2, 12.6]); } },
  { name: "Kohlebunker", en: "Coal bunker", look: "coke", ring: ["brickwall", "brick"], size: [3, 3], screen: ["tiled", "brick"], build(f) { f.wall("tiled", "brick", [6.4, 9.6, 15.6, 9.6], 1.15, [[9.6, 12.4, 0, 1.15]]).box("column", "metal", 4, [6.2, 11.6, 6.8, 12.2]).box("wagon", "metal", 2.2, [2.8, 9, 5, 13]).box("lockers", "metal", 1.9, [17.6, 10.4, 18.2, 13]).at("bench", "wood", 0, 0.9, [15.2, 7, 17.2, 8]).cask([7, 6.8]).put("cone", [13.6, 7], [2, 7]).put("can", [19, 9]); } },
  { name: "Dünenwacht", en: "Dune post", look: "island", ring: ["bankblock", "concrete"], ground: ",", y: 1.4, screen: ["sandbags", "concrete"], build(f) { deck(f, "slab", "concrete", 1.4, 2.6, 2.6, "slabramp"); f.at("sandbags", "concrete", 1.4, 2.4, [8.5, 11.5, 10, 12.1], [12.2, 11.5, 13.5, 12.1]).box("sandbags", "concrete", 1.15, [3, 8.6, 6, 9.5], [16.6, 10.6, 19.4, 11.5]).box("bunker", "concrete", 2.6, [3, 12.4, 5, 14.8]).box("ammo", "wood", 0.9, [15.4, 7, 17, 8]).cask([18.6, 7.6]).put("bucket", [7.4, 7], [2, 11]).put("can", [14, 7.4]); } },
  { name: "Speicherhof", en: "Store yard", look: "quarter", ring: ["store1", "brick"], y: 1.1, size: [3, 2.4], build(f) { deck(f, "platform", "wood", 1.1, 3, 2.4, "woodstairs", "wood"); f.at("sacks", "concrete", 1.1, 2, [8.2, 11.8, 9.6, 12.8]).box("bales", "wood", 1.3, [3, 8.6, 5, 10.6], [16.4, 11.4, 18.6, 13]).box("sacks", "concrete", 1.05, [15, 7.4, 17, 8.8]).box("wagon", "wood", 2, [2.8, 12.4, 5, 15.6]).cask([18.4, 8.6]).put("carton", [6.6, 7.2], [13.4, 6.8]).put("bucket", [19, 6]); } },
  { name: "Autodeck", en: "Car deck", look: "ferry", ring: ["casing", "metal"], size: [2.6, 3], screen: ["container", "metal"], build(f) { f.box("carbody", "metal", 0.75, [7, 9.4, 8.9, 13.6]).at("carcab", "metal", 0.75, 1.4, [7.1, 10.6, 8.8, 12.9]).box("van", "metal", 2.1, [3, 8.4, 5, 13]).box("locker", "metal", 1.1, [15.4, 8, 17.4, 9]).box("casing", "metal", 3, [16.6, 11.6, 17.4, 14]).cask([18.4, 7], [9.8, 8]).put("cone", [12, 6.2], [2, 7]).put("can", [19, 12]); } },
];
/** Fortress of the north side: wall with gate, breach and rampart; the tower stands inside. */
const fort = (wall: [string, Mat], stair: string, floor: string, fm: Mat, cover: (f: Field) => void) => (f: Field) => {
  f.one = true; f.wall(wall[0], wall[1], [0, 14, 22, 14], 2.9, [[1.4, 3.4, 0, 2.9], [9.6, 12.4, 0, 2.9], [18.6, 20.6, 0, 2.9]], 0).box(floor, fm, 1.5, [4.4, 11.6, 8.6, 13.8], [13.4, 11.6, 17.6, 13.8]).ramp(stair, fm, [4.6, 8.6, 6.4, 11.6], "z", 0, 1.5).ramp(stair, fm, [15.6, 8.6, 17.4, 11.6], "z", 0, 1.5);
  f.box(floor, fm, 1, [8.6, 5.4, 13.4, 9]).ramp(stair, fm, [9.8, 9, 12.2, 11], "z", 1, 0).ramp(stair, fm, [6.6, 6, 8.6, 8], "x", 0, 1).ramp(stair, fm, [13.4, 6, 15.4, 8], "x", 1, 0); cover(f); f.one = false;
};
const forts: Plan[] = [
  { name: "Deichfeste", en: "Dyke keep", look: "island", ring: ["bankblock", "concrete"], ground: ",", y: 1, build: fort(["bunker", "concrete"], "slabramp", "slab", "concrete", (f) => f.at("sandbags", "concrete", 1, 1.95, [8.7, 8.2, 9.7, 8.9], [12.3, 8.2, 13.3, 8.9]).box("sandbags", "concrete", 1.15, [1.4, 9.6, 3.6, 10.5], [18.4, 9.6, 20.6, 10.5], [8, 17.6, 11, 18.5]).box("ammo", "wood", 0.95, [2.4, 17.6, 4.4, 18.8], [17, 17, 19, 18.2]).box("bankblock", "concrete", 2.4, [5, 19.6, 7.4, 21.6], [14.4, 20, 16.8, 22]).cask([12.6, 19.4], [1.4, 21]).put("bucket", [4, 6], [18, 20]).put("can", [12, 16])) },
  { name: "Brandungswerk", en: "Breaker works", look: "yard", ring: ["brickwall", "brick"], y: 1, build: fort(["brickwall", "brick"], "steelstairs", "deck", "metal", (f) => f.at("plates", "metal", 1, 1.9, [8.8, 8, 9.8, 8.9], [12.2, 8, 13.2, 8.9]).box("plates", "metal", 1.1, [1.4, 9.6, 3.6, 10.6], [18.4, 9.6, 20.6, 10.6], [8, 17.6, 11, 18.6]).box("pipestack", "metal", 1.2, [1.6, 17.4, 4.6, 18.8], [16.8, 17, 19.8, 18.4]).box("container", "metal", 2.6, [5, 19.4, 7.4, 21.6], [14.4, 19.8, 16.8, 22]).cask([12.6, 19.4], [1.4, 21]).put("cone", [4, 6], [18, 20]).put("can", [12, 16])) },
];
const last: Plan = { name: "Leuchtturmplatz", en: "Lighthouse square", look: "resort", ring: ["house3", "brick"], y: 2.4, size: [2.4, 2.4], screen: ["stucco", "plaster"], build(f) { f.box("stucco", "plaster", 2.4, [8.6, 11.6, 13.4, 16.4]).ramp("stonestairs", "concrete", [3.4, 12, 8.6, 14], "x", 0, 2.4).at("crate", "wood", 2.4, 3.4, [9, 12, 10, 13]).rail([10, 11.7, 13.3, 11.7], 2.4).box("hedge", "wood", 1.5, [3, 8, 7, 9], [15, 9.4, 19, 10.4]).crate([10, 8, 11.8, 9.4]).cask([17.4, 7]).put("bucket", [2, 7], [14, 7]).put("cone", [19, 12.6]); } };
const ALL = [...PLANS, ...forts, last];

export function buildSturm(): MapDef {
  const rows = ALL.length / COLS, w = COLS * PW + (COLS + 1) * GAP, d = rows * PD + (rows + 1) * GAP, grid = Array.from({ length: d }, () => Array<string>(w).fill("%")), k = new Kit(), plots: Plot[] = [], zones: MapDef["zones"] = [];
  ALL.forEach((q, i) => {
    const ox = GAP + (i % COLS) * (PW + GAP), oz = GAP + Math.floor(i / COLS) * (PD + GAP), keep = i >= 12 && i < 14, turn = i === 13, f = new Field(k, ox, oz), y = q.y ?? 0, [a, b] = q.size ?? [2.6, 2.6];
    for (let z = 0; z < PD; z++) for (let x = 0; x < PW; x++) grid[oz + z][ox + x] = q.ground ?? ".";
    // wall all around, taller than anybody can look over, and a screen in front of each start
    k.box(ox - 1, oz - 1, ox + PW + 1, oz, -0.3, 5.4, q.ring[1], q.ring[0]).box(ox - 1, oz + PD, ox + PW + 1, oz + PD + 1, -0.3, 5.4, q.ring[1], q.ring[0]).box(ox - 1, oz, ox, oz + PD, -0.3, 5.4, q.ring[1], q.ring[0]).box(ox + PW, oz, ox + PW + 1, oz + PD, -0.3, 5.4, q.ring[1], q.ring[0]);
    const flip = (p: Pt): Pt => ({ ...p, x: PW - p.x, z: PD - p.z }), abs = (p: Pt): Pt => ({ ...p, x: p.x + ox, z: p.z + oz }), P = (l: number[][]): Pt[] => l.map(([x, z, h]) => (h === undefined ? { x, z } : { x, z, y: h }));
    if (!keep) { const [L, M] = q.screen ?? q.ring; f.box(L, M, 2.9, [6, 4.2, 16, 4.8]); q.build(f); } else { // the second fortress is the first one turned round
      const at = k.s.length, lo = k.loose.length, op = k.open.length; q.build(f); f.one = true; f.box(q.ring[0], q.ring[1], 2.9, [5, 23.2, 17, 23.8]); f.one = false;
      if (turn) { const X = 2 * ox + PW, Z = 2 * oz + PD; for (const s of k.s.slice(at)) { [s.x0, s.x1] = [X - s.x1, X - s.x0]; [s.z0, s.z1] = [Z - s.z1, Z - s.z0]; if (s.rise) [s.rise.a, s.rise.b] = [s.rise.b, s.rise.a]; } for (const l of k.loose.slice(lo)) { l.x = X - l.x; l.z = Z - l.z; } for (const o of k.open.slice(op)) { const S = o.x ? X : Z, T = o.x ? Z : X; [o.from, o.to] = [S - o.to, S - o.from]; o.at = T - o.at; } }
    }
    const start = P([[11, 2], [8.6, 2.2], [13.4, 2.2], [7.2, 1.6], [14.8, 1.6]]), c: Pt = keep ? { x: 11, z: 7.2, y } : { x: 11, z: 14, y }, both = (l: Pt[]): [Pt[], Pt[]] => [l.map(abs), l.map(flip).map(abs)];
    let rect = keep ? { x0: 8.6, z0: 5.4, x1: 13.4, z1: 9 } : { x0: 11 - a, z0: 14 - b, x1: 11 + a, z1: 14 + b }, spawns = both(start), lanes: [Pt[][], Pt[][]], posts: Plot["posts"], c2 = c, spots = P(keep ? [[11, 6.4, y], [9.6, 7, y], [12.4, 7, y]] : q.spots ? q.spots.map(([x, z]) => [x, z, y]) : [[11, 14, y], [11 - a + 0.8, 14 + b - 0.9, y], [11 + a - 0.8, 14 - b + 0.9, y]]);
    const W = (l: number[][]) => l.map(([x, z, lx, lz, h]) => ({ x, z, y: h, look: { x: lx, z: lz } }));
    if (!keep) {
      const ways = [P([[4.4, 5.4], [1.6, 8], [1.6, 13]]), P([[17.4, 5.6], [13, 7.6]]), P([[17.4, 5.6], [20.4, 9], [20.4, 14]])]; lanes = [ways.map((l) => l.map(abs)), ways.map((l) => l.map(flip).map(abs))];
      posts = W([[7.6, 5.8, 11, 20], [14.4, 5.8, 11, 20], [1.6, 9.6, 2, 20], [20.4, 10, 20, 20]]); posts = [...posts, ...posts.map((p) => ({ ...flip(p), look: flip(p.look) }))]; // the same for both
    } else {
      const own = [P([[11, 3.6]]), P([[4, 5]]), P([[18, 5]])], foe = [P([[4, 22.6], [2.4, 16], [2.4, 12.4]]), P([[18.2, 22.6], [11, 16.6], [11, 12.4]]), P([[18.2, 22.6], [19.6, 16], [19.6, 12.4]])];
      posts = W([[6.8, 12.8, 9, 22, 1.5], [15.2, 12.8, 13, 22, 1.5], [2.4, 8.4, 2.4, 16], [19.6, 8.4, 19.6, 16]]); lanes = [own.map((l) => l.map(abs)), foe.map((l) => l.map(abs))];
      if (turn) { const g = (l: Pt[]) => l.map(flip); lanes = [foe.map((l) => g(l).map(abs)), own.map((l) => g(l).map(abs))]; posts = posts.map((p) => ({ ...flip(p), look: flip(p.look) })); spots = g(spots); c2 = flip(c); rect = { x0: PW - rect.x1, z0: PD - rect.z1, x1: PW - rect.x0, z1: PD - rect.z0 }; }
      spawns = both(start);
    }
    const mv = (r: Four) => ({ x0: r[0] + ox, z0: r[1] + oz, x1: r[2] + ox, z1: r[3] + oz }), T = mv([rect.x0, rect.z0, rect.x1, rect.z1]);
    zones.push({ name: "Turm", en: "Tower", rect: T }, { name: "Nordhof", en: "North yard", rect: mv([0, 0, PW, 6.5]) }, { name: "Südhof", en: "South yard", rect: mv([0, PD - 6.5, PW, PD]) }, { name: "Westseite", en: "West side", rect: mv([0, 6.5, PW / 2, PD - 6.5]) }, { name: "Ostseite", en: "East side", rect: mv([PW / 2, 6.5, PW, PD - 6.5]) });
    plots.push({ name: q.name, en: q.en, look: q.look, rect: mv([0, 0, PW, PD]), keep: keep ? (turn ? 1 : 0) : undefined, tower: { rect: T, center: abs(c2), y }, spawns, lanes, spots: spots.map(abs), posts: posts.map((p) => ({ ...abs(p), look: abs(p.look) })) });
  });
  const roam = plots.flatMap((p) => p.spots);
  return {
    id: "sturm", name: "Sturmlauf", style: "solids", w, d, cells: grid.flatMap((r) => r.map((ch) => CELLS[ch])), solids: k.s, openings: k.open, parts: k.parts, loose: k.loose, plots, zones, aim: plots[0].tower.center, spawns: plots[0].spawns, sites: [],
    flood: [], floodTop: -9, nadeSpots: [], holds: [], ladders: [], lanes: { A: [], B: [] }, siteSpots: { A: [], B: [] }, postplant: { A: [], B: [] }, roam, push: [],
  };
}
