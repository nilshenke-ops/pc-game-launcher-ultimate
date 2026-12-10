// Rules of the second batch of mini games (3.80), free of React and the DOM so they can be tested:
// Reversi, Schiffe versenken, Sudoku, Kopfrechnen, Air-Hockey and Ziegelbrecher (brick breaker).
import { shuffle, type Rng } from "./minigames";

export type Lvl = "easy" | "normal" | "hard";

// ================================================================== Reversi
export const RV = 8;
export type RvCell = 0 | 1 | 2;
export interface Rv { cells: RvCell[]; turn: 1 | 2; over: boolean; last: number | null; flipped: number[]; passed: boolean }
const DIRS: [number, number][] = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
export function rvNew(): Rv {
  const cells: RvCell[] = Array(RV * RV).fill(0);
  cells[27] = 2; cells[36] = 2; cells[28] = 1; cells[35] = 1;
  return { cells, turn: 1, over: false, last: null, flipped: [], passed: false };
}
/** The stones that playing at `i` would turn over (empty when the move is not allowed). */
export function rvFlips(cells: RvCell[], i: number, p: 1 | 2): number[] {
  if (cells[i]) return [];
  const o = p === 1 ? 2 : 1, r0 = Math.floor(i / RV), c0 = i % RV, out: number[] = [];
  for (const [dr, dc] of DIRS) {
    const line: number[] = [];
    let r = r0 + dr, c = c0 + dc;
    while (r >= 0 && r < RV && c >= 0 && c < RV && cells[r * RV + c] === o) { line.push(r * RV + c); r += dr; c += dc; }
    if (line.length && r >= 0 && r < RV && c >= 0 && c < RV && cells[r * RV + c] === p) out.push(...line);
  }
  return out;
}
export const rvMovesFor = (cells: RvCell[], p: 1 | 2) => cells.flatMap((_, i) => (rvFlips(cells, i, p).length ? [i] : []));
export const rvMoves = (s: Rv) => (s.over ? [] : rvMovesFor(s.cells, s.turn));
export function rvPlay(s: Rv, i: number): Rv {
  if (s.over) return s;
  const flips = rvFlips(s.cells, i, s.turn);
  if (!flips.length) return s;
  const cells = [...s.cells]; cells[i] = s.turn; for (const f of flips) cells[f] = s.turn;
  const o = s.turn === 1 ? 2 : 1;
  if (rvMovesFor(cells, o).length) return { cells, turn: o, over: false, last: i, flipped: flips, passed: false };
  if (rvMovesFor(cells, s.turn).length) return { cells, turn: s.turn, over: false, last: i, flipped: flips, passed: true };
  return { cells, turn: o, over: true, last: i, flipped: flips, passed: false };
}
export const rvCount = (s: Rv) => ({ 1: s.cells.filter((c) => c === 1).length, 2: s.cells.filter((c) => c === 2).length });
export function rvWinner(s: Rv): 0 | 1 | 2 | 3 { if (!s.over) return 0; const n = rvCount(s); return n[1] > n[2] ? 1 : n[2] > n[1] ? 2 : 3; }
// classic position weights: corners are gold, the squares next to them are dangerous
const RW = [
  100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, 1, 1, 1, 1, -2, 10, 5, -2, 1, 0, 0, 1, -2, 5,
  5, -2, 1, 0, 0, 1, -2, 5, 10, -2, 1, 1, 1, 1, -2, 10, -20, -50, -2, -2, -2, -2, -50, -20, 100, -20, 10, 5, 5, 10, -20, 100,
];
function rvEval(cells: RvCell[], p: 1 | 2): number {
  const o = p === 1 ? 2 : 1; let pos = 0, mine = 0, theirs = 0;
  for (let i = 0; i < 64; i++) { if (cells[i] === p) { pos += RW[i]; mine++; } else if (cells[i] === o) { pos -= RW[i]; theirs++; } }
  if (mine + theirs > 52) return pos + (mine - theirs) * 8; // endgame: count stones
  return pos + (rvMovesFor(cells, p).length - rvMovesFor(cells, o).length) * 6;
}
function rvSearch(cells: RvCell[], p: 1 | 2, depth: number, a: number, b: number): number {
  const o = p === 1 ? 2 : 1, moves = rvMovesFor(cells, p).sort((x, y) => RW[y] - RW[x]); // good squares first → more pruning
  if (!moves.length) {
    if (!rvMovesFor(cells, o).length) { const d = cells.filter((c) => c === p).length - cells.filter((c) => c === o).length; return d * 10000; }
    return -rvSearch(cells, o, depth, -b, -a);
  }
  if (depth === 0) return rvEval(cells, p);
  let best = -Infinity;
  for (const m of moves) {
    const n = [...cells]; n[m] = p; for (const f of rvFlips(cells, m, p)) n[f] = p;
    best = Math.max(best, -rvSearch(n, o, depth - 1, -b, -a));
    a = Math.max(a, best); if (a >= b) break;
  }
  return best;
}
/** easy – mostly random, otherwise the move that flips the fewest stones; normal – picks the best-looking square
 * for this move only and slips now and then; hard – looks 4 half-moves ahead (corners, mobility, endgame count). */
export function rvAi(s: Rv, level: Lvl, rng: Rng = Math.random): number | null {
  const moves = rvMoves(s);
  if (!moves.length) return null;
  const pick = () => moves[Math.floor(rng() * moves.length)];
  if (level === "easy") {
    if (rng() < 0.75) return pick();
    return [...moves].sort((x, y) => rvFlips(s.cells, x, s.turn).length - rvFlips(s.cells, y, s.turn).length)[0];
  }
  if (level === "normal" && rng() < 0.2) return pick();
  const depth = level === "hard" ? 3 : 0, o = s.turn === 1 ? 2 : 1;
  let best = -Infinity, cand: number[] = [];
  for (const m of shuffle(moves, rng).sort((x, y) => RW[y] - RW[x])) {
    const n = [...s.cells]; n[m] = s.turn; for (const f of rvFlips(s.cells, m, s.turn)) n[f] = s.turn;
    const v = -rvSearch(n, o, depth, -Infinity, Infinity);
    if (v > best) { best = v; cand = [m]; } else if (v === best) cand.push(m);
  }
  return cand[0];
}

// ================================================================== Schiffe versenken
export const BS = 10;
export const FLEET = [5, 4, 3, 3, 2];
export type Ship = number[];
const nb8 = (i: number) => { const r = Math.floor(i / BS), c = i % BS, out: number[] = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if ((dr || dc) && rr >= 0 && rr < BS && cc >= 0 && cc < BS) out.push(rr * BS + cc); } return out; };
/** A random fleet: ships in a straight line, none overlapping or touching (not even at the corners). */
export function bsPlace(rng: Rng = Math.random): Ship[] {
  for (;;) {
    const taken = new Set<number>(), ships: Ship[] = [];
    let ok = true;
    for (const len of FLEET) {
      let placed = false;
      for (let tries = 0; tries < 200 && !placed; tries++) {
        const hor = rng() < 0.5, r = Math.floor(rng() * (hor ? BS : BS - len + 1)), c = Math.floor(rng() * (hor ? BS - len + 1 : BS));
        const cells = Array.from({ length: len }, (_, k) => (hor ? r * BS + c + k : (r + k) * BS + c));
        if (cells.some((x) => taken.has(x))) continue;
        ships.push(cells); for (const x of cells) { taken.add(x); for (const n of nb8(x)) taken.add(n); }
        placed = true;
      }
      if (!placed) { ok = false; break; }
    }
    if (ok) return ships;
  }
}
export function bsValid(ships: unknown): ships is Ship[] {
  if (!Array.isArray(ships) || ships.length !== FLEET.length) return false;
  const lens = ships.map((s) => (Array.isArray(s) ? s.length : 0)).sort((a, b) => b - a);
  if (lens.join() !== [...FLEET].sort((a, b) => b - a).join()) return false;
  const owner = new Map<number, number>();
  for (let k = 0; k < ships.length; k++) {
    const s = [...(ships[k] as number[])].sort((a, b) => a - b);
    if (s.some((x) => !Number.isInteger(x) || x < 0 || x >= BS * BS)) return false;
    const hor = s.every((x) => Math.floor(x / BS) === Math.floor(s[0] / BS)) && s.every((x, j) => x === s[0] + j);
    const ver = s.every((x, j) => x === s[0] + j * BS);
    if (!hor && !ver) return false;
    for (const x of s) { if (owner.has(x)) return false; owner.set(x, k); }
  }
  for (const [x, k] of owner) for (const n of nb8(x)) if (owner.has(n) && owner.get(n) !== k) return false;
  return true;
}
export interface ShotResult { hit: boolean; sunk: Ship | null; over: boolean }
/** `hits` = cells already shot on this board. */
export function bsShoot(ships: Ship[], shot: boolean[], i: number): ShotResult {
  const ship = ships.find((s) => s.includes(i)) ?? null;
  const all = [...shot]; all[i] = true;
  const sunk = ship && ship.every((x) => all[x]) ? ship : null;
  return { hit: !!ship, sunk, over: ships.every((s) => s.every((x) => all[x])) };
}
/** Cells around a sunk ship can't hold another ship – both players see them as water. */
export const bsAround = (ship: Ship) => [...new Set(ship.flatMap(nb8))].filter((x) => !ship.includes(x));
/** What the shooter knows about the other board: 0 unknown, 1 water, 2 hit, 3 sunk. */
export type Know = 0 | 1 | 2 | 3;
export function bsAi(know: Know[], level: Lvl, rng: Rng = Math.random): number {
  const free = know.flatMap((k, i) => (k === 0 ? [i] : []));
  if (level === "easy") return free[Math.floor(rng() * free.length)];
  const hits = know.flatMap((k, i) => (k === 2 ? [i] : []));
  if (hits.length) { // target mode: continue the line of open hits
    const rc = (i: number) => [Math.floor(i / BS), i % BS];
    let cand: number[] = [];
    if (hits.length > 1) {
      const [r0, c0] = rc(hits[0]), hor = hits.every((h) => rc(h)[0] === r0), ver = hits.every((h) => rc(h)[1] === c0);
      if (hor) { const cs = hits.map((h) => rc(h)[1]); cand = [r0 * BS + Math.min(...cs) - 1, r0 * BS + Math.max(...cs) + 1].filter((x, k) => (k === 0 ? Math.min(...cs) > 0 : Math.max(...cs) < BS - 1) && know[x] === 0); }
      else if (ver) { const rs = hits.map((h) => rc(h)[0]); cand = [(Math.min(...rs) - 1) * BS + c0, (Math.max(...rs) + 1) * BS + c0].filter((x, k) => (k === 0 ? Math.min(...rs) > 0 : Math.max(...rs) < BS - 1) && know[x] === 0); }
    }
    if (!cand.length) cand = hits.flatMap((h) => { const [r, c] = rc(h); return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && a < BS && b >= 0 && b < BS).map(([a, b]) => a * BS + b); }).filter((x) => know[x] === 0);
    if (cand.length) return cand[Math.floor(rng() * cand.length)];
  }
  // hunt mode: a checkerboard pattern is enough to find every ship of length 2+
  const smart = level === "hard" ? free.filter((i) => (Math.floor(i / BS) + (i % BS)) % 2 === 0) : free;
  const pool = smart.length ? smart : free;
  if (level === "hard") { // prefer cells where a ship could still fit in many ways
    const score = (i: number) => { let n = 0; const r = Math.floor(i / BS), c = i % BS;
      for (const [dr, dc] of [[0, 1], [1, 0]]) { let a = 0; for (let k = 1; k < 5; k++) { const rr = r - dr * k, cc = c - dc * k; if (rr < 0 || cc < 0 || know[rr * BS + cc] !== 0) break; a++; } let b = 0; for (let k = 1; k < 5; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr >= BS || cc >= BS || know[rr * BS + cc] !== 0) break; b++; } n += Math.min(a + b + 1, 5); }
      return n; };
    const top = Math.max(...pool.map(score)); const best = pool.filter((i) => score(i) === top);
    return best[Math.floor(rng() * best.length)];
  }
  return pool[Math.floor(rng() * pool.length)];
}

// ================================================================== Sudoku
export type Grid = number[]; // 81 cells, 0 = empty
const box = (i: number) => Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3);
export const sdPeers = (i: number) => { const r = Math.floor(i / 9), c = i % 9, b = box(i), out: number[] = []; for (let j = 0; j < 81; j++) if (j !== i && (Math.floor(j / 9) === r || j % 9 === c || box(j) === b)) out.push(j); return out; };
const PEERS = Array.from({ length: 81 }, (_, i) => sdPeers(i));
/** Counts solutions up to `limit` (and fills `out` with the first one). */
export function sdSolve(g: Grid, limit = 1, rng?: Rng, out?: Grid): number {
  const grid = [...g]; let count = 0;
  const go = (): boolean => {
    let best = -1, bestC: number[] = [];
    for (let i = 0; i < 81; i++) if (!grid[i]) {
      const used = new Set(PEERS[i].map((p) => grid[p]));
      const c = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !used.has(n));
      if (!c.length) return false;
      if (best < 0 || c.length < bestC.length) { best = i; bestC = c; if (c.length === 1) break; }
    }
    if (best < 0) { count++; if (out && count === 1) out.splice(0, 81, ...grid); return count >= limit; }
    for (const n of rng ? shuffle(bestC, rng) : bestC) { grid[best] = n; if (go()) return true; }
    grid[best] = 0; return false;
  };
  go(); return count;
}
export const SD_CLUES: Record<Lvl, number> = { easy: 40, normal: 32, hard: 26 };
export function sdGenerate(level: Lvl, rng: Rng = Math.random): { puzzle: Grid; solution: Grid } {
  const solution: Grid = Array(81).fill(0);
  sdSolve(Array(81).fill(0), 1, rng, solution);
  const puzzle = [...solution]; let clues = 81;
  for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k), rng)) {
    if (clues <= SD_CLUES[level]) break;
    const keep = puzzle[i]; puzzle[i] = 0;
    if (sdSolve(puzzle, 2) !== 1) puzzle[i] = keep; else clues--;
  }
  return { puzzle, solution };
}
export const sdConflicts = (g: Grid) => new Set(g.flatMap((v, i) => (v && PEERS[i].some((p) => g[p] === v) ? [i] : [])));

// ================================================================== Kopfrechnen
export interface MathTask { text: string; answer: number }
export function mathTask(level: Lvl, rng: Rng = Math.random): MathTask {
  const n = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1));
  const ops = level === "easy" ? ["+", "-"] : level === "normal" ? ["+", "-", "×", "÷"] : ["+", "-", "×", "÷", "mix"];
  const op = ops[Math.floor(rng() * ops.length)];
  if (op === "+") { const a = level === "easy" ? n(1, 20) : n(10, level === "hard" ? 999 : 99), b = level === "easy" ? n(1, 20) : n(10, level === "hard" ? 999 : 99); return { text: `${a} + ${b}`, answer: a + b }; }
  if (op === "-") { const a = level === "easy" ? n(5, 30) : n(20, level === "hard" ? 999 : 150), b = n(1, a); return { text: `${a} − ${b}`, answer: a - b }; }
  if (op === "×") { const a = n(2, level === "hard" ? 25 : 12), b = n(2, 12); return { text: `${a} × ${b}`, answer: a * b }; }
  if (op === "÷") { const b = n(2, 12), q = n(2, level === "hard" ? 25 : 12); return { text: `${b * q} ÷ ${b}`, answer: q }; }
  const a = n(2, 12), b = n(2, 12), c = n(1, 50); // a × b + c
  return rng() < 0.5 ? { text: `${a} × ${b} + ${c}`, answer: a * b + c } : { text: `${c + a * b} − ${a} × ${b}`, answer: c };
}

// ================================================================== Air-Hockey
// Field 100 × 160 (portrait), player 1 at the bottom, player 2 at the top. Goals are a gap in the short walls.
export const AH = { w: 100, h: 160, goal: 34, puckR: 4.2, padR: 7.5, maxV: 190, friction: 0.995, win: 7 };
export interface Vec { x: number; y: number }
export interface Ah { puck: Vec; v: Vec; p1: Vec; p2: Vec; v1: Vec; v2: Vec; score: [number, number]; serve: 1 | 2 }
export const ahNew = (serve: 1 | 2 = 1): Ah => ({ puck: { x: 50, y: serve === 1 ? 110 : 50 }, v: { x: 0, y: 0 }, p1: { x: 50, y: 142 }, p2: { x: 50, y: 18 }, v1: { x: 0, y: 0 }, v2: { x: 0, y: 0 }, score: [0, 0], serve });
/** Keeps a paddle on its own half. */
export function ahClampPad(p: Vec, who: 1 | 2): Vec {
  const r = AH.padR, x = Math.min(AH.w - r, Math.max(r, p.x));
  const y = who === 1 ? Math.min(AH.h - r, Math.max(AH.h / 2 + r, p.y)) : Math.min(AH.h / 2 - r, Math.max(r, p.y));
  return { x, y };
}
/** One physics step. Returns the new state and who scored (0 = nobody). */
export function ahStep(s: Ah, dt: number): { s: Ah; goal: 0 | 1 | 2; hit: boolean; wall: boolean } {
  let { x, y } = s.puck, { x: vx, y: vy } = s.v;
  let hit = false, wall = false;
  const steps = Math.max(1, Math.ceil((Math.hypot(vx, vy) * dt) / 2)); // sub-steps so a fast puck never tunnels
  for (let k = 0; k < steps; k++) {
    const d = dt / steps; x += vx * d; y += vy * d;
    const r = AH.puckR;
    if (x < r) { x = r; vx = Math.abs(vx); wall = true; } else if (x > AH.w - r) { x = AH.w - r; vx = -Math.abs(vx); wall = true; }
    const inGoal = Math.abs(x - AH.w / 2) < AH.goal / 2;
    if (y < r && !inGoal) { y = r; vy = Math.abs(vy); wall = true; } else if (y > AH.h - r && !inGoal) { y = AH.h - r; vy = -Math.abs(vy); wall = true; }
    if (y < -r) { const sc: [number, number] = [s.score[0] + 1, s.score[1]]; return { s: { ...ahNew(2), score: sc, p1: s.p1, p2: s.p2 }, goal: 1, hit, wall }; }
    if (y > AH.h + r) { const sc: [number, number] = [s.score[0], s.score[1] + 1]; return { s: { ...ahNew(1), score: sc, p1: s.p1, p2: s.p2 }, goal: 2, hit, wall }; }
    for (const [p, pv] of [[s.p1, s.v1], [s.p2, s.v2]] as [Vec, Vec][]) {
      const dx = x - p.x, dy = y - p.y, dist = Math.hypot(dx, dy), min = r + AH.padR;
      if (dist < min && dist > 0) {
        const nx = dx / dist, ny = dy / dist;
        x = p.x + nx * min; y = p.y + ny * min; // push the puck out of the paddle
        const rel = (vx - pv.x) * nx + (vy - pv.y) * ny;
        if (rel < 0) { vx -= 1.9 * rel * nx; vy -= 1.9 * rel * ny; hit = true; }
        // a paddle must never push the puck through the boards
        // and a puck squeezed against the boards squirts out along them, towards the middle of the table
        if (x < r || x > AH.w - r) { x = x < r ? r : AH.w - r; vx = (x < AH.w / 2 ? 1 : -1) * Math.max(25, Math.abs(vx)); vy += (y < AH.h / 2 ? 1 : -1) * 45; }
        if (Math.abs(x - AH.w / 2) >= AH.goal / 2 && (y < r || y > AH.h - r)) { y = y < r ? r : AH.h - r; vy = (y < AH.h / 2 ? 1 : -1) * Math.max(25, Math.abs(vy)); vx += (x < AH.w / 2 ? 1 : -1) * 45; }
        // still inside the paddle (pinned in a corner)? slide the puck along the boards until it is free
        if (Math.hypot(x - p.x, y - p.y) < min - 0.01) {
          const side = x <= r + 0.01 || x >= AH.w - r - 0.01;
          const along = (a: number, pa: number, other: number, lo: number, hi: number) => {
            const k = Math.sqrt(Math.max(0, min * min - other * other)) + 0.05, sg = Math.sign(a - pa) || 1;
            const n = pa + sg * k; return n < lo || n > hi ? pa - sg * k : n;
          };
          if (side) { y = along(y, p.y, x - p.x, r, AH.h - r); vy = Math.sign(y - p.y) * Math.max(40, Math.abs(vy)); }
          else { x = along(x, p.x, y - p.y, r, AH.w - r); vx = Math.sign(x - p.x) * Math.max(40, Math.abs(vx)); }
        }
      }
    }
    const sp = Math.hypot(vx, vy);
    if (sp > AH.maxV) { vx *= AH.maxV / sp; vy *= AH.maxV / sp; }
  }
  const f = Math.pow(AH.friction, dt * 60);
  return { s: { ...s, puck: { x, y }, v: { x: vx * f, y: vy * f } }, goal: 0, hit, wall };
}
/** How fast the computer's paddle may move (field units per second) – the main difference between the levels. */
export const AH_AI_SPEED: Record<Lvl, number> = { easy: 38, normal: 68, hard: 240 };
/** Where the computer (player 2, top) wants its paddle. Easy reacts late, aims sloppily and barely guards the goal,
 * normal guards decently, hard reads the puck's path and attacks hard. */
export function ahAiTarget(s: Ah, level: Lvl): Vec {
  const home = { x: 50, y: level === "hard" ? 24 : 18 };
  const coming = s.v.y < -5; // puck moves towards the computer
  // how close the puck must be before the computer reacts to it at all
  const react = level === "easy" ? AH.h * 0.3 : level === "normal" ? AH.h * 0.45 : AH.h;
  if (coming && s.puck.y > react) return ahClampPad({ x: 50 + Math.sin(s.puck.x / 7) * (level === "easy" ? 14 : 6), y: home.y }, 2);
  const inReach = s.puck.y < AH.h / 2 + (level === "hard" ? 6 : -6);
  // hard predicts where the puck will cross its defending line, the others just follow it
  const lookAhead = level === "hard" && coming ? Math.min(0.6, Math.max(0, (s.puck.y - home.y) / Math.max(1, -s.v.y))) : 0;
  let px = s.puck.x + s.v.x * lookAhead;
  while (px < 0 || px > AH.w) px = px < 0 ? -px : 2 * AH.w - px; // bounce off the side walls
  const slop = level === "easy" ? Math.sin(s.puck.y / 6) * 12 : level === "normal" ? Math.sin(s.puck.y / 8) * 8 : 0;
  let target: Vec;
  if (inReach && (level === "hard" || !coming || s.puck.y < (level === "easy" ? 30 : 42))) {
    // line up behind the puck (seen from the other goal), then strike through it towards that goal
    const aim = { x: 50 + slop * 1.5, y: AH.h + 10 }, ux0 = s.puck.x - aim.x, uy0 = s.puck.y - aim.y, ul = Math.hypot(ux0, uy0) || 1;
    const ux = ux0 / ul, uy = uy0 / ul, back = AH.puckR + AH.padR + 1.5;
    const behind = { x: s.puck.x + ux * back, y: s.puck.y + uy * back };
    const lined = Math.hypot(s.p2.x - behind.x, s.p2.y - behind.y) < (level === "hard" ? 5 : 3.5);
    const through = level === "hard" ? 14 : level === "normal" ? 8 : 4;
    target = lined || s.p2.y < s.puck.y - back * 0.8 && Math.abs(s.p2.x - behind.x) < 4 ? { x: s.puck.x - ux * through, y: s.puck.y - uy * through } : behind;
  } else {
    const guard = level === "easy" ? 0.25 : level === "normal" ? 0.55 : 0.85;
    target = { x: 50 + (px - 50) * guard + slop, y: home.y };
  }
  return ahClampPad(target, 2);
}

// ================================================================== Ziegelbrecher (brick breaker)
// Field 100 × 140, paddle at the bottom. Bricks have 1–3 hit points.
export const BK = { w: 100, h: 140, cols: 10, rowH: 5, top: 14, padW: 18, padH: 2.6, padY: 130, ballR: 1.5 };
export interface Bk { bricks: number[]; rows: number; ball: Vec; v: Vec; pad: number; padW: number; lives: number; score: number; level: number; stuck: boolean }
export function bkLevel(level: number): { bricks: number[]; rows: number } {
  const rows = Math.min(4 + level, 9);
  const bricks = Array.from({ length: rows * BK.cols }, (_, i) => {
    const r = Math.floor(i / BK.cols), c = i % BK.cols;
    const pat = level % 3 === 1 ? 1 : level % 3 === 2 ? (r + c) % 2 : Math.abs(c - 4.5) < r * 0.8 + 1 ? 1 : 0;
    if (!pat) return 0;
    return Math.min(3, 1 + Math.floor((rows - 1 - r) / 3) + (level > 3 ? 1 : 0));
  });
  return { bricks, rows };
}
export const bkNew = (level = 1, keep?: Pick<Bk, "lives" | "score">): Bk => ({ ...bkLevel(level), ball: { x: 50, y: BK.padY - 3 }, v: { x: 0, y: 0 }, pad: 50, padW: BK.padW, lives: keep?.lives ?? 3, score: keep?.score ?? 0, level, stuck: true });
export function bkLaunch(s: Bk): Bk { const sp = 62 + s.level * 5; return { ...s, stuck: false, v: { x: sp * 0.45, y: -sp * 0.9 } }; }
export function bkStep(s: Bk, dt: number): { s: Bk; broke: number; lost: boolean; cleared: boolean; bounced: boolean } {
  if (s.stuck) return { s: { ...s, ball: { x: s.pad, y: BK.padY - BK.ballR - 1 } }, broke: 0, lost: false, cleared: false, bounced: false };
  let { x, y } = s.ball, { x: vx, y: vy } = s.v; const bricks = [...s.bricks]; let broke = 0, score = s.score, bounced = false;
  const r = BK.ballR, bw = BK.w / BK.cols, steps = Math.max(1, Math.ceil(Math.hypot(vx, vy) * dt / 1.2));
  for (let k = 0; k < steps; k++) {
    const d = dt / steps; x += vx * d; y += vy * d;
    if (x < r) { x = r; vx = Math.abs(vx); bounced = true; } else if (x > BK.w - r) { x = BK.w - r; vx = -Math.abs(vx); bounced = true; }
    if (y < r) { y = r; vy = Math.abs(vy); bounced = true; }
    // paddle: the hit position steers the angle
    if (vy > 0 && y + r >= BK.padY && y + r <= BK.padY + BK.padH + 2 && Math.abs(x - s.pad) <= s.padW / 2 + r) {
      const off = Math.max(-1, Math.min(1, (x - s.pad) / (s.padW / 2))), sp = Math.hypot(vx, vy);
      const ang = off * 1.05; vx = sp * Math.sin(ang); vy = -sp * Math.cos(ang); y = BK.padY - r; bounced = true;
    }
    // bricks
    const row = Math.floor((y - BK.top) / BK.rowH), col = Math.floor(x / bw);
    if (row >= 0 && row < s.rows && col >= 0 && col < BK.cols) {
      const i = row * BK.cols + col;
      if (bricks[i] > 0) {
        bricks[i]--; broke++; score += bricks[i] === 0 ? 10 * s.level : 2;
        const cx = col * bw + bw / 2, cy = BK.top + row * BK.rowH + BK.rowH / 2;
        if (Math.abs(x - cx) / bw > Math.abs(y - cy) / BK.rowH) vx = -vx; else vy = -vy;
        x += vx * d; y += vy * d;
      }
    }
    if (y > BK.h + r) {
      const lives = s.lives - 1;
      return { s: { ...s, bricks, score, lives, stuck: true, v: { x: 0, y: 0 }, ball: { x: s.pad, y: BK.padY - 3 } }, broke, lost: true, cleared: false, bounced };
    }
  }
  return { s: { ...s, bricks, score, ball: { x, y }, v: { x: vx, y: vy } }, broke, lost: false, cleared: bricks.every((b) => b === 0), bounced };
}
