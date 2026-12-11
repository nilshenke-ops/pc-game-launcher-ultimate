// The mini games (3.79, six more in 3.80): own page, menu entry and colour each. Shared by the pages, the overview and the menu.
import { Bomb, BrickWall, Calculator, ChessKnight, CircleDot, Crown, Disc, Flag, Grid2x2, Grid3x3, Hand, Hash, LayoutGrid, Ship, Spline, SquareSquare, Target, type LucideIcon } from "lucide-react";

export type GameId = "ttt" | "flags" | "c4" | "pairs" | "snake" | "tiles" | "mines" | "rps" | "reversi" | "ships" | "sudoku" | "math" | "hockey" | "bricks" | "chess" | "dame" | "muehle";
/** Filter groups on the overview: duo = two people on one device, solo = alone, think = puzzles and strategy. */
export type GameKind = "online" | "duo" | "solo" | "think" | "arcade";
export const GAMES: Record<GameId, { label: string; text: string; icon: LucideIcon; path: string; color: string; online?: boolean; tags: string; kinds: GameKind[] }> = {
  ttt: { label: "Tic-Tac-Toe", text: "Klassisch, Umsetzen, Verschwinden oder 5×5 – lokal, gegen den Computer oder online.", icon: Grid3x3, path: "/tictactoe", color: "#a78bfa", online: true, tags: "2 Spieler · KI · Online", kinds: ["duo", "solo", "think", "online"] },
  flags: { label: "Flaggen-Quiz", text: "196 Länder erkennen – Kontinente, Zeitrennen und Online-Duell.", icon: Flag, path: "/flaggen", color: "#38bdf8", online: true, tags: "Quiz · Online-Duell", kinds: ["solo", "online"] },
  c4: { label: "Vier gewinnt", text: "Steine fallen lassen, vier in eine Reihe – lokal, gegen den Computer oder online.", icon: CircleDot, path: "/vier-gewinnt", color: "#f43f5e", online: true, tags: "2 Spieler · KI · Online", kinds: ["duo", "solo", "think", "online"] },
  pairs: { label: "Memory", text: "Paare finden – allein auf Bestzeit oder zu zweit an einem Gerät.", icon: LayoutGrid, path: "/paare", color: "#34d399", tags: "1–2 Spieler", kinds: ["duo", "solo", "think"] },
  snake: { label: "Snake", text: "Fressen, wachsen, nicht beißen – mit Wänden oder ohne.", icon: Spline, path: "/snake", color: "#a3e635", tags: "Arcade", kinds: ["solo", "arcade"] },
  tiles: { label: "2048", text: "Kacheln schieben und verdoppeln, bis 2048 erscheint.", icon: Grid2x2, path: "/kacheln", color: "#fbbf24", tags: "Puzzle", kinds: ["solo", "think"] },
  mines: { label: "Minesweeper", text: "Felder aufdecken, Minen markieren – drei Schwierigkeiten.", icon: Bomb, path: "/minen", color: "#fb923c", tags: "Puzzle", kinds: ["solo", "think"] },
  rps: { label: "Schere, Stein, Papier", text: "Gegen den Computer oder online – auch mit Echse und Spock.", icon: Hand, path: "/schnick-schnack", color: "#f472b6", online: true, tags: "KI · Online", kinds: ["solo", "online"] },
  chess: { label: "Schach", text: "Alle Regeln, Figuren aus Blender und ein Computer in drei Stärken – oder zu zweit und online.", icon: ChessKnight, path: "/schach", color: "#d4a373", online: true, tags: "2 Spieler · KI · Online", kinds: ["duo", "solo", "think", "online"] },
  dame: { label: "Dame", text: "Schlagzwang, Mehrfachsprünge und fliegende Damen – gegen den Computer, zu zweit oder online.", icon: Crown, path: "/dame", color: "#e11d48", online: true, tags: "2 Spieler · KI · Online", kinds: ["duo", "solo", "think", "online"] },
  muehle: { label: "Mühle", text: "Neun Steine setzen, ziehen, springen – Mühlen schließen und Steine nehmen.", icon: SquareSquare, path: "/muehle", color: "#c2410c", online: true, tags: "2 Spieler · KI · Online", kinds: ["duo", "solo", "think", "online"] },
  reversi: { label: "Reversi", text: "Steine einklemmen und umdrehen – gegen den Computer, zu zweit oder online.", icon: Disc, path: "/reversi", color: "#10b981", online: true, tags: "2 Spieler · KI · Online", kinds: ["duo", "solo", "think", "online"] },
  ships: { label: "Schiffe versenken", text: "Flotte aufstellen und die gegnerische versenken – gegen den Computer oder online.", icon: Ship, path: "/schiffe", color: "#0ea5e9", online: true, tags: "KI · Online", kinds: ["solo", "think", "online"] },
  sudoku: { label: "Sudoku", text: "Immer neue Rätsel mit genau einer Lösung – Notizen, Tipps und Bestzeiten.", icon: Hash, path: "/sudoku", color: "#818cf8", tags: "Puzzle", kinds: ["solo", "think"] },
  math: { label: "Kopfrechnen", text: "60 Sekunden, so viele Aufgaben wie möglich – drei Stufen.", icon: Calculator, path: "/kopfrechnen", color: "#facc15", tags: "Tempo · Rekord", kinds: ["solo", "think"] },
  hockey: { label: "Air-Hockey", text: "Schnelles Tischspiel – gegen den Computer oder zu zweit an einem Gerät.", icon: Target, path: "/air-hockey", color: "#22d3ee", tags: "Arcade · 2 Spieler", kinds: ["duo", "solo", "arcade"] },
  bricks: { label: "Ziegelbrecher", text: "Ball abprallen lassen, alle Ziegel abräumen – Level für Level.", icon: BrickWall, path: "/ziegel", color: "#fb7185", tags: "Arcade", kinds: ["solo", "arcade"] },
};
export const GAME_ORDER: GameId[] = ["chess", "ttt", "c4", "reversi", "dame", "muehle", "ships", "flags", "hockey", "bricks", "snake", "tiles", "sudoku", "mines", "math", "pairs", "rps"];
