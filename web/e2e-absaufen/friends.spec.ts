// The cards on the quay, the shop for bets, the parlour for duels, the last chance and the cups at the end, with real browsers.
import { expect, test, type Page } from "@playwright/test";
import { codeOf, ctl, errors, harbour, leaveAll, me, person, phase, state } from "./helpers";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Win = Window & { __absaufen: any };
const use = (p: Page) => p.evaluate(() => (window as unknown as Win).__absaufen.world.action("use")), turn = (p: Page, yaw: number) => p.evaluate((y) => (window as unknown as Win).__absaufen.world.look(y, 0), yaw);
const shop = async (p: Page, code: string, name: string, x: number, z: number, id: string) => { await ctl("put", code, { name, x, y: 0, z }); await turn(p, 0); await expect(p.locator(`[data-testid="prompt"][data-kind="spice"][data-id="${id}"]`)).toBeVisible({ timeout: 20_000 }); await use(p); };

test("Karten, Geheimwette und Duell zu zweit: jeder sieht nur die eigenen Geheimnisse, abends wird aufgedeckt", async ({ browser }) => {
  test.setTimeout(300_000);
  const a = await person(browser, "Mia"), code = await codeOf(a), b = await person(browser, "Ole", code); await harbour([a, b]); const ole = await me(b);
  // the cards: both vote for the same one
  for (const p of [a, b]) { await p.getByTestId("cards-open").click(); await p.getByTestId("card-1").click(); await expect(p.getByTestId("card-1")).toHaveAttribute("aria-pressed", "true"); await p.getByTestId("spice-done").click(); }
  const rule = (await state(a)).crazy.cards[1];
  // the shop for bets
  await shop(a, code, "Mia", 39, -29.1, "bets"); await expect(a.getByTestId("purse")).toHaveAttribute("data-n", "5"); await a.getByTestId(`tip-${ole}`).click(); await a.getByTestId("stake-2").click(); await a.getByTestId("tip-place").click(); await expect(a.getByTestId("tip-mine")).toContainText("Ole"); await expect(a.getByTestId("purse")).toHaveAttribute("data-n", "3"); await a.getByTestId("spice-close").click();
  expect(JSON.stringify(await state(b))).not.toContain('"who"'); expect((await state(b)).tip.in).toHaveLength(1); expect(await b.evaluate(() => (window as unknown as Win).__absaufen.ui().mine.tip ?? null)).toBeNull();
  // the duel: Mia challenges, Ole accepts at the counter, both roll until somebody has two points
  await shop(a, code, "Mia", -15.2, -29.3, "duel"); await a.getByTestId("duel-dice").click(); await a.getByTestId("duel-open").click(); await expect(a.getByTestId("duel-wait")).toBeVisible(); await shop(b, code, "Ole", -14.4, -29.3, "duel"); await b.getByTestId("duel-join").click();
  await expect(a.getByTestId("duel")).toHaveAttribute("data-kind", "dice"); await expect(a.getByTestId("duel-wait")).toHaveCount(0);
  await expect.poll(async () => { for (const p of [a, b]) await use(p); return (await state(a)).duel?.phase ?? "over"; }, { timeout: 120_000, intervals: [700] }).toBe("over");
  const s = await state(a); expect(Object.values(s.pearls as Record<string, number>).sort()).toEqual(s.champ === ole ? [2, 6] : [4, 4]);
  // the round: the rule of the card holds, everybody has a secret
  await Promise.all([a, b].map((p) => p.evaluate(() => (window as unknown as Win).__absaufen.world.net.send({ t: "boat", on: true })))); await Promise.all([a, b].map((p) => phase(p, "round", 60_000))); await expect(a.getByTestId("crazy")).toHaveAttribute("data-rule", rule); await expect(b.getByTestId("spy")).toBeVisible();
  await ctl("money", code, { to: 5000 }); await ctl("time", code, { left: 0.3 }); await phase(a, "payday"); await Promise.all([a, b].map((p) => p.getByTestId("lever").click())); await phase(a, "harbour", 30_000);
  await expect(a.getByTestId("reveal")).toContainText("Mia wettete 2 Perlen auf Ole"); await expect(b.getByTestId("reveal").locator("li")).toHaveCount(3);
  expect(errors).toEqual([]); await leaveAll([a, b]);
});
test("Letzte Chance und Pokale: ein Dreh, dann Hafen oder Untergang mit Siegerehrung, auch am Handy", async ({ browser }) => {
  test.setTimeout(300_000);
  const a = await person(browser, "Mia", "", { viewport: { width: 740, height: 360 }, hasTouch: true, isMobile: true }), code = await codeOf(a); await harbour([a]); await ctl("deal", code, { n: 1 }); await phase(a, "round");
  await ctl("buoy", code); await ctl("money", code, { to: 0 }); await ctl("time", code, { left: 0.3 }); await phase(a, "payday"); await a.getByTestId("lever").click();
  await expect(a.getByTestId("last")).toHaveAttribute("data-chance", "5"); await expect(a.getByTestId("last-pull")).toBeInViewport(); await a.getByTestId("last-pull").click();
  await expect(a.getByTestId("last")).toHaveAttribute("data-won", /true|false/, { timeout: 30_000 }); const won = (await state(a)).last.won; expect(won).toBe((await state(a)).last.stop < 0.05);
  if (won) { await phase(a, "harbour", 30_000); await ctl("result", code, { e: "sunk" }); }
  await phase(a, "result", 40_000); await a.getByTestId("balance").click(); await expect(a.getByTestId("prizes").locator("li").first()).toBeVisible(); expect((await state(a)).prizes.length).toBeGreaterThan(0);
  expect(errors).toEqual([]); await leaveAll([a]);
});
