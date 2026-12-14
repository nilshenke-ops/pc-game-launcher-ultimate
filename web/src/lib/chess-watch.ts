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
