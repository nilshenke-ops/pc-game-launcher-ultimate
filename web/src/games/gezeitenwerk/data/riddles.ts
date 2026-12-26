// The twelve small places: where they lie, which riddle they hold, what they give. Every riddle is made backwards from its solution, so it can always be solved.
import { rng } from "../world/noise";
export type Riddle = "ringe" | "krug" | "ordnen" | "paare" | "rohr" | "spiegel";
export interface PlaceDef { id: number; region: number; kind: Riddle; /** height above the sea chart, from and to */ y: [number, number]; spring?: true; gift: [string, number][] }
const P = (id: number, region: number, kind: Riddle, y: [number, number], gift: [string, number][], spring?: true): PlaceDef => ({ id, region, kind, y, gift, spring });
/** ground between the ordinary and the spring ebb: found at the rim of the trench, free of water only when the sea goes out furthest */
const LOW: [number, number] = [-14.2, -12.1];
export const PLACES: PlaceDef[] = [
  P(0, 0, "ringe", [3, 12], [["perle", 3], ["zahnrad", 20]]), P(1, 3, "krug", [3, 14], [["perle", 3], ["salzbluete", 12]]), P(2, 1, "ordnen", [2.6, 13], [["perle", 3], ["flaschenpost", 1]]), P(3, 1, "paare", [2.6, 13], [["perle", 3], ["schwammholz", 30]]),
  P(4, 2, "rohr", [4, 34], [["perle", 4], ["salzkristall", 60]]), P(5, 4, "spiegel", [4, 90], [["perle", 4], ["glas", 40]]), P(6, 6, "ordnen", [100, 230], [["perle", 6], ["laufwerk", 6]]), P(7, 4, "ringe", [4, 90], [["perle", 4], ["linse", 6]]),
  P(8, 5, "paare", LOW, [["perle", 8], ["wrackteil", 4]], true), P(9, 5, "krug", LOW, [["perle", 8], ["wrackteil", 4]], true), P(10, 5, "spiegel", LOW, [["perle", 8], ["mondsilber", 12]], true), P(11, 5, "rohr", LOW, [["perle", 8], ["mondsilber", 12]], true),
];
// ---- three rings: turning one takes the next one along ----
export const RING_N = 8;
export const turnRing = (s: number[], i: number) => s.map((v, k) => (k === i || k === (i + 1) % s.length ? (v + 1) % RING_N : v));
export function rings(seed: number): { start: number[]; moves: number[] } { const R = rng(seed); for (;;) { const moves = [2, 3, 1].map((m) => m + Math.floor(R() * 4)); let s = [0, 0, 0]; moves.forEach((m, i) => { for (let k = 0; k < RING_N - m; k++) s = turnRing(s, i); }); if (s.every(Boolean)) return { start: s, moves }; } }
// ---- jugs ----
export const JUGS = [{ size: [8, 5, 3], goal: 4 }, { size: [10, 7, 3], goal: 5 }];
export const pour = (l: number[], size: number[], a: number, b: number) => { const n = Math.min(l[a], size[b] - l[b]), o = [...l]; o[a] -= n; o[b] += n; return o; };
// ---- pairs ----
export const PAIR_ITEMS = ["tau", "glocke", "perle", "linse", "zahnrad", "seegras"];
export const pairs = (seed: number): string[] => shuffle([...PAIR_ITEMS, ...PAIR_ITEMS], rng(seed));
export const shuffle = <T,>(l: T[], R: () => number): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(R() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } return o; };
// ---- pipes: 1 north, 2 east, 4 south, 8 west ----
export const PW = 5, PH = 4;
export const turnPipe = (m: number) => ((m << 1) & 15) | (m >> 3);
const STEP: [number, number, number, number][] = [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]];
/** cells the water reaches when it comes in from the left at the top */
export function wet(g: number[]): Set<number> { const s = new Set<number>(); if (!(g[0] & 8)) return s; const q = [0]; s.add(0); while (q.length) { const k = q.pop()!, x = k % PW, y = (k - x) / PW; for (const [b, dx, dy, o] of STEP) { const X = x + dx, Y = y + dy, n = Y * PW + X; if (g[k] & b && X >= 0 && Y >= 0 && X < PW && Y < PH && g[n] & o && !s.has(n)) { s.add(n); q.push(n); } } } return s; }
/** it leaves on the right at the bottom */
export const piped = (g: number[]) => wet(g).has(PW * PH - 1) && !!(g[PW * PH - 1] & 2);
export function pipes(seed: number): { start: number[]; solved: number[] } {
  const R = rng(seed), end = PW * PH - 1; let path: number[] = []; const walk = (k: number): boolean => { path.push(k); if (k === end) { if (path.length >= 11) return true; path.pop(); return false; } const x = k % PW, y = (k - x) / PW; for (const [, dx, dy] of shuffle(STEP, R)) { const X = x + dx, Y = y + dy, n = Y * PW + X; if (X >= 0 && Y >= 0 && X < PW && Y < PH && !path.includes(n) && walk(n)) return true; } path.pop(); return false; }; if (!walk(0)) path = [];
  const g = Array.from({ length: PW * PH }, () => [5, 3, 7][Math.floor(R() * 3)]); path.forEach((k, i) => { let m = 0; const to = (n: number) => { const d = n - k; m |= d === 1 ? 2 : d === -1 ? 8 : d === PW ? 4 : 1; }; if (i) to(path[i - 1]); else m |= 8; if (i < path.length - 1) to(path[i + 1]); else m |= 2; g[k] = m; });
  const start = g.map((m) => { for (let n = Math.floor(R() * 4); n > 0; n--) m = turnPipe(m); return m; }); if (piped(start)) start[0] = turnPipe(start[0]); return { start, solved: g };
}
// ---- mirrors: 0 nothing, 1 "/", 2 "\" ----
export const MW = 6, MH = 5;
/** the way of the light: cells it crosses and the edge where it leaves */
export function beam(g: number[], row: number): { way: [number, number][]; out: string; hits: number } { let x = 0, y = row, dx = 1, dy = 0, hits = 0; const way: [number, number][] = []; for (let n = 0; n < 200 && x >= 0 && y >= 0 && x < MW && y < MH; n++) { way.push([x, y]); const m = g[y * MW + x]; if (m) { hits++; [dx, dy] = m === 1 ? [-dy, -dx] : [dy, dx]; } x += dx; y += dy; } return { way, out: `${x},${y}`, hits }; }
export function mirrors(seed: number): { start: number[]; solved: number[]; row: number; goal: string } {
  const R = rng(seed); for (let n = 0; n < 5000; n++) { const row = Math.floor(R() * MH), g = Array.from({ length: MW * MH }, () => (R() < 0.38 ? 1 + Math.floor(R() * 2) : 0)), b = beam(g, row); if (b.hits < 6 || b.out.startsWith("-1")) continue; const start = g.map((m) => (m ? 1 + Math.floor(R() * 2) : 0)); if (beam(start, row).out === b.out || start.filter((m, i) => m !== g[i]).length < 4) continue; return { start, solved: g, row, goal: b.out }; } throw new Error("mirrors");
}
// ---- order: five things in the row the story tells; shown mixed ----
export const mixed = (seed: number): number[] => { const R = rng(seed); let o = shuffle([0, 1, 2, 3, 4], R); while (o.every((v, i) => v === i)) o = shuffle(o, R); return o; };
