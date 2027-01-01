// Basketball with two real windows: both walk and jump themselves, the shot is held and let go, and whoever goes is replaced.
import { expect, test, type Page } from "@playwright/test";
import { HOOPS, type HoopMatch } from "../src/absaufen/shared/hoops";
import { COURTS } from "../src/absaufen/shared/sport";
import { codeOf, ctl, errors, leaveAll, person, phase, state } from "./helpers";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Win = Window & { __absaufen: any };
const match = async (p: Page) => ((await state(p)).sports ?? []).find((m: { sport: string }) => m.sport === "hoops") as HoopMatch | undefined, where = (p: Page) => p.evaluate(() => { const b = (window as unknown as Win).__absaufen.world.body; return { x: b.x, y: b.y, z: b.z }; });
async function board(p: Page, code: string, name: string) { const b = COURTS.hoops.board; await ctl("put", code, { x: b.x, y: 0, z: b.z + 1.7, name }); await p.waitForTimeout(700); await p.evaluate(() => (window as unknown as Win).__absaufen.world.look(0, 0)); await expect(p.getByText("Basketball", { exact: false }).first()).toBeVisible({ timeout: 15_000 }); await p.keyboard.press("KeyE"); await expect(p.getByTestId("sport-leave")).toBeVisible(); }
test("Basketball zu zweit: zwei Teams, laufen, werfen, treffen, und wer geht, wird ersetzt", async ({ browser }) => {
  test.setTimeout(170_000);
  const a = await person(browser, "Mia", "", { viewport: { width: 800, height: 450 } }), code = await codeOf(a), b = await person(browser, "Tom", code, { viewport: { width: 800, height: 450 } });
  await b.getByTestId("ready").click().catch(() => undefined); await a.getByTestId("start").click(); await Promise.all([phase(a, "harbour"), phase(b, "harbour")]);
  await board(a, code, "Mia"); await board(b, code, "Tom"); await expect.poll(async () => (await match(a))?.seats.map((s) => s.team).join()).toBe("0,1"); await a.getByTestId("hoop-size-1").click(); await a.getByTestId("sport-start").click();
  await Promise.all([a, b].map((p) => expect(p.getByTestId("hoop-play")).toBeVisible())); expect((await match(a))!.seats.every((s) => s.bot === undefined)).toBe(true); await expect(a.getByTestId("sport-start")).toHaveCount(0);
  // the own legs carry one, but not off the court
  const from = await where(b); await b.keyboard.down("KeyS"); await b.waitForTimeout(3500); await b.keyboard.up("KeyS"); const to = await where(b); expect(Math.hypot(to.x - from.x, to.z - from.z)).toBeGreaterThan(1.5); expect(Math.abs(to.z - HOOPS.z)).toBeLessThan(HOOPS.bz + 0.1);
  // after the ball, to the hoop, hold and let go in the green field
  await a.evaluate(() => { const w = (window as unknown as Win).__absaufen, down = new Set<string>(), key = (c: string, on: boolean) => { if (on === down.has(c)) return; if (on) down.add(c); else down.delete(c); window.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code: c, bubbles: true, cancelable: true })); }; let t0 = 0; setInterval(() => { const m = w.ui().state?.sports?.find((x: { sport: string }) => x.sport === "hoops"); if (m?.phase !== "play") return; const i = m.seats.findIndex((s: { pid: string }) => s.pid === w.ui().you), q = w.world.body, x = q.x - 27, z = q.z + 178.4, has = m.ball?.k === "held" && m.ball.by === i, t = w.world.serverNow(); if (has) { w.world.look(Math.atan2(x, z + 8.8), 0); if (t0) { if (t - t0 >= 0.4) { key("KeyE", false); t0 = 0; } } else if (Math.hypot(x, z + 8.8) < 2) { key("KeyW", false); key("KeyE", true); t0 = t; } else key("KeyW", true); } else { t0 = 0; key("KeyE", false); const o = w.world.sports.big?.ball.position; if (o) { w.world.look(Math.atan2(x - o.x, z - o.z), 0); key("KeyW", Math.hypot(x - o.x, z - o.z) > 0.5); } } }, 10); });
  await expect.poll(async () => (await match(b))!.points[0], { timeout: 80_000 }).toBeGreaterThan(0); await expect(b.getByTestId("sport-score")).toContainText(String((await match(b))!.points[0]));
  await b.keyboard.press("Escape"); await b.getByTestId("menu-sport").click(); // the mouse is caught while one plays: Esc opens the menu
  await expect(b.getByTestId("hoop-play")).toHaveCount(0); await expect.poll(async () => (await match(a))!.seats.filter((s) => s.bot !== undefined).length).toBe(1); await expect(a.getByTestId("hoop-play")).toBeVisible();
  await a.keyboard.press("Escape"); await a.getByTestId("menu-sport").click(); await expect.poll(() => match(a)).toBeUndefined(); expect(errors).toEqual([]); await leaveAll([a, b]);
});
