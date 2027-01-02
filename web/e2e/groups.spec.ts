// Groups, clips, "Wer hat Zeit?", watching together and JARVIS in the channel, end to end: browsers over the REAL cloud worker, the test companion with its
// OBS stand-in as the PC, and a page that answers like YouTube's player.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { COMPANION, HOSTED_SITE, OBS_PASSWORD, OBS_PORT, OBS_URL, state } from "./env";
import { adminRpc } from "./rpc";
import { ACCESS_HASH } from "../src/lib/access";

const WRANGLER = process.env.PGL_WRANGLER;
test.skip(!WRANGLER, "PGL_WRANGLER fehlt (Pfad zu wrangler) – der Test braucht den echten Worker");
test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);
test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", ...(process.env.PW_CHROMIUM ? ["--no-sandbox"] : [])], executablePath: process.env.PW_CHROMIUM || undefined } });

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const PORT = 18806, API = `http://127.0.0.1:${PORT}`;
const work = mkdtempSync(join(tmpdir(), "pgl-group-"));
let worker: ChildProcess | null = null;
const ANNA = "AAAAB2", BEN = "BBBBC3", STRANGER = "CCCCD4";

async function startWorker() {
  const cfg = join(work, "wrangler.json");
  writeFileSync(cfg, JSON.stringify({ name: "nexus-group", main: join(ROOT, "cloud-account-worker/src/index.js"), compatibility_date: "2026-11-01", vars: { ALLOWED_ORIGINS: "*" },
    d1_databases: [{ binding: "DB", database_name: "nexus-group", database_id: "00000000-0000-0000-0000-000000000000" }],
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

let anna: Page, ben: Page, cem: Page, link = "";
const log = (p: Page) => p.getByRole("log"), write = async (p: Page, x: string) => { await p.getByRole("textbox", { name: "Nachricht an die Gruppe" }).fill(x); await p.keyboard.press("Enter"); };
const enter = async (p: Page) => { await p.goto(link.replace(/^.*#/, `${HOSTED_SITE}/#`)); await p.getByRole("button", { name: "Gruppe beitreten" }).click(); await expect(p.getByRole("heading", { name: "Die Jungs" })).toBeVisible(); };

test("1 – Anna macht eine Gruppe, Ben kommt per Link, beide schreiben; der Worker sieht nichts Lesbares", async ({ browser }) => {
  anna = await person(browser, ANNA, "Anna", { code: BEN, name: "Ben" }); ben = await person(browser, BEN, "Ben", { code: ANNA, name: "Anna" });
  const wire: string[] = []; anna.on("websocket", (w) => { if (w.url().includes("game=group")) { w.on("framesent", (f) => wire.push(String(f.payload))); w.on("framereceived", (f) => wire.push(String(f.payload))); } });
  await anna.goto(`${HOSTED_SITE}/#/gruppen`); await anna.getByRole("textbox", { name: "Name der Gruppe" }).fill("Die Jungs"); await anna.getByRole("button", { name: "Erstellen" }).click();
  await write(anna, "Erste Nachricht"); await anna.getByRole("button", { name: "Einladen" }).click(); await anna.evaluate(() => { (window as unknown as { __c: string }).__c = ""; navigator.clipboard.writeText = async (x) => { (window as unknown as { __c: string }).__c = x; }; }); await anna.getByRole("button", { name: "Link teilen" }).click(); link = await anna.evaluate(() => (window as unknown as { __c: string }).__c); expect(link).toContain("/gruppen?join=");
  await enter(ben); await expect(log(ben)).toContainText("Erste Nachricht", { timeout: 15_000 }); await write(ben, "Hallo Anna"); await expect(log(anna)).toContainText("Hallo Anna"); await expect(anna.getByText("Da: Ben")).toBeVisible();
  expect(wire.length).toBeGreaterThan(3); expect(wire.join()).not.toMatch(/Hallo Anna|Erste Nachricht|Die Jungs|BBBBC3/);
});
test("2 – Bild und „Wer hat Zeit?“ in der Gruppe", async () => {
  const png = await anna.screenshot(); await anna.locator('.gr-tools input[type="file"]').setInputFiles({ name: "x.png", mimeType: "image/png", buffer: png });
  await expect.poll(() => log(ben).getByAltText("Bild aus der Gruppe").evaluate((i: HTMLImageElement) => i.naturalWidth).catch(() => 0), { timeout: 20_000 }).toBeGreaterThan(300);
  await anna.getByRole("button", { name: "Wer hat Zeit?" }).click(); await anna.getByRole("textbox", { name: "Welches Spiel?" }).fill("Minecraft"); await anna.getByRole("button", { name: "Heute Abend" }).click(); await anna.getByRole("button", { name: "Fragen", exact: true }).click();
  await expect(log(ben)).toContainText("Minecraft · Heute Abend"); await log(ben).getByRole("button", { name: "Nein" }).click(); await log(ben).getByRole("button", { name: "Ja" }).click(); await expect(log(anna).locator(".gr-poll")).toContainText("Dabei: Ben"); await expect(log(anna).locator(".gr-poll")).not.toContainText("Nein: Ben");
});
test("3 – Anna ist weg, Cem kommt neu: Ben reicht Verlauf und Bild nach; neu geladen ist alles noch da", async ({ browser }) => {
  await anna.goto("about:blank"); cem = await person(browser, STRANGER, "Cem", null); await enter(cem);
  await expect(log(cem)).toContainText("Hallo Anna", { timeout: 15_000 }); await expect(log(cem).locator(".gr-poll")).toContainText("Dabei: Ben"); await expect(log(cem).getByAltText("Bild aus der Gruppe")).toBeVisible({ timeout: 20_000 });
  await write(cem, "Bin neu"); await cem.reload(); await expect(log(cem)).toContainText("Bin neu"); await expect(log(cem)).toContainText("Erste Nachricht");
  await anna.goto(`${HOSTED_SITE}/#/gruppen`); await expect(anna.locator(".gr-list")).toContainText("Cem: Bin neu", { timeout: 15_000 }); await expect(anna.locator(".gr-list .fl-badge")).toBeVisible(); await anna.getByRole("button", { name: /Die Jungs/ }).click(); await expect(log(anna)).toContainText("Bin neu");
});
test("4 – Clip: am PC gespeichert, geholt, in die Gruppe geschickt und bei Ben direkt geladen, Byte für Byte", async ({ browser }) => {
  test.skip(!(await fetch(`${COMPANION}/healthz`).then((r) => r.ok, () => false)), "Ein Test davor hat den Test-PC ausgeschaltet");
  const dir = join(state().workDir, "obs-clips"), src = join(ROOT, "web/src/pages/absaufen-clip.mp4"); mkdirSync(dir, { recursive: true }); await adminRpc("captures.addFolder", { path: dir, label: "OBS" });
  await adminRpc("obs.configure", { url: OBS_URL, password: OBS_PASSWORD }); const obs = async () => (await (await fetch(`http://127.0.0.1:${OBS_PORT}/state`)).json()) as { savedReplays: number; replayBuffer: boolean }; if (!(await obs()).replayBuffer) await adminRpc("capture.replayToggle");
  const pc = await person(browser, "DDDDE5", "Dora", null); await pc.goto(`${COMPANION}/#admin=${state().adminToken}`); await expect(pc.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 20_000 });
  await pc.goto(link.replace(/^.*#/, `${COMPANION}/#`)); await pc.getByRole("button", { name: "Gruppe beitreten" }).click(); await expect(log(pc)).toContainText("Bin neu", { timeout: 15_000 });
  const n = (await obs()).savedReplays; await pc.getByRole("button", { name: "Clip", exact: true }).click(); await pc.getByRole("button", { name: "Die letzten Sekunden speichern" }).click(); await expect.poll(async () => (await obs()).savedReplays).toBe(n + 1); copyFileSync(src, join(dir, "Replay 1.mp4"));
  await pc.getByRole("button", { name: "In die Gruppe" }).click({ timeout: 40_000 }); await expect(log(pc).locator("video")).toBeVisible({ timeout: 20_000 });
  await log(ben).getByRole("button", { name: /Clip laden/ }).click(); await expect(log(ben).locator("video")).toBeVisible({ timeout: 30_000 });
  expect(await log(ben).locator("video").evaluate(async (v: HTMLVideoElement) => (await (await fetch(v.src)).blob()).size)).toBe(statSync(src).size); await pc.context().close();
});
test("5 – Sprachkanal der Gruppe: zusammen schauen, und alle hören JARVIS", async () => {
  // A page in place of YouTube's player: it speaks the same messages and keeps time.
  const player = `<script>let t=Number(new URLSearchParams(location.search).get("start")),p=true,at=Date.now(),on=false;const now=()=>p?t+(Date.now()-at)/1000:t,say=(o)=>on&&parent.postMessage(JSON.stringify(o),"*"),st=()=>say({event:"infoDelivery",info:{currentTime:now(),playerState:p?1:2}});onmessage=(e)=>{const m=JSON.parse(e.data);if(m.event==="listening"&&!on){on=true;say({event:"onReady"})}if(m.event==="command"){const was=now();if(m.func==="seekTo"){t=m.args[0]}else t=was;if(m.func==="playVideo")p=true;if(m.func==="pauseVideo")p=false;at=Date.now();st()}};setInterval(st,250);window.press=()=>{t=now();p=!p;at=Date.now();st()};window.where=()=>({t:now(),p})</script>`;
  for (const p of [anna, ben]) { await p.context().route("https://www.youtube-nocookie.com/**", (r) => r.fulfill({ contentType: "text/html", body: player })); await p.evaluate(() => { (window as unknown as { __s: string[] }).__s = []; speechSynthesis.speak = (u) => { (window as unknown as { __s: string[] }).__s.push(u.text); }; }); await p.getByRole("button", { name: "Sprachkanal" }).click(); }
  const card = (p: Page) => p.getByRole("group", { name: "Sprachkanal" }); for (const p of [anna, ben]) await expect(card(p)).toContainText("2 im Kanal", { timeout: 25_000 }); await expect(card(anna).locator(".vc-people li.wait")).toHaveCount(0, { timeout: 25_000 });
  await card(anna).getByRole("button", { name: "Zusammen schauen" }).click(); await anna.getByRole("textbox", { name: "YouTube-Link einfügen" }).fill("https://youtu.be/dQw4w9WgXcQ"); await anna.keyboard.press("Enter");
  const fr = (p: Page) => p.frames().find((f) => f.url().includes("youtube-nocookie"))!, where = (p: Page) => fr(p).evaluate(() => (window as unknown as { where: () => { t: number; p: boolean } }).where());
  for (const p of [anna, ben]) await expect.poll(() => !!fr(p), { timeout: 15_000 }).toBe(true); await anna.waitForTimeout(2500); const [x, y] = [await where(anna), await where(ben)]; expect(x.p && y.p).toBe(true); expect(Math.abs(x.t - y.t)).toBeLessThan(1.7);
  await fr(ben).evaluate(() => (window as unknown as { press: () => void }).press()); await expect.poll(async () => (await where(anna)).p).toBe(false); await card(anna).getByRole("button", { name: "Für alle weiter" }).click(); await expect.poll(async () => (await where(ben)).p).toBe(true);
  await card(anna).getByRole("button", { name: "Video beenden" }).click(); await expect(ben.locator("iframe.vx-video")).toHaveCount(0);
  await card(ben).getByRole("button", { name: "JARVIS fragen" }).click(); await ben.getByRole("textbox", { name: "Frage an JARVIS" }).fill("Was ist 12 mal 12?"); await ben.keyboard.press("Enter"); await expect(card(anna).locator(".vx-jarvis")).toContainText("144", { timeout: 25_000 }); await expect(card(anna).locator(".vx-jarvis")).toContainText("Ben fragt"); for (const p of [anna, ben]) await expect.poll(() => p.evaluate(() => (window as unknown as { __s: string[] }).__s.join(" "))).toContain("144");
  for (const p of [anna, ben]) await card(p).getByRole("button", { name: "Kanal verlassen" }).click();
});
test("6 – „Wer hat Zeit?“ an alle Freunde: auch wer erst später kommt, bekommt die Frage; die Antwort kommt an", async () => {
  await ben.goto("about:blank"); await anna.goto(`${HOSTED_SITE}/#/friends?tab=live`); await expect(anna.locator(".fl-list li").filter({ hasText: "Ben" })).toContainText("Offline", { timeout: 15_000 });
  await anna.getByRole("button", { name: "Freunde fragen" }).click(); await anna.getByRole("textbox", { name: "Welches Spiel?" }).fill("Fortnite"); await anna.getByRole("button", { name: "Fragen", exact: true }).click(); await expect(anna.getByText("Gerade ist niemand erreichbar")).toBeVisible();
  await ben.goto(`${HOSTED_SITE}/#/`); const q = ben.getByRole("alertdialog", { name: "Wer hat Zeit?" }); await expect(q).toContainText("Anna: Hast du Zeit für Fortnite?", { timeout: 20_000 }); await q.getByRole("button", { name: "Später" }).click(); await expect(q).toHaveCount(0);
  await expect(anna.locator(".ask-row")).toContainText("Ben: Später");
});
test("7 – Einrichtung, Bericht und Aufräumen", async ({ browser }) => {
  const p = await person(browser, "EEEEF6", "Emil", null); await p.goto(`${HOSTED_SITE}/#/einrichtung`); await expect(p.getByText("Schritt 1 von 4")).toBeVisible(); await p.getByRole("button", { name: "Anmelden oder Konto anlegen" }).click(); await p.getByRole("link", { name: "Zurück zur Einrichtung" }).click();
  for (let i = 1; i < 4; i++) { await expect(p.getByText(`Schritt ${i} von 4`)).toBeVisible(); await p.getByRole("button", { name: "Überspringen" }).click(); } await p.getByRole("textbox", { name: "Freundescode oder Link" }).fill(ANNA); await p.getByRole("button", { name: "Hinzufügen" }).click(); await expect(p.getByText("Fertig. Das ist der Stand")).toBeVisible(); await expect(p.locator(".setup-list li.ok")).toHaveCount(1);
  await p.getByRole("button", { name: "Bericht erstellen" }).click(); const r = await p.getByRole("textbox", { name: "Bericht" }).inputValue(); expect(r).toContain("Nexus-Bericht"); expect(r).toContain("Ablauf:"); expect(r).not.toContain("EEEEF6"); await p.keyboard.press("Escape");
  await p.goto(`${HOSTED_SITE}/#/rund-ums-spielen`); await expect(p.getByRole("link", { name: "Mods" })).toBeVisible(); await p.getByRole("button", { name: "Aufräumen" }).click(); await p.locator(".tidy li").filter({ hasText: /^Mods/ }).getByRole("checkbox").check(); await p.getByRole("button", { name: "Übernehmen" }).click(); await expect(p.locator(".hub-tile").filter({ hasText: /^Mods$/ })).toHaveCount(0); await p.reload(); await expect(p.getByText("1 ausgeblendet, anzeigen")).toBeVisible();
});
