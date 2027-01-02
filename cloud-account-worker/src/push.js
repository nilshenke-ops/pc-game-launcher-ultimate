// Notifications that arrive on the phone's lock screen WITHOUT the PC and without the app being open:
// "Schick mir jeden Morgen um 8 das Wetter", "Pin mir den Spielstand von Bayern", "Erinner mich um 18 Uhr an Training".
//
//   POST /api/sync/notifyinfo  { user, token }                          -> { ok, publicKey }         (VAPID key of this service)
//   POST /api/sync/notifyset   { user, token, sub, rules, tz }          -> { ok, rules }             (this device's push address + its rules)
//   POST /api/sync/notifytest  { user, token }                          -> { ok }                    (sends one test message now)
//   POST /api/sync/notifyoff   { user, token }                          -> { ok }                    (forget this device)
//
// A cron trigger (every minute, see wrangler.json) calls runScheduled(): it looks at every device's rules, fetches the
// data (Open-Meteo for weather, OpenLigaDB for football – both free, no key) and sends a standard Web Push message
// (RFC 8030 + RFC 8291 aes128gcm + VAPID RFC 8292, all with WebCrypto – no library). The phone's own push service
// (Google/Apple/Mozilla) wakes the service worker, which shows the notification on the lock screen.
//
// The VAPID key pair is created on first use and kept in D1 (table push_keys) – no secret has to be set up by hand.
// Only the push address of the device and its rules are stored; the message text is made fresh for every send.

const MAX_RULES = 12;
const MAX_DEVICES_PER_RUN = 400;
const TEXT_MAX = 120;
const SUBJECT = "https://pc-game-launcher-ultimate.nilshenke.workers.dev";
const OLDB = "https://api.openligadb.de";
const PUSH_HOSTS = /(^|\.)(googleapis\.com|push\.apple\.com|mozilla\.com|windows\.com|notify\.windows\.com|push\.services\.mozilla\.com)$/;

/** Is this the https address of a browser maker's push service? */
export function pushHost(endpoint) { try { const u = new URL(endpoint); return u.protocol === "https:" && !u.port && PUSH_HOSTS.test(u.hostname); } catch { return false; } }

const enc = new TextEncoder();
const b64u = (buf) => { let s = ""; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const fromB64u = (s) => { const t = String(s).replace(/-/g, "+").replace(/_/g, "/"); const bin = atob(t + "=".repeat((4 - (t.length % 4)) % 4)); return Uint8Array.from(bin, (c) => c.charCodeAt(0)); };
const concat = (...a) => { const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { out.set(x, o); o += x.length; } return out; };

// ---------------------------------------------------------------- Web Push crypto

async function hkdf(salt, ikm, info, length) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, length * 8));
}

/** RFC 8291: the message body for a subscription { p256dh, auth } (both base64url). */
export async function encryptPayload(sub, text, { salt, eph } = {}) {
  const ua = fromB64u(sub.p256dh), auth = fromB64u(sub.auth);
  const pair = eph ?? await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, pair.privateKey, 256));
  const s = salt ?? crypto.getRandomValues(new Uint8Array(16));
  const prk = await hkdf(auth, secret, concat(enc.encode("WebPush: info\0"), ua, asPub), 32);
  const cek = await hkdf(s, prk, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(s, prk, enc.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, concat(enc.encode(text), new Uint8Array([2]))));
  return concat(s, new Uint8Array([0, 0, 0x10, 0]), new Uint8Array([asPub.length]), asPub, body);
}

/** RFC 8292: Authorization header for a push endpoint. */
export async function vapidHeader(endpoint, keys, now = Date.now()) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(now / 1000) + 12 * 3600, sub: SUBJECT })));
  const priv = await crypto.subtle.importKey("jwk", keys.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, enc.encode(`${head}.${claims}`));
  return `vapid t=${head}.${claims}.${b64u(sig)}, k=${keys.pub}`;
}

let keysReady = null;
export async function getKeys(env) {
  await ensureNotifySchema(env);
  const row = await env.DB.prepare("SELECT pub, priv FROM push_keys WHERE id = 1").first();
  if (row) return { pub: row.pub, priv: JSON.parse(row.priv) };
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const pub = b64u(await crypto.subtle.exportKey("raw", pair.publicKey));
  const priv = await crypto.subtle.exportKey("jwk", pair.privateKey);
  await env.DB.prepare("INSERT OR IGNORE INTO push_keys (id, pub, priv) VALUES (1, ?1, ?2)").bind(pub, JSON.stringify(priv)).run();
  const again = await env.DB.prepare("SELECT pub, priv FROM push_keys WHERE id = 1").first();
  return { pub: again.pub, priv: JSON.parse(again.priv) };
}

/** Sends one message. Returns "ok", "gone" (the device unsubscribed – forget it) or "fail". */
export async function sendPush(sub, message, keys, fetcher = fetch) {
  try {
    const url = new URL(sub.endpoint);
    if (url.protocol !== "https:" || !PUSH_HOSTS.test(url.hostname)) return "gone";
    const body = await encryptPayload(sub, JSON.stringify(message));
    const r = await fetcher(sub.endpoint, { method: "POST", headers: { Authorization: await vapidHeader(sub.endpoint, keys), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "3600", Urgency: "high" }, body });
    if (r.status === 404 || r.status === 410) return "gone";
    return r.ok ? "ok" : "fail";
  } catch { return "fail"; }
}

// ---------------------------------------------------------------- storage

let schemaReady = null;
export function ensureNotifySchema(env) {
  schemaReady ??= env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS push_keys (id INTEGER PRIMARY KEY, pub TEXT NOT NULL, priv TEXT NOT NULL)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS push_devices (hash TEXT PRIMARY KEY, user TEXT NOT NULL, sub TEXT NOT NULL, rules TEXT NOT NULL, tz TEXT NOT NULL, updated_at TEXT NOT NULL)"),
  ]).catch((e) => { schemaReady = null; throw e; });
  return schemaReady;
}

const clean = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const TIME_RX = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Only well-formed rules are kept. */
export function cleanRules(list) {
  const out = [];
  for (const r of Array.isArray(list) ? list.slice(0, MAX_RULES) : []) {
    const id = clean(r?.id, 24).replace(/[^\w-]/g, "");
    if (!id) continue;
    if (r.kind === "weather" || r.kind === "remind") {
      if (!TIME_RX.test(String(r.time))) continue;
      const days = ["daily", "weekdays", "once"].includes(r.days) ? r.days : "daily";
      const rule = { id, kind: r.kind, time: r.time, days, st: clean(r.st, 12) || undefined };
      if (r.kind === "weather") { rule.place = clean(r.place, 60); if (!rule.place) continue; }
      else { rule.text = clean(r.text, TEXT_MAX); if (!rule.text) continue; }
      out.push(rule);
    } else if (r.kind === "team") {
      const teamId = Number(r.teamId);
      if (!Number.isInteger(teamId) || teamId < 1) continue;
      out.push({ id, kind: "team", teamId, team: clean(r.team, 60), st: r.st && typeof r.st === "object" ? { m: Number(r.st.m) || 0, s: clean(r.st.s, 10), p: clean(r.st.p, 6) } : undefined });
    }
  }
  return out;
}

export async function handleNotify(env, action, user, hash, body, cors, { json, fail }, fetcher = fetch) {
  await ensureNotifySchema(env);
  if (action === "notifyinfo") return json({ ok: true, publicKey: (await getKeys(env)).pub }, 200, cors);
  if (action === "notifyoff") { await env.DB.prepare("DELETE FROM push_devices WHERE hash = ?1").bind(hash).run(); return json({ ok: true }, 200, cors); }
  if (action === "notifyset") {
    const sub = body?.sub;
    if (!sub || typeof sub.endpoint !== "string" || !sub.p256dh || !sub.auth || sub.endpoint.length > 600) return fail("invalid-params", "Die Push-Adresse dieses Geräts fehlt.", 400, cors);
    let tz = clean(body?.tz, 60) || "Europe/Berlin";
    try { new Intl.DateTimeFormat("de-DE", { timeZone: tz }); } catch { tz = "Europe/Berlin"; }
    const rules = cleanRules(body?.rules);
    // States (what was already sent) of rules that stay are kept – a changed list must not repeat today's message.
    const old = await env.DB.prepare("SELECT rules FROM push_devices WHERE hash = ?1").bind(hash).first();
    const had = new Map((old ? safeJson(old.rules, []) : []).map((r) => [r.id, r.st]));
    for (const r of rules) if (r.st === undefined && had.has(r.id)) r.st = had.get(r.id);
    await env.DB.prepare("INSERT INTO push_devices (hash, user, sub, rules, tz, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(hash) DO UPDATE SET sub = ?3, rules = ?4, tz = ?5, updated_at = ?6")
      .bind(hash, user, JSON.stringify({ endpoint: sub.endpoint, p256dh: String(sub.p256dh), auth: String(sub.auth) }), JSON.stringify(rules), tz, new Date().toISOString()).run();
    return json({ ok: true, rules: rules.length }, 200, cors);
  }
  if (action === "notifytest") {
    const row = await env.DB.prepare("SELECT sub FROM push_devices WHERE hash = ?1").bind(hash).first();
    if (!row) return fail("not-found", "Dieses Gerät ist noch nicht für Benachrichtigungen angemeldet.", 404, cors);
    const r = await sendPush(safeJson(row.sub, {}), { title: "Nexus Gaming Hub", body: "Test: So sieht deine Benachrichtigung auf dem Sperrbildschirm aus.", tag: "nexus-test", link: "/notifications" }, await getKeys(env), fetcher);
    return r === "ok" ? json({ ok: true }, 200, cors) : fail("push-failed", "Die Benachrichtigung konnte nicht zugestellt werden.", 502, cors);
  }
  return fail("not-found", "Unbekannte Aktion.", 404, cors);
}

const safeJson = (s, d) => { try { return JSON.parse(s); } catch { return d; } };

// ---------------------------------------------------------------- the clock

/** Local date (YYYY-MM-DD), time (HH:MM) and weekday (0 = Sunday) in a time zone. */
export function localParts(ms, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
}

/** Is a clock-rule (weather / remind) due now? A rule fires within 5 minutes after its time, once per day (st = last day sent). */
export function clockDue(rule, ms, tz) {
  const l = localParts(ms, tz);
  if (rule.st === l.date) return false;
  if (rule.days === "weekdays" && (l.wd === 0 || l.wd === 6)) return false;
  const [h, m] = rule.time.split(":").map(Number), [ch, cm] = l.time.split(":").map(Number);
  const late = (ch * 60 + cm) - (h * 60 + m);
  return late >= 0 && late < 5;
}

// ---------------------------------------------------------------- the data

const WMO = (c) => (c === 0 ? "klar" : c === 1 ? "überwiegend klar" : c === 2 ? "teils bewölkt" : c === 3 ? "bedeckt" : c === 45 || c === 48 ? "Nebel" : c >= 51 && c <= 57 ? "Nieselregen" : c >= 61 && c <= 67 ? "Regen" : c >= 71 && c <= 77 ? "Schnee" : c >= 80 && c <= 82 ? "Regenschauer" : c === 85 || c === 86 ? "Schneeschauer" : c >= 95 ? "Gewitter" : "wechselhaft");
const r0 = (n) => (typeof n === "number" ? Math.round(n) : null);

export async function weatherMessage(place, fetcher = fetch) {
  const get = async (u) => { const r = await fetcher(u); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
  const g = await get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=de&format=json`);
  const hit = g.results?.[0];
  if (!hit) return null;
  const f = await get(`https://api.open-meteo.com/v1/forecast?latitude=${hit.latitude}&longitude=${hit.longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=2`);
  const d = f.daily ?? {}, now = r0(f.current?.temperature_2m);
  const hi = r0(d.temperature_2m_max?.[0]), lo = r0(d.temperature_2m_min?.[0]), p = d.precipitation_probability_max?.[0], code = d.weather_code?.[0] ?? -1;
  if (hi === null || lo === null) return null;
  const tip = typeof p === "number" && p >= 60 ? " ☂️ Schirm einpacken." : lo <= 0 ? " 🧊 Frostgefahr." : hi >= 28 ? " 🥵 Viel trinken." : "";
  const tm = r0(d.temperature_2m_max?.[1]), tl = r0(d.temperature_2m_min?.[1]);
  return { title: `${hit.name}: ${WMO(code)}, ${lo}–${hi} °C`, body: `${now !== null ? `Jetzt ${now} °C. ` : ""}${typeof p === "number" && p >= 20 ? `Regen ${Math.round(p)} %.` : "Kaum Regen."}${tip}${tm !== null && tl !== null ? ` Morgen: ${WMO(d.weather_code?.[1] ?? -1)}, ${tl}–${tm} °C.` : ""}`.trim() };
}

const scoreOf = (m, live) => {
  const r = m.matchResults ?? [];
  if (!live && r.length) { const fin = r.find((x) => x.resultTypeID === 2) ?? r[r.length - 1]; return [fin.pointsTeam1, fin.pointsTeam2]; }
  const g = (m.goals ?? []).filter((x) => typeof x.scoreTeam1 === "number"), last = g[g.length - 1];
  return last ? [last.scoreTeam1, last.scoreTeam2] : [0, 0];
};

/** The state of a team's match → what changed since the rule's last state p/s/m. Pure. */
export function teamUpdate(matches, rule, now) {
  const start = (m) => new Date(m.matchDateTimeUTC).getTime();
  const m = matches.filter((x) => x.matchDateTimeUTC && start(x) <= now + 5 * 60_000 && now - start(x) < 4 * 3_600_000).sort((a, b) => start(b) - start(a))[0];
  if (!m) return null;
  const mine = m.team1.teamId === rule.teamId ? 1 : 2;
  const live = !m.matchIsFinished && now - start(m) < 170 * 60_000 && start(m) <= now;
  const [a, b] = scoreOf(m, live), s = `${a}:${b}`, prev = rule.st;
  const line = `${m.team1.teamName} ${a}:${b} ${m.team2.teamName}`;
  if (m.matchIsFinished) {
    if (prev && prev.m === m.matchID && prev.p === "end") return null;
    const mineGoals = mine === 1 ? a : b, theirs = mine === 1 ? b : a;
    return { st: { m: m.matchID, s, p: "end" }, msg: { title: `Endstand: ${line}`, body: mineGoals > theirs ? `${rule.team} hat gewonnen.` : mineGoals < theirs ? `${rule.team} hat verloren.` : "Unentschieden.", pin: true } };
  }
  if (!live) return null;
  if (!prev || prev.m !== m.matchID) return { st: { m: m.matchID, s, p: "live" }, msg: { title: `Anpfiff: ${line}`, body: "Das Spiel läuft.", pin: true } };
  if (prev.s !== s) return { st: { m: m.matchID, s, p: "live" }, msg: { title: `Tor! ${line}`, body: "Stand wird live nachgeführt (kann einige Minuten verzögert sein).", pin: true } };
  return null;
}

const matchCache = new Map();
async function teamMatches(id, fetcher, now) {
  const hit = matchCache.get(id);
  if (hit && now - hit.at < 45_000) return hit.list;
  const r = await fetcher(`${OLDB}/getmatchesbyteamid/${id}/1/1`);
  if (!r.ok) throw new Error(String(r.status));
  const list = await r.json();
  matchCache.set(id, { at: now, list });
  return list;
}

// ---------------------------------------------------------------- the cron run

/** Called every minute: sends what is due. Returns how many messages went out. */
export async function runScheduled(env, { fetcher = fetch, now = Date.now() } = {}) {
  await ensureNotifySchema(env);
  const { results } = await env.DB.prepare("SELECT hash, sub, rules, tz FROM push_devices LIMIT ?1").bind(MAX_DEVICES_PER_RUN).all();
  if (!results?.length) return 0;
  const keys = await getKeys(env);
  let sent = 0;
  for (const dev of results) {
    const rules = safeJson(dev.rules, []), sub = safeJson(dev.sub, {});
    let changed = false, gone = false;
    const keep = [];
    for (const rule of rules) {
      let message = null, st = rule.st, drop = false;
      try {
        if (rule.kind === "team") {
          const u = teamUpdate(await teamMatches(rule.teamId, fetcher, now), rule, now);
          if (u) { message = { ...u.msg, tag: `team-${rule.teamId}`, renotify: true, link: "/" }; st = u.st; }
        } else if (clockDue(rule, now, dev.tz)) {
          st = localParts(now, dev.tz).date;
          message = rule.kind === "weather" ? await weatherMessage(rule.place, fetcher).then((m) => m && { ...m, tag: `weather-${rule.id}`, link: "/wetter" }) : { title: rule.text, body: "Erinnerung", tag: `remind-${rule.id}`, link: "/notifications" };
          if (rule.days === "once") drop = true;
        }
      } catch { /* data source down: try again next minute */ message = null; if (rule.kind !== "team") st = rule.st; drop = false; }
      if (message && !gone) {
        const r = await sendPush(sub, message, keys, fetcher);
        if (r === "gone") gone = true; else if (r === "ok") sent++;
        if (r !== "ok") { st = rule.st; drop = false; }
      }
      if (st !== rule.st) changed = true;
      if (!drop) keep.push({ ...rule, st }); else changed = true;
    }
    if (gone) await env.DB.prepare("DELETE FROM push_devices WHERE hash = ?1").bind(dev.hash).run();
    else if (changed) await env.DB.prepare("UPDATE push_devices SET rules = ?2 WHERE hash = ?1").bind(dev.hash, JSON.stringify(keep)).run();
  }
  return sent;
}

/** Account deleted: its devices' push data goes too. */
export async function deleteNotifyData(env, user) {
  await ensureNotifySchema(env);
  await env.DB.prepare("DELETE FROM push_devices WHERE user = ?1").bind(user).run();
}
