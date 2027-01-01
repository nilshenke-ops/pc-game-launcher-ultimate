// Chess online services (3.87): loads your own games from Chess.com (official public data API, read-only) and
// from Lichess (public API), the server analysis Lichess made for a game, single cloud evaluations and the daily
// puzzle. Imports a game to Lichess so it can be analysed there. Everything runs in the browser, only on request,
// one request at a time – both services ask for that. No account, password or token is used or stored.
import { chParsePgn, chUci } from "./chess-pgn";
import { chFen } from "./minigames3";

export type Source = "chesscom" | "lichess";
export interface OnlinePlayer { name: string; rating?: number; accuracy?: number; analysis?: { inaccuracy: number; mistake: number; blunder: number } }
/** Lichess server analysis: one entry per position after each move. */
export interface LiEval { eval?: number; mate?: number; best?: string; variation?: string; judgment?: { name: "Inaccuracy" | "Mistake" | "Blunder"; comment?: string } }
export interface OnlineGame {
  source: Source; id: string; url: string; pgn: string; white: OnlinePlayer; black: OnlinePlayer;
  result: "1-0" | "0-1" | "1/2-1/2" | "*"; date: number; speed: string; opening?: string; analysis?: LiEval[];
}

export class OnlineError extends Error { constructor(public kind: "notfound" | "busy" | "blocked" | "network" | "bad", msg: string) { super(msg); } }

const CC_USER = /^[A-Za-z0-9_-]{3,25}$/, LI_USER = /^[A-Za-z0-9_-]{2,30}$/;
export const validUser = (src: Source, name: string) => (src === "chesscom" ? CC_USER : LI_USER).test(name.trim());

async function get(url: string, init: RequestInit = {}, timeout = 15000): Promise<Response> {
  let res: Response;
  try { res = await fetch(url, { ...init, signal: init.signal ?? AbortSignal.timeout(timeout) }); }
  catch (e) { if ((e as Error)?.name === "AbortError") throw e; throw new OnlineError("network", "Keine Verbindung – bist du online?"); }
  if (res.status === 404) throw new OnlineError("notfound", "Nicht gefunden");
  if (res.status === 429) throw new OnlineError("busy", "Der Dienst bremst gerade – in einer Minute nochmal versuchen.");
  if (res.status === 403) throw new OnlineError("blocked", "Der Dienst lässt die Anfrage gerade nicht zu – später nochmal versuchen.");
  if (!res.ok) throw new OnlineError("bad", `Fehler ${res.status}`);
  return res;
}

const resultOf = (pgn: string): OnlineGame["result"] => {
  const r = /\[Result "([^"]+)"\]/.exec(pgn)?.[1];
  return r === "1-0" || r === "0-1" || r === "1/2-1/2" ? r : "*";
};

// ---------- Chess.com (https://www.chess.com/news/view/published-data-api)
interface CcGame { url: string; pgn?: string; end_time: number; time_class: string; rules: string; white: { username: string; rating: number }; black: { username: string; rating: number }; accuracies?: { white: number; black: number }; eco?: string }
const fromCc = (g: CcGame): OnlineGame => ({
  source: "chesscom", id: g.url, url: g.url, pgn: g.pgn!, result: resultOf(g.pgn!), date: g.end_time * 1000, speed: g.time_class,
  white: { name: g.white.username, rating: g.white.rating, accuracy: g.accuracies?.white }, black: { name: g.black.username, rating: g.black.rating, accuracy: g.accuracies?.black },
  opening: /\[ECOUrl "[^"]*\/openings\/([^"]+)"\]/.exec(g.pgn!)?.[1]?.replace(/-/g, " ").replace(/\.\.\./g, "…"),
});

// ---------- a pasted link ("Teilen" on Chess.com or Lichess)
export interface GameLink { source: Source; id: string; daily?: boolean; /** Players named in the shared text or in the link. */ names?: string[] }
/** The game a pasted text leads to, or null. Chess.com's share text also names both players ("A vs B - https://…"). */
export function gameLink(text: string): GameLink | null {
  const cc = /(?:^|[\s/])(?:www\.)?chess\.com\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?(?:analysis\/)?(?:game\/(live\/|daily\/)?|(live|daily)\/game\/)(\d{4,18})(?![\d])([^\s]*)/i.exec(text);
  if (cc) {
    const user = /[?&]username=([A-Za-z0-9_-]{3,25})/.exec(cc[4])?.[1], vs = /([A-Za-z0-9_-]{3,25})\s+(?:vs\.?|gegen)\s+([A-Za-z0-9_-]{3,25})/i.exec(text), names = [...(user ? [user] : []), ...(vs ? [vs[1], vs[2]] : [])];
    return { source: "chesscom", id: cc[3], ...(/daily/i.test(cc[1] ?? cc[2] ?? "") ? { daily: true } : {}), ...(names.length ? { names } : {}) };
  }
  const li = /(?:^|[\s/])lichess\.org\/([A-Za-z0-9]{8})(?:[A-Za-z0-9]{4})?(?=$|[\s/?#])/.exec(text);
  return li && !/^(?:training|analysis|practice|streamer|patronage|variants?)$/i.test(li[1]) ? { source: "lichess", id: li[1] } : null;
}

/**
 * One game of a player by its number. Chess.com has no address for a single game, only one list per month – the numbers grow with time, so
 * the right month is found in a few steps instead of reading all of them.
 */
export async function chessComGameById(user: string, link: GameLink, signal?: AbortSignal): Promise<OnlineGame> {
  const name = user.trim().toLowerCase();
  if (!CC_USER.test(name)) throw new OnlineError("bad", "Ungültiger Chess.com-Name");
  const arch = (await (await get(`https://api.chess.com/pub/player/${encodeURIComponent(name)}/games/archives`, { signal })).json()) as { archives?: string[] };
  let months = (arch.archives ?? []).filter((u) => u.startsWith("https://api.chess.com/pub/player/"));
  const want = Number(link.id), kind = link.daily ? "/daily/" : "/live/";
  const no = (g: CcGame) => (g.url.includes(kind) ? Number(/(\d+)\/?$/.exec(g.url)?.[1] ?? NaN) : NaN);
  const look = async (m: string) => {
    const games = ((await (await get(m, { signal })).json()) as { games?: CcGame[] }).games ?? [], hit = games.find((g) => no(g) === want), ids = games.map(no).filter((x) => !Number.isNaN(x));
    if (hit && (hit.rules !== "chess" || !hit.pgn)) throw new OnlineError("bad", "Das ist eine Schach-Variante – hier geht nur normales Schach.");
    return { hit, min: ids.length ? Math.min(...ids) : null, max: ids.length ? Math.max(...ids) : null };
  };
  for (let step = 0; months.length && step < 30; step++) {
    // Newest month first (that is nearly always the one), then always the middle. Daily games end long after they got their number: one by one.
    const i = step === 0 || link.daily ? months.length - 1 : months.length >> 1, r = await look(months[i]);
    if (r.hit) return fromCc(r.hit);
    if (link.daily || r.min == null) months = months.filter((_, k) => k !== i);
    else if (want < r.min) months = months.slice(0, i);
    else if (want > r.max!) months = months.slice(i + 1);
    else break;                                                                        // it would have to be in this month
  }
  throw new OnlineError("notfound", "Partie nicht gefunden");
}

/** The latest games of a Chess.com player (normal chess only), newest first. Reads the last one or two months. */
export async function chessComGames(user: string, signal?: AbortSignal, max = 30): Promise<OnlineGame[]> {
  const name = user.trim().toLowerCase();
  if (!CC_USER.test(name)) throw new OnlineError("bad", "Ungültiger Chess.com-Name");
  const arch = (await (await get(`https://api.chess.com/pub/player/${encodeURIComponent(name)}/games/archives`, { signal })).json()) as { archives?: string[] };
  const months = (arch.archives ?? []).filter((u) => u.startsWith("https://api.chess.com/pub/player/")).slice(-2).reverse();
  const out: OnlineGame[] = [];
  for (const m of months) { // one after another, as Chess.com asks
    const data = (await (await get(m, { signal })).json()) as { games?: CcGame[] };
    for (const g of data.games ?? []) {
      if (g.rules !== "chess" || !g.pgn) continue;
      out.push(fromCc(g));
    }
    if (out.length >= max) break;
  }
  return out.sort((a, b) => b.date - a.date).slice(0, max);
}

export interface CcProfile { name: string; avatar?: string; title?: string; country?: string; ratings: { kind: string; rating: number; best?: number; win: number; loss: number; draw: number }[]; puzzle?: number }
/** Public profile and ratings of a Chess.com player (read-only, no password). */
export async function chessComProfile(user: string, signal?: AbortSignal): Promise<CcProfile> {
  const name = user.trim().toLowerCase();
  if (!CC_USER.test(name)) throw new OnlineError("bad", "Ungültiger Chess.com-Name");
  const p = (await (await get(`https://api.chess.com/pub/player/${encodeURIComponent(name)}`, { signal })).json()) as { url?: string; username?: string; avatar?: string; title?: string; country?: string };
  type R = { last?: { rating: number }; best?: { rating: number }; record?: { win: number; loss: number; draw: number } };
  const st = (await (await get(`https://api.chess.com/pub/player/${encodeURIComponent(name)}/stats`, { signal })).json()) as Record<string, R | { highest?: { rating: number } } | undefined>;
  const ratings = (["chess_rapid", "chess_blitz", "chess_bullet", "chess_daily"] as const).flatMap((k) => {
    const r = st[k] as R | undefined;
    return r?.last ? [{ kind: k.slice(6), rating: r.last.rating, best: r.best?.rating, win: r.record?.win ?? 0, loss: r.record?.loss ?? 0, draw: r.record?.draw ?? 0 }] : [];
  });
  const avatar = p.avatar && /^https:\/\/([a-z0-9-]+\.)*(chess\.com|chesscomfiles\.com)\//.test(p.avatar) ? p.avatar : undefined;
  return { name: p.url?.split("/").pop() ?? p.username ?? name, avatar, title: p.title, country: p.country?.split("/").pop(), ratings, puzzle: (st.tactics as { highest?: { rating: number } } | undefined)?.highest?.rating };
}

// ---------- Lichess (https://lichess.org/api)
interface LiGame {
  id: string; createdAt: number; lastMoveAt: number; speed: string; variant: string; winner?: "white" | "black"; status: string; pgn?: string;
  players: Record<"white" | "black", { user?: { name: string }; name?: string; aiLevel?: number; rating?: number; analysis?: { inaccuracy: number; mistake: number; blunder: number; accuracy?: number } }>;
  opening?: { name: string }; analysis?: LiEval[];
}
const liPlayer = (p: LiGame["players"]["white"]): OnlinePlayer => ({
  name: p.user?.name ?? p.name ?? (p.aiLevel ? `Stockfish ${p.aiLevel}` : "?"), rating: p.rating,
  accuracy: p.analysis?.accuracy, analysis: p.analysis ? { inaccuracy: p.analysis.inaccuracy, mistake: p.analysis.mistake, blunder: p.analysis.blunder } : undefined,
});
const fromLi = (g: LiGame): OnlineGame => ({
  source: "lichess", id: g.id, url: `https://lichess.org/${g.id}`, pgn: g.pgn ?? "", date: g.lastMoveAt ?? g.createdAt, speed: g.speed,
  result: g.winner === "white" ? "1-0" : g.winner === "black" ? "0-1" : g.status === "started" || g.status === "created" ? "*" : "1/2-1/2",
  white: liPlayer(g.players.white), black: liPlayer(g.players.black), opening: g.opening?.name, analysis: g.analysis,
});
const LI_Q = "evals=true&accuracy=true&pgnInJson=true&opening=true&clocks=false&literate=false";

/** The latest games of a Lichess player (standard chess), with Lichess' analysis where one exists. */
export async function lichessGames(user: string, signal?: AbortSignal, max = 20): Promise<OnlineGame[]> {
  const name = user.trim();
  if (!LI_USER.test(name)) throw new OnlineError("bad", "Ungültiger Lichess-Name");
  const res = await get(`https://lichess.org/api/games/user/${encodeURIComponent(name)}?max=${max}&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence&${LI_Q}`, { signal, headers: { Accept: "application/x-ndjson" } }, 25000);
  const text = await res.text();
  return text.split("\n").filter(Boolean).map((l) => JSON.parse(l) as LiGame).filter((g) => g.variant === "standard").map(fromLi);
}

/** One Lichess game with its analysis (for an imported game after "Request a computer analysis"). */
export async function lichessGame(id: string, signal?: AbortSignal): Promise<OnlineGame> {
  if (!/^[A-Za-z0-9]{8}$/.test(id)) throw new OnlineError("bad", "Ungültige Partie");
  const res = await get(`https://lichess.org/game/export/${id}?${LI_Q}`, { signal, headers: { Accept: "application/json" } });
  return fromLi((await res.json()) as LiGame);
}

/** Imports a game to Lichess (public there, like lichess.org/paste) and returns its id and address. */
export async function lichessImport(pgn: string): Promise<{ id: string; url: string }> {
  const res = await get("https://lichess.org/api/import", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body: new URLSearchParams({ pgn }).toString() }, 20000);
  const d = (await res.json()) as { id?: string; url?: string };
  if (!d.id || !/^[A-Za-z0-9]{8}$/.test(d.id)) throw new OnlineError("bad", "Lichess hat die Partie nicht angenommen");
  return { id: d.id, url: `https://lichess.org/${d.id}` };
}

/** The Lichess analysis board with the moves of a game – opens without an account; Stockfish runs in the browser. */
export const lichessBoardUrl = (san: string[], fen?: string) =>
  fen ? `https://lichess.org/analysis/standard/${fen.replace(/ /g, "_")}` : `https://lichess.org/analysis/pgn/${san.map(encodeURIComponent).join("_")}`;

// ---------- cloud evaluation (Stockfish results Lichess has stored for about 320 million positions)
export interface CloudEval { depth: number; cp?: number; mate?: number; line: string[] }
const cloudCache = new Map<string, CloudEval | null>();
export async function lichessCloudEval(fen: string, signal?: AbortSignal): Promise<CloudEval | null> {
  if (cloudCache.has(fen)) return cloudCache.get(fen)!;
  try {
    const res = await get(`https://lichess.org/api/cloud-eval?fen=${encodeURIComponent(fen)}`, { signal });
    const d = (await res.json()) as { depth: number; pvs?: { cp?: number; mate?: number; moves: string }[] };
    const pv = d.pvs?.[0];
    const r = pv ? { depth: d.depth, cp: pv.cp, mate: pv.mate, line: pv.moves.split(" ") } : null;
    cloudCache.set(fen, r); return r;
  } catch (e) {
    if (e instanceof OnlineError && e.kind === "notfound") { cloudCache.set(fen, null); return null; }
    throw e;
  }
}

// ---------- daily puzzle
export interface Puzzle { title?: string; id: string; fen: string; lastMove?: string; solution: string[]; rating: number; themes: string[]; url: string }
/** The Lichess puzzle of the day: the position before the opponent's last move, then the solution moves (UCI). */
export async function lichessDaily(signal?: AbortSignal): Promise<Puzzle> {
  const d = (await (await get("https://lichess.org/api/puzzle/daily", { signal, headers: { Accept: "application/json" } })).json()) as
    { game: { pgn: string }; puzzle: { id: string; fen?: string; lastMove?: string; solution: string[]; rating: number; themes: string[]; initialPly: number } };
  // newer answers carry the position; otherwise replay the game up to the puzzle
  const g = d.puzzle.fen ? null : chParsePgn(d.game.pgn);
  const pos = g?.states[Math.min(d.puzzle.initialPly + 1, g.states.length - 1)];
  const fen = d.puzzle.fen ?? (pos ? chFen(pos) : "");
  if (!fen || !d.puzzle.solution?.length) throw new OnlineError("bad", "Die Aufgabe ließ sich nicht lesen");
  return { id: d.puzzle.id, fen, lastMove: d.puzzle.lastMove, solution: d.puzzle.solution, rating: d.puzzle.rating, themes: d.puzzle.themes ?? [], url: `https://lichess.org/training/${d.puzzle.id}` };
}

// ---------- Chess.com: profile, ratings, running daily games and the puzzle of the day (all read-only)
export interface CcLive { url: string; fen: string; turn: "white" | "black"; moveBy: number; white: string; black: string; timeControl: string }
const ccName = (user: string) => { const n = user.trim().toLowerCase(); if (!CC_USER.test(n)) throw new OnlineError("bad", "Ungültiger Chess.com-Name"); return encodeURIComponent(n); };

/** Daily (correspondence) games that are running right now. Chess.com only allows moves on chess.com itself. */
export async function chessComRunning(user: string, signal?: AbortSignal): Promise<CcLive[]> {
  const d = (await (await get(`https://api.chess.com/pub/player/${ccName(user)}/games`, { signal })).json()) as
    { games?: { url: string; fen: string; turn: "white" | "black"; move_by: number; white: string; black: string; time_control: string; rules: string }[] };
  const nm = (u: string) => u.split("/").pop() ?? u;
  return (d.games ?? []).filter((g) => g.rules === "chess" && g.fen).map((g) => ({ url: g.url, fen: g.fen, turn: g.turn, moveBy: g.move_by * 1000, white: nm(g.white), black: nm(g.black), timeControl: g.time_control }));
}
/** The Chess.com puzzle of the day (the solving side is to move; `solution` is in UCI like the Lichess one). */
export async function chessComDaily(signal?: AbortSignal): Promise<Puzzle> {
  const d = (await (await get("https://api.chess.com/pub/puzzle", { signal })).json()) as { url: string; fen: string; pgn: string; title?: string };
  const g = chParsePgn(d.pgn);
  if (g.error || !g.moves.length) throw new OnlineError("bad", "Die Aufgabe ließ sich nicht lesen");
  return { id: d.url.split("/").pop() ?? "", fen: d.fen, solution: g.moves.map(chUci), rating: 0, themes: [], url: d.url, title: d.title };
}
