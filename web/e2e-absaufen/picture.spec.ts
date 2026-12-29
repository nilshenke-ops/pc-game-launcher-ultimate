import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { alone, codeOf, errors, me, sail, state } from "./helpers";

test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });

/* eslint-disable @typescript-eslint/no-explicit-any */
type Win = { __absaufen: { ui(): any; world: any } };
const HASH = /ACCESS_HASH\s*=\s*"([^"]+)"/.exec(readFileSync(new URL("../src/lib/access.ts", import.meta.url), "utf8"))?.[1] ?? "";
// null while the picture is being rebuilt
const world = <T>(p: import("@playwright/test").Page, f: string): Promise<T> => p.evaluate((src) => new Function("w", `return w ? ${src} : null`)((window as unknown as Partial<Win>).__absaufen?.world), f) as Promise<T>;

test("Der Browser bricht das 3D-Bild ab: es kommt einfacher zurück, und das Spiel geht weiter", async ({ browser }) => {
  const c = await browser.newContext({ locale: "de-DE", viewport: { width: 760, height: 460 } }); await alone(c);
  await c.addInitScript((h) => { localStorage.setItem("pgl.absaufen.debug", "1"); localStorage.setItem("pgl.offlineShell", "true"); localStorage.setItem("pgl.access", h); if (!localStorage.getItem("pgl.absaufen.settings")) localStorage.setItem("pgl.absaufen.settings", JSON.stringify({ filmSeen: true, quality: "medium" })); }, HASH);
  const p = await c.newPage();
  p.on("pageerror", (e) => errors.push(String(e.stack ?? e).slice(0, 600)));
  await p.goto("/#/spiele/absaufen");
  await p.waitForFunction(() => (window as unknown as Win).__absaufen?.ui().ready3d, null, { timeout: 60_000 });
  await p.getByTestId("name").fill("Mia");
  await p.getByTestId("create").click(); await p.getByTestId("film-skip").click(); // with a crew the story film comes first
  const code = await codeOf(p);
  await p.getByTestId("start").click();
  await sail([p], code);
  const id = await me(p);
  const walk = async () => {
    const from = await world<{ x: number; z: number }>(p, "w.position()");
    await p.keyboard.down("w"); await p.waitForTimeout(1500); await p.keyboard.up("w"); await p.waitForTimeout(600);
    const to = await world<{ x: number; z: number }>(p, "w.position()");
    return Math.hypot(to.x - from.x, to.z - from.z);
  };
  expect(await world(p, "w.quality")).toBe("medium");
  for (const level of ["low", "safe"]) {
    await world(p, "w.gl.getContext().getExtension('WEBGL_lose_context').loseContext()");
    await expect(p.getByTestId("picture")).toBeVisible();
    await expect(p.getByTestId("picture")).toBeHidden({ timeout: 15_000 });
    await expect.poll(() => world(p, "w.quality"), { timeout: 15_000 }).toBe(level);
    await p.waitForTimeout(1500);
    expect(await world(p, "w.gl.getContext().isContextLost()")).toBe(false);
    expect(await world<number>(p, "w.stats().triangles")).toBeGreaterThan(5000);
    expect(await me(p)).toBe(id);
    expect((await state(p)).phase).toBe("round");
    await world(p, "w.look(Math.PI, 0)");
    const a = await walk(); await world(p, "w.look(0, 0)"); const b = await walk();
    expect(Math.max(a, b)).toBeGreaterThan(0.8); // the server accepts the steps of the new picture
  }
  // choosing a quality by hand rebuilds the picture without leaving the room
  await p.keyboard.press("Escape");
  await p.getByTestId("set-view").click();
  await p.getByTestId("quality-low").click();
  await expect.poll(() => world(p, "w.quality"), { timeout: 15_000 }).toBe("low");
  await p.waitForTimeout(1500);
  expect(await me(p)).toBe(id);
  await expect(p.getByText("Verbindung", { exact: false }).first()).toBeHidden();
  await c.close();
});

test("Grafik einstellen: jeder Regler wirkt sofort, bleibt nach dem Neuladen und lässt sich zurücksetzen", async ({ browser }) => {
  const c = await browser.newContext({ locale: "de-DE", viewport: { width: 900, height: 700 } }); await alone(c);
  await c.addInitScript((h) => { localStorage.setItem("pgl.absaufen.debug", "1"); localStorage.setItem("pgl.offlineShell", "true"); localStorage.setItem("pgl.access", h); }, HASH);
  const p = await c.newPage();
  p.on("pageerror", (e) => errors.push(String(e.stack ?? e).slice(0, 600)));
  await p.goto("/#/spiele/absaufen");
  const ready = () => p.waitForFunction(() => (window as unknown as Win).__absaufen?.ui().ready3d, null, { timeout: 60_000 });
  type Stats = { dpr: number; frames: number; shadows: number; blobs: number; exposure: number; smooth: boolean };
  const now = () => world<Stats | null>(p, "w.stats()"), is = (want: Partial<Stats>) => expect.poll(now, { timeout: 15_000 }).toMatchObject(want);
  const pick = (id: string) => p.getByTestId(id).click();
  await ready();
  await p.getByTestId("menu-settings").click(); await pick("set-view");
  await expect(p.getByTestId("set-view")).toHaveText("Grafik");
  await pick("quality-low"); await is({ dpr: 1, shadows: 0, blobs: 110, smooth: false });
  await pick("shadows-fine"); await is({ shadows: 1024 });
  await pick("shadows-simple"); await is({ shadows: 512 });
  await pick("sharp-0.5"); await is({ dpr: 0.5, shadows: 512 });
  expect(await p.evaluate(() => document.querySelector<HTMLCanvasElement>(".ab-canvas canvas")!.width)).toBe(450);
  await pick("particles-many"); await is({ blobs: 420 });
  await pick("smooth-on"); await is({ smooth: true, dpr: 0.5, shadows: 512, blobs: 420 }); // a new canvas keeps the rest
  await p.getByLabel("Helligkeit").fill("1.3"); await expect.poll(async () => (await now())!.exposure).toBeCloseTo(1.69, 2);
  await pick("limit-30");
  await p.waitForTimeout(500);
  const from = (await now())!.frames, t = Date.now(); await p.waitForTimeout(3000);
  const rate = ((await now())!.frames - from) / ((Date.now() - t) / 1000);
  expect(rate).toBeGreaterThan(2); expect(rate).toBeLessThan(32);
  await p.reload(); await ready();
  await is({ dpr: 0.5, shadows: 512, blobs: 420, smooth: true });
  await p.getByTestId("menu-settings").click(); await pick("set-view");
  await expect(p.getByTestId("limit-30")).toHaveAttribute("aria-checked", "true");
  await pick("quality-medium"); await is({ dpr: 1, shadows: 512, blobs: 240, smooth: true }); // a quality applies to everything again
  await expect(p.getByTestId("sharp-0")).toHaveAttribute("aria-checked", "true");
  await pick("graphics-reset");
  for (const id of ["quality-auto", "sharp-0", "shadows-auto", "particles-auto", "smooth-auto", "limit-0"]) await expect(p.getByTestId(id)).toHaveAttribute("aria-checked", "true");
  await expect.poll(async () => (await now())?.exposure).toBeCloseTo(1.3, 2);
  await c.close();
});
