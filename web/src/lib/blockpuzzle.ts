// Blockrätsel (3.134): 8×8 field, three pieces per round, full rows and columns disappear. Pure logic, so it can be tested.
type Rng = () => number;
export const BP = 8;
export type BpDiff = "easy" | "normal" | "hard" | "extra";
export const BP_DIFFS: { id: BpDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Normal" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Schwerer-Modus" }];
export type BpGrid = number[][];
export interface BpPiece { cells: [number, number][]; color: number; w: number; h: number }

const SHAPES: string[][] = [
  ["#"], ["##"], ["#", "#"], ["###"], ["#", "#", "#"], ["####"], ["#", "#", "#", "#"], ["#####"], ["#", "#", "#", "#", "#"],
  ["##", "##"], ["###", "###", "###"], ["###", "###"], ["##", "##", "##"],
  ["#.", "##"], [".#", "##"], ["##", "#."], ["##", ".#"],
  ["#..", "#..", "###"], ["..#", "..#", "###"], ["###", "#..", "#.."], ["###", "..#", "..#"],
  [".#.", "###"], ["###", ".#."], ["#.", "##", "#."], [".#", "##", ".#"],
  ["##.", ".##"], [".##", "##."], ["#.", "##", ".#"], [".#", "##", "#."],
];
const mk = (rows: string[], color: number): BpPiece => {
  const cells: [number, number][] = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === "#") cells.push([y, x]); }));
  return { cells, color, h: rows.length, w: Math.max(...rows.map((r) => r.length)) };
};
export const bpShapeCount = SHAPES.length;
export const bpEmpty = (): BpGrid => Array.from({ length: BP }, () => Array(BP).fill(0));
export const bpFits = (g: BpGrid, p: BpPiece, r: number, c: number) => p.cells.every(([y, x]) => { const rr = r + y, cc = c + x; return rr >= 0 && cc >= 0 && rr < BP && cc < BP && g[rr][cc] === 0; });

/** Every spot where the piece fits. */
export function bpSpots(g: BpGrid, p: BpPiece): [number, number][] {
  const out: [number, number][] = [];
  for (let r = 0; r <= BP - p.h; r++) for (let c = 0; c <= BP - p.w; c++) if (bpFits(g, p, r, c)) out.push([r, c]);
  return out;
}
export const bpAnyFit = (g: BpGrid, ps: (BpPiece | null)[]) => ps.some((p) => p && bpSpots(g, p).length > 0);

export interface BpPlaced { grid: BpGrid; lines: number; gain: number; cleared: [number, number][] }
export function bpPlace(g: BpGrid, p: BpPiece, r: number, c: number, combo = 0): BpPlaced {
  const n = g.map((row) => row.slice());
  for (const [y, x] of p.cells) n[r + y][c + x] = p.color;
  const rows: number[] = [], cols: number[] = [];
  for (let i = 0; i < BP; i++) { if (n[i].every((v) => v)) rows.push(i); if (n.every((row) => row[i])) cols.push(i); }
  const cleared: [number, number][] = [];
  for (const i of rows) for (let x = 0; x < BP; x++) cleared.push([i, x]);
  for (const i of cols) for (let y = 0; y < BP; y++) if (!rows.includes(y)) cleared.push([y, i]);
  for (const [y, x] of cleared) n[y][x] = 0;
  const lines = rows.length + cols.length;
  const gain = p.cells.length + (lines ? lines * lines * 8 + combo * 4 : 0);
  return { grid: n, lines, gain, cleared };
}

/** Three new pieces. The harder the level, the bigger and more awkward they are – "extra" picks the ones that fit worst. */
export function bpDeal(g: BpGrid, diff: BpDiff, rng: Rng = Math.random): BpPiece[] {
  const weight = (i: number) => { const n = SHAPES[i].join("").split("#").length - 1; return diff === "easy" ? 7 - Math.min(n, 6) : diff === "normal" ? 3 : 1 + n * 0.6; };
  const pick = () => { const ws = SHAPES.map((_, i) => Math.max(0.5, weight(i))); let x = rng() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < ws.length; i++) { x -= ws[i]; if (x <= 0) return i; } return 0; };
  const one = (): BpPiece => mk(SHAPES[pick()], 1 + Math.floor(rng() * 7));
  const tries = diff === "extra" ? 14 : diff === "easy" ? 4 : 1;
  let best: BpPiece[] = [], bestScore = 0;
  for (let t = 0; t < tries; t++) {
    const cand = [one(), one(), one()], score = cand.reduce((a, p) => a + bpSpots(g, p).length, 0);
    if (!best.length || (diff === "extra" ? score < bestScore : score > bestScore)) { best = cand; bestScore = score; }
  }
  // never deal a round that cannot be placed at all unless the field is truly full
  if (diff === "extra" && !bpAnyFit(g, best)) { for (let t = 0; t < 30 && !bpAnyFit(g, best); t++) best = [one(), one(), one()]; }
  return best;
}

/** A sensible tip: the placement that clears most lines (or leaves most room). */
export function bpHint(g: BpGrid, ps: (BpPiece | null)[]): { i: number; r: number; c: number } | null {
  let best: { i: number; r: number; c: number } | null = null, bs = -1;
  ps.forEach((p, i) => {
    if (!p) return;
    for (const [r, c] of bpSpots(g, p)) { const pl = bpPlace(g, p, r, c), free = pl.grid.flat().filter((v) => !v).length, s = pl.lines * 100 + free; if (s > bs) { bs = s; best = { i, r, c }; } }
  });
  return best;
}
export const bpFilled = (g: BpGrid) => g.flat().filter(Boolean).length;
