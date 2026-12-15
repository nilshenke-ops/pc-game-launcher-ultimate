// "Realistische Stimme" for JARVIS: text → speech with TTSForFree (api.ttsforfree.com, Gemini voices). The browser cannot call that API with a
// key itself (the key must stay server-side), so a signed-in device asks this worker, which passes exactly one request on:
//
//   POST /api/sync/ttsff { user, token, key, text, voice } -> { ok, url }   (url = hosted MP3)
//
// The API is asynchronous: create a job, then ask for its status until it is SUCCESS. The key comes with the request (kept on the user's
// devices) and is never stored or logged here. Only a valid device token may call it, text is limited and the voice must be a catalog token.

const BASE = "https://api.ttsforfree.com";
const KEY_RX = /^[\w.-]{16,200}$/;
const VOICE_RX = /^v1:[\w-]{20,200}$/;
export const MAX_TEXT = 420;
const POLL_MS = 1200;
const POLL_TRIES = 22;

export async function handleTts(body, cors, { json, fail }, fetcher = fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms))) {
  const key = String(body?.key ?? ""), voice = String(body?.voice ?? ""), text = String(body?.text ?? "").replace(/\s+/g, " ").trim();
  if (!KEY_RX.test(key)) return fail("invalid-params", "Der TTSForFree-Schlüssel fehlt oder ist ungültig.", 400, cors);
  if (!VOICE_RX.test(voice)) return fail("invalid-params", "Ungültige Stimme.", 400, cors);
  if (!text || text.length > MAX_TEXT) return fail("invalid-params", `Der Text muss zwischen 1 und ${MAX_TEXT} Zeichen lang sein.`, 400, cors);
  const headers = { "X-API-Key": key, "Content-Type": "application/json", Accept: "application/json" };
  try {
    const c = await fetcher(`${BASE}/api/TTS/CreateBy`, { method: "POST", headers, body: JSON.stringify({ Texts: text, Voice: voice, Pitch: 0 }) });
    if (c.status === 401 || c.status === 403) return fail("tts-key", "TTSForFree hat den Schlüssel oder die Stimme abgelehnt (oder das Guthaben ist leer).", 502, cors);
    if (c.status === 429) return fail("tts-limit", "Das Tageslimit bei TTSForFree ist erreicht.", 429, cors);
    if (!c.ok) return fail("tts-failed", "TTSForFree konnte die Sprachausgabe nicht starten.", 502, cors);
    const made = await c.json();
    const id = made?.Id ?? made?.id;
    if (!id || !/^[\w-]{6,80}$/.test(String(id))) return fail("tts-failed", "TTSForFree hat keine Auftragsnummer geliefert.", 502, cors);
    for (let i = 0; i < POLL_TRIES; i++) {
      await sleep(POLL_MS);
      const s = await fetcher(`${BASE}/api/TTS/Status/${encodeURIComponent(String(id))}`, { headers });
      if (!s.ok) continue;
      const st = await s.json(), status = String(st?.Status ?? st?.status ?? "").toUpperCase(), url = String(st?.Data ?? st?.data ?? "");
      if (status === "SUCCESS" && /^https:\/\/[\w.-]+\.ttsforfree\.com\/.+/.test(url)) return json({ ok: true, url }, 200, cors);
      if (status === "FAILED" || status === "ERROR") return fail("tts-failed", "TTSForFree konnte den Text nicht sprechen.", 502, cors);
    }
    return fail("tts-timeout", "TTSForFree war zu langsam.", 504, cors);
  } catch { return fail("tts-failed", "TTSForFree ist nicht erreichbar.", 502, cors); }
}
