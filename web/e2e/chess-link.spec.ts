// A link from Chess.com ("Teilen") pasted into the analysis opens exactly this game: the name is asked once, then kept.
import { devices, expect, test } from "@playwright/test";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

const PGN = '[White "Morphy_P"]\n[Black "Duke_Karl"]\n[Result "1-0"]\n\n1. e4 {[%clk 0:03:00]} 1... e5 2. Nf3 d6 3. d4 exd4 4. Qxd4 Nc6 5. Bb5 Bd7 1-0';
test.use({ ...devices["Pixel 7"], locale: "de-DE" });

test("Schach: Chess.com-Link einfügen, Namen nennen, Partie wird analysiert; falscher Link und fremder Name werden erklärt", async ({ page }) => {
  await page.addInitScript((a) => localStorage.setItem("pgl.access", a), ACCESS_HASH);
  const headers = { "access-control-allow-origin": "*" }, month = "https://api.chess.com/pub/player/morphy_p/games/2026/12";
  await page.route(/api\.chess\.com/, (r) => {
    const u = r.request().url();
    if (u === month) return r.fulfill({ headers, json: { games: [{ url: "https://www.chess.com/game/live/140000000123", pgn: PGN, end_time: 1798000000, time_class: "blitz", rules: "chess", white: { username: "Morphy_P", rating: 2100 }, black: { username: "Duke_Karl", rating: 1500 } }] } });
    if (u.endsWith("/archives")) return u.includes("/morphy_p/") ? r.fulfill({ headers, json: { archives: [month] } }) : r.fulfill({ headers, json: { archives: [] } });
    return r.fulfill({ status: 404, headers, json: {} });
  });
  await page.goto(`${HOSTED_SITE}/#/minispiele`);
  await page.getByText("Schach", { exact: true }).first().click();
  await page.getByRole("tab", { name: "Analyse" }).click();
  const box = page.getByRole("region", { name: "Partie-Link einfügen" }), field = box.getByLabel("Link oder PGN der Partie"), go = box.getByRole("button", { name: "Analysieren" });
  await field.fill("https://www.chess.com/member/morphy_p"); await go.click();
  await expect(box.getByRole("alert")).toContainText("kein Link zu einer Partie");
  await field.fill("https://www.chess.com/game/live/140000000123"); await go.click();
  const who = box.getByLabel(/Wessen Partie ist das/);
  await who.fill("jemand_anders"); await box.getByRole("button", { name: "Partie finden" }).click();
  await expect(box.getByRole("alert")).toContainText("Unter diesem Namen ist die Partie nicht dabei");
  await who.fill("morphy_p"); await box.getByRole("button", { name: "Partie finden" }).click();
  await expect(page.getByRole("button", { name: "Andere Partie" })).toBeVisible();
  await expect(page.locator(".chx-acc")).toContainText("Morphy_P");
  // The name is kept: the next link opens at once.
  await page.getByRole("button", { name: "Andere Partie" }).click();
  await field.fill("Check out this #chess game: Morphy_P vs Duke_Karl - https://www.chess.com/game/live/140000000123"); await go.click();
  await expect(page.getByRole("button", { name: "Andere Partie" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test("Schach: aus Chess.com geteilter Link öffnet die Analyse von selbst, Auf-einen-Blick springt zum Zug", async ({ page }) => {
  await page.addInitScript((a) => { localStorage.setItem("pgl.access", a); localStorage.setItem("pgl.mg.ch.ccAccount", JSON.stringify("Morphy_P")); }, ACCESS_HASH);
  const headers = { "access-control-allow-origin": "*" }, month = "https://api.chess.com/pub/player/morphy_p/games/2026/12";
  await page.route(/api\.chess\.com/, (r) => r.fulfill({ headers, json: r.request().url() === month
    ? { games: [{ url: "https://www.chess.com/game/live/140000000123", pgn: PGN, end_time: 1798000000, time_class: "blitz", rules: "chess", white: { username: "Morphy_P", rating: 2100 }, black: { username: "Duke_Karl", rating: 1500 } }] } : { archives: [month] } }));
  await page.goto(`${HOSTED_SITE}/?share=1&text=${encodeURIComponent("Check out this #chess game: Morphy_P vs Duke_Karl - https://www.chess.com/game/live/140000000123")}`);
  const glance = page.getByRole("group", { name: "Auf einen Blick" });
  await expect(glance).toBeVisible({ timeout: 45_000 });
  await expect(page).toHaveURL(/#\/schach$/);
  await glance.getByRole("button").first().click();
  await expect(page.locator(".chx-bubble-head")).not.toContainText("Startstellung");
  // Shared once: after a reload the normal page is back.
  await page.reload();
  await expect(page.getByRole("region", { name: "Partie-Link einfügen" })).toBeVisible();
});
