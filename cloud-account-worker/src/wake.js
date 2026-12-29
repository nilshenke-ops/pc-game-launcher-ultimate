// "PC einschalten": the FRITZ!Box of the owner's home network sends the Wake-on-LAN packet (a phone cannot: browsers have no UDP, and the PC is
// off). This worker passes exactly that one request on (TR-064, service Hosts, action X_AVM-DE_WakeOnLANByMACAddress).
//
// Who may do it is decided HERE, on every call – being signed in is not enough:
//   • The access to the FRITZ!Box ("box") is stored sealed with a random key K. The server stores K only wrapped ("wrap", sealed with the
//     account's own data key), so it cannot open the box by itself. A device sends K along ("open") at the moment of a start signal.
//   • Every device of the account has to be allowed one by one (wake_devices, by the hash of a secret only this device
//     has – sent as "dev" with every call, next to the account's device token; a renewed token does not change it). The device that sets it up is
//     the first one; another one asks ("wakeask") and an allowed device – or the PC itself – says yes. Before that it gets no wrap, no name,
//     nothing but "exists".
//   • Another account can be invited by name (wake_shares). The invitation link carries a secret the server never sees; only the named account
//     can open it. It may start the PC and see on/off – never the FRITZ!Box access, addresses, devices or other people.
//   • Taking a right away works at once: the box never leaves the server, so a key K kept somewhere is worthless without the entry here.
//
//   POST /api/sync/wakestatus   { }                              what this device may see
//   POST /api/sync/waketest     { host, port, fbUser, fbPass, mac }   tries typed-in access data (nothing is stored)
//   POST /api/sync/wakeprepare  { key? } -> { ticket }           lets the PC store the set-up for this device (10 min, once)
//   POST /api/sync/wakesetup    { name, box, wrap, ticket? | key? }
//   POST /api/sync/wakeask      { name }      wakeapprove { id }     wakedrop { id }     wakeleave { }     wakeoff { }
//   POST /api/sync/wakeshare    { to, invite } -> { id }         wakeopen { id } -> { invite }   wakeaccept { id, wrap }   wakeunshare { id }
//   POST /api/sync/wakerewrap   { key?, wrap?, shares? }         after a changed password
//   POST /api/sync/wake | wakeinfo { open, share? }
//
// Security of the way out: only two fixed SOAP actions on one path, only to a MyFRITZ address (never an IP or a private host), only HTTPS with a
// valid certificate, rate-limited per PC. The FRITZ!Box password is never logged and never returned to anyone.

import { ensureNotifySchema, getKeys, sendPush } from "./push.js";

const HOST_RX = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.myfritz\.(net|link)$/;
const MAC_RX = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/;
const FB_USER_RX = /^[^\s:"<>&]{1,64}$/;
const CONTROL_PATH = "/tr064/upnp/control/hosts";
const SERVICE = "urn:dslforum-org:service:Hosts:1";
const TIMEOUT_MS = 12_000;
const MIN_GAP_MS = 20_000;            // one start signal every 20 s at most
const MAX_PER_HOUR = 20;

export const normalizeMac = (m) => String(m ?? "").trim().toUpperCase().replace(/-/g, ":");

/** Checks what the client sent. Returns { error } or the cleaned values. */
export function parseTarget(body) {
  const host = String(body?.host ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[:/].*$/, "");
  const port = Number(body?.port);
  const fbUser = String(body?.fbUser ?? "");
  const fbPass = String(body?.fbPass ?? "");
  const mac = normalizeMac(body?.mac);
  if (!HOST_RX.test(host)) return { error: "Die FRITZ!Box-Adresse muss deine MyFRITZ!-Adresse sein (…​.myfritz.net)." };
  if (!Number.isInteger(port) || port < 1 || port > 65535) return { error: "Der HTTPS-Port der FRITZ!Box fehlt (steht in der FRITZ!Box unter Internet → Freigaben → FRITZ!Box-Dienste)." };
  if (!FB_USER_RX.test(fbUser)) return { error: "FRITZ!Box-Benutzername fehlt oder ist ungültig." };
  if (fbPass.length < 1 || fbPass.length > 128) return { error: "FRITZ!Box-Kennwort fehlt." };
  if (!MAC_RX.test(mac)) return { error: "Die MAC-Adresse des PCs ist ungültig (Form: AA:BB:CC:DD:EE:FF)." };
  return { host, port, fbUser, fbPass, mac };
}

// ---- MD5 (HTTP digest authentication of the FRITZ!Box needs it; small pure implementation so it runs everywhere, also in tests)
export function md5(str) {
  const bytes = new TextEncoder().encode(str), n = bytes.length;
  const words = new Uint32Array((((n + 8) >>> 6) + 1) << 4);
  for (let i = 0; i < n; i++) words[i >> 2] |= bytes[i] << ((i % 4) * 8);
  words[n >> 2] |= 0x80 << ((n % 4) * 8);
  words[words.length - 2] = (n * 8) >>> 0; words[words.length - 1] = Math.floor(n / 0x20000000);
  const K = new Uint32Array(64); for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let o = 0; o < words.length; o += 16) {
    let a = a0, b = b0, c = c0, d = d0;
    for (let i = 0; i < 64; i++) {
      let f, g; const r = i >> 4;
      if (r === 0) { f = (b & c) | (~b & d); g = i; } else if (r === 1) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (r === 2) { f = b ^ c ^ d; g = (3 * i + 5) % 16; } else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      const x = (a + f + K[i] + words[o + g]) >>> 0, s = S[r * 4 + (i % 4)];
      a = d; d = c; c = b; b = (b + ((x << s) | (x >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
  }
  const hex = (v) => Array.from({ length: 4 }, (_, i) => ((v >>> (i * 8)) & 255).toString(16).padStart(2, "0")).join("");
  return hex(a0) + hex(b0) + hex(c0) + hex(d0);
}

const param = (header, name) => { const m = new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|([^,\\s]+))`, "i").exec(header); return m ? (m[1] ?? m[2]) : ""; };

/** The Authorization header for an HTTP digest challenge (RFC 2617, MD5, qop=auth – what the FRITZ!Box asks for). */
export function digestHeader(challenge, { user, pass, method, uri, cnonce, nc = "00000001" }) {
  const realm = param(challenge, "realm"), nonce = param(challenge, "nonce"), opaque = param(challenge, "opaque");
  const qop = /\bauth\b/i.test(param(challenge, "qop")) ? "auth" : "";
  const ha1 = md5(`${user}:${realm}:${pass}`), ha2 = md5(`${method}:${uri}`);
  const response = qop ? md5(`${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}`) : md5(`${ha1}:${nonce}:${ha2}`);
  return `Digest username="${user}", realm="${realm}", nonce="${nonce}", uri="${uri}", response="${response}"` +
    (qop ? `, qop=${qop}, nc=${nc}, cnonce="${cnonce}"` : "") + (opaque ? `, opaque="${opaque}"` : "") + ", algorithm=MD5";
}

const envelope = (action, args) =>
  `<?xml version="1.0" encoding="utf-8"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/">` +
  `<s:Body><u:${action} xmlns:u="${SERVICE}">${Object.entries(args).map(([k, v]) => `<${k}>${v}</${k}>`).join("")}</u:${action}></s:Body></s:Envelope>`;

const tag = (xml, name) => { const m = new RegExp(`<${name}>([^<]*)</${name}>`).exec(xml); return m ? m[1] : ""; };

/**
 * One TR-064 call to the FRITZ!Box over its HTTPS internet access. Returns { ok, status, xml } or { ok:false, code, message }.
 * `fetcher` is injectable for tests.
 */
export async function fritzCall(t, action, args, fetcher = fetch) {
  const url = `https://${t.host}:${t.port}${CONTROL_PATH}`;
  const body = envelope(action, args);
  const headers = { "Content-Type": 'text/xml; charset="utf-8"', SOAPAction: `"${SERVICE}#${action}"` };
  const once = (extra) => fetcher(url, { method: "POST", headers: { ...headers, ...extra }, body, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) });
  let res;
  try {
    res = await once({});
    if (res.status === 401) {
      const challenge = res.headers.get("www-authenticate") ?? "";
      if (!/^digest/i.test(challenge)) return { ok: false, code: "fritz-auth", message: "Die FRITZ!Box hat die Anmeldung auf unerwartete Weise verlangt." };
      const cnonce = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
      res = await once({ Authorization: digestHeader(challenge, { user: t.fbUser, pass: t.fbPass, method: "POST", uri: CONTROL_PATH, cnonce }) });
    }
  } catch (e) {
    const timeout = e?.name === "TimeoutError" || e?.name === "AbortError";
    return { ok: false, code: "fritz-unreachable", message: timeout
      ? "Die FRITZ!Box hat nicht geantwortet. Stimmen MyFRITZ!-Adresse und Port, und ist „Internetzugriff auf die FRITZ!Box über HTTPS“ eingeschaltet?"
      : "Die FRITZ!Box ist über das Internet nicht erreichbar (Adresse/Port prüfen; in der FRITZ!Box muss das Zertifikat von letsencrypt.org eingeschaltet sein)." };
  }
  const xml = await res.text().catch(() => "");
  // The platform answers 52x itself when the FRITZ!Box cannot be reached or its certificate is not valid.
  if (res.status === 525 || res.status === 526) return { ok: false, code: "fritz-cert", message: "Die FRITZ!Box hat noch kein gültiges Zertifikat. Einschalten: Internet → MyFRITZ!-Konto → „Zertifikat von letsencrypt.org verwenden“. Danach dauert es ein paar Minuten." };
  if (res.status >= 520 && res.status <= 530) return { ok: false, code: "fritz-unreachable", message: "Die FRITZ!Box ist über das Internet nicht erreichbar. Ist „Internetzugriff auf die FRITZ!Box über HTTPS“ eingeschaltet, und stimmen Adresse und Port?" };
  if (res.status === 401) return { ok: false, code: "fritz-auth", message: "FRITZ!Box-Benutzer oder Kennwort falsch – oder der Benutzer darf nicht aus dem Internet zugreifen bzw. hat nicht das Recht „FRITZ!Box Einstellungen“." };
  if (res.status === 200) return { ok: true, status: 200, xml };
  const upnp = tag(xml, "errorCode");
  if (upnp === "606") return { ok: false, code: "fritz-rights", message: "Der FRITZ!Box-Benutzer darf das nicht. Er braucht das Recht „FRITZ!Box Einstellungen“ und den Zugang aus dem Internet." };
  if (upnp === "714") return { ok: false, code: "fritz-unknown-device", message: "Die FRITZ!Box kennt kein Gerät mit dieser MAC-Adresse. Der PC muss einmal per LAN-Kabel an der FRITZ!Box gewesen sein." };
  if (res.status === 404) return { ok: false, code: "fritz-no-tr064", message: "Die FRITZ!Box hat die Schnittstelle nicht gefunden. In der FRITZ!Box unter Heimnetz → Netzwerk → Netzwerkeinstellungen „Zugriff für Anwendungen zulassen“ einschalten." };
  return { ok: false, code: "fritz-error", message: `Die FRITZ!Box hat den Befehl abgelehnt (${res.status}${upnp ? `, Fehler ${upnp}` : ""}).` };
}

// ------------------------------------------------------------------ storage

const ID_RX = /^[0-9a-f]{24}$/;
const SEALED_RX = /^g[01]\.[A-Za-z0-9+/=]{40,4000}$/;
const OPEN_RX = /^[A-Za-z0-9+/]{43}=$/;
const TICKET_RX = /^[0-9a-f]{64}$/;
const USER_RX = /^[a-z0-9._-]{3,24}$/;
const TICKET_MS = 10 * 60_000, INVITE_MS = 7 * 86_400_000;
const MAX_DEVICES = 20, MAX_SHARES = 10;

const ready = new WeakMap();
function schema(env) {
  let p = ready.get(env.DB);
  if (!p) {
    p = env.DB.batch([
      "CREATE TABLE IF NOT EXISTS wake_pcs (user TEXT PRIMARY KEY, name TEXT NOT NULL, box TEXT NOT NULL, wrap TEXT NOT NULL, rekeyed INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS wake_devices (id TEXT PRIMARY KEY, user TEXT NOT NULL, hash TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, name TEXT NOT NULL, state TEXT NOT NULL, at INTEGER NOT NULL, used_at INTEGER)",
      "CREATE INDEX IF NOT EXISTS wake_devices_user ON wake_devices (user)",
      "CREATE TABLE IF NOT EXISTS wake_shares (id TEXT PRIMARY KEY, owner TEXT NOT NULL, user TEXT NOT NULL, state TEXT NOT NULL, wrap TEXT NOT NULL, at INTEGER NOT NULL, used_at INTEGER, UNIQUE (owner, user))",
      "CREATE INDEX IF NOT EXISTS wake_shares_user ON wake_shares (user)",
      "CREATE TABLE IF NOT EXISTS wake_tickets (hash TEXT PRIMARY KEY, user TEXT NOT NULL, device TEXT NOT NULL, name TEXT NOT NULL, at INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS wake_push (hash TEXT PRIMARY KEY, user TEXT NOT NULL, token TEXT NOT NULL)",
      "CREATE TABLE IF NOT EXISTS wake_events (user TEXT NOT NULL, at INTEGER NOT NULL, who TEXT NOT NULL)",
    ].map((q) => env.DB.prepare(q))).catch((e) => { ready.delete(env.DB); throw e; });
    ready.set(env.DB, p);
  }
  return p;
}

/** The account is deleted: its set-up, its devices, everything it shared and everything shared with it (a later owner of the name gets nothing). */
export async function deleteWakeData(env, user) {
  await schema(env);
  await env.DB.batch([
    "DELETE FROM wake_pcs WHERE user = ?1", "DELETE FROM wake_devices WHERE user = ?1", "DELETE FROM wake_shares WHERE owner = ?1 OR user = ?1",
    "DELETE FROM wake_tickets WHERE user = ?1", "DELETE FROM wake_events WHERE user = ?1", "DELETE FROM wake_push WHERE user = ?1",
  ].map((q) => env.DB.prepare(q).bind(user)));
}

/** New name or password: the set-up stays, but every device lost its token – the device that made the change wraps the key anew ("wakerewrap"). */
export async function moveWakeData(env, user, newUser) {
  await schema(env);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM wake_devices WHERE user = ?1").bind(user),
    env.DB.prepare("DELETE FROM wake_tickets WHERE user = ?1").bind(user),
    env.DB.prepare("UPDATE wake_pcs SET user = ?2, rekeyed = 1 WHERE user = ?1").bind(user, newUser),
    env.DB.prepare("UPDATE wake_shares SET owner = ?2 WHERE owner = ?1").bind(user, newUser),
    env.DB.prepare("UPDATE wake_shares SET user = ?2 WHERE user = ?1").bind(user, newUser),
    env.DB.prepare("UPDATE wake_events SET user = ?2 WHERE user = ?1").bind(user, newUser),
  ]);
}

const hexOf = (u) => [...u].map((b) => b.toString(16).padStart(2, "0")).join("");
const newId = (n = 12) => hexOf(crypto.getRandomValues(new Uint8Array(n)));
const sha = async (s) => hexOf(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
const label = (v, d) => (typeof v === "string" ? v : "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").trim().slice(0, 40) || d;

/** Opens the box with the key of the caller – the same format as web/src/lib/cloud-seal.ts. null = wrong key. */
export async function openBox(open, box) {
  try {
    const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    const all = bytes(box.slice(3)), key = await crypto.subtle.importKey("raw", bytes(open), "AES-GCM", false, ["decrypt"]);
    let plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.slice(0, 12) }, key, all.slice(12)));
    if (box.startsWith("g1.")) plain = new Uint8Array(await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
    return JSON.parse(new TextDecoder().decode(plain));
  } catch { return null; }
}

// ------------------------------------------------------------------ the calls

/** Called from sync.js after the device token was accepted. device: the name of that token; checkKey(key) -> null | error answer. */
export async function handleWake(env, action, user, { device, token }, body, cors, { json, fail, checkKey }, fetcher = fetch) {
  await schema(env);
  const now = Date.now(), db = env.DB;
  const ok = (o = {}) => json({ ok: true, ...o }, 200, cors);
  const no = (code, message, status = 400) => fail(code, message, status, cors);
  const q = (sql, ...a) => db.prepare(sql).bind(...a);
  const NOT_ALLOWED = "Dieses Gerät ist für „PC einschalten“ nicht freigegeben.";
  // Bound to the account: the same browser is a different device for every account signed in on it.
  const me = { device, hash: TICKET_RX.test(String(body?.dev ?? "")) ? await sha(`${user}:${body.dev}`) : "" };
  if (!me.hash && action !== "waketest") return no("outdated", "Bitte die Seite neu laden – „PC einschalten“ wurde sicherer gemacht.", 409);
  const pc = await q("SELECT name, box, wrap, rekeyed, updated_at FROM wake_pcs WHERE user = ?1", user).first();
  const mine = await q("SELECT id, kind, state FROM wake_devices WHERE hash = ?1 AND user = ?2", me.hash, user).first();
  const allowed = !!pc && mine?.state === "ok";
  /** Replacing an existing set-up: an allowed device, or the account's login key (then with new FRITZ!Box data – the old ones stay unreadable). */
  const mayReplace = async () => {
    if (!pc || allowed) return null;
    if (typeof body?.key !== "string" || !/^[0-9a-f]{64}$/.test(body.key)) return no("not-allowed", NOT_ALLOWED, 403);
    return checkKey(body.key);
  };
  const need = () => (allowed ? null : no(pc ? "not-allowed" : "not-set-up", pc ? NOT_ALLOWED : "„PC einschalten“ ist noch nicht eingerichtet.", pc ? 403 : 404));

  if (action === "wakestatus") {
    const shared = await q("SELECT s.id, s.owner, s.state, s.wrap, s.at, p.name FROM wake_shares s JOIN wake_pcs p ON p.user = s.owner WHERE s.user = ?1", user).all();
    const out = {
      state: !pc ? "none" : allowed ? "ok" : mine ? "wait" : "blocked", rekeyed: !!pc?.rekeyed,
      shared: (shared.results ?? []).filter((r) => r.state === "ok").map((r) => ({ id: r.id, owner: r.owner, name: r.name, wrap: r.wrap })),
      invites: (shared.results ?? []).filter((r) => r.state !== "ok" && now - r.at < INVITE_MS).map((r) => ({ id: r.id, owner: r.owner })),
    };
    if (!allowed) return ok(out);
    // Which push address belongs to this allowed device (see tell()).
    if ((await q("SELECT token FROM wake_push WHERE hash = ?1", me.hash).first())?.token !== token) await q("INSERT INTO wake_push (hash, user, token) VALUES (?1, ?2, ?3) ON CONFLICT (hash) DO UPDATE SET user = ?2, token = ?3", me.hash, user, token).run();
    const devices = await q("SELECT id, kind, name, state, at, used_at AS usedAt, hash FROM wake_devices WHERE user = ?1 ORDER BY at", user).all();
    const shares = await q("SELECT id, user, state, at, used_at AS usedAt FROM wake_shares WHERE owner = ?1 ORDER BY at", user).all();
    const log = await q("SELECT at, who FROM wake_events WHERE user = ?1 ORDER BY at DESC LIMIT 10", user).all();
    return ok({ ...out, name: pc.name, wrap: pc.wrap, updatedAt: pc.updated_at, log: log.results ?? [],
      devices: (devices.results ?? []).map(({ hash, ...d }) => ({ ...d, me: hash === me.hash })),
      shares: (shares.results ?? []).filter((r) => r.state === "ok" || now - r.at < INVITE_MS) });
  }

  if (action === "waketest") {
    const t = parseTarget(body);
    return t.error ? no("invalid-params", t.error) : info(t, true);
  }

  if (action === "wakeprepare") {
    const denied = await mayReplace(); if (denied) return denied;
    const ticket = newId(32);
    await db.batch([q("DELETE FROM wake_tickets WHERE at < ?1", now - TICKET_MS), q("INSERT INTO wake_tickets (hash, user, device, name, at) VALUES (?1, ?2, ?3, ?4, ?5)", await sha(ticket), user, me.hash, label(body?.name, me.device), now)]);
    return ok({ ticket });
  }

  if (action === "wakesetup") {
    if (!SEALED_RX.test(String(body?.box ?? "")) || !SEALED_RX.test(String(body?.wrap ?? ""))) return no("invalid-params", "Ungültige Einrichtung.");
    // The device that will be allowed: the caller – or, when the PC did the set-up, the device that asked it to.
    const people = [];
    if (body.ticket !== undefined) {
      const row = TICKET_RX.test(String(body.ticket)) ? await q("DELETE FROM wake_tickets WHERE hash = ?1 AND user = ?2 AND at > ?3 RETURNING device, name", await sha(body.ticket), user, now - TICKET_MS).first() : null;
      if (!row) return no("not-allowed", "Die Einrichtung ist abgelaufen – bitte noch einmal starten.", 403);
      people.push([row.device, "device", row.name]);
      if (row.device !== me.hash) people.push([me.hash, "pc", label(me.device, "PC")]);
    } else {
      const denied = await mayReplace(); if (denied) return denied;
      people.push([me.hash, "device", label(body?.device, me.device)]);
    }
    const keep = allowed || (pc && body.ticket !== undefined && (await q("SELECT 1 AS x FROM wake_devices WHERE user = ?1 AND hash = ?2 AND state = 'ok'", user, people[0][0]).first()));
    await db.batch([
      // A device that was not allowed starts over: whoever was allowed before is not any more. The key is new, so shares end as well.
      ...(keep ? [] : [q("DELETE FROM wake_devices WHERE user = ?1", user)]),
      q("DELETE FROM wake_shares WHERE owner = ?1", user),
      q("INSERT INTO wake_pcs (user, name, box, wrap, rekeyed, updated_at) VALUES (?1, ?2, ?3, ?4, 0, ?5) ON CONFLICT (user) DO UPDATE SET name = ?2, box = ?3, wrap = ?4, rekeyed = 0, updated_at = ?5", user, label(body?.name, "PC"), body.box, body.wrap, now),
      ...people.map(([hash, kind, name]) => allow(hash, kind, name)),
    ]);
    return ok();
  }

  if (action === "wakeask") {
    if (!pc) return no("not-set-up", "„PC einschalten“ ist noch nicht eingerichtet.", 404);
    if (mine) return ok({ id: mine.id, state: mine.state });
    const n = await q("SELECT COUNT(*) AS n FROM wake_devices WHERE user = ?1", user).first();
    if ((n?.n ?? 0) >= MAX_DEVICES) return no("limit", "Zu viele Geräte – bitte zuerst eins entfernen.", 429);
    const id = newId();
    await q("INSERT OR IGNORE INTO wake_devices (id, user, hash, kind, name, state, at) VALUES (?1, ?2, ?3, ?4, ?5, 'wait', ?6)", id, user, me.hash, body?.pc === true ? "pc" : "device", label(body?.name, me.device), now).run();
    await tell(user, "Neues Gerät möchte den PC einschalten", `„${label(body?.name, me.device)}“ fragt an. Erlaube es nur, wenn das dein Gerät ist.`);
    return ok({ id, state: "wait" });
  }

  if (action === "wakeapprove" || action === "wakedrop") {
    const id = String(body?.id ?? "");
    if (!ID_RX.test(id)) return no("invalid-params", "Ungültiges Gerät.");
    const denied = need(); if (denied) return denied;
    const r = await q(action === "wakeapprove" ? "UPDATE wake_devices SET state = 'ok' WHERE id = ?1 AND user = ?2" : "DELETE FROM wake_devices WHERE id = ?1 AND user = ?2", id, user).run();
    return r?.meta?.changes ? ok() : no("not-found", "Dieses Gerät gibt es nicht mehr.", 404);
  }
  if (action === "wakeleave") { await q("DELETE FROM wake_devices WHERE hash = ?1", me.hash).run(); return ok(); }
  if (action === "wakeoff") {
    const denied = need(); if (denied) return denied;
    await db.batch([q("DELETE FROM wake_pcs WHERE user = ?1", user), q("DELETE FROM wake_devices WHERE user = ?1", user), q("DELETE FROM wake_shares WHERE owner = ?1", user), q("DELETE FROM wake_events WHERE user = ?1", user)]);
    return ok();
  }

  // ---- other accounts
  if (action === "wakeshare") {
    const denied = need(); if (denied) return denied;
    const to = String(body?.to ?? "").trim().toLowerCase();
    if (!USER_RX.test(to) || !SEALED_RX.test(String(body?.invite ?? ""))) return no("invalid-params", "Bitte den Kontonamen prüfen.");
    if (to === user) return no("invalid-params", "Das ist dein eigenes Konto. Deine Geräte gibst du unter „Geräte“ frei.");
    if (!await q("SELECT user FROM accounts WHERE user = ?1", to).first()) return no("not-found", "Dieses Konto gibt es nicht.", 404);
    const n = await q("SELECT COUNT(*) AS n FROM wake_shares WHERE owner = ?1 AND user <> ?2", user, to).first();
    if ((n?.n ?? 0) >= MAX_SHARES) return no("limit", "Mehr als 10 Konten gehen nicht.", 429);
    const id = newId();
    await db.batch([q("DELETE FROM wake_shares WHERE owner = ?1 AND user = ?2", user, to), q("INSERT INTO wake_shares (id, owner, user, state, wrap, at) VALUES (?1, ?2, ?3, 'invited', ?4, ?5)", id, user, to, body.invite, now)]);
    return ok({ id });
  }
  if (action === "wakeopen" || action === "wakeaccept") {
    const id = String(body?.id ?? "");
    const row = ID_RX.test(id) ? await q("SELECT wrap FROM wake_shares WHERE id = ?1 AND user = ?2 AND state = 'invited' AND at > ?3", id, user, now - INVITE_MS).first() : null;
    if (!row) return no("not-found", "Diese Einladung gilt nicht für dein Konto oder ist abgelaufen.", 404);
    if (action === "wakeopen") return ok({ invite: row.wrap });
    if (!SEALED_RX.test(String(body?.wrap ?? ""))) return no("invalid-params", "Ungültige Einladung.");
    await q("UPDATE wake_shares SET state = 'ok', wrap = ?2 WHERE id = ?1", id, body.wrap).run();
    return ok();
  }
  if (action === "wakeunshare") {
    // The owner takes the right away (allowed device), or the guest gives it back.
    const id = String(body?.id ?? "");
    if (!ID_RX.test(id)) return no("invalid-params", "Ungültige Freigabe.");
    const r = await q("DELETE FROM wake_shares WHERE id = ?1 AND (user = ?2 OR (owner = ?2 AND ?3 = 1))", id, user, allowed ? 1 : 0).run();
    return r?.meta?.changes ? ok() : no("not-allowed", NOT_ALLOWED, 403);
  }

  if (action === "wakerewrap") {
    const list = [];
    for (const s of Array.isArray(body?.shares) ? body.shares.slice(0, 20) : []) if (ID_RX.test(String(s?.id)) && SEALED_RX.test(String(s?.wrap))) list.push(q("UPDATE wake_shares SET wrap = ?3 WHERE id = ?1 AND user = ?2 AND state = 'ok'", s.id, user, s.wrap));
    if (body?.wrap !== undefined) {
      if (!pc?.rekeyed || !SEALED_RX.test(String(body.wrap))) return no("not-allowed", NOT_ALLOWED, 403);
      const denied = await checkKey(String(body?.key ?? "")); if (denied) return denied;
      list.push(q("UPDATE wake_pcs SET wrap = ?2, rekeyed = 0 WHERE user = ?1", user, body.wrap), allow(me.hash, "device", label(body?.name, me.device)));
    }
    if (list.length) await db.batch(list);
    return ok();
  }

  // ---- the start signal and the look into the home network
  if (action !== "wake" && action !== "wakeinfo") return no("not-found", "Unbekannte Aktion.", 404);
  let owner = user, box = pc?.box, who = `Gerät ${me.device}`;
  const share = body?.share !== undefined ? String(body.share) : null;
  if (share !== null) {
    const row = ID_RX.test(share) ? await q("SELECT s.owner, p.box FROM wake_shares s JOIN wake_pcs p ON p.user = s.owner WHERE s.id = ?1 AND s.user = ?2 AND s.state = 'ok'", share, user).first() : null;
    if (!row) return no("not-allowed", "Diese Freigabe gibt es nicht mehr.", 403);
    owner = row.owner; box = row.box; who = `Konto ${user}`;
  } else {
    const denied = need(); if (denied) return denied;
    who = `Gerät ${(await q("SELECT name FROM wake_devices WHERE id = ?1", mine.id).first())?.name ?? me.device}`;
  }
  const t = OPEN_RX.test(String(body?.open ?? "")) ? parseTarget(await openBox(body.open, box) ?? {}) : { error: "x" };
  if (t.error) return no("bad-key", "Die Einrichtung passt nicht mehr – bitte „PC einschalten“ neu einrichten.", 409);
  if (action === "wakeinfo") return info(t, share === null);

  // Protection against repeated and accidental start signals – per PC, whoever sends them.
  const slot = await q("INSERT INTO wake_events (user, at, who) SELECT ?1, ?2, ?3 WHERE NOT EXISTS (SELECT 1 FROM wake_events WHERE user = ?1 AND at > ?4) AND (SELECT COUNT(*) FROM wake_events WHERE user = ?1 AND at > ?5) < ?6",
    owner, now, who, now - MIN_GAP_MS, now - 3_600_000, MAX_PER_HOUR).run();
  if (!slot?.meta?.changes) {
    const last = await q("SELECT MAX(at) AS at FROM wake_events WHERE user = ?1", owner).first();
    return now - Number(last?.at ?? 0) < MIN_GAP_MS ? no("too-soon", "Das Startsignal wurde gerade erst gesendet – bitte kurz warten.", 429) : no("rate-limited", "Zu viele Startsignale in der letzten Stunde.", 429);
  }
  await db.batch([
    q("DELETE FROM wake_events WHERE at < ?1", now - 30 * 86_400_000),
    share !== null ? q("UPDATE wake_shares SET used_at = ?2 WHERE id = ?1", share, now) : q("UPDATE wake_devices SET used_at = ?2 WHERE hash = ?1", me.hash, now),
  ]);
  const r = await fritzCall(t, "X_AVM-DE_WakeOnLANByMACAddress", { NewMACAddress: t.mac }, fetcher);
  if (!r.ok) {
    // Nothing was sent: the next try need not wait.
    await q("DELETE FROM wake_events WHERE user = ?1 AND at = ?2", owner, now).run();
    return no(r.code, r.message, 422);
  }
  await tell(owner, "Dein PC wird eingeschaltet", `Ausgelöst von: ${who}`);
  // "sent" means: the FRITZ!Box accepted the order and sent the wake packet. Whether the PC starts is not known here.
  return ok({ sent: true, at: new Date(now).toISOString() });

  /** A notification on the allowed devices of the owner that have notifications switched on – never on the one that is asking right now. */
  async function tell(to, title, text) {
    try {
      await ensureNotifySchema(env);
      const rows = (await q("SELECT p.sub FROM push_devices p JOIN wake_push w ON w.token = p.hash JOIN wake_devices d ON d.hash = w.hash WHERE d.user = ?1 AND d.state = 'ok' AND p.user = ?1 AND p.hash <> ?2 LIMIT 10", to, token).all()).results ?? [];
      if (!rows.length) return;
      const keys = await getKeys(env);
      await Promise.race([Promise.all(rows.map((r) => sendPush(JSON.parse(r.sub), { title, body: text, tag: "nexus-wake", link: "/control" }, keys, fetcher))), new Promise((r) => setTimeout(r, 3000))]);
    } catch { /* a missed notification never stops the start */ }
  }
  function allow(hash, kind, name) {
    return q("INSERT INTO wake_devices (id, user, hash, kind, name, state, at) VALUES (?1, ?2, ?3, ?4, ?5, 'ok', ?6) ON CONFLICT (hash) DO UPDATE SET user = ?2, kind = ?4, name = ?5, state = 'ok'", newId(), user, hash, kind, name, now);
  }
  /** What the FRITZ!Box knows about the PC: is it in the home network right now? Name, address and connection only for the owner's devices. */
  async function info(target, full) {
    const r = await fritzCall(target, "GetSpecificHostEntry", { NewMACAddress: target.mac }, fetcher);
    if (!r.ok) return r.code === "fritz-unknown-device" ? ok({ known: false }) : no(r.code, r.message, 422);
    const active = tag(r.xml, "NewActive") === "1";
    return ok(full ? { known: true, active, name: tag(r.xml, "NewHostName"), iface: tag(r.xml, "NewInterfaceType"), ip: tag(r.xml, "NewIPAddress") } : { known: true, active });
  }
}
