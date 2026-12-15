// Play on Lichess from this site (3.87) with the official Board API (lichess.org/api#tag/Board) – the interface
// Lichess offers for external boards and apps. Sign-in is Lichess' own OAuth with PKCE: the person logs in on
// lichess.org and allows "play games"; this site never sees the password. The access token stays only in this
// browser (localStorage, never synced) and is revoked again with "Abmelden".
// Fair play: Lichess forbids engine help during a game – the chess page switches its analysis off while one runs.

const TOKEN_KEY = "pgl.lichess.auth", PKCE_KEY = "pgl.lichess.pkce", ERR_KEY = "pgl.lichess.err";
const CLIENT_ID = "nexus-gaming-hub";
const SCOPES = "board:play challenge:write follow:read follow:write";
const API = "https://lichess.org";

export interface LichessAuth { token: string; user: string; exp: number; scope?: string }
/** Signed in with the permission to read and change the Lichess friends list (older sign-ins have to be repeated once). */
export const lichessCanFollow = () => !!lichessAuth()?.scope?.includes("follow:write");
export function lichessAuth(): LichessAuth | null {
  try {
    const a = JSON.parse(localStorage.getItem(TOKEN_KEY) ?? "null") as LichessAuth | null;
    return a && a.token && a.exp > Date.now() ? a : null;
  } catch { return null; }
}
/** A message from the last sign-in attempt (shown once). */
export function lichessLoginError(): string | null {
  try { const e = localStorage.getItem(ERR_KEY); localStorage.removeItem(ERR_KEY); return e; } catch { return null; }
}

const b64url = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const redirectUri = () => location.origin + location.pathname;

/** Opens Lichess' sign-in in a small window; this page stays where it is. Without pop-ups the page itself goes
 *  there and comes back to `back`. Lichess cuts the link between the windows (COOP), so this page learns about the
 *  result through localStorage (`onLichessAuthChange`). */
export async function lichessLogin(back = "#/schach"): Promise<void> {
  const w = 520, h = 720;
  const pop = window.open("about:blank", "pgl-lichess", `popup=yes,width=${w},height=${h},left=${Math.max(0, (screen.width - w) / 2)},top=${Math.max(0, (screen.height - h) / 2)}`);
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  // localStorage, not sessionStorage: the small window has its own session
  localStorage.setItem(PKCE_KEY, JSON.stringify({ verifier, state, redirect: redirectUri(), back, popup: !!pop, at: Date.now() }));
  const q = new URLSearchParams({ response_type: "code", client_id: CLIENT_ID, redirect_uri: redirectUri(), code_challenge_method: "S256", code_challenge: challenge, scope: SCOPES, state });
  const url = `${API}/oauth?${q}`;
  if (!pop) { location.assign(url); return; }
  pop.location.href = url;
}

/** Calls `fn` when a sign-in finished in the small window (or anywhere else on this device). */
export function onLichessAuthChange(fn: () => void): () => void {
  const on = (e: StorageEvent) => { if (e.key === TOKEN_KEY || e.key === ERR_KEY) fn(); };
  window.addEventListener("storage", on);
  return () => window.removeEventListener("storage", on);
}

/** Called once at start: finishes a sign-in when Lichess sent the person back with ?code=…&state=… */
export async function lichessFinishLogin(): Promise<void> {
  const q = new URLSearchParams(location.search);
  if (!q.has("state") || (!q.has("code") && !q.has("error"))) return;
  let saved: { verifier: string; state: string; redirect: string; back: string; popup?: boolean; at?: number } | null = null;
  try { saved = JSON.parse(localStorage.getItem(PKCE_KEY) ?? "null"); } catch { /* no storage */ }
  if (!saved || saved.state !== q.get("state") || (saved.at && Date.now() - saved.at > 30 * 60000)) return; // not ours
  localStorage.removeItem(PKCE_KEY);
  // in the small window: close it (the page that opened it notices through localStorage); if the browser does not
  // let us close it, it simply shows the chess page.
  const clean = () => { history.replaceState(null, "", saved!.redirect + saved!.back); if (saved!.popup) window.close(); };
  const fail = (m: string) => { try { localStorage.setItem(ERR_KEY, m); } catch { /* ignore */ } clean(); };
  if (q.get("error")) return fail(q.get("error") === "access_denied" ? "Anmeldung bei Lichess abgebrochen." : "Lichess hat die Anmeldung abgelehnt.");
  try {
    const res = await fetch(`${API}/api/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", code: q.get("code")!, code_verifier: saved.verifier, redirect_uri: saved.redirect, client_id: CLIENT_ID }).toString() });
    if (!res.ok) return fail("Lichess hat die Anmeldung nicht bestätigt – bitte nochmal versuchen.");
    const tok = (await res.json()) as { access_token: string; expires_in: number };
    const me = await fetch(`${API}/api/account`, { headers: { Authorization: `Bearer ${tok.access_token}` } });
    const user = me.ok ? ((await me.json()) as { username: string }).username : "Lichess";
    localStorage.setItem(TOKEN_KEY, JSON.stringify({ token: tok.access_token, user, scope: SCOPES, exp: Date.now() + Math.max(60, tok.expires_in) * 1000 }));
    clean();
  } catch { fail("Keine Verbindung zu Lichess."); }
}

/** Signs out here and revokes the token at Lichess. */
export async function lichessLogout() {
  const a = lichessAuth();
  localStorage.removeItem(TOKEN_KEY);
  if (a) try { await fetch(`${API}/api/token`, { method: "DELETE", headers: { Authorization: `Bearer ${a.token}` } }); } catch { /* gone anyway */ }
}

export class LichessError extends Error { constructor(public status: number, msg: string) { super(msg); } }
async function call(path: string, init: RequestInit = {}) {
  const a = lichessAuth();
  if (!a) throw new LichessError(401, "Nicht bei Lichess angemeldet");
  const res = await fetch(API + path, { ...init, headers: { ...(init.headers ?? {}), Authorization: `Bearer ${a.token}` } });
  if (res.status === 401) { localStorage.removeItem(TOKEN_KEY); throw new LichessError(401, "Die Lichess-Anmeldung ist abgelaufen – bitte neu anmelden."); }
  if (res.status === 429) throw new LichessError(429, "Lichess bremst gerade – kurz warten.");
  if (!res.ok) {
    let msg = `Lichess: Fehler ${res.status}`;
    try { const j = await res.json() as { error?: string | Record<string, string[]> }; if (typeof j.error === "string") msg = j.error; else if (j.error) msg = Object.values(j.error).flat().join(" "); } catch { /* no json */ }
    throw new LichessError(res.status, msg);
  }
  return res;
}
/** Reads a newline-delimited JSON stream until it ends or `signal` aborts. */
async function stream(path: string, onLine: (o: unknown) => void, signal: AbortSignal, init: RequestInit = {}) {
  const res = await call(path, { ...init, signal });
  const reader = res.body!.getReader(), dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1); if (line) try { onLine(JSON.parse(line)); } catch { /* keep-alive */ } }
  }
}
const form = (o: Record<string, string | number | boolean>) => ({ method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(Object.entries(o).map(([k, v]) => [k, String(v)])).toString() });

export interface LiEvent { type: "gameStart" | "gameFinish" | "challenge" | "challengeCanceled" | "challengeDeclined"; game?: { gameId: string; color: "white" | "black"; opponent?: { username: string; rating?: number }; speed?: string } }
export interface LiPlayer { id?: string; name?: string; rating?: number; aiLevel?: number; title?: string }
export interface LiState { type: "gameState"; moves: string; wtime: number; btime: number; winc: number; binc: number; status: string; winner?: "white" | "black"; wdraw?: boolean; bdraw?: boolean }
export interface LiFull { type: "gameFull"; id: string; white: LiPlayer; black: LiPlayer; initialFen: string; speed: string; rated: boolean; clock?: { initial: number; increment: number } | null; state: LiState }

export interface LiAccount {
  username: string; createdAt?: number; seenAt?: number; playTime?: { total: number; tv: number };
  count?: { all: number; win: number; loss: number; draw: number; rated: number };
  perfs?: Record<string, { games: number; rating: number; prov?: boolean }>;
}
export const lichess = {
  /** The accounts the signed-in person follows on Lichess (their friends there). */
  following: async (): Promise<string[]> => {
    const res = await call("/api/rel/following", { headers: { Accept: "application/x-ndjson" } });
    const out: string[] = [];
    for (const line of (await res.text()).split("\n")) { if (!line.trim()) continue; try { const u = JSON.parse(line) as { username?: string; id?: string }; if (u.username || u.id) out.push((u.username ?? u.id)!); } catch { /* skip */ } }
    return out.slice(0, 300);
  },
  /** Follows a user on Lichess = adds them as a friend there. */
  follow: async (name: string) => { await call(`/api/rel/follow/${encodeURIComponent(name)}`, { method: "POST" }); },
  /** The signed-in account: ratings per mode, number of games, time played. */
  account: async () => (await (await call("/api/account")).json()) as LiAccount,
  /** Incoming events: a game starts or ends. */
  events: (on: (e: LiEvent) => void, signal: AbortSignal) => stream("/api/stream/event", (o) => on(o as LiEvent), signal),
  /** A game's moves and clocks as they happen. */
  game: (id: string, on: (e: LiFull | LiState | { type: string }) => void, signal: AbortSignal) => stream(`/api/board/game/stream/${id}`, (o) => on(o as LiFull), signal),
  /** Looks for a random opponent; stays open until paired (or cancelled with `signal`). Rapid or slower only (a Board API rule). */
  seek: (minutes: number, increment: number, rated: boolean, signal: AbortSignal) => stream("/api/board/seek", () => {}, signal, form({ time: minutes, increment, rated, variant: "standard" })),
  /** A game against Stockfish on Lichess' servers (level 1–8). */
  ai: async (level: number, minutes: number, increment: number, color: "white" | "black" | "random") => (await (await call("/api/challenge/ai", form({ level, "clock.limit": minutes * 60, "clock.increment": increment, color, variant: "standard" }))).json()) as { id: string },
  move: (id: string, uci: string) => call(`/api/board/game/${id}/move/${uci}`, { method: "POST" }),
  resign: (id: string) => call(`/api/board/game/${id}/resign`, { method: "POST" }),
  abort: (id: string) => call(`/api/board/game/${id}/abort`, { method: "POST" }),
  draw: (id: string, yes: boolean) => call(`/api/board/game/${id}/draw/${yes ? "yes" : "no"}`, { method: "POST" }),
};
