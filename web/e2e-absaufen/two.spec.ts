import { expect, test } from "@playwright/test";
import { bet, codeOf, ctl, cutLine, errors, leaveAll, me, openTable, person, phase, sameTill, start, state, till } from "./helpers";

test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });

test("zwei Personen: beitreten, setzen, Verbindung verlieren, zurückkommen, neu laden", async ({ browser }) => {
  const mia = await person(browser, "Mia"), code = await codeOf(mia);
  expect(code).toMatch(/^[A-HJKMNP-Z2-9]{5}$/);
  const jonas = await person(browser, "Jonas", code), all = [mia, jonas];
  await start(all, code);
  expect(await till(mia)).toBe(480); // 60 % of the first bill
  await sameTill(all, code);

  await openTable(mia, "Mia", code, "slots");
  await bet(mia, "50");
  await expect(mia.getByTestId("outcome")).toBeVisible({ timeout: 25_000 });
  await sameTill(all, code);

  // the line breaks while a bet is running: it is settled as usual and the figure is kept
  await openTable(jonas, "Jonas", code, "crabs");
  await bet(jonas, "10", 0);
  await expect.poll(async () => (await state(mia)).tables.find((t: { id: string }) => t.id === "crabs").bets.length).toBe(1);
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

test("ganze Fahrt über acht Runden mit Zahltag, Laden und Finale", async ({ browser }) => {
  const mia = await person(browser, "Mia"), code = await codeOf(mia), jonas = await person(browser, "Jonas", code), all = [mia, jonas];
  await start(all, code);
  for (let round = 1; round <= 8; round++) {
    await expect.poll(async () => (await state(mia)).round).toBe(round);
    const bill = (await state(mia)).bill as number;
    if (round === 2) { await openTable(mia, "Mia", code, "dice"); await bet(mia, "10", 0); await expect(mia.getByTestId("outcome")).toBeVisible({ timeout: 25_000 }); }
    await ctl("money", code, { to: bill + 500 });
    await ctl("time", code, { left: 0.5 });
    await Promise.all(all.map((p) => phase(p, "payday")));
    await Promise.all(all.map((p) => p.getByTestId("lever").click()));
    if (round === 8) break;
    await Promise.all(all.map((p) => phase(p, "shop")));
    expect((await state(mia)).lastBill).toEqual({ paid: true, buoy: false, amount: bill });
    expect((await state(mia)).marks).toBeGreaterThanOrEqual(2);
    if (round === 1) { await mia.locator('[data-testid^="buy-"]:enabled').first().click(); await expect.poll(async () => (await state(jonas)).players.find((p: { name: string }) => p.name === "Mia").items.length).toBe(1); }
    await Promise.all(all.map((p) => p.getByTestId("shop-done").click()));
    await phase(mia, "briefing");
    await ctl("phase", code, { left: 0 });
    await Promise.all(all.map((p) => phase(p, "round")));
    await sameTill(all, code);
  }
  await Promise.all(all.map((p) => phase(p, "finale")));
  await ctl("phase", code, { left: 0.5 });
  await expect(mia.getByTestId("ending")).toHaveAttribute("data-ending", "saved");
  await expect(jonas.getByTestId("ending")).toHaveAttribute("data-ending", "saved");
  await mia.getByTestId("again").click();
  await expect(jonas.getByTestId("ready")).toBeVisible();
  await leaveAll(all);
});

test("alle vier Enden", async ({ browser }) => {
  const mia = await person(browser, "Mia"), code = await codeOf(mia), jonas = await person(browser, "Jonas", code), all = [mia, jonas];
  const again = async () => { await mia.getByTestId("again").click(); await phase(jonas, "lobby"); await start(all, code); };
  await start(all, code);
  // sunk: the lifebuoy helps once, the second missed bill sinks the ship
  for (const last of [false, true]) {
    await ctl("money", code, { to: 0 }); await ctl("time", code, { left: 0.3 });
    await Promise.all(all.map((p) => phase(p, "payday")));
    await Promise.all(all.map((p) => p.getByTestId("lever").click()));
    if (last) break;
    await phase(mia, "shop");
    expect((await state(mia)).lifebuoy).toBe(false);
    await Promise.all(all.map((p) => p.getByTestId("shop-done").click()));
    await phase(mia, "briefing"); await ctl("phase", code, { left: 0 }); await phase(mia, "round");
  }
  await expect(mia.getByTestId("ending")).toHaveAttribute("data-ending", "sunk");
  // rich: more than 10,000 after the last bill
  await again(); await ctl("money", code, { to: 12_000 }); await ctl("finale", code); await phase(mia, "finale"); await ctl("phase", code, { left: 0.3 });
  await expect(mia.getByTestId("ending")).toHaveAttribute("data-ending", "rich");
  // secret (everybody bets everything and wins, otherwise "saved" with an empty till)
  const seen = new Set<string>();
  for (let i = 0; i < 14 && !seen.has("secret"); i++) {
    await again(); await ctl("money", code, { to: 3000 }); await ctl("finale", code);
    await Promise.all(all.map((p) => p.getByTestId("finale-all").click()));
    await expect(mia.getByTestId("ending")).toBeVisible({ timeout: 12_000 });
    const s = await state(mia); seen.add(s.ending);
    expect(s.money).toBe(s.ending === "secret" ? 6000 : 0);
  }
  expect(seen.has("secret")).toBe(true);
  await leaveAll(all);
});
