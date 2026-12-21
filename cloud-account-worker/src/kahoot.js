// Kahoot bots: the session reservation goes through this worker because a browser cannot read the
// x-kahoot-session-token header of kahoot.it from another origin (CORS).
//
//   GET /api/kahoot/session?pin=<PIN>  -> { ok, pin, token, challenge, namerator }
//   token     = x-kahoot-session-token (base64) exactly as Kahoot sends it
//   challenge = the small JavaScript snippet Kahoot sends to derive the connection key (solved in the browser)
//
// The bots themselves then connect directly from the browser to wss://kahoot.it/cometd/<pin>/<token>.
// Nothing is stored; the PIN is only passed through to kahoot.it.

const PIN_RX = /^\d{4,10}$/;
const UPSTREAM_TIMEOUT_MS = 10_000;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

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

export async function handleKahoot(request, env, url, fetcher = fetch) {
  const cors = corsHeaders(request, env);
  const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json; charset=utf-8" } });
  const fail = (error, message, status) => json({ ok: false, error, message }, status);

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (url.pathname !== "/api/kahoot/session") return fail("not-found", "Unbekannter Pfad.", 404);
  if (request.method !== "GET") return fail("method-not-allowed", "Diese Aktion ist nur per GET verfügbar.", 405);
  const pin = (url.searchParams.get("pin") ?? "").trim();
  if (!PIN_RX.test(pin)) return fail("invalid-pin", "Ungültige Spiel-PIN.", 400);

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
