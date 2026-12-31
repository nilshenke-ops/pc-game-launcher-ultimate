// The fair and the cable car in real browsers: the tower lifts somebody up and sets them down softly, the cabin goes to the fair, and the other one sees it.
import { expect, test } from "@playwright/test";
import { codeOf, ctl, errors, harbour, leaveAll, person, state } from "./helpers";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Win = Window & { __absaufen: any };

test("Rummelplatz zu zweit: der Turm hebt einen hoch und setzt sanft ab, die Seilbahn fährt bis zum Rummel", async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await person(browser, "Mia"), code = await codeOf(a), b = await person(browser, "Ole", code); await harbour([a, b]);
  const put = (name: string, x: number, y: number, z: number) => ctl("put", code, { name, x, y, z });
  const look = (p: typeof a) => p.evaluate(() => { const w = (window as unknown as Win).__absaufen.world, r = w.stage.fair.rides as { position: { x: number; y: number; z: number } }[], at = (i: number) => ({ x: r[i].position.x, y: r[i].position.y, z: r[i].position.z }); return { ...w.position() as { x: number; y: number; z: number }, tower: at(8), car: at(9) }; });
  // the tower: on while it waits below, then all the way up
  await expect.poll(async () => { const l = await look(a); if (l.tower.y < 0.4) await put("Mia", l.tower.x + 1.1, 0.35, l.tower.z + 1.1); await a.waitForTimeout(700); return (await look(a)).y > 0.6 && (await look(a)).y - (await look(a)).tower.y < 1; }, { timeout: 60_000 }).toBe(true);
  await expect.poll(async () => (await look(a)).y, { timeout: 40_000 }).toBeGreaterThan(13);
  await expect.poll(() => b.evaluate(() => { const w = (window as unknown as Win).__absaufen.world; return ([...w.remotes.values()][0] as { y: number }).y; }), { timeout: 10_000 }).toBeGreaterThan(5);
  await expect.poll(async () => { const l = await look(a); return l.y < 0.8 && Math.abs(l.x - l.tower.x) < 1.8; }, { timeout: 40_000 }).toBe(true);
  expect((await state(a)).players.find((p: { name: string }) => p.name === "Mia").hp ?? 100).toBe(100);
  // the cable car: in at the quay, out at the fair
  await expect.poll(async () => { const l = await look(b); if (l.car.z > 8.2) await put("Ole", l.car.x, 0.35, l.car.z); await b.waitForTimeout(700); return (await look(b)).y > 2; }, { timeout: 90_000 }).toBe(true);
  await expect.poll(async () => (await look(b)).z, { timeout: 60_000 }).toBeLessThan(-55); expect(Math.abs((await look(b)).y)).toBeLessThan(1.5);
  expect(errors).toEqual([]); await leaveAll([a, b]);
});
test("Fahrpark: die Achterbahn nimmt einen bis ganz oben mit, die Karte zeigt Stadt und Park", async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await person(browser, "Mia"), code = await codeOf(a); await harbour([a]);
  const look = () => a.evaluate(() => { const w = (window as unknown as Win).__absaufen.world, r = w.stage.fair.rides[12].position, b = w.body; return { x: r.x, y: r.y, z: r.z, me: { x: b.x, y: b.y, z: b.z } }; });
  await ctl("put", code, { name: "Mia", x: -27, y: 0.3, z: -98 }); await expect.poll(async () => { const l = await look(); if (l.y < 0.35 && Math.abs(l.x + 24.75) < 0.05) await ctl("put", code, { name: "Mia", x: l.x, y: 0.31, z: l.z }); await a.waitForTimeout(500); const n = await look(); return n.me.y > 1 && Math.hypot(n.x - n.me.x, n.z - n.me.z) < 3; }, { timeout: 120_000 }).toBe(true);
  await expect.poll(async () => (await look()).me.y, { timeout: 40_000 }).toBeGreaterThan(12); await expect.poll(async () => { const l = await look(); return l.me.y < 0.5 && Math.abs(l.me.z + 100) < 0.6; }, { timeout: 80_000 }).toBe(true);
  await a.getByTestId("town").click(); await expect(a.getByTestId("map-you")).toBeInViewport(); await a.getByTestId("area-0").click(); await expect(a.getByTestId("map-you")).not.toBeInViewport(); await a.getByTestId("book-close").click(); await expect(a.getByTestId("town-map")).toHaveCount(0);
  expect(errors).toEqual([]); await leaveAll([a]);
});
test("Auto zu zweit: kaufen, einsteigen, losfahren, beide kommen zusammen an und steigen aus", async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await person(browser, "Mia"), code = await codeOf(a), b = await person(browser, "Ole", code); await harbour([a, b]); await ctl("marks", code, { n: 30 });
  const put = (name: string, x: number, z: number) => ctl("put", code, { name, x, y: 0, z }), use = (p: typeof a) => p.evaluate(() => (window as unknown as Win).__absaufen.world.action("use")), car = async () => (await state(a)).vehicles?.[0];
  await put("Mia", 37.6, -16.4); await a.evaluate(() => (window as unknown as Win).__absaufen.world.look(0)); await expect(a.getByText(/Auto.*9/).first()).toBeVisible(); await expect.poll(async () => { await use(a); return !!(await car()); }).toBe(true); expect((await state(a)).marks).toBe(21);
  const v = await car(); await put("Mia", v.x, v.z + 1.7); await expect(a.getByText("Auto fahren")).toBeVisible(); await use(a); await expect.poll(async () => (await car()).crew.length).toBe(1);
  await put("Ole", v.x, v.z + 2); await b.evaluate(() => (window as unknown as Win).__absaufen.world.look(0)); await expect(b.getByText("Mitfahren")).toBeVisible(); await use(b); await expect.poll(async () => (await car()).crew.length).toBe(2);
  const at = (p: typeof a) => p.evaluate(() => { const b = (window as unknown as Win).__absaufen.world.body; return { x: b.x as number, z: b.z as number }; }), from = await at(a);
  await a.keyboard.down("w"); await expect.poll(async () => { const q = await at(a); return Math.hypot(q.x - from.x, q.z - from.z); }).toBeGreaterThan(5); await a.keyboard.up("w"); await a.waitForTimeout(2500);
  await expect.poll(async () => { const p = await at(a), q = await at(b); return Math.hypot(p.x - q.x, p.z - q.z); }).toBeLessThan(1.2); await use(b); await use(a); await expect.poll(async () => (await car()).crew.length).toBe(0); expect(errors).toEqual([]); await leaveAll([a, b]);
});
