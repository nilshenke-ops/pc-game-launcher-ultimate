// Board games (3.83): Schach, Dame and Mühle. Pure logic without React, so the rules and the computer
// players are tested in minigames3.test.ts.
import type { Rng } from "./minigames";
import type { Lvl } from "./minigames2";

const pick = <T,>(a: T[], rng: Rng): T => a[Math.floor(rng() * a.length)];

// ================================================================== Schach (chess)
// Board: 64 chars, index 0 = a8 (top left from White's side), 63 = h1. Upper case = White (PNBRQK), lower case
// = Black, "." = empty.
export type Side = "w" | "b";
export type Promo = "q" | "r" | "b" | "n";
export interface ChMove { from: number; to: number; promo?: Promo }
export type ChEnd = { winner: Side | "draw"; why: "mate" | "stalemate" | "repetition" | "fifty" | "material" | "resign" | "time" };
export interface Chess {
  b: string[]; turn: Side; castle: string; ep: number; half: number; full: number;
  last: ChMove | null; keys: string[]; san: string[]; over: ChEnd | null;
}
const START = "rnbqkbnr" + "pppppppp" + "........".repeat(4) + "PPPPPPPP" + "RNBQKBNR";
export const sqName = (i: number) => "abcdefgh"[i & 7] + String(8 - (i >> 3));
export const sqIndex = (n: string) => (8 - Number(n[1])) * 8 + "abcdefgh".indexOf(n[0]);
const white = (p: string) => p >= "A" && p <= "Z";
const sideOf = (p: string): Side | null => (p === "." ? null : white(p) ? "w" : "b");
const other = (s: Side): Side => (s === "w" ? "b" : "w");
const key = (s: Pick<Chess, "b" | "turn" | "castle" | "ep">) => `${s.b.join("")}${s.turn}${s.castle}${s.ep}`;
export function chNew(): Chess {
  const s: Chess = { b: START.split(""), turn: "w", castle: "KQkq", ep: -1, half: 0, full: 1, last: null, keys: [], san: [], over: null };
  s.keys = [key(s)];
  return s;
}
const N8 = [-17, -15, -10, -6, 6, 10, 15, 17], KD = [-9, -8, -7, -1, 1, 7, 8, 9];
const onBoard = (from: number, to: number, maxStep: number) => to >= 0 && to < 64 && Math.abs((to & 7) - (from & 7)) <= maxStep;
/** Is square `sq` attacked by side `by`? */
export function chAttacked(b: string[], sq: number, by: Side): boolean {
  const up = by === "w" ? 1 : -1; // white pawns attack upwards (towards lower indices)
  for (const d of [7, 9]) { const f = sq + up * d; if (onBoard(sq, f, 1) && b[f] === (by === "w" ? "P" : "p")) return true; }
  for (const d of N8) { const f = sq + d; if (onBoard(sq, f, 2) && b[f] === (by === "w" ? "N" : "n")) return true; }
  for (const d of KD) { const f = sq + d; if (onBoard(sq, f, 1) && b[f] === (by === "w" ? "K" : "k")) return true; }
  const slide = (dirs: number[], pieces: string) => {
    for (const d of dirs) {
      let f = sq;
      for (;;) {
        const n = f + d; if (!onBoard(f, n, 1)) break; f = n;
        const p = b[f]; if (p === ".") continue;
        if (sideOf(p) === by && pieces.includes(p.toLowerCase())) return true;
        break;
      }
    }
    return false;
  };
  return slide([-8, 8, -1, 1], "rq") || slide([-9, -7, 7, 9], "bq");
}
const kingSq = (b: string[], s: Side) => b.indexOf(s === "w" ? "K" : "k");
export const chInCheck = (s: Chess) => chAttacked(s.b, kingSq(s.b, s.turn), other(s.turn));

function pseudo(s: Chess): ChMove[] {
  const { b, turn } = s, out: ChMove[] = [];
  const add = (from: number, to: number) => {
    if ((b[from] === "P" && to < 8) || (b[from] === "p" && to >= 56)) for (const promo of ["q", "r", "b", "n"] as Promo[]) out.push({ from, to, promo });
    else out.push({ from, to });
  };
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (sideOf(p) !== turn) continue;
    const t = p.toLowerCase();
    if (t === "p") {
      const dir = turn === "w" ? -8 : 8, startRow = turn === "w" ? 6 : 1, one = i + dir;
      if (one >= 0 && one < 64 && b[one] === ".") { add(i, one); if (i >> 3 === startRow && b[one + dir] === ".") add(i, one + dir); }
      for (const dc of [-1, 1]) {
        const to = one + dc; if (!onBoard(i, to, 1) || (to >> 3) !== (one >> 3)) continue;
        if ((b[to] !== "." && sideOf(b[to]) !== turn) || to === s.ep) add(i, to);
      }
    } else if (t === "n" || t === "k") {
      for (const d of t === "n" ? N8 : KD) { const to = i + d; if (onBoard(i, to, t === "n" ? 2 : 1) && sideOf(b[to]) !== turn) add(i, to); }
      if (t === "k") { // castling: king and rook unmoved, squares between empty, king not in or through check
        const row = turn === "w" ? 56 : 0, them = other(turn), K = turn === "w" ? "K" : "k", Q = turn === "w" ? "Q" : "q";
        if (i === row + 4 && !chAttacked(b, i, them)) {
          if (s.castle.includes(K) && b[row + 5] === "." && b[row + 6] === "." && b[row + 7] === (turn === "w" ? "R" : "r") && !chAttacked(b, row + 5, them) && !chAttacked(b, row + 6, them)) out.push({ from: i, to: row + 6 });
          if (s.castle.includes(Q) && b[row + 3] === "." && b[row + 2] === "." && b[row + 1] === "." && b[row] === (turn === "w" ? "R" : "r") && !chAttacked(b, row + 3, them) && !chAttacked(b, row + 2, them)) out.push({ from: i, to: row + 2 });
        }
      }
    } else {
      const dirs = t === "r" ? [-8, 8, -1, 1] : t === "b" ? [-9, -7, 7, 9] : KD;
      for (const d of dirs) {
        let f = i;
        for (;;) {
          const n = f + d; if (!onBoard(f, n, 1)) break; f = n;
          if (b[f] === ".") { out.push({ from: i, to: f }); continue; }
          if (sideOf(b[f]) !== turn) out.push({ from: i, to: f });
          break;
        }
      }
    }
  }
  return out;
}
/** Board after a move (no legality check, no game-end detection) – also used by the search. */
function play(s: Chess, m: ChMove): Chess {
  const b = s.b.slice(), p = b[m.from], t = p.toLowerCase(), cap = b[m.to] !== "." || (t === "p" && m.to === s.ep);
  b[m.to] = m.promo ? (s.turn === "w" ? m.promo.toUpperCase() : m.promo) : p; b[m.from] = ".";
  if (t === "p" && m.to === s.ep) b[m.to + (s.turn === "w" ? 8 : -8)] = ".";
  if (t === "k" && Math.abs(m.to - m.from) === 2) { // move the rook as well
    const row = m.from & ~7, kingSide = m.to > m.from;
    b[row + (kingSide ? 5 : 3)] = b[row + (kingSide ? 7 : 0)]; b[row + (kingSide ? 7 : 0)] = ".";
  }
  let castle = s.castle;
  const strip = (sq: number) => { castle = castle.replace(sq === 63 ? "K" : sq === 56 ? "Q" : sq === 7 ? "k" : sq === 0 ? "q" : "_", ""); };
  if (p === "K") castle = castle.replace(/[KQ]/g, ""); if (p === "k") castle = castle.replace(/[kq]/g, "");
  strip(m.from); strip(m.to);
  const ep = t === "p" && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : -1;
  return { ...s, b, turn: other(s.turn), castle, ep, half: t === "p" || cap ? 0 : s.half + 1, full: s.full + (s.turn === "b" ? 1 : 0), last: m };
}
export function chMoves(s: Chess): ChMove[] {
  if (s.over) return [];
  return pseudo(s).filter((m) => { const n = play(s, m); return !chAttacked(n.b, kingSq(n.b, s.turn), n.turn); });
}
function insufficient(b: string[]) {
  const rest = b.filter((p) => p !== "." && p.toLowerCase() !== "k");
  if (rest.length === 0) return true;
  if (rest.length === 1 && "nNbB".includes(rest[0])) return true;
  return false;
}
/** Standard notation of a move in position s, e.g. "Nf3", "exd5", "O-O", "e8=Q+". */
export function chSan(s: Chess, m: ChMove): string {
  const p = s.b[m.from], t = p.toLowerCase();
  let out: string;
  if (t === "k" && Math.abs(m.to - m.from) === 2) out = m.to > m.from ? "O-O" : "O-O-O";
  else {
    const cap = s.b[m.to] !== "." || (t === "p" && m.to === s.ep);
    if (t === "p") out = (cap ? `${sqName(m.from)[0]}x` : "") + sqName(m.to) + (m.promo ? `=${m.promo.toUpperCase()}` : "");
    else {
      const rivals = chMoves(s).filter((o) => o.to === m.to && o.from !== m.from && s.b[o.from] === p);
      let dis = "";
      if (rivals.length) {
        const f = sqName(m.from);
        dis = rivals.every((o) => sqName(o.from)[0] !== f[0]) ? f[0] : rivals.every((o) => sqName(o.from)[1] !== f[1]) ? f[1] : f;
      }
      out = t.toUpperCase() + dis + (cap ? "x" : "") + sqName(m.to);
    }
  }
  const n = play(s, m), check = chAttacked(n.b, kingSq(n.b, n.turn), s.turn);
  if (check) out += chMoves({ ...n, over: null }).length ? "+" : "#";
  return out;
}
/** Makes a legal move and detects the end of the game. */
export function chPlay(s: Chess, m: ChMove): Chess {
  const san = chSan(s, m);
  const n = play(s, m);
  const k = key(n);
  const r: Chess = { ...n, keys: [...s.keys, k], san: [...s.san, san], over: null };
  const legal = chMoves(r);
  if (!legal.length) r.over = chAttacked(r.b, kingSq(r.b, r.turn), s.turn) ? { winner: s.turn, why: "mate" } : { winner: "draw", why: "stalemate" };
  else if (r.keys.filter((x) => x === k).length >= 3) r.over = { winner: "draw", why: "repetition" };
  else if (r.half >= 100) r.over = { winner: "draw", why: "fifty" };
  else if (insufficient(r.b)) r.over = { winner: "draw", why: "material" };
  return r;
}
/** The position in FEN notation (for the analysis board on lichess.org). */
export function chFen(s: Chess): string {
  const rows: string[] = [];
  for (let r = 0; r < 8; r++) {
    let row = "", empty = 0;
    for (let c = 0; c < 8; c++) { const p = s.b[r * 8 + c]; if (p === ".") empty++; else { if (empty) row += empty; empty = 0; row += p; } }
    rows.push(row + (empty || ""));
  }
  return `${rows.join("/")} ${s.turn} ${s.castle || "-"} ${s.ep >= 0 ? sqName(s.ep) : "-"} ${s.half} ${s.full}`;
}
export const chResign = (s: Chess, who: Side): Chess => ({ ...s, over: { winner: other(who), why: "resign" } });
/** Captured pieces (by the side that took them), from the material missing on the board. */
export function chCaptured(s: Chess): { w: string[]; b: string[] } {
  const full: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const count = (c: string) => s.b.filter((p) => p === c).length;
  const res = { w: [] as string[], b: [] as string[] };
  for (const t of ["q", "r", "b", "n", "p"]) {
    for (let k = count(t); k < full[t]; k++) res.w.push(t); // black pieces White has taken
    for (let k = count(t.toUpperCase()); k < full[t]; k++) res.b.push(t.toUpperCase());
  }
  return res;
}
export const chValid = (s: unknown): s is Chess => {
  const c = s as Chess;
  return !!c && Array.isArray(c.b) && c.b.length === 64 && c.b.every((p) => typeof p === "string" && /^[.pnbrqkPNBRQK]$/.test(p)) && (c.turn === "w" || c.turn === "b")
    && typeof c.castle === "string" && Number.isInteger(c.ep) && Array.isArray(c.keys) && Array.isArray(c.san) && c.b.filter((p) => p === "K").length === 1 && c.b.filter((p) => p === "k").length === 1;
};

// ---------- the computer player: alpha-beta with material, piece-square tables and capture search
const VAL: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// piece-square tables from White's view (index 0 = a8)
const PST: Record<string, number[]> = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  e: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
};
/** Score from White's view in centipawns. */
export function chEval(b: string[]): number {
  let mat = 0, score = 0;
  for (const p of b) if (p !== "." && p.toLowerCase() !== "p" && p.toLowerCase() !== "k") mat += VAL[p.toLowerCase()];
  const endgame = mat <= 2600;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (p === ".") continue;
    const t = p.toLowerCase(), table = PST[t === "k" && endgame ? "e" : t];
    if (white(p)) score += VAL[t] + table[i]; else score -= VAL[t] + table[(7 - (i >> 3)) * 8 + (i & 7)];
  }
  return score;
}
const order = (s: Chess, ms: ChMove[]) => ms.map((m) => ({ m, k: (s.b[m.to] !== "." ? 10 * VAL[s.b[m.to].toLowerCase()] - VAL[s.b[m.from].toLowerCase()] + 1000 : 0) + (m.promo === "q" ? 800 : 0) }))
  .sort((a, b) => b.k - a.k).map((x) => x.m);
interface Search { nodes: number; limit: number; deadline: number; stop: boolean }
function quiet(s: Chess, alpha: number, beta: number, sign: number, ctx: Search, depth = 0): number {
  const stand = sign * chEval(s.b);
  if (stand >= beta || depth > 6) return stand;
  if (stand > alpha) alpha = stand;
  for (const m of order(s, pseudo(s).filter((x) => s.b[x.to] !== "." || x.promo === "q"))) {
    if (s.b[m.to].toLowerCase() === "k") return 50000;
    const n = play(s, m);
    if (chAttacked(n.b, kingSq(n.b, s.turn), n.turn)) continue;
    ctx.nodes++;
    const v = -quiet(n, -beta, -alpha, -sign, ctx, depth + 1);
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
  }
  return alpha;
}
function negamax(s: Chess, depth: number, alpha: number, beta: number, sign: number, ctx: Search, ply: number, qs: boolean): number {
  if ((++ctx.nodes & 1023) === 0 && (ctx.nodes > ctx.limit || Date.now() > ctx.deadline)) ctx.stop = true;
  if (ctx.stop) return 0;
  if (depth <= 0) return qs ? quiet(s, alpha, beta, sign, ctx) : sign * chEval(s.b);
  const ms = order(s, pseudo(s));
  let best = -Infinity, any = false;
  for (const m of ms) {
    const n = play(s, m);
    if (chAttacked(n.b, kingSq(n.b, s.turn), n.turn)) continue;
    any = true;
    const v = -negamax(n, depth - 1, -beta, -alpha, -sign, ctx, ply + 1, qs);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  if (!any) return chAttacked(s.b, kingSq(s.b, s.turn), other(s.turn)) ? -100000 + ply : 0; // mate is bad, the sooner the worse
  return best;
}
/** The computer's move. Easy: one move deep and often careless, normal: 2 moves deep with capture search,
 * hard: up to 4 moves deep (iterative deepening, time limit) with capture search. */
export function chAi(s: Chess, level: Lvl, rng: Rng = Math.random, budgetMs = 1500): ChMove | null {
  const legal = chMoves(s);
  if (!legal.length) return null;
  const sign = s.turn === "w" ? 1 : -1;
  if (level === "easy") {
    if (rng() < 0.35) return pick(legal, rng);
    const scored = legal.map((m) => ({ m, v: sign * chEval(play(s, m).b) + rng() * 120 }));
    scored.sort((a, b) => b.v - a.v);
    return scored[0].m;
  }
  const maxDepth = level === "normal" ? 2 : 4;
  const ctx: Search = { nodes: 0, limit: level === "normal" ? 60_000 : 400_000, deadline: Date.now() + (level === "normal" ? budgetMs / 2 : budgetMs), stop: false };
  let bestMoves = legal.slice(0, 1), ordered = order(s, legal);
  for (let depth = 1; depth <= maxDepth; depth++) {
    const scores: { m: ChMove; v: number }[] = [];
    let alpha = -Infinity;
    for (const m of ordered) {
      // normal needs exact scores (it picks among nearly equal moves), hard only needs the best one
      const v = -negamax(play(s, m), depth - 1, -Infinity, level === "normal" ? Infinity : -alpha + 1, -sign, ctx, 1, true);
      if (ctx.stop) break;
      scores.push({ m, v }); if (v > alpha) alpha = v;
    }
    if (ctx.stop && scores.length < ordered.length) break; // keep the result of the last full depth
    const top = Math.max(...scores.map((x) => x.v));
    const slack = level === "normal" ? 25 : 0; // normal picks among nearly equal moves, so it is not always the same game
    bestMoves = scores.filter((x) => x.v >= top - slack).map((x) => x.m);
    ordered = scores.sort((a, b) => b.v - a.v).map((x) => x.m);
    if (top > 90000) break; // mate found
  }
  return pick(bestMoves, rng);
}

export interface ChScore { cp: number; mate: number | null; best: ChMove | null; depth: number }
/** Evaluation of a position for the analysis on this device: iterative deepening up to `maxDepth` with capture
 * search. The score is from White's view; `mate` counts moves (positive = White mates). Much weaker than Stockfish. */
export function chAnalyse(s: Chess, budgetMs = 250, maxDepth = 4): ChScore {
  const legal = chMoves(s);
  if (!legal.length) {
    const mated = chAttacked(s.b, kingSq(s.b, s.turn), other(s.turn));
    return { cp: mated ? (s.turn === "w" ? -100000 : 100000) : 0, mate: mated ? 0 : null, best: null, depth: 0 };
  }
  const sign = s.turn === "w" ? 1 : -1;
  const ctx: Search = { nodes: 0, limit: 2_000_000, deadline: Date.now() + budgetMs, stop: false };
  let best = legal[0], bestV = sign * chEval(s.b), done = 0, ordered = order(s, legal);
  for (let depth = 1; depth <= maxDepth; depth++) {
    const scores: { m: ChMove; v: number }[] = [];
    let alpha = -Infinity;
    for (const m of ordered) {
      const v = -negamax(play(s, m), depth - 1, -Infinity, -alpha, -sign, ctx, 1, true);
      if (ctx.stop) break;
      scores.push({ m, v }); if (v > alpha) alpha = v;
    }
    if (ctx.stop && scores.length < ordered.length) break;
    scores.sort((a, b) => b.v - a.v);
    best = scores[0].m; bestV = scores[0].v; done = depth;
    ordered = scores.map((x) => x.m);
    if (Math.abs(bestV) > 90000) break;
  }
  const white = sign * bestV;
  const mate = Math.abs(white) > 90000 ? Math.sign(white) * Math.ceil((100000 - Math.abs(white)) / 2) : null;
  return { cp: white, mate, best, depth: done };
}

// ================================================================== Dame (draughts, German rules)
// 8×8, only dark squares are used. 1 = white man, 2 = black man, 3 = white king (Dame), 4 = black king, 0 = empty.
// White starts at the bottom and moves up. Capturing is compulsory; men capture forwards and backwards, kings fly
// over any distance. A man becomes a king when a move ends on the far row.
export type DmCell = 0 | 1 | 2 | 3 | 4;
export interface DmMove { from: number; path: number[]; caps: number[] }
export interface Dame { b: DmCell[]; turn: 1 | 2; quiet: number; last: DmMove | null; over: null | { winner: 1 | 2 | 3 } }
export const dmDark = (i: number) => ((i >> 3) + (i & 7)) % 2 === 1;
export function dmNew(): Dame {
  const b: DmCell[] = Array.from({ length: 64 }, (_, i) => (!dmDark(i) ? 0 : i < 24 ? 2 : i >= 40 ? 1 : 0));
  return { b, turn: 1, quiet: 0, last: null, over: null };
}
const dmOwner = (c: DmCell) => (c === 1 || c === 3 ? 1 : c === 2 || c === 4 ? 2 : 0);
const dmKing = (c: DmCell) => c >= 3;
const DIAG = [-9, -7, 7, 9];
const diagOk = (from: number, to: number) => to >= 0 && to < 64 && Math.abs((to & 7) - (from & 7)) === 1;
function dmCaptures(b: DmCell[], from: number, piece: DmCell, taken: number[]): DmMove[] {
  const me = dmOwner(piece), out: DmMove[] = [];
  for (const d of DIAG) {
    if (dmKing(piece)) {
      let f = from, enemy = -1;
      for (;;) {
        const n = f + d; if (!diagOk(f, n)) break; f = n;
        if (b[f] === 0) { if (enemy >= 0) { // may land on any free square behind the captured piece
          const nb = b.slice(); nb[from] = 0; nb[f] = piece;
          const more = dmCaptures(nb, f, piece, [...taken, enemy]);
          if (more.length) for (const m of more) out.push({ from, path: [f, ...m.path], caps: [enemy, ...m.caps] });
          else out.push({ from, path: [f], caps: [enemy] });
        } continue; }
        if (dmOwner(b[f]) === me || taken.includes(f) || enemy >= 0) break;
        enemy = f;
      }
    } else {
      const mid = from + d, to = mid + d;
      if (!diagOk(from, mid) || !diagOk(mid, to)) continue;
      if (dmOwner(b[mid]) !== 3 - me || taken.includes(mid) || b[to] !== 0) continue;
      const nb = b.slice(); nb[from] = 0; nb[to] = piece;
      const more = dmCaptures(nb, to, piece, [...taken, mid]);
      if (more.length) for (const m of more) out.push({ from, path: [to, ...m.path], caps: [mid, ...m.caps] });
      else out.push({ from, path: [to], caps: [mid] });
    }
  }
  return out;
}
export function dmMoves(s: Dame): DmMove[] {
  if (s.over) return [];
  const caps: DmMove[] = [], steps: DmMove[] = [];
  for (let i = 0; i < 64; i++) {
    const c = s.b[i]; if (dmOwner(c) !== s.turn) continue;
    caps.push(...dmCaptures(s.b, i, c, []));
    if (caps.length) continue;
    for (const d of DIAG) {
      if (!dmKing(c) && (s.turn === 1 ? d > 0 : d < 0)) continue; // men step forwards only
      let f = i;
      for (;;) {
        const n = f + d; if (!diagOk(f, n) || s.b[n] !== 0) break; f = n;
        steps.push({ from: i, path: [f], caps: [] });
        if (!dmKing(c)) break;
      }
    }
  }
  return caps.length ? caps : steps;
}
export function dmPlay(s: Dame, m: DmMove): Dame {
  const b = s.b.slice(), piece = b[m.from], to = m.path[m.path.length - 1];
  b[m.from] = 0; for (const c of m.caps) b[c] = 0;
  const crown = !dmKing(piece) && (s.turn === 1 ? to < 8 : to >= 56);
  b[to] = (crown ? piece + 2 : piece) as DmCell;
  const quiet = m.caps.length || !dmKing(piece) ? 0 : s.quiet + 1;
  const n: Dame = { b, turn: s.turn === 1 ? 2 : 1, quiet, last: m, over: null };
  if (!dmMoves(n).length) n.over = { winner: s.turn };
  else if (quiet >= 30) n.over = { winner: 3 }; // 15 king moves each without a capture → draw
  return n;
}
export const dmCount = (s: Dame) => ({ 1: s.b.filter((c) => dmOwner(c) === 1).length, 2: s.b.filter((c) => dmOwner(c) === 2).length });
export const dmValid = (s: unknown): s is Dame => { const d = s as Dame; return !!d && Array.isArray(d.b) && d.b.length === 64 && d.b.every((c) => [0, 1, 2, 3, 4].includes(c)) && (d.turn === 1 || d.turn === 2); };
function dmEval(b: DmCell[]): number { // from White's view
  let v = 0;
  for (let i = 0; i < 64; i++) {
    const c = b[i]; if (!c) continue;
    const row = i >> 3, center = 3.5 - Math.abs(3.5 - (i & 7));
    if (c === 1) v += 100 + (7 - row) * 4 + center * 2; else if (c === 2) v -= 100 + row * 4 + center * 2;
    else if (c === 3) v += 300; else v -= 300;
  }
  return v;
}
function dmSearch(s: Dame, depth: number, alpha: number, beta: number, ctx: { nodes: number }): number {
  ctx.nodes++;
  const sign = s.turn === 1 ? 1 : -1;
  if (s.over) return s.over.winner === 3 ? 0 : -100000 - depth;
  if (depth <= 0 || ctx.nodes > 200_000) return sign * dmEval(s.b);
  let best = -Infinity;
  const ms = dmMoves(s).sort((a, b) => b.caps.length - a.caps.length);
  for (const m of ms) {
    const v = -dmSearch(dmPlay(s, m), depth - (ms.length === 1 ? 0 : 1), -beta, -alpha, ctx);
    if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
  }
  return best;
}
export function dmAi(s: Dame, level: Lvl, rng: Rng = Math.random): DmMove | null {
  const ms = dmMoves(s);
  if (!ms.length) return null;
  if (level === "easy" && rng() < 0.45) return pick(ms, rng);
  const depth = level === "easy" ? 1 : level === "normal" ? 4 : 7, ctx = { nodes: 0 };
  const scored = ms.map((m) => ({ m, v: -dmSearch(dmPlay(s, m), depth - 1, -Infinity, Infinity, ctx) + (level === "easy" ? rng() * 60 : 0) }));
  const top = Math.max(...scored.map((x) => x.v));
  return pick(scored.filter((x) => x.v === top).map((x) => x.m), rng);
}

// ================================================================== Mühle (nine men's morris)
// 24 points: 0–7 outer ring, 8–15 middle ring, 16–23 inner ring, clockwise from the top left corner.
export const ML_POS: [number, number][] = [];
for (const [r, off] of [[3, 0], [2, 1], [1, 2]] as const) {
  const lo = off, hi = 6 - off, mid = 3;
  ML_POS.push([lo, lo], [mid, lo], [hi, lo], [hi, mid], [hi, hi], [mid, hi], [lo, hi], [lo, mid]); void r;
}
const ringAdj = (i: number) => { const base = i - (i % 8); return [base + ((i % 8) + 1) % 8, base + ((i % 8) + 7) % 8]; };
export const ML_ADJ: number[][] = Array.from({ length: 24 }, (_, i) => {
  const a = ringAdj(i);
  if (i % 2 === 1) { if (i < 8) a.push(i + 8); else if (i < 16) a.push(i - 8, i + 8); else a.push(i - 8); } // the spokes
  return a;
});
export const ML_MILLS: number[][] = [];
for (let ring = 0; ring < 3; ring++) for (let k = 0; k < 4; k++) { const b = ring * 8 + k * 2; ML_MILLS.push([b, b + 1, ring * 8 + ((k * 2 + 2) % 8)]); }
for (const k of [1, 3, 5, 7]) ML_MILLS.push([k, k + 8, k + 16]);
export interface MlMove { from: number | null; to: number; take: number | null }
export interface Muehle { b: (0 | 1 | 2)[]; turn: 1 | 2; hand: [number, number]; quiet: number; last: MlMove | null; over: null | { winner: 1 | 2 | 3 } }
export const mlNew = (): Muehle => ({ b: Array(24).fill(0), turn: 1, hand: [9, 9], quiet: 0, last: null, over: null });
const inMill = (b: (0 | 1 | 2)[], i: number) => b[i] !== 0 && ML_MILLS.some((m) => m.includes(i) && m.every((x) => b[x] === b[i]));
export const mlOnBoard = (s: Muehle, p: 1 | 2) => s.b.filter((c) => c === p).length;
export const mlInMill = inMill;
/** All moves; a move that closes a mill comes once per stone that may then be taken. */
export function mlMoves(s: Muehle): MlMove[] {
  if (s.over) return [];
  const me = s.turn, them = me === 1 ? 2 : 1, out: MlMove[] = [];
  const takes = (b: (0 | 1 | 2)[]) => {
    const theirs = b.flatMap((c, i) => (c === them ? [i] : []));
    const free = theirs.filter((i) => !inMill(b, i));
    return free.length ? free : theirs;
  };
  const add = (from: number | null, to: number) => {
    const b = s.b.slice(); if (from !== null) b[from] = 0; b[to] = me;
    if (inMill(b, to)) for (const t of takes(b)) out.push({ from, to, take: t }); else out.push({ from, to, take: null });
  };
  if (s.hand[me - 1] > 0) { for (let i = 0; i < 24; i++) if (!s.b[i]) add(null, i); return out; }
  const fly = mlOnBoard(s, me) === 3;
  for (let i = 0; i < 24; i++) {
    if (s.b[i] !== me) continue;
    for (const to of fly ? s.b.flatMap((c, k) => (c ? [] : [k])) : ML_ADJ[i].filter((k) => !s.b[k])) add(i, to);
  }
  return out;
}
export function mlPlay(s: Muehle, m: MlMove): Muehle {
  const b = s.b.slice(), me = s.turn, them = me === 1 ? 2 : 1;
  if (m.from !== null) b[m.from] = 0; b[m.to] = me; if (m.take !== null) b[m.take] = 0;
  const hand: [number, number] = [...s.hand]; if (m.from === null) hand[me - 1]--;
  const n: Muehle = { b, turn: them, hand, quiet: m.take !== null || m.from === null ? 0 : s.quiet + 1, last: m, over: null };
  if (hand[them - 1] === 0 && mlOnBoard(n, them) < 3) n.over = { winner: me };
  else if (!mlMoves(n).length) n.over = { winner: me };
  else if (n.quiet >= 60) n.over = { winner: 3 }; // 30 moves each without a mill → draw
  return n;
}
export const mlValid = (s: unknown): s is Muehle => { const m = s as Muehle; return !!m && Array.isArray(m.b) && m.b.length === 24 && m.b.every((c) => c === 0 || c === 1 || c === 2) && (m.turn === 1 || m.turn === 2) && Array.isArray(m.hand) && m.hand.length === 2; };
function mlEval(s: Muehle): number { // from player 1's view
  const p1 = mlOnBoard(s, 1) + s.hand[0], p2 = mlOnBoard(s, 2) + s.hand[1];
  let v = (p1 - p2) * 100;
  for (const mill of ML_MILLS) { const a = mill.filter((i) => s.b[i] === 1).length, c = mill.filter((i) => s.b[i] === 2).length; if (a === 2 && c === 0) v += 12; if (c === 2 && a === 0) v -= 12; }
  const mob = (p: 1 | 2) => s.b.reduce<number>((n, c, i) => n + (c === p ? ML_ADJ[i].filter((k) => !s.b[k]).length : 0), 0);
  if (!s.hand[0] && !s.hand[1]) v += (mob(1) - mob(2)) * 4;
  return v;
}
function mlSearch(s: Muehle, depth: number, alpha: number, beta: number, ctx: { nodes: number }): number {
  ctx.nodes++;
  const sign = s.turn === 1 ? 1 : -1;
  if (s.over) return s.over.winner === 3 ? 0 : -100000 - depth;
  if (depth <= 0 || ctx.nodes > 150_000) return sign * mlEval(s);
  let best = -Infinity;
  const ms = mlMoves(s).sort((a, b) => (b.take !== null ? 1 : 0) - (a.take !== null ? 1 : 0));
  for (const m of ms) {
    const v = -mlSearch(mlPlay(s, m), depth - 1, -beta, -alpha, ctx);
    if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
  }
  return best;
}
export function mlAi(s: Muehle, level: Lvl, rng: Rng = Math.random): MlMove | null {
  const ms = mlMoves(s);
  if (!ms.length) return null;
  if (level === "easy" && rng() < 0.5) return pick(ms, rng);
  const depth = level === "easy" ? 1 : level === "normal" ? 3 : 5, ctx = { nodes: 0 };
  const scored = ms.map((m) => ({ m, v: -mlSearch(mlPlay(s, m), depth - 1, -Infinity, Infinity, ctx) }));
  const top = Math.max(...scored.map((x) => x.v));
  return pick(scored.filter((x) => x.v === top).map((x) => x.m), rng);
}
