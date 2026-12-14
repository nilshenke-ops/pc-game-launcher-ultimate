// Learning content (3.93): seven openings with their ideas, and tactics puzzles. Every move and position is checked
// against the rules in chess-learn.test.ts – nothing here is made up on the fly.
import type { Puzzle } from "./chess-online";
import type { SavedGame } from "./chess-library";
import { chSanMove } from "./chess-pgn";
import { chFen, chNew, chPlay, type Chess } from "./minigames3";

export interface Opening { id: string; name: string; moves: string[]; idea: string; plans: string[]; mistakes: string[] }
export const OPENINGS: Opening[] = [
  { id: "italian", name: "Italienische Partie", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"],
    idea: "Beide Seiten entwickeln ihre Läufer auf die aktive Diagonale und zielen auf den schwachen Punkt f7 bzw. f2.",
    plans: ["Mit c3 und d4 das Zentrum übernehmen", "Schnell rochieren und die Leichtfiguren entwickeln", "Den Läufer auf c4 auf f7 zielen lassen"],
    mistakes: ["Mit der Dame zu früh angreifen und Tempo verlieren", "Den Läufer auf c4 ungeschützt lassen"] },
  { id: "ruy", name: "Spanische Partie", moves: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"],
    idea: "Der Läufer greift den Springer an, der e5 verteidigt. So wird der Druck auf das Zentrum langfristig erhöht.",
    plans: ["Nach Ba4 und Nf6 rochieren und mit d4 das Zentrum öffnen", "Den Läufer auf dem Weg nach c2 oder b3 sichern", "Auf den Königsflügel zielen, wenn der Springer c6 verschwindet"],
    mistakes: ["Den Läufer ohne Grund auf c6 abtauschen", "Zu früh den Bauern d4 vorstoßen, ohne Entwicklung"] },
  { id: "sicilian", name: "Sizilianische Verteidigung", moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6"],
    idea: "Schwarz tauscht den c-Bauern gegen Whites d-Bauern und bekommt eine offene c-Linie – ein scharfes, unausgeglichenes Spiel.",
    plans: ["Weiß greift meist am Königsflügel an, Schwarz am Damenflügel", "Schwarz nutzt die offene c-Linie für Türme und Dame", "Beide Seiten kämpfen um das Feld d5"],
    mistakes: ["Zu viele Bauernzüge statt Figurenentwicklung", "Die offene c-Linie unbeachtet lassen"] },
  { id: "french", name: "Französische Verteidigung", moves: ["e4", "e6", "d4", "d5", "Nc3", "Nf6"],
    idea: "Schwarz baut eine feste Bauernkette auf und kontert Whites Zentrum später mit c5 und f6.",
    plans: ["Mit c5 am Damenflügel gegen d4 spielen", "Den Läufer c8 aus der Bauernkette befreien", "Mit e5 Raum gewinnen (Weiß) oder abtauschen (Schwarz)"],
    mistakes: ["Den Läufer auf c8 für immer eingesperrt lassen", "Das Zentrum zu früh aufgeben"] },
  { id: "qg", name: "Damengambit", moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6"],
    idea: "Weiß bietet den c-Bauern an, um das Zentrum zu übernehmen. Es ist kein echtes Gambit: Schlägt Schwarz, gewinnt Weiß ihn meist zurück.",
    plans: ["Mit e3 und Nf3 solide entwickeln", "Das Feld e5 kontrollieren", "Auf der c-Linie Druck ausüben"],
    mistakes: ["Den Bauern c4 mit b5 krampfhaft halten wollen", "Den Läufer c1 hinter den Bauern einsperren"] },
  { id: "london", name: "Londoner System", moves: ["d4", "d5", "Bf4", "Nf6", "e3", "e6", "Nf3", "Bd6"],
    idea: "Weiß entwickelt den Läufer vor e3 und baut eine immer ähnliche, solide Stellung auf – gut zum Lernen.",
    plans: ["Mit c3, Nbd2 und Bd3 vollenden", "Den Läufer f4 vor Tausch durch Bd6 schützen", "Später e4 oder c4 als Zentrumsbruch"],
    mistakes: ["Den Läufer f4 ungedeckt lassen", "Alles zu passiv spielen"] },
  { id: "caro", name: "Caro-Kann", moves: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5"],
    idea: "Schwarz bereitet d5 mit c6 vor, ohne den Läufer c8 einzusperren – eine sehr solide Antwort auf e4.",
    plans: ["Den Läufer vor e6 nach f5 oder g4 entwickeln", "Mit e6 und Nf6 solide weiterspielen", "Auf eine gesunde Bauernstruktur setzen"],
    mistakes: ["Den Läufer nach f5 ohne Rückzug lassen, wenn Weiß g4 spielt", "Zu passiv warten"] },
];

export interface Tactic { id: string; theme: string; fen: string; solution: string[]; explain: string }
/** Positions are written for the side to move; `solution` alternates your move and the opponent's reply. */
export const TACTICS: Tactic[] = [
  { id: "m1-back", theme: "Matt in 1", fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", solution: ["a1a8"], explain: "Grundreihenmatt: Der König ist durch seine eigenen Bauern eingesperrt, der Turm gibt auf der letzten Reihe Schach." },
  { id: "m1-scholar", theme: "Matt in 1", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", solution: ["h5f7"], explain: "Schäfermatt: Die Dame schlägt f7, der Läufer c4 deckt sie, der König kann nirgends hin." },
  { id: "m1-fool", theme: "Matt in 1", fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2", solution: ["d8h4"], explain: "Narrenmatt: Nach f3 und g4 ist die Diagonale zum weißen König offen – Dh4 ist Matt." },
  { id: "m1-smother", theme: "Matt in 1", fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", solution: ["g5f7"], explain: "Erstickungsmatt: Der Springer gibt Schach, und der König ist von seinen eigenen Figuren umstellt." },
  { id: "m2-ladder", theme: "Matt in 2", fen: "7k/8/8/8/8/8/R7/1R4K1 w - - 0 1", solution: ["a2a7", "h8g8", "b1b8"], explain: "Leitermatt: Zwei Türme drängen den König Reihe für Reihe an den Rand." },
  { id: "fork-knight", theme: "Gabel", fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", solution: ["d5c7", "e8f8", "c7a8"], explain: "Springergabel: Nc7+ greift den König und den Turm a8 gleichzeitig an. Der König muss ziehen, der Turm geht verloren." },
];

export const tacticPuzzle = (x: Tactic): Puzzle => ({ id: x.id, title: x.theme, fen: x.fen, solution: x.solution, rating: 0, themes: [x.theme], url: "" });

/** Your results: only games where you played one colour (not both sides yourself). */
export interface Stats { games: number; w: number; l: number; d: number; winRate: number; bestStreak: number; asWhite: number; asBlack: number; openings: { name: string; n: number }[] }
export function chessStats(list: SavedGame[], openingOf: (san: string[]) => string | null): Stats {
  const mine = list.filter((g) => g.me === "w" || g.me === "b").sort((a, b) => a.at - b.at);
  let w = 0, l = 0, d = 0, streak = 0, best = 0, aw = 0, ab = 0;
  const open = new Map<string, number>();
  for (const g of mine) {
    const win = (g.result === "1-0" && g.me === "w") || (g.result === "0-1" && g.me === "b");
    const draw = g.result === "1/2-1/2", over = g.result === "1-0" || g.result === "0-1" || draw;
    if (!over) continue;
    if (g.me === "w") aw++; else ab++;
    if (win) { w++; streak++; best = Math.max(best, streak); } else { streak = 0; if (draw) d++; else l++; }
    const o = openingOf(g.san); if (o) open.set(o, (open.get(o) ?? 0) + 1);
  }
  const n = w + l + d;
  return { games: n, w, l, d, winRate: n ? Math.round((w / n) * 100) : 0, bestStreak: best, asWhite: aw, asBlack: ab, openings: [...open].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n).slice(0, 3) };
}
/** More named openings (only for the name: the learning area has the seven above). */
export const NAMED: [string, string[]][] = [
  ["Königsgambit", ["e4", "e5", "f4"]], ["Wiener Partie", ["e4", "e5", "Nc3"]], ["Läuferspiel", ["e4", "e5", "Bc4"]], ["Mittelgambit", ["e4", "e5", "d4", "exd4", "Qxd4"]],
  ["Schottische Partie", ["e4", "e5", "Nf3", "Nc6", "d4"]], ["Russische Verteidigung", ["e4", "e5", "Nf3", "Nf6"]], ["Vierspringerspiel", ["e4", "e5", "Nf3", "Nc6", "Nc3", "Nf6"]],
  ["Skandinavische Verteidigung", ["e4", "d5"]], ["Aljechin-Verteidigung", ["e4", "Nf6"]], ["Pirc-Verteidigung", ["e4", "d6", "d4", "Nf6"]], ["Moderne Verteidigung", ["e4", "g6"]],
  ["Skandinavisch", ["e4", "d5", "exd5", "Qxd5"]],
  ["Damengambit abgelehnt", ["d4", "d5", "c4", "e6"]], ["Slawische Verteidigung", ["d4", "d5", "c4", "c6"]], ["Damengambit angenommen", ["d4", "d5", "c4", "dxc4"]],
  ["Königsindische Verteidigung", ["d4", "Nf6", "c4", "g6"]], ["Nimzo-Indisch", ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4"]], ["Damenindisch", ["d4", "Nf6", "c4", "e6", "Nf3", "b6"]],
  ["Holländisch", ["d4", "f5"]], ["Trompowsky", ["d4", "Nf6", "Bg5"]], ["Englische Eröffnung", ["c4"]], ["Reti-Eröffnung", ["Nf3", "d5", "c4"]], ["Reti-Eröffnung (Nf3)", ["Nf3"]],
  ["Bird-Eröffnung", ["f4"]], ["Larsen-Eröffnung", ["b3"]], ["Grob-Eröffnung", ["g4"]], ["Damenbauernspiel", ["d4", "d5"]], ["Indische Verteidigung", ["d4", "Nf6"]], ["Offenes Spiel", ["e4", "e5"]],
  ["Königsbauernspiel", ["e4"]], ["Damenbauer-Eröffnung", ["d4"]],
  // 3.103.2 – more first moves and common replies, so nearly every game gets a name
  ["Van-Geet-Eröffnung", ["Nc3"]], ["Benkö-Eröffnung", ["g3"]], ["Polnische Eröffnung", ["b4"]], ["Van’t-Kruijs-Eröffnung", ["e3"]], ["Mieses-Eröffnung", ["d3"]],
  ["Saragossa-Eröffnung", ["c3"]], ["Anderssen-Eröffnung", ["a3"]], ["Clemenz-Eröffnung", ["h3"]], ["Amar-Eröffnung", ["Nh3"]], ["Ware-Eröffnung", ["a4"]],
  ["Kadas-Eröffnung", ["h4"]], ["Barnes-Eröffnung", ["f3"]], ["Durkin-Eröffnung", ["Na3"]],
  ["Sizilianische Verteidigung", ["e4", "c5"]], ["Französische Verteidigung", ["e4", "e6"]], ["Caro-Kann", ["e4", "c6"]], ["Owen-Verteidigung", ["e4", "b6"]],
  ["Nimzowitsch-Verteidigung", ["e4", "Nc6"]], ["St.-Georg-Verteidigung", ["e4", "a6"]], ["Philidor-Verteidigung", ["e4", "e5", "Nf3", "d6"]],
  ["Ponziani-Eröffnung", ["e4", "e5", "Nf3", "Nc6", "c3"]], ["Königsspringerspiel", ["e4", "e5", "Nf3"]], ["Geschlossenes Sizilianisch", ["e4", "c5", "Nc3"]],
  ["Alapin-Variante", ["e4", "c5", "c3"]], ["Smith-Morra-Gambit", ["e4", "c5", "d4", "cxd4", "c3"]],
  ["Katalanische Eröffnung", ["d4", "Nf6", "c4", "e6", "g3"]], ["Bogoljubow-Indisch", ["d4", "Nf6", "c4", "e6", "Nf3", "Bb4+"]], ["Benoni-Verteidigung", ["d4", "Nf6", "c4", "c5"]],
  ["Budapester Gambit", ["d4", "Nf6", "c4", "e5"]], ["Londoner System", ["d4", "Nf6", "Bf4"]], ["Colle-System", ["d4", "d5", "Nf3", "Nf6", "e3"]], ["Moderne Verteidigung", ["d4", "g6"]],
  ["Damenindisches System", ["d4", "Nf6", "Nf3"]], ["Englisch: Symmetrievariante", ["c4", "c5"]], ["Englisch: Umgekehrtes Sizilianisch", ["c4", "e5"]],
];
/** The opening a game started with: our seven with full lines first, then the named list (longest match wins). */
export function openingOf(san: string[]): string | null {
  let best: { name: string; len: number } | null = null;
  const pick = (name: string, moves: string[]) => { if (moves.length <= san.length && moves.every((m, i) => san[i] === m) && (!best || moves.length > best.len)) best = { name, len: moves.length }; };
  for (const o of OPENINGS) pick(o.name, o.moves);
  for (const [name, moves] of NAMED) pick(name, moves);
  const direct = best as { name: string; len: number } | null;
  // transpositions: a game that reaches a known opening position by another move order still gets its name
  const t = transposed(san);
  return (t && (!direct || t.len > direct.len) ? t.name : direct?.name) ?? null;
}

let posIndex: Map<string, { name: string; len: number }> | null = null;
const posKey = (s: Chess) => chFen(s).split(" ").slice(0, 3).join(" ");
function replay(san: string[], each: (s: Chess, ply: number) => void) {
  let s = chNew();
  for (let i = 0; i < san.length; i++) { const m = chSanMove(s, san[i]); if (!m) return; s = chPlay(s, m); each(s, i + 1); }
}
function transposed(san: string[]): { name: string; len: number } | null {
  if (san.length < 3) return null;
  if (!posIndex) {
    posIndex = new Map();
    const add = (name: string, moves: string[]) => {
      if (moves.length < 3) return;
      replay(moves, (s, ply) => { if (ply === moves.length) { const k = posKey(s), had = posIndex!.get(k); if (!had || had.len < ply) posIndex!.set(k, { name, len: ply }); } });
    };
    for (const o of OPENINGS) add(o.name, o.moves);
    for (const [name, moves] of NAMED) add(name, moves);
  }
  let hit: { name: string; len: number } | null = null;
  replay(san.slice(0, 20), (s) => { const h = posIndex!.get(posKey(s)); if (h) hit = h; });
  return hit;
}

/** More openings (3.102) – every line checked in chess-learn.test.ts. */
OPENINGS.push(
  {"id": "kings-gambit", "name": "Königsgambit", "moves": ["e4", "e5", "f4", "exf4", "Nf3", "g5"], "idea": "Weiß opfert den f-Bauern, um das Zentrum zu besetzen und die f-Linie für einen schnellen Angriff zu öffnen.", "plans": ["Mit d4 und Bc4 schnell entwickeln", "Nach der Rochade die offene f-Linie für den Turm nutzen", "Den Bauern f4 mit h4 oder g3 angreifen"], "mistakes": ["Ohne Entwicklung angreifen und den König offen lassen", "Den Mehrbauern als Schwarz krampfhaft verteidigen"]},
  {"id": "scotch", "name": "Schottische Partie", "moves": ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4", "Nf6"], "idea": "Weiß öffnet sofort das Zentrum mit d4. Die Figuren kommen schnell ins Spiel, die Stellung wird offen und klar.", "plans": ["Den Springer d4 zentral halten", "Mit Nc3, Be2 und Rochade entwickeln", "Gegen Schwarz' Druck auf e4 achten"], "mistakes": ["Den Springer d4 zu oft ziehen", "Die Dame zu früh ins Zentrum bringen"]},
  {"id": "two-knights", "name": "Zweispringerspiel", "moves": ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"], "idea": "Schwarz kontert die Italienische Partie aktiv: Statt Bc5 greift der Springer sofort e4 an.", "plans": ["Weiß kann mit d3 ruhig oder mit Ng5 scharf spielen", "Schwarz sucht mit d5 Gegenspiel", "Beide Seiten rochieren früh"], "mistakes": ["Nach Ng5 den Punkt f7 vergessen", "Als Weiß zu gierig Bauern schlagen"]},
  {"id": "petrov", "name": "Russische Verteidigung", "moves": ["e4", "e5", "Nf3", "Nf6", "Nxe5", "d6", "Nf3", "Nxe4"], "idea": "Schwarz spiegelt den Angriff von Weiß: Statt e5 zu decken, greift Schwarz selbst e4 an. Sehr solide und symmetrisch.", "plans": ["Mit d4, Bd3 und Rochade die Mitte besetzen", "Schwarz entwickelt Be7 und rochiert", "Auf die offene e-Linie achten"], "mistakes": ["Sofort 3…Nxe4 spielen – nach De2 droht ein gefährliches Abzugsschach", "Die Symmetrie zu lange halten"]},
  {"id": "vienna", "name": "Wiener Partie", "moves": ["e4", "e5", "Nc3", "Nf6", "f4", "d5"], "idea": "Weiß deckt e4 mit dem Springer und bereitet f4 vor – eine Mischung aus Italienischer Partie und Königsgambit.", "plans": ["Mit f4 den Bauern e5 angreifen", "Den Königsflügel für einen Angriff nutzen", "Schwarz kontert mit d5 im Zentrum"], "mistakes": ["Als Schwarz passiv bleiben", "f4 ohne Vorbereitung und offenen König"]},
  {"id": "scandi", "name": "Skandinavische Verteidigung", "moves": ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5"], "idea": "Schwarz greift e4 sofort an und holt den Bauern mit der Dame zurück. Die Dame steht früh draußen, aber sicher auf a5.", "plans": ["Schwarz entwickelt schnell Nf6, Bf5 und c6", "Weiß gewinnt Tempo, indem er die Dame angreift", "Eine solide Struktur mit c6 und e6"], "mistakes": ["Die Dame ins Zentrum stellen, wo sie verjagt wird", "Zu viele Damenzüge statt Entwicklung"]},
  {"id": "pirc", "name": "Pirc-Verteidigung", "moves": ["e4", "d6", "d4", "Nf6", "Nc3", "g6"], "idea": "Schwarz lässt Weiß das Zentrum und greift es später mit Fianchetto-Läufer und Bauernhebeln an.", "plans": ["Läufer nach g7 und kurz rochieren", "Mit e5 oder c5 das Zentrum angreifen", "Weiß kann mit f4 sehr aggressiv spielen"], "mistakes": ["Das weiße Zentrum zu lange unbehelligt lassen", "Den Läufer g7 abtauschen lassen"]},
  {"id": "alekhine", "name": "Aljechin-Verteidigung", "moves": ["e4", "Nf6", "e5", "Nd5", "d4", "d6"], "idea": "Schwarz lockt die weißen Bauern nach vorne, um sie später als Ziele anzugreifen.", "plans": ["Den vorgerückten Bauern e5 angreifen", "Mit Bg4 oder g6 entwickeln", "Weiß sichert das Zentrum mit c4 und Nf3"], "mistakes": ["Mit dem Springer zu oft ziehen", "Als Weiß überdehnte Bauern ungeschützt lassen"]},
  {"id": "slav", "name": "Slawische Verteidigung", "moves": ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4"], "idea": "Schwarz stützt d5 mit c6 und behält den Läufer c8 frei. Später wird der Bauer c4 oft genommen und Bf5 entwickelt.", "plans": ["Mit a5 und Bf5 die Figuren aktivieren", "Weiß holt den Bauern mit a4 und e3 zurück", "Um das Feld e4 kämpfen"], "mistakes": ["Den Mehrbauern mit b5 verbissen halten", "Den Läufer c8 doch noch einsperren"]},
  {"id": "kid", "name": "Königsindische Verteidigung", "moves": ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6"], "idea": "Schwarz lässt Weiß ein großes Zentrum bauen und greift es später mit e5 oder c5 an – oft mit Angriff am Königsflügel.", "plans": ["Kurz rochieren und e5 spielen", "Mit f5 am Königsflügel angreifen", "Weiß spielt am Damenflügel mit c5"], "mistakes": ["Zu lange warten, bis Weiß alles kontrolliert", "Den Läufer g7 hergeben"]},
  {"id": "nimzo", "name": "Nimzo-Indische Verteidigung", "moves": ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4"], "idea": "Schwarz fesselt den Springer c3 und kämpft so um das Feld e4. Oft wird der Läufer gegen den Springer getauscht.", "plans": ["Weiß bekommt das Läuferpaar, Schwarz eine bessere Struktur", "Mit d5 oder c5 im Zentrum kontern", "Gegen den Doppelbauern c3/c4 spielen"], "mistakes": ["Den Läufer ohne Grund sofort tauschen", "Als Weiß die Fesselung ignorieren"]},
  {"id": "grunfeld", "name": "Grünfeld-Indische Verteidigung", "moves": ["d4", "Nf6", "c4", "g6", "Nc3", "d5", "cxd5", "Nxd5"], "idea": "Schwarz lässt Weiß ein großes Bauernzentrum und greift es dann mit Figuren und c5 an.", "plans": ["Mit Bg7 und c5 gegen d4 spielen", "Weiß stützt das Zentrum mit e4 und Nf3", "Viel Figurenspiel statt Bauernzüge"], "mistakes": ["Das weiße Zentrum vorrücken lassen, ohne Druck zu machen", "Die Entwicklung verzögern"]},
  {"id": "english", "name": "Englische Eröffnung", "moves": ["c4", "e5", "Nc3", "Nf6", "g3", "d5"], "idea": "Weiß kontrolliert d5 von der Seite. Oft ist das ein umgedrehter Sizilianer mit einem Tempo mehr.", "plans": ["Den Läufer nach g2 fianchettieren", "Am Damenflügel mit b4 Raum gewinnen", "Das Feld d5 kontrollieren"], "mistakes": ["Zu passiv auf dem Damenflügel bleiben", "Das Zentrum völlig aufgeben"]},
  {"id": "dutch", "name": "Holländische Verteidigung", "moves": ["d4", "f5", "c4", "Nf6", "g3", "e6"], "idea": "Schwarz kontrolliert e4 mit dem f-Bauern und sucht einen Angriff am Königsflügel.", "plans": ["Mit Be7, Rochade und d6 aufbauen", "Später mit Qe8–h5 angreifen", "Das Feld e4 besetzen"], "mistakes": ["Den König durch f5 zu offen lassen", "Gegen frühes Bg5 oder h4 nichts tun"]},
);

/** Middlegame tactics (3.102): each one was checked with a search – the first move is clearly the best. */
export const MIDGAME: Tactic[] = [
  {"id": "mg-skewer-b", "theme": "Spieß", "fen": "q7/8/8/3k4/8/8/5PPP/3B2K1 w - - 0 1", "solution": ["d1f3", "d5c5", "f3a8"], "explain": "Lf3+ greift König und Dame auf derselben Diagonale an. Der König muss weg – dahinter fällt die Dame."},
  {"id": "mg-pin-q", "theme": "Fesselung", "fen": "6k1/6pp/4q3/8/8/1P6/5PPP/5BK1 w - - 0 1", "solution": ["f1c4", "e6c4", "b3c4"], "explain": "Lc4 fesselt die Dame an den König: Sie darf die Diagonale nicht verlassen. Schlägt sie den Läufer, nimmt der Bauer b3 zurück."},
  {"id": "mg-disc-n", "theme": "Abzugsangriff", "fen": "4k3/pp3ppp/8/4N3/2P5/8/PP1q1PPP/4R1K1 w - - 0 1", "solution": ["e5f3", "d2e1", "f3e1"], "explain": "Der Springer zieht weg und gibt den Turm frei: Abzugsschach! Gleichzeitig greift Sf3 die Dame an. Schwarz muss die Dame für den Turm geben."},
  {"id": "mg-fork-q", "theme": "Doppelangriff", "fen": "r5k1/6pp/8/8/8/7P/5PP1/3Q2K1 w - - 0 1", "solution": ["d1d5", "g8f8", "d5a8"], "explain": "Dd5+ gibt Schach und greift zugleich den Turm a8 an. Nach dem Königszug fällt der Turm. Das Luftloch h3 schützt dich vor einem Grundreihenmatt."},
  {"id": "mg-fork-p", "theme": "Bauerngabel", "fen": "4k3/8/8/2n1b3/8/2PP4/8/1K6 w - - 0 1", "solution": ["d3d4", "e5d6", "d4c5"], "explain": "d4 greift Springer und Läufer gleichzeitig an. Der Bauer ist durch c3 gedeckt – eine Figur geht verloren."},
  {"id": "mg-m2-rooks", "theme": "Grundreihe", "fen": "2r3k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1", "solution": ["d2d8", "c8d8", "d1d8"], "explain": "Verdoppelte Türme: Der erste Turm opfert sich auf d8, der zweite schlägt zurück – Grundreihenmatt, weil die eigenen Bauern den König einsperren."},
  {"id": "mg-skewer-r", "theme": "Spieß", "fen": "4r3/8/8/4k3/8/8/6PP/R6K w - - 0 1", "solution": ["a1e1", "e5f6", "e1e8"], "explain": "Te1+ treibt den König von der e-Linie – dahinter steht der Turm e8 und geht verloren."},
  {"id": "mg-fork-n", "theme": "Springergabel", "fen": "3q3k/6pp/8/4N3/8/8/5PPP/6K1 w - - 0 1", "solution": ["e5f7", "h8g8", "f7d8"], "explain": "Sf7+ greift König und Dame gleichzeitig an. Nach dem Königszug schlägt der Springer die Dame."},
  {"id": "mg-smother", "theme": "Erstickungsmatt", "fen": "5r1k/6pp/7N/3Q4/8/8/5PPP/6K1 w - - 0 1", "solution": ["d5g8", "f8g8", "h6f7"], "explain": "Damenopfer Dg8+! Der König darf nicht schlagen (der Springer deckt g8), also nimmt der Turm. Dann Sf7# – der König ist von den eigenen Figuren erstickt."},
];

export interface Endgame { id: string; name: string; fen: string; side: "w" | "b"; goal: "mate" | "promote" | "hold"; limit: number; text: string; tips: string[] }
/** Endgames to play out against Stockfish (3.102). */
export const ENDGAMES: Endgame[] = [
  {"id": "kq", "name": "Dame gegen König", "fen": "8/8/8/4k3/8/8/8/4K2Q w - - 0 1", "side": "w", "goal": "mate", "limit": 30, "text": "Setze mit Dame und König Matt.", "tips": ["Drück den König mit der Dame an den Rand – immer einen Springerzug Abstand.", "Hol dann deinen König dazu.", "Achtung Patt: Lass dem König immer ein freies Feld, solange du nicht Matt setzt."]},
  {"id": "kr", "name": "Turm gegen König", "fen": "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", "side": "w", "goal": "mate", "limit": 40, "text": "Setze mit Turm und König Matt.", "tips": ["Der Turm schneidet den König Reihe für Reihe ab.", "Stell deinen König dem gegnerischen gegenüber (Opposition) und gib dann Schach.", "Wird der Turm angegriffen, zieh ihn ans andere Ende der Linie."]},
  {"id": "krr", "name": "Zwei Türme – Leitermatt", "fen": "8/8/3k4/8/8/8/8/R3K2R w - - 0 1", "side": "w", "goal": "mate", "limit": 20, "text": "Setze mit zwei Türmen Matt – ganz ohne König.", "tips": ["Ein Turm sperrt eine Reihe, der andere gibt auf der nächsten Schach.", "So treiben die Türme den König wie auf einer Leiter an den Rand.", "Kommt der König zu nah, zieh den Turm weit weg auf dieselbe Reihe."]},
  {"id": "kp", "name": "Bauer zur Dame", "fen": "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1", "side": "w", "goal": "promote", "limit": 25, "text": "Bring den Bauern zur Dame. Dein König steht schon richtig vor dem Bauern.", "tips": ["Der König geht vor dem Bauern her, nicht dahinter.", "Opposition: Stehen sich die Könige mit einem Feld Abstand gegenüber, muss der andere weichen.", "Zieh den Bauern erst, wenn der König ihm den Weg freigemacht hat."]},
  {"id": "rook-pawn", "name": "Randbauer – Remis halten", "fen": "k7/8/8/PK6/8/8/8/8 b - - 0 1", "side": "b", "goal": "hold", "limit": 25, "text": "Du spielst Schwarz. Halte Remis gegen den Randbauern.", "tips": ["Bleib mit dem König in der Ecke a8/b8/b7.", "Ein Randbauer gewinnt nicht, wenn der verteidigende König vor ihm steht.", "Pass auf, dass du nicht aus der Ecke gedrängt wirst."]},
  {"id": "kqk-fast", "name": "Dame – Matt in wenigen Zügen", "fen": "8/8/8/8/8/2k5/8/K2Q4 w - - 0 1", "side": "w", "goal": "mate", "limit": 15, "text": "Der König steht schon nah am Rand. Schaffst du es in höchstens 15 Zügen?", "tips": ["Dame und König arbeiten zusammen.", "Gib kein Schach ohne Plan – eng den Raum ein.", "Vorsicht vor Patt!"]},
];
