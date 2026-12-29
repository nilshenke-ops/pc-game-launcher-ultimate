import { expect, test } from "@playwright/test";
import { alone, errors, tap } from "./helpers";
import { readFileSync } from "node:fs";

/* eslint-disable @typescript-eslint/no-explicit-any */
const HASH = /ACCESS_HASH\s*=\s*"([^"]+)"/.exec(readFileSync(new URL("../src/lib/access.ts", import.meta.url), "utf8"))![1];
test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });

for (const [title, film] of [["mit Video", true], ["ohne Video: Standbild und Texte", false]] as const) test(`Der Film zur Geschichte läuft vor dem ersten Spiel, ${title}, und danach nur auf Wunsch`, async ({ browser }) => {
  const c = await browser.newContext({ locale: "de-DE", viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); await alone(c);
  await c.addInitScript((h) => { localStorage.setItem("pgl.absaufen.debug", "1"); localStorage.setItem("pgl.offlineShell", "true"); localStorage.setItem("pgl.access", h); }, HASH);
  if (!film) await c.route(/story\.mp4/, (r) => r.abort());
  const p = await c.newPage(); p.on("pageerror", (e) => errors.push(e.message)); await p.goto("/#/spiele/absaufen");
  await p.waitForFunction(() => (window as any).__absaufen?.ui().ready3d, null, { timeout: 60_000 });
  await p.getByTestId("name").fill("Mia"); const spoken = p.waitForResponse((r) => r.url().endsWith("film/voice/de-0.mp3")); await tap(p, "alone");
  expect((await spoken).ok()).toBe(true); // the recorded narrator, not the voice of the device
  const f = p.getByTestId("film"); await expect(f).toBeVisible(); await expect(f).toContainText("Der Kasinodampfer sinkt."); await expect(f).toHaveAttribute("data-scene", "0");
  if (film) { // it really runs: the time goes on, and pause stops it
    const at = () => p.evaluate(() => document.querySelector<HTMLVideoElement>("[data-testid=film] video")!.currentTime); await expect.poll(at, { timeout: 20_000 }).toBeGreaterThan(0.6);
    await tap(p, "film-pause"); await p.waitForTimeout(300); const t = await at(); await p.waitForTimeout(700); expect(await at()).toBe(t);
    await p.locator(".ab-film-dots button").nth(5).evaluate((n: HTMLElement) => n.click()); await expect(f).toHaveAttribute("data-scene", "5"); await expect.poll(at).toBeGreaterThan(30.2);
  } else { await tap(p, "film-next"); await expect(f).toHaveAttribute("data-scene", "1"); }
  await tap(p, "film-skip"); await expect(f).toBeHidden(); await tap(p, "start"); await expect(p.getByTestId("step-office")).toBeVisible({ timeout: 20_000 });
  // the harbour leads through three steps, and the way to the boat needs no scrolling
  await tap(p, "step-office"); const nav = p.locator(".ab-harbour-nav"); await expect(nav).toBeVisible(); expect(await nav.evaluate((n) => n.scrollHeight - n.clientHeight)).toBeLessThan(3);
  const box = await p.getByTestId("board-now").evaluate((n) => { const r = n.getBoundingClientRect(); return [r.left >= 0, r.top >= 0, r.right <= innerWidth, r.bottom <= innerHeight]; }); expect(box).toEqual([true, true, true, true]);
  await tap(p, "board-now"); await expect.poll(() => p.evaluate(() => (window as any).__absaufen.ui().state.levers.length)).toBeGreaterThan(0);
  // seen once: afterwards only the button in the menu shows it again
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/absaufen/.test(k) && !/settings|debug/.test(k)) localStorage.removeItem(k); }); await p.reload();
  await p.waitForFunction(() => (window as any).__absaufen?.ui().ready3d, null, { timeout: 60_000 }); expect(await p.evaluate(() => JSON.parse(localStorage.getItem("pgl.absaufen.settings")!).filmSeen)).toBe(true);
  await expect(p.getByTestId("film-open")).toBeVisible(); await tap(p, "film-open"); await expect(f).toBeVisible(); await tap(p, "film-skip"); await expect(f).toBeHidden(); await expect(p.getByTestId("film-open")).toBeVisible();
  // with a crew it comes back with every new lobby, seen or not, and only once the lobby stands
  await tap(p, "create"); await expect(f).toBeVisible({ timeout: 30_000 }); await expect(p.getByTestId("room-code")).toBeAttached(); await tap(p, "film-skip"); await expect(p.getByTestId("room-code")).toBeVisible(); await c.close();
});
