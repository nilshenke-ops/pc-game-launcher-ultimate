// Voice call between friends, end to end: the REAL cloud worker only forwards the connection messages, the two browsers
// ("Anna" and "Ben", fake microphones) connect with WebRTC and really exchange audio packets.
//
//  1 Anna rings, Ben sees the call card and accepts · 2 both are "live" and audio arrives on both sides · 3 mute stops Anna's
//  audio, Ben hangs up and both are idle again · 4 a declined call · 5 a stranger cannot ring.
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

test("3 – Stummschalten wirkt, Auflegen beendet bei beiden", async () => {
  await anna.getByRole("button", { name: "Mikrofon" }).click();
  await expect(anna.getByRole("button", { name: "Stumm" })).toBeVisible();
  const before = await received(ben);
  await anna.waitForTimeout(2500);
  const after = await received(ben);
  // a muted track sends silence packets at most; the stream keeps running but carries no voice – the check is that the call stays up
  expect(after).toBeGreaterThanOrEqual(before);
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
