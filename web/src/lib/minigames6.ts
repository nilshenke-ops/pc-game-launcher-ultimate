// Game logic of 3.88: Blockfall (falling blocks), Wörtle, Fünf in Reihe (Gomoku), Lichter aus, Schiebepuzzle and Tippmeister.
// Pure functions without UI, so they can be tested.
import type { Rng } from "./minigames";

// ================================================================== Blockfall
export const TT_W = 10, TT_H = 20;
export type Cell = [number, number];
/** Seven pieces in a square box of size n; rotation turns the box clockwise. Colour index = position + 1. */
export const TT_PIECES: { name: string; n: number; cells: Cell[]; color: string }[] = [
  { name: "I", n: 4, cells: [[0, 1], [1, 1], [2, 1], [3, 1]], color: "#19d3f0" },
  { name: "O", n: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]], color: "#f5d90a" },
  { name: "T", n: 3, cells: [[1, 0], [0, 1], [1, 1], [2, 1]], color: "#a43ee8" },
  { name: "S", n: 3, cells: [[1, 0], [2, 0], [0, 1], [1, 1]], color: "#2fd648" },
  { name: "Z", n: 3, cells: [[0, 0], [1, 0], [1, 1], [2, 1]], color: "#ee2f2f" },
  { name: "J", n: 3, cells: [[0, 0], [0, 1], [1, 1], [2, 1]], color: "#2f4ff0" },
  { name: "L", n: 3, cells: [[2, 0], [0, 1], [1, 1], [2, 1]], color: "#f59a0a" },
];
export interface TtPiece { k: number; r: number; x: number; y: number }
export interface Tt {
  board: number[]; piece: TtPiece; hold: number | null; canHold: boolean; queue: number[];
  score: number; lines: number; level: number; over: boolean; cleared: number[]; combo: number;
}
const bag = (rng: Rng) => { const a = [0, 1, 2, 3, 4, 5, 6]; for (let i = 6; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function ttCells(p: TtPiece): Cell[] {
  const { n, cells } = TT_PIECES[p.k];
  return cells.map(([cx, cy]) => { let x = cx, y = cy; for (let i = 0; i < ((p.r % 4) + 4) % 4; i++) { const nx = n - 1 - y; y = x; x = nx; } return [x + p.x, y + p.y] as Cell; });
}
export const ttFits = (board: number[], p: TtPiece) => ttCells(p).every(([x, y]) => x >= 0 && x < TT_W && y < TT_H && (y < 0 || board[y * TT_W + x] === 0));
const spawn = (k: number): TtPiece => ({ k, r: 0, x: Math.floor((TT_W - TT_PIECES[k].n) / 2), y: k === 0 ? -1 : 0 });
export function ttNew(rng: Rng = Math.random): Tt {
  const q = [...bag(rng), ...bag(rng)];
  return { board: Array(TT_W * TT_H).fill(0), piece: spawn(q.shift()!), hold: null, canHold: true, queue: q, score: 0, lines: 0, level: 1, over: false, cleared: [], combo: 0 };
}
export function ttMove(s: Tt, dx: number): Tt {
  if (s.over) return s;
  const p = { ...s.piece, x: s.piece.x + dx };
  return ttFits(s.board, p) ? { ...s, piece: p } : s;
}
/** Turn with a few kicks to the side (and up) so that pieces next to a wall can still turn. */
export function ttRotate(s: Tt, dir: 1 | -1 = 1): Tt {
  if (s.over || s.piece.k === 1) return s;
  const r = s.piece.r + dir;
  for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0], [-1, -1], [1, -1]]) {
    const p = { ...s.piece, r, x: s.piece.x + dx, y: s.piece.y + dy };
    if (ttFits(s.board, p)) return { ...s, piece: p };
  }
  return s;
}
export const ttGhost = (s: Tt): TtPiece => { let p = s.piece; while (ttFits(s.board, { ...p, y: p.y + 1 })) p = { ...p, y: p.y + 1 }; return p; };
const SCORE = [0, 100, 300, 500, 800];
/** Fixes the current piece, removes full rows, scores and brings the next piece. */
export function ttLock(s: Tt, rng: Rng = Math.random): Tt {
  const board = [...s.board];
  let out = false;
  for (const [x, y] of ttCells(s.piece)) { if (y < 0) out = true; else board[y * TT_W + x] = s.piece.k + 1; }
  const full: number[] = [];
  for (let y = 0; y < TT_H; y++) if (board.slice(y * TT_W, (y + 1) * TT_W).every(Boolean)) full.push(y);
  let rows = board;
  if (full.length) {
    const keep: number[] = [];
    for (let y = 0; y < TT_H; y++) if (!full.includes(y)) keep.push(...board.slice(y * TT_W, (y + 1) * TT_W));
    rows = [...Array(full.length * TT_W).fill(0), ...keep];
  }
  const lines = s.lines + full.length, level = 1 + Math.floor(lines / 10);
  const combo = full.length ? s.combo + 1 : 0;
  const gain = SCORE[full.length] * s.level + (combo > 1 ? 50 * (combo - 1) * s.level : 0);
  const queue = s.queue.length < 8 ? [...s.queue, ...bag(rng)] : [...s.queue];
  const piece = spawn(queue.shift()!);
  const next: Tt = { ...s, board: rows, piece, queue, canHold: true, lines, level, score: s.score + gain, cleared: full, combo };
  return out || !ttFits(rows, piece) ? { ...next, over: true } : next;
}
/** One step down (gravity or soft drop). `locked` says the piece landed. */
export function ttDown(s: Tt, rng: Rng = Math.random, soft = false): { s: Tt; locked: boolean } {
  if (s.over) return { s, locked: false };
  const p = { ...s.piece, y: s.piece.y + 1 };
  if (ttFits(s.board, p)) return { s: { ...s, piece: p, score: s.score + (soft ? 1 : 0), cleared: [] }, locked: false };
  return { s: ttLock(s, rng), locked: true };
}
export function ttHard(s: Tt, rng: Rng = Math.random): Tt {
  if (s.over) return s;
  const g = ttGhost(s), dist = g.y - s.piece.y;
  return ttLock({ ...s, piece: g, score: s.score + 2 * dist }, rng);
}
/** Online duel (3.213): `n` grey rows push the pile up from below, all with the same hole. The falling piece gives way upwards. */
export function ttGarbage(s: Tt, n: number, rng: Rng = Math.random): Tt {
  if (n <= 0 || s.over) return s;
  const hole = Math.floor(rng() * TT_W), row = Array.from({ length: TT_W }, (_, x) => (x === hole ? 0 : 8));
  const over = s.board.slice(0, n * TT_W).some(Boolean), board = [...s.board.slice(n * TT_W), ...Array.from({ length: n }, () => row).flat()];
  let piece = s.piece; for (let k = 0; k < n + 2 && !ttFits(board, piece); k++) piece = { ...piece, y: piece.y - 1 };
  return { ...s, board, piece, over: over || !ttFits(board, piece) };
}
export function ttHold(s: Tt): Tt {
  if (s.over || !s.canHold) return s;
  const k = s.piece.k;
  if (s.hold === null) { const queue = [...s.queue]; return { ...s, hold: k, piece: spawn(queue.shift()!), queue, canHold: false }; }
  return { ...s, hold: k, piece: spawn(s.hold), canHold: false };
}
/** Milliseconds between two steps down. */
export const ttInterval = (level: number) => Math.max(70, Math.round(820 * Math.pow(0.84, level - 1)));

// ================================================================== Wörtle
export type WlMark = "hit" | "near" | "miss";
/** Marks like Wordle: right place, in the word elsewhere (each letter counted only as often as it occurs), not in the word. */
export function wlEval(guess: string, answer: string): WlMark[] {
  const g = [...guess], a = [...answer], res: WlMark[] = g.map(() => "miss"), left: Record<string, number> = {};
  g.forEach((c, i) => { if (c === a[i]) res[i] = "hit"; else left[a[i]] = (left[a[i]] ?? 0) + 1; });
  g.forEach((c, i) => { if (res[i] !== "hit" && left[c] > 0) { res[i] = "near"; left[c]--; } });
  return res;
}
export function wlKeys(guesses: string[], answer: string): Record<string, WlMark> {
  const rank = { miss: 0, near: 1, hit: 2 } as const, out: Record<string, WlMark> = {};
  for (const g of guesses) wlEval(g, answer).forEach((m, i) => { const c = g[i]; if (!out[c] || rank[m] > rank[out[c]]) out[c] = m; });
  return out;
}
/** The daily word: the same for everybody on the same day. */
export function wlDaily(answers: string[], date = new Date()): string {
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(2024, 0, 1)) / 86400000);
  return answers[((day * 2654435761) >>> 0) % answers.length];
}

// ================================================================== Fünf in Reihe (Gomoku)
export const GM = 15;
export interface Gm { cells: (0 | 1 | 2)[]; turn: 1 | 2; winner: 0 | 1 | 2 | 3; line: number[]; last: number | null; n: number }
export const gmNew = (): Gm => ({ cells: Array(GM * GM).fill(0), turn: 1, winner: 0, line: [], last: null, n: 0 });
const DIRS: Cell[] = [[1, 0], [0, 1], [1, 1], [1, -1]];
function run(cells: number[], i: number, who: number, dx: number, dy: number): { count: number; open: number } {
  const x0 = i % GM, y0 = Math.floor(i / GM);
  let count = 1, open = 0;
  for (const sg of [1, -1]) {
    let x = x0 + dx * sg, y = y0 + dy * sg;
    while (x >= 0 && x < GM && y >= 0 && y < GM && cells[y * GM + x] === who) { count++; x += dx * sg; y += dy * sg; }
    if (x >= 0 && x < GM && y >= 0 && y < GM && cells[y * GM + x] === 0) open++;
  }
  return { count, open };
}
export function gmWinLine(cells: number[], i: number, who: number): number[] {
  for (const [dx, dy] of DIRS) {
    const { count } = run(cells, i, who, dx, dy);
    if (count >= 5) {
      const x0 = i % GM, y0 = Math.floor(i / GM), line = [i];
      for (const sg of [1, -1]) { let x = x0 + dx * sg, y = y0 + dy * sg; while (x >= 0 && x < GM && y >= 0 && y < GM && cells[y * GM + x] === who) { line.push(y * GM + x); x += dx * sg; y += dy * sg; } }
      return line;
    }
  }
  return [];
}
export function gmPlay(s: Gm, i: number): Gm {
  if (s.winner || s.cells[i] !== 0) return s;
  const cells = [...s.cells]; cells[i] = s.turn;
  const line = gmWinLine(cells, i, s.turn), n = s.n + 1;
  const winner: Gm["winner"] = line.length ? s.turn : n === GM * GM ? 3 : 0;
  return { cells, turn: s.turn === 1 ? 2 : 1, winner, line, last: i, n };
}
const PAT: Record<string, number> = { "5-0": 1e7, "5-1": 1e7, "5-2": 1e7, "4-2": 60000, "4-1": 5000, "3-2": 4000, "3-1": 300, "2-2": 200, "2-1": 25, "1-2": 12, "1-1": 2, "4-0": 0, "3-0": 0, "2-0": 0, "1-0": 0 };
/** How much a stone of `who` at `i` is worth in lines (open ends count more). */
function worth(cells: number[], i: number, who: number): number {
  let sum = 0;
  for (const [dx, dy] of DIRS) { const { count, open } = run(cells, i, who, dx, dy); sum += PAT[`${Math.min(count, 5)}-${open}`] ?? 0; }
  return sum;
}
function candidates(s: Gm, reach = 2): number[] {
  if (s.n === 0) return [Math.floor(GM / 2) * GM + Math.floor(GM / 2)];
  const out: number[] = [];
  for (let i = 0; i < GM * GM; i++) {
    if (s.cells[i]) continue;
    const x = i % GM, y = Math.floor(i / GM); let near = false;
    for (let dy = -reach; dy <= reach && !near; dy++) for (let dx = -reach; dx <= reach; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < GM && yy >= 0 && yy < GM && s.cells[yy * GM + xx]) { near = true; break; } }
    if (near) out.push(i);
  }
  return out;
}
/** Computer move. easy: often misses threats; normal: rates attack and defence but not evenly; hard: always plays the best-rated field. */
export function gmAi(s: Gm, level: "easy" | "normal" | "hard", rng: Rng = Math.random): number | null {
  const me = s.turn, you = me === 1 ? 2 : 1, cand = candidates(s);
  if (!cand.length) return null;
  const rate = (i: number, atk: number, def: number) => atk * worth(s.cells, i, me) + def * worth(s.cells, i, you);
  if (level === "easy") {
    const scored = cand.map((i) => ({ i, v: rate(i, 1, 0.6) * (0.4 + rng()) })).sort((a, b) => b.v - a.v);
    return scored[Math.floor(rng() * Math.min(4, scored.length))].i;
  }
  const scored = cand.map((i) => ({ i, v: rate(i, 1.1, 1) })).sort((a, b) => b.v - a.v);
  if (level === "hard" || scored[0].v >= 1e6) return scored[0].i;
  // normal: sees everything but weighs it a little unevenly, so it sometimes picks the second-best field
  return cand.map((i) => ({ i, v: rate(i, 1.0, 0.75) * (0.6 + 0.8 * rng()) })).sort((a, b) => b.v - a.v)[0].i;
}

// ================================================================== Lichter aus
export const loPress = (g: boolean[], n: number, i: number): boolean[] => {
  const x = i % n, y = Math.floor(i / n), out = [...g];
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < n && yy >= 0 && yy < n) out[yy * n + xx] = !out[yy * n + xx]; }
  return out;
};
/** A random puzzle that can surely be solved: start with everything off and press random fields. */
export function loNew(n: number, rng: Rng = Math.random, presses = n * n): boolean[] {
  let g = Array<boolean>(n * n).fill(false);
  do { g = Array<boolean>(n * n).fill(false); for (let k = 0; k < presses; k++) g = loPress(g, n, Math.floor(rng() * n * n)); } while (!g.some(Boolean));
  return g;
}
/** Fields to press so that all lights go out (Gauss elimination over GF(2)); of the possible solutions the shortest one. */
export function loSolve(g: boolean[], n: number): number[] | null {
  const m = n * n, rows: number[][] = [];
  for (let r = 0; r < m; r++) { const row = Array<number>(m + 1).fill(0); const affected = loPress(Array<boolean>(m).fill(false), n, r); for (let c = 0; c < m; c++) row[c] = affected[c] ? 1 : 0; row[m] = g[r] ? 1 : 0; rows.push(row); }
  const piv: number[] = []; let r = 0;
  for (let c = 0; c < m && r < m; c++) {
    let p = -1; for (let k = r; k < m; k++) if (rows[k][c]) { p = k; break; }
    if (p < 0) continue;
    [rows[r], rows[p]] = [rows[p], rows[r]];
    for (let k = 0; k < m; k++) if (k !== r && rows[k][c]) for (let j = c; j <= m; j++) rows[k][j] ^= rows[r][j];
    piv[r] = c; r++;
  }
  for (let k = r; k < m; k++) if (rows[k][m]) return null;
  const free: number[] = []; for (let c = 0; c < m; c++) if (!piv.includes(c)) free.push(c);
  let best: number[] | null = null;
  for (let mask = 0; mask < 1 << free.length; mask++) {
    const x = Array<number>(m).fill(0); free.forEach((f, k) => { x[f] = (mask >> k) & 1; });
    for (let k = r - 1; k >= 0; k--) { let v = rows[k][m]; for (const f of free) if (rows[k][f]) v ^= x[f]; x[piv[k]] = v; }
    const sol = x.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
    if (!best || sol.length < best.length) best = sol;
  }
  return best;
}

// ================================================================== Schiebepuzzle
/** Tiles 1..n²-1, 0 = the gap. Mixed by random legal moves, so every puzzle can be solved. */
export function spNew(n: number, rng: Rng = Math.random): number[] {
  let t = Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n)), gap = n * n - 1, prev = -1;
  for (let k = 0; k < n * n * 30 || spSolved(t); k++) {
    const x = gap % n, y = Math.floor(gap / n), opts: number[] = [];
    if (x > 0) opts.push(gap - 1); if (x < n - 1) opts.push(gap + 1); if (y > 0) opts.push(gap - n); if (y < n - 1) opts.push(gap + n);
    const ok = opts.filter((o) => o !== prev), to = ok[Math.floor(rng() * ok.length)];
    t = [...t]; t[gap] = t[to]; t[to] = 0; prev = gap; gap = to;
  }
  return t;
}
export const spSolved = (t: number[]) => t.every((v, i) => v === (i + 1) % t.length);
/** Moves the tile at `i` towards the gap; a whole row or column of tiles slides if the gap is in the same line. Returns null if not possible. */
export function spMove(t: number[], n: number, i: number): number[] | null {
  const gap = t.indexOf(0), x = i % n, y = Math.floor(i / n), gx = gap % n, gy = Math.floor(gap / n);
  if (i === gap || (x !== gx && y !== gy)) return null;
  const out = [...t], step = x === gx ? (gy > y ? n : -n) : gx > x ? 1 : -1;
  for (let p = gap; p !== i; p -= step) out[p] = out[p - step];
  out[i] = 0; return out;
}

// ================================================================== Tippmeister
export const TP_WORDS = ("der die das und ist nicht ein eine einen mit sich auf für aber auch wir sie ich du es wenn dann noch schon immer wieder jetzt hier dort heute morgen gestern spielen laufen springen lachen machen sehen hören sagen fragen kommen gehen bleiben denken wissen finden geben nehmen zeigen bringen halten stehen liegen sitzen essen trinken schlafen arbeiten lernen lesen schreiben rechnen malen singen tanzen fahren fliegen schwimmen kaufen warten helfen laden starten beginnen gewinnen verlieren treffen suchen glauben hoffen freuen "
  + "Haus Tisch Stuhl Fenster Tür Garten Baum Blume Wasser Feuer Wind Sonne Mond Stern Himmel Wolke Regen Schnee Berg Tal Fluss See Meer Strand Insel Wald Wiese Stadt Straße Brücke Schule Lehrer Freund Familie Mutter Vater Bruder Schwester Kind Hund Katze Pferd Vogel Fisch Brot Apfel Kuchen Milch Kaffee Suppe Salat Pizza Spiel Level Gegner Held Schwert Schild Burg Drache Schatz Karte Rätsel Punkt Zeit Rekord Sieg Team Computer Tastatur Bildschirm Maus Netzwerk Server Bibliothek Abenteuer Geschichte Geschwindigkeit Herausforderung Mannschaft Wettbewerb Fahrzeug Raumschiff Zauberer Ritter Piratenschiff groß klein schnell langsam stark schwach hell dunkel warm kalt neu alt gut besser beste einfach schwierig leicht schwer lustig ernst bunt leise laut").split(" ");
export function tpText(rng: Rng, n = 160): string[] { const out: string[] = []; let last = ""; while (out.length < n) { const w = TP_WORDS[Math.floor(rng() * TP_WORDS.length)]; if (w !== last) { out.push(w); last = w; } } return out; }
/** Words per minute (5 letters = one word, only correct letters count) and the share of correct keystrokes. */
export function tpStats(correct: number, wrong: number, seconds: number): { wpm: number; acc: number } {
  const total = correct + wrong;
  return { wpm: seconds > 0 ? Math.round((correct / 5) / (seconds / 60)) : 0, acc: total ? Math.round((correct / total) * 100) : 100 };
}
