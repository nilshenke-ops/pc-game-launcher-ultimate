import { expect, test } from "@playwright/test";
import { bet, codeOf, errors, leaveAll, look, openTable, person, sameTill, start, state } from "./helpers";

test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });

test("schlechtes Netz: 150 ms Umweg und 2 % Verlust", async ({ browser }) => {
  const mia = await person(browser, "Mia", "", { line: "bad" }), code = await codeOf(mia), jonas = await person(browser, "Jonas", code, { line: "bad" }), all = [mia, jonas];
  await start(all, code, "slots,crabs");
  // walk around for ten seconds: the own figure reacts at once and is hardly ever pulled back
  const pos = () => mia.evaluate(() => { const w = (window as unknown as { __absaufen: { world: { body: { x: number; z: number }; stats(): { corrections: number } } } }).__absaufen.world; return { x: w.body.x, z: w.body.z, n: w.stats().corrections }; });
  const a = await pos();
  await look(mia, 0.6);
  await mia.keyboard.down("w");
  await mia.waitForTimeout(150);
  const b = await pos();
  expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeGreaterThan(0.05); // no waiting for the server
  for (let i = 0; i < 8; i++) { await look(mia, 0.6 + i * 0.9); await mia.waitForTimeout(1000); }
  await mia.keyboard.up("w");
  const c = await pos();
  console.log("Korrekturen in 8 s:", c.n - a.n, "Umlaufzeit:", await mia.evaluate(() => Math.round((window as unknown as { __absaufen: { world: { net: { rtt: number } } } }).__absaufen.world.net.rtt)), "ms");
  expect(c.n - a.n).toBeLessThan(25);
  await openTable(mia, "Mia", code, "slots"); await bet(mia, 1);
  await openTable(jonas, "Jonas", code, "crabs"); await bet(jonas, 0, 1);
  await expect(mia.getByTestId("outcome")).toBeVisible({ timeout: 25_000 });
  await expect(jonas.getByTestId("outcome")).toBeVisible({ timeout: 30_000 });
  await sameTill(all, code);
  expect((await state(mia)).players.every((p: { asleep: boolean }) => !p.asleep)).toBe(true);
  await leaveAll(all);
});
