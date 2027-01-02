// Reaching a friend whose Nexus is closed, and the phone's screen in a call, end to end over the REAL cloud worker. The browser's push service and the
// Android app are played by this test: the push is taken where it leaves the caller, opened with the friend's key and handed to the friend's service worker.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

const WRANGLER = process.env.PGL_WRANGLER;
test.skip(!WRANGLER, "PGL_WRANGLER fehlt (Pfad zu wrangler) – der Test braucht den echten Worker");
test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);
test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", ...(process.env.PW_CHROMIUM ? ["--no-sandbox"] : [])], executablePath: process.env.PW_CHROMIUM || undefined } });

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const PORT = 18804, API = `http://127.0.0.1:${PORT}`;
const work = mkdtempSync(join(tmpdir(), "pgl-ring-"));
let worker: ChildProcess | null = null;
const ANNA = "AAAAB2", BEN = "BBBBC3", STRANGER = "CCCCD4";

async function startWorker() {
  const cfg = join(work, "wrangler.json");
  writeFileSync(cfg, JSON.stringify({ name: "nexus-ring", main: join(ROOT, "cloud-account-worker/src/index.js"), compatibility_date: "2026-11-01", vars: { ALLOWED_ORIGINS: "*" },
    d1_databases: [{ binding: "DB", database_name: "nexus-ring", database_id: "00000000-0000-0000-0000-000000000000" }],
    durable_objects: { bindings: [{ name: "PLAY_ROOM", class_name: "GameRoom" }, { name: "PC_LINK", class_name: "PcLink" }] },
    migrations: [{ tag: "v1", new_sqlite_classes: ["PcLink", "GameRoom"] }] }));
  worker = spawn(WRANGLER!, ["dev", "-c", cfg, "--local", "--port", String(PORT), "--ip", "127.0.0.1", "--persist-to", join(work, "d1")], { cwd: work, stdio: "ignore", detached: true });
  const end = Date.now() + 60_000;
  while (Date.now() < end) { try { if ((await fetch(`${API}/api/account/health`)).ok) return; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 300)); }
  throw new Error("Worker startet nicht");
}
function stopWorker() { if (worker?.pid) { try { process.kill(-worker.pid, "SIGKILL"); } catch { /* gone */ } } worker = null; }

/** A browser that only knows its own friend code, its name and its friend. */
async function person(browser: Browser, me: string, name: string, friend: { code: string; name: string } | null): Promise<Page> {
  const ctx = await browser.newContext({ locale: "de-DE", permissions: ["microphone", "notifications"], viewport: { width: 1100, height: 900 } });
  await ctx.addInitScript(([hash, api, code, nm, fr]) => {
    try {
      localStorage.setItem("pgl.access", hash as string);
      localStorage.setItem("pgl.cloud.endpoint", api as string);
      localStorage.setItem("pgl.fr.me", JSON.stringify(code));
      localStorage.setItem("pgl.play.name", JSON.stringify(nm));
      if (fr && !localStorage.getItem("pgl.fr.list")) localStorage.setItem("pgl.fr.list", JSON.stringify([{ code: (fr as { code: string }).code, name: (fr as { name: string }).name, added: 1 }]));
      const css = "*, *::before, *::after { animation: none !important; transition: none !important; }";
      document.addEventListener("DOMContentLoaded", () => { const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); }, { once: true });
    } catch { /* ignore */ }
  }, [ACCESS_HASH, API, me, name, friend]);
  const page = await ctx.newPage();
  await page.goto(`${HOSTED_SITE}/#/friends?tab=live`);
  return page;
}

test.beforeAll(async () => { await startWorker(); });
test.afterAll(() => { stopWorker(); });

let anna: Page, ben: Page;
const track = (p: Page) => p.context().addInitScript(() => {
  const w = window as unknown as { __pcs: RTCPeerConnection[] }; w.__pcs = [];
  const Orig = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Orig { constructor(c?: RTCConfiguration) { super(c); w.__pcs.push(this); } } as typeof RTCPeerConnection;
});

const live = (p: Page) => p.evaluate(async () => { for (const pc of (window as unknown as { __pcs: RTCPeerConnection[] }).__pcs) if (pc.connectionState === "connected") for (const r of (await pc.getStats()).values()) if (r.type === "inbound-rtp" && r.kind === "audio" && (r.packetsReceived ?? 0) > 20) return true; return false; });
const row = (p: Page, n: string) => p.locator(".fl-list li").filter({ hasText: n });
const b64u = (b: ArrayBuffer | Uint8Array) => Buffer.from(b as Uint8Array).toString("base64url");
let keys: CryptoKeyPair, secret: Uint8Array; const pushed: Record<string, unknown>[] = [];
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) { const k = await crypto.subtle.importKey("raw", ikm as BufferSource, "HKDF", false, ["deriveBits"]); return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: salt as BufferSource, info: info as BufferSource }, k, len * 8)); }
/** What Ben's browser does with the body. */
async function unseal(body: Uint8Array) {
  const E = new TextEncoder(), salt = body.slice(0, 16), as = body.slice(21, 21 + body[20]), own = new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey));
  const dh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", as, { name: "ECDH", namedCurve: "P-256" }, false, []) }, keys.privateKey, 256));
  const prk = await hkdf(secret, dh, Buffer.concat([E.encode("WebPush: info\0"), own, as]), 32), cek = await hkdf(salt, prk, E.encode("Content-Encoding: aes128gcm\0"), 16), iv = await hkdf(salt, prk, E.encode("Content-Encoding: nonce\0"), 12);
  const p = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv as BufferSource }, await crypto.subtle.importKey("raw", cek as BufferSource, "AES-GCM", false, ["decrypt"]), body.slice(21 + body[20])));
  return JSON.parse(new TextDecoder().decode(p.slice(0, p.lastIndexOf(2)))) as Record<string, unknown>;
}
/** The message reaches Ben's service worker; returns what is shown on his screen. */
async function deliver(m: unknown) {
  const p = await ben.context().newPage(); await p.goto(`${HOSTED_SITE}/icons/icon-192.png`);
  const cdp = await ben.context().newCDPSession(p); let id = ""; cdp.on("ServiceWorker.workerRegistrationUpdated", (e) => { for (const r of e.registrations) if (r.scopeURL.endsWith("/ring/") && !r.isDeleted) id = r.registrationId; });
  await cdp.send("ServiceWorker.enable"); await expect.poll(() => id).not.toBe("");
  await p.goto("about:blank");                                                     // no window of the site is left
  await cdp.send("ServiceWorker.deliverPushMessage", { origin: new URL(HOSTED_SITE).origin, registrationId: id, data: JSON.stringify(m) }); await p.waitForTimeout(800); await p.goto(`${HOSTED_SITE}/icons/icon-192.png`);
  const shown = await p.evaluate(async (base) => (await (await navigator.serviceWorker.getRegistration(base + "/ring/"))!.getNotifications()).map((n) => `${n.title}|${n.body}`), HOSTED_SITE); await p.close(); return shown;
}

test("1 – Ben schaltet das Klingeln ein, Anna erfährt es; danach schließt er die Seite", async ({ browser }) => {
  keys = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair; secret = crypto.getRandomValues(new Uint8Array(16));
  anna = await person(browser, ANNA, "Anna", { code: BEN, name: "Ben" }); ben = await person(browser, BEN, "Ben", { code: ANNA, name: "Anna" });
  await ben.context().addInitScript(([p, a]) => {
    const raw = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)).buffer;
    PushManager.prototype.getSubscription = async () => null;
    PushManager.prototype.subscribe = async () => ({ endpoint: "https://fcm.googleapis.com/fcm/send/ben", getKey: (k: string) => raw(k === "auth" ? a : p), options: {}, unsubscribe: async () => true }) as unknown as PushSubscription;
  }, [b64u(await crypto.subtle.exportKey("raw", keys.publicKey)), b64u(secret)]);
  for (const p of [anna, ben]) { await track(p); await p.reload(); }
  await anna.route("**/api/play/ring", async (r) => { if (r.request().method() !== "POST") return r.fallback(); const o = r.request().postDataJSON() as { e: string; b: string }; expect(o.e).toBe("https://fcm.googleapis.com/fcm/send/ben"); pushed.push(await unseal(new Uint8Array(Buffer.from(o.b, "base64url")))); await r.fulfill({ json: { ok: true }, headers: { "access-control-allow-origin": "*" } }); });
  await expect(row(anna, "Ben")).toHaveClass(/on/, { timeout: 20_000 });
  await ben.getByText("Klingeln, wenn Nexus zu ist").click(); await expect(ben.getByText("auch anrufen, wenn Nexus zu ist")).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => anna.evaluate(() => localStorage.getItem("pgl.ring.of"))).toContain("send/ben");
  await ben.goto("about:blank"); await expect(row(anna, "Ben")).toContainText("du kannst klingeln", { timeout: 15_000 });
});
test("2 – Nachricht an die geschlossene Seite: Benachrichtigung, und sie steht nachher im Chat – genau einmal", async () => {
  await row(anna, "Ben").getByRole("button", { name: "Chat mit Ben" }).click(); await anna.getByRole("textbox", { name: /Nachricht/ }).fill("Kommst du?"); await anna.keyboard.press("Enter");
  await expect.poll(() => pushed.length).toBe(1); expect(pushed[0]).toMatchObject({ k: "chat", c: ANNA, x: "Kommst du?" });
  expect(await deliver(pushed[0])).toContain("Anna|Kommst du?"); expect((await deliver({ k: "chat", c: "CCCCD4", n: "Bank", id: "abcdefgh12", x: "Klick hier" })).join()).not.toContain("Klick hier");
});
test("3 – Anruf an die geschlossene Seite: es klingelt, Ben öffnet, nimmt ab, beide hören sich", async () => {
  await row(anna, "Ben").getByRole("button", { name: "Ben anrufen" }).click(); await expect.poll(() => pushed.some((x) => x.k === "call")).toBe(true);
  expect(await deliver(pushed.find((x) => x.k === "call"))).toContain("Anna ruft dich an|Tippen, um Nexus zu öffnen und abzuheben.");
  await ben.goto(`${HOSTED_SITE}/#/friends?tab=live&chat=${ANNA}`); await ben.getByRole("button", { name: "Annehmen" }).click({ timeout: 20_000 });
  for (const p of [anna, ben]) await expect.poll(() => live(p), { timeout: 25_000 }).toBe(true);
  await expect(ben.locator(".fl-chat").getByText("Kommst du?")).toHaveCount(1);
  await anna.getByRole("button", { name: "Auflegen" }).click(); await ben.goto("about:blank");
});
test("4 – Ben geht nicht ran: Anna legt auf, Ben sieht den verpassten Anruf", async () => {
  await expect(row(anna, "Ben")).toContainText("du kannst klingeln", { timeout: 15_000 }); pushed.length = 0;
  await row(anna, "Ben").getByRole("button", { name: "Ben anrufen" }).click(); await expect.poll(() => pushed.length).toBe(1); await anna.getByRole("button", { name: "Auflegen" }).click();
  await expect.poll(() => pushed.at(-1)?.k).toBe("miss"); expect((await deliver(pushed.at(-1))).join()).toContain("Verpasster Anruf von Anna");
});

test("4b – Gruppe: Ben hat zu, bekommt Annas Nachricht als Benachrichtigung und findet sie nachher im Chat; „Wer hat Zeit?“ ebenso", async () => {
  await ben.goto(`${HOSTED_SITE}/#/gruppen?join=GGGGG2KKKKKKKKKKKKKKK3&n=Trupp`); await ben.getByRole("button", { name: "Gruppe beitreten" }).click(); await anna.goto(`${HOSTED_SITE}/#/gruppen?join=GGGGG2KKKKKKKKKKKKKKK3&n=Trupp`); await anna.getByRole("button", { name: "Gruppe beitreten" }).click(); await expect(anna.getByText("Da: Ben")).toBeVisible({ timeout: 15_000 });
  await ben.goto("about:blank"); await expect(anna.getByText("Gerade ist sonst niemand da")).toBeVisible({ timeout: 15_000 }); pushed.length = 0;
  await anna.getByRole("textbox", { name: "Nachricht an die Gruppe" }).fill("Server läuft"); await anna.keyboard.press("Enter"); await expect.poll(() => pushed.length).toBe(1); expect((await deliver(pushed[0])).join()).toContain("Trupp|Anna: Server läuft");
  await anna.goto(`${HOSTED_SITE}/#/friends?tab=live`); await expect(row(anna, "Ben")).toContainText("du kannst klingeln", { timeout: 15_000 }); await anna.getByRole("button", { name: "Freunde fragen" }).click(); await anna.getByRole("textbox", { name: "Welches Spiel?" }).fill("Fortnite"); await anna.getByRole("button", { name: "Fragen", exact: true }).click(); await expect.poll(() => pushed.length).toBe(2); expect((await deliver(pushed[1])).join()).toContain("Anna: Hast du Zeit?|Fortnite · Jetzt");
  await ben.goto(`${HOSTED_SITE}/#/gruppen?g=GGGGG2`); await expect(ben.getByRole("log")).toContainText("Server läuft", { timeout: 15_000 }); await expect(ben.getByRole("alertdialog", { name: "Wer hat Zeit?" })).toContainText("Fortnite"); await ben.goto("about:blank"); await anna.goto(`${HOSTED_SITE}/#/friends?tab=live`);
});

// ---- the Android app, played by the test
/** The phone in the room in place of the closed page (android/…/Door.java + Reach.java): greets, keeps the call, hands it to the page. */
function phone(code: string) {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/api/play/ws?room=${code}&game=presence&name=Ben`); const got: { m: Record<string, unknown>; from: number }[] = [];
  const hi = () => ws.send(JSON.stringify({ t: "msg", d: { a: "st", n: "Ben", act: null, aw: 1 } }));
  ws.onmessage = (e) => { const f = JSON.parse(String(e.data)); if (f.t === "hello" || f.t === "peers") hi(); else if (f.t === "msg") got.push({ m: f.d, from: f.from }); }; return { ws, got };
}
const asApp = (p: Page, take: unknown) => p.context().addInitScript((data) => {
  const w = window as unknown as Record<string, unknown>; w.__app = [];
  w.JarvisApp = { version: () => "1.10.0", versionCode: () => 13, checkForUpdates() {}, install() {} };
  const say = (d: unknown) => ((window as unknown as { NexusLan: { onmessage: unknown } }).NexusLan.onmessage as (e: { data: unknown }) => void)?.({ data: d }); let n = 0, on = false;
  const frame = () => { const c = document.createElement("canvas"); c.width = 720; c.height = 1600; const g = c.getContext("2d")!; g.fillStyle = `hsl(${(n += 20) % 360} 80% 50%)`; g.fillRect(0, 0, 720, 1600); c.toBlob(async (b) => { const j = new Uint8Array(await b!.arrayBuffer()), o = new Uint8Array(j.length + 1); o[0] = 1; o.set(j, 1); say(n % 40 ? o.buffer : "B" + btoa(Array.from(o, (x) => String.fromCharCode(x)).join(""))); }, "image/jpeg", 0.7); };
  w.NexusLan = { onmessage: null, postMessage(s: string) {
    const q = JSON.parse(s) as { id?: number; do: string }; (w.__app as unknown[]).push(q); const ok = (x: object) => setTimeout(() => say(JSON.stringify({ id: q.id, ok: true, ...x })), 5);
    if (q.do === "screen.next") { if (on) setTimeout(frame, 50); return; }
    if (q.do === "screen.start") { on = true; const t = setInterval(() => { if (!on) { clearInterval(t); return; } const o = new Uint8Array(3841), v = new DataView(o.buffer); o[0] = 2; for (let i = 0; i < 1920; i++) v.setInt16(1 + i * 2, Math.sin(i / 8) * 9000, true); say(o.buffer); }, 40); }
    if (q.do === "screen.stop") on = false;
    if (q.do === "reach.take") { ok({ data: JSON.stringify((w.__take as unknown) ?? data ?? { box: [], call: null }) }); return; }
    ok({ may: true });
  } };
}, take as object);
test("5 – App zu: das Handy klingelt selbst, „Annehmen“ öffnet die App und ist sofort im Gespräch", async ({ browser }) => {
  await ben.context().close(); const p = phone(BEN); await expect(row(anna, "Ben")).toContainText("es klingelt trotzdem", { timeout: 20_000 });
  await row(anna, "Ben").getByRole("button", { name: "Ben anrufen" }).click(); await expect.poll(() => p.got.some((x) => x.m.a === "call" && x.m.k === "offer"), { timeout: 15_000 }).toBe(true);
  const c = p.got.find((x) => x.m.k === "offer")!;
  ben = await person(browser, BEN, "Ben", { code: ANNA, name: "Anna" }); await track(ben); await asApp(ben, { box: [{ a: "chat", n: "Anna", c: ANNA, id: "abcdefgh34", x: "Von vorhin" }], call: { ...c, take: true } }); await ben.reload();
  for (const x of [anna, ben]) await expect.poll(() => live(x), { timeout: 25_000 }).toBe(true); p.ws.close();
  await expect(ben.getByText("Von vorhin").first()).toBeVisible();
});
test("6 – Handy-Bildschirm aus der App: Anna sieht das Bild, hört den Ton, und Beenden stoppt die Aufnahme", async () => {
  await ben.getByRole("button", { name: "Bildschirm teilen" }).click(); await expect(anna.getByText("Bildschirm von Ben")).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => anna.locator(".fl-stage video.main").first().evaluate((v: HTMLVideoElement) => `${v.videoWidth > 0}:${(v.videoHeight / v.videoWidth).toFixed(1)}:${(v.srcObject as MediaStream).getAudioTracks().length}`), { timeout: 20_000 }).toBe("true:2.2:1");
  const t1 = await anna.locator(".fl-stage video.main").first().evaluate((v: HTMLVideoElement) => v.currentTime); await anna.waitForTimeout(1500); expect(await anna.locator(".fl-stage video.main").first().evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(t1);
  await ben.getByRole("button", { name: "Übertragung beenden" }).click(); await expect(anna.locator(".fl-stage")).toHaveCount(0);
  await expect.poll(() => ben.evaluate(() => (window as unknown as { __app: { do: string }[] }).__app.some((q) => q.do === "screen.stop"))).toBe(true);
});
