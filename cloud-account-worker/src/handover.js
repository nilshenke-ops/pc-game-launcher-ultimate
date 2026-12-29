// "Mit Code anmelden": a signed-in device hands the account to another one – without typing the password.
//
//   POST /api/sync/handput     { user, token, id, box } -> { ok, until }     (signed-in device)
//   POST /api/account/handtake { id }                   -> { ok, box }       (new device, once)
//
// The code is made and shown by the signed-in device. The cloud only gets a fingerprint of it ("id") and the login keys sealed with it ("box") – it can
// read neither. One code per account, ten minutes, gone after the first use; guessing is slowed down like wrong passwords.
const ID_RX = /^[0-9a-f]{32}$/, BOX_RX = /^g[01]\.[A-Za-z0-9+/=]{40,2000}$/, LIVE_MS = 600_000, TRIES = 10;

let ready = null;
const ensure = (env) => (ready ??= env.DB.prepare("CREATE TABLE IF NOT EXISTS handover (id TEXT PRIMARY KEY, user TEXT NOT NULL, box TEXT NOT NULL, until INTEGER NOT NULL)").run().catch((e) => { ready = null; throw e; }));

export async function handPut(env, user, body, cors, { json, fail }, now = Date.now()) {
  const id = String(body?.id ?? ""), box = String(body?.box ?? "");
  if (!ID_RX.test(id) || !BOX_RX.test(box)) return fail("invalid-params", "Ungültiger Code.", 400, cors);
  await ensure(env);
  await env.DB.prepare("DELETE FROM handover WHERE user = ?1 OR until < ?2").bind(user, now).run();
  await env.DB.prepare("INSERT OR IGNORE INTO handover (id, user, box, until) VALUES (?1, ?2, ?3, ?4)").bind(id, user, box, now + LIVE_MS).run();
  return json({ ok: true, until: now + LIVE_MS }, 200, cors);
}

export async function handTake(env, request, body, cors, { json, fail }, now = Date.now()) {
  const id = String(body?.id ?? ""), ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!ID_RX.test(id)) return fail("invalid-params", "Ungültiger Code.", 400, cors);
  await ensure(env);
  const since = new Date(now - LIVE_MS).toISOString(), n = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_fails WHERE user = '#code' AND ip = ?1 AND at > ?2").bind(ip, since).first();
  if ((n?.n ?? 0) >= TRIES) return fail("rate-limited", "Zu viele Versuche – bitte kurz warten und noch mal probieren.", 429, cors);
  const row = await env.DB.prepare("DELETE FROM handover WHERE id = ?1 RETURNING box, until").bind(id).first();
  if (!row || row.until < now) {
    await env.DB.prepare("INSERT INTO login_fails (user, ip, at) VALUES ('#code', ?1, ?2)").bind(ip, new Date(now).toISOString()).run();
    return fail("code-wrong", "Der Code stimmt nicht oder ist abgelaufen.", 404, cors);
  }
  return json({ ok: true, box: row.box }, 200, cors);
}
