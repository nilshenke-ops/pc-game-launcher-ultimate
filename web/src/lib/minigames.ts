// Rules of the mini games (3.79), free of React and the DOM so they can be tested: Tic-Tac-Toe in four modes with a computer
// opponent, Vier gewinnt, 2048, Minesweeper, Schere-Stein-Papier (with fair online play), Memory, Snake and the flag quiz.
export type Rng = () => number;
/** Small seeded random generator (for tests and reproducible boards). */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle<T>(list: T[], rng: Rng = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ================================================================== Tic-Tac-Toe
export type Mark = "X" | "O";
export type TttMode = "classic" | "move" | "vanish" | "big";
export interface Ttt {
  mode: TttMode; size: number; need: number;
  cells: (Mark | null)[];
  /** Placement order per player (oldest first) – used by "vanish" and to know how many pieces are on the board. */
  placed: Record<Mark, number[]>;
  turn: Mark; pick: number | null; moves: number;
  winner: Mark | "draw" | null; line: number[] | null;
}
export const TTT_PIECES = 3; // pieces per player in "move" and "vanish"
const TTT_MAX_MOVES = 80;    // "move" and "vanish" can go on forever: a draw after this many moves
export function tttNew(mode: TttMode, first: Mark = "X"): Ttt {
  const size = mode === "big" ? 5 : 3;
  return { mode, size, need: mode === "big" ? 4 : 3, cells: Array(size * size).fill(null), placed: { X: [], O: [] }, turn: first, pick: null, moves: 0, winner: null, line: null };
}
const other = (m: Mark): Mark => (m === "X" ? "O" : "X");
const linesCache = new Map<string, number[][]>();
export function tttLines(size: number, need: number): number[][] {
  const key = `${size}/${need}`;
  if (linesCache.has(key)) return linesCache.get(key)!;
  const out: number[][] = [];
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++)
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const l: number[] = [];
      for (let k = 0; k < need; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= size || cc < 0 || cc >= size) break; l.push(rr * size + cc); }
      if (l.length === need) out.push(l);
    }
  linesCache.set(key, out);
  return out;
}
function judge(s: Ttt): Ttt {
  for (const l of tttLines(s.size, s.need)) {
    const v = s.cells[l[0]];
    if (v && l.every((i) => s.cells[i] === v)) return { ...s, winner: v, line: l };
  }
  if (s.mode === "classic" || s.mode === "big") { if (s.cells.every(Boolean)) return { ...s, winner: "draw" }; }
  else if (s.moves >= TTT_MAX_MOVES) return { ...s, winner: "draw" };
  return s;
}
/** In "move" mode a player with all pieces on the board has to lift one and put it elsewhere. */
export const tttMustMove = (s: Ttt) => s.mode === "move" && s.placed[s.turn].length >= TTT_PIECES;
/** The piece that disappears with this player's next placement ("vanish"). */
export const tttNextToVanish = (s: Ttt, m: Mark = s.turn) => (s.mode === "vanish" && s.placed[m].length >= TTT_PIECES ? s.placed[m][0] : null);

export interface TttMove { from?: number; to: number }
export function tttMoves(s: Ttt): TttMove[] {
  if (s.winner) return [];
  const empty = s.cells.flatMap((c, i) => (c ? [] : [i]));
  if (!tttMustMove(s)) return empty.map((to) => ({ to }));
  return s.placed[s.turn].flatMap((from) => empty.map((to) => ({ from, to })));
}
export function tttApply(s: Ttt, m: TttMove): Ttt {
  const me = s.turn, cells = [...s.cells], placed = { X: [...s.placed.X], O: [...s.placed.O] };
  if (s.winner || cells[m.to] !== null) return s;
  if (m.from !== undefined) {
    if (cells[m.from] !== me) return s;
    cells[m.from] = null; placed[me] = placed[me].filter((i) => i !== m.from);
  } else if (tttMustMove(s)) return s;
  if (s.mode === "vanish" && placed[me].length >= TTT_PIECES) { const old = placed[me].shift()!; cells[old] = null; }
  cells[m.to] = me; placed[me].push(m.to);
  return judge({ ...s, cells, placed, turn: other(me), pick: null, moves: s.moves + 1 });
}
/** One tap on a field: places, or – in "move" mode – first picks the own piece and then the target. */
export function tttTap(s: Ttt, i: number): Ttt {
  if (s.winner) return s;
  if (tttMustMove(s)) {
    if (s.cells[i] === s.turn) return { ...s, pick: s.pick === i ? null : i };
    if (s.pick !== null && s.cells[i] === null) return tttApply(s, { from: s.pick, to: i });
    return s;
  }
  return tttApply(s, { to: i });
}
function tttEval(s: Ttt, me: Mark): number {
  let score = 0;
  for (const l of tttLines(s.size, s.need)) {
    let mine = 0, theirs = 0;
    for (const i of l) { const c = s.cells[i]; if (c === me) mine++; else if (c) theirs++; }
    if (mine && !theirs) score += mine ** 3; else if (theirs && !mine) score -= theirs ** 3;
  }
  return score;
}
function negamax(s: Ttt, depth: number, alpha: number, beta: number, me: Mark): number {
  if (s.winner) return s.winner === "draw" ? 0 : (s.winner === me ? 1 : -1) * (10000 + depth);
  if (depth === 0) return tttEval(s, me); // `me` is the player to move here
  let best = -Infinity;
  for (const m of tttMoves(s)) {
    const v = -negamax(tttApply(s, m), depth - 1, -beta, -alpha, other(me));
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}
export type Level = "easy" | "normal" | "hard";
/** The computer's move for the player whose turn it is.
 * easy   – mostly random, sometimes misses its own win and never blocks on purpose
 * normal – takes wins, usually blocks, otherwise often plays a plain move (beatable with a fork)
 * hard   – full search, perfect in the classic mode */
export function tttAi(s: Ttt, level: Level, rng: Rng = Math.random): TttMove | null {
  const list = tttMoves(s);
  if (!list.length) return null;
  const me = s.turn, pick = () => list[Math.floor(rng() * list.length)];
  const win = list.find((m) => tttApply(s, m).winner === me);
  // a move that would let the other side win right away if we ignore it
  const opp: Ttt = { ...s, turn: other(me) };
  const danger = tttMoves(opp).find((m) => tttApply(opp, m).winner === other(me));
  const threat = danger ? list.find((m) => m.to === danger.to) : undefined;
  if (level === "easy") {
    if (win && rng() < 0.5) return win;
    return pick();
  }
  if (level === "normal") {
    if (win) return win;
    if (threat && rng() < 0.75) return threat;
    if (rng() < 0.45) return pick();
  }
  const depth = s.mode === "classic" ? 9 : s.mode === "big" ? (level === "hard" ? 3 : 2) : s.mode === "vanish" ? 6 : 5;
  let best: TttMove[] = [], bestV = -Infinity;
  for (const m of shuffle(list, rng)) {
    const v = -negamax(tttApply(s, m), depth - 1, -Infinity, Infinity, other(me));
    if (v > bestV) { bestV = v; best = [m]; } else if (v === bestV) best.push(m);
  }
  return best[0];
}

// ================================================================== Vier gewinnt (Connect Four)
export const C4_W = 7, C4_H = 6;
export type C4Cell = 0 | 1 | 2;
export interface C4 { cells: C4Cell[]; turn: 1 | 2; winner: 0 | 1 | 2 | 3; line: number[] | null; last: number | null }
export const c4New = (first: 1 | 2 = 1): C4 => ({ cells: Array(C4_W * C4_H).fill(0), turn: first, winner: 0, line: null, last: null });
export const c4Free = (s: C4, col: number) => s.cells[col] === 0;
const C4_LINES = tttLinesRect(C4_W, C4_H, 4);
function tttLinesRect(w: number, h: number, need: number): number[][] {
  const out: number[][] = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++)
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const l: number[] = [];
      for (let k = 0; k < need; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= h || cc < 0 || cc >= w) break; l.push(rr * w + cc); }
      if (l.length === need) out.push(l);
    }
  return out;
}
export function c4Drop(s: C4, col: number): C4 {
  if (s.winner || col < 0 || col >= C4_W || !c4Free(s, col)) return s;
  let row = C4_H - 1; while (s.cells[row * C4_W + col] !== 0) row--;
  const cells = [...s.cells], i = row * C4_W + col; cells[i] = s.turn;
  for (const l of C4_LINES) if (l.includes(i) && l.every((k) => cells[k] === s.turn)) return { cells, turn: s.turn, winner: s.turn, line: l, last: i };
  return { cells, turn: s.turn === 1 ? 2 : 1, winner: cells.every(Boolean) ? 3 : 0, line: null, last: i };
}
function c4Eval(cells: C4Cell[], me: 1 | 2): number {
  const them = me === 1 ? 2 : 1; let score = 0;
  for (let r = 0; r < C4_H; r++) if (cells[r * C4_W + 3] === me) score += 3; // the middle column is worth most
  for (const l of C4_LINES) {
    let a = 0, b = 0;
    for (const k of l) { if (cells[k] === me) a++; else if (cells[k] === them) b++; }
    if (a && !b) score += a === 3 ? 6 : a === 2 ? 2 : 0; else if (b && !a) score -= b === 3 ? 8 : b === 2 ? 2 : 0;
  }
  return score;
}
const C4_ORDER = [3, 2, 4, 1, 5, 0, 6];
function c4Search(s: C4, depth: number, alpha: number, beta: number, me: 1 | 2): number {
  if (s.winner === 3) return 0;
  if (s.winner) return s.winner === me ? 100000 + depth : -100000 - depth;
  if (depth === 0) return c4Eval(s.cells, me);
  const max = s.turn === me;
  let best = max ? -Infinity : Infinity;
  for (const c of C4_ORDER) {
    if (!c4Free(s, c)) continue;
    const v = c4Search(c4Drop(s, c), depth - 1, alpha, beta, me);
    if (max) { best = Math.max(best, v); alpha = Math.max(alpha, v); } else { best = Math.min(best, v); beta = Math.min(beta, v); }
    if (alpha >= beta) break;
  }
  return best;
}
/** easy – no look-ahead, sees its own win only sometimes and rarely blocks; normal – takes wins, usually blocks,
 * looks 3 moves ahead but makes slips; hard – looks 8 moves ahead and never gives away a free win. */
export function c4Ai(s: C4, level: Level, rng: Rng = Math.random): number {
  const cols = C4_ORDER.filter((c) => c4Free(s, c));
  if (!cols.length) return -1;
  const me = s.turn, them = me === 1 ? 2 : 1;
  const win = cols.find((c) => c4Drop(s, c).winner === me);
  const block = cols.find((c) => c4Drop({ ...s, turn: them }, c).winner === them);
  // columns that would hand the opponent a win directly on top
  const safe = cols.filter((c) => { const n = c4Drop(s, c); return n.winner || !C4_ORDER.some((d) => c4Free(n, d) && c4Drop(n, d).winner === them); });
  const pick = (from: number[]) => from[Math.floor(rng() * from.length)];
  if (level === "easy") {
    if (win !== undefined && rng() < 0.6) return win;
    if (block !== undefined && rng() < 0.3) return block;
    // slightly prefers the middle, otherwise random
    const w = cols.map((c) => 4 - Math.abs(c - 3)), sum = w.reduce((a, b) => a + b, 0);
    let r = rng() * sum; for (let k = 0; k < cols.length; k++) { r -= w[k]; if (r <= 0) return cols[k]; }
    return cols[cols.length - 1];
  }
  if (win !== undefined) return win;
  if (level === "normal") {
    if (block !== undefined && rng() < 0.85) return block;
    if (rng() < 0.25) return pick(safe.length ? safe : cols);
  } else if (block !== undefined) return block;
  const depth = level === "hard" ? 8 : 3;
  let best: number[] = [], bestV = -Infinity;
  for (const c of cols) {
    const v = c4Search(c4Drop(s, c), depth - 1, -Infinity, Infinity, me);
    if (v > bestV) { bestV = v; best = [c]; } else if (v === bestV) best.push(c);
  }
  return level === "hard" ? best[0] : pick(best);
}

// ================================================================== 2048
export type Dir = "up" | "down" | "left" | "right";
export function tilesSlide(grid: number[], dir: Dir, n = 4): { grid: number[]; gained: number; moved: boolean; merged: number[] } {
  const out = Array(n * n).fill(0), mergedAt: number[] = []; let gained = 0;
  for (let a = 0; a < n; a++) {
    const idx = Array.from({ length: n }, (_, b) => dir === "left" ? a * n + b : dir === "right" ? a * n + (n - 1 - b) : dir === "up" ? b * n + a : (n - 1 - b) * n + a);
    const vals = idx.map((i) => grid[i]).filter(Boolean), merged: number[] = [];
    for (let k = 0; k < vals.length; k++) {
      if (vals[k] === vals[k + 1]) { merged.push(vals[k] * 2); mergedAt.push(idx[merged.length - 1]); gained += vals[k] * 2; k++; } else merged.push(vals[k]);
    }
    merged.forEach((v, k) => { out[idx[k]] = v; });
  }
  return { grid: out, gained, moved: out.some((v, i) => v !== grid[i]), merged: mergedAt };
}
export function tilesAdd(grid: number[], rng: Rng = Math.random): number[] {
  const free = grid.flatMap((v, i) => (v ? [] : [i]));
  if (!free.length) return grid;
  const g = [...grid]; g[free[Math.floor(rng() * free.length)]] = rng() < 0.9 ? 2 : 4; return g;
}
export const tilesNew = (rng: Rng = Math.random, n = 4) => tilesAdd(tilesAdd(Array(n * n).fill(0), rng), rng);
export const tilesOver = (grid: number[], n = 4) => (["up", "down", "left", "right"] as Dir[]).every((d) => !tilesSlide(grid, d, n).moved);

// ================================================================== Minesweeper
export interface Mines { w: number; h: number; mines: boolean[]; open: boolean[]; flag: boolean[]; state: "ready" | "play" | "won" | "lost"; boom: number | null }
export const MINE_LEVELS = { easy: { w: 9, h: 9, n: 10 }, normal: { w: 16, h: 16, n: 40 }, hard: { w: 24, h: 16, n: 70 } } as const;
export const minesNew = (w: number, h: number): Mines => ({ w, h, mines: Array(w * h).fill(false), open: Array(w * h).fill(false), flag: Array(w * h).fill(false), state: "ready", boom: null });
export function neighbours(i: number, w: number, h: number): number[] {
  const r = Math.floor(i / w), c = i % w, out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue; const rr = r + dr, cc = c + dc;
    if (rr >= 0 && rr < h && cc >= 0 && cc < w) out.push(rr * w + cc);
  }
  return out;
}
export const minesAround = (s: Mines, i: number) => neighbours(i, s.w, s.h).filter((k) => s.mines[k]).length;
/** Lays the mines after the first click – never on it or next to it, so the first click always opens an area. */
export function minesLay(s: Mines, n: number, safe: number, rng: Rng = Math.random): Mines {
  const keep = new Set([safe, ...neighbours(safe, s.w, s.h)]);
  const spots = shuffle(s.mines.map((_, i) => i).filter((i) => !keep.has(i)), rng).slice(0, n);
  const mines = Array(s.w * s.h).fill(false); spots.forEach((i) => { mines[i] = true; });
  return { ...s, mines, state: "play" };
}
export function minesOpen(s: Mines, i: number): Mines {
  if (s.state === "won" || s.state === "lost" || s.open[i] || s.flag[i]) return s;
  if (s.mines[i]) return { ...s, open: s.open.map((o, k) => o || s.mines[k]), state: "lost", boom: i };
  const open = [...s.open], stack = [i];
  while (stack.length) {
    const k = stack.pop()!; if (open[k]) continue; open[k] = true;
    if (minesAround(s, k) === 0) for (const nb of neighbours(k, s.w, s.h)) if (!open[nb] && !s.flag[nb]) stack.push(nb);
  }
  const won = open.every((o, k) => o || s.mines[k]);
  return { ...s, open, state: won ? "won" : "play", flag: won ? s.mines.slice() : s.flag };
}
/** Tapping an open number whose flags are all set opens the rest around it. */
export function minesChord(s: Mines, i: number): Mines {
  if (!s.open[i]) return s;
  const nb = neighbours(i, s.w, s.h);
  if (nb.filter((k) => s.flag[k]).length !== minesAround(s, i)) return s;
  return nb.reduce((acc, k) => minesOpen(acc, k), s);
}
export function minesFlag(s: Mines, i: number): Mines {
  if (s.open[i] || s.state === "won" || s.state === "lost") return s;
  const flag = [...s.flag]; flag[i] = !flag[i]; return { ...s, flag };
}

// ================================================================== Schere, Stein, Papier (+ Echse, Spock)
export type Hand = "rock" | "paper" | "scissors" | "lizard" | "spock";
export const HANDS_CLASSIC: Hand[] = ["rock", "paper", "scissors"];
export const HANDS_SPOCK: Hand[] = ["rock", "paper", "scissors", "lizard", "spock"];
const BEATS: Record<Hand, Hand[]> = { rock: ["scissors", "lizard"], paper: ["rock", "spock"], scissors: ["paper", "lizard"], lizard: ["spock", "paper"], spock: ["scissors", "rock"] };
export const rpsResult = (a: Hand, b: Hand): 1 | 0 | -1 => (a === b ? 0 : BEATS[a].includes(b) ? 1 : -1);
/** Online: each player first sends only a hash of the hand and a secret, and reveals both once the other has committed – so nobody can wait and react. */
export async function rpsCommit(hand: Hand, salt: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${hand}:${salt}`));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export const rpsVerify = async (hash: string, hand: Hand, salt: string) => (await rpsCommit(hand, salt)) === hash;

// ================================================================== Memory
export function memoryDeck<T>(symbols: T[], pairs: number, rng: Rng = Math.random): T[] {
  const pick = shuffle(symbols, rng).slice(0, pairs);
  return shuffle([...pick, ...pick], rng);
}

// ================================================================== Snake
export interface Snake { w: number; h: number; body: number[]; dir: Dir; food: number; alive: boolean; score: number; wrap: boolean }
const STEP: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const opposite = (a: Dir, b: Dir) => STEP[a][0] + STEP[b][0] === 0 && STEP[a][1] + STEP[b][1] === 0;
function placeFood(body: number[], w: number, h: number, rng: Rng): number {
  const taken = new Set(body), free = Array.from({ length: w * h }, (_, i) => i).filter((i) => !taken.has(i));
  return free.length ? free[Math.floor(rng() * free.length)] : -1;
}
export function snakeNew(w: number, h: number, wrap: boolean, rng: Rng = Math.random): Snake {
  const mid = Math.floor(h / 2) * w + Math.floor(w / 2), body = [mid, mid - 1, mid - 2];
  return { w, h, body, dir: "right", food: placeFood(body, w, h, rng), alive: true, score: 0, wrap };
}
export function snakeStep(s: Snake, dir: Dir, rng: Rng = Math.random): Snake {
  if (!s.alive) return s;
  const d = opposite(dir, s.dir) ? s.dir : dir;
  let x = (s.body[0] % s.w) + STEP[d][0], y = Math.floor(s.body[0] / s.w) + STEP[d][1];
  if (s.wrap) { x = (x + s.w) % s.w; y = (y + s.h) % s.h; } else if (x < 0 || y < 0 || x >= s.w || y >= s.h) return { ...s, dir: d, alive: false };
  const head = y * s.w + x, eats = head === s.food;
  const body = [head, ...(eats ? s.body : s.body.slice(0, -1))];
  if (body.indexOf(head, 1) !== -1) return { ...s, dir: d, alive: false };
  return { ...s, body, dir: d, food: eats ? placeFood(body, s.w, s.h, rng) : s.food, score: s.score + (eats ? 1 : 0) };
}

// ================================================================== flag quiz
// Flags: flag-icons (MIT, Panayiotis Lipiridis), web/public/flags. 196 countries grouped by continent.
export const FLAG_CODES: Record<"eu" | "as" | "af" | "na" | "sa" | "oc", string[]> = {
  as: ["af", "am", "az", "bh", "bd", "bt", "bn", "kh", "cn", "cy", "ge", "in", "id", "ir", "iq", "il", "jp", "jo", "kz", "kw", "kg", "la", "lb", "my", "mv", "mn", "mm", "np", "kp", "om", "pk", "ph", "qa", "sa", "sg", "kr", "lk", "ps", "sy", "tw", "tj", "th", "tl", "tm", "tr", "ae", "uz", "vn", "ye"],
  eu: ["al", "ad", "at", "by", "be", "ba", "bg", "hr", "cz", "dk", "ee", "fi", "fr", "de", "gr", "va", "hu", "is", "ie", "it", "lv", "li", "lt", "lu", "mt", "md", "mc", "me", "nl", "mk", "no", "pl", "pt", "ro", "ru", "sm", "rs", "sk", "si", "es", "se", "ch", "ua", "gb"],
  af: ["dz", "ao", "bj", "bw", "bf", "bi", "cv", "cm", "cf", "td", "km", "ci", "cd", "dj", "eg", "gq", "er", "sz", "et", "ga", "gm", "gh", "gn", "gw", "ke", "ls", "lr", "ly", "mg", "mw", "ml", "mr", "mu", "ma", "mz", "na", "ne", "ng", "cg", "rw", "st", "sn", "sc", "sl", "so", "za", "ss", "sd", "tz", "tg", "tn", "ug", "zm", "zw"],
  na: ["ag", "bs", "bb", "bz", "ca", "cr", "cu", "dm", "do", "sv", "gd", "gt", "ht", "hn", "jm", "mx", "ni", "pa", "kn", "lc", "vc", "tt", "us"],
  sa: ["ar", "bo", "br", "cl", "co", "ec", "gy", "py", "pe", "sr", "uy", "ve"],
  oc: ["au", "fm", "fj", "ki", "mh", "nr", "nz", "pw", "pg", "ws", "sb", "to", "tv", "vu"],
};
export type Region = keyof typeof FLAG_CODES | "all";
export const flagPool = (r: Region) => (r === "all" ? Object.values(FLAG_CODES).flat() : FLAG_CODES[r]);
export interface FlagQuestion { answer: string; options: string[] }
/** A question with `count` options; `avoid` keeps recent answers from coming again too soon. */
export function flagQuestion(pool: string[], rng: Rng = Math.random, count = 4, avoid: string[] = []): FlagQuestion {
  const fresh = pool.filter((c) => !avoid.includes(c));
  const from = fresh.length ? fresh : pool, answer = from[Math.floor(rng() * from.length)];
  const options = shuffle([answer, ...shuffle(pool.filter((c) => c !== answer), rng).slice(0, count - 1)], rng);
  return { answer, options };
}
/** Points for a right answer: faster answers and longer streaks count more. */
export const flagPoints = (ms: number, streak: number) => Math.round((100 + Math.max(0, 50 - Math.floor(ms / 200))) * (1 + Math.min(streak, 10) * 0.1));
