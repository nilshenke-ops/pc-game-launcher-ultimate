// The folder: own figures appear after a round, the report holds what helps and nothing that gives anybody away. And the rubber fish.
import { expect, test } from "@playwright/test";
import { codeOf, ctl, errors, leaveAll, person, phase, state } from "./helpers";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Win = Window & { __absaufen: any };

test("Bordmappe: eigene Statistik nach der Runde, Bericht ohne Raumcode und Namen, Kugelfisch quietscht", async ({ browser }) => {
  test.setTimeout(150_000);
  const p = await person(browser, "Mia", "", { viewport: { width: 1000, height: 600 } }), code = await codeOf(p);
  const page = async (which: string) => { await p.evaluate((f) => (window as unknown as Win).__absaufen.setUi({ overlay: "book", folder: f }), which); };
  await page("stats"); await expect(p.getByTestId("career").locator("dl")).toHaveCount(0); await p.getByTestId("book-close").click();
  await p.getByTestId("start").click(); await phase(p, "harbour");
  // the fish lies on the pier; squeezed it goes flat for a moment and stays in the hand
  await p.waitForFunction(() => [...(window as unknown as Win).__absaufen.world.props.values()].some((x) => x.kind === "squeaky")); // it comes with the first positions from the server
  const fish = await p.evaluate(() => { const o = [...(window as unknown as Win).__absaufen.world.props.values()].find((x) => x.kind === "squeaky"); return { x: o.x, y: o.y, z: o.z }; });
  await ctl("put", code, { x: fish.x, y: 0.05, z: fish.z + 0.9 }); await p.waitForTimeout(800);
  const near = () => p.evaluate(() => { const w = (window as unknown as Win).__absaufen; for (const [id, o] of w.world.props) if (o.kind === "squeaky") w.world.net.send({ t: "interact", target: `prop:${id}` }); return w.ui().hand; });
  await expect.poll(near, { timeout: 10_000 }).toBe("squeaky");
  await p.evaluate(() => (window as unknown as Win).__absaufen.world.net.send({ t: "consume" }));
  await expect.poll(() => p.evaluate(() => [...(window as unknown as Win).__absaufen.world.props.values()].find((x) => x.kind === "squeaky").bite !== undefined)).toBe(true);
  await ctl("deal", code, { n: 1, game: "slots" }); await phase(p, "round", 30_000); await ctl("money", code, { to: 5000 });
  const t = await p.evaluate(() => { const t = (window as unknown as Win).__absaufen.world.level.tables.find((x: { game: string; vip?: boolean }) => x.game === "slots" && !x.vip); return { id: t.id, x: t.x, y: t.y, z: t.z }; });
  await ctl("put", code, { x: t.x, y: t.y + 0.05, z: t.z + 1.6 }); await p.waitForTimeout(700);
  // a game can give the stake back exactly; what counts here is a round that ends up or down
  await expect.poll(async () => { await p.evaluate((id) => (window as unknown as Win).__absaufen.world.net.send({ t: "bet", table: id, amount: 100 }), t.id); return (await state(p)).book.some((b: { net: number }) => b.net !== 0); }, { timeout: 40_000, intervals: [1500] }).toBe(true);
  await page("report"); await p.getByTestId("report-text").fill("Der Aufzug klemmt"); await p.locator("[data-testid=report] summary").click();
  const facts = await p.getByTestId("report-facts").textContent(); expect(facts).toContain("ABSAUFEN"); expect(facts).not.toContain(code); expect(facts).not.toContain("Mia"); expect(facts).not.toContain("://");
  const [file] = await Promise.all([p.waitForEvent("download"), p.getByTestId("report-save").click()]); expect(file.suggestedFilename()).toBe("absaufen-bericht.txt");
  await p.getByTestId("book-close").click(); // on payday the folder closes by itself after a while
  const bell = await p.evaluate(() => { const l = (window as unknown as Win).__absaufen.world.level; return { x: l.bell.x, y: l.bell.y, z: l.bell.z }; }); await ctl("put", code, { x: bell.x, y: bell.y + 0.05, z: bell.z + 1 }); await p.waitForTimeout(700);
  await p.evaluate(() => (window as unknown as Win).__absaufen.world.net.send({ t: "interact", target: "bell" })); await phase(p, "payday", 40_000);
  await page("stats"); await expect(p.getByTestId("career-slots")).toBeVisible();
  const career = await p.evaluate(() => JSON.parse(localStorage.getItem("pgl.absaufen.profile")!).career); expect(career.rounds).toBe(1); expect(career.games.slots[0]).toBeGreaterThan(0);
  expect(errors).toEqual([]); await leaveAll([p]);
});
