// The button for the way of a game: it changes the plate, the device and what the server plays, for everybody at the table.
import { expect, test } from "@playwright/test";
import { firstWay } from "../src/absaufen/shared/ways";
import { codeOf, ctl, errors, leaveAll, person, state } from "./helpers";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Win = Window & { __absaufen: any };

test("Spielarten: der Knopf schaltet um, alle sehen es, und gespielt wird genau diese Art", async ({ browser }) => {
  test.setTimeout(200_000);
  const a = await person(browser, "Mia"), code = await codeOf(a), b = await person(browser, "Ole", code); await b.getByTestId("ready").click(); await a.getByTestId("start").click();
  await expect.poll(async () => (await state(a)).phase).toBe("harbour"); await ctl("deal", code, { n: 4, game: "slots,plinko" }); await expect.poll(async () => (await state(a)).phase, { timeout: 30_000 }).toBe("round"); await ctl("money", code, { to: 50_000 });
  let n = 0; const table = async (game: string) => a.evaluate((g) => { const l = (window as unknown as Win).__absaufen.world.level; return l.tables.filter((t: { game: string; vip?: boolean }) => t.game === g).sort((x: { vip?: boolean }, y: { vip?: boolean }) => Number(!!x.vip) - Number(!!y.vip))[0] as { id: string; x: number; y: number; z: number; deck: number }; }, game);
  const tap = (id: string, key: string) => a.evaluate(([t, k, i]) => (window as unknown as Win).__absaufen.world.net.send({ t: "tap", table: t, b: k, i }), [id, key, ++n] as const);
  const see = async (p: typeof a, id: string) => (await state(p)).tables.find((t: { id: string }) => t.id === id);
  for (const game of ["slots", "plinko"]) {
    const t = await table(game); await ctl("put", code, { name: "Mia", x: t.x, y: t.y + 0.05, z: t.z + 2 }); await a.waitForTimeout(700);
    const seen: (number | undefined)[] = []; for (let i = 0; i < 3; i++) { const was = (await see(b, t.id)).desk?.way ?? firstWay(game as "slots" | "plinko", t.deck); await tap(t.id, "a3"); await expect.poll(async () => (await see(b, t.id)).desk?.way ?? was).not.toBe(was); seen.push((await see(b, t.id)).desk?.way); }
    expect(new Set(seen).size).toBe(t.deck ? 3 : 2);
    const way = (await see(b, t.id)).desk.way ?? 0; await expect.poll(async () => (await see(a, t.id)).desk?.way ?? 0, { message: "both see the same" }).toBe(way); await tap(t.id, "a1"); await expect.poll(async () => (await see(b, t.id)).state).not.toBe("idle"); expect((await see(b, t.id)).way ?? 0).toBe(way);
    await tap(t.id, "a3"); await a.waitForTimeout(500); expect((await see(b, t.id)).way ?? 0).toBe(way); // while a game runs nobody changes the rules
    await expect.poll(async () => (await see(b, t.id)).state, { timeout: 20_000 }).toBe("idle");
  }
  expect(errors).toEqual([]); await leaveAll([a, b]);
});
