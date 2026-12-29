// Phone and PC with the same account find each other in the Wi-Fi without the cloud, and the settings can be used without any connection. The Nexus app
// is rebuilt here (window.NexusLan), the PC behind it answers like the companion; the network itself: companion/tests/…/LanLinkTests.cs.
import { createHash, createHmac } from "node:crypto";
import { devices, expect, test, type Page } from "@playwright/test";
import { HOSTED_SITE } from "./env";
import { ACCESS_HASH } from "../src/lib/access";

const ENC = Buffer.from("x".repeat(32)).toString("base64"), NONCE = "ab".repeat(32);
const prove = (secret: string) => createHmac("sha256", createHash("sha256").update(secret).digest()).update(Buffer.from(NONCE, "hex")).digest("hex");
type Q = { id: number; do: string; key?: string; d?: string; device?: string; list?: { name: string }[] };

async function open(page: Page, hash: string, app: boolean, cred?: object) {
  await page.addInitScript(([access, enc, c]) => {
    localStorage.setItem("pgl.access", access!); if (!localStorage.getItem("pgl.designAccount")) localStorage.setItem("pgl.designAccount", JSON.stringify({ user: "nils", auth: "ab".repeat(32), enc, cloud: true, savedAt: 1 }));
    if (c && !localStorage.getItem("pgl.credentials.set")) { localStorage.setItem("pgl.cred", c); localStorage.setItem("pgl.credentials.set", "1"); }
  }, [ACCESS_HASH, ENC, cred ? JSON.stringify(cred) : ""] as const);
  await page.routeWebSocket(/\/api\/link\//, (ws) => ws.close());
  await page.route(/\/api\/(sync|account)\//, (r) => r.abort());                         // the cloud is not there at all
  const sent: Q[] = [], calls: { m: string; p: Record<string, unknown> }[] = [], settings: Record<string, unknown> = { pcName: "Victus", lanAccess: true, cloudLink: true, lanLink: true };
  if (app) {
    const say = (o: object) => page.evaluate((s) => (window as unknown as { NexusLan: { onmessage?: (e: { data: string }) => void } }).NexusLan.onmessage?.({ data: s }), JSON.stringify(o)).catch(() => undefined);
    await page.exposeFunction("toApp", async (s: string) => {
      const q = JSON.parse(s) as Q; if (q.do !== "lan.send") sent.push(q);
      if (q.do === "lan.on" || q.do === "devices" || q.do === "widget") await say({ id: q.id, ok: true });
      if (q.do === "ping") await say({ id: q.id, ok: true, ms: -1 });
      if (q.do !== "lan.send") return;
      const c = JSON.parse(q.d!) as { id: number; m: string; p: Record<string, unknown> }; calls.push(c);
      const ok = (r: unknown) => say({ lan: "msg", d: JSON.stringify({ v: 1, id: c.id, ok: true, r }) }), no = (code: string) => say({ lan: "msg", d: JSON.stringify({ v: 1, id: c.id, ok: false, e: { code, message: code } }) });
      if (c.m === "hello") return ok({ protocol: 1, nonce: NONCE, transport: "lan", info: { app: "Nexus Gaming Hub", version: "99.0.0", pcName: "Victus", platform: "Windows", account: null, features: {} } });
      if (c.m === "pairing.account") return c.p.proof === prove(ENC) ? ok({ deviceId: "d1", token: "t".repeat(43), name: "Handy" }) : no("account-mismatch");
      if (c.m === "auth.login") return c.p.deviceId === "d1" && c.p.proof === prove("t".repeat(43)) ? ok({ isLocal: false, name: "Handy", permissions: ["view", "launch", "soundboard", "manage"] }) : no("auth-failed");
      if (c.m === "settings.get") return ok({ settings, relaySecretSet: false, restartRequired: false });
      if (c.m === "settings.reach") { Object.assign(settings, c.p); return ok(settings); }
      if (c.m === "ping") return ok({});
      return no("unknown-method");
    });
    await page.addInitScript(() => { const w = window as unknown as { NexusLan: object; toApp(s: string): void }; w.NexusLan = { onmessage: null, postMessage: (s: string) => w.toApp(s) }; });
  }
  await page.goto(`${HOSTED_SITE}/${hash}`); return { sent, calls, settings, say: (o: object) => page.evaluate((s) => (window as unknown as { NexusLan: { onmessage(e: { data: string }): void } }).NexusLan.onmessage({ data: s }), JSON.stringify(o)) };
}
test.use({ ...devices["Pixel 7"], locale: "de-DE" });

test("Gleiches Konto: das Handy verbindet sich im WLAN von selbst, ohne Cloud – auch mit altem Zugang, und wieder nach einem Abbruch", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(String(e)));
  const a = await open(page, "#/settings?s=connection", true, { deviceId: "alt", token: "z".repeat(43), pcName: "Alt" });
  await expect(page.getByText("Sucht den PC im WLAN …")).toBeVisible({ timeout: 30_000 });
  const on = a.sent.find((q) => q.do === "lan.on")!; expect(on.key).toBe(createHmac("sha256", ENC).update("nexus-lan-v1").digest("hex")); expect(JSON.stringify(a.sent)).not.toContain(ENC);   // only the derived key leaves the page
  await a.say({ lan: "open" }); await expect(page.getByText("Direkt im WLAN verbunden")).toBeVisible();
  expect(a.calls.filter((c) => c.m === "pairing.account")).toHaveLength(1); expect(JSON.stringify(a.calls)).not.toContain(ENC);
  await page.screenshot({ path: test.info().outputPath("direct.png") });
  const sw = page.getByRole("switch", { name: /Unterwegs über die Cloud/ }); await sw.click(); await expect.poll(() => a.settings.cloudLink).toBe(false); await expect(sw).not.toBeChecked();
  await a.say({ lan: "closed" }); await expect(page.getByText("Sucht den PC im WLAN …")).toBeVisible(); await a.say({ lan: "open" }); await expect(page.getByText("Direkt im WLAN verbunden")).toBeVisible();
  expect(a.calls.filter((c) => c.m === "pairing.account")).toHaveLength(1);              // the access is kept
  expect(errors).toEqual([]);
});

test("Ohne PC und ohne Cloud: Einstellungen bleiben bedienbar, die Änderung wartet und geht dann an den PC", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(String(e)));
  const a = await open(page, "#/settings?s=connection", true);
  for (const n of [/Im WLAN erreichbar/, /Unterwegs über die Cloud/, /Im WLAN ohne Cloud verbinden/]) { const s = page.getByRole("switch", { name: n }); await expect(s).toBeEnabled({ timeout: 30_000 }); await expect(s).toBeChecked(); await s.click(); await expect(s).not.toBeChecked(); }
  await page.screenshot({ path: test.info().outputPath("offline.png"), fullPage: true });
  await page.getByRole("tab", { name: /Cloud & Sync/ }).or(page.getByRole("link", { name: /Cloud & Sync/ })).or(page.getByRole("button", { name: /Cloud & Sync/ })).first().click();
  await expect(page.getByText("Automatische Synchronisierung").first()).toBeVisible(); await page.screenshot({ path: test.info().outputPath("cloud.png"), fullPage: true });
  await a.say({ lan: "open" }); await expect.poll(() => [a.settings.lanAccess, a.settings.cloudLink, a.settings.lanLink]).toEqual([false, false, false]);
  expect(errors).toEqual([]);
});

test("Widget „Geräte wecken“ auf der Startseite und fürs Handy", async ({ page }) => {
  const a = await open(page, "#/wake", true);
  await page.getByRole("button", { name: /Gerät$/ }).first().click(); const dlg = page.getByRole("dialog"); await dlg.getByLabel("Name", { exact: true }).fill("Fernseher"); await dlg.getByLabel("MAC-Adresse").fill("a483e75d104c"); await dlg.getByRole("button", { name: "Speichern" }).click();
  await expect.poll(() => a.sent.filter((q) => q.do === "devices").at(-1)?.list?.map((x) => x.name)).toEqual(["Fernseher"]);   // the widgets on the phone get the list
  await page.locator(".lan-row .lan-main").first().click(); await dlg.getByRole("button", { name: "Widget auf den Startbildschirm" }).click(); await expect.poll(() => a.sent.find((q) => q.do === "widget")?.device).toBeTruthy(); await dlg.getByRole("button", { name: "Abbrechen" }).click();
  await page.goto(`${HOSTED_SITE}/#/`); const w = page.locator(".wake-widget"); await w.scrollIntoViewIfNeeded(); await expect(w.getByText("Fernseher")).toBeVisible(); await w.getByRole("button", { name: "Fernseher einschalten" }).click();
  await expect.poll(() => a.sent.find((q) => q.do === "wake")).toMatchObject({ mac: "A4:83:E7:5D:10:4C" }); await page.screenshot({ path: test.info().outputPath("home.png") });
});
