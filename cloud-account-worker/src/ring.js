// Rings a friend whose page is closed. The caller's device has already encrypted the message for the friend's browser (RFC 8291, see
// web/src/lib/ring.ts), so nothing here can read it; this only signs the delivery (VAPID) and passes it on to the browser's push service.
// Nothing is stored. Who may ring: whoever got the push address from the friend's own device.
//   GET  /api/play/ringkey                     -> { ok, publicKey }
//   POST /api/play/ring { e: endpoint, b: body (base64url), ttl } -> { ok } · 410 when the friend switched it off
import { corsHeaders, fail, json } from "./http.js";
import { getKeys, pushHost, vapidHeader } from "./push.js";

const MAX_PER_MIN = 30;
const hits = new Map();
export const resetRing = () => hits.clear();
/** A brake per address (per running instance – enough against a stuck or nasty page). */
function tooMany(ip, now) {
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip); if (!h || now - h.at > 60_000) { hits.set(ip, { at: now, n: 1 }); return false; }
  return ++h.n > MAX_PER_MIN;
}
export async function handleRing(request, env, url, fetcher = fetch) {
  const cors = corsHeaders(request, env);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (!env.DB) return fail("ring-unavailable", "Klingeln ist gerade nicht möglich.", 503, cors);
  try {
    if (url.pathname === "/api/play/ringkey") return json({ ok: true, publicKey: (await getKeys(env)).pub }, 200, cors);
    if (request.method !== "POST") return fail("method-not-allowed", "Nur per POST.", 405, cors);
    if (tooMany(request.headers.get("cf-connecting-ip") ?? "?", Date.now())) return fail("too-many", "Zu viele Versuche – bitte kurz warten.", 429, cors);
    if (Number(request.headers.get("content-length") ?? 0) > 8000) return fail("too-big", "Zu groß.", 413, cors);
    let m; try { m = JSON.parse((await request.text()).slice(0, 8000)); } catch { m = null; }
    if (!m || typeof m.e !== "string" || m.e.length > 1000 || !pushHost(m.e) || typeof m.b !== "string" || !/^[A-Za-z0-9_-]{120,5400}$/.test(m.b)) return fail("invalid-params", "Ungültige Anfrage.", 400, cors);
    const ttl = Math.max(0, Math.min(86_400, Math.round(Number(m.ttl) || 0)));
    const body = Uint8Array.from(atob(m.b.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const r = await fetcher(m.e, { method: "POST", headers: { Authorization: await vapidHeader(m.e, await getKeys(env)), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(ttl), Urgency: "high" }, body });
    if (r.status === 404 || r.status === 410) return fail("gone", "Der Freund hat das Klingeln ausgeschaltet.", 410, cors);
    return r.ok ? json({ ok: true }, 200, cors) : fail("push-failed", "Der Push-Dienst hat abgelehnt.", 502, cors);
  } catch { return fail("error", "Klingeln ist gerade nicht möglich.", 502, cors); }
}
