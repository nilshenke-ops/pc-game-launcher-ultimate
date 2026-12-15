// Lock-screen notifications of the cloud worker (cloud-account-worker/src/push.js): the message is really encrypted the way browsers expect
// (decrypted here the way a browser does it), the VAPID signature verifies, rules fire at the right local time and the football state machine
// sends kick-off, goals and the final score exactly once.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS module of the worker
import { cleanRules, clockDue, encryptPayload, getKeys, localParts, runScheduled, sendPush, teamUpdate, vapidHeader, weatherMessage } from "../../../cloud-account-worker/src/push.js";

const b64u = (b: ArrayBuffer | Uint8Array) => Buffer.from(b as Uint8Array).toString("base64url");
const unb64u = (s: string) => new Uint8Array(Buffer.from(s, "base64url"));
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
const enc = new TextEncoder();
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) {
  const k = await crypto.subtle.importKey("raw", ikm as BufferSource, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: salt as BufferSource, info: info as BufferSource }, k, len * 8));
}
/** What the browser does with a received push body (RFC 8291). */
async function browserDecrypt(body: Uint8Array, ua: CryptoKeyPair, auth: Uint8Array) {
  const salt = body.slice(0, 16), idlen = body[20], asPub = body.slice(21, 21 + idlen), data = body.slice(21 + idlen);
  const uaPub = new Uint8Array(await crypto.subtle.exportKey("raw", ua.publicKey));
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", asPub, { name: "ECDH", namedCurve: "P-256" }, false, []) }, ua.privateKey, 256));
  const prk = await hkdf(auth, secret, cat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const cek = await hkdf(salt, prk, enc.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(salt, prk, enc.encode("Content-Encoding: nonce\0"), 12);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce as BufferSource }, await crypto.subtle.importKey("raw", cek as BufferSource, "AES-GCM", false, ["decrypt"]), data as BufferSource));
  return new TextDecoder().decode(plain.slice(0, plain.lastIndexOf(2)));
}
async function device() {
  const ua = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const auth = crypto.getRandomValues(new Uint8Array(16));
  return { ua, auth, sub: { endpoint: "https://fcm.googleapis.com/fcm/send/abc", p256dh: b64u(await crypto.subtle.exportKey("raw", ua.publicKey)), auth: b64u(auth) } };
}

// A tiny stand-in for D1 that understands exactly the statements push.js uses.
function fakeEnv() {
  const t = { keys: null as null | { pub: string; priv: string }, devs: new Map<string, { hash: string; sub: string; rules: string; tz: string }>() };
  const stmt = (sql: string, args: unknown[] = []) => ({
    bind: (...a: unknown[]) => stmt(sql, a),
    async first() { return sql.includes("FROM push_keys") ? t.keys : sql.includes("SELECT rules FROM push_devices") ? t.devs.get(String(args[0])) ?? null : null; },
    async all() { return { results: [...t.devs.values()] }; },
    async run() {
      if (sql.startsWith("INSERT OR IGNORE INTO push_keys")) t.keys ??= { pub: String(args[0]), priv: String(args[1]) };
      else if (sql.startsWith("UPDATE push_devices SET rules")) t.devs.get(String(args[0]))!.rules = String(args[1]);
      else if (sql.startsWith("DELETE FROM push_devices WHERE hash")) t.devs.delete(String(args[0]));
    },
  });
  return { t, env: { DB: { prepare: (s: string) => stmt(s), batch: async () => [] } } };
}

describe("Benachrichtigungen ohne PC (Cloud-Worker)", () => {
  it("verschlüsselt die Nachricht so, dass der Browser sie öffnen kann, und signiert VAPID gültig", async () => {
    const d = await device();
    const body = await encryptPayload(d.sub, JSON.stringify({ title: "Wetter", body: "Sonne ☀️" }));
    expect(JSON.parse(await browserDecrypt(body, d.ua, d.auth))).toEqual({ title: "Wetter", body: "Sonne ☀️" });
    const { env } = fakeEnv(); const keys = await getKeys(env);
    const h = await vapidHeader(d.sub.endpoint, keys, 1_800_000_000_000);
    const [, jwt, k] = /vapid t=([^,]+), k=(.+)/.exec(h)!;
    const [head, claims, sig] = jwt.split(".");
    expect(k).toBe(keys.pub); expect(JSON.parse(Buffer.from(claims, "base64url").toString()).aud).toBe("https://fcm.googleapis.com");
    const pub = await crypto.subtle.importKey("raw", unb64u(keys.pub), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    expect(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pub, unb64u(sig), enc.encode(`${head}.${claims}`))).toBe(true);
  });
  it("sendet nur an echte Push-Dienste und meldet abgemeldete Geräte", async () => {
    const d = await device(); const { env } = fakeEnv(); const keys = await getKeys(env);
    const seen: string[] = [];
    const ok = (async (u: string) => { seen.push(u); return new Response(null, { status: 201 }); }) as unknown as typeof fetch;
    expect(await sendPush(d.sub, { title: "x" }, keys, ok)).toBe("ok");
    expect(await sendPush({ ...d.sub, endpoint: "https://evil.example/x" }, { title: "x" }, keys, ok)).toBe("gone");
    expect(await sendPush({ ...d.sub, endpoint: "http://fcm.googleapis.com/x" }, { title: "x" }, keys, ok)).toBe("gone");
    expect(await sendPush(d.sub, { title: "x" }, keys, (async () => new Response(null, { status: 410 })) as unknown as typeof fetch)).toBe("gone");
    expect(seen).toEqual([d.sub.endpoint]);
  });
  it("prüft Regeln und feuert zur lokalen Uhrzeit genau einmal am Tag", () => {
    const rules = cleanRules([{ id: "a", kind: "weather", time: "08:00", days: "daily", place: "Berlin" }, { id: "b", kind: "weather", time: "25:00", place: "X" }, { id: "c", kind: "team", teamId: 40, team: "Bayern" }, { id: "d", kind: "remind", time: "18:30", text: "Training", days: "once" }, { id: "e", kind: "remind", time: "18:30", text: "" }]);
    expect(rules.map((r: { id: string }) => r.id)).toEqual(["a", "c", "d"]);
    // 07:00 UTC im Dezember = 08:00 in Berlin
    const ms = Date.parse("2026-12-15T07:02:00Z");
    expect(localParts(ms, "Europe/Berlin")).toMatchObject({ date: "2026-12-15", time: "08:02" });
    expect(clockDue(rules[0], ms, "Europe/Berlin")).toBe(true);
    expect(clockDue({ ...rules[0], st: "2026-12-15" }, ms, "Europe/Berlin")).toBe(false);
    expect(clockDue(rules[0], Date.parse("2026-12-15T07:10:00Z"), "Europe/Berlin")).toBe(false);
    expect(clockDue({ ...rules[0], days: "weekdays" }, Date.parse("2026-12-19T07:02:00Z"), "Europe/Berlin")).toBe(false);
  });
  it("Fußball: Anpfiff, Tor und Endstand je einmal", () => {
    const start = Date.parse("2026-12-15T19:30:00Z");
    const m = (over: object) => ({ matchID: 7, matchDateTimeUTC: new Date(start).toISOString(), matchIsFinished: false, team1: { teamId: 40, teamName: "FC Bayern München" }, team2: { teamId: 7, teamName: "Borussia Dortmund" }, goals: [], matchResults: [], ...over });
    const rule = { id: "c", kind: "team", teamId: 40, team: "FC Bayern München" } as { id: string; kind: string; teamId: number; team: string; st?: unknown };
    expect(teamUpdate([m({})], rule, start - 3_600_000)).toBeNull();                       // vor dem Spiel: nichts
    const a = teamUpdate([m({})], rule, start + 60_000)!; expect(a.msg.title).toBe("Anpfiff: FC Bayern München 0:0 Borussia Dortmund");
    rule.st = a.st; expect(teamUpdate([m({})], rule, start + 120_000)).toBeNull();          // gleicher Stand: still
    const g = teamUpdate([m({ goals: [{ scoreTeam1: 1, scoreTeam2: 0 }] })], rule, start + 20 * 60_000)!; expect(g.msg.title).toBe("Tor! FC Bayern München 1:0 Borussia Dortmund");
    rule.st = g.st;
    const fin = m({ matchIsFinished: true, goals: [{ scoreTeam1: 1, scoreTeam2: 0 }, { scoreTeam1: 2, scoreTeam2: 0 }], matchResults: [{ resultTypeID: 2, pointsTeam1: 2, pointsTeam2: 0 }] });
    const e = teamUpdate([fin], rule, start + 110 * 60_000)!; expect(e.msg.title).toBe("Endstand: FC Bayern München 2:0 Borussia Dortmund"); expect(e.msg.body).toContain("gewonnen");
    rule.st = e.st; expect(teamUpdate([fin], rule, start + 115 * 60_000)).toBeNull();      // Endstand nur einmal
    expect(teamUpdate([fin], rule, start + 6 * 3_600_000)).toBeNull();
  });
  it("Wetter-Nachricht kurz mit Tipp", async () => {
    const f = (async (u: string) => new Response(JSON.stringify(u.includes("geocoding") ? { results: [{ name: "Berlin", latitude: 1, longitude: 2 }] } : { current: { temperature_2m: 3.2 }, daily: { weather_code: [61, 3], temperature_2m_max: [6, 5], temperature_2m_min: [2, 1], precipitation_probability_max: [80, 10] } }))) as unknown as typeof fetch;
    const m = await weatherMessage("Berlin", f);
    expect(m.title).toBe("Berlin: Regen, 2–6 °C"); expect(m.body).toContain("Regen 80 %"); expect(m.body).toContain("Schirm"); expect(m.body).toContain("Morgen: bedeckt, 1–5 °C");
  });
  it("Cron: schickt fällige Regeln, merkt sich den Tag und vergisst abgemeldete Geräte", async () => {
    const d = await device(); const { env, t } = fakeEnv();
    t.devs.set("h", { hash: "h", sub: JSON.stringify(d.sub), tz: "Europe/Berlin", rules: JSON.stringify([{ id: "a", kind: "remind", time: "08:00", days: "daily", text: "Tabletten" }, { id: "o", kind: "remind", time: "08:00", days: "once", text: "Einmalig" }]) });
    const bodies: Uint8Array[] = [];
    const ok = (async (_u: string, init: RequestInit) => { bodies.push(init.body as Uint8Array); return new Response(null, { status: 201 }); }) as unknown as typeof fetch;
    const now = Date.parse("2026-12-15T07:01:00Z");
    expect(await runScheduled(env, { fetcher: ok, now })).toBe(2);
    expect(JSON.parse(await browserDecrypt(bodies[0], d.ua, d.auth)).title).toBe("Tabletten");
    const left = JSON.parse(t.devs.get("h")!.rules); expect(left).toHaveLength(1); expect(left[0].st).toBe("2026-12-15");   // „einmal“ ist weg, „täglich“ merkt sich den Tag
    expect(await runScheduled(env, { fetcher: ok, now: now + 60_000 })).toBe(0);
    t.devs.get("h")!.rules = JSON.stringify([{ id: "x", kind: "remind", time: "08:00", days: "daily", text: "Neu" }]);
    expect(await runScheduled(env, { fetcher: (async () => new Response(null, { status: 410 })) as unknown as typeof fetch, now })).toBe(0);
    expect(t.devs.size).toBe(0);
  });
});
