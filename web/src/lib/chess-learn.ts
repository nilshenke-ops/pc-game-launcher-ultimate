// Learning content (3.93): seven openings with their ideas, and tactics puzzles. Every move and position is checked
// against the rules in chess-learn.test.ts – nothing here is made up on the fly.
import type { Puzzle } from "./chess-online";
import type { SavedGame } from "./chess-library";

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
];
/** The opening a game started with: our seven with full lines first, then the named list (longest match wins). */
export function openingOf(san: string[]): string | null {
  let best: { name: string; len: number } | null = null;
  const pick = (name: string, moves: string[]) => { if (moves.length <= san.length && moves.every((m, i) => san[i] === m) && (!best || moves.length > best.len)) best = { name, len: moves.length }; };
  for (const o of OPENINGS) pick(o.name, o.moves);
  for (const [name, moves] of NAMED) pick(name, moves);
  return (best as { name: string } | null)?.name ?? null;
}
