import { readFileSync } from "node:fs";
import { expect, type Browser, type BrowserContext, type BrowserContextOptions, type Page } from "@playwright/test";

const HASH = /ACCESS_HASH\s*=\s*"([^"]+)"/.exec(readFileSync(new URL("../src/lib/access.ts", import.meta.url), "utf8"))?.[1] ?? "";
const SMALL = { viewport: { width: 640, height: 400 } };
/* eslint-disable @typescript-eslint/no-explicit-any */
type Win = { __absaufen: { ui(): any; world: any; setUi(o: object): void } };

export const errors: string[] = [];
/** Messages of the surrounding app in development mode (no companion is running) and of the software renderer. */
const OTHER = /5183\/ws|2579|500 \(Internal|slider-vertical|GPU stall|THREE.Clock|WebSocket connection to|ERR_CONNECTION/;

/** The remote control of the test server (see src/absaufen/tests/test-server.ts). */
export async function ctl(path: string, room: string, o: Record<string, string | number> = {}): Promise<any> {
  const q = new URLSearchParams({ room, ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v)])) });
  return (await fetch(`http://127.0.0.1:2578/${path}?${q}`)).json();
}

/** Nothing outside this computer is asked: the surrounding app gets empty answers, whether there is a network or not. */
export async function alone(c: BrowserContext) {
  const here = (u: URL) => ["localhost", "127.0.0.1"].includes(u.hostname);
  await c.route((u) => /^https?:$/.test(u.protocol) && !here(u), (r) => r.fulfill({ status: 200, body: "", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } }));
  await c.routeWebSocket((u) => !here(u), () => { /* open, and silent */ });
}

/** One person with an own browser context. With a code they arrive through the invite link, without the app's access code. */
export async function person(browser: Browser, name: string, code = "", o: BrowserContextOptions & { line?: "bad"; /** play with the buttons in the room, not in the window at the edge */ hands?: boolean; /** at most this many pictures in a second */ frames?: number; /** the simplest picture, for many pages on one computer */ plain?: boolean } = {}): Promise<Page> {
  const { line, hands, frames, plain, ...rest } = o;
  const c = await browser.newContext({ locale: "de-DE", ...SMALL, ...rest });
  await c.addInitScript(({ h, invited, hands, frames, plain }) => {
    localStorage.setItem("pgl.absaufen.debug", "1");
    localStorage.setItem("pgl.offlineShell", "true");
    if (frames) { let next = 0; window.requestAnimationFrame = (f) => { const now = performance.now(); next = next > now ? next : now + 1000 / frames; return window.setTimeout(() => f(performance.now()), next - now); }; window.cancelAnimationFrame = (n) => clearTimeout(n); }
    if (!invited) localStorage.setItem("pgl.access", h);
    if (!localStorage.getItem("pgl.absaufen.settings")) localStorage.setItem("pgl.absaufen.settings", JSON.stringify({ filmSeen: true, simple: hands ? "off" : "on", ...(plain ? { quality: "low", sharp: 0.5 } : {}) }));
  }, { h: HASH, invited: !!code, hands: !!hands, frames: frames ?? 0, plain: !!plain });
  await alone(c);
  if (line === "bad") await c.addInitScript(() => {
    const Real = window.WebSocket;
    window.WebSocket = new Proxy(Real, { construct: (T, [url, ...r]) => new T(String(url).replace(/^ws:\/\/[^/]+\/api\/absaufen/, "ws://127.0.0.1:2579/api/absaufen"), ...r) });
  });
  const p = await c.newPage();
  p.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !OTHER.test(m.text() + (m.location().url ?? ""))) errors.push(`${name}: ${m.text().slice(0, 300)}`); });
  p.on("pageerror", (e) => errors.push(`${name}: ${String(e.stack ?? e).slice(0, 600)}`));
  await p.goto(`/#/spiele/absaufen${code ? `?raum=${code}` : ""}`);
  await p.waitForFunction(() => (window as unknown as Win).__absaufen?.ui().ready3d, null, { timeout: 60_000 });
  await p.getByTestId("name").fill(name);
  await p.getByTestId(code ? "join" : "create").click(); await p.getByTestId("film-skip").click(); // with a crew the story film comes first
  // as long as for the world itself: six pages of software 3D on one core take turns, and the lobby is painted late
  await expect(p.getByTestId("room-code")).toBeVisible({ timeout: 60_000 });
  return p;
}
export const codeOf = async (p: Page) => (await p.getByTestId("room-code").textContent())!.trim();
export const state = (p: Page): Promise<any> => p.evaluate(() => (window as unknown as Win).__absaufen.ui().state);
export const me = (p: Page): Promise<string> => p.evaluate(() => (window as unknown as Win).__absaufen.ui().you);
export const till = async (p: Page) => Number(await p.getByTestId("till").getAttribute("data-money"));
export const phase = (p: Page, name: string, timeout = 15_000) => p.waitForFunction((n) => (window as unknown as Win).__absaufen?.ui().state?.phase === n, name, { timeout });
export const cutLine = (p: Page) => p.evaluate(() => (window as unknown as Win).__absaufen.world.net.drop());
export const look = (p: Page, yaw: number) => p.evaluate((y) => (window as unknown as Win).__absaufen.world.look(y, 0), yaw);

/** Clicks the real middle of a button. The game enlarges its interface with CSS zoom, which Playwright's own click does not take into account. */
export async function tap(p: Page, id: string) {
  await expect(p.getByTestId(id)).toBeEnabled();
  const at = await p.getByTestId(id).evaluate(async (e) => {
    e.scrollIntoView({ block: "center" });
    let r = e.getBoundingClientRect();
    for (let still = 0, n = 0; still < 3 && n < 120; n++) { // windows slide in: wait until the button rests, as Playwright does
      await new Promise((go) => requestAnimationFrame(go));
      const next = e.getBoundingClientRect(); still = Math.abs(next.x - r.x) + Math.abs(next.y - r.y) < 0.5 ? still + 1 : 0; r = next;
    }
    const x = r.x + r.width / 2, y = r.y + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, free: !!hit && (e === hit || e.contains(hit)) };
  });
  expect(at.free, `${id} is covered`).toBe(true);
  await p.mouse.click(at.x, at.y);
}
/** Everybody ready, the captain casts off, the crew stands in the harbour. */
export async function harbour(all: Page[]) {
  await Promise.all(all.slice(1).map((p) => p.getByTestId("ready").click()));
  await expect(all[0].getByTestId("start")).toBeEnabled();
  await all[0].getByTestId("start").click();
  await Promise.all(all.map((p) => phase(p, "harbour")));
}
export async function board(p: Page) {
  // while walking the mouse belongs to the view; a key pressed in the very moment the harbour opens can come too early
  await expect(async () => { if (!await p.getByTestId("tab-plan").isVisible()) await p.keyboard.press("Tab"); await expect(p.getByTestId("tab-plan")).toBeVisible({ timeout: 4000 }); }).toPass({ timeout: 20_000 });
  await tap(p, "tab-plan");
  await tap(p, "boat");
}
/** Everybody gets into the boat, it takes the crew to the ship, the round begins. */
export async function sail(all: Page[], code: string) {
  await Promise.all(all.map(board));
  await phase(all[0], "briefing", 30_000);
  if (code) await ctl("phase", code, { left: 0 });
  await Promise.all(all.map((p) => phase(p, "round", 30_000)));
}
/** Through lobby and harbour into the round. With `games` the deck is dealt until those tables are on board. */
export async function start(all: Page[], code: string, games = "") {
  await harbour(all); await sail(all, code);
  if (games) { await ctl("deal", code, { n: 1, game: games }); await Promise.all(all.map((p) => p.waitForFunction((g) => { const s = (window as unknown as Win).__absaufen.ui().state; return s?.phase === "round" && g.split(",").every((x) => s.tables.some((t: { game: string }) => t.game === x)); }, games))); }
}
/** Walks up to a table (by remote control) and opens it with the E key like a player. */
export async function openTable(p: Page, name: string, code: string, game: string) {
  const spot = (await ctl("tp", code, { table: game, name })).tables.find((t: { game: string }) => t.game === game);
  await p.waitForFunction(([x, z]) => { const q = (window as unknown as Win).__absaufen.world.position(); return Math.hypot(q.x - x, q.z - z) < 3; }, [spot.x, spot.z] as const);
  await look(p, 0);
  await p.waitForFunction((id) => (window as unknown as Win).__absaufen.ui().focus?.id === id, spot.id as string);
  await p.keyboard.press("e");
  await expect(p.getByTestId("place")).toBeVisible();
}
/** Chips count from 0: 1, 5, 10 and 25 % of the bill. */
export async function bet(p: Page, chip: number, pick?: number) {
  if (pick !== undefined) await tap(p, `pick-${pick}`);
  await tap(p, `chip-${chip}`);
  await tap(p, "place");
}
/** The same amount in every till and in the server's ledger. */
export async function sameTill(all: Page[], code: string) {
  await expect.poll(async () => {
    const server = (await ctl("state", code)).state.money as number, seen = await Promise.all(all.map(till));
    return seen.every((m) => m === server) ? "same" : `${server} / ${seen.join(" ")}`;
  }, { timeout: 40_000 }).toBe("same"); // six pages without a graphics chip answer slowly
}
export const leaveAll = (all: Page[]) => Promise.all(all.map((p) => p.context().close()));
