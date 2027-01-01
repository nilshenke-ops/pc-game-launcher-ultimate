// Move ratings in the style of the big chess sites (3.96): brilliant, great, best, excellent, good, book, inaccuracy, mistake,
// blunder. Built from the engine's values only; the icons are drawn by us (pages/minigames/chess/rating.tsx).
import { OPENINGS } from "./chess-learn";
import { bestCapture } from "./chess-explain";
import { chUci, evalCp, judge, winPct, type Judgment } from "./chess-pgn";
import { chPlay, type ChMove, type Chess } from "./minigames3";

export type Rating = "brilliant" | "great" | "only" | "best" | "excellent" | "good" | "book" | Judgment;
export const RATINGS: Rating[] = ["brilliant", "great", "only", "best", "excellent", "good", "book", "inaccuracy", "mistake", "blunder"];
export const RATING_LABEL: Record<Rating, string> = { brilliant: "Brillant", great: "Großartig", only: "Einziger guter Zug", best: "Bester Zug", excellent: "Exzellent", good: "Gut", book: "Buchzug", inaccuracy: "Ungenauigkeit", mistake: "Fehler", blunder: "Patzer" };
export const RATING_COLOR: Record<Rating, string> = { brilliant: "#1baca6", great: "#5c8bb0", only: "#7a6ff0", best: "#81b64c", excellent: "#81b64c", good: "#95b776", book: "#a88865", inaccuracy: "#f7c631", mistake: "#ffa459", blunder: "#fa412d" };
export const RATING_SIGN: Partial<Record<Rating, string>> = { brilliant: "!!", great: "!", inaccuracy: "?!", mistake: "?", blunder: "??" };

interface Ev { cp?: number | null; mate?: number | null; bestUci?: string; /** The second best move, where it was looked at. */ second?: { cp?: number | null; mate?: number | null } | null }
const BOOK = OPENINGS.map((o) => o.moves);

/** Every other move would have been clearly worse – and it is not just taking back a piece. */
function onlyMove(s: Chess, moves: ChMove[], k: number, wb: number, second: Ev["second"], white: boolean): boolean {
  if (!second || wb < 20 || (k > 0 && moves[k].to === moves[k - 1].to && s.b[moves[k].to])) return false;
  const w = winPct(evalCp(second)); return wb - (white ? w : 100 - w) >= 15;
}

/** One rating per played move. `states[k]` is the position before move k, `evals[k]` the evaluation of it (White's view). */
export function rateMoves(states: Chess[], moves: ChMove[], san: string[], evals: (Ev | null | undefined)[]): (Rating | null)[] {
  const out: (Rating | null)[] = [];
  let prevBad = false;
  for (let k = 0; k < moves.length; k++) {
    const e0 = evals[k], e1 = evals[k + 1];
    if (!e0 || !e1) { out.push(null); prevBad = false; continue; }
    const white = states[k].turn === "w";
    const wb = winPct(evalCp(e0)) * (white ? 1 : -1) + (white ? 0 : 100), wa = winPct(evalCp(e1)) * (white ? 1 : -1) + (white ? 0 : 100);
    const loss = wb - wa, j = judge(wb, wa);
    let r: Rating;
    if (j) r = j;
    else if (k < 8 && BOOK.some((l) => l.length > k && san.slice(0, k + 1).every((m, i) => l[i] === m))) r = "book";
    else {
      const best = e0.bestUci ? chUci(moves[k]) === e0.bestUci : loss < 1;
      if (best) {
        const after = chPlay(states[k], moves[k]);
        const hang = bestCapture(after);
        const sac = !!hang && hang.gain >= 2 && wa >= 45 && (wb < 88 || (hang.gain >= 4 && !!e1.mate && (e1.mate > 0) === white));   // a queen or rook given for a forced mate always counts
        r = sac ? "brilliant" : prevBad && wa >= 40 ? "great" : onlyMove(states[k], moves, k, wb, e0.second, white) ? "only" : "best";
      } else r = loss <= 2.5 ? "excellent" : "good";
    }
    out.push(r);
    prevBad = r === "mistake" || r === "blunder";
  }
  return out;
}

export const countRatings = (rs: (Rating | null)[], firstWhite: boolean) => {
  const z = () => Object.fromEntries(RATINGS.map((r) => [r, 0])) as Record<Rating, number>;
  const c = { w: z(), b: z() };
  rs.forEach((r, i) => { if (r) c[(i % 2 === 0) === firstWhite ? "w" : "b"][r]++; });
  return c;
};

/** The queen steps onto a square where a lesser piece can take it (a real sacrifice, not a trade). */
export function isQueenSac(before: Chess, m: ChMove): boolean {
  if (before.b[m.from].toLowerCase() !== "q") return false;
  const hang = bestCapture(chPlay(before, m));
  return !!hang && hang.m.to === m.to && hang.victim.toLowerCase() === "q" && hang.gain >= 4;
}
export const isBadRating = (r: Rating | null) => r === "inaccuracy" || r === "mistake" || r === "blunder";
