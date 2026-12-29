// Every fixed place of the map: resource nodes, lighthouses, finds, ruins, nests. Same seed, same places – always.
import { clamp, rng } from "./noise";
import { CAVES, CENTER, HALF, MESAS, PATHS, caveDist, rawHeight, regionAt, type Pad } from "./terrain";

export interface Node { id: number; item: string; x: number; y: number; z: number; /** 0.5 poor, 1 normal, 2 rich */ purity: number; region: number; /** what lies here on the fixed map */ own?: [string, number] }
export interface Spot { id: number; x: number; y: number; z: number; region: number; rot: number }
export interface Tower { x: number; y: number; z: number; region: number }
export type Puzzle = "folge" | "hebel" | "laternen" | "waage";
export interface Ruin extends Spot { puzzle: Puzzle; seed: number }
export interface Sites { nodes: Node[]; towers: Tower[]; bottles: Spot[]; wrecks: Spot[]; views: Spot[]; ruins: Ruin[]; pages: Spot[]; nests: Spot[]; maws: Spot[]; crash: Spot; pads: Pad[]; spawn: { x: number; z: number } }

const NODE_PLAN: [number, string, number, number[], number, number][] = [ // region, item, count, purity pattern, height from, to
  [0, "rosterz", 4, [1, 1, 0.5, 2], -6, 9], [0, "gruenspat", 3, [1, 0.5, 2], -6, 9], [0, "muschelkalk", 3, [1, 1, 2], -6, 9], [0, "quarzsand", 4, [1, 0.5, 1, 2], -7, 6], [0, "schwarztorf", 2, [1, 0.5], -6, 9],
  [1, "schwarztorf", 6, [1, 1, 2, 2, 0.5, 1], -4, 12], [1, "gruenspat", 3, [1, 2, 1], -4, 12], [1, "rosterz", 3, [0.5, 1, 2], -4, 12],
  [2, "salzkristall", 6, [1, 1, 2, 2, 0.5, 1], 2, 34], [2, "sole", 6, [1, 2, 1, 1, 0.5, 2], 2, 34], [2, "quarzsand", 3, [1, 2, 1], 2, 34], [2, "muschelkalk", 2, [1, 2], 2, 34],
  [3, "quarzsand", 5, [1, 2, 2, 1, 0.5], -5, 12], [3, "muschelkalk", 4, [2, 1, 1, 2], -5, 12], [3, "rosterz", 4, [1, 2, 1, 0.5], -5, 12], [3, "gruenspat", 3, [1, 1, 2], -5, 12],
  [4, "schieferoel", 7, [1, 1, 2, 0.5, 2, 1, 1], 5, 90], [4, "rosterz", 4, [2, 2, 1, 1], 5, 90], [4, "glutgas", 2, [0.5, 1], 5, 90], [4, "schwarztorf", 2, [1, 2], 5, 90],
  [5, "mondsilbererz", 6, [1, 1, 2, 2, 0.5, 1], -78, -25], [5, "glutgas", 5, [1, 2, 1, 1, 2], -78, -20], [5, "sole", 2, [2, 1], -60, 8],
  [6, "rosterz", 2, [2, 1], 120, 230], [6, "gruenspat", 2, [2, 1], 120, 230], [6, "mondsilbererz", 1, [0.5], 120, 230], [6, "schieferoel", 1, [1], 120, 230], [6, "sole", 1, [1], 120, 230],
];
/** close to the first camp and always reachable */
const START_NODES: [string, number, number, number][] = [["rosterz", -46, 596, 1], ["rosterz", -92, 650, 1], ["gruenspat", 74, 610, 1], ["muschelkalk", -60, 712, 1], ["quarzsand", 110, 700, 1], ["schwarztorf", 40, 742, 1], ["gruenspat", 128, 640, 0.5]];
export const START = { x: 0, z: 655, y: 9.5 };
const TOWERS: [number, number, number][] = [[14, 584, 10.5], [905, 330, 26], [30, -170, 9], [-470, -610, 14], [150, -1170, 172]];

const wallDist = (x: number, z: number) => { let d = 1e9; for (const [mx, mz, r] of MESAS) d = Math.min(d, Math.hypot(x - mx, z - mz) - r * 1.35); for (const c of CAVES) d = Math.min(d, caveDist(c, x, z) - 14); return d; };
const pathDist = (x: number, z: number) => { let d = 1e9; for (const p of PATHS) d = Math.min(d, caveDist({ pts: p.pts.map((q) => [q[0], q[1]]) as [number, number][], y: 0, w: 0, id: 0 }, x, z)); return d; };

let cache: Sites | null = null;
export function sites(): Sites {
  if (cache) return cache;
  const R = rng(77031), pads: Pad[] = [{ x: START.x, z: START.z, r: 62, b: 60, y: START.y }], nodes: Node[] = [], taken: [number, number, number][] = [[START.x, START.z, 30]];
  const free = (x: number, z: number, r: number) => taken.every((t) => Math.hypot(t[0] - x, t[1] - z) > t[2] + r);
  const towers = TOWERS.map(([x, z, y]) => { pads.push({ x, z, r: 22, b: 34, y }); taken.push([x, z, 40]); return { x, y, z, region: regionAt(x, z) }; });
  for (const [it, x, z, purity] of START_NODES) { const y = Math.hypot(x - START.x, z - START.z) < 90 ? START.y : clamp(rawHeight(x, z), 5, 12); pads.push({ x, z, r: 9, b: 14, y }); taken.push([x, z, 14]); nodes.push({ id: nodes.length, item: it, x, y, z, purity, region: 0 }); }
  const find = (region: number, lo: number, hi: number, r: number, spread = 400, slope = 0.5): [number, number, number] | null => {
    for (let t = 0; t < 900; t++) {
      const a = R() * 6.2832, d = Math.sqrt(R()) * spread * (t > 500 ? 1.35 : 1), x = Math.round(CENTER[region][0] + Math.cos(a) * d), z = Math.round(CENTER[region][1] + Math.sin(a) * d);
      if (Math.abs(x) > 1310 || Math.abs(z) > 1310 || !free(x, z, r) || regionAt(x, z) !== region || wallDist(x, z) < r * 0.6) continue;
      const y = rawHeight(x, z); if (y < lo || y > hi) continue;
      const s = Math.max(Math.abs(rawHeight(x + 6, z) - y), Math.abs(rawHeight(x, z + 6) - y), Math.abs(rawHeight(x - 6, z) - y), Math.abs(rawHeight(x, z - 6) - y)) / 6;
      if (s > slope || pathDist(x, z) < r * 0.5 + 6) continue;
      return [x, y, z];
    }
    return null;
  };
  for (const [region, it, count, pur, lo, hi] of NODE_PLAN) for (let k = 0; k < count; k++) {
    const p = find(region, lo, hi, 24, 430, region === 5 || region === 4 || region === 6 ? 0.9 : 0.4); if (!p) continue;
    pads.push({ x: p[0], z: p[2], r: 9, b: 16, y: p[1] }); taken.push([p[0], p[2], 22]);
    nodes.push({ id: nodes.length, item: it, x: p[0], y: p[1], z: p[2], purity: pur[k % pur.length], region });
  }
  const spots = (plan: number[], lo: (r: number) => number, hi: (r: number) => number, r: number, slope = 0.7): Spot[] => { const out: Spot[] = []; plan.forEach((n, region) => { for (let k = 0; k < n; k++) { const p = find(region, lo(region), hi(region), r, 440, slope); if (p) { taken.push([p[0], p[2], r]); out.push({ id: out.length, x: p[0], y: p[1], z: p[2], region, rot: Math.floor(R() * 360) }); } } }); return out; };
  const ruins = spots([1, 1, 1, 1, 1, 1, 1], (r) => (r === 5 ? -30 : -2), () => 240, 16, 0.5).map((s, i) => { pads.push({ x: s.x, z: s.z, r: 12, b: 14, y: s.y }); return { ...s, puzzle: (["laternen", "folge", "hebel", "waage", "hebel", "folge", "laternen"] as Puzzle[])[i], seed: 100 + i }; });
  const wrecks = spots([4, 4, 3, 4, 3, 4, 2], (r) => (r === 5 ? -76 : -7), () => 240, 14, 0.6);
  const bottles = spots([12, 9, 9, 10, 8, 7, 5], (r) => (r === 5 ? -76 : -8), () => 240, 5, 1);
  const pages = spots([5, 4, 5, 6, 4, 3, 3], (r) => (r === 5 ? -40 : -3), () => 240, 5, 0.8);
  const nests = spots([1, 3, 2, 2, 3, 0, 1], () => -2, () => 240, 18, 0.6);
  const maws = spots([3, 4, 0, 4, 0, 4, 0], () => -9, () => 1, 12, 0.5);
  // viewpoints: the highest place around each table rock or summit
  const views: Spot[] = [[-150, 780], [175, 800], [-390, 760], [-1080, 620], [1130, 560], [620, 560], [260, -300], [-470, -420], [-1190, -380], [1150, -330], [1100, -800], [150, -1080]].map(([cx, cz], id) => {
    let b: [number, number, number] = [cx, rawHeight(cx, cz), cz];
    for (let a = 0; a < 24; a++) { const x = cx + Math.cos(a) * (a % 4) * 5, z = cz + Math.sin(a) * (a % 4) * 5, y = rawHeight(x, z); if (y > b[1]) b = [x, y, z]; }
    return { id, x: Math.round(b[0]), y: b[1], z: Math.round(b[2]), region: regionAt(b[0], b[2]), rot: 0 };
  });
  const crash: Spot = { id: 0, x: 22, y: START.y, z: 690, region: 0, rot: 200 };
  cache = { nodes, towers, bottles, wrecks, views, ruins, pages, nests, maws, crash, pads, spawn: { x: 12, z: 680 } };
  return cache;
}
export const inMap = (x: number, z: number) => Math.abs(x) < HALF - 30 && Math.abs(z) < HALF - 30;

/** Mixed deposits: within each land the finds change places, so every land keeps what it is known for and nothing gets out of reach. The seven at the camp stay. 0: the fixed map. One world at a time is played, so the shared list is simply rewritten. */
export function mixOre(s: Sites, seed: number) {
  for (const n of s.nodes) { n.own ??= [n.item, n.purity]; [n.item, n.purity] = n.own; } if (!seed) return; const R = rng(seed);
  for (let r = 0; r < 7; r++) { const l = s.nodes.filter((n) => n.region === r && n.id >= START_NODES.length), o = l.map((n) => n.own!); for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(R() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } l.forEach((n, i) => { [n.item, n.purity] = o[i]; }); }
}
