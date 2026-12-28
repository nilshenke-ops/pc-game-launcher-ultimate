import { expect, test, type Page } from "@playwright/test";
import { alone, bet, codeOf, ctl, cutLine, errors, leaveAll, me, openTable, person, phase, sameTill, start, state, tap, till } from "./helpers";

test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });
const NAMES = ["Mia", "Jonas", "Ada", "Bo", "Cem", "Dora"];

test("sechs Personen: gemeinsame Kasse, zweimal ALLES, Abbruch, Zahltag", async ({ browser }) => {
  test.setTimeout(900_000); // six 3D pages on one computer without a graphics chip run at a few pictures a second
  const size = { viewport: { width: 480, height: 320 } }, tiny = { ...size, plain: true, frames: 4 };
  const all: Page[] = [await person(browser, NAMES[0], "", tiny)], code = await codeOf(all[0]);
  for (const n of NAMES.slice(1)) all.push(await person(browser, n, code, tiny));
  // the room is full now
  const extra = await browser.newContext(size); await alone(extra); await extra.addInitScript(() => { if (!localStorage.getItem("pgl.absaufen.settings")) localStorage.setItem("pgl.absaufen.settings", JSON.stringify({ filmSeen: true })); }); const seventh = await extra.newPage();
  await seventh.goto(`/#/spiele/absaufen?raum=${code}`);
  await seventh.getByTestId("name").fill("Zu viel"); await seventh.getByTestId("join").click(); await seventh.getByTestId("film-skip").click(); // with a crew the story film comes first
  await expect(seventh.getByText("schon zu sechst")).toBeVisible();
  await extra.close();

  await start(all, code, "slots,crabs,dice");
  const s = await state(all[5]);
  expect(s.players).toHaveLength(6);
  expect(s.bill).toBe(920); // 800 × 1.15 for a crew of 4 to 6
  await sameTill(all, code);

  // two people bet everything at the same moment: the first one counts, the other one is too late
  await openTable(all[1], NAMES[1], code, "dice"); await openTable(all[2], NAMES[2], code, "crabs");
  const pair = [all[1], all[2]];
  for (const p of pair) {
    await p.evaluate(() => { const w = window as unknown as { heard: string[] }; w.heard = []; new MutationObserver(() => w.heard.push(...[...document.querySelectorAll(".ab-notes li")].map((e) => e.textContent ?? ""))).observe(document.body, { childList: true, subtree: true }); });
    await tap(p, "pick-0"); await tap(p, "chip-all"); await tap(p, "place"); await expect(p.getByTestId("place")).toContainText("Wirklich alles?");
  }
  await Promise.all(pair.map((p) => p.evaluate(() => (document.querySelector("[data-testid=place]") as HTMLElement).click())));
  await expect.poll(async () => (await Promise.all(pair.map((p) => p.evaluate(() => (window as unknown as { heard: string[] }).heard.some((x) => /Zu spät, die Kasse ist leer|So viel ist nicht in der Kasse/.test(x)))))).filter(Boolean).length).toBe(1);
  await sameTill(all, code);

  // one person drops out and comes back as the same figure while the others keep playing
  await ctl("money", code, { to: 3000 });
  const id = await me(all[4]);
  await openTable(all[0], NAMES[0], code, "slots"); await bet(all[0], 2);
  // the result stays for a few seconds only, so watch for it while the others drop out and reload
  const outcome = expect(all[0].getByTestId("outcome")).toBeVisible({ timeout: 90_000 });
  await cutLine(all[4]);
  await expect.poll(() => me(all[4])).toBe(id);
  await all[5].reload(); await phase(all[5], "round", 120_000);
  await outcome;
  await sameTill(all, code);
  expect((await state(all[3])).players).toHaveLength(6);

  await ctl("money", code, { to: 5000 }); await ctl("time", code, { left: 0.5 });
  await Promise.all(all.map((p) => phase(p, "payday", 90_000)));
  await Promise.all(all.map((p) => p.getByTestId("lever").click()));
  await Promise.all(all.map((p) => phase(p, "harbour", 90_000)));
  await sameTill(all, code);
  expect(await till(all[0])).toBe(5000 - 920);
  await leaveAll(all);
});
