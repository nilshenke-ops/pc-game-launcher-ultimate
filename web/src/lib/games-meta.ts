// The mini games (3.79): own page, menu entry and colour each. Shared by the pages, the overview and the menu.
import { Bomb, Flag, Grid2x2, Grid3x3, Hand, LayoutGrid, Spline, CircleDot, type LucideIcon } from "lucide-react";

export type GameId = "ttt" | "flags" | "c4" | "pairs" | "snake" | "tiles" | "mines" | "rps";
export const GAMES: Record<GameId, { label: string; text: string; icon: LucideIcon; path: string; color: string; online?: boolean; tags: string }> = {
  ttt: { label: "Tic-Tac-Toe", text: "Klassisch, Umsetzen, Verschwinden oder 5×5 – lokal, gegen den Computer oder online.", icon: Grid3x3, path: "/tictactoe", color: "#a78bfa", online: true, tags: "2 Spieler · KI · Online" },
  flags: { label: "Flaggen-Quiz", text: "196 Länder erkennen – Kontinente, Zeitrennen und Online-Duell.", icon: Flag, path: "/flaggen", color: "#38bdf8", online: true, tags: "Quiz · Online-Duell" },
  c4: { label: "Vier gewinnt", text: "Steine fallen lassen, vier in eine Reihe – lokal, gegen den Computer oder online.", icon: CircleDot, path: "/vier-gewinnt", color: "#f43f5e", online: true, tags: "2 Spieler · KI · Online" },
  pairs: { label: "Memory", text: "Paare finden – allein auf Bestzeit oder zu zweit an einem Gerät.", icon: LayoutGrid, path: "/paare", color: "#34d399", tags: "1–2 Spieler" },
  snake: { label: "Snake", text: "Fressen, wachsen, nicht beißen – mit Wänden oder ohne.", icon: Spline, path: "/snake", color: "#a3e635", tags: "Arcade" },
  tiles: { label: "2048", text: "Kacheln schieben und verdoppeln, bis 2048 erscheint.", icon: Grid2x2, path: "/kacheln", color: "#fbbf24", tags: "Puzzle" },
  mines: { label: "Minesweeper", text: "Felder aufdecken, Minen markieren – drei Schwierigkeiten.", icon: Bomb, path: "/minen", color: "#fb923c", tags: "Puzzle" },
  rps: { label: "Schere, Stein, Papier", text: "Gegen den Computer oder online – auch mit Echse und Spock.", icon: Hand, path: "/schnick-schnack", color: "#f472b6", online: true, tags: "KI · Online" },
};
export const GAME_ORDER: GameId[] = ["ttt", "flags", "c4", "pairs", "snake", "tiles", "mines", "rps"];
