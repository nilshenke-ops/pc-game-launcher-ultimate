// Voice call between friends, end to end: the REAL cloud worker only forwards the connection messages, the two browsers
// ("Anna" and "Ben", fake microphones) connect with WebRTC and really exchange audio packets.
//
//  1 Anna rings, Ben sees the call card and accepts · 2 both are "live" and audio arrives on both sides · 3 mute stops Anna's
//  audio (measured), Ben hangs up · 4 a declined call · 5 a stranger cannot ring.
//
// Needs a wrangler binary: PGL_WRANGLER=/path/to/node_modules/.bin/wrangler (skipped without it).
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
const PORT = 18799, API = `http://127.0.0.1:${PORT}`;
const work = mkdtempSync(join(tmpdir(), "pgl-fcall-"));
let worker: ChildProcess | null = null;
const ANNA = "AAAAB2", BEN = "BBBBC3", STRANGER = "CCCCD4";

async function startWorker() {
  const cfg = join(work, "wrangler.json");
  writeFileSync(cfg, JSON.stringify({ name: "nexus-fcall", main: join(ROOT, "cloud-account-worker/src/index.js"), compatibility_date: "2026-11-01", vars: { ALLOWED_ORIGINS: "*" },
    d1_databases: [{ binding: "DB", database_name: "nexus-fcall", database_id: "00000000-0000-0000-0000-000000000000" }],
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
  const ctx = await browser.newContext({ locale: "de-DE", permissions: ["microphone"], viewport: { width: 1100, height: 900 } });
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
/** Audio packets received so far, summed over the page's peer connections (the page's own RTCPeerConnection objects are wrapped on load). */
const received = (p: Page) => p.evaluate(async () => {
  let n = 0;
  for (const pc of (window as unknown as { __pcs: RTCPeerConnection[] }).__pcs ?? []) for (const r of (await pc.getStats()).values()) if (r.type === "inbound-rtp" && r.kind === "audio") n += r.packetsReceived ?? 0;
  return n;
});
const track = (p: Page) => p.context().addInitScript(() => {
  const w = window as unknown as { __pcs: RTCPeerConnection[] }; w.__pcs = [];
  const Orig = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Orig { constructor(c?: RTCConfiguration) { super(c); w.__pcs.push(this); } } as typeof RTCPeerConnection;
});

test("1 – Anna ruft an, Ben sieht die Anrufkarte und nimmt an", async ({ browser }) => {
  anna = await person(browser, ANNA, "Anna", { code: BEN, name: "Ben" });
  await track(anna);
  ben = await person(browser, BEN, "Ben", { code: ANNA, name: "Anna" });
  await track(ben);
  await anna.reload(); await ben.reload();
  await expect(anna.getByText("1 von 1 online")).toBeVisible({ timeout: 30_000 });
  await expect(ben.getByText("1 von 1 online")).toBeVisible({ timeout: 30_000 });
  await anna.getByRole("button", { name: "Ben anrufen" }).click();
  const card = ben.locator(".fl-call.ringing");
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card).toContainText("Anna");
  await expect(anna.locator(".fl-call.calling")).toBeVisible();
  await card.getByRole("button", { name: "Annehmen" }).click();
});

test("2 – beide sind im Gespräch und es kommt Ton an", async () => {
  await expect(anna.locator(".fl-call.live")).toBeVisible({ timeout: 30_000 });
  await expect(ben.locator(".fl-call.live")).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => received(anna), { timeout: 15_000 }).toBeGreaterThan(5);
  await expect.poll(() => received(ben), { timeout: 15_000 }).toBeGreaterThan(5);
});

/** Sound energy that arrived at the page so far – silence adds (almost) nothing. */
const energy = (p: Page) => p.evaluate(async () => {
  let n = 0;
  for (const pc of (window as unknown as { __pcs: RTCPeerConnection[] }).__pcs ?? []) for (const r of (await pc.getStats()).values()) if (r.type === "inbound-rtp" && r.kind === "audio") n += r.totalAudioEnergy ?? 0;
  return n;
});
const gain = async (p: Page, ms = 3000) => { const a = await energy(p); await p.waitForTimeout(ms); return (await energy(p)) - a; };

test("3 – Stummschalten: beim anderen kommt nachweislich kein Ton mehr an, und er sieht es", async () => {
  const loud = await gain(ben);
  expect(loud).toBeGreaterThan(0.0001);                            // the fake microphone beeps
  await anna.getByRole("button", { name: "Stummschalten" }).click();
  await expect(ben.locator(".fl-peer-muted")).toContainText("Anna ist stumm");
  await anna.waitForTimeout(700);                                  // what was already on its way
  expect(await gain(ben)).toBeLessThan(loud / 1000);
  await anna.getByRole("button", { name: "Stummschalten" }).click();
  await expect(ben.locator(".fl-peer-muted")).toHaveCount(0);
  expect(await gain(ben)).toBeGreaterThan(loud / 10);
});

test("3b – Netzwechsel: die Verbindung wird mit neuen Adressen repariert", async () => {
  const ufrag = () => anna.evaluate(() => /a=ice-ufrag:(\S+)/.exec((window as unknown as { __pcs: RTCPeerConnection[] }).__pcs.at(-1)!.currentLocalDescription!.sdp)![1]);
  const before = await ufrag();
  await anna.evaluate(() => { const pc = (window as unknown as { __pcs: RTCPeerConnection[] }).__pcs.at(-1)!; Object.defineProperty(pc, "connectionState", { configurable: true, get: () => "disconnected" }); pc.dispatchEvent(new Event("connectionstatechange")); });
  await expect(anna.locator(".fl-call")).toContainText("Verbindung wird repariert");
  await expect.poll(ufrag, { timeout: 15_000 }).not.toBe(before);
  await anna.evaluate(() => { const pc = (window as unknown as { __pcs: RTCPeerConnection[] }).__pcs.at(-1)!; delete (pc as unknown as { connectionState?: string }).connectionState; pc.dispatchEvent(new Event("connectionstatechange")); });
  await expect(anna.locator(".fl-call")).not.toContainText("repariert", { timeout: 10_000 });
  expect(await gain(ben)).toBeGreaterThan(0.0001);
});

/** Pictures that really arrived and were drawn in the call's big picture. */
const frames = (p: Page, sel: string) => p.locator(sel).first().evaluate((v: HTMLVideoElement) => (v.videoWidth > 0 ? v.getVideoPlaybackQuality().totalVideoFrames : 0)).catch(() => 0);

test("3d – Bildschirm übertragen: das Bild kommt an, auch nach einem Netzwechsel, und verschwindet beim Beenden", async () => {
  // The picker of the system cannot be used in a test: a moving drawing stands in for the screen.
  await anna.evaluate(() => {
    navigator.mediaDevices.getDisplayMedia = async () => {
      const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const g = c.getContext("2d")!; let n = 0;
      window.setInterval(() => { g.fillStyle = `hsl(${(n += 7) % 360} 80% 50%)`; g.fillRect(0, 0, 1280, 720); }, 60);
      return c.captureStream(15);
    };
  });
  await anna.getByRole("button", { name: "Bildschirm teilen" }).click();
  await expect(anna.getByRole("button", { name: "Übertragung beenden" })).toBeVisible();
  await expect(ben.getByText("Bildschirm von Anna")).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => frames(ben, ".fl-stage video.main"), { timeout: 15_000 }).toBeGreaterThan(10);
  await expect(ben.locator(".fl-stage video.main")).toHaveJSProperty("videoWidth", 1280);
  expect(await gain(ben)).toBeGreaterThan(0.0001);                 // and both can still hear each other
  // The repair through the cloud still fits (its messages are small).
  const size = await anna.evaluate(async () => { const pc = (window as unknown as { __pcs: RTCPeerConnection[] }).__pcs.at(-1)!; return (await pc.createOffer({ iceRestart: true })).sdp!.length; });
  expect(size).toBeLessThan(6000);
  await anna.getByRole("button", { name: "Übertragung beenden" }).click();
  await expect(ben.locator(".fl-stage")).toHaveCount(0);
});

test("3e – Kamera: beide gleichzeitig an, jeder sieht den anderen", async () => {
  await Promise.all([anna.getByRole("button", { name: "Kamera an" }).click(), ben.getByRole("button", { name: "Kamera an" }).click()]);
  for (const p of [anna, ben]) await expect.poll(() => frames(p, ".fl-stage video.main"), { timeout: 20_000 }).toBeGreaterThan(5);
  for (const p of [anna, ben]) await p.getByRole("button", { name: "Kamera aus" }).click();
  for (const p of [anna, ben]) await expect(p.locator(".fl-stage")).toHaveCount(0);
});

test("3f – Soundboard und Reaktion: der Freund hört den Sound, auch wenn mein Mikrofon stumm ist", async () => {
  await anna.getByRole("button", { name: "Stummschalten" }).click();
  await anna.waitForTimeout(700);
  const still = await gain(ben, 1500);
  await anna.getByRole("button", { name: "Soundboard im Anruf" }).click();
  await anna.locator(".fl-sounds").getByRole("button", { name: "Tusch" }).click();
  expect(await gain(ben, 2000)).toBeGreaterThan(Math.max(still * 20, 0.0001));
  await expect(ben.locator(".fl-react")).toHaveCount(0);
  await anna.getByRole("button", { name: "Reaktion schicken" }).click();
  await anna.getByRole("button", { name: "👏" }).click();
  await expect(ben.locator(".fl-react")).toContainText("👏");
  await anna.getByRole("button", { name: "Stummschalten" }).click();
  await anna.waitForTimeout(500);
  expect(await gain(ben)).toBeGreaterThan(0.0001);                 // the microphone is back after the sound
});

test("3c – Auflegen beendet bei beiden", async () => {
  await ben.locator(".fl-call").getByRole("button", { name: "Auflegen" }).click();
  await expect(ben.locator(".fl-call")).toHaveCount(0);
  await expect(anna.locator(".fl-call")).toHaveCount(0, { timeout: 15_000 });
});

test("4 – abgelehnter Anruf", async () => {
  await anna.getByRole("button", { name: "Ben anrufen" }).click();
  const card = ben.locator(".fl-call.ringing");
  await expect(card).toBeVisible({ timeout: 20_000 });
  await card.getByRole("button", { name: "Ablehnen" }).click();
  await expect(anna.locator(".fl-call")).toHaveCount(0, { timeout: 15_000 });
  await expect(ben.locator(".fl-call")).toHaveCount(0);
});

test("5 – wer nicht in der Freundesliste steht, kann nicht klingeln", async ({ browser }) => {
  const stranger = await person(browser, STRANGER, "Fremder", { code: BEN, name: "Ben" });
  await expect(stranger.getByText("1 von 1 online")).toBeVisible({ timeout: 30_000 });
  await stranger.getByRole("button", { name: "Ben anrufen" }).click();
  await ben.waitForTimeout(3000);
  await expect(ben.locator(".fl-call")).toHaveCount(0);
  await stranger.getByRole("button", { name: "Auflegen" }).click();
});

test("5b – Auflegen, während der Browser noch nach dem Mikrofon fragt: das Mikrofon bleibt nicht an", async () => {
  await anna.evaluate(() => {
    const w = window as unknown as { __mics: MediaStreamTrack[]; __gum: typeof navigator.mediaDevices.getUserMedia }; w.__mics = [];
    const md = navigator.mediaDevices, orig = md.getUserMedia.bind(md); w.__gum = orig;
    md.getUserMedia = async (c) => { await new Promise((r) => setTimeout(r, 1500)); const m = await orig(c); w.__mics.push(...m.getTracks()); return m; };
  });
  await anna.getByRole("button", { name: "Ben anrufen" }).click();
  await anna.locator(".fl-call").getByRole("button", { name: "Auflegen" }).click();
  await expect.poll(() => anna.evaluate(() => (window as unknown as { __mics: MediaStreamTrack[] }).__mics.map((m) => m.readyState)), { timeout: 8_000 }).toEqual(["ended"]);
  await expect(ben.locator(".fl-call")).toHaveCount(0);
  await anna.evaluate(() => { navigator.mediaDevices.getUserMedia = (window as unknown as { __gum: typeof navigator.mediaDevices.getUserMedia }).__gum; });
});

test("6 – beide rufen sich gleichzeitig an: ein Gespräch, kein „besetzt“", async () => {
  await Promise.all([anna.getByRole("button", { name: "Ben anrufen" }).click(), ben.getByRole("button", { name: "Anna anrufen" }).click()]);
  for (const p of [anna, ben]) await expect(p.locator(".fl-call.live")).toBeVisible({ timeout: 30_000 });
});

test("7 – die Cloud fällt mitten im Gespräch aus: es läuft weiter, Stumm und Auflegen kommen trotzdem an", async () => {
  stopWorker();
  await anna.waitForTimeout(1500);
  expect(await gain(ben)).toBeGreaterThan(0.0001);
  await anna.getByRole("button", { name: "Stummschalten" }).click();
  await expect(ben.locator(".fl-peer-muted")).toBeVisible();
  await anna.locator(".fl-call").getByRole("button", { name: "Auflegen" }).click();
  await expect(ben.locator(".fl-call")).toHaveCount(0, { timeout: 5_000 });
});
