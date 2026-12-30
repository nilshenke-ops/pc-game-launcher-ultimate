// The wreck course in real browsers: a raft carries you without jerking, the clock runs, two people see the same, and falling in is no end.
import { expect, test } from "@playwright/test";
import { codeOf, ctl, errors, harbour, leaveAll, person, state } from "./helpers";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Win = Window & { __absaufen: any };

for (const line of ["good", "bad"] as const) test(`${line === "bad" ? "Schlechte Leitung, " : ""}Wrackweg zu zweit: das Floß trägt, Rettungspunkt nach dem Sturz, Glocke, Marken und Bestzeit bei beiden`, async ({ browser }) => {
  test.setTimeout(240_000);
  const a = await person(browser, "Mia", "", line === "bad" ? { line } : {}), code = await codeOf(a), b = await person(browser, "Ole", code); await harbour([a, b]);
  const put = (name: string, x: number, y: number, z: number) => ctl("put", code, { name, x, y, z });
  const look = (p: typeof a) => p.evaluate(() => { const w = (window as unknown as Win).__absaufen.world; return { ...w.position() as { x: number; y: number; z: number }, raft: w.stage.wrecks.parts[1].position.x as number }; });
  // onto the raft: it goes on drifting while the order travels, so perhaps not at the first try
  await expect.poll(async () => { await put("Mia", (await look(a)).raft, 0.1, 26.6); await a.waitForTimeout(1200); const l = await look(a); return Math.abs(l.x - l.raft) < 0.9 && l.z > 25; }, { timeout: 30_000 }).toBe(true);
  const spots: number[] = []; for (let i = 0; i < 12; i++) { await a.waitForTimeout(350); const l = await look(a); expect(l.y).toBeGreaterThan(-0.1); spots.push(l.x - l.raft); }
  // two browsers on one small computer reach only a few pictures a second: she may be corrected a little, but never left behind (exactly checked in tests/wreck.test.ts)
  expect(Math.max(...spots.map(Math.abs)), `left behind: ${spots.map((s) => s.toFixed(2)).join()}`).toBeLessThan(1.2);
  // the other one sees her on the raft as well
  await expect.poll(() => b.evaluate(() => { const w = (window as unknown as Win).__absaufen.world, r = [...w.remotes.values()][0] as { x: number }; return Math.abs(r.x - w.stage.wrecks.parts[1].position.x); })).toBeLessThan(1.2);
  await expect(a.getByTestId("wreck")).toBeVisible(); await expect(a.getByTestId("wreck")).toHaveAttribute("data-cp", "0");
  await put("Mia", -10.4, 0.95, 31); await expect(a.getByTestId("wreck")).toHaveAttribute("data-cp", "1");
  await put("Mia", -13, -1, 28.5); await a.waitForTimeout(1500); // the fall and the way back take a moment
  await expect.poll(async () => { const l = await look(a); return l.y > 0.5 && Math.abs(l.x + 10.4) < 1.9; }).toBe(true); await expect(a.getByTestId("wreck")).toHaveAttribute("data-cp", "1");
  const marks = (await state(a)).marks as number;
  for (const [x, y, z, cp] of [[-27.4, 1.15, 31, 2], [-14.6, 4.35, 36, 3], [-1, 4.35, 37.7, 4]] as const) { await put("Mia", x, y, z); await expect(a.getByTestId("wreck")).toHaveAttribute("data-cp", String(cp)); }
  await put("Mia", 6.2, 4.35, 36.6);
  await expect.poll(async () => (await state(b)).wreck.done.length).toBe(1); expect((await state(b)).marks).toBeGreaterThanOrEqual(marks + 2); expect((await state(b)).wreck.best.name).toBe("Mia");
  expect(await a.evaluate(() => Number(localStorage.getItem("pgl.absaufen.wreck")))).toBeGreaterThan(0);
  expect(errors).toEqual([]); await leaveAll([a, b]);
});
