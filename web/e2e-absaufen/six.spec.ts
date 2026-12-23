import { expect, test, type Page } from "@playwright/test";
import { bet, codeOf, ctl, cutLine, errors, leaveAll, me, openTable, person, phase, sameTill, start, state, till } from "./helpers";

test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });
const NAMES = ["Mia", "Jonas", "Ada", "Bo", "Cem", "Dora"];

test("sechs Personen: gemeinsame Kasse, zweimal ALLES, Abbruch, Zahltag", async ({ browser }) => {
  test.setTimeout(280_000);
  const tiny = { viewport: { width: 480, height: 320 } };
  const all: Page[] = [await person(browser, NAMES[0], "", tiny)], code = await codeOf(all[0]);
  for (const n of NAMES.slice(1)) all.push(await person(browser, n, code, tiny));
  // the room is full now
  const extra = await browser.newContext(tiny), seventh = await extra.newPage();
  await seventh.goto(`/#/spiele/absaufen?raum=${code}`);
  await seventh.getByTestId("name").fill("Zu viel"); await seventh.getByTestId("join").click();
  await expect(seventh.getByText("schon zu sechst")).toBeVisible();
  await extra.close();

  await start(all, code, "slots,crabs,dice");
  const s = await state(all[5]);
  expect(s.players).toHaveLength(6);
  expect(s.bill).toBe(920); // 800 × 1.15 for a crew of 4 to 6
  await sameTill(all, code);

  // two people bet everything at the same moment: the first one counts, the other one is too late
  await openTable(all[1], NAMES[1], code, "dice"); await openTable(all[2], NAMES[2], code, "crabs");
  for (const p of [all[1], all[2]]) { await p.getByTestId("pick-0").click(); await p.getByTestId("chip-all").click(); await p.getByTestId("place").click(); }
  await Promise.all([all[1], all[2]].map((p) => p.getByTestId("place").click().catch(() => {})));
  await expect.poll(async () => { const t = (await ctl("state", code)).state.tables as { bets: unknown[] }[]; return t.reduce((n, x) => n + x.bets.length, 0); }).toBe(1);
  await expect.poll(async () => (await Promise.all([all[1], all[2]].map((p) => p.getByText(/Zu spät, die Kasse ist leer|nichts in der Kasse|Kasse ist leer/).count()))).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
  expect((await ctl("state", code)).state.money).toBe(0);
  await sameTill(all, code);

  // one person drops out and comes back as the same figure while the others keep playing
  await ctl("money", code, { to: 3000 });
  const id = await me(all[4]);
  await openTable(all[0], NAMES[0], code, "slots"); await bet(all[0], 2);
  // the result stays for a few seconds only, so watch for it while the others drop out and reload
  const outcome = expect(all[0].getByTestId("outcome")).toBeVisible({ timeout: 40_000 });
  await cutLine(all[4]);
  await expect.poll(() => me(all[4])).toBe(id);
  await all[5].reload(); await phase(all[5], "round", 60_000);
  await outcome;
  await sameTill(all, code);
  expect((await state(all[3])).players).toHaveLength(6);

  await ctl("money", code, { to: 5000 }); await ctl("time", code, { left: 0.5 });
  await Promise.all(all.map((p) => phase(p, "payday", 40_000)));
  await Promise.all(all.map((p) => p.getByTestId("lever").click()));
  await Promise.all(all.map((p) => phase(p, "harbour", 40_000)));
  await sameTill(all, code);
  expect(await till(all[0])).toBe(5000 - 920);
  await leaveAll(all);
});
