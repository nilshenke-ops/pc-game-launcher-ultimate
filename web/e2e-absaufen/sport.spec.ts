// The sports ground with real windows: a whole match of can throwing with the mouse, tennis between two people, and leaving again.
import { expect, test, type Page } from "@playwright/test";
import { COURTS, type SportId } from "../src/absaufen/shared/sport";
import { codeOf, ctl, errors, leaveAll, person, phase, state } from "./helpers";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Win = Window & { __absaufen: any };
type Seat = { pid: string; bot?: number; tries: number[]; score: number };
const match = async (p: Page, k: SportId) => ((await state(p)).sports ?? []).find((m: { sport: string }) => m.sport === k) as { phase: string; seats: Seat[]; ball?: { by: number; land: [number, number, number] } } | undefined;
async function board(p: Page, code: string, k: SportId, name?: string) {
  await ctl("put", code, { x: COURTS[k].board.x, y: 0, z: COURTS[k].board.z + 1.7, ...(name ? { name } : {}) }); await p.waitForTimeout(700);
  await p.evaluate(() => (window as unknown as Win).__absaufen.world.look(0, 0)); await expect(p.getByText("spielen", { exact: false }).first()).toBeVisible({ timeout: 15_000 });
  await p.keyboard.press("KeyE"); await expect(p.getByTestId("sport-start").or(p.getByTestId("sport-leave")).first()).toBeVisible();
}
test("Dosenwerfen: Tafel, neun Würfe mit der Maus, Ergebnis, noch einmal und aufhören", async ({ browser }) => {
  test.setTimeout(150_000);
  const p = await person(browser, "Mia", "", { viewport: { width: 1000, height: 600 } }), code = await codeOf(p); await p.getByTestId("start").click(); await phase(p, "harbour");
  await board(p, code, "cans"); await p.getByTestId("sport-level-0").click(); await expect(p.getByTestId("sport-level-0")).toHaveAttribute("aria-checked", "true"); await p.getByTestId("sport-start").click();
  await expect(p.getByTestId("sport-play")).toBeVisible(); expect((await match(p, "cans"))!.seats.some((s) => s.bot !== undefined)).toBe(true);
  for (let i = 0; i < 9 && (await match(p, "cans"))?.phase === "play"; i++) {
    const own = async () => (await match(p, "cans"))!.seats[0].tries.length, was = await own(); if (was >= 9 || (await p.getByTestId("sport-play").count()) === 0) break;
    await expect(async () => { if ((await own()) > was) return; await p.evaluate((k) => (window as unknown as Win).__absaufen.world.look([0, 0.05, -0.05][k % 3], -0.08), i); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(800); expect(await own()).toBeGreaterThan(was); }).toPass({ timeout: 15_000 });
  }
  await expect.poll(async () => (await match(p, "cans"))?.phase, { timeout: 40_000 }).toBe("over"); expect((await match(p, "cans"))!.seats[0].score).toBeGreaterThan(5);
  await expect(p.getByTestId("sport-seats").locator("output")).toHaveCount(2); await p.getByTestId("sport-start").click(); await expect(p.getByTestId("sport-play")).toBeVisible();
  await p.keyboard.press("Escape"); await p.getByTestId("menu-sport").click(); await expect.poll(() => match(p, "cans")).toBeUndefined(); await expect(p.getByTestId("sport-play")).toHaveCount(0);
  await board(p, code, "archery"); await p.getByTestId("sport-leave").click(); await expect(p.getByTestId("sport-leave")).toHaveCount(0); expect(errors).toEqual([]); await leaveAll([p]);
});
test("Tennis zu zweit: beide sehen dasselbe Spiel, der Aufschlag geht über das Netz, wer geht, beendet es", async ({ browser }) => {
  test.setTimeout(150_000);
  const a = await person(browser, "Mia", "", { viewport: { width: 800, height: 450 } }), code = await codeOf(a), b = await person(browser, "Tom", code, { viewport: { width: 800, height: 450 } });
  await b.getByTestId("ready").click().catch(() => undefined); await a.getByTestId("start").click(); await Promise.all([phase(a, "harbour"), phase(b, "harbour")]);
  await board(a, code, "tennis", "Mia"); await board(b, code, "tennis", "Tom"); await expect(a.getByTestId("sport-seats")).toContainText("Tom"); await expect(b.getByTestId("sport-start")).toHaveCount(0); await a.getByTestId("sport-start").click();
  await Promise.all([a, b].map((p) => expect(p.getByTestId("sport-play")).toBeVisible())); expect((await match(a, "tennis"))!.seats.every((s) => s.bot === undefined)).toBe(true);
  // one sees the court with the own eyes and walks with the own legs, but never through the net
  const where = () => a.evaluate(() => { const w = (window as unknown as Win).__absaufen.world; return { x: w.body.x as number, z: w.body.z as number, eye: Math.hypot(w.camera.position.x - w.body.x, w.camera.position.z - w.body.z) as number }; }), from = await where(); expect(from.eye).toBeLessThan(0.6); await a.keyboard.down("KeyW"); await a.waitForTimeout(3500); await a.keyboard.up("KeyW"); const to = await where(); expect(from.z - to.z).toBeGreaterThan(3); expect(to.z).toBeGreaterThan(COURTS.tennis.z + 0.3);
  // whoever serves throws the ball up and strikes it in the air, to the left: there it comes down, on the other side
  for (const p of [a, b]) await p.evaluate(() => { const w = (window as unknown as Win).__absaufen; let last = 0; setInterval(() => { const m = w.ui().state?.sports?.[0], t = w.world.serverNow(); if (!m || t - last < 0.5) return; const me = m.seats.findIndex((s: { pid: string }) => s.pid === w.ui().you), f = m.ball, hit = () => { last = t; w.world.look((me ? Math.PI : 0) + 0.2, -0.05); for (const k of ["keydown", "keyup"]) window.dispatchEvent(new KeyboardEvent(k, { code: "KeyE", bubbles: true, cancelable: true })); }; if (m.serve === me && (m.phase === "serve" || (m.phase === "toss" && t > f.t0 + 0.55))) hit(); }, 5); });
  let seen: { by: number; land: [number, number, number] } | undefined; await expect.poll(async () => { const m = await match(b, "tennis"); if (m?.phase === "play" && (m.ball?.by ?? -1) >= 0) seen = m.ball; return !!seen; }, { timeout: 40_000, intervals: [60] }).toBe(true); expect(Math.sign(seen!.land[1])).toBe(seen!.by ? 1 : -1);
  await a.keyboard.press("Escape"); await a.getByTestId("menu-sport").click(); await expect(a.getByTestId("sport-play")).toHaveCount(0); await expect(b.getByTestId("sport-play")).toHaveCount(0, { timeout: 10_000 }); expect(errors).toEqual([]); await leaveAll([a, b]);
});
