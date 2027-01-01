// Finding things with a real window: a star, a balloon trip over the map, the three rune stones, the telescope and the flight from the summit.
import { expect, test } from "@playwright/test";
import { BALLOONS, CAVE, MOUNT, RUNES, SCOPES, STARS } from "../src/absaufen/shared/explore";
import { codeOf, ctl, errors, leaveAll, person, phase, state } from "./helpers";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Win = Window & { __absaufen: any };
test("Entdecken: Stern, Ballonreise über die Karte, Runen und Höhle, Fernrohr, Gleitschirm", async ({ browser }) => {
  test.setTimeout(170_000);
  const p = await person(browser, "Mia", "", { viewport: { width: 900, height: 520 } }), code = await codeOf(p); await p.getByTestId("start").click(); await phase(p, "harbour");
  const at = async (x: number, z: number, y = 0, yaw = 0) => { await ctl("put", code, { x, y, z }); await p.waitForTimeout(600); await p.evaluate((a) => (window as unknown as Win).__absaufen.world.look(a, 0), yaw); }, where = () => p.evaluate(() => { const b = (window as unknown as Win).__absaufen.world.body; return { x: b.x, y: b.y, z: b.z }; }), finds = async () => (await state(p)).explore;
  const press = async (text: string) => { await expect(p.getByText(text, { exact: false }).first()).toBeVisible({ timeout: 15_000 }); await p.keyboard.press("KeyE"); };
  await at(STARS[0][0], STARS[0][1] - 0.4); await expect.poll(async () => (await finds()).stars).toEqual([0]);
  // the first station is known as soon as one stands there; the one in the wood has to be found first
  await at(BALLOONS[4][0], BALLOONS[4][1] + 2); await expect.poll(async () => (await finds()).fly).toEqual([4]); await at(BALLOONS[0][0], BALLOONS[0][1] + 2); await press("Ballon"); await expect(p.getByTestId("finds")).toContainText(`1/${STARS.length}`); await p.getByTestId("area-5").click(); await expect(p.getByTestId("fly-1")).toHaveCount(0); await p.waitForTimeout(900); await p.getByTestId("fly-4").click(); await expect.poll(async () => Math.hypot((await where()).x - BALLOONS[4][0], (await where()).z - BALLOONS[4][1]), { timeout: 15_000 }).toBeLessThan(3.5); await expect(p.getByTestId("town-map")).toHaveCount(0);
  for (const [i, [x, z]] of RUNES.entries()) { await at(x, z + 1.3); await press("Runenstein"); await expect.poll(async () => (await finds()).runes.length).toBe(i + 1); } expect((await finds()).open).toBe(true);
  await at(CAVE.chest[0], CAVE.chest[1] + 1.1); await press("Truhe"); await expect.poll(async () => (await finds()).chests).toEqual([1]);
  await at(SCOPES[2][0], SCOPES[2][1] - 1.1, 22, Math.PI); await press("Fernrohr"); await expect(p.locator(".ab-scope")).toHaveCount(1); await press("loslassen"); await expect(p.locator(".ab-scope")).toHaveCount(0);
  await at(MOUNT.glide.x, MOUNT.glide.z - 1, 22, Math.PI); await press("Gleitschirm"); await expect.poll(async () => { const b = await where(); return b.z > -345 && b.y > 5; }, { timeout: 25_000 }).toBe(true); expect(errors).toEqual([]); await leaveAll([p]);
});
