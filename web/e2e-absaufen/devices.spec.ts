import { readFileSync } from "node:fs";
import { expect, test, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";
import { alone, board, codeOf, ctl, errors, me, person, phase, state } from "./helpers";

test.afterEach(() => { expect(errors.splice(0)).toEqual([]); });

/* eslint-disable @typescript-eslint/no-explicit-any */
type Win = { __absaufen: { ui(): any; world: any; setUi(o: object): void }; __pad: { press(i: number): Promise<void>; axis(i: number, v: number): void } };
const HASH = /ACCESS_HASH\s*=\s*"([^"]+)"/.exec(readFileSync(new URL("../src/lib/access.ts", import.meta.url), "utf8"))?.[1] ?? "";

async function open(browser: Browser, path: string, o: BrowserContextOptions = {}, pad = ""): Promise<Page> {
  const c = await browser.newContext({ locale: "de-DE", viewport: { width: 760, height: 460 }, ...o }); await alone(c);
  await c.addInitScript(({ h, id }) => {
    localStorage.setItem("pgl.absaufen.debug", "1"); localStorage.setItem("pgl.offlineShell", "true"); localStorage.setItem("pgl.access", h);
    if (!localStorage.getItem("pgl.absaufen.settings")) localStorage.setItem("pgl.absaufen.settings", JSON.stringify({ filmSeen: true }));
    if (!id) return;
    // a controller that the test presses
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), axes = [0, 0, 0, 0];
    navigator.getGamepads = () => [{ id, index: 0, connected: true, mapping: "standard", buttons, axes, timestamp: 0 } as unknown as Gamepad];
    const frames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    (window as unknown as Win).__pad = { press: async (i) => { buttons[i].pressed = true; await frames(); buttons[i].pressed = false; await frames(); }, axis: (i, v) => { axes[i] = v; } };
  }, { h: HASH, id: pad });
  const p = await c.newPage();
  p.on("pageerror", (e) => errors.push(String(e.stack ?? e).slice(0, 600)));
  await p.goto(`/#${path}`);
  return p;
}
const ready = (p: Page) => p.waitForFunction(() => (window as unknown as Win).__absaufen?.ui().ready3d, null, { timeout: 60_000 });
const press = (p: Page, i: number) => p.evaluate((n) => (window as unknown as Win).__pad.press(n), i);
const focused = (p: Page) => p.evaluate(() => document.activeElement?.getAttribute("data-testid") ?? "");
const A = 0, B = 1, X = 2, VIEW = 8, DOWN = 13;
/** Moves with the cross until the wanted button has the focus: towards it like a person who looks at the screen. */
async function to(p: Page, id: string) {
  for (let i = 0; i < 30; i++) {
    if (await focused(p) === id) return;
    await press(p, await p.evaluate(([want, n]) => {
      const a = document.activeElement!.getBoundingClientRect(), b = document.querySelector(`[data-testid="${want}"]`)!.getBoundingClientRect();
      const x = b.x + b.width / 2 - a.x - a.width / 2, y = b.y + b.height / 2 - a.y - a.height / 2, down = y > 0 ? 13 : 12, side = x > 0 ? 15 : 14;
      return Math.abs(y) > 12 && n % 4 !== 3 ? down : Math.abs(x) > 12 ? side : down;
    }, [id, i] as const));
  }
  expect(await focused(p)).toBe(id);
}

test("„Meine Spiele“ zeigt das Spiel ohne PC, ein Klick startet es, allein spielen überlebt ein Neuladen", async ({ browser }) => {
  const p = await open(browser, "/games?filter=own", { viewport: { width: 1100, height: 700 } });
  await expect(p.getByTestId("own-absaufen")).toBeVisible();
  await p.getByTestId("own-absaufen").getByRole("link", { name: "Jetzt spielen" }).click();
  await ready(p);
  const lines: string[] = [];
  p.on("websocket", (w) => { if (w.url().includes("absaufen")) lines.push(w.url()); });
  await p.getByTestId("name").fill("Mia");
  await p.getByTestId("alone").click();
  await p.getByTestId("start").click();
  await phase(p, "harbour");
  await board(p);
  await phase(p, "round", 40_000);
  await expect(p.getByTestId("till")).toHaveAttribute("data-money", /^[1-9]\d*$/);
  const id = await me(p), money = (await state(p)).money;
  await p.waitForTimeout(6000); // the run is kept every five seconds
  await p.reload();
  await phase(p, "round", 40_000);
  expect(await me(p)).toBe(id);
  expect((await state(p)).money).toBe(money);
  expect(lines).toEqual([]); // no server involved
  await p.context().close();
});

test("Handy: Hochformat zeigt das Dreh-Schild, quer verschwindet es; am Computer gibt es keins", async ({ browser }) => {
  const p = await open(browser, "/spiele/absaufen", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ready(p);
  await expect(p.getByTestId("turn")).toBeVisible();
  await expect(p.getByText("Dreh dein Gerät")).toBeVisible();
  await p.setViewportSize({ width: 844, height: 390 });
  await expect(p.getByTestId("turn")).toBeHidden();
  await p.getByTestId("name").fill("Tom");
  await p.getByTestId("alone").tap();
  await p.getByTestId("start").tap();
  await phase(p, "harbour");
  await p.getByTestId("plan").tap(); await p.getByTestId("tab-plan").tap(); await p.getByTestId("boat").tap();
  await phase(p, "round", 40_000);
  await expect(p.locator(".ab-touch")).toBeVisible();
  await p.setViewportSize({ width: 390, height: 844 });
  await expect(p.getByTestId("turn")).toBeVisible();
  await p.context().close();
  const pc = await open(browser, "/spiele/absaufen", { viewport: { width: 600, height: 800 } });
  await ready(pc);
  await expect(pc.getByTestId("turn")).toBeHidden();
  await pc.context().close();
});

test("Handy: der Daumen, der einen Tisch öffnet, setzt nicht aus Versehen", async ({ browser }) => {
  const p = await person(browser, "Mia", "", { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), code = await codeOf(p), line = await p.context().newCDPSession(p);
  await ctl("deal", code, { n: 1, game: "slots" });
  await ctl("phase", code, { left: 0 });
  await phase(p, "round");
  await ctl("money", code, { to: 3000 });
  const { tables } = await ctl("state", code);
  await p.touchscreen.tap(420, 60);
  await ctl("tp", code, { table: tables.find((t: { game: string }) => t.game === "slots").id });
  await p.evaluate(() => (window as unknown as Win).__absaufen.world.look(0, -0.05));
  await p.waitForFunction(() => (window as unknown as Win).__absaufen.ui().focus?.kind === "table");
  // a real finger: down, a short moment, up again at the same place
  const finger = async (x: number, y: number) => {
    await line.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await p.waitForTimeout(150);
    await line.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const middle = (sel: string) => p.locator(sel).evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] as const; });
  await finger(...await middle(".ab-t-use"));
  await expect(p.getByTestId("place")).toBeVisible();
  await p.waitForTimeout(1500);
  expect((await state(p)).money).toBe(3000);
  // the next tap is meant and counts
  await finger(...await middle('[data-testid="place"]'));
  await expect.poll(async () => (await state(p)).book.length, { timeout: 15_000 }).toBeGreaterThan(0);
  await p.context().close();
});

test("Controller: ein Job im Takt lässt sich mit A spielen und mit B beenden", async ({ browser }) => {
  const p = await open(browser, "/spiele/absaufen", {}, "Xbox 360 Controller (STANDARD GAMEPAD)");
  await ready(p);
  await p.getByTestId("name").fill("Mia");
  await p.getByTestId("create").click(); await p.getByTestId("film-skip").click(); // with a crew the story film comes first
  const code = await codeOf(p);
  await press(p, DOWN);
  // coal and crab feeding go by the beat; the rooms are drawn, so deal until one of them is aboard
  type Spot = { id: string; x: number; y: number; z: number };
  let at: Spot | undefined;
  for (let n = 1; n <= 12 && !at; n++) {
    await ctl("deal", code, { n });
    await ctl("phase", code, { left: 0 });
    await p.waitForFunction((r) => { const s = (window as unknown as Win).__absaufen.ui().state; return s.round === r && s.phase === "round"; }, n);
    at = await p.evaluate(() => (window as unknown as Win).__absaufen.world.map().chores.find((c: { kind: string; z: number }) => ["coal", "crabfeed"].includes(c.kind)));
  }
  if (!at) throw new Error("no job by the beat in twelve levels");
  await ctl("tp", code, { name: "Mia", x: at.x, y: at.y, z: at.z - Math.sign(at.z) * 1.2 });
  await p.waitForFunction((x) => Math.abs((window as unknown as Win).__absaufen.world.position().x - x) < 0.5, at.x);
  await p.evaluate((yaw) => (window as unknown as Win).__absaufen.world.look(yaw, -0.2), at.z < 0 ? 0 : Math.PI);
  await p.waitForFunction((id) => (window as unknown as Win).__absaufen.ui().focus?.id === id, at.id);
  await press(p, X);
  await expect(p.getByTestId("job")).toBeVisible();
  // hit or miss: every press on A is a try, and a try moves the needle on
  const from = await p.getByTestId("job").getAttribute("data-from");
  await p.waitForTimeout(400);
  await press(p, A);
  await expect.poll(() => p.getByTestId("job").getAttribute("data-from")).not.toBe(from);
  await press(p, B);
  await expect(p.getByTestId("job")).toBeHidden();
  await p.context().close();
});

test("Controller: vom Menü bis zum Einsatz ohne Maus und Tastatur, auch auf dem Handy", async ({ browser }) => {
  const p = await open(browser, "/spiele/absaufen", { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c)");
  await ready(p);
  await press(p, DOWN);
  await to(p, "alone"); await press(p, A);
  await p.waitForFunction(() => (window as unknown as Win).__absaufen.ui().state?.phase === "lobby");
  expect(await p.evaluate(() => (window as unknown as Win).__absaufen.ui().pad)).toBe("ps");
  await to(p, "start"); await press(p, A);
  await phase(p, "harbour");
  await press(p, VIEW); // the harbour map, then into the boat
  await expect(p.getByTestId("boat")).toBeVisible();
  await to(p, "boat"); await press(p, A);
  await phase(p, "round", 40_000);
  await expect(p.locator(".ab-touch")).toHaveCount(0); // the touch buttons make room
  // the left stick walks
  const at = () => p.evaluate(() => { const q = (window as unknown as Win).__absaufen.world.position(); return [q.x, q.z] as [number, number]; });
  const from = await at();
  await p.evaluate(() => (window as unknown as Win).__pad.axis(1, 1));
  await expect.poll(async () => { const q = await at(); return Math.hypot(q[0] - from[0], q[1] - from[1]); }).toBeGreaterThan(1);
  await p.evaluate(() => (window as unknown as Win).__pad.axis(1, 0));
  // Options opens the settings, B closes them, the figure does not get pushed by that
  await press(p, 9);
  await expect(p.getByRole("heading", { name: "Einstellungen" })).toBeVisible();
  await press(p, B);
  await expect(p.getByRole("heading", { name: "Einstellungen" })).toBeHidden();
  // a table: the panel opens, the stake is placed with A
  await p.evaluate(() => { const w = window as unknown as Win; w.__absaufen.setUi({ table: w.__absaufen.ui().state.tables.find((t: { game: string }) => t.game !== "allin" && t.game !== "roulette").id }); });
  await expect(p.getByTestId("place")).toBeVisible();
  if (await p.getByTestId("place").isDisabled()) { await to(p, "pick-0"); await press(p, A); } // whatever table the round dealt: some want a choice first
  await expect(p.getByTestId("place")).toBeEnabled();
  await to(p, "place");
  await press(p, B);
  await expect(p.getByTestId("place")).toBeHidden();
  await press(p, X);
  await p.context().close();
});

test("Controller: Laden, Pfandpresse, Umkleide, Mappe, Einstellungen, Zahltag und Finale", async ({ browser }) => {
  test.setTimeout(200_000);
  const p = await open(browser, "/spiele/absaufen", { viewport: { width: 1100, height: 640 } }, "Xbox 360 Controller (XInput STANDARD GAMEPAD)");
  await ready(p); await p.getByTestId("name").fill("Mia"); await p.getByTestId("create").click(); await p.getByTestId("film-skip").click(); // with a crew the story film comes first
  await phase(p, "lobby"); const code = await codeOf(p);
  await to(p, "start"); await press(p, A); await phase(p, "harbour"); await ctl("marks", code, { n: 40 });
  const s = () => state(p), me0 = async () => (await s()).players[0];
  await press(p, VIEW); await to(p, "tab-shop"); await press(p, A);
  const offer = () => p.evaluate(() => document.activeElement?.closest("[data-testid^=offer-]")?.getAttribute("data-testid") ?? "");
  for (let i = 0; i < 12 && !(await offer()); i++) await press(p, DOWN);
  const id = await offer(); expect(id).not.toBe("");
  await press(p, A); await expect(p.getByTestId(id)).toHaveAttribute("data-state", "cart");
  await to(p, "checkout"); await press(p, A);
  await expect.poll(async () => (await s()).marks).toBeLessThan(40);
  // pawn a part and get it back; both ask before they act
  await to(p, "tab-press"); await press(p, A); await to(p, "pawn-mouth"); await press(p, A); await press(p, A);
  await expect.poll(async () => (await me0()).off).toEqual(["mouth"]);
  await to(p, "redeem-mouth"); await press(p, A); if ((await me0()).off.length) await press(p, A);
  await expect.poll(async () => (await me0()).off).toEqual([]);
  await to(p, "tab-wardrobe"); await press(p, A); await expect(p.getByTestId("tab-wardrobe")).toHaveAttribute("aria-current", /./);
  await press(p, B); await expect(p.getByTestId("tab-shop")).toBeHidden();
  await press(p, VIEW); await to(p, "tab-plan"); await press(p, A); await to(p, "boat"); await press(p, A); await phase(p, "round", 40_000);
  // the folder in the round: map, book, reference
  await press(p, VIEW); await expect(p.getByTestId("folder-map")).toBeVisible();
  for (const x of ["folder-book", "folder-help", "folder-map"]) { await to(p, x); await press(p, A); await expect(p.getByTestId(x)).toHaveAttribute("aria-current", /./); }
  await press(p, B); await expect(p.getByTestId("folder-map")).toBeHidden();
  await press(p, 9); await to(p, "set-aids"); await press(p, A); await to(p, "captions"); await press(p, B); await expect(p.getByTestId("set-aids")).toBeHidden();
  const { bill } = await s(); await ctl("money", code, { to: bill + 700 }); await ctl("time", code, { left: 0.4 }); await phase(p, "payday");
  await press(p, X); await phase(p, "harbour"); // in the grotto the use button pulls the lever
  await ctl("deal", code, { n: 12 }); await ctl("finale", code); await phase(p, "finale");
  // no buttons to focus: walk onto the left one on the floor
  await expect.poll(() => p.evaluate(() => {
    const w = window as unknown as Win & { __pad: { axis(i: number, v: number): void } }, q = w.__absaufen.world.position(), dx = -3.4 - q.x, dz = 2.6 - q.z, d = Math.hypot(dx, dz);
    const there = d < 0.8 || Object.keys(w.__absaufen.ui().state?.votes ?? {}).length > 0 || w.__absaufen.ui().state?.phase !== "finale";
    w.__pad.axis(0, there ? 0 : dx / d); w.__pad.axis(1, there ? 0 : dz / d);
    return there;
  }), { timeout: 30_000, intervals: [100] }).toBe(true);
  await expect(p.getByTestId("ending")).toBeVisible({ timeout: 25_000 });
  await to(p, "again"); await press(p, A); await phase(p, "lobby");
  await p.context().close();
});
