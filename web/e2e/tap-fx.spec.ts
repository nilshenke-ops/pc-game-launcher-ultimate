// Tap feedback in the real built app: everything that is pressed sinks in and springs back, a scrolling finger triggers nothing,
// the keyboard answers too, and "reduce motion" dims instead of moving.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

test.use({ launchOptions: { args: process.env.PW_CHROMIUM ? ["--no-sandbox"] : [], executablePath: process.env.PW_CHROMIUM || undefined } });

async function open(browser: Browser, hash: string, opts: object = {}, motion?: "off"): Promise<Page> {
  const ctx = await browser.newContext({ locale: "de-DE", viewport: { width: 1280, height: 850 }, ...opts });
  await ctx.addInitScript(([h, off]) => { localStorage.setItem("pgl.access", h); if (off) localStorage.setItem("pgl.motion.followOs", "1"); }, [ACCESS_HASH, motion ?? ""]);
  const p = await ctx.newPage(); await p.goto(`${HOSTED_SITE}/${hash}`);
  await expect(p.locator(".content h1").first()).toBeVisible(); await p.waitForTimeout(1200);
  return p;
}
/** Records the scale of an element and the number of waves on every frame. */
const record = (p: Page, sel: string, ms: number) => p.evaluate(([s, t]) => new Promise<{ min: number; max: number; last: number; waves: number }>((done) => {
  const el = document.querySelector(s as string)!, t0 = performance.now(); let min = 9, max = 0, last = 1, waves = 0;
  const f = () => { last = parseFloat(getComputedStyle(el).scale) || 1; min = Math.min(min, last); max = Math.max(max, last); waves = Math.max(waves, document.querySelectorAll(".tapfx").length); if (performance.now() - t0 < (t as number)) requestAnimationFrame(f); else done({ min, max, last, waves }); };
  f();
}), [sel, ms] as const);
const KEY = ".calc-key >> nth=5";
const mark = (p: Page) => p.locator(KEY).evaluate((e) => { e.id = "probe"; });

test("Maus: sinkt ein, federt zurück, nichts bleibt liegen", async ({ browser }) => {
  const p = await open(browser, "#/rechner"); await mark(p);
  const rec = record(p, "#probe", 1100); await p.waitForTimeout(80);
  await p.locator("#probe").click(); // down and up within the same moment: still has to play completely
  const r = await rec;
  expect(r.min).toBeLessThan(0.985); expect(r.max).toBeGreaterThan(1); expect(r.last).toBe(1); expect(r.waves).toBe(1);
  await expect(p.locator(".tapfx")).toHaveCount(0);
  for (let i = 0; i < 12; i++) await p.locator("#probe").click({ delay: 5 });
  await p.waitForTimeout(700);
  await expect(p.locator(".tapfx")).toHaveCount(0);
  expect(await p.locator("#probe").evaluate((e) => getComputedStyle(e).scale)).toBe("none");
});

test("Tastatur: Enter antwortet genauso", async ({ browser }) => {
  const p = await open(browser, "#/minispiele"); // (the calculator takes Enter for itself)
  await p.locator(".mg-filters button").nth(1).evaluate((e) => { e.id = "probe"; e.focus(); });
  const rec = record(p, "#probe", 1100); await p.waitForTimeout(60); await p.keyboard.press("Enter");
  const r = await rec; expect(r.min).toBeLessThan(0.985); expect(r.last).toBe(1);
});

test("Finger: Tippen zeigt den Druck, Scrollen nicht", async ({ browser }) => {
  const p = await open(browser, "#/rechner", { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }); await mark(p);
  expect(await p.evaluate(() => document.documentElement.dataset.lite)).toBe("1"); // the light mode of phones keeps the tap feedback
  await p.locator("#probe").scrollIntoViewIfNeeded();
  const b = (await p.locator("#probe").boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2, cdp = await p.context().newCDPSession(p);
  let rec = record(p, "#probe", 800); await p.waitForTimeout(60); await p.touchscreen.tap(x, y);
  let r = await rec; expect(r.min).toBeLessThan(0.985); expect(r.waves).toBe(1);
  rec = record(p, "#probe", 800); await p.waitForTimeout(60);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - 30 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - 90 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  r = await rec; expect(r.min).toBe(1); expect(r.waves).toBe(0);
});

test("Seitenwechsel: keine Welle bleibt über der neuen Seite", async ({ browser }) => {
  const p = await open(browser, "#/minispiele"); await p.locator(".mg-card").first().click();
  await p.waitForTimeout(900); await expect(p).not.toHaveURL(/#\/minispiele$/); await expect(p.locator(".tapfx")).toHaveCount(0);
});

test("Weniger Bewegung: abdunkeln statt bewegen", async ({ browser }) => {
  const p = await open(browser, "#/rechner", { reducedMotion: "reduce" }, "off"); await mark(p);
  await p.locator("#probe").hover(); await p.mouse.down(); await p.waitForTimeout(150);
  expect(await p.locator("#probe").evaluate((e) => [getComputedStyle(e).scale, getComputedStyle(e).opacity])).toEqual(["none", "0.7"]);
  await p.mouse.up(); await expect(p.locator(".tapfx")).toHaveCount(0);
});
