// "PC einschalten" on the hosted site: set-up, start signal, honest states – and who may do it. The cloud is the real worker code
// (cloud-account-worker/src) running inside this test on a real SQL database; only the FRITZ!Box is rebuilt. Its own rules: src/lib/wake-worker.test.ts.
import { cpSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { expect, test, devices, type Browser } from "@playwright/test";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as unknown as { DatabaseSync: new (p: string) => { prepare(s: string): { all(...a: unknown[]): unknown[]; run(...a: unknown[]): { changes: number } } } };
function d1() {
  const db = new DatabaseSync(":memory:");
  const stmt = (sql: string, a: unknown[] = []) => {
    const run = async () => { if (/^\s*select|returning/i.test(sql)) { const rows = db.prepare(sql).all(...a); return { results: rows, meta: { changes: rows.length } }; } return { results: [], meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; };
    return { bind: (...b: unknown[]) => stmt(sql, b), first: async () => (await run()).results[0] ?? null, all: run, run };
  };
  return { prepare: (sql: string) => stmt(sql), batch: async (l: { run(): Promise<unknown> }[]) => { const r = []; for (const x of l) r.push(await x.run()); return r; } };
}

test("PC einschalten: einrichten, nur freigegebene Geräte, Einladung für ein anderes Konto, Status folgt dem echten Verlauf", async ({ browser }) => {
  test.setTimeout(150_000);
  // The worker's files are ES modules without a package.json next to them: Node takes them from a folder that says so.
  const dir = mkdtempSync(join(tmpdir(), "pgl-wake-")); cpSync(resolve(fileURLToPath(new URL(".", import.meta.url)), "../../cloud-account-worker/src"), dir, { recursive: true }); writeFileSync(join(dir, "package.json"), '{"type":"module"}');
  const worker = (await import(pathToFileURL(join(dir, "index.js")).href)).default as { fetch(r: Request, e: unknown): Promise<Response> };
  const env = { DB: d1(), ALLOWED_ORIGINS: "*" }, box = { active: false, woke: 0 }, real = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    if (!String(url).includes("myfritz.net")) return real(url, init);
    const h = new Headers(init?.headers);
    if (!h.get("authorization")) return new Response("", { status: 401, headers: { "WWW-Authenticate": 'Digest realm="r", nonce="n", qop="auth"' } });
    if (h.get("soapaction")?.includes("WakeOnLAN")) { box.woke++; return new Response("<ok/>"); }
    return new Response(`<NewIPAddress>192.168.178.40</NewIPAddress><NewActive>${box.active ? 1 : 0}</NewActive><NewHostName>Victus</NewHostName><NewInterfaceType>Ethernet</NewInterfaceType>`);
  }) as typeof fetch;
  const key = (n: number) => n.toString(16).padStart(2, "0").repeat(32), api = async (path: string, body: object) => (await worker.fetch(new Request(`https://x/api/${path}`, { method: "POST", body: JSON.stringify(body) }), env)).json() as Promise<Record<string, unknown>>;
  await api("account/register", { user: "nils", key: key(1), blob: "AAAA" }); await api("account/register", { user: "anna", key: key(2), blob: "AAAA" });
  const errors: string[] = [];
  const person = async (b: Browser, user: string, n: number, device: string, hash = "#/control") => {
    const ctx = await b.newContext({ ...devices[device], locale: "de-DE" });
    await ctx.addInitScript(([access, u, auth, enc]) => { localStorage.setItem("pgl.access", access); if (!localStorage.getItem("pgl.designAccount")) localStorage.setItem("pgl.designAccount", JSON.stringify({ user: u, auth, enc, cloud: true, savedAt: 1 })); }, [ACCESS_HASH, user, key(n), Buffer.alloc(32, n).toString("base64")] as const);
    const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(String(e)));
    await page.routeWebSocket(/\/api\/link\//, (ws) => ws.close());   // no real cloud in this test
    await page.route(/\/api\/(sync|account)\//, async (route) => {
      const q = route.request(), r = await worker.fetch(new Request(q.url(), { method: q.method(), body: q.method() === "POST" ? q.postData() : undefined }), env);
      await route.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: await r.text() });
    });
    await page.goto(`${HOSTED_SITE}/${hash}`); return { page, card: page.locator(".wake-card"), ctx };
  };
  try {
    // ---- the phone sets it up by hand (the PC is off, so it cannot do it itself)
    const phone = await person(browser, "nils", 1, "Pixel 7"), dlg = phone.page.getByRole("dialog");
    await expect(phone.card.getByText("Noch nicht eingerichtet")).toBeVisible({ timeout: 30_000 });
    await expect(phone.card.getByRole("button", { name: "PC einschalten", exact: true })).toHaveCount(0);           // no fake button
    await phone.card.getByRole("button", { name: "Jetzt einrichten" }).click();
    await dlg.getByLabel("MyFRITZ!-Adresse der FRITZ!Box").fill("https://abc123def456.myfritz.net:44321"); await expect(dlg.getByLabel("HTTPS-Port")).toHaveValue("44321");
    await dlg.getByLabel("FRITZ!Box-Benutzer").fill("jarvis"); await dlg.getByLabel("Kennwort dieses Benutzers").fill("streng-geheim-99"); await dlg.getByLabel("MAC-Adresse des LAN-Anschlusses am PC").fill("aa-bb-cc-dd-ee-ff");
    await dlg.getByRole("button", { name: "Prüfen und speichern" }).click(); await expect(dlg.getByText(/Dieses Gerät darf den PC jetzt einschalten/)).toBeVisible();
    await phone.page.screenshot({ path: test.info().outputPath("setup.png") });
    await dlg.getByRole("button", { name: "Fertig" }).click(); await expect(phone.card.getByText("PC ausgeschaltet")).toBeVisible();
    // nothing of the access lies on the device, readable or sealed
    const stored = await phone.page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage)))); for (const x of ["streng-geheim-99", "abc123def456", "AA:BB:CC", '"pgl.wake":']) expect(stored).not.toContain(x);

    // ---- a second device of the same account sees nothing until it is allowed
    const tablet = await person(browser, "nils", 1, "iPad Pro 11");
    await expect(tablet.card.getByText("Dieses Gerät ist nicht freigegeben")).toBeVisible({ timeout: 30_000 }); await expect(tablet.card.getByRole("button", { name: "PC einschalten", exact: true })).toHaveCount(0);
    await tablet.card.getByRole("button", { name: "Freigabe anfragen" }).click(); await expect(tablet.card.getByText("Wartet auf Freigabe")).toBeVisible();
    await phone.page.reload(); await expect(phone.card.getByText(/möchte den PC einschalten dürfen/)).toBeVisible({ timeout: 30_000 }); await phone.page.screenshot({ path: test.info().outputPath("ask.png") });
    await phone.card.getByRole("button", { name: "Erlauben" }).click(); await expect(phone.card.getByText(/möchte den PC einschalten dürfen/)).toHaveCount(0);
    await tablet.page.reload(); await expect(tablet.card.getByRole("button", { name: "PC einschalten", exact: true })).toBeVisible({ timeout: 30_000 });

    // ---- the button is also where "offline" is said, and JARVIS knows the order – only on allowed devices
    await tablet.page.goto(`${HOSTED_SITE}/#/`); await expect(tablet.page.locator("main").getByRole("button", { name: "PC einschalten", exact: true }).first()).toBeVisible({ timeout: 30_000 }); await tablet.page.screenshot({ path: test.info().outputPath("home.png") });
    const tv = await person(browser, "nils", 1, "Pixel 7", "#/"); await tv.page.waitForTimeout(2500); await expect(tv.page.getByRole("button", { name: "PC einschalten", exact: true })).toHaveCount(0);
    await tv.page.goto(`${HOSTED_SITE}/#/assistant`); await tv.page.getByRole("textbox").first().fill("Mach den PC an"); await tv.page.keyboard.press("Enter"); await expect(tv.page.getByText(/Dieses Gerät darf den PC noch nicht einschalten/).first()).toBeVisible({ timeout: 15_000 }); expect(box.woke).toBe(0); await tv.ctx.close();
    await tablet.page.goto(`${HOSTED_SITE}/#/control`);

    // ---- another account: only by invitation, and only on/off
    await phone.card.getByRole("button", { name: "Zugriff" }).click(); await dlg.getByLabel("Kontoname").fill("Anna"); await dlg.getByRole("button", { name: "Einladen" }).click();
    const link = String(await dlg.getByText(/#\/control\?pc=/).textContent()).match(/#\/control\?pc=[\w.-]+/)![0]; await phone.page.screenshot({ path: test.info().outputPath("people.png") }); await dlg.getByRole("button", { name: "Fertig" }).click();
    const anna = await person(browser, "anna", 2, "Pixel 7"); await expect(anna.card.getByText("Noch nicht eingerichtet")).toBeVisible({ timeout: 30_000 }); await expect(anna.card.getByText("Victus")).toHaveCount(0);
    await anna.page.goto(`${HOSTED_SITE}/${link}`); await anna.card.getByRole("button", { name: "Annehmen" }).click(); await expect(anna.card.getByText(/von nils · aus/)).toBeVisible({ timeout: 15_000 });
    await anna.page.screenshot({ path: test.info().outputPath("guest.png") }); await expect(anna.card).not.toContainText(/192\.168|AA:BB|myfritz/);

    // ---- the start: sent once, then the honest sequence
    await tablet.card.getByRole("button", { name: "PC einschalten", exact: true }).click(); await expect(tablet.card.getByText("PC wird gestartet")).toBeVisible(); await expect(tablet.card.getByRole("button", { name: "Wird gestartet …" })).toBeDisabled(); await expect.poll(() => box.woke).toBe(1);
    box.active = true; await expect(tablet.card.getByText("PC startet gerade")).toBeVisible({ timeout: 20_000 });
    const pcToken = String((await api("sync/token", { user: "nils", key: key(1), device: "PC" })).token); await new Promise((r) => setTimeout(r, 1000)); await api("sync/push", { user: "nils", token: pcToken, pc: "VICTUS", items: [{ item: "test.item", ver: "abcdefgh", parts: ["AAAA"] }] });
    await expect(tablet.card.getByText("Verbindung wird hergestellt")).toBeVisible({ timeout: 25_000 }); expect(box.woke).toBe(1);

    // ---- taken away: at once, without a reload on the other side doing anything
    await phone.card.getByRole("button", { name: "Zugriff" }).click(); await dlg.locator(".wake-row", { hasText: "anna" }).getByRole("button", { name: "Entziehen" }).click(); await phone.page.getByRole("dialog").last().getByRole("button", { name: "Entziehen", exact: true }).last().click();
    await expect(dlg.locator(".wake-row", { hasText: "anna" })).toHaveCount(0); await anna.page.reload(); await expect(anna.card.getByText("Noch nicht eingerichtet")).toBeVisible({ timeout: 30_000 }); await expect(anna.card.getByText("Victus")).toHaveCount(0);

    expect(errors).toEqual([]);
    for (const p of [phone, tablet, anna]) await p.ctx.close();
  } finally { globalThis.fetch = real; }
});

test("Wecken ohne Cloud: in der Nexus-App direkt ins WLAN – Liste, Gruppen, Status, falsches Cloud-Passwort stört nicht; im Browser ehrlich erklärt", async ({ browser }) => {
  test.setTimeout(90_000);
  const open = async (app: boolean, ua: string) => {
    const ctx = await browser.newContext({ ...devices["Pixel 7"], userAgent: ua, locale: "de-DE" });
    await ctx.addInitScript(([access, withApp]) => {
      localStorage.setItem("pgl.access", access as string); if (!localStorage.getItem("pgl.designAccount")) localStorage.setItem("pgl.designAccount", JSON.stringify({ user: "nils", auth: "ab".repeat(32), enc: btoa("x".repeat(32)), cloud: true, savedAt: 1 }));
      // the address the PC told this phone the last time it was on
      if (!localStorage.getItem("pgl.cache.wol.info")) localStorage.setItem("pgl.cache.wol.info", JSON.stringify({ at: 1, data: { adapters: [{ name: "LAN", kind: "ethernet", mac: "AA:BB:CC:DD:EE:01", up: true, ip: "192.168.178.40" }], suggestedMac: "AA:BB:CC:DD:EE:01", windows: true, checkedAt: "", checks: [] } }));
      if (!withApp) return;
      const w = window as unknown as { sent: Record<string, unknown>[]; on: Set<string>; NexusLan: { onmessage: ((e: { data: string }) => void) | null; postMessage(s: string): void } }; w.sent = []; w.on = new Set();
      w.NexusLan = { onmessage: null, postMessage(s) { const q = JSON.parse(s) as { id: number; do: string; ip?: string }; if (["wake", "pin"].includes(q.do)) w.sent.push(q); setTimeout(() => w.NexusLan.onmessage?.({ data: JSON.stringify(q.do === "ping" ? { id: q.id, ok: true, ms: w.on.has(q.ip!) ? 7 : -1 } : { id: q.id, ok: true }) }), 20); } };
    }, [ACCESS_HASH, app] as const);
    const page = await ctx.newPage(); await page.routeWebSocket(/\/api\/link\//, (ws) => ws.close());
    await page.route(/\/api\/(sync|account)\//, (r) => r.fulfill({ status: 401, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, contentType: "application/json", body: JSON.stringify({ ok: false, error: "unauthorized", message: "Benutzername oder Passwort falsch." }) }));
    await page.goto(`${HOSTED_SITE}/#/wake`); return { page, ctx };
  };
  const ANDROID = devices["Pixel 7"].userAgent, sent = (p: typeof page) => p.evaluate(() => (window as unknown as { sent: { do: string; mac?: string; macs?: string; count: number }[] }).sent);
  const { page, ctx } = await open(true, ANDROID);
  const row = (n: string) => page.locator(".lan-row, .wake-hero", { hasText: n }), dlg = page.getByRole("dialog");
  await expect(row("PC")).toContainText("Aus", { timeout: 30_000 });                                     // there by itself, without typing
  await row("PC").getByRole("button", { name: /einschalten/ }).click(); await expect(row("PC")).toContainText("Wird eingeschaltet"); await expect(page.getByRole("progressbar")).toBeVisible(); expect((await sent(page))[0]).toMatchObject({ do: "wake", mac: "AA:BB:CC:DD:EE:01", count: 5 });
  await page.evaluate(() => (window as unknown as { on: Set<string> }).on.add("192.168.178.40")); await expect(row("PC")).toContainText("An · 7 ms", { timeout: 12_000 });
  for (const [n, m] of [["Fernseher", "a483e75d104c"], ["Konsole", "A4-83-E7-5D-10-4D"]]) { await page.getByRole("button", { name: "Gerät", exact: true }).click(); await dlg.getByLabel("Name", { exact: true }).fill(n); await dlg.getByLabel("MAC-Adresse").fill(m); if (n === "Fernseher") { await dlg.getByRole("button", { name: "Neue Gruppe" }).click(); await dlg.getByLabel("Name der Gruppe").fill("Wohnzimmer"); } else await dlg.getByRole("button", { name: "Wohnzimmer" }).click(); if (n === "Konsole") await page.screenshot({ path: test.info().outputPath("lan-edit.png") }); await dlg.getByRole("button", { name: "Speichern" }).click(); await expect(dlg).toBeHidden(); }
  await page.getByRole("region", { name: "Wohnzimmer" }).getByRole("button", { name: "Alle wecken" }).click(); await expect.poll(async () => [...new Set((await sent(page)).map((x) => x.mac))]).toEqual(["AA:BB:CC:DD:EE:01", "A4:83:E7:5D:10:4C", "A4:83:E7:5D:10:4D"]);
  await page.getByRole("button", { name: "Gerät", exact: true }).click(); await dlg.getByLabel("MAC-Adresse").fill("A4:83:E7:5D:10:4C"); await dlg.getByRole("button", { name: "Speichern" }).click(); await expect(dlg.getByText(/gibt es schon/)).toBeVisible(); await dlg.getByRole("button", { name: "Schließen" }).first().click();
  await page.screenshot({ path: test.info().outputPath("lan-list.png") });
  await row("Fernseher").locator(".lan-main").click(); await dlg.getByRole("button", { name: "Symbol für „Wohnzimmer“" }).click(); expect((await sent(page)).at(-1)).toMatchObject({ do: "pin", macs: "A4:83:E7:5D:10:4C,A4:83:E7:5D:10:4D" });
  await dlg.locator(".lan-form").evaluate((x) => { x.closest(".modal-body, .body, [role=dialog]")!.scrollTop = 0; }); await page.screenshot({ path: test.info().outputPath("lan-saved.png") }); await dlg.getByRole("button", { name: "Abbrechen" }).click();
  // the PC control: the wrong cloud password does not stand in the way
  await page.goto(`${HOSTED_SITE}/#/control`); const card = page.locator(".wake-card"); await expect(card.getByRole("button", { name: "PC einschalten", exact: true })).toBeVisible(); await expect(card.getByText(/falsch/)).toHaveCount(0); await card.getByRole("button", { name: "PC einschalten", exact: true }).click(); await expect(card.getByText("PC wird gestartet").or(card.getByText("PC startet gerade"))).toBeVisible();
  // another account on the same phone does not see the list
  await page.evaluate(() => { localStorage.setItem("pgl.designAccount", JSON.stringify({ user: "anna", auth: "cd".repeat(32), enc: btoa("y".repeat(32)), cloud: true, savedAt: 1 })); localStorage.setItem("pgl.cache.wol.info", "null"); }); await page.goto(`${HOSTED_SITE}/#/wake`); await page.reload(); await expect(page.getByText("Noch kein Gerät")).toBeVisible({ timeout: 30_000 }); await expect(page.getByText("Fernseher", { exact: true })).toHaveCount(0);
  await ctx.close();
  const web = await open(false, ANDROID); await expect(web.page.getByRole("link", { name: "Nexus-App laden" })).toBeVisible({ timeout: 30_000 }); await expect(web.page.locator(".wake-hero-go").first()).toBeDisabled();
  await web.page.goto(`${HOSTED_SITE}/#/control`); await expect(web.page.locator(".wake-card").getByRole("button", { name: "Mit Code anmelden" })).toBeVisible({ timeout: 20_000 }); await web.page.screenshot({ path: test.info().outputPath("lan-web.png") }); await web.ctx.close();
});

test("Begleiter: wol.info liefert die Netzwerkadapter mit MAC-Adresse und ehrliche Prüfungen (ohne Windows: „unbekannt“, nie „geht“)", async () => {
  const { adminRpc } = await import("./rpc");
  const r = await adminRpc<{ adapters: { mac: string; kind: string }[]; checks: { id: string; ok: boolean | null }[]; windows: boolean }>("wol.info");
  expect(Array.isArray(r.adapters)).toBe(true);
  for (const a of r.adapters) expect(a.mac).toMatch(/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/);
  expect(r.windows).toBe(false);                                   // the test companion runs on Linux
  expect(r.checks.every((c) => c.ok !== true)).toBe(true);         // nothing is reported as working that was not checked
});

test("Wecken: das Signal wird wiederholt, die Dauer gemerkt, und bleibt der PC aus, steht da warum", async ({ browser }) => {
  test.setTimeout(100_000);
  const ctx = await browser.newContext({ ...devices["Pixel 7"], locale: "de-DE" }), page = await ctx.newPage(), errors: string[] = []; page.on("pageerror", (e) => errors.push(String(e))); await page.clock.install();
  await page.routeWebSocket(/\/api\/link\//, (ws) => ws.close()); await page.route(/\/api\/(sync|account)\//, (r) => r.abort());
  await page.addInitScript((access) => {
    localStorage.setItem("pgl.access", access);
    localStorage.setItem("pgl.cache.wol.info", JSON.stringify({ at: 1, data: { adapters: [{ name: "LAN", kind: "ethernet", mac: "AA:BB:CC:DD:EE:01", up: true, ip: "192.168.178.40" }], suggestedMac: "AA:BB:CC:DD:EE:01", windows: true, checkedAt: "", checks: [{ id: "ethernet", ok: true, text: "LAN-Kabel verbunden." }, { id: "faststartup", ok: false, text: "Der Windows-Schnellstart ist eingeschaltet.", hint: "Schnellstart ausschalten." }] } }));
    const w = window as unknown as { on: boolean; wakes: number; NexusLan: { onmessage: ((e: { data: string }) => void) | null; postMessage(s: string): void } }; w.on = false; w.wakes = 0;
    w.NexusLan = { onmessage: null, postMessage(s) { const q = JSON.parse(s) as { id: number; do: string }; if (q.do === "wake") w.wakes++; Promise.resolve().then(() => w.NexusLan.onmessage?.({ data: JSON.stringify({ id: q.id, ok: true, ms: w.on ? 5 : -1 }) })); } };
  }, ACCESS_HASH);
  await page.goto(`${HOSTED_SITE}/#/wake`); const hero = page.locator(".wake-hero"), wakes = () => page.evaluate(() => (window as unknown as { wakes: number }).wakes); await page.clock.runFor(3000);
  await expect(page.getByText("Das hindert den PC am Starten")).toBeVisible({ timeout: 20_000 }); await expect(page.getByText("Der Windows-Schnellstart ist eingeschaltet.")).toBeVisible();
  await hero.getByRole("button", { name: /einschalten/ }).click(); expect(await wakes()).toBe(1); for (let i = 0; i < 9; i++) await page.clock.runFor(4100); expect(await wakes()).toBe(3); await page.screenshot({ path: test.info().outputPath("start.png") });   // 0, 12 and 30 seconds
  await page.evaluate(() => { (window as unknown as { on: boolean }).on = true; }); await page.clock.runFor(4100); await expect(hero).toContainText("An · 5 ms");
  // the second time it knows how long it takes
  await page.evaluate(() => { (window as unknown as { on: boolean }).on = false; }); for (let i = 0; i < 9; i++) await page.clock.runFor(4100); await hero.getByRole("button", { name: /einschalten/ }).click(); await page.clock.runFor(4100); await expect(hero).toContainText(/noch etwa \d+ Sekunden/);
  for (let i = 0; i < 46; i++) await page.clock.runFor(4100); await expect(hero).toContainText("auf mehrere Startsignale nicht reagiert"); await expect(hero.getByRole("button", { name: /einschalten/ })).toBeEnabled(); await page.screenshot({ path: test.info().outputPath("failed.png"), fullPage: true });
  expect(errors).toEqual([]); await ctx.close();
});
