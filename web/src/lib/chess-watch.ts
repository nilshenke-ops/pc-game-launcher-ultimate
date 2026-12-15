// Watching top chess live (3.104): Lichess TV (the best game running right now, per channel) and Lichess
// broadcasts – the official live relays of real tournaments (World Championship, Tata Steel, Norway Chess …).
// Both are public Lichess APIs with CORS; nothing needs a sign-in.
import { chParsePgn, type PgnGame } from "./chess-pgn";

export const TV_CHANNELS = [
  { id: "best", label: "Top-Partie" }, { id: "bullet", label: "Bullet" }, { id: "blitz", label: "Blitz" },
  { id: "rapid", label: "Schnellschach" }, { id: "classical", label: "Klassisch" }, { id: "chess960", label: "Chess960" }, { id: "bot", label: "Bots" },
] as const;
export type TvChannel = (typeof TV_CHANNELS)[number]["id"];

export interface TvPlayer { name: string; title?: string; rating?: number; seconds?: number }
export type TvMsg =
  | { t: "featured"; id: string; flip: boolean; white: TvPlayer; black: TvPlayer; fen: string }
  | { t: "fen"; fen: string; lm?: string; wc?: number; bc?: number };

/** Parses one line of the TV feed (ndjson). Unknown or broken lines give null. */
export function parseTvLine(line: string): TvMsg | null {
  try {
    const m = JSON.parse(line) as { t?: string; d?: Record<string, unknown> };
    const d = m.d ?? {};
    if (m.t === "fen" && typeof d.fen === "string") return { t: "fen", fen: d.fen, lm: d.lm as string | undefined, wc: d.wc as number | undefined, bc: d.bc as number | undefined };
    if (m.t === "featured" && typeof d.fen === "string" && Array.isArray(d.players)) {
      const pl = (c: string): TvPlayer => {
        const p = (d.players as { color: string; user?: { name?: string; title?: string }; rating?: number; seconds?: number }[]).find((x) => x.color === c);
        return { name: p?.user?.name ?? (c === "white" ? "Weiß" : "Schwarz"), title: p?.user?.title, rating: p?.rating, seconds: p?.seconds };
      };
      return { t: "featured", id: String(d.id ?? ""), flip: d.orientation === "black", white: pl("white"), black: pl("black"), fen: d.fen };
    }
  } catch { /* ignore */ }
  return null;
}

/** Follows a TV channel until the signal aborts. Calls onMsg for each update; rejects when the stream breaks. */
export async function followTv(channel: TvChannel, onMsg: (m: TvMsg) => void, signal: AbortSignal): Promise<void> {
  const url = channel === "best" ? "https://lichess.org/api/tv/feed" : `https://lichess.org/api/tv/${channel}/feed`;
  const res = await fetch(url, { signal, headers: { Accept: "application/x-ndjson" } });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  const reader = res.body.getReader(), dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line) { const m = parseTvLine(line); if (m) onMsg(m); } }
  }
}

export interface Broadcast { id: string; name: string; info: string; image?: string; roundId: string; roundName: string; live: boolean; url: string }

export async function broadcastsNow(signal?: AbortSignal): Promise<Broadcast[]> {
  const res = await fetch("https://lichess.org/api/broadcast/top?nb=20", { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = (await res.json()) as { active?: { tour: { id: string; name: string; image?: string; url: string; info?: { format?: string; tc?: string; location?: string; players?: string } }; round?: { id: string; name: string; ongoing?: boolean } }[] };
  return (d.active ?? []).filter((x) => x.round?.id).map((x) => ({
    id: x.tour.id, name: x.tour.name, image: x.tour.image, url: x.tour.url, roundId: x.round!.id, roundName: x.round!.name, live: !!x.round!.ongoing,
    info: [x.tour.info?.location, x.tour.info?.format, x.tour.info?.players].filter(Boolean).join(" · "),
  }));
}

/** Splits a multi-game PGN file into single games. */
export function splitPgn(text: string): string[] {
  return text.replace(/\r/g, "").split(/\n\s*\n(?=\[Event )/).map((x) => x.trim()).filter((x) => x.startsWith("["));
}

export async function broadcastRound(roundId: string, signal?: AbortSignal): Promise<PgnGame[]> {
  const res = await fetch(`https://lichess.org/api/broadcast/round/${encodeURIComponent(roundId)}.pgn`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return splitPgn(await res.text()).map(chParsePgn);
}


// ---------- watching a person (friend) on Lichess or Chess.com

export interface Playing { name: string; online: boolean; gameId?: string }
/** Who of these Lichess names is playing right now (one request; Lichess answers with the running game id). */
export async function lichessPlaying(names: string[], signal?: AbortSignal): Promise<Playing[]> {
  const ids = [...new Set(names.map((n) => n.trim()).filter((n) => /^[A-Za-z0-9_-]{2,30}$/.test(n)))].slice(0, 100);
  if (!ids.length) return [];
  const res = await fetch(`https://lichess.org/api/users/status?ids=${encodeURIComponent(ids.join(","))}&withGameIds=true`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = (await res.json()) as { id: string; name?: string; online?: boolean; playing?: boolean; playingId?: string }[];
  return d.map((x) => ({ name: x.name ?? x.id, online: !!x.online || !!x.playing, gameId: x.playing ? x.playingId : undefined }));
}
export interface WatchGame { white: TvPlayer; black: TvPlayer; fen: string; flip?: boolean; id?: string }
/** Follows one Lichess game by id until it ends or the signal aborts (same line format as the TV feed, plus the first full game line). */
export async function followLichessGame(id: string, onMsg: (m: { game?: WatchGame; fen?: string; wc?: number; bc?: number; over?: boolean }) => void, signal: AbortSignal): Promise<void> {
  const res = await fetch(`https://lichess.org/api/stream/game/${encodeURIComponent(id)}`, { signal, headers: { Accept: "application/x-ndjson" } });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  const reader = res.body.getReader(), dec = new TextDecoder();
  let buf = "";
  const line = (l: string) => {
    let o: Record<string, unknown>; try { o = JSON.parse(l); } catch { return; }
    if (o.players && typeof o.fen === "string") {
      const pl = (c: "white" | "black"): TvPlayer => { const p = (o.players as Record<string, { user?: { name?: string; title?: string }; rating?: number; aiLevel?: number }>)[c]; return { name: p?.user?.name ?? (p?.aiLevel ? `Stockfish ${p.aiLevel}` : c === "white" ? "Weiß" : "Schwarz"), title: p?.user?.title, rating: p?.rating }; };
      onMsg({ game: { white: pl("white"), black: pl("black"), fen: o.fen as string, id }, fen: o.fen as string, over: typeof o.winner === "string" || (typeof o.status === "string" && !["started", "created"].includes(o.status as string) && o.status !== undefined && typeof o.status !== "object") });
    } else if (typeof o.fen === "string") onMsg({ fen: o.fen, wc: o.wc as number | undefined, bc: o.bc as number | undefined });
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (l) line(l); }
  }
}
/** Chess.com has no live feed – only the person's running daily games (public data), shown as they stand now. */
export async function chesscomDaily(name: string, signal?: AbortSignal): Promise<{ white: string; black: string; fen: string; url: string; turn: string }[]> {
  if (!/^[A-Za-z0-9_-]{2,30}$/.test(name)) return [];
  const res = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(name.toLowerCase())}/games`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = (await res.json()) as { games?: { white: string; black: string; fen: string; url: string; turn: string }[] };
  const last = (u: string) => u.split("/").pop() ?? u;
  return (d.games ?? []).map((g) => ({ ...g, white: last(g.white), black: last(g.black) }));
}
