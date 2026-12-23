// Friends WITHOUT the cloud: the cloud address points to a port where nothing runs. Anna makes an invitation, Ben answers with
// a code, and chat, a game and a voice call run straight between the two browsers. Needs no worker and no PC.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

test.describe.configure({ mode: "serial" });
test.setTimeout(90_000);
test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", ...(process.env.PW_CHROMIUM ? ["--no-sandbox"] : [])], executablePath: process.env.PW_CHROMIUM || undefined } });

async function person(browser: Browser, me: string, name: string, hash = "#/friends?tab=live"): Promise<Page> {
  const ctx = await browser.newContext({ locale: "de-DE", permissions: ["microphone"], viewport: { width: 1100, height: 900 } });
  await ctx.addInitScript(([access, code, nm]) => {
    localStorage.setItem("pgl.access", access); localStorage.setItem("pgl.cloud.endpoint", "http://127.0.0.1:9");
    localStorage.setItem("pgl.fr.me", JSON.stringify(code)); localStorage.setItem("pgl.play.name", JSON.stringify(nm));
  }, [ACCESS_HASH, me, name]);
  const page = await ctx.newPage(); await page.goto(`${HOSTED_SITE}/${hash}`); return page;
}
let anna: Page, ben: Page;

test("1 – ohne Cloud lädt die Seite und sagt es; Einladung und Antwort verbinden direkt", async ({ browser }) => {
  anna = await person(browser, "AAAAB2", "Anna");
  await expect(anna.getByText("Die Cloud ist gerade nicht erreichbar.")).toBeVisible({ timeout: 20_000 });
  await anna.evaluate(() => { (window as unknown as { __clip: string }).__clip = ""; navigator.clipboard.writeText = async (s: string) => { (window as unknown as { __clip: string }).__clip = s; }; });
  await anna.getByRole("button", { name: "Einladung erstellen" }).click();
  await anna.getByRole("button", { name: "Einladung teilen" }).click();
  const link = await anna.evaluate(() => (window as unknown as { __clip: string }).__clip);
  expect(link).toMatch(/#\/friends\?tab=live&direct=D1\./);
  expect(link.length).toBeLessThan(1500);
  ben = await person(browser, "BBBBC3", "Ben", link.slice(link.indexOf("#")));
  await ben.getByRole("button", { name: "Verbinden", exact: true }).click();
  const answer = await ben.getByLabel("Antwort-Code", { exact: true }).inputValue();
  await anna.waitForTimeout(Number(process.env.PGL_DIRECT_WAIT ?? 0));      // sending a code by messenger takes a while
  await anna.getByLabel("Einladung oder Antwort-Code").fill("Hier mein Code: " + answer);
  await anna.getByRole("button", { name: "Verbinden", exact: true }).click();
  for (const p of [anna, ben]) await expect(p.locator(".fl-list li.on")).toContainText("Direkt verbunden", { timeout: 20_000 });
  await expect(anna.locator(".fl-list li.on b").first()).toHaveText("Ben");
});

test("2 – Chat", async () => {
  await anna.getByRole("button", { name: /Chat mit Ben/ }).click();
  await anna.getByPlaceholder("Nachricht schreiben …").fill("Ganz ohne Cloud!");
  await anna.getByRole("button", { name: "Senden" }).click();
  await expect(ben.locator(".fl-invite", { hasText: "Ganz ohne Cloud!" })).toBeVisible();
  await expect(anna.locator(".fl-msg.mine", { hasText: "wartet" })).toHaveCount(0);
});

test("3 – Sprachanruf", async ({}, info) => {
  await ben.getByRole("button", { name: "Anna anrufen" }).click();
  await anna.locator(".fl-call.ringing").getByRole("button", { name: "Annehmen" }).click();
  for (const p of [anna, ben]) await expect(p.locator(".fl-call.live")).toBeVisible({ timeout: 20_000 });
  await expect(anna.locator(".fl-call .fl-avatar.talks")).toBeVisible({ timeout: 10_000 }); // Ben's test tone is heard
  await ben.getByRole("button", { name: "Stummschalten" }).click();
  await expect(anna.locator(".fl-peer-muted")).toBeVisible();
  await anna.screenshot({ path: info.outputPath("call.png") });
  await anna.setViewportSize({ width: 390, height: 844 }); await anna.screenshot({ path: info.outputPath("call-phone.png") }); await anna.setViewportSize({ width: 1100, height: 900 });
  await anna.locator(".fl-call").getByRole("button", { name: "Auflegen" }).click();
  await expect(ben.locator(".fl-call")).toHaveCount(0, { timeout: 5_000 });
});

const toFriends = async () => { for (const p of [anna, ben]) await p.evaluate(() => { location.hash = "#/friends?tab=live"; }); };
const play = async (game: string) => {
  if (game === "Nullpegel") for (const p of [anna, ben]) await p.evaluate(() => localStorage.setItem("nullpegel.settings.v1", JSON.stringify({ quality: 0, scale: 0.5, shadows: false }))); // no graphics card here
  await toFriends();
  await anna.getByRole("button", { name: "Spiel einladen" }).click();
  await anna.locator(".fl-games").getByRole("button", { name: game, exact: true }).click();
  await ben.locator(".fl-invite", { hasText: `lädt dich zu ${game} ein` }).getByRole("button", { name: "Annehmen" }).click();
  if (game === "Nullpegel") { for (const p of [anna, ben]) await expect(p.locator(".np-lobby .np-chip"), game).toHaveText("2 / 8", { timeout: 60_000 }); return; } // own lobby, loads its 3D world first
  for (const p of [anna, ben]) await expect(p.locator(".mg-peers .mg-peer"), game).toHaveCount(2, { timeout: 10_000 });
};

test("4 – Tic-Tac-Toe: beide im selben Raum, ein Zug kommt an", async () => {
  await play("Tic-Tac-Toe");
  const marks = () => ben.locator(".ttt-cell .ttt-mark").count(), before = await marks();
  await anna.locator(".ttt-cell").nth(4).click();
  await expect.poll(marks).toBeGreaterThan(before);
});

test("4b – jedes Spiel der Liste: beide landen im selben Raum", async () => {
  test.setTimeout(360_000); // more than 40 games
  await toFriends();
  await anna.getByRole("button", { name: "Spiel einladen" }).click();
  const games = (await anna.locator(".fl-games button").allInnerTexts()).map((x) => x.trim());
  expect(games.length).toBeGreaterThanOrEqual(40);
  await anna.getByRole("button", { name: "Spiel einladen" }).click();
  for (const g of games) await test.step(g, () => play(g));
});

test("5 – Internet komplett weg: die Seite lädt neu, Freunde und Chat sind noch da", async () => {
  await anna.goto(`${HOSTED_SITE}/#/friends?tab=live`);
  await anna.evaluate(async () => { await navigator.serviceWorker.ready; for (let i = 0; i < 100 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 200)); });
  await anna.context().setOffline(true);
  await anna.reload();
  await expect(anna.locator(".fl-list")).toContainText("Ben", { timeout: 20_000 });
  await anna.getByRole("button", { name: /Chat mit Ben/ }).click();
  await expect(anna.locator(".fl-msg.mine")).toContainText("Ganz ohne Cloud!");
});
