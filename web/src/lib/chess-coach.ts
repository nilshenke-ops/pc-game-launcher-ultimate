// "Trainer": looks at several of your games at once – how accurate you play, what kind of mistake comes again and again, and in which part of the
// game. Every mistake becomes a training position (Lernen → Eigene Fehler). Works only with the engine's numbers; nothing leaves the device.
import { bestCapture } from "./chess-explain";
import { chParsePgn, chPgn, chReport, chUci, evalCp, judge, winPct } from "./chess-pgn";
import type { Mistake, StoredEval } from "./chess-library";
import { chFen, chPlay, type Chess } from "./minigames3";
import { t } from "./i18n";

export type Motif = "mate" | "hang" | "capture" | "position";
export type Phase = "opening" | "middle" | "end";
export const MOTIF_LABEL: Record<Motif, string> = { mate: "Matt übersehen", hang: "Figur eingestellt", capture: "Schlagen verpasst", position: "Stellung falsch eingeschätzt" };
export const PHASE_LABEL: Record<Phase, string> = { opening: "Eröffnung", middle: "Mittelspiel", end: "Endspiel" };
const ADVICE: Record<Motif, string> = {
  mate: "Du übersiehst öfter ein Matt. Prüfe bei jedem Schach zuerst, ob der König noch ein Feld hat.",
  hang: "Am häufigsten verlierst du eine Figur, weil sie ungedeckt steht. Frag dich vor jedem Zug: Was kann der Gegner danach schlagen?",
  capture: "Du lässt öfter freies Material liegen. Schau vor jedem Zug alle Schlagzüge durch.",
  position: "Grobe Fehler machst du selten. Am meisten bringt dir jetzt, in ruhigen Stellungen nach dem besten Plan zu suchen.",
};
export interface Found extends Mistake { motif: Motif; phase: Phase }
export interface CoachGame { id: string; at: number; san: string[]; me: "w" | "b"; result: string; evals: StoredEval[] }
export interface CoachStats { games: number; accuracy: number; motifs: Record<Motif, number>; phases: Record<Phase, number>; trend: { at: number; acc: number }[]; advice: string; mistakes: Found[]; won: number }

const key = (x: string) => { let h = 5381; for (let i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const phaseOf = (s: Chess, ply: number): Phase => (ply < 20 ? "opening" : s.b.filter((p) => /[nbrq]/i.test(p)).length <= 6 ? "end" : "middle");

/** Every real mistake of one side, with its kind and the better move. */
export function mistakesOf(g: { san: string[]; me: "w" | "b" }, evals: StoredEval[]): Found[] {
  const game = chParsePgn(chPgn(g.san)), gid = key(g.san.join(" ")), out: Found[] = [];
  game.moves.forEach((m, i) => {
    const s = game.states[i], e0 = evals[i], e1 = evals[i + 1]; if (s.turn !== g.me || !e0?.bestUci || !e0.best || !e1 || chUci(m) === e0.bestUci) return;
    const sign = g.me === "w" ? 1 : -1, before = winPct(sign * evalCp(e0)), after = winPct(sign * evalCp(e1)), j = judge(before, after); if (!j || j === "inaccuracy") return;
    const hang = bestCapture(chPlay(s, m)), free = bestCapture(s);
    const motif: Motif = e0.mate && Math.sign(e0.mate) === sign && !(e1.mate && Math.sign(e1.mate) === sign) ? "mate" : hang && hang.gain >= 2 ? "hang" : free && free.gain >= 2 && chUci(free.m) === e0.bestUci ? "capture" : "position";
    out.push({ id: `${gid}:${i + 1}`, fen: chFen(s), best: e0.bestUci, played: game.san[i], bestSan: e0.best, loss: Math.round(before - after), side: g.me, game: gid, at: Date.now(), motif, phase: phaseOf(s, i) });
  });
  return out;
}

export function coachStats(games: CoachGame[]): CoachStats {
  const motifs: Record<Motif, number> = { mate: 0, hang: 0, capture: 0, position: 0 }, phases: Record<Phase, number> = { opening: 0, middle: 0, end: 0 }, mistakes: Found[] = [], trend: { at: number; acc: number }[] = []; let won = 0;
  for (const g of [...games].sort((a, b) => a.at - b.at)) {
    for (const m of mistakesOf(g, g.evals)) { motifs[m.motif]++; phases[m.phase]++; mistakes.push(m); }
    trend.push({ at: g.at, acc: chReport(g.san, g.evals).accuracy[g.me] }); if (g.result === (g.me === "w" ? "1-0" : "0-1")) won++;
  }
  const top = (Object.keys(motifs) as Motif[]).sort((a, b) => motifs[b] - motifs[a])[0], n = trend.length;
  return { games: n, accuracy: n ? Math.round(trend.reduce((s, x) => s + x.acc, 0) / n) : 0, motifs, phases, trend, advice: t(ADVICE[mistakes.length ? top : "position"]), mistakes, won };
}
