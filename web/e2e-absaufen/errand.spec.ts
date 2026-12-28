// The harbour jobs and how the figures of the day are put away with the keyboard.
import { expect, test } from "@playwright/test";
import { ctl, errors, harbour, leaveAll, person, codeOf, phase, sail, state } from "./helpers";

test("Hafenauftrag: drei zur Wahl, nur einer, morgen andere – Tagesabrechnung mit Taste weg", async ({ browser }) => {
  test.setTimeout(200_000);
  const mia = await person(browser, "Mia", "", { viewport: { width: 1280, height: 720 } }), code = await codeOf(mia);
  await harbour([mia]);
  const card = mia.getByTestId("errand"), today = (await state(mia)).errand.options as string[];
  await expect(card).toBeVisible();
  await expect(mia.getByTestId("errand-take")).toHaveCount(3);
  await mia.screenshot({ path: "test-results/errand-open.png" });
  await mia.keyboard.press("k");
  await expect.poll(async () => (await state(mia)).errand.state).toBe("run");
  expect((await state(mia)).errand.id).toBe(today[1]);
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
  expect(next.options.filter((id: string) => today.includes(id))).toEqual([]);
  await leaveAll([mia]);
  expect(errors).toEqual([]);
});
