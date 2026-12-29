// The cloud part of "PC einschalten" (cloud-account-worker/src/wake.js) against a rebuilt FRITZ!Box: it asks for HTTP digest login, checks the
// answer with Node's own MD5 (independent of the worker's implementation) and answers like the TR-064 service "Hosts".
import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openBlob, sealBlob } from "./cloud-seal";
// @ts-expect-error plain JS module of the worker
import { digestHeader, fritzCall, md5, normalizeMac, parseTarget } from "../../../cloud-account-worker/src/wake.js";

const nodeMd5 = (s: string) => createHash("md5").update(s).digest("hex");
const T = { host: "abc123def456.myfritz.net", port: 44443, fbUser: "jarvis", fbPass: "geheim-1", mac: "AA:BB:CC:DD:EE:FF" };

/** A FRITZ!Box that knows one user and one device. Counts what it was asked to do. */
function fritzbox(o: { user?: string; pass?: string; known?: boolean; active?: boolean } = {}) {
  const user = o.user ?? "jarvis", pass = o.pass ?? "geheim-1", realm = "HTTPS Access", nonce = "F00DBABE1234";
  const seen = { calls: 0, woke: [] as string[], urls: [] as string[] };
  const fetcher = (async (url: string, init: RequestInit) => {
    seen.calls++; seen.urls.push(url);
    const h = new Headers(init.headers), auth = h.get("authorization");
    if (!auth) return new Response("", { status: 401, headers: { "WWW-Authenticate": `Digest realm="${realm}", nonce="${nonce}", algorithm=MD5, qop="auth"` } });
    const get = (n: string) => new RegExp(`${n}="?([^",]+)"?`).exec(auth)?.[1] ?? "";
    const expected = nodeMd5(`${nodeMd5(`${user}:${realm}:${pass}`)}:${nonce}:${get("nc")}:${get("cnonce")}:auth:${nodeMd5(`POST:${get("uri")}`)}`);
    if (get("username") !== user || get("response") !== expected) return new Response("", { status: 401, headers: { "WWW-Authenticate": `Digest realm="${realm}", nonce="${nonce}", qop="auth"` } });
    const body = String(init.body), mac = /<NewMACAddress>([^<]+)</.exec(body)?.[1] ?? "";
    if (o.known === false) return new Response("<s:Envelope><s:Body><s:Fault><detail><UPnPError><errorCode>714</errorCode></UPnPError></detail></s:Fault></s:Body></s:Envelope>", { status: 500 });
    if (h.get("soapaction")?.includes("X_AVM-DE_WakeOnLANByMACAddress")) { seen.woke.push(mac); return new Response("<s:Envelope><s:Body><u:X_AVM-DE_WakeOnLANByMACAddressResponse/></s:Body></s:Envelope>", { status: 200 }); }
    return new Response(`<s:Envelope><s:Body><NewIPAddress>192.168.178.40</NewIPAddress><NewActive>${o.active ? 1 : 0}</NewActive><NewHostName>Victus</NewHostName><NewInterfaceType>Ethernet</NewInterfaceType></s:Body></s:Envelope>`, { status: 200 });
  }) as unknown as typeof fetch;
  return { fetcher, seen };
}

describe("PC einschalten: Cloud → FRITZ!Box", () => {
  it("MD5 und Digest stimmen mit der unabhängigen Rechnung überein", () => {
    for (const s of ["", "abc", "jarvis:HTTPS Access:geheim-1", "ä€🙂".repeat(40)]) expect(md5(s)).toBe(nodeMd5(s));
    const h = digestHeader('Digest realm="r", nonce="n1", qop="auth"', { user: "u", pass: "p", method: "POST", uri: "/x", cnonce: "c1" });
    expect(h).toContain(`response="${nodeMd5(`${nodeMd5("u:r:p")}:n1:00000001:c1:auth:${nodeMd5("POST:/x")}`)}"`);
  });
  it("sendet genau den Weckbefehl an die MyFRITZ!-Adresse – nur über HTTPS und den festen Pfad", async () => {
    const fb = fritzbox();
    const r = await fritzCall(T, "X_AVM-DE_WakeOnLANByMACAddress", { NewMACAddress: T.mac }, fb.fetcher);
    expect(r.ok).toBe(true);
    expect(fb.seen.woke).toEqual(["AA:BB:CC:DD:EE:FF"]);
    expect(new Set(fb.seen.urls)).toEqual(new Set(["https://abc123def456.myfritz.net:44443/tr064/upnp/control/hosts"]));
  });
  it("falsches Kennwort, unbekanntes Gerät und nicht erreichbare Box werden klar gemeldet – nie als Erfolg", async () => {
    expect((await fritzCall({ ...T, fbPass: "falsch" }, "X_AVM-DE_WakeOnLANByMACAddress", { NewMACAddress: T.mac }, fritzbox().fetcher)).code).toBe("fritz-auth");
    expect((await fritzCall(T, "X_AVM-DE_WakeOnLANByMACAddress", { NewMACAddress: T.mac }, fritzbox({ known: false }).fetcher)).code).toBe("fritz-unknown-device");
    const down = (async () => { throw new TypeError("connect failed"); }) as unknown as typeof fetch;
    expect((await fritzCall(T, "X_AVM-DE_WakeOnLANByMACAddress", { NewMACAddress: T.mac }, down)).code).toBe("fritz-unreachable");
  });
  it("nimmt nur MyFRITZ!-Adressen an (keine IP, kein fremder Server, kein internes Ziel)", () => {
    for (const host of ["192.168.178.1", "example.com", "evil.myfritz.net.attacker.io", "localhost", "evil.com/a.myfritz.net", ""]) expect(parseTarget({ ...T, host }).error, host).toBeTruthy();
    expect(parseTarget({ ...T, host: "https://ABC123.myfritz.net:44443/" }).host).toBe("abc123.myfritz.net");
    expect(parseTarget({ ...T, host: "a.myfritz.net/x@evil.com" }).host).toBe("a.myfritz.net");            // only the host name is ever used
    expect(parseTarget({ ...T, mac: "aa-bb-cc-dd-ee-ff" }).mac).toBe("AA:BB:CC:DD:EE:FF");
    expect(parseTarget({ ...T, mac: "nope" }).error).toBeTruthy();
    expect(parseTarget({ ...T, port: 0 }).error).toBeTruthy();
    expect(normalizeMac(" aa:bb:cc:dd:ee:0f ")).toBe("AA:BB:CC:DD:EE:0F");
  });
});

// ------------------------------------------------------------------ who may do it: the whole worker with a real SQL database (node:sqlite behind D1's interface)

const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as unknown as { DatabaseSync: new (p: string) => { prepare(s: string): { all(...a: unknown[]): unknown[]; run(...a: unknown[]): { changes: number } } } };
function d1() {
  const db = new DatabaseSync(":memory:");
  const stmt = (sql: string, a: unknown[] = []) => {
    const all = () => (/^\s*(select)|returning/i.test(sql) ? db.prepare(sql).all(...a) : null);
    const run = async () => { const rows = all(); if (rows) return { results: rows, meta: { changes: rows.length } }; return { results: [], meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; };
    return { bind: (...b: unknown[]) => stmt(sql, b), first: async () => ((await run()).results[0] as object) ?? null, all: run, run };
  };
  return { prepare: (sql: string) => stmt(sql), batch: async (l: { run(): Promise<unknown> }[]) => { const r = []; for (const x of l) r.push(await x.run()); return r; }, dump: (table: string) => JSON.stringify(db.prepare(`SELECT * FROM ${table}`).all()) };
}
const b64 = (n: number) => Buffer.from(Array.from({ length: 32 }, (_, i) => (i * 7 + n) & 255)).toString("base64");
type Out = Record<string, unknown> & { ok: boolean; status: number; error?: string };
async function world(fb = fritzbox({ active: true })) {
  vi.stubGlobal("fetch", fb.fetcher); vi.spyOn(console, "log").mockImplementation(() => undefined);
  // a fresh worker each time: it remembers that it created its tables
  vi.resetModules();
  // @ts-expect-error plain JS entry of the worker
  const worker = (await import("../../../cloud-account-worker/src/index.js")).default as { fetch(r: Request, e: unknown): Promise<Response> };
  const env = { DB: d1(), ALLOWED_ORIGINS: "*" };
  const post = async (path: string, body: object): Promise<Out> => { const r = await worker.fetch(new Request(`https://x/api/${path}`, { method: "POST", body: JSON.stringify(body) }), env); return { ...(await r.json() as object), status: r.status } as Out; };
  const account = async (user: string, n: number) => {
    const key = n.toString(16).padStart(2, "0").repeat(32); await post("account/register", { user, key, blob: "AAAA" });
    return { user, key, enc: b64(n), device: async (device: string) => { const token = String((await post("sync/token", { user, key, device })).token); const dev = (user + device).split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64); return (action: string, body: object = {}) => post(`sync/${action}`, { user, token, dev, ...body }); } };
  };
  return { env, post, account, fb };
}
/** Sets the PC up from one device, as the page does it. */
async function setUp(w: Awaited<ReturnType<typeof world>>, user = "nils", n = 1) {
  const acc = await w.account(user, n), phone = await acc.device("iPhone"), open = b64(90 + n);
  const r = await phone("wakesetup", { name: "Victus", box: await sealBlob(open, JSON.stringify(T)), wrap: await sealBlob(acc.enc, open), device: "Mein iPhone" });
  expect(r.ok, JSON.stringify(r)).toBe(true); return { acc, phone, open };
}
afterEach(() => vi.unstubAllGlobals());

describe("PC einschalten: nur freigegebene Geräte und Konten", () => {
  it("das einrichtende Gerät darf wecken; ein zweites Gerät desselben Kontos sieht nichts, bis es freigegeben ist – und danach wieder nichts", async () => {
    const w = await world(), { acc, phone, open } = await setUp(w), ipad = await acc.device("iPad");
    expect(await phone("wakeinfo", { open })).toMatchObject({ ok: true, active: true, name: "Victus" });
    const before = await ipad("wakestatus"); expect(before.state).toBe("blocked"); for (const k of ["wrap", "name", "devices", "log"]) expect(before[k], k).toBeUndefined();
    // even with the right key K in hand the server says no
    for (const a of ["wake", "wakeinfo", "wakeoff", "wakedrop", "wakeapprove", "wakeshare"]) expect((await ipad(a, { open, id: "0".repeat(24), to: "anna" })).status, a).toBe(403);
    expect(w.fb.seen.woke).toEqual([]);
    const ask = await ipad("wakeask", { name: "Wohnzimmer-iPad" }); expect(ask.state).toBe("wait"); expect((await ipad("wake", { open })).status).toBe(403);
    expect((await ipad("wakeapprove", { id: ask.id })).status).toBe(403);                                     // nobody lets himself in
    expect((await phone("wakestatus")).devices).toMatchObject([{ name: "Mein iPhone", state: "ok", me: true }, { name: "Wohnzimmer-iPad", state: "wait", me: false }]);
    expect((await phone("wakeapprove", { id: ask.id })).ok).toBe(true);
    const st = await ipad("wakestatus"); expect(st.state).toBe("ok"); const k = await openBlob(acc.enc, String(st.wrap)); expect(k).toBe(open);
    expect((await ipad("wake", { open: k })).sent).toBe(true); expect(w.fb.seen.woke).toEqual([T.mac]);
    expect((await phone("wakestatus")).log).toMatchObject([{ who: "Gerät Wohnzimmer-iPad" }]);
    await phone("wakedrop", { id: ask.id }); expect((await ipad("wake", { open: k })).status).toBe(403); expect((await ipad("wakestatus")).wrap).toBeUndefined();
  });
  it("fremde Konten sehen und können nichts; ein eingeladenes Konto darf nur wecken und an/aus sehen; Entziehen wirkt sofort", async () => {
    const w = await world(), { phone, open } = await setUp(w), anna = await w.account("anna", 5), a = await anna.device("Pixel"), ben = await (await w.account("ben", 6)).device("PC");
    expect(await a("wakestatus")).toMatchObject({ state: "none", shared: [], invites: [] }); expect((await a("wake", { open })).ok).toBe(false);
    const secret = b64(55); expect((await phone("wakeshare", { to: "gibtsnicht", invite: await sealBlob(secret, open) })).status).toBe(404);
    const { id } = await phone("wakeshare", { to: "Anna", invite: await sealBlob(secret, open) });
    expect((await ben("wakeopen", { id })).status).toBe(404); expect((await a("wake", { open, share: id })).status).toBe(403);          // the link alone is not enough
    const k = await openBlob(secret, String((await a("wakeopen", { id })).invite)); await a("wakeaccept", { id, wrap: await sealBlob(anna.enc, k) });
    expect((await a("wakeopen", { id })).status).toBe(404);                                                   // an invitation works once
    expect((await a("wakestatus")).shared).toMatchObject([{ id, owner: "nils", name: "Victus" }]); expect(Object.keys((await a("wakestatus")).shared as object[])).toHaveLength(1);
    const i = await a("wakeinfo", { open: k, share: id }); expect(i).toMatchObject({ known: true, active: true }); for (const x of ["ip", "name", "iface"]) expect(i[x], x).toBeUndefined();
    expect((await a("wake", { open: k, share: id })).sent).toBe(true); expect((await phone("wakestatus")).log).toMatchObject([{ who: "Konto anna" }]);
    expect((await ben("wake", { open: k, share: id })).status).toBe(403); expect((await ben("wakeunshare", { id })).status).toBe(403); expect((await a("wakeshare", { to: "ben", invite: await sealBlob(secret, k) })).ok).toBe(false);
    await phone("wakeunshare", { id }); expect((await a("wake", { open: k, share: id })).status).toBe(403); expect((await a("wakestatus")).shared).toEqual([]);
  });
  it("die Datenbank enthält weder Kennwort noch Schlüssel im Klartext, und ein falscher Schlüssel öffnet nichts", async () => {
    const w = await world(), { phone, open } = await setUp(w), all = ["wake_pcs", "wake_devices", "wake_shares", "wake_events"].map(w.env.DB.dump).join("");
    for (const x of [T.fbPass, T.host, T.mac, open]) expect(all).not.toContain(x); expect((await phone("wake", { open: b64(3) })).error).toBe("bad-key"); expect(w.fb.seen.calls).toBe(0);
    expect((await phone("wake", { ...T, dev: undefined })).status).toBe(409);                                                        // the old way with bare access data is closed
  });
  it("höchstens ein Signal in 20 s, auch bei zwei gleichzeitigen; ein Fehlschlag zählt nicht", async () => {
    const w = await world(), { phone, open } = await setUp(w); const r = await Promise.all([phone("wake", { open }), phone("wake", { open })]);
    expect(r.map((x) => x.status).sort()).toEqual([200, 429]); expect(w.fb.seen.woke).toHaveLength(1);
    const w2 = await world(fritzbox({ pass: "anders" })), s2 = await setUp(w2); expect((await s2.phone("wake", { open: s2.open })).error).toBe("fritz-auth"); vi.stubGlobal("fetch", w.fb.fetcher); expect((await s2.phone("wake", { open: s2.open })).sent).toBe(true);
  });
  it("Einrichtung durch den PC: das bestellende Gerät und der PC sind frei; die Bestellung gilt einmal; ein fremdes Gerät kann nichts ersetzen", async () => {
    const w = await world(), acc = await w.account("nils", 1), phone = await acc.device("iPhone"), pc = await acc.device("PC VICTUS"), open = b64(8), body = { name: "Victus", box: await sealBlob(open, JSON.stringify(T)), wrap: await sealBlob(acc.enc, open) };
    const { ticket } = await phone("wakeprepare", { name: "iPhone" }); expect((await pc("wakesetup", { ...body, ticket })).ok).toBe(true); expect((await pc("wakesetup", { ...body, ticket })).status).toBe(403);
    expect((await phone("wakestatus")).devices).toMatchObject([{ kind: "device" }, { kind: "pc" }]); expect((await phone("wake", { open })).sent).toBe(true);
    const tv = await acc.device("TV"); expect((await tv("wakesetup", body)).status).toBe(403); expect((await tv("wakeprepare")).status).toBe(403);
    const ask = await tv("wakeask"); expect((await pc("wakeapprove", { id: ask.id })).ok).toBe(true); expect((await tv("wakestatus")).state).toBe("ok");
    // all devices lost: with the login key a new set-up is possible – it throws the old devices out
    const neu = await acc.device("Neu"); expect((await neu("wakesetup", { ...body, key: "ff".repeat(32) })).ok).toBe(false); expect((await neu("wakesetup", { ...body, key: acc.key })).ok).toBe(true); expect((await phone("wakestatus")).state).toBe("blocked");
  });
  it("neues Passwort: Einrichtung und Freigaben bleiben, alle Geräte müssen neu freigegeben werden; gelöschtes Konto hinterlässt nichts", async () => {
    const w = await world(), { acc, phone, open } = await setUp(w), anna = await w.account("anna", 5), a = await anna.device("Pixel"), secret = b64(4), { id } = await phone("wakeshare", { to: "anna", invite: await sealBlob(secret, open) }); await a("wakeaccept", { id, wrap: await sealBlob(anna.enc, open) });
    const newKey = "ee".repeat(32); expect((await w.post("account/rekey", { user: "nils", key: acc.key, newUser: "nils2", newKey, blob: "AAAA" })).ok).toBe(true); expect((await phone("wake", { open })).status).toBe(401);
    const token = String((await w.post("sync/token", { user: "nils2", key: newKey, device: "iPhone" })).token), me = (x: string, b: object = {}) => w.post(`sync/${x}`, { user: "nils2", token, dev: "aa".repeat(32), ...b });
    expect(await me("wakestatus")).toMatchObject({ state: "blocked", rekeyed: true }); expect((await me("wakerewrap", { wrap: await sealBlob(b64(9), open), key: acc.key })).ok).toBe(false);
    expect((await me("wakerewrap", { wrap: await sealBlob(b64(9), open), key: newKey })).ok).toBe(true); expect((await me("wake", { open })).sent).toBe(true); expect((await a("wakestatus")).shared).toMatchObject([{ owner: "nils2" }]);
    const again = String((await w.post("sync/token", { user: "nils2", key: newKey, device: "x" })).token); expect((await w.post("sync/wakerewrap", { user: "nils2", token: again, dev: "bb".repeat(32), wrap: await sealBlob(b64(9), open), key: newKey })).status).toBe(403);   // only once
    await w.post("account/delete", { user: "anna", key: anna.key }); const anna2 = await (await w.account("anna", 5)).device("Pixel"); expect((await anna2("wakestatus")).shared).toEqual([]);
    await w.post("account/delete", { user: "nils2", key: newKey }); for (const x of ["wake_pcs", "wake_devices", "wake_shares", "wake_events"]) expect(w.env.DB.dump(x)).toBe("[]");
  });
  it("ein erneuerter Anmelde-Token ändert nichts, der Token allein (ohne die Gerätekennung) kann nichts, Abmelden nimmt das Recht", async () => {
    const w = await world(), { acc, phone, open } = await setUp(w), again = await acc.device("iPhone"); expect((await again("wakeinfo", { open })).ok).toBe(true);
    expect((await again("wakeinfo", { open, dev: "12".repeat(32) })).status).toBe(403); expect((await (await (await w.account("eve", 7)).device("iPhone"))("wake", { open })).ok).toBe(false);
    await phone("wakeleave"); expect(w.env.DB.dump("wake_devices")).toBe("[]"); expect((await again("wakeinfo", { open })).status).toBe(403);
  });
  it("Anfragen und fremdes Einschalten melden sich auf den erlaubten Geräten – nicht auf dem anfragenden und nicht auf unerlaubten", async () => {
    const w = await world(), { acc, phone, open } = await setUp(w), tv = await acc.device("TV"), ipad = await acc.device("iPad"), sent: string[] = [];
    const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), u = (b: ArrayBuffer | Uint8Array) => Buffer.from(b as Uint8Array).toString("base64url"), p256dh = u(await crypto.subtle.exportKey("raw", pair.publicKey));
    vi.stubGlobal("fetch", (async (url: string, i: RequestInit) => { if (String(url).includes("push.apple")) { sent.push(String(url).split("/").pop()!); return new Response("", { status: 201 }); } return w.fb.fetcher(url, i); }) as typeof fetch);
    for (const [d, n] of [[phone, "phone"], [tv, "tv"], [ipad, "ipad"]] as const) { expect((await d("notifyset", { sub: { endpoint: `https://web.push.apple.com/${n}`, p256dh, auth: u(new Uint8Array(16)) }, rules: [], tz: "Europe/Berlin" })).ok).toBe(true); await d("wakestatus"); }
    const { id } = await ipad("wakeask"); expect(sent).toEqual(["phone"]); await phone("wakeapprove", { id }); await ipad("wakestatus"); sent.length = 0;
    await ipad("wake", { open }); expect(sent).toEqual(["phone"]);
  });
});
