// The work of the town, sleeping, and how the figures of the day are put away with the keyboard.
import { expect, test } from "@playwright/test";
import { BEDS, cityHouse, standAt, type ShopId } from "../src/absaufen/shared/city";
import { PLACES } from "../src/absaufen/shared/errands";
import { ctl, errors, harbour, leaveAll, person, codeOf, phase, sail, state } from "./helpers";

test("Arbeit am Laden: nur dort zu sehen, eine am Tag; schlafen bringt den neuen Tag – Tagesabrechnung mit Taste weg", async ({ browser }) => {
  test.setTimeout(240_000);
  const mia = await person(browser, "Mia", "", { viewport: { width: 1280, height: 720 } }), code = await codeOf(mia);
  await harbour([mia]);
  const card = mia.getByTestId("errand"), shops = async () => ((await state(mia)).errand.offers as { shop: ShopId }[]).map((o) => o.shop), at = (s: { x: number; z: number }) => ctl("put", code, { x: s.x, y: 0, z: s.z });
  await mia.waitForTimeout(1000); await expect(card).toHaveCount(0); // nothing on the left while walking about
  const today = await shops(), lie = async () => { await at({ x: BEDS[0].x, z: BEDS[0].z + 1.7 }); await expect.poll(() => mia.evaluate(() => (window as unknown as { __absaufen: { ui(): { focus: { kind: string } | null } } }).__absaufen.ui().focus?.kind), { timeout: 15_000 }).toBe("bed"); await mia.keyboard.press("e"); };
  await ctl("marks", code, { n: 9 }); await at(standAt(cityHouse("bakery"))); await expect(mia.getByTestId("prompt")).toHaveAttribute("data-kind", "buy", { timeout: 15_000 }); await mia.keyboard.press("e");
  await expect.poll(async () => (await state(mia)).marks).toBe(8); await mia.screenshot({ path: "test-results/errand-bakery.png" });
  await lie(); await expect.poll(async () => (await state(mia)).slept, { timeout: 15_000 }).toBe(true);
  const fresh = await shops(); expect(fresh.filter((id) => today.includes(id))).toEqual([]);
  await at(PLACES[fresh[0]]); await expect(card).toHaveAttribute("data-shop", fresh[0], { timeout: 15_000 });
  await mia.screenshot({ path: "test-results/errand-open.png" });
  await mia.keyboard.press("j");
  await expect.poll(async () => (await state(mia)).errand.state).toBe("run");
  expect((await state(mia)).errand.id).toBe(fresh[0]);
  await expect(mia.getByTestId("errand-take")).toHaveCount(0);
  await expect(card.getByRole("timer")).toBeVisible();
  await mia.screenshot({ path: "test-results/errand-run.png" });
  await sail([mia], code); // leaving the harbour
  await ctl("money", code, { to: (await state(mia)).bill + 500 });
  await ctl("time", code, { left: 0.5 });
  await phase(mia, "payday", 30_000);
  await mia.getByTestId("lever").click();
  await phase(mia, "harbour", 30_000);
  await expect(mia.getByTestId("day-stats")).toBeVisible();
  await expect(mia.getByTestId("close-hint")).toContainText("Enter");
  await mia.screenshot({ path: "test-results/errand-day.png" });
  await mia.keyboard.press("Enter");
  await expect(mia.getByTestId("day-stats")).toHaveCount(0);
  await expect(mia.getByTestId("close-hint")).toBeVisible(); // the ship's paper says it too
  await mia.keyboard.press("Escape");
  await expect(mia.getByTestId("marks-from")).toHaveCount(0);
  const next = (await state(mia)).errand;
  expect(next.state).toBe("open");
  expect(next.offers.filter((o: { shop: ShopId }) => fresh.includes(o.shop))).toEqual([]);
  await leaveAll([mia]);
  expect(errors).toEqual([]);
});
