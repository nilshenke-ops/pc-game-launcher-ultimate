// Explanations for chess moves (3.90): says in plain words WHY a move is good or bad – what it captures, threatens
// or leaves hanging – by looking at the position (no engine needed). The analysis adds the engine's better move and
// the opponent's best answer on top. Pure functions, tested in chess-explain.test.ts.
import { t } from "./i18n";
import { chInCheck, chMoves, chPlay, chSan, sqName, type ChMove, type Chess, type Side } from "./minigames3";

export type Tone = "good" | "bad" | "info";
export interface Line { tone: Tone; text: string }
export interface Mark { sq: number; tone: Tone }
export interface Arr { from: number; to: number; color: "green" | "blue" | "red" }
export interface Why { lines: Line[]; marks: Mark[]; arrows: Arr[] }

const V: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const val = (p: string) => V[p.toLowerCase()] ?? 0;
const sideOf = (p: string): Side | null => (p === "." ? null : p === p.toUpperCase() ? "w" : "b");
const other = (s: Side): Side => (s === "w" ? "b" : "w");
export const pieceName = (p: string) => t(({ p: "Bauer", n: "Springer", b: "Läufer", r: "Turm", q: "Dame (Figur)", k: "König" } as Record<string, string>)[p.toLowerCase()] ?? "Figur").replace(/ \(.*\)$/, "");

/** The position with `s` to move again (a "null move"), to see what a move threatens. */
const passTo = (pos: Chess, s: Side): Chess => ({ ...pos, turn: s, ep: -1 });
const victimOf = (pos: Chess, m: ChMove) => (pos.b[m.to] !== "." ? pos.b[m.to] : pos.b[m.from].toLowerCase() === "p" && m.to === pos.ep ? (pos.turn === "w" ? "p" : "P") : ".");

interface Cap { m: ChMove; gain: number; victim: string; attacker: string }
/** The capture that wins the most material for the side to move (gain in pawns, after a possible recapture). */
export function bestCapture(pos: Chess): Cap | null {
  let best: Cap | null = null;
  for (const m of chMoves(pos)) {
    const victim = victimOf(pos, m);
    if (victim === "." || val(victim) === 0) continue;
    const attacker = pos.b[m.from];
    const recapture = chMoves(chPlay(pos, m)).some((x) => x.to === m.to);
    const gain = val(victim) - (recapture ? val(attacker) : 0);
    if (!best || gain > best.gain) best = { m, gain, victim, attacker };
  }
  return best;
}

/** What the move `m` (from `before`) does, most important first. */
export function whyMove(before: Chess, m: ChMove): Why {
  const X = before.turn, piece = before.b[m.from], kind = piece.toLowerCase();
  const after = chPlay(before, m);
  const lines: Line[] = [], marks: Mark[] = [], arrows: Arr[] = [];
  const add = (tone: Tone, text: string, mk?: Mark[], ar?: Arr[]) => { lines.push({ tone, text }); if (mk) marks.push(...mk); if (ar) arrows.push(...ar); };
  const sq = sqName(m.to);

  if (after.over?.why === "mate") add("good", t("Setzt Schachmatt – die Partie ist gewonnen."), [{ sq: m.to, tone: "good" }]);
  else if (kind === "k" && Math.abs(m.to - m.from) === 2) add("good", t("Rochade: Der König kommt in Sicherheit und der Turm ins Spiel."), [{ sq: m.to, tone: "good" }]);
  if (m.promo) add("good", t("Umwandlung: Der Bauer wird zur {p}.", { p: pieceName(m.promo) }), [{ sq: m.to, tone: "good" }]);

  const victim = victimOf(before, m);
  if (victim !== "." && val(victim) > 0) {
    const back = chMoves(after).some((x) => x.to === m.to);
    const v = pieceName(victim), a = pieceName(piece);
    if (!back) add("good", t("Schlägt {v} auf {sq} – der Gegner kann nicht zurückschlagen: gratis Material.", { v, sq }), [{ sq: m.to, tone: "good" }]);
    else if (val(victim) > val(piece)) add("good", t("{a} schlägt {v} auf {sq}: eine kleinere Figur gegen eine größere – du gewinnst Material.", { a, v, sq }), [{ sq: m.to, tone: "good" }]);
    else if (val(victim) === val(piece)) add("info", t("Abtausch: {a} gegen {v} auf {sq}.", { a, v, sq }), [{ sq: m.to, tone: "info" }]);
    else add("bad", t("{a} schlägt {v} auf {sq}, kann aber zurückgeschlagen werden – du gibst mehr her, als du bekommst.", { a, v, sq }), [{ sq: m.to, tone: "bad" }]);
  }
  if (chInCheck(after) && after.over?.why !== "mate") add("info", t("Schach! Der Gegner muss sofort reagieren."), [{ sq: after.b.indexOf(X === "w" ? "k" : "K"), tone: "info" }]);

  // threats: what could the mover capture next, if the opponent did nothing?
  const next = passTo(after, X);
  const threat = bestCapture(next);
  const targets = chMoves(next).filter((x) => x.from === m.to && val(next.b[x.to]) >= 3 && sideOf(next.b[x.to]) === other(X));
  const uniq = [...new Set(targets.map((x) => x.to))];
  if (uniq.length >= 2 && victim === ".") {
    const [a, b] = uniq;
    add("good", t("Gabel: {p} greift {a} auf {s1} und {b} auf {s2} gleichzeitig an – eine der beiden Figuren fällt.", { p: pieceName(piece), a: pieceName(next.b[a]), s1: sqName(a), b: pieceName(next.b[b]), s2: sqName(b) }),
      [{ sq: a, tone: "info" }, { sq: b, tone: "info" }], [{ from: m.to, to: a, color: "red" }, { from: m.to, to: b, color: "red" }]);
  } else if (threat && threat.gain >= 2 && victim === "") {
    add("good", t("Droht, {v} auf {sq} zu schlagen und Material zu gewinnen.", { v: pieceName(threat.victim), sq: sqName(threat.m.to) }), [{ sq: threat.m.to, tone: "info" }], [{ from: threat.m.from, to: threat.m.to, color: "red" }]);
  }

  // safety: can the opponent now win something?
  const danger = bestCapture(after);
  if (danger && danger.gain >= 2) {
    const mine = danger.m.to === m.to;
    add("bad", mine ? t("{p} auf {sq} hängt: Der Gegner kann sie mit {a} schlagen und gewinnt Material.", { p: pieceName(piece), sq, a: pieceName(danger.attacker) })
      : t("Danach kann der Gegner {v} auf {sq} mit {a} schlagen und gewinnt Material.", { v: pieceName(danger.victim), sq: sqName(danger.m.to), a: pieceName(danger.attacker) }),
      [{ sq: danger.m.to, tone: "bad" }], [{ from: danger.m.from, to: danger.m.to, color: "red" }]);
  } else {
    // rescue: the piece was attacked before and is safe now
    const was = bestCapture(passTo(before, other(X)));
    if (was && was.gain >= 2 && was.m.to === m.from && victim === ".") add("good", t("Rettet {p}, die angegriffen war.", { p: pieceName(piece) }), [{ sq: m.to, tone: "good" }]);
  }

  if (!lines.some((l) => l.tone !== "info") || lines.length === 0) {
    const home = X === "w" ? m.from >= 56 : m.from < 8;
    const early = before.full <= 12;
    if ((kind === "n" || kind === "b") && home && early) add("good", t("Entwickelt {p} – Figuren früh ins Spiel zu bringen ist wichtig.", { p: pieceName(piece) }), [{ sq: m.to, tone: "good" }]);
    else if (kind === "p" && early && [27, 28, 35, 36].includes(m.to)) add("good", t("Greift das Zentrum an – zentrale Felder geben den Figuren mehr Raum."), [{ sq: m.to, tone: "good" }]);
    else if (kind === "q" && before.full <= 5) add("info", t("Die Dame so früh zu bewegen kostet oft Zeit: Der Gegner kann sie mit Tempo angreifen."), [{ sq: m.to, tone: "info" }]);
    else if (kind === "p" && (X === "w" ? m.to < 24 : m.to >= 40)) add("good", t("Der Bauer rückt weit vor – er ist nah an der Umwandlung."), [{ sq: m.to, tone: "good" }]);
  }
  if (lines.length === 0) add("info", t("Ruhiger Zug, der die Stellung verändert, ohne dass gleich Material im Spiel ist."), [{ sq: m.to, tone: "info" }]);
  return { lines: lines.slice(0, 4), marks, arrows };
}

export interface StepInput { before: Chess; move: ChMove; judgment?: "inaccuracy" | "mistake" | "blunder" | null; best?: ChMove | null; reply?: ChMove | null }
/** The full explanation of one move in the game: why it is good, or why it is not and what was better. */
export function explainStep({ before, move, judgment, best, reply }: StepInput): Why {
  const own = whyMove(before, move);
  if (!judgment) {
    const lines = own.lines.filter((l) => l.tone !== "bad");
    return { ...own, lines: lines.length ? lines : [{ tone: "good", text: t("Solider Zug – Stockfish findet nichts Besseres.") }] };
  }
  const lines: Line[] = own.lines.some((l) => l.tone === "bad") ? own.lines.filter((l) => l.tone === "bad").slice(0, 2) : [{ tone: "bad", text: t("Der Zug verschlechtert die Stellung, auch wenn nicht sofort Material fällt.") }];
  const marks = [...own.marks.filter((m) => m.tone === "bad")], arrows = [...own.arrows.filter((a) => a.color === "red")];
  const after = chPlay(before, move);
  if (reply && !after.over) {
    const r = whyMove(after, reply);
    lines.push({ tone: "bad", text: t("Der Gegner antwortet mit {m} – {w}", { m: chSan(after, reply), w: (r.lines.find((l) => l.tone === "good") ?? r.lines[0]).text }) });
    arrows.push({ from: reply.from, to: reply.to, color: "red" });
  }
  if (best) {
    const b = whyMove(before, best);
    const bestPos = chPlay(before, best);
    let first = b.lines.find((l) => l.tone === "good") ?? b.lines[0];
    if (reply) {
      const same = (x: ChMove) => x.from === reply.from && x.to === reply.to && (x.promo ?? "") === (reply.promo ?? "");
      const rm = chMoves(bestPos).find(same), wasMate = chPlay(after, reply).over?.why === "mate";
      const wasWin = victimOf(after, reply) !== "." && val(victimOf(after, reply)) >= 3;
      const stopped = !rm || (wasMate && chPlay(bestPos, rm).over?.why !== "mate");
      if (stopped && wasMate) first = { tone: "good", text: t("Es verhindert {m} – das wäre sonst Schachmatt.", { m: chSan(after, reply) }) };
      else if (!rm && wasWin) first = { tone: "good", text: t("Es verhindert {m} und damit den Verlust einer Figur.", { m: chSan(after, reply) }) };
    }
    lines.push({ tone: "good", text: t("Besser war {m}: {w}", { m: chSan(before, best), w: first.text }) });
    arrows.push({ from: best.from, to: best.to, color: "green" });
    marks.push({ sq: best.to, tone: "good" });
  }
  return { lines: lines.slice(0, 4), marks, arrows };
}
