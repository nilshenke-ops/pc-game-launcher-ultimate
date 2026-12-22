// Welt-Raten: alone, places of the day, challenge link, country streak, online over a direct link (points and duel) and
// OpenGuessr in the page. Google, the map servers and OpenGuessr are replaced, so nothing leaves the machine.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

test.setTimeout(150_000);
test.use({ launchOptions: { args: process.env.PW_CHROMIUM ? ["--no-sandbox"] : [], executablePath: process.env.PW_CHROMIUM || undefined } });

async function person(browser: Browser, me: string, name: string, hash: string, secs = "0"): Promise<{ page: Page; panos: string[] }> {
  const ctx = await browser.newContext({ locale: "de-DE", viewport: { width: 1100, height: 900 } }), panos: string[] = [];
  await ctx.addInitScript(([access, code, nm, s]) => {
    localStorage.setItem("pgl.access", access); localStorage.setItem("pgl.cloud.endpoint", "http://127.0.0.1:9");
    localStorage.setItem("pgl.fr.me", JSON.stringify(code)); localStorage.setItem("pgl.play.name", JSON.stringify(nm)); localStorage.setItem("pgl.mg.wt.secs", JSON.stringify(s));
  }, [ACCESS_HASH, me, name, secs]);
  await ctx.route(/google\.com\/maps/, (r) => { panos.push(r.request().url()); return r.fulfill({ contentType: "text/html", body: "Street" }); });
  await ctx.route(/tile\.openstreetmap/, (r) => r.fulfill({ status: 200, contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>' }));
  await ctx.route(/openguessr\.com/, (r) => { panos.push(r.request().url()); return r.fulfill({ contentType: "text/html", body: "OpenGuessr original" }); });
  const page = await ctx.newPage(); await page.goto(`${HOSTED_SITE}/${hash}`); return { page, panos };
}
const point = async (p: Page, x = 0.5, y = 0.4) => {
  const m = p.locator(".wt-panel .wt-map"); await m.hover(); await p.waitForTimeout(400);
  const b = (await m.boundingBox())!; await p.mouse.click(b.x + b.width * x, b.y + b.height * y);
};
const guess = async (p: Page, x?: number) => { await point(p, x); await p.getByRole("button", { name: "Raten", exact: true }).click(); };

test("klassisch: fünf Runden an fünf Orten, Ergebnis und Rekord", async ({ browser }) => {
  const { page: p, panos } = await person(browser, "AAAAB2", "Anna", "#/welt-raten");
  await p.getByRole("button", { name: "Spiel starten" }).click();
  await expect(p.getByRole("button", { name: "Tippe auf die Karte" })).toBeDisabled();
  for (let i = 1; i <= 5; i++) {
    await expect(p.locator(".wt-top")).toContainText(`${i}/5`);
    await guess(p); await expect(p.locator(".wt-dist")).toContainText("daneben");
    if (i === 1) { await p.getByRole("button", { name: "Ort ansehen" }).click(); await expect(p.locator(".wt-look iframe")).toBeVisible(); await p.getByRole("button", { name: "Zurück zum Ergebnis" }).click(); await expect(p.locator(".wt-look")).toHaveCount(0); }
    await p.getByRole("button", { name: i < 5 ? "Nächste Runde" : "Ergebnis ansehen" }).click();
  }
  await expect(p.locator(".wt-list li")).toHaveCount(5);
  expect(new Set(panos).size).toBe(5);
  await p.locator(".wt-card").getByRole("button", { name: "Zum Menü" }).click();
  await expect(p.locator(".wt-stage")).toHaveCount(0);
  expect(await p.evaluate(() => JSON.parse(localStorage.getItem("pgl.mg.wt.best")!).all)).toBeGreaterThan(0);
});

test("Länder-Serie: sechs Antworten, das Ergebnis nennt das Land", async ({ browser }) => {
  const { page: p } = await person(browser, "AAAAB2", "Anna", "#/welt-raten");
  await p.getByRole("button", { name: "Länder-Serie" }).click(); await p.getByRole("button", { name: "Spiel starten" }).click();
  await expect(p.locator(".wt-answers button")).toHaveCount(6);
  await p.locator(".wt-answers button").first().click();
  await expect(p.locator(".wt-card")).toContainText(/Das war .+\./);
});

const round = async (p: Page, n = 5) => { for (let i = 1; i <= n; i++) { await guess(p); await p.getByRole("button", { name: i < n ? "Nächste Runde" : "Ergebnis ansehen" }).click(); } };

test("Tagesaufgabe: für alle dieselben Orte, der erste Versuch zählt; der Link fordert einen Freund heraus", async ({ browser }) => {
  const a = await person(browser, "AAAAB2", "Anna", "#/welt-raten"), b = await person(browser, "BBBBC3", "Ben", "#/welt-raten"), p = a.page;
  await p.evaluate(() => { navigator.clipboard.writeText = async (s: string) => { (window as unknown as { __clip: string }).__clip = s; }; });
  for (const x of [p, b.page]) { await x.getByRole("button", { name: /^Tagesaufgabe/ }).click(); await x.getByRole("button", { name: "Spiel starten" }).click(); }
  await round(p); await round(b.page); expect(a.panos).toEqual(b.panos); expect(new Set(a.panos).size).toBe(5);
  const pts = await p.evaluate(() => JSON.parse(localStorage.getItem("pgl.mg.wt.daily")!).pts);
  await p.getByRole("button", { name: "Nochmal" }).click(); await round(p);
  expect(await p.evaluate(() => JSON.parse(localStorage.getItem("pgl.mg.wt.daily")!).pts)).toBe(pts);
  await p.getByRole("button", { name: "Freund herausfordern" }).click();
  const link = await p.evaluate(() => (window as unknown as { __clip: string }).__clip);
  const c = await person(browser, "CCCCD4", "Cem", link.slice(link.indexOf("#")));
  await expect(c.page.locator(".wt-challenge")).toContainText("Anna fordert dich heraus");
  await c.page.getByRole("button", { name: "Annehmen" }).click(); await round(c.page);
  expect(c.panos).toEqual(b.panos); await expect(c.page.locator(".mg-result")).toContainText(/\d Punkte waren zu schlagen/);
});

test("kaputter Herausforderungs-Link wird erklärt", async ({ browser }) => {
  const { page: p } = await person(browser, "AAAAB2", "Anna", "#/welt-raten?h=quatsch");
  await expect(p.locator(".wt-challenge")).toContainText("passt nicht mehr"); await expect(p.getByRole("button", { name: "Spiel starten" })).toBeEnabled();
});

test("Andere Seiten: OpenGuessr lädt erst nach dem Klick, mit dem Raumcode", async ({ browser }) => {
  const { page: p, panos } = await person(browser, "AAAAB2", "Anna", "#/welt-raten");
  await p.getByRole("button", { name: /^Andere Seiten/ }).click();
  await expect(p.getByRole("button", { name: "Raum beitreten" })).toBeDisabled(); expect(panos).toEqual([]);
  await p.getByLabel("OpenGuessr-Raumcode oder Link").fill("5kx-gy9"); await p.getByRole("button", { name: "Raum beitreten" }).click();
  await expect(p.frameLocator(".wt-ext iframe").locator("body")).toContainText("OpenGuessr original"); expect(panos).toEqual(["https://openguessr.com/?join=5KXGY9"]);
  expect(await p.locator(".wt-sites a, .wt-ext a").count()).toBe(0); // nothing leads away from the page
  await p.getByRole("button", { name: "OpenGuessr schließen" }).click(); await expect(p.locator(".wt-ext")).toHaveCount(0);
});

test("Zeit abgelaufen: der Punkt auf der Karte zählt", async ({ browser }) => {
  const { page: p } = await person(browser, "AAAAB2", "Anna", "#/welt-raten", "3");
  await p.getByRole("button", { name: "Spiel starten" }).click(); await point(p);
  await expect(p.locator(".wt-dist")).toContainText("daneben", { timeout: 10_000 });
});

async function pair(browser: Browser) {
  const a = await person(browser, "AAAAB2", "Anna", "#/friends?tab=live"), anna = a.page;
  await anna.evaluate(() => { navigator.clipboard.writeText = async (s: string) => { (window as unknown as { __clip: string }).__clip = s; }; });
  await anna.getByRole("button", { name: "Einladung erstellen" }).click(); await anna.getByRole("button", { name: "Einladung teilen" }).click();
  const link = await anna.evaluate(() => (window as unknown as { __clip: string }).__clip);
  const b = await person(browser, "BBBBC3", "Ben", link.slice(link.indexOf("#"))), ben = b.page;
  await ben.getByRole("button", { name: "Verbinden", exact: true }).click();
  await anna.getByLabel("Einladung oder Antwort-Code").fill(await ben.getByLabel("Antwort-Code", { exact: true }).inputValue());
  await anna.getByRole("button", { name: "Verbinden", exact: true }).click();
  await expect(anna.locator(".fl-list li.on")).toContainText("Direkt verbunden", { timeout: 20_000 });
  await anna.getByRole("button", { name: "Spiel einladen" }).click();
  await anna.locator(".fl-games").getByRole("button", { name: "Welt-Raten", exact: true }).click();
  await ben.locator(".fl-invite", { hasText: "lädt dich zu Welt-Raten ein" }).getByRole("button", { name: "Annehmen" }).click();
  for (const p of [anna, ben]) await expect(p.locator(".mg-peers .mg-peer")).toHaveCount(2, { timeout: 15_000 });
  const annaLeads = await anna.getByRole("button", { name: "Spiel starten" }).isVisible();
  return { a, b, lead: annaLeads ? anna : ben, other: annaLeads ? ben : anna };
}

test("online ohne Cloud: gleicher Ort, beide Tipps, gleicher Endstand", async ({ browser }, info) => {
  const { a, b, lead, other } = await pair(browser);
  await lead.getByRole("button", { name: "Spiel starten" }).click();
  for (let i = 1; i <= 5; i++) {
    for (const p of [lead, other]) await expect(p.locator(".wt-top")).toContainText(`${i}/5`);
    await guess(lead, 0.45); await expect(lead.locator(".wt-wait")).toBeVisible();
    await guess(other, 0.6);
    for (const p of [lead, other]) await expect(p.locator(".wt-list li")).toHaveCount(2);
    if (i === 1) await lead.screenshot({ path: info.outputPath("online.png") });
    await lead.getByRole("button", { name: i < 5 ? "Nächste Runde" : "Ergebnis ansehen" }).click();
  }
  expect(a.panos).toEqual(b.panos);
  await expect(other.locator(".mg-result")).toBeVisible();
  const sums = async (p: Page) => (await p.locator(".wt-list li b").allInnerTexts()).join();
  expect(await sums(other)).toBe(await sums(lead));
});

test("Duell: der Abstand kostet Leben, bei beiden steht dasselbe", async ({ browser }, info) => {
  const { lead, other } = await pair(browser);
  await lead.getByRole("button", { name: "Duell", exact: true }).click(); await lead.getByRole("button", { name: "Spiel starten" }).click();
  const hp = async (p: Page) => (await p.locator(".wt-hp b").allInnerTexts()).map((x) => Number(x.replace(/\D/g, "")));
  let n = 1;
  for (; n <= 10; n++) {
    for (const p of [lead, other]) await expect(p.locator(".wt-top")).toContainText(`${n}/10`);
    if (n === 1) expect(await hp(lead)).toEqual([6000, 6000]);
    await guess(lead, 0.3); await guess(other, 0.75);
    for (const p of [lead, other]) await expect(p.locator(".wt-list li")).toHaveCount(2);
    if (n === 1) await other.screenshot({ path: info.outputPath("duell.png") });
    const h = await hp(lead); expect(await hp(other)).toEqual(h); expect(Math.max(...h)).toBeGreaterThan(0); expect(Math.min(...h)).toBeLessThan(6000);
    const end = lead.getByRole("button", { name: "Ergebnis ansehen" }), over = await end.isVisible();
    expect(over).toBe(n === 10 || Math.min(...h) === 0);
    if (over) { await end.click(); break; }
    await lead.getByRole("button", { name: "Nächste Runde" }).click();
  }
  for (const p of [lead, other]) await expect(p.locator(".mg-result")).toBeVisible();
  expect(await lead.locator(".wt-list li b").allInnerTexts()).toEqual(await other.locator(".wt-list li b").allInnerTexts());
});
