// Five saved games: save, start another trip beside it, come back to the old one, and what happens when all are taken.
import { expect, test, type Page } from "@playwright/test";
import { errors, person, phase, state } from "./helpers";

const trips = (p: Page) => p.evaluate(() => (JSON.parse(localStorage.getItem("pgl.absaufen.runs") ?? "[]") as { code: string; money: number }[]).map((t) => t.code));
const pause = async (p: Page) => { await p.evaluate(() => (window as never as { __absaufen: { setUi(o: object): void } }).__absaufen.setUi({ overlay: "menu" })); await p.getByTestId("set-save").click(); };
/** Presses the button and waits for a newer time than before. */
async function saveNow(p: Page) {
  const at = async () => Number(await p.getByTestId("save-time").getAttribute("data-at")), before = await at();
  await p.getByTestId("save-now").click();
  await expect.poll(at).toBeGreaterThan(before);
  await expect(p.getByTestId("save-time")).toContainText("Gespeichert um");
}
const code = (p: Page) => p.evaluate(() => (window as never as { __absaufen: { ui(): { code: string } } }).__absaufen.ui().code);
async function founded(p: Page) { await p.getByTestId("start").click(); await phase(p, "harbour"); await expect.poll(async () => (await trips(p)).includes(await code(p))).toBe(true); return code(p); }

test("Speichern, neue Fahrt beginnen, alte fortsetzen, fünf Plätze", async ({ browser }) => {
  const p = await person(browser, "Mia", "", { plain: true, viewport: { width: 1000, height: 640 } });
  await p.getByRole("button", { name: "Spiel verlassen" }).click(); // the helper opens a crew room at once
  await p.getByTestId("trips").click();
  await expect(p.locator(".ab-log > li")).toHaveCount(5);
  await p.getByTestId("slot-alone").click();
  const first = await founded(p);
  await pause(p);
  await saveNow(p);
  const money = (await state(p)).money, round = (await state(p)).round;
  // four more trips, each started out of the one before
  const all = [first];
  for (let i = 1; i < 5; i++) {
    if (i > 1) await pause(p);
    await p.getByTestId("save-fresh").click();
    await expect.poll(() => code(p)).not.toBe(all.at(-1));
    all.push(await founded(p));
    expect(await trips(p)).toEqual(all);
  }
  // all five are taken: no sixth, nothing is thrown away
  await pause(p);
  await expect(p.getByTestId("save-fresh")).toBeDisabled();
  await p.getByTestId("save-quit").click();
  await expect(p.getByTestId("alone")).toBeDisabled();
  await p.getByTestId("trips").click();
  await expect(p.getByTestId("trip-resume")).toHaveCount(5);
  await p.getByTestId("trip-resume").first().click();
  await phase(p, "harbour");
  expect(await code(p)).toBe(first);
  expect(await state(p)).toMatchObject({ money, round });
  // a freed slot takes a new trip
  await pause(p); await p.getByTestId("save-quit").click(); await p.getByTestId("trips").click();
  await p.getByTestId("trip-remove").nth(1).click(); await p.getByTestId("trip-remove").nth(1).click();
  await expect(p.getByTestId("trip-resume")).toHaveCount(4);
  await expect(p.getByTestId("slot-create")).toBeVisible();
  expect(errors).toEqual([]);
  await p.context().close();
});

test("Eine Crew-Fahrt speichert nur, wer sie gestartet hat", async ({ browser }) => {
  const a = await person(browser, "Mia", "", { plain: true });
  const room = await code(a), b = await person(browser, "Jonas", room, { plain: true });
  await b.getByTestId("ready").click(); await a.getByTestId("start").click();
  await phase(a, "harbour"); await expect.poll(async () => (await trips(a)).length).toBe(1);
  await b.evaluate(() => (window as never as { __absaufen: { setUi(o: object): void } }).__absaufen.setUi({ overlay: "menu" }));
  await expect(b.getByTestId("set-sound")).toBeVisible(); await expect(b.getByTestId("set-save")).toHaveCount(0);
  await pause(a); await saveNow(a);
  await b.context().close();
  await a.getByTestId("save-quit").click(); await a.getByTestId("trips").click(); await a.getByTestId("trip-resume").click();
  await phase(a, "harbour"); expect(await code(a)).toBe(room);
  await a.context().close();
});
