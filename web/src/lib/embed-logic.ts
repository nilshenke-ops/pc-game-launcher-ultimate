// Parsing of pasted Spotify / YouTube / Twitch links into safe embed addresses. Only fixed hosts are ever produced.
export type Service = "spotify" | "youtube" | "twitch";
export interface EmbedRef { service: Service; kind: string; id: string }

const SPOTIFY_KINDS = ["track", "album", "playlist", "artist", "episode", "show"];
export function parseSpotify(input: string): EmbedRef | null {
  const s = input.trim();
  let m = /^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]{22})$/.exec(s);
  if (m) return { service: "spotify", kind: m[1]!, id: m[2]! };
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" || u.hostname !== "open.spotify.com") return null;
    m = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{22})\/?$/.exec(u.pathname);
    return m && SPOTIFY_KINDS.includes(m[1]!) ? { service: "spotify", kind: m[1]!, id: m[2]! } : null;
  } catch { return null; }
}

const YT_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "www.youtube-nocookie.com"];
export function parseYouTube(input: string): EmbedRef | null {
  try {
    const u = new URL(input.trim());
    if (u.protocol !== "https:" || !YT_HOSTS.includes(u.hostname)) return null;
    const list = u.searchParams.get("list");
    if (u.hostname === "youtu.be") { const id = u.pathname.slice(1).split("/")[0] ?? ""; return /^[\w-]{11}$/.test(id) ? { service: "youtube", kind: "video", id } : null; }
    const v = u.searchParams.get("v");
    if (v && /^[\w-]{11}$/.test(v)) return { service: "youtube", kind: "video", id: v };
    const m = /^\/(?:shorts|embed|live)\/([\w-]{11})$/.exec(u.pathname);
    if (m) return { service: "youtube", kind: "video", id: m[1]! };
    if (list && /^[\w-]{10,64}$/.test(list)) return { service: "youtube", kind: "playlist", id: list };
    return null;
  } catch { return null; }
}

export function parseTwitch(input: string): EmbedRef | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_]{2,25}$/.test(s)) return { service: "twitch", kind: "channel", id: s.toLowerCase() };
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" || !["twitch.tv", "www.twitch.tv"].includes(u.hostname)) return null;
    const m = /^\/([A-Za-z0-9_]{2,25})\/?$/.exec(u.pathname);
    return m ? { service: "twitch", kind: "channel", id: m[1]!.toLowerCase() } : null;
  } catch { return null; }
}

export function parseEmbed(service: Service, input: string): EmbedRef | null {
  return service === "spotify" ? parseSpotify(input) : service === "youtube" ? parseYouTube(input) : parseTwitch(input);
}

/** Embed address. `parent` is the host name of the page (Twitch requires it). */
export function embedUrl(r: EmbedRef, parent: string): string {
  if (r.service === "spotify") return `https://open.spotify.com/embed/${r.kind}/${r.id}`;
  if (r.service === "youtube") return r.kind === "playlist" ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(r.id)}` : `https://www.youtube-nocookie.com/embed/${r.id}`;
  return `https://player.twitch.tv/?channel=${encodeURIComponent(r.id)}&parent=${encodeURIComponent(parent)}&muted=false`;
}
export function twitchChatUrl(channel: string, parent: string): string {
  return `https://www.twitch.tv/embed/${encodeURIComponent(channel)}/chat?parent=${encodeURIComponent(parent)}&darkpopout`;
}
