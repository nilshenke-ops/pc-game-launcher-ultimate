// Stockfish inside JARVIS: paste a position (FEN) or a game (PGN) into the chat and the real Stockfish engine (the same one as in the chess
// analysis, running on this device) says who stands better, the best moves and – for a game – where the mistakes were.
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";
import { chFromFen, chParsePgn, chReport, chUciMove, type GameReport } from "./chess-pgn";
import { chFen, chSan, type Chess } from "./minigames3";
import type { SfScore } from "./stockfish";

const FEN = /((?:[rnbqkpRNBQKP1-8]{1,8}\/){7}[rnbqkpRNBQKP1-8]{1,8})\s+([wb])\s+(-|[KQkq]{1,4})\s+(-|[a-h][36])(?:\s+(\d+)\s+(\d+))?/;
export function findFen(q: string): string | null {
  const m = q.match(FEN);
  if (!m) return null;
  return `${m[1]} ${m[2]} ${m[3]} ${m[4]} ${m[5] ?? "0"} ${m[6] ?? "1"}`;
}
/** A pasted game: PGN tags or at least six numbered SAN moves, plus a word that asks for an analysis. */
export function findPgn(q: string): string | null {
  const start = q.search(/\b1\.\s*(?:[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8]|O-O)/);
  const moves = start < 0 ? 0 : (q.slice(start).match(/(?:^|\s)(?:\d{1,3}\.+\s*)?(?:[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x?[a-h]?[1-8](?:=[QRBN])?|O-O(?:-O)?)[+#]?(?=\s|$)/g) ?? []).length;
  if (!/\[Event\s|\[White\s/.test(q) && moves < 8) return null;
  if (!/(analys|auswert|bewert|prüf|pruef|fehler|stockfish|partie|beste)/i.test(q) && !/\[Event\s|\[White\s/.test(q)) return null;
  return q.slice(Math.max(0, q.search(/\[Event\s|\[White\s|\b1\.\s*[a-hNBRQKO]/))).trim();
}
export const mentionsStockfish = (q: string) => /\bstock\s?fish\b/i.test(q);

const link = (label: string, url: string): AssistantAction => ({ kind: "openUrl", label, params: { url } });
const reply = (text: string, actions: AssistantAction[] = []): AssistantReply => ({ text, actions, sources: [t("Stockfish 17.1 (läuft auf diesem Gerät)")], suggestions: [], mode: "device" });

/** The score for White: Stockfish reports from the side to move. */
const white = (s: SfScore, turn: "w" | "b") => ({ cp: s.cp == null ? null : turn === "w" ? s.cp : -s.cp, mate: s.mate == null ? null : turn === "w" ? s.mate : -s.mate });
export function describeEval(e: { cp: number | null; mate: number | null }): string {
  if (e.mate != null) return e.mate > 0 ? t("Weiß setzt in {n} Zügen matt", { n: Math.abs(e.mate) }) : t("Schwarz setzt in {n} Zügen matt", { n: Math.abs(e.mate) });
  const cp = e.cp ?? 0, v = (Math.abs(cp) / 100).toFixed(1).replace(".", ",");
  if (Math.abs(cp) < 30) return t("ausgeglichen (±0,0)");
  const who = cp > 0 ? t("Weiß") : t("Schwarz"), how = Math.abs(cp) < 100 ? t("steht leicht besser") : Math.abs(cp) < 300 ? t("steht klar besser") : t("steht auf Gewinn");
  return `${who} ${how} (${cp > 0 ? "+" : "−"}${v})`;
}
const san = (s: Chess, uci: string) => { const m = chUciMove(s, uci); return m ? chSan(s, m) : uci; };

export async function analysePosition(fen: string): Promise<AssistantReply> {
  const s = chFromFen(fen);
  if (!s) return reply(t("Diese Stellung konnte ich nicht lesen – ist die FEN vollständig und gültig?"));
  const { Stockfish } = await import("./stockfish");
  const sf = new Stockfish();
  try {
    const lines = await sf.top(chFen(s), 3, "go depth 16 movetime 1500");
    if (!lines.length) return reply(t("In dieser Stellung gibt es keinen Zug (Matt oder Patt)."));
    const turn = s.turn;
    const head = describeEval(white({ cp: lines[0].cp, mate: lines[0].mate, depth: 0, pv: [], best: null }, turn));
    const list = lines.map((l, i) => `${i + 1}. ${san(s, l.uci)} (${describeEval(white({ cp: l.cp, mate: l.mate, depth: 0, pv: [], best: null }, turn))})`).join("\n");
    return reply(`${t("Stockfish: {e}.", { e: head })}\n${t("{s} ist am Zug. Beste Züge:", { s: turn === "w" ? t("Weiß") : t("Schwarz") })}\n${list}`, [link(t("Auf Lichess ansehen"), `https://lichess.org/analysis/${chFen(s).replace(/ /g, "_")}`)]);
  } catch { return reply(t("Stockfish ließ sich hier nicht starten (Browser ohne WebAssembly?). Probier die Analyse im Schach.")); }
  finally { sf.quit(); }
}

export async function analyseGame(pgn: string, onProgress?: (done: number, total: number) => void): Promise<AssistantReply> {
  const g = chParsePgn(pgn);
  if (!g.san.length) return reply(t("Aus dem Text konnte ich keine Partie lesen. Füge die Züge als PGN ein (z. B. „1. e4 e5 2. Nf3 …“)."));
  const states = g.states.slice(0, 81), { Stockfish } = await import("./stockfish");
  const sf = new Stockfish();
  try {
    const evals: { cp: number | null; mate: number | null; best?: string }[] = [];
    for (let k = 0; k < states.length; k++) {
      const r = await sf.run(chFen(states[k]), "go depth 10 movetime 140");
      evals.push({ ...white(r, states[k].turn), best: r.best ?? undefined });
      onProgress?.(k + 1, states.length);
    }
    const rep: GameReport = chReport(g.san.slice(0, evals.length - 1), evals, g.start.turn);
    const bad = rep.moves.filter((m) => m.judgment === "blunder" || m.judgment === "mistake").sort((a, b) => a.accuracy - b.accuracy).slice(0, 3);
    const lines = bad.map((m) => {
      const fix = m.best ? san(states[m.ply - 1], m.best) : "";
      return `• ${Math.ceil(m.ply / 2)}${m.side === "w" ? "." : "..."} ${m.san} – ${m.judgment === "blunder" ? t("grober Fehler") : t("Fehler")}${fix ? `, ${t("besser war {m}", { m: fix })}` : ""}`;
    });
    const w = g.tags.White ?? t("Weiß"), b = g.tags.Black ?? t("Schwarz");
    const cut = g.san.length > 80 ? `\n${t("(Nur die ersten 80 Halbzüge wurden geprüft.)")}` : "";
    return reply(`${t("Partieanalyse (Stockfish):")}\n${w}: ${rep.accuracy.w} % ${t("Genauigkeit")} · ${rep.count.w.blunder} ${t("grobe Fehler")}, ${rep.count.w.mistake} ${t("Fehler")}, ${rep.count.w.inaccuracy} ${t("Ungenauigkeiten")}\n${b}: ${rep.accuracy.b} % ${t("Genauigkeit")} · ${rep.count.b.blunder} ${t("grobe Fehler")}, ${rep.count.b.mistake} ${t("Fehler")}, ${rep.count.b.inaccuracy} ${t("Ungenauigkeiten")}${lines.length ? `\n${t("Die größten Patzer:")}\n${lines.join("\n")}` : ""}${cut}`, [link(t("Schach-Analyse öffnen"), "#/schach")]);
  } catch { return reply(t("Stockfish ließ sich hier nicht starten (Browser ohne WebAssembly?). Probier die Analyse im Schach.")); }
  finally { sf.quit(); }
}

/** The chat entry: a position, a game or just the word "Stockfish". Null = no chess engine question. */
export async function stockfishAnswer(q: string, onProgress?: (done: number, total: number) => void): Promise<AssistantReply | null> {
  const pgn = findPgn(q);
  if (pgn) return analyseGame(pgn, onProgress);
  const fen = findFen(q);
  if (fen) return analysePosition(fen);
  if (mentionsStockfish(q)) return reply(t("Ja, Stockfish 17.1 steckt in JARVIS und im Schach. Schick mir eine Stellung als FEN oder eine ganze Partie als PGN in den Chat – zum Beispiel „Analysiere diese Stellung: rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1“ – und ich sage dir, wer besser steht, die besten Züge und wo die Fehler waren."), [link(t("Schach-Analyse öffnen"), "#/schach")]);
  return null;
}
