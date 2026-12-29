// "Angemeldete Geräte": which devices use this account, where they were last seen, and signing one of them out.
//
//   POST /api/sync/devices     { user, token, me?: { dev, info } } -> { now, list: [{ id, me, name, info, place, region, country, at, seen }] }
//   POST /api/sync/devicedrop  { user, token, id } | { others: true } -> { dropped }
//
// Name, kind and an exact place come from the device itself, sealed with the account's key ("info") – the server cannot read them. The approximate
// place is the town Cloudflare gives for the internet address of the call; the address itself is not stored. Only the account sees this list.
// "dev" is a random number a device made up for itself. A signed-out one gets no new token (see "token" in sync.js) and signs itself out.

const DEV_RX = /^[0-9a-f]{32}$/;
const INFO_RX = /^g[01]\.[A-Za-z0-9+/=]{20,3000}$/;
const FRESH_MS = 120_000, KEEP_MS = 90 * 86_400_000;

export const deviceTables = [
  "CREATE TABLE IF NOT EXISTS sync_devices (hash TEXT PRIMARY KEY, user TEXT NOT NULL, dev TEXT, info TEXT, place TEXT, region TEXT, country TEXT, at INTEGER NOT NULL, seen INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS sync_devices_user ON sync_devices (user)",
  "CREATE TABLE IF NOT EXISTS sync_out (user TEXT NOT NULL, dev TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user, dev))",
];
export const validDev = (v) => (DEV_RX.test(String(v ?? "")) ? String(v) : null);
export const isOut = async (env, user, dev) => !!dev && !!(await env.DB.prepare("SELECT dev FROM sync_out WHERE user = ?1 AND dev = ?2").bind(user, dev).first());

const word = (v) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]+/g, " ").trim().slice(0, 60) : "") || null;
const whereIs = (request) => ({ place: word(request.cf?.city), region: word(request.cf?.region), country: /^[A-Z]{2}$/.test(request.cf?.country ?? "") ? request.cf.country : null });

/** Notes that a device was here – at most every two minutes (fewer writes). */
export async function touchDevice(env, request, user, hash, seen, now = Date.now()) {
  if (seen && now - seen < FRESH_MS) return;
  const w = whereIs(request);
  await env.DB.prepare("INSERT INTO sync_devices (hash, user, place, region, country, at, seen) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6) ON CONFLICT (hash) DO UPDATE SET place = ?3, region = ?4, country = ?5, seen = ?6")
    .bind(hash, user, w.place, w.region, w.country, now).run();
}

export async function handleDevices(env, request, action, user, hash, body, cors, { json, fail }, now = Date.now()) {
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  if (action === "devices") {
    if (body?.me !== undefined) {
      const dev = validDev(body.me?.dev), info = String(body.me?.info ?? "");
      if (!dev || !INFO_RX.test(info)) return fail("invalid-params", "Ungültige Geräteangaben.", 400, cors);
      await touchDevice(env, request, user, hash, 0, now);
      // One line per device: an earlier token of the same device leaves the list, its first day stays.
      const first = await q("SELECT MIN(at) AS at FROM sync_devices WHERE user = ?1 AND (dev = ?2 OR hash = ?3)", user, dev, hash).first();
      await env.DB.batch([q("UPDATE sync_devices SET dev = ?2, info = ?3, at = ?4 WHERE hash = ?1", hash, dev, info, first?.at ?? now), q("DELETE FROM sync_devices WHERE user = ?1 AND dev = ?2 AND hash <> ?3", user, dev, hash)]);
    }
    await q("DELETE FROM sync_devices WHERE user = ?1 AND (seen < ?2 OR hash NOT IN (SELECT hash FROM sync_tokens WHERE user = ?1))", user, now - KEEP_MS).run();
    const rows = (await q("SELECT d.hash, d.info, d.place, d.region, d.country, d.at, d.seen, t.device FROM sync_devices d JOIN sync_tokens t ON t.hash = d.hash WHERE d.user = ?1 ORDER BY d.seen DESC LIMIT 40", user).all()).results ?? [];
    return json({ ok: true, now, list: rows.map((r) => ({ id: r.hash.slice(0, 20), me: r.hash === hash, name: r.device, info: r.info ?? null, place: r.place ?? null, region: r.region ?? null, country: r.country ?? null, at: r.at, seen: r.seen })) }, 200, cors);
  }
  if (action === "devicedrop") {
    const id = String(body?.id ?? "");
    if (body?.others !== true && !/^[0-9a-f]{20}$/.test(id)) return fail("invalid-params", "Ungültiges Gerät.", 400, cors);
    const rows = (await (body?.others === true ? q("SELECT t.hash, d.dev FROM sync_tokens t LEFT JOIN sync_devices d ON d.hash = t.hash WHERE t.user = ?1 AND t.hash <> ?2", user, hash)
      : q("SELECT t.hash, d.dev FROM sync_tokens t LEFT JOIN sync_devices d ON d.hash = t.hash WHERE t.user = ?1 AND substr(t.hash, 1, 20) = ?2", user, id)).all()).results ?? [];
    for (const r of rows) await env.DB.batch([
      q("DELETE FROM sync_tokens WHERE hash = ?1", r.hash), q("DELETE FROM sync_devices WHERE hash = ?1", r.hash),
      ...(r.dev ? [q("INSERT OR REPLACE INTO sync_out (user, dev, at) VALUES (?1, ?2, ?3)", user, r.dev, now)] : []),
    ]);
    // No lock-screen messages to a signed-out device either (the table only exists once somebody uses them).
    if (rows.length) await env.DB.batch(rows.map((r) => q("DELETE FROM push_devices WHERE hash = ?1", r.hash))).catch(() => undefined);
    return json({ ok: true, dropped: rows.length }, 200, cors);
  }
  return fail("not-found", "Unbekannte Aktion.", 404, cors);
}
