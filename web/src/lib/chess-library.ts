// Saved chess games and the positions you got wrong (3.92). Everything stays on this device (localStorage).
import { chFromFen } from "./chess-pgn";
import type { Puzzle } from "./chess-online";

export interface SavedGame { id: string; at: number; white: string; black: string; result: string; san: string[]; mode: "cpu" | "local" | "online" | "import" | "lichess" | "chesscom"; name?: string; me?: "w" | "b" | "both" }
/** A position from one of your games in which you missed the best move. */
export interface Mistake { id: string; fen: string; best: string; played: string; bestSan: string; loss: number; side: "w" | "b"; game: string; at: number }

const GAMES = "pgl.mg.ch.games", MISTAKES = "pgl.mg.ch.mistakes";
const MAX_GAMES = 200, MAX_MISTAKES = 150;

function read<T>(key: string): T[] {
  try { const v = JSON.parse(localStorage.getItem(key) ?? "[]"); return Array.isArray(v) ? (v as T[]) : []; } catch { return []; }
}
function write(key: string, v: unknown[]) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ } }

const validGame = (g: SavedGame) => !!g && typeof g.id === "string" && Array.isArray(g.san) && g.san.every((m) => typeof m === "string");
export const loadGames = (): SavedGame[] => read<SavedGame>(GAMES).filter(validGame).sort((a, b) => b.at - a.at);

/** The same moves played by the same people count as one game. */
export const gameKey = (g: Pick<SavedGame, "white" | "black" | "san">) => `${g.white}|${g.black}|${g.san.join(" ")}`;

export function saveGame(g: Omit<SavedGame, "id" | "at"> & { id?: string; at?: number }): SavedGame | null {
  if (!g.san.length) return null;
  const all = loadGames();
  const dup = all.find((x) => gameKey(x) === gameKey(g));
  if (dup) return dup;
  const out: SavedGame = { ...g, id: g.id ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: g.at ?? Date.now() };
  write(GAMES, [out, ...all].slice(0, MAX_GAMES));
  return out;
}
export const renameGame = (id: string, name: string) => write(GAMES, loadGames().map((g) => (g.id === id ? { ...g, name: name.trim() || undefined } : g)));
export const deleteGame = (id: string) => { write(GAMES, loadGames().filter((g) => g.id !== id)); write(MISTAKES, loadMistakes().filter((m) => m.game !== id)); };

export function filterGames(list: SavedGame[], q: string, result: "all" | "1-0" | "0-1" | "draw"): SavedGame[] {
  const s = q.trim().toLowerCase();
  return list.filter((g) => {
    if (result === "draw" ? g.result !== "1/2-1/2" : result !== "all" && g.result !== result) return false;
    return !s || `${g.name ?? ""} ${g.white} ${g.black}`.toLowerCase().includes(s);
  });
}

export const loadMistakes = (): Mistake[] => read<Mistake>(MISTAKES).filter((m) => m && typeof m.fen === "string" && typeof m.best === "string" && chFromFen(m.fen));
export function addMistakes(add: Mistake[]) {
  if (!add.length) return;
  const have = new Set(loadMistakes().map((m) => m.id));
  const fresh = add.filter((m) => !have.has(m.id) && (have.add(m.id), true));
  if (fresh.length) write(MISTAKES, [...fresh, ...loadMistakes()].slice(0, MAX_MISTAKES));
}
export const removeMistake = (id: string) => write(MISTAKES, loadMistakes().filter((m) => m.id !== id));

/** A stored mistake as a puzzle: find the move the engine wanted. */
export const mistakePuzzle = (m: Mistake): Puzzle => ({ id: m.id, title: "Aus deiner Partie", fen: m.fen, solution: [m.best], rating: 0, themes: [], url: "" });

/** The five moments that swung a game the most: the mover's winning chances before and after (both from the mover's view). */
export function keyMoments(swings: { ply: number; loss: number }[], n = 5): { ply: number; loss: number }[] {
  return swings.filter((s) => s.loss >= 10).sort((a, b) => b.loss - a.loss).slice(0, n).sort((a, b) => a.ply - b.ply);
}

// The engine's evaluation of a game is kept too, so a game opens at once even days later (and the tab may have been closed meanwhile).
const EVALS = "pgl.mg.ch.evals", MAX_EVALS = 40;
export interface StoredEval { cp?: number | null; mate?: number | null; best?: string; bestUci?: string; second?: { cp: number | null; mate: number | null } | null }
export const movesKey = (san: string[]) => { let h = 5381; const s = san.join(" "); for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return `${san.length}:${h.toString(36)}`; };
export function loadEvals(san: string[]): StoredEval[] | null {
  try { const all = JSON.parse(localStorage.getItem(EVALS) ?? "{}") as Record<string, { at: number; e: StoredEval[] }>; const v = all[movesKey(san)]; return v && v.e.length === san.length + 1 ? v.e : null; } catch { return null; }
}
export function saveEvals(san: string[], e: StoredEval[]) {
  try {
    const all = JSON.parse(localStorage.getItem(EVALS) ?? "{}") as Record<string, { at: number; e: StoredEval[] }>;
    all[movesKey(san)] = { at: Date.now(), e: e.map((x) => ({ cp: x.cp ?? null, mate: x.mate ?? null, best: x.best, bestUci: x.bestUci, ...(x.second !== undefined ? { second: x.second } : {}) })) };
    const keep = Object.entries(all).sort((a, b) => b[1].at - a[1].at).slice(0, MAX_EVALS);
    localStorage.setItem(EVALS, JSON.stringify(Object.fromEntries(keep)));
  } catch { /* storage full or blocked */ }
}

/** Positions you saved from a game (3.100): a FEN you can set up again later – against a bot, a friend or alone. */
export interface SavedPos { id: string; at: number; fen: string; label: string }
const POSITIONS = "pgl.mg.ch.positions", MAX_POS = 40;
export const loadPositions = (): SavedPos[] => read<SavedPos>(POSITIONS).filter((p) => p && typeof p.fen === "string" && chFromFen(p.fen)).sort((a, b) => b.at - a.at);
export function savePosition(fen: string, label: string): SavedPos | null {
  if (!chFromFen(fen)) return null;
  const old = loadPositions().filter((p) => p.fen !== fen);
  const p: SavedPos = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: Date.now(), fen, label: label.trim() || "Position" };
  write(POSITIONS, [p, ...old].slice(0, MAX_POS)); return p;
}
export const deletePosition = (id: string) => write(POSITIONS, loadPositions().filter((p) => p.id !== id));
