// Online play of the games that are NOT turn-based (3.213), end to end with the REAL cloud worker and two browsers in one room:
// the duels where everybody has an own field, the live races and Minigolf. Several test workers may run side by side – each starts its own cloud worker.
// Needs a wrangler binary: PGL_WRANGLER=/path/to/node_modules/.bin/wrangler (skipped without it).
import { expect, test, type Browser, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

const WRANGLER = process.env.PGL_WRANGLER;
test.skip(!WRANGLER, "PGL_WRANGLER fehlt (Pfad zu wrangler) – der Test braucht den echten Worker");
test.setTimeout(150_000);
const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
let worker: ChildProcess | null = null, api = "";

test.beforeAll(async ({}, info) => { // eslint-disable-line no-empty-pattern
  const port = 18820 + info.parallelIndex * 2, work = mkdtempSync(join(tmpdir(), "pgl-duels-")), cfg = join(work, "wrangler.json");
  api = `http://127.0.0.1:${port}`;
  writeFileSync(cfg, JSON.stringify({ name: "nexus-duels", main: join(ROOT, "cloud-account-worker/src/index.js"), compatibility_date: "2026-11-01", vars: { ALLOWED_ORIGINS: "*" },
    d1_databases: [{ binding: "DB", database_name: "nexus-duels", database_id: "00000000-0000-0000-0000-000000000000" }],
    durable_objects: { bindings: [{ name: "PLAY_ROOM", class_name: "GameRoom" }, { name: "PC_LINK", class_name: "PcLink" }] },
    migrations: [{ tag: "v1", new_sqlite_classes: ["PcLink", "GameRoom"] }] }));
  worker = spawn(WRANGLER!, ["dev", "-c", cfg, "--local", "--port", String(port), "--inspector-port", String(port + 1), "--ip", "127.0.0.1", "--persist-to", join(work, "d1")], { cwd: work, stdio: "ignore", detached: true });
  const end = Date.now() + 60_000;
  while (Date.now() < end) { try { if ((await fetch(`${api}/api/account/health`)).ok) return; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 300)); }
  throw new Error("Worker startet nicht");
});
test.afterAll(() => { if (worker?.pid) { try { process.kill(-worker.pid, "SIGKILL"); } catch { /* gone */ } } worker = null; });

const errors: string[] = [];
async function person(browser: Browser, name: string, store: Record<string, unknown> = {}): Promise<Page> {
  const ctx = await browser.newContext({ locale: "de-DE", viewport: { width: 900, height: 700 } });
  await ctx.addInitScript(([hash, url, nm, st]) => {
    localStorage.setItem("pgl.access", hash as string); localStorage.setItem("pgl.cloud.endpoint", url as string); localStorage.setItem("pgl.play.name", JSON.stringify(nm));
    for (const [k, v] of Object.entries(st as Record<string, unknown>)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v));
  }, [ACCESS_HASH, api, name, store] as const);
  const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(`${name}: ${e}`));
  return page;
}
/** Anna opens a room in this game, Ben comes through the link. */
async function together(a: Page, b: Page, path: string, open?: (p: Page) => Promise<void>) {
  await a.goto(`${HOSTED_SITE}/#${path}`); await open?.(a);
  await a.getByRole("button", { name: "Raum erstellen" }).click();
  const code = (await a.locator(".mg-room-code").innerText()).trim();
  await b.goto(`${HOSTED_SITE}/#${path}?room=${code}&auto=1`);
  for (const p of [a, b]) await expect(p.locator(".mg-peers .mg-peer")).toHaveCount(2, { timeout: 20_000 });
}
const openDuel = async (p: Page) => { await p.getByRole("button", { name: "Online spielen" }).click(); };
const startDuel = async (from: Page, both: Page[], button = "Jetzt starten") => {
  await from.getByRole("button", { name: button }).click();
  await Promise.all(both.map(async (p) => { await expect(p.locator(".sd-count")).toBeVisible(); await expect(p.locator(".sd-count")).toHaveCount(0, { timeout: 6000 }); }));
};

/** path, what must look the same for both at the start (null: nothing to compare), text of the button that ends the run */
const DUELS: [string, string | null][][] = [
  [["/blockfall", null], ["/flatterflug", null], ["/sternenwaechter", null], ["/ziegel", null], ["/snake", null], ["/merkmuster", null], ["/lichter-aus", "[class*=lo-]"]],
  [["/schiebepuzzle", "[class*=sp-]"], ["/minen", null], ["/kacheln", ".tiles-board"], ["/paare", null], ["/sudoku", ".sd-board"], ["/solitaer", "[class*=sol]"]],
  [["/tippen", "[class*=tp-]"], ["/kopfrechnen", null], ["/reaktion", null], ["/woertle", null], ["/schrauben", ".nb-field"], ["/blackjack", null], ["/geografie", ".geo-run"]],
];
DUELS.forEach((group, gi) => test(`Duelle ${gi + 1}: gleicher Start, gleiche Aufgabe, Ergebnis, Revanche`, async ({ browser }) => {
  const a = await person(browser, "Anna"), b = await person(browser, "Ben"), both = [a, b];
  for (const [path, same] of group) await test.step(path, async () => {
    await together(a, b, path, openDuel);
    await startDuel(b, both); // not only the one who made the room can start
    for (const p of both) await expect(p.locator(".sd-live > span"), path).toHaveCount(2);
    if (same) { await a.waitForTimeout(250); const [x, y] = await Promise.all(both.map((p) => p.locator(same).first().evaluate((e) => e.outerHTML.replace(/style="[^"]*"/g, "")))); expect(x, path).toBe(y); }
    // some runs end by themselves when nobody plays, the others are ended by hand
    const stop = async (p: Page) => { const k = p.locator(".sd-live button"); await k.click({ timeout: 1500 }).catch(() => undefined); };
    await Promise.all(both.map(stop));
    for (const p of both) { await expect(p.locator(".sd-res"), path).toBeVisible({ timeout: 15_000 }); await expect(p.locator(".sd-res li")).toHaveCount(2); }
    expect(await a.locator(".sd-res li b").allInnerTexts().then((l) => l.sort()), path).toEqual(await b.locator(".sd-res li b").allInnerTexts().then((l) => l.sort()));
    await startDuel(a, both, "Revanche");
    for (const p of both) await expect(p.locator(".sd-live > span"), path).toHaveCount(2);
  });
  expect(errors).toEqual([]);
}));

test("Blockfall: Feld des anderen, Reihen schicken, Sieger auf beiden Seiten gleich", async ({ browser }) => {
  const a = await person(browser, "Anna"), b = await person(browser, "Ben");
  await together(a, b, "/blockfall", openDuel); await startDuel(a, [a, b]);
  for (const p of [a, b]) await expect(p.locator(".tt-other")).toHaveCount(1);
  for (let i = 0; i < 3; i++) { await a.keyboard.press(" "); await a.waitForTimeout(260); }
  await expect.poll(() => b.locator(".tt-other rect").count()).toBeGreaterThanOrEqual(12);
  for (let i = 0; i < 14; i++) { await b.keyboard.press(" "); await b.waitForTimeout(260); } // Ben stacks up to the top
  await expect(b.locator(".sd-live small")).toBeVisible({ timeout: 10_000 });
  await a.locator(".sd-live button").click();
  const rows = await Promise.all([a, b].map(async (p) => { await expect(p.locator(".sd-res")).toBeVisible(); return p.locator(".sd-res li b").allInnerTexts(); }));
  expect(rows[0]).toEqual(rows[1]);
  await a.screenshot({ path: test.info().outputPath("blockfall.png") });
});

for (const [name, path, mode] of [["Wandsprung", "/wandsprung", "pgl.mg.wj.mode"], ["Gravity Run", "/gravity-run", "pgl.mg.gr.mode"]] as const)
  test(`${name}: live auf derselben Strecke bis zum Sieg, dann Revanche`, async ({ browser }) => {
    const a = await person(browser, "Anna", { [mode]: "online" }), b = await person(browser, "Ben");
    await together(a, b, path);
    await b.getByRole("button", { name: "Spielen", exact: true }).click();
    for (const p of [a, b]) await expect(p.locator(".wj-pill")).toHaveCount(2, { timeout: 6000 });
    const ends = [a, b].map((p) => p.locator(".wj-end"));
    // nobody (or only one) reacts: rounds end quickly, somebody reaches five points
    const t0 = Date.now(); while (Date.now() - t0 < 110_000 && !(await ends[0].isVisible())) { await a.keyboard.press(" "); await a.waitForTimeout(430); }
    for (const e of ends) await expect(e).toBeVisible({ timeout: 5000 });
    const table = async (p: Page) => p.locator(".wj-tab span").allInnerTexts();
    expect(await table(a)).toEqual(await table(b));
    const heads = (await Promise.all(ends.map((e) => e.locator("h3").innerText()))).sort(); expect(heads.filter((h) => /Du gewinnst/i.test(h))).toHaveLength(1);
    await b.getByRole("button", { name: "Nochmal" }).click();
    for (const p of [a, b]) { await expect(p.locator(".wj-end")).toHaveCount(0); await expect(p.locator(".wj-rd")).toContainText("Runde 1"); }
    expect(errors).toEqual([]);
  });

test("Minigolf: abwechselnd, der andere sieht den Schlag, Punkte gleich, Aussteiger verliert", async ({ browser }) => {
  const a = await person(browser, "Anna", { "pgl.mg.golf.mode": "online" }), b = await person(browser, "Ben"), p2 = [a, b];
  await together(a, b, "/minigolf"); await a.getByRole("button", { name: "Spielen", exact: true }).click();
  for (const p of p2) await expect(p.locator(".mgf-row .mgf-who")).toHaveCount(2);
  for (let k = 0; k < 4; k++) {
    const me = p2[k % 2], other = p2[1 - (k % 2)];
    await expect(me.locator(".mgf-turn")).toContainText("Du bist dran", { timeout: 15_000 }); await expect(other.locator(".mgf-turn")).toContainText("ist dran", { timeout: 15_000 });
    const c = (await me.locator("canvas.cv").boundingBox())!; const x = c.x + c.width / 2, y = c.y + c.height / 2;
    const land = c.width > c.height; await me.mouse.move(x, y); await me.mouse.down(); await me.mouse.move(land ? x - 90 : x, land ? y : y + 90, { steps: 4 }); await me.mouse.up();
    await expect(other.locator(".mgf-turn")).toHaveCount(0, { timeout: 5000 }); // the shot is visible over there
    await expect(other.locator(".mgf-turn")).toContainText("Du bist dran", { timeout: 25_000 });
    const pts = async (p: Page) => p.locator(".mgf-row b").allInnerTexts(); await expect.poll(async () => JSON.stringify(await pts(me)) === JSON.stringify(await pts(other))).toBe(true);
  }
  await b.close(); await expect(a.locator(".wj-end")).toContainText("Du gewinnst", { timeout: 15_000 });
  expect(errors).toEqual([]);
});

test("Schiebepuzzle zeigt seine Zahlen und passt aufs Handy", async ({ browser }) => {
  const a = await person(browser, "Anna"); await a.setViewportSize({ width: 390, height: 844 }); await a.goto(`${HOSTED_SITE}/#/schiebepuzzle`);
  const tile = a.locator(".sp-tile").first(); await expect(tile).toBeVisible();
  expect(await tile.evaluate((e) => getComputedStyle(e, "::before").zIndex)).toBe("-1"); // the colour lies behind the number, not on it
  const box = (await a.locator(".sp-board").boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(390);
});

test("Tauziehen und Air-Hockey: auch der Zweite kann starten, gleicher Stand, Revanche", async ({ browser }) => {
  const st = { "pgl.mg.tw.mode": "online", "pgl.mg.ah.mode": "online", "pgl.mg.ah.goals": "3" }, a = await person(browser, "Anna", st), b = await person(browser, "Ben", st);
  await together(a, b, "/tauziehen");
  for (let round = 0; round < 2; round++) {
    await b.getByRole("button", { name: round ? "Nochmal" : "Spielen", exact: true }).click();
    if (round) for (const p of [a, b]) await expect(p.locator(".mg-result")).toHaveCount(0);
    for (let i = 0; i < 260 && !(await b.locator(".mg-result").isVisible()); i++) { await b.keyboard.press(" "); await b.waitForTimeout(40); }
    await expect(b.locator(".mg-result")).toContainText("Du gewinnst"); await expect(a.locator(".mg-result")).toContainText("Dein Freund gewinnt");
  }
  await together(a, b, "/air-hockey"); await b.getByRole("button", { name: "Anstoß", exact: true }).click();
  const c = (await b.locator("canvas.cv").first().boundingBox())!; await b.mouse.move(c.x + c.width / 2, c.y + c.height * 0.85); await b.mouse.down();
  const score = (p: Page) => p.locator(".mg-side").first().evaluate((e) => ((e as HTMLElement).innerText.match(/^\d+$/gm) ?? []).slice(0, 2).join(":"));
  for (let i = 0; i < 260; i++) { await b.mouse.move(c.x + c.width * (0.5 + 0.3 * Math.sin(i / 3)), c.y + c.height * (0.85 - 0.3 * ((i % 5) / 4))); await b.waitForTimeout(25); if (await a.locator(".mg-online-err").count()) throw new Error("getrennt"); }
  await b.mouse.up(); await a.waitForTimeout(600); await expect.poll(async () => (await score(a)) === (await score(b)) && /^\d+:\d+$/.test(await score(a))).toBe(true);
  await expect(a.locator(".net-wait")).toHaveCount(0); expect(errors).toEqual([]);
});

test("Poker: jeder sieht nur seine Karten, Züge kommen an, Neuladen behält den Platz", async ({ browser }) => {
  const mode = { "pgl.mg.pk.mode": "online" }, a = await person(browser, "Anna", mode), b = await person(browser, "Ben", mode), both = [a, b];
  await together(a, b, "/poker");
  await b.getByRole("button", { name: "Spiel starten" }).click(); // not only the one who made the room can start
  for (const p of both) { await expect(p.locator(".pk-seat")).toHaveCount(2); await expect(p.locator(".pk-seat .pc-face")).toHaveCount(2); await expect(p.locator(".pk-seat .pc-card.down")).toHaveCount(2); }
  // own cards and buttons are on the screen without scrolling, on phones too
  await expect(a.locator(".mg-online.slim")).toBeVisible();
  const size = b.viewportSize()!; await b.setViewportSize({ width: 390, height: 664 }); if (!(await b.locator(".mg-stage.mg-full").count())) await b.getByRole("button", { name: /Vollbild/ }).click();
  await expect.poll(() => b.locator(".pk-side").evaluate((e) => Math.round(e.getBoundingClientRect().bottom))).toBeLessThanOrEqual(676);
  await b.getByRole("button", { name: /Vollbild/ }).click(); await b.setViewportSize(size);
  const cards = (p: Page) => p.locator(".pk-seat .pc-card:not(.down)").evaluateAll((l) => l.map((e) => e.getAttribute("aria-label")));
  const mine = await cards(b); expect(mine).not.toEqual(await cards(a));
  await b.reload(); await b.getByRole("button", { name: "Beitreten" }).waitFor(); // same tab, same player
  const code = (await a.locator(".mg-room-code").innerText()).trim();
  await b.getByLabel("Raumcode").fill(code); await b.getByRole("button", { name: "Beitreten" }).click();
  await expect.poll(() => cards(b)).toEqual(mine);
  // both pay until all five cards are open and the hands are compared
  for (let i = 0; i < 12 && await a.locator(".pk-say.win").count() === 0; i++) for (const p of both) { const k = p.locator(".pk-actions button").nth(1); if (await k.isVisible()) await k.click({ timeout: 1500 }).catch(() => undefined); await p.waitForTimeout(150); }
  for (const p of both) { await expect(p.locator(".pk-say.win").first()).toBeVisible(); await expect(p.locator(".pk-seat .pc-card.down")).toHaveCount(0); await expect(p.locator(".pk-board .pc-card")).toHaveCount(5); }
  expect(await a.locator(".mg-status").innerText()).toBe(await b.locator(".mg-status").innerText());
  for (const p of both) await expect(p.locator(".pk-seat .pc-card.down")).toHaveCount(2, { timeout: 15_000 }); // the next hand comes by itself
  expect(errors).toEqual([]);
});

test("Nullpegel: ein Match, der Gastgeber geht, es läuft weiter, und er kommt an seinen Platz zurück", async ({ browser }) => {
  type Np = { host: unknown; guest: unknown; me: { id: number; name: string; money: number; x: number; z: number } | null; game: { time: number; round: number; players: { id: number; name: string; bot: boolean; x: number; z: number }[] } | null; render: () => void; touch: { my: number }; buy: (i: string) => void };
  const st = { "nullpegel.debug": 1, "nullpegel.settings.v1": { quality: 0, scale: 0.5, shadows: false } }, a = await person(browser, "Anna", st), b = await person(browser, "Ben", st), c = await person(browser, "Cem", st);
  // no graphics card here: the pictures are not drawn, everything else runs
  const calm = async (p: Page) => { await p.waitForFunction(() => (window as unknown as { __np?: Np }).__np, null, { timeout: 60_000 }); await p.evaluate(() => { (window as unknown as { __np: Np }).__np.render = () => undefined; }); };
  const look = (p: Page) => p.evaluate(() => { const e = (window as unknown as { __np: Np }).__np; return { host: !!e.host, guest: !!e.guest, id: e.me?.id ?? -1, name: e.me?.name ?? "", money: e.me?.money ?? -1, t: e.game?.time ?? -1, round: e.game?.round ?? -1, people: (e.game?.players ?? []).filter((q) => !q.bot).map((q) => q.name).sort(), at: Object.fromEntries((e.game?.players ?? []).map((q) => [q.id, [q.x, q.z]])) }; });
  await a.goto(`${HOSTED_SITE}/#/spiele/nullpegel`); await calm(a); await a.getByRole("button", { name: /Mit Freunden/ }).click(); await a.getByRole("button", { name: "Neuen Raum öffnen" }).click();
  const code = (await a.locator(".np-invite b").innerText()).trim();
  for (const p of [b, c]) { await p.goto(`${HOSTED_SITE}/#/spiele/nullpegel?room=${code}&auto=1`); await calm(p); }
  for (const p of [a, b, c]) await expect(p.locator(".np-lobby .np-chip")).toHaveText("3 / 8", { timeout: 20_000 });
  await a.getByRole("button", { name: "Match starten" }).click();
  for (const p of [a, b, c]) await expect.poll(async () => (await look(p)).people, { timeout: 20_000 }).toEqual(["Anna", "Ben", "Cem"]);
  for (const p of [a, b, c]) await expect.poll(async () => (await look(p)).id, { timeout: 10_000 }).toBeGreaterThan(0); // everybody has a figure
  const [A, B, C] = await Promise.all([a, b, c].map(look)); expect(A.host).toBe(true); expect(B.guest && C.guest).toBe(true); expect(B.name).toBe("Ben");
  await b.evaluate(() => (window as unknown as { __np: Np }).__np.buy("vest")); await expect.poll(async () => (await look(b)).money).toBe(150);
  await a.reload(); // the host is gone for a while …
  await expect.poll(async () => (await look(b)).host, { timeout: 15_000 }).toBe(true); expect((await look(b)).id).toBe(B.id); expect((await look(b)).money).toBe(150);
  const before = await look(c); expect(before.guest).toBe(true); expect(before.id).toBe(C.id); await expect.poll(async () => (await look(c)).t, { timeout: 10_000 }).toBeGreaterThan(before.t + 2);
  await expect.poll(async () => (await look(c)).people).toEqual(["Ben", "Cem"]);
  await calm(a); await a.getByRole("button", { name: /Mit Freunden/ }).click().catch(() => undefined); await a.getByLabel("Raumcode").fill(code); await a.getByRole("button", { name: "Beitreten" }).click(); // … and comes back as a guest
  for (const p of [a, b, c]) await expect.poll(async () => (await look(p)).people, { timeout: 20_000 }).toEqual(["Anna", "Ben", "Cem"]);
  const back = await look(a); expect(back.guest).toBe(true); expect(back.host).toBe(false); expect((await look(b)).host).toBe(true);
  // the host's device falls asleep but stays in the room: after a few seconds somebody else goes on, and it joins again when it wakes up
  await b.evaluate(() => { const e = (window as unknown as { __np: { tick: unknown } }).__np; e.tick = () => undefined; });
  await expect.poll(async () => (await look(a)).host || (await look(c)).host, { timeout: 20_000 }).toBe(true);
  await b.evaluate(() => { delete (window as unknown as { __np: { tick?: unknown } }).__np.tick; });
  for (const p of [a, b, c]) await expect.poll(async () => (await look(p)).people, { timeout: 20_000 }).toEqual(["Anna", "Ben", "Cem"]);
  expect((await Promise.all([a, b, c].map(look))).filter((x) => x.host)).toHaveLength(1);
  expect(errors).toEqual([]);
});
