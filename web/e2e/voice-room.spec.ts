// Voice channel, end to end: three browsers in one channel over the REAL cloud worker – everybody hears everybody, a late one gets the running
// screen, a wrong secret gets nothing, and the talk goes on when the cloud is gone. Needs PGL_WRANGLER like friends-call.spec.ts.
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
const PORT = 18803, API = `http://127.0.0.1:${PORT}`;
const work = mkdtempSync(join(tmpdir(), "pgl-voice-"));
let worker: ChildProcess | null = null;
const ANNA = "AAAAB2", BEN = "BBBBC3", STRANGER = "CCCCD4";

async function startWorker() {
  const cfg = join(work, "wrangler.json");
  writeFileSync(cfg, JSON.stringify({ name: "nexus-voice", main: join(ROOT, "cloud-account-worker/src/index.js"), compatibility_date: "2026-11-01", vars: { ALLOWED_ORIGINS: "*" },
    d1_databases: [{ binding: "DB", database_name: "nexus-voice", database_id: "00000000-0000-0000-0000-000000000000" }],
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


const pcs = (p: Page) => p.context().addInitScript(() => {
  const w = window as unknown as { __pcs: RTCPeerConnection[] }; w.__pcs = [];
  const Orig = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Orig { constructor(c?: RTCConfiguration) { super(c); w.__pcs.push(this); } } as typeof RTCPeerConnection;
});
/** Lines on which sound really arrives. */
const hearing = (p: Page) => p.evaluate(async () => { let n = 0; for (const pc of (window as unknown as { __pcs: RTCPeerConnection[] }).__pcs) { if (pc.connectionState !== "connected") continue; for (const r of (await pc.getStats()).values()) if (r.type === "inbound-rtp" && r.kind === "audio" && (r.totalAudioEnergy ?? 0) > 0.0001) { n++; break; } } return n; });
const CHAN = "VVVVV2KKKKKKKKK3";
const enter = async (p: Page, code = CHAN) => { await p.goto(`${HOSTED_SITE}/#/friends?tab=live&voice=${code}&n=Anna`); await p.locator(".vc-row.ask").getByRole("button", { name: "Beitreten" }).click(); };
const card = (p: Page) => p.getByRole("group", { name: "Sprachkanal" });
let a: Page, b: Page, c: Page;

test("1 – drei Leute im Kanal: jeder hört jeden", async ({ browser }) => {
  a = await person(browser, ANNA, "Anna", null); b = await person(browser, BEN, "Ben", null); c = await person(browser, STRANGER, "Cem", null);
  for (const p of [a, b, c]) { await pcs(p); await p.reload(); }
  await enter(a); await expect(card(a)).toContainText("Noch niemand da", { timeout: 20_000 });
  await enter(b); await enter(c);
  for (const p of [a, b, c]) await expect.poll(() => hearing(p), { timeout: 30_000 }).toBe(2);
  await expect(card(a)).toContainText("3 im Kanal"); await expect(card(a).locator(".vc-people")).toContainText("Ben"); await expect(card(a).locator(".vc-people")).toContainText("Cem");
});
test("2 – Stumm sieht jeder; Bildschirm kommt bei allen an, auch bei dem, der später kommt", async () => {
  await b.getByRole("button", { name: "Stummschalten" }).click(); for (const p of [a, c]) await expect(card(p).getByLabel("stumm", { exact: true })).toHaveCount(1); await b.getByRole("button", { name: "Stummschalten" }).click();
  await card(c).getByRole("button", { name: "Kanal verlassen" }).click(); await expect(card(a)).toContainText("2 im Kanal");
  await a.evaluate(() => { navigator.mediaDevices.getDisplayMedia = async () => { const k = document.createElement("canvas"); k.width = 960; k.height = 540; const g = k.getContext("2d")!; let n = 0; window.setInterval(() => { g.fillStyle = `hsl(${(n += 9) % 360} 80% 50%)`; g.fillRect(0, 0, 960, 540); }, 60); return k.captureStream(15); }; });
  await a.getByRole("button", { name: "Bildschirm teilen" }).click();
  await expect(b.getByText("Bildschirm von Anna")).toBeVisible({ timeout: 15_000 });
  await c.goto("about:blank"); await enter(c);
  for (const p of [b, c]) await expect.poll(() => p.locator(".fl-stage video.main").first().evaluate((v: HTMLVideoElement) => v.videoWidth).catch(() => 0), { timeout: 25_000 }).toBe(960);
  await a.getByRole("button", { name: "Übertragung beenden" }).click(); for (const p of [b, c]) await expect(p.locator(".fl-stage")).toHaveCount(0);
});
test("3 – Soundboard und Reaktion erreichen alle", async () => {
  await a.getByRole("button", { name: "Reaktion schicken" }).click(); await a.getByRole("button", { name: "🎉" }).click(); for (const p of [b, c]) await expect(p.locator(".fl-react")).toContainText("🎉");
  await a.getByRole("button", { name: "Soundboard im Anruf" }).click(); await a.locator(".fl-sounds").getByRole("button", { name: "Hupe" }).click(); await a.waitForTimeout(500); for (const p of [b, c]) expect(await hearing(p)).toBe(2);
});
test("4 – falsches Geheimnis: kommt nicht ins Gespräch", async ({ browser }) => {
  const d = await person(browser, "DDDDE5", "Dieb", null); await pcs(d); await d.reload(); await enter(d, "VVVVV2KKKKKKKKK4"); await d.waitForTimeout(6000); expect(await hearing(d)).toBe(0); await d.context().close(); await expect(card(a)).toContainText("3 im Kanal", { timeout: 15_000 });
});
test("5 – die Cloud fällt aus: das Gespräch läuft weiter", async () => {
  stopWorker(); await a.waitForTimeout(2500); const e = (p: Page) => p.evaluate(async () => { let n = 0; for (const pc of (window as unknown as { __pcs: RTCPeerConnection[] }).__pcs) if (pc.connectionState === "connected") for (const r of (await pc.getStats()).values()) if (r.type === "inbound-rtp" && r.kind === "audio") n += r.totalAudioEnergy ?? 0; return n; });
  const before = await e(b); await b.waitForTimeout(3000); expect((await e(b)) - before).toBeGreaterThan(0.0001); await expect(card(a)).toContainText("3 im Kanal");
});
