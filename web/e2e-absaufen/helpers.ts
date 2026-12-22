import { readFileSync } from "node:fs";
import { expect, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";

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

/** One person with an own browser context. With a code they arrive through the invite link, without the app's access code. */
export async function person(browser: Browser, name: string, code = "", o: BrowserContextOptions & { line?: "bad" } = {}): Promise<Page> {
  const { line, ...rest } = o;
  const c = await browser.newContext({ locale: "de-DE", ...SMALL, ...rest });
  await c.addInitScript(({ h, invited }) => {
    localStorage.setItem("pgl.absaufen.debug", "1");
    localStorage.setItem("pgl.offlineShell", "true");
    if (!invited) localStorage.setItem("pgl.access", h);
  }, { h: HASH, invited: !!code });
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
  await p.getByTestId(code ? "join" : "create").click();
  await expect(p.getByTestId("room-code")).toBeVisible();
  return p;
}
export const codeOf = async (p: Page) => (await p.getByTestId("room-code").textContent())!.trim();
export const state = (p: Page): Promise<any> => p.evaluate(() => (window as unknown as Win).__absaufen.ui().state);
export const me = (p: Page): Promise<string> => p.evaluate(() => (window as unknown as Win).__absaufen.ui().you);
export const till = async (p: Page) => Number(await p.getByTestId("till").getAttribute("data-money"));
export const phase = (p: Page, name: string, timeout = 15_000) => p.waitForFunction((n) => (window as unknown as Win).__absaufen?.ui().state?.phase === n, name, { timeout });
export const cutLine = (p: Page) => p.evaluate(() => (window as unknown as Win).__absaufen.world.net.drop());
export const look = (p: Page, yaw: number) => p.evaluate((y) => (window as unknown as Win).__absaufen.world.look(y, 0), yaw);

/** Everybody ready, the captain starts, straight into the round. */
export async function start(all: Page[], code: string) {
  await Promise.all(all.slice(1).map((p) => p.getByTestId("ready").click()));
  await expect(all[0].getByTestId("start")).toBeEnabled();
  await all[0].getByTestId("start").click();
  await phase(all[0], "briefing");
  await ctl("phase", code, { left: 0 });
  await Promise.all(all.map((p) => phase(p, "round")));
}
/** Walks up to a table (by remote control) and opens it with the E key like a player. */
export async function openTable(p: Page, name: string, code: string, game: string) {
  await ctl("tp", code, { table: game, name });
  await look(p, 0);
  await p.waitForFunction((g) => (window as unknown as Win).__absaufen.ui().focus?.id === g, game);
  await p.keyboard.press("e");
  await expect(p.getByTestId("place")).toBeVisible();
}
export async function bet(p: Page, chip: string, pick?: number) {
  if (pick !== undefined) await p.locator(".ab-pick").nth(pick).click();
  await p.locator(`.ab-chip-${chip}`).click();
  await p.getByTestId("place").click();
}
/** The same amount in every till and in the server's ledger. */
export async function sameTill(all: Page[], code: string) {
  await expect.poll(async () => {
    const server = (await ctl("state", code)).state.money as number, seen = await Promise.all(all.map(till));
    return seen.every((m) => m === server) ? "same" : `${server} / ${seen.join(" ")}`;
  }).toBe("same");
}
export const leaveAll = (all: Page[]) => Promise.all(all.map((p) => p.context().close()));
