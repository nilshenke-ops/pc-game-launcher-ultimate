// Chess notation (3.87): reads and writes PGN and FEN, turns UCI moves ("e2e4") into moves, and holds the
// formulas Lichess uses for its analysis (winning chances, accuracy, inaccuracy/mistake/blunder).
// Pure functions without React – tested in chess-pgn.test.ts.
import { chMoves, chNew, chPlay, chSan, sqIndex, sqName, type ChMove, type Chess, type Promo, type Side } from "./minigames3";

/** A position from FEN. Returns null for anything that is not a sensible chess position. */
export function chFromFen(fen: string): Chess | null {
  const parts = fen.trim().split(/\s+/);
  if (parts.length < 2) return null;
  const rows = parts[0].split("/");
  if (rows.length !== 8) return null;
  const b: string[] = [];
  for (const row of rows) {
    for (const ch of row) {
      if (/[1-8]/.test(ch)) for (let k = 0; k < Number(ch); k++) b.push(".");
      else if (/[pnbrqkPNBRQK]/.test(ch)) b.push(ch);
      else return null;
    }
    if (b.length % 8 !== 0) return null;
  }
  if (b.length !== 64 || b.filter((p) => p === "K").length !== 1 || b.filter((p) => p === "k").length !== 1) return null;
  const turn = parts[1] === "b" ? "b" : parts[1] === "w" ? "w" : null;
  if (!turn) return null;
  const castle = (parts[2] ?? "-").replace(/[^KQkq]/g, "");
  const ep = parts[3] && /^[a-h][36]$/.test(parts[3]) ? sqIndex(parts[3]) : -1;
  const half = Number.parseInt(parts[4] ?? "0", 10), full = Number.parseInt(parts[5] ?? "1", 10);
  const s: Chess = { b, turn, castle, ep, half: Number.isFinite(half) ? half : 0, full: Number.isFinite(full) && full > 0 ? full : 1, last: null, keys: [], san: [], over: null };
  s.keys = [`${b.join("")}${turn}${castle}${ep}`];
  return s;
}

const clean = (san: string) => san.replace(/[+#!?]+$/g, "").replace(/^0-0-0$/, "O-O-O").replace(/^0-0$/, "O-O").replace(/=?([QRBN])$/, "=$1").replace(/e\.p\.$/, "");

/** The legal move written as `san` (also accepts 0-0, missing "=" before the promotion piece and !?/+ marks). */
export function chSanMove(s: Chess, san: string): ChMove | null {
  const want = clean(san);
  for (const m of chMoves(s)) if (clean(chSan(s, m)) === want) return m;
  return null;
}

/** "e2e4" / "e7e8q" (also the king-takes-rook castling form some engines use). */
export function chUciMove(s: Chess, uci: string): ChMove | null {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return null;
  const from = sqIndex(uci.slice(0, 2)); let to = sqIndex(uci.slice(2, 4));
  const promo = (uci[4] as Promo | undefined) ?? undefined;
  const k = s.b[from];
  if ((k === "K" || k === "k") && s.b[to] === (k === "K" ? "R" : "r")) to = from + (to > from ? 2 : -2);
  const ms = chMoves(s).filter((m) => m.from === from && m.to === to && (m.promo ?? undefined) === (promo ?? (m.promo ? "q" : undefined)));
  return ms[0] ?? null;
}
export const chUci = (m: ChMove) => sqName(m.from) + sqName(m.to) + (m.promo ?? "");

export interface PgnGame { tags: Record<string, string>; start: Chess; states: Chess[]; moves: ChMove[]; san: string[]; error: string | null }

/** Reads one game from PGN. Comments, variations, move numbers and NAGs are skipped; it stops at the first move
 * that is not legal and reports it in `error` (the moves up to there are kept). */
export function chParsePgn(pgn: string): PgnGame {
  const tags: Record<string, string> = {};
  for (const m of pgn.matchAll(/\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]/g)) tags[m[1]] = m[2].replace(/\\(.)/g, "$1");
  let body = pgn.replace(/\[[^\]]*\]/g, " ").replace(/\{[^}]*\}/g, " ").replace(/;[^\n]*/g, " ");
  // variations can nest
  for (let k = 0; k < 20 && /\([^()]*\)/.test(body); k++) body = body.replace(/\([^()]*\)/g, " ");
  const tokens = body.replace(/\$\d+/g, " ").replace(/\d+\.(\.\.)?/g, " ").split(/\s+/).filter((x) => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
  const start = (tags.FEN && chFromFen(tags.FEN)) || chNew();
  const states: Chess[] = [start], moves: ChMove[] = [], san: string[] = [];
  let s = start, error: string | null = null;
  for (const tok of tokens) {
    if (s.over) break;
    const m = chSanMove(s, tok);
    if (!m) { error = tok; break; }
    const n = chPlay(s, m);
    moves.push(m); san.push(n.san[n.san.length - 1]); states.push(n); s = n;
  }
  return { tags, start, states, moves, san, error };
}

/** The moves of a game as PGN (with the tags given). */
export function chPgn(san: string[], tags: Record<string, string> = {}, startFull = 1, startTurn: Side = "w"): string {
  const head = Object.entries(tags).map(([k, v]) => `[${k} "${v.replace(/["\\]/g, "\\$&")}"]`).join("\n");
  const out: string[] = [];
  let full = startFull, turn = startTurn;
  san.forEach((m, k) => {
    if (turn === "w") out.push(`${full}.`); else if (k === 0) out.push(`${full}...`);
    out.push(m);
    if (turn === "b") full++;
    turn = turn === "w" ? "b" : "w";
  });
  out.push(tags.Result ?? "*");
  return (head ? head + "\n\n" : "") + out.join(" ");
}

// ---------- the analysis formulas of Lichess (lichess.org/page/accuracy)
/** Winning chances in percent for White from a centipawn score (Lichess' curve). */
export const winPct = (cp: number) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, cp)))) - 1);
/** Centipawns for charts and win chances; a mate counts as ±1000 (as on Lichess). */
export const evalCp = (e: { cp?: number | null; mate?: number | null }) => (e.mate ? Math.sign(e.mate) * 1000 : Math.max(-1000, Math.min(1000, e.cp ?? 0)));
/** Accuracy of one move from the winning chances (of the side that moved) before and after it. */
export const moveAccuracy = (before: number, after: number) => Math.max(0, Math.min(100, 103.1668100711649 * Math.exp(-0.04354415386753951 * Math.max(0, before - after)) - 3.166924740191411 + 1));
export type Judgment = "inaccuracy" | "mistake" | "blunder";
/** Lichess marks a move by how much it lowers the mover's winning chances: 10 / 20 / 30 points on its −100…100
 * scale, i.e. 5 / 10 / 15 percentage points here. */
export function judge(before: number, after: number): Judgment | null {
  const drop = before - after, hard = drop >= 15 ? 3 : drop >= 10 ? 2 : drop >= 5 ? 1 : 0;
  // Still clearly winning afterwards: one step milder, still completely winning: two. A won game stays won.
  const level = hard - (after >= 80 ? 2 : after >= 70 ? 1 : 0);
  return level >= 3 ? "blunder" : level === 2 ? "mistake" : level === 1 ? "inaccuracy" : null;
}

export interface MoveReport { ply: number; side: Side; san: string; cp: number; judgment: Judgment | null; accuracy: number; best?: string }
export interface GameReport { moves: MoveReport[]; accuracy: { w: number; b: number }; count: { w: Record<Judgment, number>; b: Record<Judgment, number> } }

/** Builds the report from the evaluation after every position (`evals[0]` = start position, from White's view).
 * Game accuracy: harmonic mean of the move accuracies, like Lichess' simpler variant. */
export function chReport(san: string[], evals: { cp?: number | null; mate?: number | null; best?: string }[], firstSide: Side = "w"): GameReport {
  const moves: MoveReport[] = [];
  const zero = () => ({ inaccuracy: 0, mistake: 0, blunder: 0 });
  const count = { w: zero(), b: zero() };
  const accs: Record<Side, number[]> = { w: [], b: [] };
  let side = firstSide;
  for (let k = 0; k < san.length && k + 1 < evals.length; k++) {
    const before = winPct(evalCp(evals[k])), after = winPct(evalCp(evals[k + 1]));
    const b = side === "w" ? before : 100 - before, a = side === "w" ? after : 100 - after;
    const j = judge(b, a), acc = moveAccuracy(b, a);
    if (j) count[side][j]++;
    accs[side].push(acc);
    moves.push({ ply: k + 1, side, san: san[k], cp: evalCp(evals[k + 1]), judgment: j, accuracy: acc, best: j ? evals[k].best : undefined });
    side = side === "w" ? "b" : "w";
  }
  const harm = (xs: number[]) => (xs.length ? xs.length / xs.reduce((n, x) => n + 1 / Math.max(1, x), 0) : 0);
  return { moves, accuracy: { w: Math.round(harm(accs.w)), b: Math.round(harm(accs.b)) }, count };
}
