// Friends chat and game invites, end to end with the REAL cloud worker (workerd, the GameRoom Durable Object) and two browsers
// ("Anna" and "Ben") that are friends of each other. No PC and no account: only the friend codes.
//
//  1 both see the other online · 2 a message arrives, the receiver gets a card and the text in the chat · 3 an invite to
//  "Vier gewinnt" opens that game on both sides in the same room · 4 a message to an offline friend waits and arrives
//  when the friend comes back · 5 a stranger's message is held back until you accept; blocking drops it.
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

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const PORT = 18798, API = `http://127.0.0.1:${PORT}`;
const work = mkdtempSync(join(tmpdir(), "pgl-fchat-"));
let worker: ChildProcess | null = null;
const ANNA = "AAAAB2", BEN = "BBBBC3", STRANGER = "CCCCD4";

async function startWorker() {
  const cfg = join(work, "wrangler.json");
  writeFileSync(cfg, JSON.stringify({ name: "nexus-fchat", main: join(ROOT, "cloud-account-worker/src/index.js"), compatibility_date: "2026-11-01", vars: { ALLOWED_ORIGINS: "*" },
    d1_databases: [{ binding: "DB", database_name: "nexus-fchat", database_id: "00000000-0000-0000-0000-000000000000" }],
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
  const ctx = await browser.newContext({ locale: "de-DE", viewport: { width: 1100, height: 900 } });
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

test("1 – beide Freunde sehen sich online", async ({ browser }) => {
  anna = await person(browser, ANNA, "Anna", { code: BEN, name: "Ben" });
  ben = await person(browser, BEN, "Ben", { code: ANNA, name: "Anna" });
  await expect(anna.getByText("1 von 1 online")).toBeVisible({ timeout: 30_000 });
  await expect(ben.getByText("1 von 1 online")).toBeVisible({ timeout: 30_000 });
});

test("2 – eine Nachricht kommt an: Karte beim Empfänger, Text im Chat, Antwort geht zurück", async () => {
  await anna.getByRole("button", { name: /Chat mit Ben/ }).click();
  await anna.getByPlaceholder("Nachricht schreiben …").fill("Hallo Ben, zockst du mit?");
  await anna.getByRole("button", { name: "Senden" }).click();
  await expect(anna.locator(".fl-msg.mine", { hasText: "Hallo Ben, zockst du mit?" })).toBeVisible();
  // Ben: a card with the text, and an unread badge on the friend
  const card = ben.locator(".fl-invite", { hasText: "Hallo Ben, zockst du mit?" });
  await expect(card).toBeVisible({ timeout: 15_000 });
  await card.getByRole("button", { name: "Antworten" }).click();
  await expect(ben.locator(".fl-msg", { hasText: "Hallo Ben, zockst du mit?" })).toBeVisible();
  await ben.getByPlaceholder("Nachricht schreiben …").fill("Klar, gleich!");
  await ben.getByRole("button", { name: "Senden" }).click();
  await expect(anna.locator(".fl-msg:not(.mine)", { hasText: "Klar, gleich!" })).toBeVisible({ timeout: 15_000 });
  // delivered at once: nothing waits
  await expect(anna.locator(".fl-msg.mine", { hasText: "wartet" })).toHaveCount(0);
});

test("3 – Einladung zu Vier gewinnt: beide landen im selben Raum", async () => {
  await anna.getByRole("button", { name: "Spiel einladen" }).click();
  await anna.getByRole("button", { name: "Vier gewinnt" }).click();
  const invite = ben.locator(".fl-invite", { hasText: "lädt dich zu Vier gewinnt ein" });
  await expect(invite).toBeVisible({ timeout: 15_000 });
  await invite.getByRole("button", { name: "Annehmen" }).click();
  await expect(anna).toHaveURL(/vier-gewinnt/, { timeout: 15_000 });
  await expect(ben).toHaveURL(/vier-gewinnt/, { timeout: 15_000 });
  // both are in the room: the panel lists two players
  for (const p of [anna, ben]) await expect(p.locator(".mg-peers .mg-peer")).toHaveCount(2, { timeout: 20_000 });
  const code = async (p: Page) => (await p.locator(".mg-room-code").innerText()).trim();
  expect(await code(anna)).toBe(await code(ben));
  expect(await code(anna)).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
});

test("4 – Nachricht an einen Offline-Freund wartet und kommt an, sobald er wieder da ist", async ({ browser }) => {
  await ben.context().close();                                    // Ben goes offline
  await anna.goto(`${HOSTED_SITE}/#/friends?tab=live`);
  await expect(anna.getByText("0 von 1 online")).toBeVisible({ timeout: 30_000 });
  await anna.getByRole("button", { name: /Chat mit Ben/ }).click();
  await anna.getByPlaceholder("Nachricht schreiben …").fill("Bist du noch da?");
  await anna.getByRole("button", { name: "Senden" }).click();
  await expect(anna.locator(".fl-msg.mine", { hasText: "wartet" }).last()).toBeVisible();
  // Ben returns (the browser keeps its saved friends and history in its own storage – a fresh one only gets the friend entry)
  ben = await person(browser, BEN, "Ben", { code: ANNA, name: "Anna" });
  await expect(ben.locator(".fl-invite", { hasText: "Bist du noch da?" })).toBeVisible({ timeout: 40_000 });
  await expect(anna.locator(".fl-msg.mine", { hasText: "wartet" })).toHaveCount(0, { timeout: 15_000 });
});

test("5 – Nachricht von Unbekanntem: erst als Anfrage; Blockieren wirft sie weg", async ({ browser }) => {
  const stranger = await person(browser, STRANGER, "Fremder", { code: BEN, name: "Ben" });
  await expect(stranger.getByText("1 von 1 online")).toBeVisible({ timeout: 30_000 });
  await stranger.getByRole("button", { name: /Chat mit Ben/ }).click();
  await stranger.getByPlaceholder("Nachricht schreiben …").fill("Hey, ich bin neu");
  await stranger.getByRole("button", { name: "Senden" }).click();
  await ben.goto(`${HOSTED_SITE}/#/friends?tab=live`);
  await expect(ben.getByText("Nachrichten von Unbekannten")).toBeVisible({ timeout: 40_000 });
  await expect(ben.locator(".fl-req", { hasText: "Fremder" })).toBeVisible();
  await ben.getByRole("button", { name: "Blockieren" }).click();
  await expect(ben.getByText("Nachrichten von Unbekannten")).toHaveCount(0);
  // and a second message from the blocked code is dropped
  await stranger.getByPlaceholder("Nachricht schreiben …").fill("noch eine");
  await stranger.getByRole("button", { name: "Senden" }).click();
  await ben.waitForTimeout(2500);
  await expect(ben.getByText("Nachrichten von Unbekannten")).toHaveCount(0);
});

test("6 – „schreibt …“ erscheint und verschwindet wieder", async () => {
  await anna.goto(`${HOSTED_SITE}/#/friends?tab=live&chat=${BEN}`); await ben.goto(`${HOSTED_SITE}/#/friends?tab=live&chat=${ANNA}`);
  await expect(anna.locator(".fl-list > li.on")).toHaveCount(1, { timeout: 30_000 });
  await expect(ben.locator(".fl-list > li.on", { hasText: "Anna" })).toHaveCount(1, { timeout: 30_000 });
  await ben.locator(".fl-chat input").fill("Ich");
  await expect(anna.locator(".fl-chat-head")).toContainText("Ben schreibt");
  await expect(anna.locator(".fl-chat-head")).not.toContainText("schreibt", { timeout: 8_000 });
});

test("7 – automatisch direkt: erst wenn beide es einschalten; nach Neuladen von selbst wieder; Chat läuft ohne Cloud weiter", async () => {
  const on = async (p: Page) => { await p.locator(".fl-direct-head").click(); await p.getByLabel("Automatisch direkt verbinden").check(); };
  const linked = (p: Page) => p.locator(".fl-list > li.on", { hasText: "Direkt verbunden" });
  await anna.reload(); await ben.reload();
  await expect(anna.locator(".fl-list > li.on")).toHaveCount(1, { timeout: 30_000 });
  await on(anna); await anna.waitForTimeout(4000);
  await expect(linked(anna)).toHaveCount(0);
  await on(ben);
  for (const p of [anna, ben]) await expect(linked(p)).toHaveCount(1, { timeout: 12_000 });
  await ben.reload();
  for (const p of [ben, anna]) await expect(linked(p)).toHaveCount(1, { timeout: 20_000 });
  stopWorker();
  await expect(anna.getByText("Direkt verbundene Freunde erreichst du weiter.")).toBeVisible({ timeout: 30_000 });
  await ben.locator(".fl-chat input").fill("Cloud weg, geht trotzdem"); await ben.locator(".fl-chat").getByRole("button", { name: "Senden" }).click();
  await expect(anna.locator(".fl-chat .fl-msg", { hasText: "Cloud weg, geht trotzdem" })).toBeVisible();
});
