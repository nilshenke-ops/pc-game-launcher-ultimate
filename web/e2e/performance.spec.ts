// Tapping "Performance": what uses the PC most, and what it downloads right now – from the real companion.
import { appendFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { COMPANION, state } from "./env";

test("Performance: Programme nach CPU, RAM und Internet, laufender Download überall sichtbar und danach wieder weg", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(String(e))); const file = join(state().dataDir, "downloads", "grosses-spiel.zip.crdownload"); writeFileSync(file, Buffer.alloc(3_000_000));
  try {
    await page.goto(`${COMPANION}/#admin=${state().adminToken}`); await expect(page.locator(".dl-line")).toContainText("grosses-spiel.zip", { timeout: 30_000 });
    await page.locator(".hs-perf").click(); const use = page.locator(".card", { hasText: "Was am meisten verbraucht" }), dl = page.locator(".card", { hasText: "Lädt gerade herunter" });
    await use.getByRole("radio", { name: "RAM" }).click(); await expect(use.locator(".use-row").first()).toContainText(/MB|GB/, { timeout: 15_000 }); expect(await use.locator(".use-row").count()).toBeGreaterThan(2);
    await use.getByRole("radio", { name: "Internet" }).click(); await expect(use.getByText("Das verrät Windows auf diesem PC nicht.")).toBeVisible();   // the test companion runs on Linux: said, not invented
    appendFileSync(file, Buffer.alloc(9_000_000)); await expect(dl).toContainText(/Browser · 11,\d MB|Browser · 11 MB/, { timeout: 15_000 }); await use.getByRole("radio", { name: "CPU" }).click(); await page.screenshot({ path: test.info().outputPath("performance.png") });
  } finally { rmSync(file, { force: true }); }
  await expect(page.locator(".dl-line")).toHaveCount(0, { timeout: 15_000 }); expect(errors).toEqual([]);
});
