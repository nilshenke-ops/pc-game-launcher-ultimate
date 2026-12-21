// Kahoot bots: the session reservation and the WebSocket upgrade of the bots go through this worker.
//
//   GET /api/kahoot/session?pin=<PIN>           -> { ok, pin, token, challenge, namerator }
//   GET /api/kahoot/ws?pin=<PIN>&token=<TOKEN>  -> WebSocket relay to wss://kahoot.it/cometd/<pin>/<token>
//   (the relay needs the request header "Upgrade: websocket")
//
// Why through the worker:
//   - A browser cannot read the x-kahoot-session-token header of kahoot.it from another origin (CORS).
//   - The browser always sends its own Origin on a WebSocket upgrade. kahoot.it's edge (openresty) rejects an
//     upgrade without valid session material with 403, and bots in the wild connect with Origin: https://kahoot.it;
//     the relay sets exactly that Origin and a browser user agent. The worker then only passes bytes through.
//
// Both endpoints share one rate-limit budget per IP (sliding minute, D1 table kahoot_hits; in-memory fallback
// without D1). The relay only accepts allowed browser origins (see relayOriginAllowed), so foreign websites cannot
// use the worker as a detour to kahoot.it. Nothing else is stored; the PIN is only passed through to kahoot.it.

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

/** Same CORS rule as the account API: allowed origins from ALLOWED_ORIGINS, or "*". */
function corsHeaders(request, env) {
  const base = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
    Vary: "Origin",
  };
  const allowed = String(env?.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (allowed.includes("*")) return { ...base, "Access-Control-Allow-Origin": "*" };
  const origin = request.headers.get("origin") ?? "";
  if (origin && (allowed.includes(origin) || origin === new URL(request.url).origin)) {
    return { ...base, "Access-Control-Allow-Origin": origin };
  }
  return base;
}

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
  const cors = corsHeaders(request, env);
  const json = (body, status, extra) => new Response(JSON.stringify(body), { status, headers: { ...cors, ...extra, "content-type": "application/json; charset=utf-8" } });
  const fail = (error, message, status, extra) => json({ ok: false, error, message }, status, extra);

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
 * upgrade to kahoot.it with Kahoot's own Origin and user agent and returns the upstream 101 response unchanged
 * (the Workers runtime then proxies the bytes; the worker never reads a message). A rejected upstream upgrade
 * becomes a clear 502 JSON answer before the browser socket opens.
 */
export async function handleKahootSocket(request, env, url, fetcher = fetch) {
  const cors = corsHeaders(request, env);
  const fail = (error, message, status, extra) => new Response(JSON.stringify({ ok: false, error, message }), { status, headers: { ...cors, ...extra, "content-type": "application/json; charset=utf-8" } });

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
  return upstream;
}
