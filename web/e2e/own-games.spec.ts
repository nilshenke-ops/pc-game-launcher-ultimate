// "Meine Spiele": own game with download link, image and description – against the real headless companion.
import { expect, test } from "@playwright/test";
import { COMPANION, state } from "./env";
import { adminRpc } from "./rpc";

test("Meine Spiele: Spiel anlegen, Karte zeigen, Details mit Beschreibung öffnen, Ungültiges abweisen", async ({ browser }) => {
  const ctx = await browser.newContext({ locale: "de-DE" });
  const page = await ctx.newPage();
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript((tok) => { (window as unknown as Record<string, unknown>).__PGL_ADMIN__ = tok; }, state().adminToken);
  // an insecure link is refused by the PC
  await expect(adminRpc("owngames.add", { name: "Böse", url: "http://192.168.0.5/a.zip" })).rejects.toThrow();
  await adminRpc("owngames.add", { name: "Lava Frontier", url: "https://example.com/lava.zip", description: "Verbannt auf die Vulkaninsel – zahl deine Steuerschuld ab.", news: "Boote fahren jetzt schneller." });
  await page.goto(`${COMPANION}/#/games`);
  await page.getByRole("button", { name: "Meine Spiele" }).click();
  const card = page.getByRole("button", { name: /Lava Frontier: Details/ });
  await expect(card).toBeVisible();
  await expect(card.getByText("Nicht geladen")).toBeVisible();
  await expect(card.getByRole("button", { name: "Herunterladen & spielen" })).toBeVisible();
  await card.click();
  const dlg = page.getByRole("dialog");
  await expect(dlg.getByText("Verbannt auf die Vulkaninsel")).toBeVisible();
  await expect(dlg.getByText("Boote fahren jetzt schneller.")).toBeVisible();
  await expect(dlg.getByText("Neueste Infos")).toBeVisible();
  expect(errors).toEqual([]);
  const list = await adminRpc<{ games: { game: { id: string } }[] }>("owngames.list");
  for (const g of list.games) await adminRpc("owngames.remove", { id: g.game.id, deleteFiles: true });
});
