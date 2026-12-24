// Kahoot bots: the session reservation and the WebSocket upgrade of the bots go through this worker.
//
//   GET  /api/kahoot/session?pin=<PIN>           -> { ok, pin, token, challenge, namerator }
//   GET  /api/kahoot/ws?pin=<PIN>&token=<TOKEN>  -> WebSocket relay to wss://kahoot.it/cometd/<pin>/<token>
//   (the relay needs the request header "Upgrade: websocket")
//   POST /api/kahoot/disconnect {pin, token, cid, cometSessionId}
//                                                -> releases an old controller at Kahoot (after a lost connection)
//   GET  /api/kahoot/quiz?gameId=<UUID>          -> { ok, pending, quizId?, quiz? } quiz of the live game with answers
//                                                   (pending: no player has answered yet, so Kahoot does not tell
//                                                   which quiz is played)
//
// Why through the worker:
//   - A browser cannot read the x-kahoot-session-token header of kahoot.it from another origin (CORS), and cannot
//     call Kahoot's disconnect_session cross-origin.
//   - The bots open their CometD WebSocket directly at kahoot.it: browsers may open WebSockets cross-origin and
//     Kahoot accepts the app's origin, so session material stays valid. The relay endpoint below is kept as a
//     fallback, but the bots no longer use it: in production Cloudflare's outbound WebSocket lost Kahoot's
//     loginResponse frame, so a relayed bot never got past the login.
//
// All endpoints share one rate-limit budget per IP (sliding minute, D1 table kahoot_hits; in-memory fallback
// without D1). The relay only accepts allowed browser origins (see relayOriginAllowed), so foreign websites cannot
// use the worker as a detour to kahoot.it. Nothing else is stored; the PIN is only passed through to kahoot.it.

import { corsHeaders, fail as failResponse, json as jsonResponse } from "./http.js";

const PIN_RX = /^\d{4,10}$/;
const TOKEN_RX = /^[A-Za-z0-9_-]{8,512}$/;
const UPSTREAM_TIMEOUT_MS = 10_000;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
// Published origins of the app that may use the WebSocket relay besides the worker's own origin.
const RELAY_APP_ORIGINS = ["https://nilshenke-ops.github.io"];
const LOOPBACK_ORIGIN_RX = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

// Every bot costs two hits (one session call + one relay socket), so 200 per minute and IP allow two full
// runs of 50 bots. A third run is already stopped at the session call with a clear 429 answer instead of
// failing later on a WebSocket handshake the browser cannot read.
const RL_WINDOW_MS = 60_000;
const RL_MAX = 200;
const RL_HEADERS = { "Retry-After": "60" };
const MSG_RL = "Zu viele Anfragen – bitte kurz warten und noch mal probieren.";

// ------------------------------------------------------------------ rate limit per IP

const memHits = new Map(); // ip -> timestamps; only used when D1 is not bound

function memoryHit(key, now) {
  const cutoff = now - RL_WINDOW_MS;
  let list = memHits.get(key);
  if (!list) { list = []; memHits.set(key, list); }
  while (list.length && list[0] <= cutoff) list.shift();
  if (list.length >= RL_MAX) return false;
  list.push(now);
  if (memHits.size > 5_000) {
    for (const [k, v] of memHits) {
      while (v.length && v[0] <= cutoff) v.shift();
      if (v.length === 0) memHits.delete(k);
    }
  }
  return true;
}

let hitSchema = { db: null, promise: null };
function ensureHitSchema(db) {
  if (hitSchema.db === db && hitSchema.promise) return hitSchema.promise;
  const promise = db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS kahoot_hits (ip TEXT NOT NULL, at INTEGER NOT NULL)"),
    db.prepare("CREATE INDEX IF NOT EXISTS kahoot_hits_lookup ON kahoot_hits (ip, at)"),
    db.prepare("CREATE INDEX IF NOT EXISTS kahoot_hits_at ON kahoot_hits (at)"),
  ]).catch((e) => { if (hitSchema.db === db) hitSchema = { db: null, promise: null }; throw e; });
  hitSchema = { db, promise };
  return promise;
}

/**
 * Counts one hit for the IP and says whether it is allowed. The conditional INSERT is a single SQLite
 * statement, so parallel requests cannot all slip through the same gap. Without D1 (local dev, tests) a
 * per-isolate memory window takes over.
 */
async function allowHit(env, ip, now) {
  const db = env?.DB;
  if (db && typeof db.prepare === "function" && typeof db.batch === "function") {
    try {
      await ensureHitSchema(db);
      const res = await db.batch([
        db.prepare("INSERT INTO kahoot_hits (ip, at) SELECT ?1, ?2 WHERE (SELECT COUNT(*) FROM kahoot_hits WHERE ip = ?1 AND at > ?3) < ?4")
          .bind(ip, now, now - RL_WINDOW_MS, RL_MAX),
        db.prepare("DELETE FROM kahoot_hits WHERE at <= ?1").bind(now - RL_WINDOW_MS),
      ]);
      const changes = res?.[0]?.meta?.changes;
      if (typeof changes === "number") return changes > 0;
    } catch (e) {
      console.error("kahoot rate limit store failed:", e?.message ?? String(e));
    }
  }
  return memoryHit(ip, now);
}

// ------------------------------------------------------------------ session reservation

export async function handleKahoot(request, env, url, fetcher = fetch) {
  const cors = corsHeaders(request, env, "GET, OPTIONS");
  const json = (body, status, extra) => jsonResponse(body, status, cors, extra);
  const fail = (error, message, status, extra) => failResponse(error, message, status, cors, extra);

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (url.pathname !== "/api/kahoot/session") return fail("not-found", "Unbekannter Pfad.", 404);
  if (request.method !== "GET") return fail("method-not-allowed", "Diese Aktion ist nur per GET verfügbar.", 405);
  const pin = (url.searchParams.get("pin") ?? "").trim();
  if (!PIN_RX.test(pin)) return fail("invalid-pin", "Ungültige Spiel-PIN.", 400);

  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await allowHit(env, ip, Date.now()))) return fail("rate-limited", MSG_RL, 429, RL_HEADERS);

  let res;
  try {
    res = await fetcher(`https://kahoot.it/reserve/session/${pin}/?${Date.now()}`, {
      headers: {
        "User-Agent": UA,
        "Accept": "application/json",
        "Accept-Language": "en-US,en;q=0.8",
        "Origin": "https://kahoot.it",
        "Referer": "https://kahoot.it/",
      },
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) : undefined,
    });
  } catch {
    return fail("upstream-unreachable", "Kahoot ist nicht erreichbar.", 502);
  }
  if (res.status === 404) return fail("not-found", "Spiel-PIN nicht gefunden.", 404);
  if (!res.ok) return fail("upstream-error", `Kahoot antwortet mit Fehler ${res.status}.`, 502);

  const token = res.headers.get("x-kahoot-session-token") ?? "";
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  const challenge = typeof data?.challenge === "string" ? data.challenge : "";
  if (!token || !challenge) return fail("upstream-error", "Kahoot hat keine Sitzung geliefert (Spiel beendet oder PIN falsch?).", 502);
  return json({ ok: true, pin, token, challenge, namerator: !!data?.namerator }, 200);
}

// ------------------------------------------------------------------ WebSocket relay

/**
 * Origin check for the relay. A browser cannot hide the Origin header of a WebSocket upgrade, so this keeps foreign
 * websites from tunneling their bots through this worker. Allowed are the worker's own origin (the hosted app),
 * the published GitHub Pages app, loopback addresses for local development, and origins listed explicitly in
 * ALLOWED_ORIGINS. The wildcard "*" only opens the HTTP API for reading and is ignored here.
 */
function relayOriginAllowed(request, env) {
  const origin = request.headers.get("origin") ?? "";
  if (!origin) return false;
  if (origin === new URL(request.url).origin) return true;
  if (RELAY_APP_ORIGINS.includes(origin) || LOOPBACK_ORIGIN_RX.test(origin)) return true;
  const listed = String(env?.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter((s) => s && s !== "*");
  return listed.includes(origin);
}

/**
 * Relays one bot WebSocket. The browser connects to /api/kahoot/ws?pin=…&token=…; the worker forwards the
 * upgrade to kahoot.it with Kahoot's own Origin and user agent and pumps every frame in both directions through
 * a WebSocketPair. Kahoot sends loginResponse and Bayeux acks in one burst; returning the upstream response
 * directly (the runtime's automatic proxy) lost those frames, so the bot never received its loginResponse and
 * timed out. A rejected upstream upgrade becomes a clear 502 JSON answer before the browser socket opens.
 */
export async function handleKahootSocket(request, env, url, fetcher = fetch, runtime = {}) {
  const cors = corsHeaders(request, env, "GET, OPTIONS");
  const fail = (error, message, status, extra) => failResponse(error, message, status, cors, extra);

  if (url.pathname !== "/api/kahoot/ws") return fail("not-found", "Unbekannter Pfad.", 404);
  if (request.method !== "GET") return fail("method-not-allowed", "Diese Aktion ist nur per GET verfügbar.", 405);
  if ((request.headers.get("upgrade") ?? "").toLowerCase() !== "websocket") return fail("upgrade-required", "Hier werden nur WebSocket-Verbindungen angenommen.", 426);
  if (!relayOriginAllowed(request, env)) return fail("origin-not-allowed", "Diese Website darf die Bot-Verbindung nicht nutzen.", 403);
  const pin = (url.searchParams.get("pin") ?? "").trim();
  const token = (url.searchParams.get("token") ?? "").trim();
  if (!PIN_RX.test(pin)) return fail("invalid-pin", "Ungültige Spiel-PIN.", 400);
  if (!TOKEN_RX.test(token)) return fail("invalid-token", "Ungültiges Verbindungstoken.", 400);

  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await allowHit(env, ip, Date.now()))) return fail("rate-limited", MSG_RL, 429, RL_HEADERS);

  let upstream;
  try {
    upstream = await fetcher(`https://kahoot.it/cometd/${pin}/${encodeURIComponent(token)}`, {
      headers: {
        "Upgrade": "websocket",
        "Origin": "https://kahoot.it",
        "User-Agent": UA,
        "Accept-Language": "en-US,en;q=0.8",
        "Cache-Control": "no-cache",
        "Pragma": "no-cache",
      },
    });
  } catch {
    return fail("upstream-unreachable", "Kahoot ist nicht erreichbar.", 502);
  }
  if (upstream.status !== 101 || !upstream.webSocket) {
    return fail("upstream-rejected", "Kahoot hat die Verbindung abgelehnt (Spiel beendet oder Sitzung abgelaufen?).", 502);
  }

  const Pair = runtime.WebSocketPair ?? WebSocketPair;
  const upgradeResponse = runtime.upgradeResponse ?? ((webSocket) => new Response(null, { status: 101, webSocket }));
  const pair = new Pair();
  const client = pair[0];
  const server = pair[1];
  const upstreamWs = upstream.webSocket;
  server.accept();
  upstreamWs.accept();

  const closeBoth = () => {
    for (const ws of [server, upstreamWs]) {
      try { if (ws.readyState === 1) ws.close(); } catch { /* already closed */ }
    }
  };
  const forward = (to, data) => {
    if (to.readyState !== 1) return;
    try { to.send(data); } catch { closeBoth(); }
  };
  server.addEventListener("message", (ev) => forward(upstreamWs, ev.data));
  upstreamWs.addEventListener("message", (ev) => forward(server, ev.data));
  server.addEventListener("close", (ev) => forwardClose(upstreamWs, ev));
  upstreamWs.addEventListener("close", (ev) => forwardClose(server, ev));
  server.addEventListener("error", () => closeBoth());
  upstreamWs.addEventListener("error", () => closeBoth());
  return upgradeResponse(client);
}

const CLOSE_CODES_OK = (code) => typeof code === "number" && code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code);

function forwardClose(peer, ev) {
  if (peer.readyState !== 1) return;
  try {
    if (CLOSE_CODES_OK(ev?.code)) peer.close(ev.code, typeof ev.reason === "string" ? ev.reason : "");
    else peer.close();
  } catch { try { peer.close(); } catch { /* already closed */ } }
}

// ------------------------------------------------------------------ quiz of a live game

const GAME_ID_RX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Loads the quiz of a running game for the bot page. Kahoot's game events (a public endpoint, keyed by the game id
 * every player receives on joining) name the quiz id (kahootId) of the live game as soon as one answer or timeout
 * exists; the quiz details at play.kahoot.it then contain the questions and correct answers. Both hosts are only
 * readable server-side (CORS), so the browser goes through this worker. Shares the rate-limit budget with session,
 * relay socket and disconnect.
 */
export async function handleKahootQuiz(request, env, url, fetcher = fetch) {
  const cors = corsHeaders(request, env, "GET, OPTIONS");
  const json = (body, status, extra) => jsonResponse(body, status, cors, extra);
  const fail = (error, message, status, extra) => failResponse(error, message, status, cors, extra);

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (url.pathname !== "/api/kahoot/quiz") return fail("not-found", "Unbekannter Pfad.", 404);
  if (request.method !== "GET") return fail("method-not-allowed", "Diese Aktion ist nur per GET verfügbar.", 405);
  const gameId = (url.searchParams.get("gameId") ?? "").trim();
  if (!GAME_ID_RX.test(gameId)) return fail("invalid-game", "Ungültige Spiel-ID.", 400);

  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await allowHit(env, ip, Date.now()))) return fail("rate-limited", MSG_RL, 429, RL_HEADERS);
  const timeout = typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) : undefined;

  let res;
  try {
    res = await fetcher(`https://apis.kahoot.it/gameplay-services/events/v1/game/${gameId}/answers`, {
      headers: { "User-Agent": UA, Accept: "application/json", "Accept-Language": "en-US,en;q=0.8", Origin: "https://play.kahoot.it", Referer: "https://play.kahoot.it/" },
      signal: timeout,
    });
  } catch {
    return fail("upstream-unreachable", "Kahoot ist nicht erreichbar.", 502);
  }
  if (!res.ok) return fail("upstream-error", `Kahoot antwortet mit Fehler ${res.status}.`, 502);
  let events = null;
  try { events = await res.json(); } catch { events = null; }
  if (!Array.isArray(events)) return fail("upstream-error", "Kahoot hat keine Spieldaten geliefert.", 502);
  const kahootId = events.map((e) => (e && typeof e.kahootId === "string" ? e.kahootId : "")).find((id) => GAME_ID_RX.test(id)) ?? "";
  if (!kahootId) return json({ ok: true, pending: true }, 200);

  let quizRes;
  try {
    quizRes = await fetcher(`https://play.kahoot.it/rest/kahoots/${kahootId}?checkValid=true`, {
      headers: { "User-Agent": UA, Accept: "application/json", "Accept-Language": "en-US,en;q=0.8" },
      signal: timeout,
    });
  } catch {
    return fail("upstream-unreachable", "Kahoot ist nicht erreichbar.", 502);
  }
  if (!quizRes.ok) return fail("upstream-error", `Kahoot antwortet mit Fehler ${quizRes.status}.`, 502);
  let quiz = null;
  try { quiz = await quizRes.json(); } catch { quiz = null; }
  if (!quiz || !Array.isArray(quiz.questions)) return fail("upstream-error", "Kahoot hat kein Quiz geliefert.", 502);
  return json({ ok: true, pending: false, quizId: kahootId, quiz: { uuid: typeof quiz.uuid === "string" ? quiz.uuid : kahootId, title: typeof quiz.title === "string" ? quiz.title : "", description: typeof quiz.description === "string" ? quiz.description : "", questions: quiz.questions } }, 200);
}

// ------------------------------------------------------------------ releasing an old controller

const ID_RX = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * After a lost connection the old Bayeux controller stays registered at Kahoot, and a relogin on a new socket is
 * answered with RESTART until it is released. This mirrors the controller's own POST /api/disconnect_session
 * call (it cannot be made from the browser because of CORS) and shares the rate-limit budget with session/socket.
 */
export async function handleKahootDisconnect(request, env, url, fetcher = fetch) {
  const cors = corsHeaders(request, env, "POST, OPTIONS");
  const json = (body, status, extra) => jsonResponse(body, status, cors, extra);
  const fail = (error, message, status, extra) => failResponse(error, message, status, cors, extra);

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (url.pathname !== "/api/kahoot/disconnect") return fail("not-found", "Unbekannter Pfad.", 404);
  if (request.method !== "POST") return fail("method-not-allowed", "Diese Aktion ist nur per POST verfügbar.", 405);
  if (!relayOriginAllowed(request, env)) return fail("origin-not-allowed", "Diese Website darf die Bot-Verbindung nicht nutzen.", 403);

  let body;
  try { body = await request.json(); } catch { body = null; }
  const pin = typeof body?.pin === "string" ? body.pin.trim() : "";
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  const cid = typeof body?.cid === "string" ? body.cid.trim() : "";
  const cometSessionId = typeof body?.cometSessionId === "string" ? body.cometSessionId.trim() : "";
  if (!PIN_RX.test(pin)) return fail("invalid-pin", "Ungültige Spiel-PIN.", 400);
  if (!TOKEN_RX.test(token)) return fail("invalid-token", "Ungültiges Verbindungstoken.", 400);
  if (!ID_RX.test(cid) || !ID_RX.test(cometSessionId)) return fail("invalid-body", "Ungültige Sitzungsdaten.", 400);

  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await allowHit(env, ip, Date.now()))) return fail("rate-limited", MSG_RL, 429, RL_HEADERS);

  let res;
  try {
    res = await fetcher(`https://kahoot.it/cometd/${pin}/${encodeURIComponent(token)}/api/disconnect_session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "*/*",
        "Accept-Language": "en-US,en;q=0.8",
        "Origin": "https://kahoot.it",
        "Referer": "https://kahoot.it/",
        "User-Agent": UA,
      },
      body: JSON.stringify({ cid, gameId: pin, cometSessionId }),
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) : undefined,
    });
  } catch {
    return fail("upstream-unreachable", "Kahoot ist nicht erreichbar.", 502);
  }
  if (res.status < 200 || res.status >= 300) return fail("upstream-error", `Kahoot antwortet mit Fehler ${res.status}.`, 502);
  return json({ ok: true }, 200);
}
