import { expect, test } from "@playwright/test";
import { ADVANCE_RATIO, nextBill, RICH_RATIO } from "../src/absaufen/shared/balance";
import { bet, codeOf, ctl, cutLine, errors, harbour, leaveAll, me, openTable, person, phase, sail, sameTill, start, state, tap, till } from "./helpers";

test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });

test("zwei Personen: beitreten, setzen, Verbindung verlieren, zurückkommen, neu laden", async ({ browser }) => {
  const mia = await person(browser, "Mia"), code = await codeOf(mia);
  expect(code).toMatch(/^[A-HJKMNP-Z2-9]{5}$/);
  const jonas = await person(browser, "Jonas", code), all = [mia, jonas];
  await start(all, code, "slots,crabs");
  expect(await till(mia)).toBe(800 * ADVANCE_RATIO);
  await sameTill(all, code);

  await openTable(mia, "Mia", code, "slots");
  await bet(mia, 1);
  await expect(mia.getByTestId("outcome")).toBeVisible({ timeout: 25_000 });
  await sameTill(all, code);
  // the list at the edge says who won or lost how much, and both see the same
  const board = async (p: typeof mia) => p.getByTestId("board-row").evaluateAll((r) => r.map((x) => x.textContent));
  await expect.poll(async () => (await board(jonas)).join()).toBe((await board(mia)).join());
  await expect(mia.getByTestId("board-row")).toHaveCount(2);
  const net = (await state(mia)).day.rows[await me(mia)].net;
  await expect(jonas.getByTestId("board-row").filter({ hasText: "Mia" })).toHaveAttribute("data-net", String(net));

  // the line breaks while a bet is running: it is settled as usual and the figure is kept
  await openTable(jonas, "Jonas", code, "crabs");
  await bet(jonas, 0, 0);
  await expect.poll(async () => (await state(mia)).tables.find((t: { id: string }) => t.id === "crabs1").bets.length).toBe(1);
  const id = await me(jonas);
  await cutLine(jonas);
  await expect(jonas.getByText("Verbindung weg")).toBeVisible();
  await expect(jonas.getByText("Verbindung weg")).toBeHidden();
  expect(await me(jonas)).toBe(id);
  await sameTill(all, code);

  // a reload in the middle of the round leads straight back into the game
  await jonas.reload();
  await phase(jonas, "round", 40_000);
  expect(await me(jonas)).toBe(id);
  expect((await state(mia)).players).toHaveLength(2);
  await sameTill(all, code);
  await leaveAll(all);
});

test("geht der Kapitän, übernimmt die nächste Person; das Spiel räumt beim Verlassen auf", async ({ browser }) => {
  const mia = await person(browser, "Mia"), code = await codeOf(mia), jonas = await person(browser, "Jonas", code);
  await mia.getByRole("button", { name: "Spiel verlassen" }).click();
  await expect(jonas.getByTestId("start")).toBeVisible();
  await expect(mia.getByTestId("create")).toBeVisible();
  await mia.evaluate(() => { location.hash = "#/minigames"; });
  await expect(mia.locator(".absaufen")).toHaveCount(0);
  expect(await mia.evaluate(() => document.querySelectorAll("canvas").length)).toBeLessThan(3);
  await leaveAll([mia, jonas]);
});

test("ganze Fahrt über zwölf Runden mit Zahltag, Hafen, Beiboot und Finale", async ({ browser }) => {
  test.setTimeout(560_000); // two pages with the town, drawn without a graphics card
  const mia = await person(browser, "Mia"), code = await codeOf(mia), jonas = await person(browser, "Jonas", code), all = [mia, jonas];
  await harbour(all);
  await sail(all, code);
  for (let round = 1; round <= 12; round++) {
    await expect.poll(async () => (await state(mia)).round).toBe(round);
    const bill = (await state(mia)).bill as number;
    if (round === 2) { // the round is drawn by chance, but two simple tables always stand there: one of these four at least
      const drawn = (await state(mia)).tables.map((t: { game: string }) => t.game), [game, pick] = ([["slots"], ["helm", 0], ["roulette", 37], ["dice", 0]] as [string, number?][]).find(([g]) => drawn.includes(g))!;
      await openTable(mia, "Mia", code, game); await bet(mia, 0, pick); await expect(mia.getByTestId("outcome")).toBeVisible({ timeout: 25_000 });
    }
    await ctl("money", code, { to: bill + 500 });
    await ctl("time", code, { left: 0.5 });
    await Promise.all(all.map((p) => phase(p, "payday")));
    await Promise.all(all.map((p) => p.getByTestId("lever").click()));
    if (round === 12) break;
    await Promise.all(all.map((p) => phase(p, "harbour")));
    const s = await state(mia);
    expect(s.lastBill).toMatchObject({ paid: true, buoy: false, amount: bill, surplus: 500 });
    expect(s.bill).toBe(nextBill(bill, 500, round + 1));
    await expect(mia.getByTestId("day-stats")).toBeVisible(); // first the figures of the day, one line for everyone
    await expect(mia.getByTestId("day-person")).toHaveCount(2);
    await tap(mia, "day-next");
    await expect(mia.getByTestId("marks-from")).toBeVisible();
    await tap(mia, "marks-close"); // the ship's paper
    if (round === 1) { // shelf, crate, till; the goods arrive with the next round
      await ctl("marks", code, { n: 40 });
      await mia.keyboard.press("Tab"); await tap(mia, "tab-shop");
      await mia.getByTestId("offer-0").getByRole("button").click();
      await expect(mia.getByTestId("offer-0")).toHaveAttribute("data-state", "cart");
      const price = Number(await mia.getByTestId("offer-0").getAttribute("data-price"));
      await tap(mia, "checkout");
      await expect.poll(async () => (await state(jonas)).marks).toBe(40 - price);
      await tap(mia, "harbour-close");
    }
    await sail(all, code);
    await sameTill(all, code);
  }
  await Promise.all(all.map((p) => phase(p, "finale")));
  await Promise.all(all.map((p) => p.getByTestId("finale-pay").click()));
  await expect(mia.getByTestId("ending")).toHaveAttribute("data-ending", "saved");
  await expect(jonas.getByTestId("ending")).toHaveAttribute("data-ending", "saved");
  await mia.getByTestId("again").click();
  await expect(jonas.getByTestId("ready")).toBeVisible();
  await leaveAll(all);
});

test("alle vier Enden", async ({ browser }) => {
  test.setTimeout(400_000);
  const mia = await person(browser, "Mia"), code = await codeOf(mia), jonas = await person(browser, "Jonas", code), all = [mia, jonas];
  const again = async (money: number | "rich") => {
    await mia.getByTestId("again").click(); await phase(jonas, "lobby"); await harbour(all);
    await ctl("deal", code, { n: 12 }); await ctl("money", code, { to: money === "rich" ? Math.ceil((await ctl("state", code)).state.bill * RICH_RATIO) + 5000 : money }); await ctl("finale", code);
    await Promise.all(all.map((p) => phase(p, "finale")));
  };
  // without the last chance, which leaves the end to a wheel; friends.spec.ts turns it
  await mia.getByTestId("rules-edit").click(); await mia.getByTestId("rule-last").uncheck({ force: true }); await expect.poll(async () => (await state(mia)).rules.last).toBe(false); await mia.getByTestId("rules-done").click();
  await start(all, code);
  // sunk: the lifebuoy helps once, the second missed bill sinks the ship
  for (const last of [false, true]) {
    await ctl("money", code, { to: 0 }); await ctl("time", code, { left: 0.3 });
    await Promise.all(all.map((p) => phase(p, "payday")));
    await Promise.all(all.map((p) => p.getByTestId("lever").click()));
    if (last) break;
    await phase(mia, "harbour");
    expect((await state(mia)).lifebuoy).toBe(false);
    await sail(all, code);
  }
  await expect(mia.getByTestId("sinking")).toBeVisible();
  await expect(mia.getByTestId("ending")).toHaveAttribute("data-ending", "sunk");
  await again("rich");
  await Promise.all(all.map((p) => p.getByTestId("finale-pay").click()));
  await expect(mia.getByTestId("ending")).toHaveAttribute("data-ending", "rich");
  // secret: everybody is for the coin and it shows the wheel; otherwise "saved" with an empty till
  const seen = new Set<string>();
  for (let i = 0; i < 12 && !seen.has("secret"); i++) {
    await again(3000);
    await Promise.all(all.map((p) => p.getByTestId("finale-all").click()));
    await phase(mia, "coin");
    expect((await state(mia)).coin.result).toBeUndefined(); // nobody knows it while the coin flies
    await expect(mia.getByTestId("ending")).toBeVisible({ timeout: 25_000 });
    const s = await state(mia); seen.add(s.ending);
    expect(s.money).toBe(s.ending === "secret" ? 6000 : 0);
  }
  expect(seen.has("secret")).toBe(true);
  await leaveAll(all);
});
