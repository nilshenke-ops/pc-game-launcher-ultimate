// "Angemeldete Geräte" on the hosted site: two phones and a PC in one account against the real worker code on a real SQL database.
import { cpSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { devices, expect, test, type Browser } from "@playwright/test";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as unknown as { DatabaseSync: new (p: string) => { prepare(s: string): { all(...a: unknown[]): unknown[]; run(...a: unknown[]): { changes: number } } } };
function d1() {
  const db = new DatabaseSync(":memory:");
  const stmt = (sql: string, a: unknown[] = []) => { const args = a.slice(0, Math.max(0, ...[...sql.matchAll(/\?(\d+)/g)].map((m) => Number(m[1])))); const run = async () => (/^\s*select|returning/i.test(sql) ? { results: db.prepare(sql).all(...args), meta: { changes: 0 } } : { results: [], meta: { changes: Number(db.prepare(sql).run(...args).changes) } }); return { bind: (...b: unknown[]) => stmt(sql, b), first: async () => (await run()).results[0] ?? null, all: run, run }; };
  return { prepare: (s: string) => stmt(s), batch: async (l: { run(): Promise<unknown> }[]) => { const r = []; for (const x of l) r.push(await x.run()); return r; } };
}

/** An empty account as the page itself seals it (iv ‖ AES-GCM). */
async function sealed() { const iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey("raw", new TextEncoder().encode("x".repeat(32)), "AES-GCM", false, ["encrypt"]), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode('{"v":3,"prefs":{},"local":{}}'))); return Buffer.concat([iv, c]).toString("base64"); }

test("Angemeldete Geräte: Anzahl, Name und Ort von selbst, genauer Ort nur auf Wunsch, Abmelden wirkt auf dem anderen Gerät", async ({ browser }) => {
  test.setTimeout(170_000);
  const dir = mkdtempSync(join(tmpdir(), "pgl-dev-")); cpSync(resolve(fileURLToPath(new URL(".", import.meta.url)), "../../cloud-account-worker/src"), dir, { recursive: true }); writeFileSync(join(dir, "package.json"), '{"type":"module"}');
  const worker = (await import(pathToFileURL(join(dir, "index.js")).href)).default as { fetch(r: Request, e: unknown): Promise<Response> }, env = { DB: d1(), ALLOWED_ORIGINS: "*" }, key = "ab".repeat(32), bodies: string[] = [], errors: string[] = [];
  const ask = async (path: string, body: string, city: string) => { const r = new Request(`https://x${path}`, { method: "POST", body }); Object.defineProperty(r, "cf", { value: { city, region: "Niedersachsen", country: "DE" } }); return worker.fetch(r, env); };
  await ask("/api/account/register", JSON.stringify({ user: "nils", key, blob: await sealed() }), "Lüneburg"); await ask("/api/sync/token", JSON.stringify({ user: "nils", key, device: "PC Victus" }), "Lüneburg");
  const open = async (b: Browser, model: string, city: string, hash: string, auth = key) => {
    const ctx = await b.newContext({ ...devices["Pixel 7"], userAgent: devices["Pixel 7"].userAgent.replace(/Android [\d.]+; [^)]+/, "Android 16; " + model), locale: "de-DE", geolocation: { latitude: 53.293, longitude: 10.507 } });
    await ctx.addInitScript(([access, k]) => { localStorage.setItem("pgl.access", access); Object.defineProperty(navigator, "userAgentData", { value: undefined }); if (!sessionStorage.getItem("once")) { sessionStorage.setItem("once", "1"); localStorage.setItem("pgl.designAccount", JSON.stringify({ user: "nils", auth: k, enc: btoa("x".repeat(32)), cloud: true, savedAt: 1 })); } }, [ACCESS_HASH, auth]);
    const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(String(e))); await page.routeWebSocket(/\/api\/link\//, (ws) => ws.close());
    await page.route(/\/api\/(sync|account)\//, async (route) => { const q = route.request(); if (q.method() !== "POST") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } }); bodies.push(q.postData()!); const r = await ask(new URL(q.url()).pathname, q.postData()!, city); await route.fulfill({ status: r.status, headers: { ...Object.fromEntries(r.headers), "access-control-allow-origin": "*" }, body: await r.text() }); });
    await page.goto(`${HOSTED_SITE}/${hash}`); return { page, ctx };
  };
  const old = await open(browser, "SM-S928B", "Hamburg", "#/library"), phone = await open(browser, "Pixel 10", "Lüneburg", "#/settings?s=connection"), p = phone.page, dlg = p.getByRole("dialog");
  await expect(p.getByText("Mit deinem Konto sind 3 Geräte verbunden.")).toBeVisible({ timeout: 40_000 }); for (const n of ["Pixel 10 in Lüneburg", "Galaxy S24 Ultra in Hamburg", "Victus in Lüneburg"]) await expect(p.getByText(n, { exact: true })).toBeVisible();
  await p.screenshot({ path: test.info().outputPath("connection.png"), fullPage: true });
  await p.getByText("Pixel 10 in Lüneburg").click(); await expect(dlg.getByText("Lüneburg (ungefähr)")).toBeVisible(); const sw = dlg.getByRole("switch", { name: /Genauen Ort/ });
  await sw.click(); await expect(p.getByText(/Standort ist für diese Seite nicht erlaubt/)).toBeVisible(); await expect(sw).not.toBeChecked();
  await phone.ctx.grantPermissions(["geolocation"]); await sw.click(); await expect(sw).toBeChecked(); await expect(dlg.getByText("Scharnebeck", { exact: true })).toBeVisible(); await p.waitForTimeout(400); await p.screenshot({ path: test.info().outputPath("sheet.png") }); await dlg.getByRole("button", { name: "Fertig" }).click();
  await expect(p.getByText("Pixel 10 in Scharnebeck", { exact: true })).toBeVisible(); const sent = bodies.join("\n"); for (const x of ["Scharnebeck", "53.29", "10.507"]) expect(sent).not.toContain(x);   // sealed, and never a position
  await p.getByText("Galaxy S24 Ultra in Hamburg").click(); await dlg.getByRole("button", { name: "Gerät abmelden" }).click(); await p.getByRole("button", { name: "Abmelden", exact: true }).click(); await expect(p.getByText("Mit deinem Konto sind 2 Geräte verbunden.")).toBeVisible();
  await expect.poll(() => old.page.evaluate(() => localStorage.getItem("pgl.designAccount")), { timeout: 30_000 }).toMatch(/^null$|^$/).catch(async () => expect(await old.page.evaluate(() => localStorage.getItem("pgl.designAccount"))).toBeNull());
  // a phone with an old login: said without blaming a changed password, not sent again and again, and signed in by a code instead of the password
  const stale = await open(browser, "Pixel 9", "Lüneburg", "#/control", "cd".repeat(32)), q = stale.page, d2 = q.getByRole("dialog"), card = q.locator(".wake-card"); await expect(card.getByText(/noch eine alte Anmeldung/)).toBeVisible({ timeout: 30_000 }); await q.screenshot({ path: test.info().outputPath("stale.png") });
  const tries = bodies.filter((x) => x.includes("cd".repeat(32))).length; await q.waitForTimeout(12_000); expect(bodies.filter((x) => x.includes("cd".repeat(32))).length - tries).toBeLessThanOrEqual(1);
  await p.getByRole("button", { name: "Weiteres Gerät anmelden" }).click(); const code = (await dlg.locator("output").filter({ hasText: /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/ }).textContent())!; await p.screenshot({ path: test.info().outputPath("code.png") }); expect(bodies.join("")).not.toContain(code.replaceAll("-", ""));
  await card.getByRole("button", { name: "Mit Code anmelden" }).click(); await d2.getByLabel("Code").fill("AAAA-AAAA-AAAA"); await d2.getByRole("button", { name: "Anmelden", exact: true }).click(); await expect(d2.getByText(/stimmt nicht oder ist abgelaufen/)).toBeVisible();
  await d2.getByLabel("Code").fill(code.toLowerCase()); await d2.getByRole("button", { name: "Anmelden", exact: true }).click(); await expect(d2).toHaveCount(0, { timeout: 15_000 }); await expect(card.getByText(/noch eine alte Anmeldung/)).toHaveCount(0);
  expect(await q.evaluate(() => (JSON.parse(localStorage.getItem("pgl.designAccount")!) as { auth: string }).auth)).toBe(key);
  await dlg.getByRole("button", { name: "Fertig" }).click(); await expect(p.getByText("Mit deinem Konto sind 3 Geräte verbunden.")).toBeVisible({ timeout: 40_000 });
  expect(errors).toEqual([]);
});

test("Freunde finden: suchen, anfragen, annehmen, eigener Name nur für einen selbst", async ({ browser }) => {
  test.setTimeout(170_000);
  const dir = mkdtempSync(join(tmpdir(), "pgl-dev-")); cpSync(resolve(fileURLToPath(new URL(".", import.meta.url)), "../../cloud-account-worker/src"), dir, { recursive: true }); writeFileSync(join(dir, "package.json"), '{"type":"module"}');
  const worker = (await import(pathToFileURL(join(dir, "index.js")).href)).default as { fetch(r: Request, e: unknown): Promise<Response> }, env = { DB: d1(), ALLOWED_ORIGINS: "*" }, key = "ab".repeat(32), bodies: string[] = [], errors: string[] = [];
  const ask = async (path: string, body: string, city: string) => { const r = new Request(`https://x${path}`, { method: "POST", body }); Object.defineProperty(r, "cf", { value: { city, region: "Niedersachsen", country: "DE" } }); return worker.fetch(r, env); };
  await ask("/api/account/register", JSON.stringify({ user: "nils", key, blob: await sealed() }), "Lüneburg"); await ask("/api/sync/token", JSON.stringify({ user: "nils", key, device: "PC Victus" }), "Lüneburg");
  const open = async (b: Browser, model: string, city: string, hash: string, user = "nils") => {
    const auth = user === "nils" ? key : "cd".repeat(32), ctx = await b.newContext({ ...devices["Pixel 7"], userAgent: devices["Pixel 7"].userAgent.replace(/Android [\d.]+; [^)]+/, "Android 16; " + model), locale: "de-DE", geolocation: { latitude: 53.293, longitude: 10.507 } });
    await ctx.addInitScript(([access, k, u]) => { localStorage.setItem("pgl.access", access); Object.defineProperty(navigator, "userAgentData", { value: undefined }); if (!sessionStorage.getItem("once")) { sessionStorage.setItem("once", "1"); localStorage.setItem("pgl.designAccount", JSON.stringify({ user: u, auth: k, enc: btoa("x".repeat(32)), cloud: true, savedAt: 1 })); } }, [ACCESS_HASH, auth, user]);
    const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(String(e))); await page.routeWebSocket(/\/api\/link\//, (ws) => ws.close());
    await page.route(/\/api\/(sync|account)\//, async (route) => { const q = route.request(); if (q.method() !== "POST") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } }); bodies.push(q.postData()!); const r = await ask(new URL(q.url()).pathname, q.postData()!, city); await route.fulfill({ status: r.status, headers: { ...Object.fromEntries(r.headers), "access-control-allow-origin": "*" }, body: await r.text() }); });
    await page.goto(`${HOSTED_SITE}/${hash}`); return { page, ctx };
  };
  await ask("/api/account/register", JSON.stringify({ user: "anna", key: "cd".repeat(32), blob: await sealed() }), "Berlin");
  const nils = await open(browser, "Pixel 10", "Lüneburg", "#/friends?tab=live"), anna = await open(browser, "Pixel 9", "Berlin", "#/friends?tab=live", "anna"), n = nils.page, a = anna.page;
  await n.getByLabel("Namen suchen").fill("an"); await n.getByRole("button", { name: "anna anfragen" }).click(); await expect(n.getByText("Angefragt")).toBeVisible();
  await expect(a.getByText("Freundschaftsanfragen")).toBeVisible({ timeout: 30_000 }); await a.screenshot({ path: test.info().outputPath("ask.png"), fullPage: true }); await a.getByRole("button", { name: "Annehmen" }).click(); await expect(a.getByText("Freundschaftsanfragen")).toHaveCount(0); await expect(a.locator(".fl-list li", { hasText: "nils" }).first()).toBeVisible();
  const friend = n.locator(".fl-list li", { has: n.getByRole("button", { name: "Entfernen" }) }); await expect(friend).toContainText("anna", { timeout: 30_000 });
  await friend.getByRole("button", { name: "Eigener Name für anna" }).click(); await friend.getByRole("textbox").fill("Schwesterherz"); await friend.getByRole("textbox").press("Enter"); await expect(friend).toContainText("Schwesterherz anna"); expect(bodies.join("")).not.toContain("Schwesterherz");
  await n.getByLabel("So heißt du für andere").fill("Anna"); await n.getByLabel("So heißt du für andere").press("Enter"); await expect(n.getByText("Diesen Namen benutzt schon jemand.")).toBeVisible(); await n.screenshot({ path: test.info().outputPath("friends.png"), fullPage: true });
  expect(errors).toEqual([]);
});
