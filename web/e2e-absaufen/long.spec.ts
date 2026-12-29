import { expect, test, type Page } from "@playwright/test";
import { nextBill } from "../src/absaufen/shared/balance";
import { alone, codeOf, ctl, errors, harbour, leaveAll, me, person, phase, sail, sameTill, start, state, tap } from "./helpers";

test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });
const SMALL = { viewport: { width: 640, height: 400 } };

/** Ends the running round with the bill paid and stands in the harbour again (or in the finale). */
async function payday(p: Page, code: string, extra: number) {
  const { bill, round } = await state(p);
  await ctl("money", code, { to: bill + extra }); await ctl("time", code, { left: 0.4 });
  await phase(p, "payday"); await p.getByTestId("lever").click();
  return { bill: bill as number, round: round as number };
}

test("allein: alle zwölf Runden bis ins Finale", async ({ browser }) => {
  test.setTimeout(420_000); // the town in the harbour takes the software renderer a little longer
  const p = await person(browser, "Mia", "", SMALL), code = await codeOf(p);
  await harbour([p]);
  expect((await state(p)).bill).toBe(640); // alone the first bill is smaller
  await sail([p], code);
  const sections = new Set<number>();
  for (let round = 1; round <= 12; round++) {
    await expect.poll(async () => (await state(p)).round).toBe(round);
    sections.add(await p.evaluate(() => (window as unknown as { __absaufen: { world: { map(): { section: number } } } }).__absaufen.world.map().section));
    const { bill } = await payday(p, code, 300);
    if (round === 12) break;
    await phase(p, "harbour");
    expect((await state(p)).bill).toBe(nextBill(bill, 300, round + 1));
    await tap(p, "day-next"); await tap(p, "marks-close");
    await sail([p], code); await sameTill([p], code);
  }
  expect(sections.size).toBe(4);
  await phase(p, "finale");
  await p.getByTestId("finale-pay").click();
  await expect(p.getByTestId("ending")).toBeVisible({ timeout: 25_000 });
  await leaveAll([p]);
});

test("Endlosfahrt: über Runde 15 hinaus, ohne Finale, auch nach einem Neuladen", async ({ browser }) => {
  test.setTimeout(520_000); // sixteen paydays with four seconds of confetti each
  const p = await person(browser, "Mia", "", SMALL), code = await codeOf(p);
  await tap(p, "rules-edit");
  await p.locator('label:has([data-testid="rule-endless"])').click();
  await tap(p, "rules-done");
  await expect.poll(async () => (await state(p)).rules.endless).toBe(true);
  await harbour([p]); await sail([p], code);
  for (let round = 1; round <= 16; round++) {
    await expect.poll(async () => (await state(p)).round).toBe(round);
    if (round === 13) {
      const id = await me(p), { bill } = await state(p);
      await p.reload(); await phase(p, "round", 40_000);
      expect(await me(p)).toBe(id); expect(await state(p)).toMatchObject({ round: 13, bill });
    }
    const { bill } = await payday(p, code, 100);
    await phase(p, "harbour");
    const s = await state(p);
    expect(s.bill).toBeGreaterThan(bill); expect(Number.isSafeInteger(s.bill)).toBe(true);
    if (round === 16) break;
    await tap(p, "day-next"); await tap(p, "marks-close");
    await sail([p], code);
  }
  await sameTill([p], code);
  await leaveAll([p]);
});

test("Kapitän: Nachkommen in der Runde, Hut weitergeben, Tür zu, jemanden entfernen", async ({ browser }) => {
  test.setTimeout(200_000);
  const mia = await person(browser, "Mia"), code = await codeOf(mia), jonas = await person(browser, "Jonas", code);
  await start([mia, jonas], code);
  // somebody joins while the round is running and plays at once
  const c = await browser.newContext({ locale: "de-DE", ...SMALL }); await alone(c); await c.addInitScript(() => { if (!localStorage.getItem("pgl.absaufen.settings")) localStorage.setItem("pgl.absaufen.settings", JSON.stringify({ filmSeen: true })); }); const ada = await c.newPage();
  await c.addInitScript(() => localStorage.setItem("pgl.absaufen.debug", "1"));
  await ada.goto(`/#/spiele/absaufen?raum=${code}`);
  await ada.getByTestId("name").fill("Ada"); await ada.getByTestId("join").click(); await ada.getByTestId("film-skip").click(); // with a crew the story film comes first
  await phase(ada, "round", 60_000);
  await expect.poll(async () => (await state(mia)).players.length).toBe(3);
  await sameTill([mia, jonas, ada], code);
  // Mia hands over the hat, Jonas locks the door and sends Ada off
  const menu = async (p: Page) => { await p.keyboard.press("Escape"); await tap(p, "set-crew"); };
  await menu(mia); await tap(mia, "crew-Jonas"); await tap(mia, "crew-captain");
  await expect.poll(async () => (await state(jonas)).players.find((x: { host: boolean }) => x.host).id).toBe(await me(jonas));
  await menu(jonas); await tap(jonas, "room-lock");
  await tap(jonas, "crew-Ada"); await tap(jonas, "crew-kick"); await tap(jonas, "crew-kick"); // asked once more
  await expect.poll(async () => (await state(jonas)).players.length).toBe(2);
  await expect(ada.getByTestId("name")).toBeVisible();
  // the door stays shut for her
  await ada.goto(`/#/spiele/absaufen?raum=${code}`); await ada.reload();
  await ada.getByTestId("name").fill("Ada"); await ada.getByTestId("join").click(); // turned away: no film
  await expect(ada.getByText(/hat dich aus diesem Raum entfernt|den Raum abgeschlossen/).first()).toBeVisible();
  expect((await state(jonas)).players.length).toBe(2);
  await leaveAll([mia, jonas, ada]);
});
