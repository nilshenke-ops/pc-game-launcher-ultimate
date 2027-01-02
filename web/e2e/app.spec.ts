import { expect, test, devices, type Browser, type Page } from "@playwright/test";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { COMPANION, HOSTED_SITE, OBS_PASSWORD, OBS_PORT, OBS_URL, RELAY, ROUTER_PORT, state } from "./env";
import { ACCESS_HASH } from "../src/lib/access";
import { NEW_WIDGET_PLUGINS } from "./plugins-list";
import { adminRpc, adminSession } from "./rpc";

const ROOT_DIR = new URL("../..", import.meta.url).pathname;

// The tests build on each other (pairing → launching → revoking), so they run in order.
test.describe.configure({ mode: "serial" });

let pc: Page;

/** Every test device has already entered the access code once (the code screen itself is tested separately). */
async function newCtx(browser: Browser, opts: Parameters<Browser["newContext"]>[0] = {}) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript((hash) => { try { localStorage.setItem("pgl.access", hash); } catch { /* ignore */ } }, ACCESS_HASH);
  // The page and card entrance animations move content by a few pixels for half a second; tests that click right after loading (some with
  // force) would hit a moving target. Only those are switched off here – the island, dialogs and everything else run with their real animations.
  await ctx.addInitScript(() => {
    const css = ".content, .content > *, .content .stack > *, .content .grid > * { animation: none !important; }";
    const add = () => { const st = document.createElement("style"); st.textContent = css; (document.head ?? document.documentElement).appendChild(st); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add, { once: true }); else add();
  });
  return ctx;
}
/** The launch cinema (full-screen, closes by itself or with a tap) covers the page for a moment after a start – skip it like a person would. */
/** Presses a button inside a plugin's frame. Not by position: the page around it is still scrolling and growing, and a click on the way would miss. */
async function inFrame(l: import("@playwright/test").Locator) { await expect(l).toBeVisible({ timeout: 15_000 }); await expect(l).toBeEnabled(); await l.evaluate((e) => (e as HTMLElement).click()); }
async function skipCinema(page: Page) {
  const cinema = page.locator(".lc");
  await page.waitForTimeout(300);                       // it opens right after the start command
  if (await cinema.count()) { await page.keyboard.press("Escape"); await expect(cinema).toHaveCount(0); }
}
let phone: Page;

async function adminPage(browser: Browser) {
  const ctx = await newCtx(browser, { viewport: { width: 1400, height: 900 }, locale: "de-DE" });
  const page = await ctx.newPage();
  await page.goto(`${COMPANION}/#admin=${state().adminToken}`);
  return page;
}

async function pair(device: Page, base: string) {
  await pc.goto(`${COMPANION}/#/pair`);
  await pc.getByRole("button", { name: "Neuen Code erzeugen" }).click();
  const code = (await pc.locator(".code-display").textContent())!.trim();
  expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  await expect(pc.locator(".qr img")).toBeVisible();
  // The QR code is a vector graphic of a readable size, with a full-screen view for the camera.
  expect((await pc.locator(".qr img").boundingBox())!.width).toBeGreaterThan(200);
  // It really renders (a broken image is also "visible"): decoded, with dark and light pixels.
  await expect.poll(() => pc.locator(".qr img").evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true);
  const px = await pc.locator(".qr img").evaluate((el) => {
    const i = el as HTMLImageElement, c = document.createElement("canvas"); c.width = c.height = 200;
    const x = c.getContext("2d")!; x.drawImage(i, 0, 0, 200, 200);
    const d = x.getImageData(0, 0, 200, 200).data; let dark = 0, light = 0;
    for (let k = 0; k < d.length; k += 4) (d[k] < 80 ? dark++ : d[k] > 200 ? light++ : 0);
    return { dark, light };
  });
  expect(px.dark).toBeGreaterThan(2000); expect(px.light).toBeGreaterThan(2000);
  await pc.getByRole("button", { name: "QR-Code größer anzeigen" }).click();
  await expect(pc.locator(".qr-big img")).toBeVisible();
  await pc.locator(".qr-big").click();
  await expect(pc.locator(".qr-big")).toHaveCount(0);

  await device.goto(`${base}/#/pair?code=${code}`);
  await expect(device.getByRole("heading", { name: "Gerät koppeln" })).toBeVisible();
  await expect(device.locator("input.code-input")).toHaveValue(code);
  await device.getByRole("button", { name: "Koppeln" }).click();
  await expect(device.getByText("Bestätigung am PC ausstehend")).toBeVisible();

  await expect(pc.getByRole("dialog", { name: "Neue Kopplungsanfrage" })).toBeVisible();
  await pc.getByRole("button", { name: "Erlauben" }).click();
  await expect(device.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
}

test("Zugangscode: einmal pro Gerät, falscher Code wird abgelehnt", async ({ browser }) => {
  const page = await (await browser.newContext({ ...devices["iPhone 13"], locale: "de-DE" })).newPage();
  await page.goto(`${HOSTED_SITE}/`);
  await expect(page.getByRole("heading", { name: "Zugangscode" })).toBeVisible();
  await page.getByLabel("Zugangscode").fill("0000");
  await expect(page.getByText("Falscher Code.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Zugangscode" })).toBeVisible();
  // The real code is not stored in the repository; it is passed in when the tests run.
  const code = process.env.PGL_ACCESS_CODE;
  if (code) {
    await page.getByLabel("Zugangscode").fill(code);
    await expect(page.getByText("Offline – kein PC verbunden").first()).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Zugangscode" })).toHaveCount(0); // remembered on this device
  }
});

test("PC-Ansicht zeigt den echten Zustand", async ({ browser }) => {
  pc = await adminPage(browser);
  await expect(pc.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible();
  await expect(pc.getByText("E2E-Gaming-PC").first()).toBeVisible();
  // On the PC the window is connected to its own companion – that must not look like a connected phone.
  await expect(pc.getByText("Dieses Fenster läuft am PC")).toBeVisible();
  await expect(pc.getByText("Lokal verbunden")).toHaveCount(0);
  await expect(pc.getByText("Noch kein Handy oder Tablet gekoppelt.")).toBeVisible();
  // "Erste Schritte" is tidied away on the standard home screen (it can be switched on again under "Anpassen").
  await expect(pc.getByText("Handy koppeln (Geräte → Gerät koppeln, QR-Code scannen)")).toHaveCount(0);
  await expect(pc.locator(".home-step.done", { hasText: "Handy koppeln" })).toHaveCount(0);
  await expect(pc.getByText("Relay: verbunden")).toBeVisible();
});

test("Ungekoppeltes Handy: Bereiche zeigen „Offline“, Aktionen fragen nach dem PC, falscher Code wird abgelehnt", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" });
  phone = await ctx.newPage();
  await phone.goto(`${COMPANION}/#/games`);
  await expect(phone.getByText("Offline – kein PC verbunden")).toBeVisible();
  // Games come from the PC: without pairing the list is empty with an explanation – no invented examples.
  await expect(phone.getByText("Noch kein PC verbunden")).toBeVisible();
  await expect(phone.getByText("E2E Testspiel")).toHaveCount(0);
  await expect(phone.getByText("Counter-Strike 2")).toHaveCount(0);
  await phone.getByRole("link", { name: "PC verbinden" }).first().click();
  await expect(phone.getByRole("heading", { name: "Gerät koppeln" })).toBeVisible();
  await phone.locator("input.code-input").fill("ABCD-EFGH");
  await phone.getByRole("button", { name: "Koppeln" }).click();
  await expect(phone.getByText(/kein Kopplungscode aktiv|ungültig/)).toBeVisible();
});

test("Kopplung im WLAN: Code, Bestätigung am PC, Sitzung bleibt nach Neuladen", async () => {
  await pair(phone, COMPANION);
  await phone.reload();
  await expect(phone.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible();
  await pc.goto(`${COMPANION}/#/devices`);
  await expect(pc.getByText("iPhone · Safari").first()).toBeVisible();
  await expect(pc.getByText("Online im WLAN")).toBeVisible();
  // The PC home now names the connected phone (from the real device list).
  await pc.goto(`${COMPANION}/#/`);
  await expect(pc.getByText(/Gerade verbunden: .*iPhone/)).toBeVisible();
  // "Erste Schritte" no longer shows by default (the connected phone above is the proof that pairing worked).
  await expect(pc.locator(".home-step")).toHaveCount(0);
});

test("Programm am PC freigeben und vom Handy starten", async () => {
  const work = state().workDir;
  await pc.goto(`${COMPANION}/#/games`);
  await pc.getByRole("button", { name: "Hinzufügen" }).first().click();
  await pc.getByRole("radio", { name: "Datei freigeben" }).click();
  await pc.getByPlaceholder(/Program Files/).fill(join(work, "fake-game.sh"));
  await pc.getByLabel("Anzeigename (optional)").fill("E2E Testspiel");
  await pc.getByRole("button", { name: "Freigeben", exact: true }).click();
  await expect(pc.getByText("E2E Testspiel")).toBeVisible();

  await phone.goto(`${COMPANION}/#/games`);
  await phone.getByRole("button", { name: "Spielen" }).first().click();
  await expect(phone.getByText("E2E Testspiel wird gestartet")).toBeVisible();
  await expect.poll(() => existsSync(join(work, "game-started.txt")), { timeout: 10000 }).toBe(true);

  // Remote devices cannot register new executables.
  await phone.getByRole("button", { name: "Hinzufügen" }).first().click();
  await phone.getByRole("radio", { name: "Datei freigeben" }).click();
  await expect(phone.getByText("Nur direkt am PC möglich")).toBeVisible();
  await phone.keyboard.press("Escape");
});

test("Deck am Handy: aus eigenen Sachen erstellen, Taste startet das Spiel am PC, Ordner und Bearbeiten", async () => {
  const started = join(state().workDir, "game-started.txt");
  rmSync(started, { force: true });
  await phone.goto(`${COMPANION}/#/deck`);
  await phone.getByRole("button", { name: "Deck aus meinen Sachen erstellen" }).click();
  const key = phone.locator(".deck-key", { hasText: "E2E Testspiel" });
  await expect(key).toBeVisible();
  await key.click();
  await expect(phone.getByText("E2E Testspiel wird gestartet")).toBeVisible();
  await expect.poll(() => existsSync(started), { timeout: 10000 }).toBe(true);
  // Folder and back.
  await phone.locator(".deck-key", { hasText: "Profile" }).click();
  await expect(phone.locator(".deck-key", { hasText: "Allgemein" })).toBeVisible();
  await phone.locator(".deck-key", { hasText: "Zurück" }).click();
  await expect(key).toBeVisible();
  // Edit: a new key on an empty place, stored on the PC – the PC window shows the same deck.
  await phone.getByRole("button", { name: "Bearbeiten" }).click();
  await phone.locator(".deck-key.empty").first().click();
  await phone.getByRole("dialog").getByLabel("Aktion").selectOption("open");
  await phone.getByRole("dialog").getByLabel("Beschriftung").fill("Zu den Sounds");
  await phone.getByRole("dialog").getByLabel("Seite").selectOption("/soundboard");
  await phone.getByRole("dialog").getByRole("button", { name: "Speichern" }).click();
  await phone.getByRole("button", { name: "Bearbeiten beenden" }).click();
  await pc.goto(`${COMPANION}/#/deck`);
  await expect(pc.locator(".deck-key", { hasText: "Zu den Sounds" })).toBeVisible();
  await phone.locator(".deck-key", { hasText: "Zu den Sounds" }).click();
  await expect(phone).toHaveURL(/#\/soundboard/);
});

test("Backlog am Handy: Spiel aufnehmen, Status ändern, Zufallsauswahl, Export", async () => {
  await phone.goto(`${COMPANION}/#/backlog`);
  await expect(phone.getByText("Noch nichts im Backlog")).toBeVisible();
  await phone.getByRole("button", { name: "Spiele hinzufügen" }).first().click();
  await phone.getByRole("dialog").locator("label", { hasText: "E2E Testspiel" }).locator("input").check();
  await phone.getByRole("button", { name: "1 hinzufügen" }).click();
  await expect(phone.getByText("E2E Testspiel").first()).toBeVisible();
  await phone.getByRole("combobox", { name: "Status von E2E Testspiel" }).selectOption("next");
  await phone.getByRole("combobox", { name: "Priorität von E2E Testspiel" }).selectOption("3");
  // Saved on the PC: the PC window shows the same.
  await pc.goto(`${COMPANION}/#/backlog`);
  await expect(pc.getByRole("combobox", { name: "Status von E2E Testspiel" })).toHaveValue("next");
  await expect(pc.getByRole("combobox", { name: "Priorität von E2E Testspiel" })).toHaveValue("3");
  await phone.getByRole("button", { name: "Zufallsauswahl" }).click();
  await phone.getByRole("dialog").getByRole("button", { name: "Auswählen" }).click();
  await expect(phone.getByRole("dialog").getByText("E2E Testspiel")).toBeVisible();
  await phone.keyboard.press("Escape");
  const dl = phone.waitForEvent("download");
  await phone.getByRole("button", { name: "Export (JSON)" }).click();
  const file = JSON.parse(readFileSync((await (await dl).path())!, "utf8"));
  expect(file).toMatchObject({ format: "nexus-backlog", entries: [{ name: "E2E Testspiel", status: "next", priority: 3 }] });
});

/** "Mehr" in the side menu opens a window with all other areas ("Alle Bereiche"). */
async function openMore(p: Page) {
  await p.locator(".sidebar .mn-more-btn").click();
  const sheet = p.getByRole("dialog", { name: /Alle Bereiche|Bereiche bearbeiten/ });
  await expect(sheet).toBeVisible();
  return sheet;
}

/** The island's "⋯" menu holds "Schließen" (the old close button); tabs are reached by their names. */
async function closeIsland(panel: import("@playwright/test").Locator) {
  await panel.getByRole("button", { name: "Mehr", exact: true }).click();
  await panel.getByRole("menuitem", { name: "Schließen" }).click();
}
const islandTab = (panel: import("@playwright/test").Locator, name: string) => panel.getByRole("tab", { name, exact: true });

test("Leiste bearbeiten: Bereich entfernen → „Weitere Funktionen“, dort erreichbar, wieder hinzufügen, bleibt nach Neuladen", async () => {
  await pc.goto(`${COMPANION}/#/`);
  let sheet = await openMore(pc);
  await expect(sheet.locator(".sheet-group:not(.sheet-folder)").getByRole("link", { name: "Freunde" })).toBeVisible();
  await sheet.getByRole("button", { name: "Bearbeiten" }).click();
  await pc.getByRole("button", { name: "Freunde & Gruppe in „Weitere Funktionen“ verschieben" }).click();
  // Home, Einstellungen and PC verbinden cannot be removed.
  await expect(pc.getByRole("button", { name: "Home in „Weitere Funktionen“ verschieben" })).toHaveCount(0);
  await pc.getByRole("button", { name: "Fertig" }).click();
  await expect(sheet.locator(".sheet-group:not(.sheet-folder)").getByRole("link", { name: "Freunde" })).toHaveCount(0);
  // Still one tap away in the folder.
  await sheet.locator(".sheet-folder").getByRole("link", { name: "Freunde" }).click();
  await expect(pc.getByRole("heading", { name: "Freunde & Gruppe" }).first()).toBeVisible();
  await pc.reload();
  sheet = await openMore(pc);
  await expect(sheet.locator(".sheet-group:not(.sheet-folder)").getByRole("link", { name: "Freunde" })).toHaveCount(0);
  await sheet.getByRole("button", { name: "Bearbeiten" }).click();
  await pc.getByRole("button", { name: "Freunde & Gruppe wieder in die Leiste" }).click();
  await pc.getByRole("button", { name: "Fertig" }).click();
  await expect(sheet.locator(".sheet-group:not(.sheet-folder)").getByRole("link", { name: "Freunde" })).toBeVisible();
  await pc.keyboard.press("Escape");
});

test("Reiter einer Seite ordnen: in „Weitere“ verschieben, dort öffnen, zurückholen", async () => {
  await pc.goto(`${COMPANION}/#/friends`);
  const tabs = pc.locator(".page-tabs").first();
  await expect(tabs.getByRole("tab", { name: "Server" })).toBeVisible();
  await pc.getByRole("button", { name: "Reiter ordnen", exact: true }).click();
  await pc.getByRole("button", { name: "Server in „Weitere“ verschieben" }).click();
  await pc.getByRole("button", { name: "Reiter ordnen beenden" }).click();
  await expect(tabs.getByRole("tab", { name: "Server" })).toHaveCount(0);
  await tabs.locator(".chip.more").click();
  await pc.locator(".page-tabs-more .chip", { hasText: "Server" }).click();
  await expect(pc).toHaveURL(/tab=servers/);
  await pc.reload();
  await pc.goto(`${COMPANION}/#/friends?tab=players`);
  await expect(pc.locator(".page-tabs").first().getByRole("tab", { name: "Server" })).toHaveCount(0);
  await pc.getByRole("button", { name: "Reiter ordnen", exact: true }).click();
  await pc.getByRole("button", { name: "Server wieder anzeigen" }).click();
  await pc.getByRole("button", { name: "Reiter ordnen beenden" }).click();
  await expect(pc.locator(".page-tabs").first().getByRole("tab", { name: "Server" })).toBeVisible();
});

test("Globale Suche findet das Spiel", async () => {
  await pc.goto(`${COMPANION}/#/`);
  await pc.keyboard.press("Control+k");
  await pc.getByRole("combobox", { name: "Suche" }).fill("testsp");
  await expect(pc.getByRole("option", { name: /E2E Testspiel/ })).toBeVisible();
  await pc.keyboard.press("Escape");
});

test("Spielebibliothek: Sortierung „Zuletzt“ und Favorit bleiben nach dem Neuladen", async () => {
  await pc.goto(`${COMPANION}/#/games`);
  const sort = pc.getByRole("radiogroup", { name: "Sortierung" });
  await sort.getByRole("radio", { name: "Zuletzt" }).click();
  await expect(sort.getByRole("radio", { name: "Zuletzt" })).toHaveAttribute("aria-checked", "true");
  const before = await pc.getByRole("button", { name: "Favorit entfernen" }).count();
  await pc.getByRole("button", { name: "Als Favorit markieren" }).first().click();
  await expect(pc.getByRole("button", { name: "Favorit entfernen" })).toHaveCount(before + 1);
  await pc.reload();
  await expect(pc.getByRole("radiogroup", { name: "Sortierung" }).getByRole("radio", { name: "Zuletzt" })).toHaveAttribute("aria-checked", "true");
  await expect(pc.getByRole("button", { name: "Favorit entfernen" })).toHaveCount(before + 1);
  // Back to how it was (the other tests start from the default order and no new favourite).
  await pc.getByRole("button", { name: "Favorit entfernen" }).first().click();
  await expect(pc.getByRole("button", { name: "Favorit entfernen" })).toHaveCount(before);
  await pc.getByRole("radiogroup", { name: "Sortierung" }).getByRole("radio", { name: "A–Z" }).click();
});

test("Backup: Wiederherstellungspunkt anlegen, Einstellung ändern, Punkt prüfen und die Einstellung kommt zurück", async () => {
  type S = { settings: { pcName: string } };
  const orig = (await adminRpc<S>("settings.get")).settings.pcName;
  await pc.goto(`${COMPANION}/#/settings?s=backup`);
  await pc.getByRole("button", { name: "Jetzt anlegen" }).click();
  await expect(pc.getByText("Wiederherstellungspunkt angelegt")).toBeVisible();
  await adminRpc("settings.save", { pcName: "E2E-Backup-Test" });
  expect((await adminRpc<S>("settings.get")).settings.pcName).toBe("E2E-Backup-Test");
  // The newest point (the one just made) is first in the list: check it, restore only the settings.
  await pc.getByRole("button", { name: "Prüfen & wiederherstellen" }).first().click();
  await expect(pc.getByText("Backup ist gültig")).toBeVisible();
  const parts = pc.locator(".checkbox input[type=checkbox]");
  for (let i = 0; i < await parts.count(); i++) { const box = parts.nth(i); const label = (await box.locator("xpath=..").textContent()) ?? ""; if ((label.trim() === "Einstellungen") !== (await box.isChecked())) await box.click(); }
  await pc.getByRole("button", { name: "Ausgewählte Bereiche wiederherstellen" }).click();
  await pc.getByRole("dialog").getByRole("button", { name: "Wiederherstellen" }).click();
  await expect(pc.getByText(/Wiederhergestellt: /)).toBeVisible();
  await expect.poll(async () => (await adminRpc<S>("settings.get")).settings.pcName).toBe(orig);
});

test("Design wird gespeichert und übersteht das Neuladen", async () => {
  await phone.goto(`${COMPANION}/#/settings?s=design`);
  await phone.getByRole("button", { name: "Nacht-Blau" }).click();
  const primary = () => phone.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim());
  expect(await primary()).toBe("#8b7cff");
  await phone.reload();
  await expect(phone.getByRole("heading", { name: "Einstellungen" })).toBeVisible();
  expect(await primary()).toBe("#8b7cff");
  // Back to the standard design for the tests that follow.
  await phone.getByRole("button", { name: /Lavendel-Glas/ }).click();
});

test("Cartoon-Hintergrund am Handy: eigene Hochformat-Zeichnung, ohne PC wählbar", async ({ browser }) => {
  const code = process.env.PGL_ACCESS_CODE;
  test.skip(!code, "Zugangscode nicht gesetzt");
  const ctx = await browser.newContext({ ...devices["Pixel 7"], locale: "de-DE" });
  const p = await ctx.newPage();
  await p.goto(`${HOSTED_SITE}/`);
  await p.getByLabel("Zugangscode").fill(code!);
  await expect(p.getByText("Offline – kein PC verbunden").first()).toBeVisible();
  await p.goto(`${HOSTED_SITE}/#/settings?s=design`);
  await p.getByRole("radio", { name: "Cartoon Nacht" }).click();
  const bg = () => p.locator(".app-bg .img").evaluate((e) => getComputedStyle(e).backgroundImage);
  await expect.poll(bg).toContain("cartoon-night-phone.svg");
  // The drawing really loads.
  expect((await p.request.get(`${HOSTED_SITE}/backgrounds/cartoon-night-phone.svg`)).ok()).toBe(true);
  await p.reload();
  await expect.poll(bg).toContain("cartoon-night-phone.svg"); // kept on this device
  // Wide screen (tablet landscape / PC): the wide drawing.
  await p.setViewportSize({ width: 1200, height: 700 });
  await expect.poll(bg).toContain("cartoon-night.svg");
  await ctx.close();
});

test("Plugin: Datei prüfen, installieren, mit Berechtigung aktivieren, Widget läuft abgeschottet", async () => {
  const work = state().workDir;
  const importFile = async (name: string, title: RegExp) => {
    await pc.goto(`${COMPANION}/#/plugins?tab=dev`);
    await pc.locator('input[type="file"]').setInputFiles(join(work, name));
    await expect(pc.getByText(title)).toBeVisible();
    await pc.getByRole("button", { name: "Installieren (deaktiviert)" }).click();
    await expect(pc.getByText("Installiert (deaktiviert) – jetzt testen und aktivieren")).toBeVisible();
  };
  await importFile("de.pgl.spielzeit-heute-1.0.0.pglplugin", /Prüfung bestanden: Spielzeit heute 1\.0\.0/);
  await importFile("de.test.sandbox-1.0.0.pglplugin", /Prüfung bestanden: Sandbox-Test 1\.0\.0/);

  // Activation lists the permissions and needs explicit consent.
  const activate = async (name: string, permissionText?: string) => {
    await pc.goto(`${COMPANION}/#/plugins`);
    await pc.locator(".card", { hasText: name }).getByRole("button", { name: "Details" }).click();
    await pc.getByRole("button", { name: "Aktivieren" }).click();
    if (permissionText) await expect(pc.getByText(permissionText)).toBeVisible();
    await pc.getByRole("button", { name: "Erlauben und aktivieren" }).click();
    await expect(pc.getByText("Plugin aktiviert")).toBeVisible();
    await pc.getByRole("button", { name: /aufs Dashboard/ }).first().click();
    await pc.keyboard.press("Escape");
  };
  await activate("Spielzeit heute", "Das Plugin erhält: Spielverlauf und Spielzeit lesen. Du kannst einzelne Rechte später entziehen.");
  await activate("Sandbox-Test");

  await pc.goto(`${COMPANION}/#/`);
  const widget = pc.frameLocator('iframe[title="Spielzeit heute: Spielzeit heute"]');
  await expect(widget.locator("#total")).toHaveText(/^\d+ (min|h)/, { timeout: 15000 }); // real data from history.get
  const probe = pc.frameLocator('iframe[title="Sandbox-Test: Sandbox-Probe"]').locator("body");
  await expect(probe).toHaveAttribute("data-result", /.+/, { timeout: 15000 });
  const result = await probe.getAttribute("data-result");
  expect(result).toContain("storage:blocked");
  expect(result).toContain("parent:blocked");
  expect(result).toContain("fetch:blocked");
  expect(result).toContain("call:Berechtigung fehlt: library.read");
  expect(result).toContain("admin:blocked");
  expect(result).not.toContain(":open");
});

test("Weitere Beispiel-Plugins laufen mit echten Daten vom PC", async () => {
  const work = state().workDir;
  const plugins: [string, string, string][] = [
    ["de.pgl.favoriten-start-1.0.0.pglplugin", "Favoriten-Start", "Favoriten starten"],
    ["de.pgl.top-woche-1.0.0.pglplugin", "Top-Spiele der Woche", "Top-Spiele"],
    ["de.pgl.sound-pad-1.0.0.pglplugin", "Sound-Pad", "Sound-Pad"],
    ["de.pgl.profil-wechsler-1.0.0.pglplugin", "Profil-Wechsler", "Profil wechseln"],
    ["de.pgl.pc-check-1.0.0.pglplugin", "PC-Check", "PC-Check"],
    ["de.pgl.leistungs-verlauf-1.0.0.pglplugin", "Leistungs-Verlauf", "Leistungs-Verlauf"],
  ];
  for (const [file, name] of plugins) {
    await pc.goto(`${COMPANION}/#/plugins?tab=dev`);
    await pc.locator('input[type="file"]').setInputFiles(join(work, file));
    await expect(pc.getByText(`Prüfung bestanden: ${name} 1.0.0`)).toBeVisible();
    await pc.getByRole("button", { name: "Installieren (deaktiviert)" }).click();
    await expect(pc.getByText("Installiert (deaktiviert) – jetzt testen und aktivieren")).toBeVisible();
    await pc.goto(`${COMPANION}/#/plugins`);
    await pc.locator(".card", { hasText: name }).getByRole("button", { name: "Details" }).click();
    await pc.getByRole("button", { name: "Aktivieren" }).click();
    await pc.getByRole("button", { name: "Erlauben und aktivieren" }).click();
    await expect(pc.getByText("Plugin aktiviert")).toBeVisible();
    await pc.getByRole("button", { name: /aufs Dashboard/ }).first().click();
    await pc.keyboard.press("Escape");
  }
  // A favourite game appears as a launch button in the widget and really starts on the PC.
  await pc.goto(`${COMPANION}/#/games`);
  await pc.getByRole("button", { name: "Als Favorit markieren" }).first().click();
  await expect(pc.getByRole("button", { name: "Favorit entfernen" }).first()).toBeVisible();
  await pc.goto(`${COMPANION}/#/`);
  const frame = (name: string, title: string) => pc.frameLocator(`iframe[title="${name}: ${title}"]`);
  const fav = frame("Favoriten-Start", "Favoriten starten");
  rmSync(join(work, "game-started.txt"), { force: true });
  await expect(fav.getByRole("button", { name: /E2E Testspiel/ })).toBeVisible({ timeout: 15_000 }); await pc.waitForTimeout(1500);   // the widgets above still grow to their size
  await inFrame(fav.getByRole("button", { name: /E2E Testspiel/ }));
  await expect.poll(() => existsSync(join(work, "game-started.txt")), { timeout: 10000 }).toBe(true);
  await expect(fav.locator("#err")).toHaveText("");
  await skipCinema(pc);

  const top = frame("Top-Spiele der Woche", "Top-Spiele");
  await expect(top.locator("#range")).toHaveText("Letzte 7 Tage", { timeout: 15000 });
  await expect(top.locator("#total")).toHaveText(/^\d+ (min|h)/);
  // Headless PC has no sounds and no profiles: the widgets say so instead of showing fake entries.
  await expect(frame("Sound-Pad", "Sound-Pad").locator("#info")).toHaveText(/Noch keine (Favoriten|Sounds)/, { timeout: 15000 });
  await expect(frame("Profil-Wechsler", "Profil wechseln").locator("#active")).toHaveText(/Aktiv: |Kein Profil aktiv\./, { timeout: 15000 });
  const check = frame("PC-Check", "PC-Check");
  await inFrame(check.getByRole("button", { name: "Prüfen" }));
  await expect(check.locator("#summary")).toHaveText(/\d+ Fehler, \d+ Warnungen|Alles in Ordnung/, { timeout: 20000 });
  const perf = pc.locator('iframe[title="Leistungs-Verlauf: Leistungs-Verlauf"]');
  await perf.scrollIntoViewIfNeeded();
  await expect(frame("Leistungs-Verlauf", "Leistungs-Verlauf").locator("#legend")).toHaveText(/CPU \d+ %/, { timeout: 20000 });
});

test("Neue Plugins (2.11): jedes Widget installiert, aktiviert und zeigt echte Daten vom PC", async () => {
  test.setTimeout(600000); // 14 installs through the real UI (check, install, allow, place on the dashboard)
  const work = state().workDir;
  const meta: Record<string, [string, string]> = {};
  for (const folder of NEW_WIDGET_PLUGINS) {
    const m = JSON.parse(readFileSync(join(ROOT_DIR, "plugins/examples", folder, "plugin.json"), "utf8"));
    meta[folder] = [m.name, m.contributes.widgets[0].title];
    await pc.goto(`${COMPANION}/#/plugins?tab=dev`);
    await pc.locator('input[type="file"]').setInputFiles(join(work, `${m.id}-${m.version}.pglplugin`));
    await expect(pc.getByText(`Prüfung bestanden: ${m.name} ${m.version}`)).toBeVisible();
    await pc.getByRole("button", { name: "Installieren (deaktiviert)" }).click();
    await expect(pc.getByText("Installiert (deaktiviert) – jetzt testen und aktivieren")).toBeVisible();
    await pc.goto(`${COMPANION}/#/plugins`);
    await pc.locator(".card", { hasText: m.name }).getByRole("button", { name: "Details" }).click();
    await pc.getByRole("button", { name: "Aktivieren" }).click();
    const allow = pc.getByRole("button", { name: "Erlauben und aktivieren" });
    if (m.permissions.length) await allow.click(); else if (await allow.count()) await allow.click();
    await expect(pc.getByText("Plugin aktiviert")).toBeVisible();
    await pc.getByRole("button", { name: /aufs Dashboard/ }).first().click();
    await pc.keyboard.press("Escape");
  }
  await pc.goto(`${COMPANION}/#/`);
  const f = (folder: string) => { const [name, title] = meta[folder]; return pc.frameLocator(`iframe[title="${name}: ${title}"]`); };
  const show = async (folder: string) => { const [name, title] = meta[folder]; await pc.locator(`iframe[title="${name}: ${title}"]`).scrollIntoViewIfNeeded({ timeout: 20000 }); };
  const T = { timeout: 20000 };
  await show("wochen-statistik"); await expect(f("wochen-statistik").locator("#total")).toHaveText(/^\d+ (min|h)/, T);
  await expect(f("wochen-statistik").locator("#bars > div")).toHaveCount(7);
  await show("zufallsspiel"); await inFrame(f("zufallsspiel").getByRole("button", { name: "Würfeln" }));
  await expect(f("zufallsspiel").locator("#start")).toBeEnabled(T); // the E2E library has games
  rmSync(join(work, "game-started.txt"), { force: true });
  await inFrame(f("zufallsspiel").getByRole("button", { name: "Starten" }));
  await expect(f("zufallsspiel").locator("#err")).toHaveText("");
  await skipCinema(pc);
  await show("weiterspielen"); await expect(f("weiterspielen").locator("#list li, #info:not(:empty)").first()).toBeVisible(T);
  await show("tageslimit"); await expect(f("tageslimit").locator("#sub")).toHaveText(/^heute .* von 2 h 0 min$/, T);
  await show("spiel-serie"); await expect(f("spiel-serie").locator("#best")).toHaveText(/^\d+ Tage$/, T);
  await show("meilensteine"); await expect(f("meilensteine").locator("#list > div, #info:not(:empty)").first()).toBeVisible(T);
  await show("gpu-ampel"); await expect(f("gpu-ampel").locator("#name")).not.toHaveText("", T); // headless Linux: "Keine Grafikkarte erkannt" – honest
  await show("ram-waechter"); await expect(f("ram-waechter").locator("#pct")).toHaveText(/^\d+ %$/, T);
  await show("zufallssound"); await inFrame(f("zufallssound").getByRole("button", { name: /Zufallssound/ }));
  await expect(f("zufallssound").locator("#err")).toHaveText(/Noch keine Sounds im Soundboard\./, T); // headless PC has no sounds – said, not faked
  await show("pomodoro"); await inFrame(f("pomodoro").getByRole("button", { name: "Start" }));
  await expect(f("pomodoro").locator("#time")).not.toHaveText("25:00", { timeout: 4000 });
  await inFrame(f("pomodoro").getByRole("button", { name: "Pause" }));
  await show("weltzeit"); await expect(f("weltzeit").locator("#zones li")).toHaveCount(3, T);
  await expect(f("weltzeit").locator("#zones li").first()).toContainText(/London\s*\S+ \d{2}:\d{2}/);
  await show("bibliothek-zahlen"); await expect(f("bibliothek-zahlen").locator("#games")).toHaveText(/^\d+$/, T);
  await show("speicherplatz"); await expect(f("speicherplatz").locator("#list")).toContainText(/frei|Keine Laufwerke/, T);
  await show("sitzungs-leistung"); await expect(f("sitzungs-leistung").locator("#list li, #info:not(:empty)").first()).toBeVisible(T);
  for (const folder of NEW_WIDGET_PLUGINS) await expect(f(folder).locator("body")).not.toContainText("Berechtigung fehlt");
});

const obsState = async () => (await (await fetch(`http://127.0.0.1:${OBS_PORT}/state`)).json()) as { recording: boolean; replayBuffer: boolean; savedReplays: number; requests: string[] };

test("Overlay & Aufnahme: OBS verbinden, aufnehmen, Replay speichern, Tastenkürzel, Overlay-Plugin", async () => {
  await pc.goto(`${COMPANION}/#/overlay-settings`);
  await expect(pc.getByRole("heading", { name: "Overlay & Aufnahme" })).toBeVisible();
  // Without the Windows companion there is no overlay window – said so, no fake button.
  await expect(pc.getByText("Das Overlay gibt es nur im Windows-Begleiter.")).toBeVisible();
  await expect(pc.getByRole("button", { name: "Overlay jetzt zeigen" })).toHaveCount(0);

  // Wrong password first: OBS refuses, the reason is shown.
  await pc.getByLabel("OBS-WebSocket-Adresse").fill(OBS_URL);
  await pc.getByLabel("OBS-WebSocket-Passwort").fill("falsch");
  await pc.getByRole("button", { name: "Speichern und verbinden" }).click();
  await expect(pc.getByText(/OBS hat das Passwort abgelehnt/).first()).toBeVisible();
  await pc.getByLabel("OBS-WebSocket-Passwort").fill(OBS_PASSWORD);
  await pc.getByRole("button", { name: "Speichern und verbinden" }).click();
  await expect(pc.getByText("Mit OBS verbunden")).toBeVisible();
  await expect(pc.getByText(/Verbunden · obs-websocket 5\.5\.4/)).toBeVisible();

  // Recording and replay go through the companion to OBS.
  await pc.getByRole("button", { name: "Aufnahme starten" }).click();
  await expect.poll(async () => (await obsState()).recording).toBe(true);
  await expect(pc.getByRole("button", { name: "Aufnahme stoppen" })).toBeVisible();
  await expect(pc.getByRole("button", { name: "Replay speichern" })).toBeDisabled(); // replay buffer not running yet
  await pc.getByRole("button", { name: "Replay-Puffer starten" }).click();
  await expect(pc.getByRole("button", { name: "Replay speichern" })).toBeEnabled();
  await pc.getByRole("button", { name: "Replay speichern" }).click();
  await expect.poll(async () => (await obsState()).savedReplays).toBe(1);
  await pc.getByRole("button", { name: "Aufnahme stoppen" }).click();
  await expect.poll(async () => (await obsState()).recording).toBe(false);

  // Shortcuts are freely editable and become normal hotkeys.
  await pc.getByRole("textbox", { name: "Aufnahme starten/stoppen", exact: true }).fill("Ctrl+Alt+5");
  await pc.getByRole("button", { name: "Vorschläge einsetzen" }).click();
  await expect(pc.getByRole("textbox", { name: "Aufnahme starten/stoppen", exact: true })).toHaveValue("Ctrl+Alt+5"); // own choice is kept
  await expect(pc.getByRole("textbox", { name: "Overlay öffnen/schließen (groß, wie die Xbox Game Bar)", exact: true })).toHaveValue("Ctrl+Shift+G");
  await pc.getByRole("button", { name: "Tastenkürzel speichern" }).click();
  await expect(pc.getByText("Tastenkürzel gespeichert")).toBeVisible();
  await pc.goto(`${COMPANION}/#/hotkeys`);
  await expect(pc.locator(".list-item", { hasText: "Ctrl + Alt + 5" })).toContainText("Aufnahme starten/stoppen");
  await expect(pc.locator(".list-item", { hasText: "Ctrl + Shift + G" })).toContainText("Overlay ein/aus: Groß (wie Game Bar)");

  // The Game-Overlay plugin: installed, activated, its widget controls OBS – on the dashboard and on the overlay page.
  await pc.goto(`${COMPANION}/#/plugins?tab=dev`);
  await pc.locator('input[type="file"]').setInputFiles(join(state().workDir, "de.pgl.game-overlay-1.2.1.pglplugin"));
  await expect(pc.getByText("Prüfung bestanden: Game-Overlay 1.2.1")).toBeVisible();
  await pc.getByRole("button", { name: "Installieren (deaktiviert)" }).click();
  await pc.goto(`${COMPANION}/#/plugins`);
  await pc.locator(".card", { hasText: "Game-Overlay" }).getByRole("button", { name: "Details" }).click();
  await pc.getByRole("button", { name: "Aktivieren" }).click();
  await expect(pc.getByText(/Aufnahme und Replays in OBS steuern/).first()).toBeVisible();
  await pc.getByRole("button", { name: "Erlauben und aktivieren" }).click();
  await expect(pc.getByText("Plugin aktiviert")).toBeVisible();
  await pc.keyboard.press("Escape");
  await pc.goto(`${COMPANION}/#/overlay`);
  const w = pc.frameLocator('iframe[title="Game-Overlay: Game-Overlay"]');
  await expect(w.locator("#state")).toHaveText(/Bereit/, { timeout: 15000 });
  await expect(w.locator("#cpu")).toHaveText(/\d+ %/, { timeout: 15000 }); // live values from the PC
  // Widget and page use the same color scheme – otherwise the browser paints the widget white (unreadable light text).
  const outerScheme = await pc.locator('iframe[title="Game-Overlay: Game-Overlay"]').evaluate((e) => getComputedStyle(e).colorScheme);
  expect(await w.locator("html").evaluate((e) => getComputedStyle(e).colorScheme)).toBe(outerScheme);
  await inFrame(w.getByRole("button", { name: "● Aufnahme starten" }));
  await expect.poll(async () => (await obsState()).recording).toBe(true);
  await expect(w.locator("#state")).toHaveText(/Aufnahme läuft/);
  await inFrame(w.getByRole("button", { name: "■ Aufnahme stoppen" }));
  await expect.poll(async () => (await obsState()).recording).toBe(false);
  await inFrame(w.getByRole("button", { name: "⟲ Replay speichern" }));
  await expect.poll(async () => (await obsState()).savedReplays).toBe(2);

  // Mixed: OBS keeps recording, replays become Discord clips.
  await pc.goto(`${COMPANION}/#/overlay-settings`);
  await pc.getByText("Pro Funktion ein anderes Programm").click();
  await pc.getByLabel("Programm für Replay speichern").selectOption("discord");
  await pc.getByRole("textbox", { name: "Replay speichern – Discord" }).fill("Ctrl+Shift+C");
  await pc.getByRole("button", { name: "Speichern", exact: true }).first().click();
  await expect(pc.getByText("Gespeichert").first()).toBeVisible();
  await pc.goto(`${COMPANION}/#/overlay`);
  await expect(w.locator("#state")).toHaveText(/Aufnahme: OBS · Replay: Discord/, { timeout: 15000 });
  await inFrame(w.getByRole("button", { name: "● Aufnahme starten" }));
  await expect.poll(async () => (await obsState()).recording).toBe(true); // still OBS
  await inFrame(w.getByRole("button", { name: "■ Aufnahme stoppen" }));
  await expect.poll(async () => (await obsState()).recording).toBe(false);
  const saves = (await obsState()).savedReplays;
  await inFrame(w.getByRole("button", { name: "⟲ Replay speichern" }));
  await expect(w.locator("#msg")).toHaveText(/nur im Windows-Begleiter/); // Discord would get the key – not OBS
  expect((await obsState()).savedReplays).toBe(saves);
  await pc.goto(`${COMPANION}/#/overlay-settings`);
  await pc.getByLabel("Programm für Replay speichern").selectOption("");
  await pc.getByRole("button", { name: "Speichern", exact: true }).first().click();
  await expect(pc.getByText("Gespeichert").first()).toBeVisible();

  // Another recording program: NVIDIA. Its factory shortcuts are filled in; the launcher would press them.
  await pc.goto(`${COMPANION}/#/overlay-settings`);
  await pc.getByRole("button", { name: "NVIDIA App / GeForce Experience" }).click();
  const nvRecord = pc.getByRole("textbox", { name: "Aufnahme starten/stoppen – NVIDIA App / GeForce Experience" });
  await expect(nvRecord).toHaveValue("Alt+F9");
  await expect(pc.getByRole("textbox", { name: "Replay speichern – NVIDIA App / GeForce Experience" })).toHaveValue("Alt+F10");
  // Same key as the launcher's own record hotkey: warned, and refused when used (it would never reach NVIDIA).
  await nvRecord.fill("Ctrl+Alt+5");
  await pc.locator("select").filter({ hasText: "Eigenes Overlay des Launchers" }).selectOption("nvidia");
  await pc.getByRole("button", { name: "Speichern", exact: true }).first().click();
  await expect(pc.getByText("Gleiche Taste wie in NVIDIA App / GeForce Experience").first()).toBeVisible();
  await pc.getByRole("button", { name: "Jetzt: Aufnahme starten/stoppen" }).click();
  await expect(pc.getByText(/Ctrl\+Alt\+5 ist auch ein Hotkey des Launchers/)).toBeVisible();
  await nvRecord.fill("Alt+F9");
  await pc.getByRole("button", { name: "Speichern", exact: true }).first().click();
  await expect(pc.getByText("Gespeichert").first()).toBeVisible();
  // This PC has no Windows companion: said so instead of pretending the key was pressed. OBS gets nothing.
  const toggles = async () => (await obsState()).requests.filter((r) => r === "ToggleRecord").length;
  const before = await toggles();
  await pc.getByRole("button", { name: "Jetzt: Aufnahme starten/stoppen" }).click();
  await expect(pc.getByText("Tastenkürzel an andere Programme senden geht nur im Windows-Begleiter.").first()).toBeVisible();
  await pc.goto(`${COMPANION}/#/overlay`);
  await expect(w.locator("#title")).toHaveText("Aufnahme (NVIDIA)", { timeout: 15000 });
  await expect(w.getByRole("button", { name: "⟲ Replay speichern" })).toBeEnabled();
  expect(await toggles()).toBe(before);
  // Back to OBS for the following tests.
  await pc.goto(`${COMPANION}/#/overlay-settings`);
  await pc.getByRole("button", { name: "OBS Studio" }).click();
  await pc.locator("select").filter({ hasText: "Eigenes Overlay des Launchers" }).selectOption("own");
  await pc.getByRole("button", { name: "Speichern", exact: true }).first().click();
  await expect(pc.getByText("Verbunden · obs-websocket 5.5.4")).toBeVisible();
  await pc.goto(`${COMPANION}/#/`);
});

test("Overlay wie die Game Bar: Widgets hinzufügen, entfernen, verschieben – bleibt gespeichert", async () => {
  await pc.goto(`${COMPANION}/#/overlay`);
  const panel = (title: string) => pc.locator(".gb-panel", { has: pc.locator(".gb-panel-title", { hasText: title }) });
  await expect(panel("PC-Auslastung")).toBeVisible();
  await expect(panel("Quick Actions")).toBeVisible();
  await expect(panel("Game-Overlay")).toBeVisible(); // plugin widget made for the overlay is there by default
  // Widget menu: remove one, add one of the website's functions.
  await pc.getByRole("button", { name: "Widgets" }).click();
  await pc.getByRole("checkbox", { name: "Quick Actions" }).uncheck();
  await pc.getByRole("checkbox", { name: "Benachrichtigungen" }).check();
  await pc.getByRole("button", { name: "Widgets" }).click();
  await expect(panel("Quick Actions")).toHaveCount(0);
  await expect(panel("Benachrichtigungen")).toBeVisible();
  // Drag at the title anywhere on the screen, resize at the corner.
  const head = await panel("PC-Auslastung").locator(".gb-panel-head").boundingBox();
  await pc.mouse.move(head!.x + 60, head!.y + 15); await pc.mouse.down(); await pc.mouse.move(760, 420, { steps: 10 }); await pc.mouse.up();
  const grip = await panel("Benachrichtigungen").locator(".gb-resize").boundingBox();
  await pc.mouse.move(grip!.x + 8, grip!.y + 8); await pc.mouse.down(); await pc.mouse.move(grip!.x + 108, grip!.y + 58, { steps: 6 }); await pc.mouse.up();
  // the window is lifted (scaled) while dragged and settles back after letting go: measure when it is still
  await expect.poll(async () => { const a = (await panel("Benachrichtigungen").boundingBox())!.width; await pc.waitForTimeout(250); return Math.abs((await panel("Benachrichtigungen").boundingBox())!.width - a) < 0.5; }).toBe(true);
  const width = (await panel("Benachrichtigungen").boundingBox())!.width;
  // Hide with ✕, show again via the bar.
  await panel("Aufnahme").getByRole("button", { name: "Aufnahme ausblenden" }).click();
  await expect(panel("Aufnahme")).toHaveCount(0);
  await pc.getByRole("toolbar").getByRole("button", { name: "Aufnahme", exact: true }).click();
  await expect(panel("Aufnahme")).toBeVisible();
  await pc.waitForTimeout(1200); // saved shortly after the last change
  await pc.reload();
  await expect(panel("Benachrichtigungen")).toBeVisible();
  // the windows fly in (scale + move): measure only once the entrance has finished
  await expect.poll(() => panel("Benachrichtigungen").evaluate((el) => el.getAnimations().length)).toBe(0);
  await expect.poll(() => panel("PC-Auslastung").evaluate((el) => el.getAnimations().length)).toBe(0);
  await expect(panel("Quick Actions")).toHaveCount(0);
  const moved = (await panel("PC-Auslastung").boundingBox())!;
  expect(moved.x).toBeGreaterThan(600);
  expect(moved.y).toBeGreaterThan(350);
  expect(Math.abs((await panel("Benachrichtigungen").boundingBox())!.width - width)).toBeLessThan(3);
  await expect(pc.locator(".gb-error")).toHaveCount(0);
  await pc.goto(`${COMPANION}/#/`);
});

test("Overlay: Aufnahme-Chip in der Leiste startet/stoppt OBS, Suche im Menü, Alle aus/ein, Einrasten", async () => {
  await pc.goto(`${COMPANION}/#/overlay`);
  const bar = pc.getByRole("toolbar");
  await expect(bar.getByRole("button", { name: "Aufnahme starten" })).toBeVisible({ timeout: 15000 });
  await bar.getByRole("button", { name: "Aufnahme starten" }).click();
  await expect.poll(async () => (await obsState()).recording).toBe(true);
  await expect(bar.getByRole("button", { name: "Aufnahme stoppen" })).toBeVisible({ timeout: 15000 });
  await bar.getByRole("button", { name: "Aufnahme stoppen" }).click();
  await expect.poll(async () => (await obsState()).recording).toBe(false);
  await expect(bar.getByRole("button", { name: "Aufnahme starten" })).toBeVisible({ timeout: 15000 });
  // OBS scenes and the mute buttons (the bar's microphone chip and the recording window's buttons) act on OBS itself.
  const obsFull = async () => (await (await fetch(`http://127.0.0.1:${OBS_PORT}/state`)).json()) as { scene: string; micMuted: boolean; desktopMuted: boolean };
  await expect(pc.locator(".gbr-scenes").getByRole("button", { name: "Chat" })).toBeVisible({ timeout: 15000 });
  await pc.locator(".gbr-scenes").getByRole("button", { name: "Chat" }).click();
  await expect.poll(async () => (await obsFull()).scene).toBe("Chat");
  await expect(pc.locator(".gbr-scenes").getByRole("button", { name: "Chat" })).toHaveAttribute("aria-pressed", "true", { timeout: 15000 });
  await pc.locator(".gbr-scenes").getByRole("button", { name: "Spiel" }).click();
  await expect.poll(async () => (await obsFull()).scene).toBe("Spiel");
  await bar.getByRole("button", { name: "Mikrofon stummschalten" }).click();
  await expect.poll(async () => (await obsFull()).micMuted).toBe(true);
  await expect(bar.getByRole("button", { name: "Mikrofon einschalten" })).toBeVisible({ timeout: 15000 });
  await bar.getByRole("button", { name: "Mikrofon einschalten" }).click();
  await expect.poll(async () => (await obsFull()).micMuted).toBe(false);
  await pc.getByRole("button", { name: "Desktop-Ton an" }).click();
  await expect.poll(async () => (await obsFull()).desktopMuted).toBe(true);
  await pc.getByRole("button", { name: "Desktop-Ton stumm" }).click();
  await expect.poll(async () => (await obsFull()).desktopMuted).toBe(false);
  // The widget menu: search narrows the list, "Alle ausblenden" / "Alle einblenden", snapping can be switched.
  await pc.getByRole("button", { name: "Widgets" }).click();
  const find = pc.getByRole("textbox", { name: "Widgets suchen" });
  await find.fill("Benachricht");
  await expect(pc.getByRole("checkbox", { name: "Benachrichtigungen" })).toBeVisible();
  await expect(pc.getByRole("checkbox", { name: "PC-Auslastung" })).toHaveCount(0);
  await find.fill("");
  await expect(pc.getByRole("checkbox", { name: "PC-Auslastung" })).toBeVisible();
  await pc.getByRole("button", { name: "Alle ausblenden" }).click();
  await expect(pc.locator(".gb-panel-title")).toHaveCount(0);
  await pc.getByRole("button", { name: "Alle einblenden" }).click();
  await expect(pc.locator(".gb-panel-title").first()).toBeVisible();
  const snapBtn = pc.getByRole("button", { name: "Einrasten" });
  await expect(snapBtn).toHaveAttribute("aria-pressed", "true");
  await snapBtn.click();
  await expect(snapBtn).toHaveAttribute("aria-pressed", "false");
  await snapBtn.click();
  await expect(snapBtn).toHaveAttribute("aria-pressed", "true");
  await pc.waitForTimeout(1200); // layout is saved shortly after a change
  await pc.goto(`${COMPANION}/#/`);
});

test("Neues Widget: viele Vorlagen mit echten Werten (nicht nur vier); Musik-, Temperatur- und Speicher-Vorlage lassen sich speichern", async () => {
  await pc.goto(`${COMPANION}/#/widgets`);
  for (const name of ["Musik am PC", "Temperaturen", "Speicher"]) {
    await pc.getByRole("button", { name: "Neues Widget" }).first().click();
    const list = pc.locator(".ws-template");
    expect(await list.count()).toBeGreaterThanOrEqual(15);
    for (const n of ["Leistung als Ringe", "Große Uhr", "Fokus-Timer (25 Minuten)", "Stoppuhr", "Lautstärke", "Overlay & Sounds", "Schnellzugriff", "Notiz", "Laufendes Spiel"]) await expect(list.locator("b", { hasText: n }).first()).toBeVisible();
    await list.filter({ has: pc.locator("b", { hasText: new RegExp(`^${name}$`) }) }).click();
    await pc.getByRole("textbox", { name: "Name des Widgets" }).fill(`E2E ${name}`);
    await pc.getByRole("button", { name: "Speichern" }).click();
    await expect(pc.getByText("Widget gespeichert")).toBeVisible();
    await pc.goto(`${COMPANION}/#/widgets`);
  }
  await pc.goto(`${COMPANION}/#/`);
});

test("Anpassen: Größe jedes Widgets frei einstellbar (Breite in Spalten, Höhe in Stufen) und bleibt gespeichert", async () => {
  await pc.goto(`${COMPANION}/#/`);
  await pc.getByRole("button", { name: "Anpassen" }).first().click();
  const card = pc.locator(".dash > div").filter({ hasText: "Verbindung & PC" }).first();
  const wide = async () => (await card.boundingBox())!.width;
  const w0 = await wide();
  await card.getByRole("button", { name: "Breiter" }).click();
  await expect.poll(wide).toBeGreaterThan(w0 + 40);
  const w1 = await wide();
  await card.getByRole("button", { name: "Schmaler" }).click();
  await card.getByRole("button", { name: "Schmaler" }).click();
  await expect.poll(wide).toBeLessThan(w1 - 40);
  const h0 = (await card.boundingBox())!.height;
  await card.getByRole("button", { name: "Höher" }).click();
  await card.getByRole("button", { name: "Höher" }).click();
  await expect(card.getByText("Höhe: Hoch")).toBeVisible();
  await expect.poll(async () => (await card.boundingBox())!.height).toBeGreaterThanOrEqual(Math.max(h0, 370));
  await pc.reload();
  await pc.getByRole("button", { name: "Anpassen" }).first().click();
  await expect(pc.locator(".dash > div").filter({ hasText: "Verbindung & PC" }).first().getByText("Höhe: Hoch")).toBeVisible();
  // back to the standard
  await pc.getByRole("button", { name: "Standard" }).click();
  await pc.getByRole("button", { name: "Fertig" }).click();
});

test("Deck: Tasten tragen die Farben des Designs, „Eigene Farben“ zeigt wieder die Markenfarben", async () => {
  await pc.goto(`${COMPANION}/#/deck`);
  await expect(pc.locator(".deck-key:not(.empty)").first()).toBeVisible({ timeout: 15000 });
  const bg = () => pc.locator(".deck-key:not(.empty)").first().evaluate((e) => getComputedStyle(e).backgroundImage);
  expect(await bg()).toContain("gradient");
  await pc.getByRole("button", { name: /Tasten in den Farben des Designs/ }).click();
  await expect(pc.locator("html")).toHaveAttribute("data-deck-own", "");
  await pc.getByRole("button", { name: /Eigene Tastenfarben/ }).click();
  await expect(pc.locator("html")).not.toHaveAttribute("data-deck-own", "");
  await pc.goto(`${COMPANION}/#/`);
});

test("Widget-Baukasten: eigenes Widget bauen, frei verschieben, auf Dashboard, Overlay und als Desktop-Fenster", async () => {
  await pc.goto(`${COMPANION}/#/widgets`);
  await pc.getByRole("button", { name: "Neues Widget" }).first().click();
  await pc.locator(".ws-template", { hasText: "Uhr & Spielzeit" }).click();
  await pc.getByRole("textbox", { name: "Name des Widgets" }).fill("E2E Uhr");
  // Drag the play time element down/left; the position is kept in percent.
  const handle = pc.locator(".ws-canvas .ws-handle").nth(2);
  await handle.click();
  const before = Number(await pc.getByRole("spinbutton", { name: "Y %" }).inputValue());
  const box = (await handle.boundingBox())!;
  await pc.mouse.move(box.x + 10, box.y + 10); await pc.mouse.down(); await pc.mouse.move(box.x - 30, box.y - 40, { steps: 6 }); await pc.mouse.up();
  expect(Number(await pc.getByRole("spinbutton", { name: "Y %" }).inputValue())).toBeLessThan(before);
  // A text element with own text; arrow keys move it.
  await pc.locator(".ws-palette").getByRole("button", { name: "Text" }).click();
  await pc.getByRole("textbox", { name: "Text", exact: true }).fill("GG EZ");
  await pc.locator(".ws-handle.sel").press("ArrowRight");
  await pc.getByRole("button", { name: "Speichern" }).click();
  await expect(pc.getByText("Widget gespeichert")).toBeVisible();
  await pc.getByRole("button", { name: "← Widget-Einstellungen" }).click();
  await pc.getByRole("switch", { name: /Auf dem Dashboard/ }).check();
  await pc.getByRole("switch", { name: /Im Overlay/ }).click();
  await expect(pc.getByRole("switch", { name: /Im Overlay/ })).toBeChecked();
  // Not a Windows companion here: the desktop switch says so instead of pretending.
  await expect(pc.getByRole("switch", { name: /Auf dem Windows-Desktop/ })).toBeDisabled();
  await expect(pc.getByText("Dieser PC kann keine Desktop-Widgets anzeigen (nur der Windows-Begleiter).")).toBeVisible();
  await expect(pc.getByText(/Startmenü, Sperrbildschirm und die Windows-Widget-Leiste/)).toBeVisible();

  await pc.goto(`${COMPANION}/#/`);
  const onDash = pc.locator(".dash .cw", { hasText: "GG EZ" });
  await expect(onDash).toBeVisible();
  const id = await onDash.getAttribute("data-id");
  await pc.goto(`${COMPANION}/#/overlay`);
  await expect(pc.locator(".gb-panel", { hasText: "E2E Uhr" }).locator(".cw", { hasText: "GG EZ" })).toBeVisible();
  // The page the Windows desktop window shows: only the widget, no navigation.
  await pc.goto(`${COMPANION}/#/desktop-widget/${id}`);
  await expect(pc.locator(".dw-root .cw", { hasText: "GG EZ" })).toBeVisible();
  await expect(pc.locator(".sidebar")).toHaveCount(0);
  await pc.goto(`${COMPANION}/#/`);
});

test("Dialoge: Tastatur bleibt im Dialog, Fokus springt beim Tippen nicht zurück", async () => {
  await pc.goto(`${COMPANION}/#/quick`);
  await pc.getByRole("button", { name: "Neue Aktion" }).click();
  const dialog = pc.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 25; i++) await pc.keyboard.press("Tab");
  expect(await pc.evaluate(() => !!document.activeElement?.closest(".modal"))).toBe(true);
  for (let i = 0; i < 25; i++) await pc.keyboard.press("Shift+Tab");
  expect(await pc.evaluate(() => !!document.activeElement?.closest(".modal"))).toBe(true);
  // Typing in a later field while the app re-renders (live updates) must not jump back to the first field.
  const fields = dialog.locator("input.input");
  await fields.nth(1).click();
  await pc.evaluate(() => window.dispatchEvent(new Event("online"))); // triggers a reconnect check / re-render
  await pc.keyboard.type("abc");
  await pc.waitForTimeout(1000);
  expect(await pc.evaluate(() => document.activeElement === document.querySelectorAll(".modal input.input")[1])).toBe(true);
  await pc.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("Dialoge bei kleiner Höhe (Handy quer, Tastatur offen): Titel, Schließen und Knöpfe bleiben im Bild, der Inhalt scrollt", async () => {
  const before = pc.viewportSize();
  await pc.goto(`${COMPANION}/#/quick`);
  for (const size of [{ width: 568, height: 320 }, { width: 390, height: 300 }]) {
    await pc.setViewportSize(size);
    await pc.getByRole("button", { name: "Neue Aktion" }).click();
    const dialog = pc.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished))); // measure after the slide-in
    const box = (await dialog.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(size.height + 1);
    await expect(dialog.getByRole("button", { name: "Schließen" })).toBeInViewport();
    // Even with a very short window the content can be scrolled to the end, where the buttons are.
    await dialog.evaluate((el) => { el.scrollTop = el.scrollHeight; });
    await expect(dialog.locator(".modal-foot button").last()).toBeInViewport();
    await pc.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  }
  await pc.setViewportSize(before ?? { width: 1280, height: 800 });
});

test("Status-Pille (Handy-Breite): aus bis eingeschaltet, zeigt die Verbindung, klappt auf, überdeckt nichts, gilt nur für dieses Gerät", async () => {
  const before = pc.viewportSize();
  await pc.setViewportSize({ width: 390, height: 844 });
  await pc.goto(`${COMPANION}/#/games`);
  await expect(pc.locator(".status-pill")).toHaveCount(0);
  await pc.goto(`${COMPANION}/#/settings?s=design`);
  await pc.getByText(/Status-Pille unter der oberen Leiste/).click();
  expect(await pc.evaluate(() => localStorage.getItem("pgl.statusPill"))).toBe("true");
  await pc.goto(`${COMPANION}/#/games`);
  const pill = pc.locator(".status-pill");
  await expect(pill).toBeVisible();
  await expect(pill).toContainText("Verbunden");
  // It sits below the top bar and never covers it.
  const top = (await pc.locator(".topbar").boundingBox())!;
  const pb = (await pill.boundingBox())!;
  expect(pb.y).toBeGreaterThanOrEqual(top.y + top.height - 1);
  expect(pb.x + pb.width).toBeLessThanOrEqual(391);
  await pill.click();
  await expect(pc.locator(".status-pill-panel")).toBeVisible();
  await expect(pc.locator(".status-pill-panel")).toContainText("Verbunden");
  await pill.click();
  await expect(pc.locator(".status-pill-panel")).toHaveCount(0);
  // Wide screens never show it, and switched off it is gone again.
  await pc.setViewportSize({ width: 1280, height: 800 });
  await expect(pc.locator(".status-pill")).toBeHidden();
  await pc.setViewportSize({ width: 390, height: 844 });
  await pc.goto(`${COMPANION}/#/settings?s=design`);
  await pc.getByText(/Status-Pille unter der oberen Leiste/).click();
  expect(await pc.evaluate(() => localStorage.getItem("pgl.statusPill"))).toBe("false");
  await pc.goto(`${COMPANION}/#/games`);
  await expect(pc.locator(".status-pill")).toHaveCount(0);
  await pc.setViewportSize(before ?? { width: 1280, height: 800 });
});

test("Insel-Aussehen: Vorlage erst als Vorschau, „Übernehmen“ speichert auf dem PC, ein anderes Gerät ändert es live, ungültiges wird abgelehnt", async () => {
  type L = { look: { style: string; eye: string; eyeSize: string; position: string; opacity: number; widgets: string[] } };
  const look = async () => (await adminRpc<L>("island.get")).look;
  expect(await look()).toMatchObject({ style: "default", eye: "auto", eyeSize: "m", position: "center", opacity: 100 });
  await pc.goto(`${COMPANION}/#/assistant?tab=ai`);
  const group = pc.getByRole("radiogroup", { name: "Vorlage" });
  await expect(group.getByRole("radio")).toHaveCount(7);
  await group.getByRole("radio", { name: /Neon Gaming/ }).click();
  await expect(pc.getByText("Vorschau – noch nicht übernommen")).toBeVisible();
  expect((await look()).style).toBe("default"); // preview only: the PC still has the old look
  await pc.getByRole("radiogroup", { name: "Augenfarbe" }).getByRole("radio", { name: "Pink" }).click();
  await pc.getByRole("radiogroup", { name: "Augengröße" }).getByRole("radio", { name: "Groß" }).click();
  await pc.getByRole("radiogroup", { name: "Position" }).getByRole("radio", { name: "Rechts" }).click();
  await pc.getByRole("button", { name: "Übernehmen" }).click();
  await expect.poll(look).toMatchObject({ style: "neon", eye: "pink", eyeSize: "l", position: "right", opacity: 100 });
  await pc.goto(`${COMPANION}/#/island`);
  await expect(pc.locator(".isl-host")).toHaveAttribute("data-isl-style", "neon");
  await expect(pc.locator(".isl-host")).toHaveAttribute("data-isl-eye-size", "l");
  await expect.poll(() => pc.locator(".isl-eyes i").first().evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgb(244, 114, 182)"); // the colour fades in
  // Another device (here a second connection with the admin right) changes the look: the island window follows without reloading.
  await adminRpc("island.configure", { look: { style: "blue", opacity: 70 } });
  await expect(pc.locator(".isl-host")).toHaveAttribute("data-isl-style", "blue", { timeout: 15000 });
  expect(await look()).toMatchObject({ style: "blue", eye: "pink", opacity: 70 }); // only the named parts changed
  // Unknown values are refused and change nothing.
  await expect(adminRpc("island.configure", { look: { style: "rot" } })).rejects.toThrow(/Vorlage/);
  await expect(adminRpc("island.configure", { look: { opacity: 5 } })).rejects.toThrow(/Deckkraft/);
  await expect(adminRpc("island.configure", { look: { widgets: ["kamera"] } })).rejects.toThrow(/Widget/);
  expect(await look()).toMatchObject({ style: "blue", opacity: 70 });
  await pc.goto(`${COMPANION}/#/assistant?tab=ai`);
  await pc.getByRole("button", { name: "Zurücksetzen" }).click();
  await expect.poll(look).toMatchObject({ style: "default", eye: "auto", eyeSize: "m", position: "center", opacity: 100 });
  await pc.goto(`${COMPANION}/#/island`);
  await expect(pc.locator(".isl-host")).toHaveAttribute("data-isl-style", "default");
  await expect(pc.locator(".isl-host")).toHaveAttribute("data-isl-eye-size", "m");
});

test("Insel-Widgets: Auswahl (neue sind aus), Temperatur/FPS ehrlich, Netzwerk, Lautstärke, Notiz bleibt, Pomodoro", async () => {
  const sw = (name: RegExp) => pc.getByRole("switch", { name });
  await pc.goto(`${COMPANION}/#/assistant?tab=ai`);
  await expect(sw(/^Laufendes Spiel/)).toBeChecked();
  await expect(sw(/^PC-Werte/)).toBeChecked();
  for (const n of [/^Temperatur & FPS/, /^Netzwerk/, /^Lautstärke/, /^Notiz(?! in der Leiste)/]) await expect(sw(n)).not.toBeChecked();
  // The switches follow the PC's answer (saved there first), so click and then wait for the state.
  for (const n of [/^Temperatur & FPS/, /^Netzwerk/, /^Lautstärke/, /^Notiz(?! in der Leiste)/]) { await sw(n).click({ force: true }); await expect(sw(n)).toBeChecked(); }
  // The choice is kept on the PC (so a phone sees and changes the same), in the fixed order.
  await expect.poll(async () => (await adminRpc<{ look: { widgets: string[] } }>("island.get")).look.widgets).toEqual(["game", "clock", "music", "focus", "stats", "temp", "net", "volume", "note"]);
  await pc.goto(`${COMPANION}/#/island`);
  await pc.locator(".isl-host").dispatchEvent("mouseover", { relatedTarget: null });
  await pc.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  const panel = pc.getByRole("dialog", { name: "JARVIS-Insel" });
  await expect(panel).toBeVisible();
  await islandTab(panel, "PC").click(); // the PC values, temperatures, network and volume live under "PC"
  // Temperature and FPS: numbers from the PC or the honest "n. v." – FPS is never invented (the companion has no frame capture).
  const temps = panel.getByLabel("Temperatur & FPS");
  await expect(temps).toBeVisible();
  await expect.poll(async () => (await temps.textContent()) ?? "", { timeout: 15000 }).toMatch(/CPU(\d+ °C|n\. v\.)/);
  await expect(temps.locator(".isl-stat").nth(2)).toContainText("n. v.");
  expect(await temps.textContent()).not.toMatch(/NaN|undefined/);
  // Network: a real ping row or "Misst …"; volume keys are enabled; Pomodoro starts a 25 minute focus phase.
  await expect(panel).toContainText("Netzwerk");
  await expect.poll(async () => (await panel.textContent()) ?? "", { timeout: 20000 }).toMatch(/\d+ ms|keine Antwort|Misst/);
  // the PC can set its volume (test companion): one bar with a mute key instead of quieter/louder keys (3.57)
  await expect(panel.getByRole("slider", { name: "Lautstärke am PC" })).toBeEnabled();
  await expect(panel.locator(".isl3-vbar").getByRole("button", { name: "Stumm" })).toBeEnabled();
  await islandTab(panel, "Fokus").click();
  await panel.getByRole("button", { name: "Pomodoro" }).click();
  await expect(panel).toContainText(/24:5\d|25:00/);
  await expect(panel).toContainText("0 ✓");
  await panel.getByRole("button", { name: "Stopp" }).click();
  // The note survives closing and reloading the window.
  await islandTab(panel, "Notiz").click();
  await panel.getByRole("textbox", { name: "Notiz" }).fill("E2E-Zettel: Pizza bestellen");
  await pc.waitForTimeout(700);
  await pc.reload();
  await pc.locator(".isl-host").dispatchEvent("mouseover", { relatedTarget: null });
  await pc.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  await islandTab(pc.getByRole("dialog", { name: "JARVIS-Insel" }), "Notiz").click();
  await expect(pc.getByRole("textbox", { name: "Notiz" })).toHaveValue("E2E-Zettel: Pizza bestellen");
  // Clean up: defaults again, note removed.
  await pc.getByRole("textbox", { name: "Notiz" }).fill("");
  await pc.waitForTimeout(700);
  await pc.goto(`${COMPANION}/#/assistant?tab=ai`);
  for (const n of [/^Temperatur & FPS/, /^Netzwerk/, /^Lautstärke/, /^Notiz(?! in der Leiste)/]) { await sw(n).click({ force: true }); await expect(sw(n)).not.toBeChecked(); }
  await expect(sw(/^Notiz(?! in der Leiste)/)).not.toBeChecked();
  await expect.poll(async () => (await adminRpc<{ look: { widgets: string[] } }>("island.get")).look.widgets).toEqual(["game", "clock", "music", "focus", "stats"]);
});

test("Netzwerkdiagnose mit eigenem Ziel und anpassbare Navigation", async () => {
  await pc.goto(`${COMPANION}/#/network`);
  await expect(pc.getByRole("heading", { name: "Netzwerkdiagnose" })).toBeVisible();
  await expect(pc.locator(".nd-tile-label", { hasText: "Paketverlust" })).toBeVisible();
  // Invalid address is refused with a reason; a host name is accepted and measured with the others.
  await pc.getByRole("textbox", { name: "Name", exact: true }).fill("Testserver");
  await pc.getByRole("textbox", { name: "Hostname oder IP-Adresse" }).fill("http://example.com/x");
  await pc.getByRole("button", { name: "Ziel hinzufügen" }).click();
  await expect(pc.getByText(/ist kein Hostname und keine IP-Adresse/)).toBeVisible();
  await pc.getByRole("textbox", { name: "Hostname oder IP-Adresse" }).fill("127.0.0.1");
  await pc.getByRole("button", { name: "Ziel hinzufügen" }).click();
  await expect(pc.getByRole("radio", { name: "Testserver" })).toBeVisible({ timeout: 10000 });
  await expect(pc.locator("table tr", { hasText: "Testserver" })).toBeVisible();
  await pc.getByRole("button", { name: "Testserver entfernen" }).click();
  await expect(pc.getByRole("button", { name: "Testserver entfernen" })).toHaveCount(0);

  // Navigation: categories like in the plan, hide a section, it is gone from the sidebar but still found by search.
  let sheet = await openMore(pc);
  for (const g of ["Start & Alltag", "Spielen", "Ton & Musik", "PC & System", "Geräte & Konto"]) await expect(sheet.getByRole("region", { name: g })).toBeVisible();
  await pc.keyboard.press("Escape");
  await pc.goto(`${COMPANION}/#/settings?s=design`);
  await pc.getByRole("button", { name: "Deal Radar ausblenden" }).click();
  // Gone from the categories – it waits in the folder "Weitere Funktionen".
  sheet = await openMore(pc);
  await expect(sheet.locator(".sheet-group:not(.sheet-folder)").getByRole("link", { name: "Deals" })).toHaveCount(0);
  await expect(sheet.locator(".sheet-folder")).toContainText("Weitere Funktionen");
  await pc.keyboard.press("Escape");
  await expect(pc.getByRole("button", { name: "Einstellungen ausblenden" })).toBeDisabled();
  await pc.getByRole("button", { name: "Deal Radar einblenden" }).click();
  sheet = await openMore(pc);
  await expect(sheet.locator(".sheet-group:not(.sheet-folder)").getByRole("link", { name: "Deals" })).toBeVisible();
  await pc.keyboard.press("Escape");
  await pc.goto(`${COMPANION}/#/`);
});

test("Deal Radar: ohne Einschalten keine Anfrage, Eintrag von Hand, Zielpreis wird geprüft", async () => {
  await pc.goto(`${COMPANION}/#/deals`);
  await expect(pc.getByRole("heading", { name: "Deal Radar" })).toBeVisible();
  await expect(pc.getByText("Die Preisabfrage ist aus – deshalb gibt es noch keine Preise.")).toBeVisible();
  // Steam wish list: a profile link is enough (no API key); a wrong entry is explained and changes nothing.
  const wl = pc.locator(".card", { has: pc.getByRole("heading", { name: "Steam-Wunschliste" }) });
  await expect(wl.getByText(/braucht es keinen API-Schlüssel/)).toBeVisible();
  await expect(wl.getByRole("button", { name: "Übernehmen" })).toBeDisabled();
  await wl.getByRole("textbox", { name: "Steam-Profil" }).fill("a");
  await wl.getByRole("button", { name: "Übernehmen" }).click();
  await expect(pc.getByText(/Bitte deinen Steam-Profillink/).first()).toBeVisible();
  await expect(pc.getByText("Die Preisabfrage ist aus – deshalb gibt es noch keine Preise.")).toBeVisible(); // still off
  await pc.locator(".deal-settings summary", { hasText: "Einstellungen" }).click();
  await expect(pc.getByRole("switch", { name: /Preise im Steam-Shop abfragen/ })).not.toBeChecked();
  await expect(pc.getByRole("button", { name: "Jetzt prüfen" })).toBeDisabled();
  await pc.getByText("Nicht gefunden? Genauer suchen").click();
  await expect(pc.getByRole("button", { name: "Suchen", exact: true })).toBeDisabled();
  await pc.getByRole("button", { name: "Von Hand eintragen" }).click();
  const dlg = pc.getByRole("dialog", { name: "Spiel von Hand eintragen" });
  await dlg.getByRole("textbox", { name: "Spiel", exact: true }).fill("Hades II");
  await dlg.getByRole("textbox", { name: /Steam-App-ID/ }).fill("abc");
  await expect(dlg.getByText("Nur Ziffern")).toBeVisible();
  await dlg.getByRole("textbox", { name: /Steam-App-ID/ }).fill("1145350");
  await dlg.getByRole("textbox", { name: "Zielpreis" }).fill("19,99");
  await dlg.getByRole("button", { name: "Speichern" }).click();
  const tile = pc.getByRole("button", { name: "Hades II – Details und Preisverlauf" });
  await expect(tile).toBeVisible();
  await expect(tile.locator(".deal-row b")).toHaveText(["–", "–"]); // no price without a check – nothing invented
  await tile.click();
  const detail = pc.getByRole("dialog", { name: "Hades II" });
  await expect(detail.getByText(/Zielpreis 19,99/)).toBeVisible();
  await expect(detail.getByText("Preisabfrage ist aus.")).toBeVisible();
  await detail.getByRole("button", { name: "Bearbeiten" }).click();
  await pc.getByRole("dialog", { name: "Eintrag bearbeiten" }).getByRole("button", { name: "Entfernen" }).click();
  await pc.getByRole("dialog", { name: "Von der Wunschliste entfernen?" }).getByRole("button", { name: "Entfernen" }).click();
  await expect(tile).toHaveCount(0);
  await expect(pc.getByRole("dialog")).toHaveCount(0);
});

test("Tastenbelegung: Profil für ein Spiel, Taste auf der Tastatur antippen, Kombination, gespeichert auf dem PC", async () => {
  await pc.goto(`${COMPANION}/#/input`);
  await expect(pc.getByRole("heading", { name: "Tastatur & Maus belegen" })).toBeVisible();
  await pc.getByRole("button", { name: "Neues Profil" }).click();
  const dlg = pc.getByRole("dialog", { name: "Neues Profil" });
  await dlg.getByRole("textbox", { name: "Name", exact: true }).fill("Shooter");
  await dlg.getByRole("textbox", { name: "Programmname" }).fill("cs2.exe");
  await dlg.getByRole("button", { name: "Hinzufügen", exact: true }).click();
  await expect(dlg.getByText("cs2", { exact: true })).toBeVisible();
  await dlg.getByRole("button", { name: "Caps Lock", exact: true }).click();
  await dlg.getByRole("combobox", { name: "Neue Taste" }).selectOption("LCtrl");
  await dlg.getByRole("button", { name: "Seitentaste hinten (4)" }).click();
  await dlg.getByRole("combobox", { name: "Neue Taste" }).selectOption("M");
  await dlg.getByRole("button", { name: "Strg", exact: true }).click();
  await expect(dlg.getByText("Ergebnis: Strg + M")).toBeVisible();
  await dlg.getByRole("button", { name: "Speichern" }).click();
  await expect(pc.getByText("Nur in: cs2 · 2 Belegungen")).toBeVisible();
  await expect(pc.getByText(/Caps Lock → Strg links · Seitentaste hinten \(4\) → Strg \+ M/)).toBeVisible();
  await pc.getByRole("button", { name: "Löschen" }).click();
  await pc.getByRole("dialog", { name: "Profil löschen?" }).getByRole("button", { name: "Löschen" }).click();
  await expect(pc.getByText("Noch keine Belegung")).toBeVisible();
});

test("KI-Assistent: lokal, ohne Internet – beantwortet App-Fragen, schlägt Aktionen als Knopf vor, Suche leitet weiter", async () => {
  await pc.goto(`${COMPANION}/#/assistant`);
  await expect(pc.getByRole("heading", { name: "JARVIS" })).toBeVisible();
  await expect(pc.getByText("JARVIS aktiv")).toBeVisible();
  // With JARVIS switched off everything is a button (the behaviour before JARVIS).
  await pc.getByRole("tab", { name: "KI & Einstellungen" }).click();
  await pc.getByText("JARVIS führt Aufträge direkt aus").click();
  await pc.getByRole("tab", { name: "Gespräch" }).click();
  await expect(pc.getByText("JARVIS aus")).toBeVisible();
  const input = pc.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  await input.fill("Wie richte ich Discord mit dem Soundboard ein?");
  await input.press("Enter");
  const last = pc.locator(".as-turn.bot").last();
  await expect(last).toContainText("CABLE Input");
  await expect(last).toContainText("Quelle: Wissen: Discord einrichten");
  await input.fill("Öffne Deal Radar");
  await input.press("Enter");
  await pc.locator(".as-turn.bot").last().getByRole("button", { name: "Deal Radar öffnen" }).click();
  await expect(pc.getByRole("heading", { name: "Deal Radar" })).toBeVisible();
  // The conversation is still there after coming back.
  await pc.goto(`${COMPANION}/#/assistant`);
  await expect(pc.locator(".as-turn.me")).toHaveCount(2);
  // A command becomes a button – nothing runs before tapping.
  await input.fill("Stopp alle Sounds");
  await input.press("Enter");
  const stop = pc.locator(".as-turn.bot").last().getByRole("button", { name: "Alle Sounds stoppen" });
  await expect(stop).toBeVisible();
  await stop.click();
  await expect(pc.getByText("Alle Sounds gestoppt")).toBeVisible();
  // From the search: anything typed can be asked.
  await pc.keyboard.press("Control+k");
  await pc.getByPlaceholder("Spiele, Sammlungen, Wiki, Einstellungen, Befehle …").fill("Wie geht es meinem PC");
  await pc.getByText("Assistent fragen: „Wie geht es meinem PC“").click();
  await expect(pc.locator(".as-turn.bot").last()).toContainText("CPU");
  // Set-up on the PC: key field only here; local mode is the default.
  await pc.getByRole("button", { name: "Einrichten", exact: true }).click();
  const dlg = pc.getByRole("dialog", { name: "Assistent einrichten" });
  await expect(dlg.getByRole("radio", { name: "Lokal (0 €)" })).toHaveAttribute("aria-checked", "true");
  await dlg.getByRole("radio", { name: "Lokale KI (0 €)" }).click();
  await expect(dlg.getByText("Lokale KI (Ollama) – kostenlos")).toBeVisible();
  await dlg.getByRole("radio", { name: "Lokal (0 €)" }).click();
  await dlg.getByRole("radio", { name: "Claude (kostenpflichtig)" }).click();
  await expect(dlg.getByText("Claude kostet pro Anfrage Geld")).toBeVisible();
  await expect(dlg.getByLabel("Anthropic-API-Schlüssel")).toBeVisible();
  // Without a key the mode stays free.
  await dlg.getByRole("button", { name: "Fertig" }).click();
  await expect(pc.locator(".page-head .badge").last()).toHaveText("Lokal · 0 €");
  await pc.getByRole("button", { name: "Einrichten", exact: true }).click();
  await dlg.getByRole("button", { name: "Fertig" }).click();
  await pc.getByRole("button", { name: "Neues Gespräch" }).click();
  await expect(pc.locator(".as-turn")).toHaveCount(0);
  // JARVIS on: a named command runs right away with the real result; other topics are not declined any more.
  await pc.getByRole("tab", { name: "KI & Einstellungen" }).click();
  await pc.getByText("JARVIS führt Aufträge direkt aus").click();
  await pc.getByRole("tab", { name: "Gespräch" }).click();
  await expect(pc.getByText("JARVIS aktiv")).toBeVisible();
  await input.fill("Stopp alle Sounds");
  await input.press("Enter");
  await expect(pc.locator(".as-turn.bot").last()).toContainText("✓ Alle Sounds gestoppt.");
  await input.fill("Schreib eine E-Mail an meinen Chef");
  await input.press("Enter");
  await expect(pc.locator(".as-turn")).toHaveCount(4);
  await expect(pc.locator(".as-turn.bot").last()).not.toContainText("nur um deine Spiele");
  await pc.getByRole("button", { name: "Neues Gespräch" }).click();
});

test("Monitor: Netzwerk, Speicherplatz und Energie zeigen echte Zustände", async () => {
  await pc.goto(`${COMPANION}/#/monitor`);
  // Network: live pings run; every target shows a value or honestly "keine Antwort" (ICMP may be blocked).
  await expect(pc.getByText("Internet (Cloudflare)")).toBeVisible({ timeout: 10000 });
  await expect(pc.locator(".card", { hasText: "Netzwerk" }).getByText(/Verlust \d/).first()).toBeVisible({ timeout: 10000 });
  await expect(pc.locator(".card", { hasText: "Speicherplatz" }).getByText(/frei von/).first()).toBeVisible();
  // The headless companion has no power control – said so instead of offering buttons.
  await expect(pc.getByText("Energie-Aktionen sind nur im Windows-Begleiter verfügbar.")).toBeVisible();
  // Leaving the page stops the pings (subscription removed).
  await pc.goto(`${COMPANION}/#/`);
});

test("Zugriff über das Relay mit Ende-zu-Ende-Kopplung", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["Pixel 7"], locale: "de-DE" });
  const remote = await ctx.newPage();
  await pair(remote, RELAY);
  await remote.goto(`${RELAY}/#/games`);
  await expect(remote.getByText("E2E Testspiel")).toBeVisible();
  await pc.goto(`${COMPANION}/#/devices`);
  await expect(pc.getByText("Online über Relay")).toBeVisible();
});

test("Remote Desktop: erst am PC erlauben und Recht geben, dann kommt das Tippen am richtigen Punkt an, am PC beenden", async () => {
  await phone.goto(`${COMPANION}/#/remote`);
  await expect(phone.getByText("Am PC ausgeschaltet")).toBeVisible();
  await expect(phone.getByRole("button", { name: "Verbinden", exact: true })).toBeDisabled();
  await pc.goto(`${COMPANION}/#/remote`);
  await pc.getByRole("switch", { name: /Remote Desktop erlauben/ }).click();
  await expect(phone.getByText("Diesem Gerät fehlt das Recht")).toBeVisible({ timeout: 10000 });
  // The right is given only at the PC.
  await pc.goto(`${COMPANION}/#/devices`);
  await pc.locator(".list-item", { hasText: "iPhone · Safari" }).getByRole("button", { name: "Bearbeiten" }).click();
  await pc.getByRole("dialog").getByRole("checkbox", { name: /^Fernsteuern/ }).check();
  await pc.getByRole("dialog").getByRole("button", { name: "Speichern" }).click();
  await expect(phone.getByText("ansehen und steuern")).toBeVisible({ timeout: 10000 });
  await expect(phone.getByText("Testbild (Entwicklung)")).toBeVisible(); // never presented as a real screen
  await phone.getByRole("button", { name: "Verbinden", exact: true }).click();
  await phone.waitForFunction(() => { const c = document.querySelector<HTMLCanvasElement>(".rd-canvas"); return !!c && c.width > 0 && !document.querySelector(".rd-overlay"); }, null, { timeout: 10000 });
  // Tap at 40 % / 30 % of the picture → the PC draws its click mark exactly there.
  const box = (await phone.locator(".rd-canvas").boundingBox())!;
  const [cw, ch] = await phone.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>(".rd-canvas")!; return [c.width, c.height]; });
  const sc = Math.min(box.width / cw, box.height / ch);
  await phone.touchscreen.tap(box.x + (box.width - cw * sc) / 2 + 0.4 * cw * sc, box.y + (box.height - ch * sc) / 2 + 0.3 * ch * sc);
  await expect.poll(() => phone.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>(".rd-canvas")!; const d = c.getContext("2d")!.getImageData(Math.round(0.4 * c.width) + 8, Math.round(0.3 * c.height), 1, 1).data; return d[0] > 200 && d[2] < 60; }), { timeout: 8000 }).toBe(true);
  // The PC sees the session and ends it.
  await pc.goto(`${COMPANION}/#/remote`);
  await expect(pc.getByText("Aktive Sitzung: iPhone · Safari")).toBeVisible();
  await pc.getByRole("button", { name: "Sitzung beenden" }).click();
  await expect(phone.getByText("Verbindung sicher beendet")).toBeVisible({ timeout: 10000 });
  await expect(phone.getByText("Am PC beendet.")).toBeVisible();
  await pc.getByRole("switch", { name: /Remote Desktop erlauben/ }).click();
});

test("Datenschutztaste: zeigt ehrlich, was wirkt, pausiert andere Geräte und verdeckt Inhalte", async () => {
  await pc.goto(`${COMPANION}/#/`);
  await phone.goto(`${COMPANION}/#/games`);
  await expect(phone.getByText("E2E Testspiel").first()).toBeVisible();
  await pc.getByRole("button", { name: "Datenschutz- und Notfalltaste" }).click();
  const dlg = pc.getByRole("dialog");
  await dlg.getByRole("button", { name: "Schritte einstellen" }).click();
  await dlg.getByRole("switch", { name: "Andere Geräte pausieren" }).click();
  await expect(dlg.getByRole("switch", { name: "Andere Geräte pausieren" })).toBeChecked();
  await dlg.getByRole("button", { name: "Fertig" }).click();
  await dlg.getByRole("button", { name: "Jetzt einschalten" }).click();
  await expect(dlg.getByText("Datenschutzmodus ist an")).toBeVisible();
  // Without the Windows companion the sound/mic steps say "not possible" – never "done".
  await expect(dlg.locator(".check-row", { hasText: "Soundboard stoppen" })).toContainText("Nicht möglich");
  await expect(dlg.locator(".check-row", { hasText: "Andere Geräte pausieren" })).toContainText("Wirkt");
  await expect(pc.locator("body")).toHaveClass(/privacy-on/);
  await expect(phone.getByText("Vom PC pausiert (Datenschutzmodus)")).toBeVisible({ timeout: 10000 });
  await dlg.getByRole("button", { name: "Ausschalten" }).click();
  await expect(pc.locator("body")).not.toHaveClass(/privacy-on/);
  await dlg.getByRole("button", { name: "Schließen" }).last().click();
  await expect(dlg).toBeHidden();
  // The phone stayed paired and signs in again by itself.
  await expect(phone.getByText("Vom PC pausiert (Datenschutzmodus)")).toBeHidden({ timeout: 15000 });
  await phone.reload();
  await expect(phone.getByText("E2E Testspiel").first()).toBeVisible();
});

test("Widerrufenes Gerät verliert sofort den Zugriff", async () => {
  await pc.goto(`${COMPANION}/#/devices`);
  const row = pc.locator(".list-item", { hasText: "iPhone · Safari" });
  await row.getByRole("button", { name: "Entfernen" }).click();
  await pc.getByRole("dialog").getByRole("button", { name: "Entfernen" }).click();
  await expect(phone.getByText("Kopplung wurde aufgehoben")).toBeVisible({ timeout: 10000 });
  await phone.reload();
  await expect(phone.getByText("Offline – kein PC verbunden").first()).toBeVisible();
  await phone.locator(".bottom-nav").getByRole("link", { name: "Verbinden" }).click();
  await expect(phone.getByRole("heading", { name: "Gerät koppeln" })).toBeVisible();
});

test("Download-Status ist ehrlich (Entwicklungsserver hat keine EXE)", async () => {
  await pc.goto(`${COMPANION}/#/help`);
  await expect(pc.getByText("Companion noch nicht gebaut")).toBeVisible();
  await expect(pc.getByRole("button", { name: "Begleiter herunterladen" })).toBeDisabled();
});

test("Auswertungen: drei Reiter laden am PC ohne Fehler und sagen ehrlich, wenn Daten fehlen", async () => {
  const errors: string[] = [];
  const on = (e: Error) => errors.push(e.message);
  pc.on("pageerror", on);
  await pc.goto(`${COMPANION}/#/insights`);
  await expect(pc.getByRole("heading", { name: "Auswertungen" })).toBeVisible();
  for (const tab of ["Spielstil", "Leistungsarchiv", "Jahresrückblick"]) {
    await pc.getByRole("tab", { name: tab }).click();
    await expect(pc.getByRole("tab", { name: tab })).toHaveAttribute("aria-selected", "true");
    await expect(pc.locator("main")).not.toContainText(/NaN|undefined|Etwas ist schiefgelaufen/);
  }
  await pc.goto(`${COMPANION}/#/settings?s=backup`);
  await expect(pc.getByText("Datenzentrum")).toBeVisible();
  pc.off("pageerror", on);
  expect(errors).toEqual([]);
});

test("Feste Webseite: PC verbinden per Code + PC-Adresse und per QR-Link", async ({ browser }) => {
  // Opens without any PC information and shows "PC verbinden".
  const ctx = await newCtx(browser, { ...devices["iPad (gen 7)"], locale: "de-DE" });
  await ctx.addInitScript(() => localStorage.setItem("pgl.freeai", JSON.stringify("no")));   // no waiting for the busy free AI
  const tablet = await ctx.newPage();
  await tablet.goto(`${HOSTED_SITE}/`);
  await expect(tablet.getByText("Offline – kein PC verbunden").first()).toBeVisible();
  await expect(tablet.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible();
  // Design works without a PC.
  await tablet.goto(`${HOSTED_SITE}/#/settings?s=design`);
  await tablet.getByRole("button", { name: "Chrom Dunkel" }).click();
  expect(await tablet.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim())).toBe("#f2f2f4");
  // Add a sound without PC: stored on the iPad, marked "wartet auf PC".
  await tablet.goto(`${HOSTED_SITE}/#/soundboard`);
  await tablet.getByRole("button", { name: "Sounds hinzufügen" }).click();
  await tablet.locator('input[type="file"][accept^="audio"]').setInputFiles({ name: "e2e-offline-sound.wav", mimeType: "audio/wav", buffer: wav() });
  await expect(tablet.getByText("Gespeichert – wird übertragen, sobald der PC verbunden ist")).toBeVisible();
  await tablet.keyboard.press("Escape");
  await expect(tablet.getByText("Auf diesem Gerät (1)")).toBeVisible();
  await tablet.reload(); // survives closing the page
  await expect(tablet.getByText("Auf diesem Gerät (1)")).toBeVisible();

  // Quick action without PC that plays the sound which itself still waits on the tablet.
  await tablet.goto(`${HOSTED_SITE}/#/quick`);
  await tablet.getByRole("button", { name: "Neue Aktion" }).click();
  await tablet.getByLabel("Name").fill("Offline-Aktion");
  if (await tablet.getByRole("combobox", { name: "Aktion" }).count() === 0) await tablet.getByRole("button", { name: "Schritt hinzufügen" }).click();
  await tablet.getByRole("combobox", { name: "Aktion" }).first().selectOption("playSound");
  const target = tablet.getByRole("combobox", { name: "Ziel" }).first();
  const waitingSound = await target.locator("option", { hasText: /e2e-offline-sound.*wartet auf PC/ }).getAttribute("value");
  expect(waitingSound).toMatch(/^pending:/);
  await target.selectOption(waitingSound!);
  await tablet.getByRole("button", { name: "Speichern" }).click();
  await expect(tablet.getByText("Offline-Aktion")).toBeVisible();

  // Hotkey without PC: mouse side button (gaming mouse) → stop all sounds. Kept on the tablet, sent after pairing.
  await tablet.goto(`${HOSTED_SITE}/#/hotkeys`);
  await tablet.getByRole("button", { name: "Neuer Hotkey" }).click();
  await tablet.getByText("Vorschläge: Medientasten, 60-%-Tastatur und Gaming-Maus").click();
  await tablet.getByRole("button", { name: "Maus-Seitentaste hinten (4)", exact: true }).click();
  await tablet.getByRole("combobox", { name: "Aktion" }).selectOption("stopAllSounds");
  await tablet.getByRole("button", { name: "Speichern" }).click();
  await expect(tablet.getByText("Maus-Seitentaste hinten (4)").first()).toBeVisible();
  await expect(tablet.getByText("Wartet auf PC").first()).toBeVisible();
  // Plugin file without PC: checked on the tablet, kept until the PC is connected.
  await tablet.goto(`${HOSTED_SITE}/#/plugins?tab=dev`);
  await tablet.locator('input[type="file"]').setInputFiles(join(state().workDir, "de.pgl.cpu-mini-1.0.1.pglplugin"));
  await expect(tablet.getByText(/„CPU & RAM Mini“ vorgemerkt/)).toBeVisible();
  await expect(tablet.getByText("3 Änderungen warten auf den PC")).toBeVisible();
  await tablet.reload();
  await expect(tablet.getByText("3 Änderungen warten auf den PC")).toBeVisible(); // survives closing the page
  // Overlay shortcut and OBS option prepared on the tablet, before the PC was ever connected.
  await tablet.goto(`${HOSTED_SITE}/#/overlay-settings`);
  await expect(tablet.getByText(/PC nicht verbunden: Tastenkürzel, OBS-Verbindung/)).toBeVisible();
  await tablet.getByRole("textbox", { name: "Replay speichern (die letzten Sekunden)", exact: true }).fill("Ctrl+Alt+7");
  await tablet.getByRole("button", { name: "Tastenkürzel speichern" }).click();
  await expect(tablet.getByText("Tastenkürzel gespeichert")).toBeVisible();
  await tablet.getByRole("switch", { name: /Replay-Puffer automatisch/ }).check();
  await tablet.getByRole("button", { name: "Speichern", exact: true }).last().click(); // OBS card
  await expect(tablet.getByText("Gespeichert – wird beim Verbinden auf den PC übertragen")).toBeVisible();
  await tablet.getByRole("button", { name: "Xbox Game Bar" }).click();
  await expect(tablet.getByRole("textbox", { name: "Aufnahme starten/stoppen – Xbox Game Bar" })).toHaveValue("Alt+Win+R");
  await tablet.getByRole("button", { name: "Speichern", exact: true }).first().click();
  await expect(tablet.getByText("6 Änderungen warten auf den PC")).toBeVisible();
  await tablet.reload();
  await expect(tablet.getByRole("button", { name: "Xbox Game Bar" })).toHaveAttribute("aria-pressed", "true");
  await expect(tablet.getByRole("textbox", { name: "Replay speichern (die letzten Sekunden)", exact: true })).toHaveValue("Ctrl+Alt+7");
  // Overlay widgets chosen on the tablet, too.
  await tablet.getByRole("button", { name: "+ Laufende Sounds" }).click();
  await expect(tablet.getByText("7 Änderungen warten auf den PC")).toBeVisible();
  // Own widget built on the tablet without the PC: placed on the dashboard and in the overlay at once.
  await tablet.goto(`${HOSTED_SITE}/#/widgets`);
  await tablet.getByRole("button", { name: "Neues Widget" }).first().click();
  await tablet.locator(".ws-template").filter({ has: tablet.locator("b", { hasText: /^Leistung$/ }) }).click();
  await tablet.getByRole("textbox", { name: "Name des Widgets" }).fill("Tablet-Widget");
  await tablet.getByRole("button", { name: "Speichern" }).click();
  await expect(tablet.getByText("Gespeichert – wird beim Verbinden auf den PC übertragen")).toBeVisible();
  await tablet.getByRole("switch", { name: /Auf dem Dashboard/ }).check();
  await tablet.getByRole("switch", { name: /Im Overlay/ }).click();
  await expect(tablet.getByRole("switch", { name: /Im Overlay/ })).toBeChecked();
  await tablet.reload();
  await expect(tablet.locator(".ws-item", { hasText: "Tablet-Widget" })).toBeVisible(); // kept on the tablet
  // Deck built on the tablet without the PC: shown right away (2.8 kept it only in the queue), with a real logo.
  await tablet.goto(`${HOSTED_SITE}/#/deck`);
  await tablet.getByRole("button", { name: "Leeres Deck" }).click();
  await tablet.locator(".deck-key.empty").first().click();
  const keyDialog = tablet.getByRole("dialog");
  await keyDialog.getByLabel("Aktion").selectOption("open");
  await keyDialog.getByLabel("Beschriftung").fill("Tablet-Taste");
  await keyDialog.getByLabel("Seite").selectOption("/soundboard");
  await keyDialog.getByRole("radio", { name: "Logo" }).click();
  await keyDialog.getByRole("button", { name: "Discord" }).click();
  await keyDialog.getByRole("button", { name: "Speichern" }).click();
  await tablet.getByRole("button", { name: "Bearbeiten beenden" }).click();
  await tablet.reload();
  await expect(tablet.locator(".deck-key", { hasText: "Tablet-Taste" }).locator('svg[aria-label="Discord"]')).toBeVisible();
  // Calendar event and own status without the PC (2.14): shown at once, kept after reload, sent after pairing.
  await tablet.goto(`${HOSTED_SITE}/#/calendar`);
  await tablet.getByRole("button", { name: "Neuer Termin" }).click();
  await tablet.getByRole("dialog").getByLabel("Titel").fill("Tablet-Raid");
  await tablet.getByRole("dialog").getByRole("button", { name: "Speichern" }).click();
  await expect(tablet.getByText("Tablet-Raid").first()).toBeVisible();
  await tablet.goto(`${HOSTED_SITE}/#/`);
  await tablet.locator(".activity-now").click();
  await tablet.getByRole("dialog").getByRole("button", { name: "Nicht stören" }).click();
  await tablet.getByRole("dialog").getByLabel("Text (optional)").fill("Tablet-Status");
  await tablet.getByRole("dialog").getByRole("button", { name: "Speichern" }).click();
  await expect(tablet.locator(".activity-now")).toContainText("Nicht stören · Tablet-Status");
  await tablet.reload();
  await expect(tablet.locator(".activity-now")).toContainText("Nicht stören · Tablet-Status");
  await expect(tablet.locator(".cw, .card", { hasText: "Termine" }).getByText("Tablet-Raid")).toBeVisible(); // home widget, from the device's copy
  // A file chosen without the PC waits on the tablet (2.15) and goes to the PC's exchange folder after pairing.
  await tablet.goto(`${HOSTED_SITE}/#/files`);
  await tablet.locator('input[type="file"]').setInputFiles({ name: "tablet-config.ini", mimeType: "text/plain", buffer: Buffer.from("[video]\nfps=240\n") });
  await expect(tablet.getByText("wartet auf PC").first()).toBeVisible();
  await tablet.reload();
  await expect(tablet.locator(".list-item", { hasText: "tablet-config.ini" })).toBeVisible(); // survives closing the page
  // The assistant sets the app up without the PC: a choice becomes buttons, applied on tap, undoable.
  await tablet.goto(`${HOSTED_SITE}/#/assistant`);
  const say = tablet.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  await say.fill("Pack den Backlog in die Leiste");
  await say.press("Enter");
  await tablet.locator(".as-turn.bot").last().getByRole("button", { name: "statt „Sounds“" }).click();
  await expect(tablet.locator(".bottom-nav").getByRole("link", { name: "Backlog" })).toBeVisible();
  await tablet.locator(".as-turn.bot").last().getByRole("button", { name: "Rückgängig" }).click();
  await expect(tablet.locator(".bottom-nav").getByRole("link", { name: "Sounds" })).toBeVisible();
  // A clear change is done by JARVIS right away (with "Rückgängig").
  await say.fill("Leiste schlicht wie früher");
  await say.press("Enter");
  await expect.poll(() => tablet.evaluate(() => document.documentElement.hasAttribute("data-nav-plain"))).toBe(true);
  await expect(tablet.locator(".as-turn.bot").last().getByRole("button", { name: "Rückgängig" })).toBeVisible();
  // Something the app does not know ("Ship or Burn", no question form): without the PC JARVIS offers to look it up
  // in the open sources instead of "Das weiß ich ohne PC nicht".
  await say.fill("Ship or Burn");
  await say.press("Enter");
  await expect(tablet.locator(".as-turn.bot").last()).toContainText(/Darf ich die freie KI|Beantwortet von|nichts (?:Verlässliches|Belastbares|Passendes)|raten will ich nicht|KI-Dienste|steht in meinen Quellen nichts/, { timeout: 90_000 });
  await expect(tablet.locator(".as-turn.bot").last()).not.toContainText("Das weiß ich ohne PC nicht");
  await tablet.locator(".bottom-nav").getByRole("link", { name: "Verbinden" }).click();
  await expect(tablet.getByRole("heading", { name: "PC verbinden" })).toBeVisible();

  // On the PC: create a code; the PC shows code and address to type in, and the QR link points to the hosted site.
  await pc.goto(`${COMPANION}/#/pair`);
  await pc.getByRole("button", { name: "Neuen Code erzeugen" }).click();
  const code = (await pc.locator(".code-display").textContent())!.trim();
  const address = (await pc.getByText("PC-Adresse (zum Abschreiben)").locator("..").locator("code").textContent())!.trim();
  expect(address).toBe(COMPANION);
  // The QR code points to the hosted site (first link), with code and PC address as parameters.
  await expect(pc.locator(".qr + code, .qr ~ code").first()).toHaveText(`${HOSTED_SITE}/`);

  // Manual path: type code and PC address.
  await tablet.locator("input.code-input").fill(code);
  await tablet.getByLabel("PC-Adresse").fill(address);
  await tablet.getByRole("button", { name: "PC verbinden" }).click();
  await expect(pc.getByRole("dialog", { name: "Neue Kopplungsanfrage" })).toBeVisible({ timeout: 15000 });
  await pc.getByRole("button", { name: "Erlauben" }).click();
  await expect(tablet.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await tablet.reload();
  await tablet.locator(".bottom-nav, .sidebar").getByRole("link", { name: "Spiele" }).first().click();
  await expect(tablet.getByText("E2E Testspiel").first()).toBeVisible({ timeout: 15000 });
  // After pairing the waiting sound was uploaded automatically and is now a real sound on the PC.
  await tablet.locator(".bottom-nav").getByRole("link", { name: "Sounds" }).click();
  await expect(tablet.getByRole("button", { name: /e2e-offline-sound abspielen/ })).toBeVisible({ timeout: 15000 });
  await expect(tablet.getByText(/Wartet auf PC/)).toHaveCount(0);
  // The offline hotkey reached the PC. The own plugin file needs admin rights (unverified code) – the tablet only has
  // the standard rights, so the PC refuses it and the reason stays visible instead of the change silently vanishing.
  await expect(tablet.getByText("1 Änderungen warten auf den PC")).toBeVisible({ timeout: 15000 });
  await tablet.getByRole("button", { name: "Anzeigen" }).click();
  // A plugin file brings new code/rights: it is not sent by itself after pairing, only after a confirmation.
  await expect(tablet.getByText(/Bringt neue Plugin-Dateien oder Rechte auf den PC – erst nach Bestätigung/)).toBeVisible();
  await tablet.getByRole("button", { name: "Bestätigen" }).click();
  await expect(tablet.getByText(/Diesem Gerät fehlt die Berechtigung „admin“/)).toBeVisible({ timeout: 15000 });
  await tablet.getByRole("button", { name: "Verwerfen" }).click();
  await expect(tablet.getByText("Alles übertragen.")).toBeVisible();
  await tablet.keyboard.press("Escape");
  await tablet.goto(`${HOSTED_SITE}/#/`);
  await expect(tablet.locator(".dash .cw", { hasText: "PC-Leistung" })).toBeVisible(); // placed on the dashboard before pairing
  await pc.goto(`${COMPANION}/#/hotkeys`);
  await expect(pc.getByText("Maus-Seitentaste hinten (4)")).toBeVisible();
  await expect(pc.locator(".list-item", { hasText: "Ctrl + Alt + 7" })).toContainText("Replay speichern");
  await pc.goto(`${COMPANION}/#/overlay`);
  await expect(pc.locator(".gb-panel-title", { hasText: "Laufende Sounds" })).toBeVisible(); // chosen on the tablet
  await expect(pc.locator(".gb-panel", { hasText: "Tablet-Widget" }).locator(".cw", { hasText: "PC-Leistung" })).toBeVisible(); // built on the tablet
  await pc.goto(`${COMPANION}/#/hotkeys`);
  await pc.goto(`${COMPANION}/#/overlay-settings`);
  await expect(pc.getByRole("button", { name: "Xbox Game Bar" })).toHaveAttribute("aria-pressed", "true"); // chosen on the tablet
  await pc.getByRole("button", { name: "OBS Studio" }).click();
  await pc.getByRole("button", { name: "Speichern", exact: true }).first().click();
  await expect(pc.getByRole("switch", { name: /Replay-Puffer automatisch/ })).toBeChecked();
  // The quick action now plays the uploaded sound (its waiting id was replaced by the PC's id).
  await pc.goto(`${COMPANION}/#/quick`);
  await expect(pc.locator(".card, .list-item", { hasText: "Offline-Aktion" }).first()).toContainText("e2e-offline-sound");
  await expect(pc.getByText("(fehlt)")).toHaveCount(0);
  await pc.goto(`${COMPANION}/#/plugins`);
  await expect(pc.locator(".card", { hasText: "CPU & RAM Mini" })).toHaveCount(0);
  // The deck from the tablet is on the PC, with its logo key.
  await pc.goto(`${COMPANION}/#/deck`);
  await pc.getByLabel("Deck wählen").selectOption({ label: "Neues Deck" }); // waits until the PC's decks are loaded (two now)
  await expect(pc.locator(".deck-key", { hasText: "Tablet-Taste" }).locator('svg[aria-label="Discord"]')).toBeVisible();
  // Calendar event and status from the tablet are on the PC.
  await pc.goto(`${COMPANION}/#/calendar`);
  await expect(pc.getByText("Tablet-Raid").first()).toBeVisible();
  await expect.poll(() => { try { return readFileSync(join(state().dataDir, "activity.json"), "utf8"); } catch { return ""; } }).toContain("Tablet-Status");
  await expect.poll(() => { try { return readFileSync(join(state().dataDir, "transfer", "tablet-config.ini"), "utf8"); } catch { return ""; } }, { timeout: 15000 }).toBe("[video]\nfps=240\n");

  // QR path: the link fills in code and PC address automatically.
  const phone2 = await (await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" })).newPage();
  await pc.goto(`${COMPANION}/#/pair`);
  await pc.getByRole("button", { name: "Neuen Code erzeugen" }).click();
  const code2 = (await pc.locator(".code-display").textContent())!.trim();
  await phone2.goto(`${HOSTED_SITE}/#/pair?code=${code2}&pc=${encodeURIComponent(address)}`);
  await expect(phone2.locator("input.code-input")).toHaveValue(code2);
  await expect(phone2.getByLabel("PC-Adresse")).toHaveValue(address);
  await phone2.getByRole("button", { name: "PC verbinden" }).click();
  await expect(pc.getByRole("dialog", { name: "Neue Kopplungsanfrage" })).toBeVisible({ timeout: 15000 });
  await pc.getByRole("button", { name: "Erlauben" }).click();
  await expect(phone2.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
});

test("Sammlungen ohne PC: Journal und Wiki speichern im Browser, gleichen nach dem Koppeln mit dem PC ab", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" });
  const tab = await ctx.newPage();
  await tab.goto(`${COMPANION}/#/journal`);
  await tab.getByRole("button", { name: "Neuer Eintrag" }).first().click();
  const dlg = tab.getByRole("dialog");
  await dlg.getByLabel("Was hast du gemacht?").fill("Netherfestung gefunden");
  await expect(dlg.getByRole("button", { name: "Speichern" })).toBeDisabled(); // a game is required
  await dlg.getByPlaceholder("Name des Spiels").fill("Minecraft");
  await dlg.getByLabel("Was kommt als Nächstes?").fill("Lohen jagen");
  await dlg.getByRole("button", { name: "Speichern" }).click();
  await tab.reload();
  await expect(tab.getByText("Lohen jagen").first()).toBeVisible();
  await expect(tab.getByText("1 Änderung nur hier – geht zum PC, sobald er an ist")).toBeVisible({ timeout: 15000 }); // sync state is read after the reload

  await tab.goto(`${COMPANION}/#/wiki`);
  await tab.getByRole("button", { name: "Neue Seite" }).first().click();
  await tab.getByLabel("Titel").fill("Creeper");
  await tab.getByLabel("Text").fill("Gegen [[Rüstung]] hilft wenig.");
  await expect(tab.locator(".j-save-state")).toHaveText(/^\s*Gespeichert/, { timeout: 5000 });
  await tab.getByRole("button", { name: "Fertig" }).click();
  await tab.getByRole("button", { name: "Rüstung" }).click(); // missing page → created
  await expect(tab.getByLabel("Titel")).toHaveValue("Rüstung");
  await tab.getByRole("button", { name: "Fertig" }).click();
  await expect(tab.locator(".j-link-chip", { hasText: "Creeper" })).toBeVisible(); // backlink

  await pair(tab, COMPANION);
  await tab.goto(`${COMPANION}/#/wiki`);
  await expect(tab.getByText("Mit dem PC abgeglichen")).toBeVisible({ timeout: 15000 });
  await pc.goto(`${COMPANION}/#/wiki`);
  await expect(pc.getByRole("button", { name: /Creeper/ })).toBeVisible({ timeout: 10000 });
  // A change on the PC reaches the device without reloading.
  await pc.goto(`${COMPANION}/#/journal?tab=memory`);
  await pc.getByRole("button", { name: "Verlauf ansehen" }).click();
  await pc.getByRole("button", { name: "Bearbeiten" }).first().click();
  await pc.getByRole("dialog").getByLabel("Was kommt als Nächstes?").fill("Wither besiegen");
  await pc.getByRole("dialog").getByRole("button", { name: "Speichern" }).click();
  await tab.goto(`${COMPANION}/#/journal?tab=memory`);
  await expect(tab.getByText("Wither besiegen").first()).toBeVisible({ timeout: 10000 });
  await ctx.close();
});

test("Was spiele ich?: Ultimate Bingo – Satz verstehen, 3×3/4×4/5×5, Reihe erkennen, sofort neu laden, Link teilen, Chat; Challenges speichern", async ({ browser }) => {
  const ctx = await newCtx(browser, { viewport: { width: 1200, height: 900 }, locale: "de-DE", permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  await page.goto(`${COMPANION}/#/play?tab=bingo&area=make`);
  const make = async (sentence: string) => {
    await page.goto(`${COMPANION}/#/play?tab=bingo&area=make`);
    await page.getByPlaceholder("Erstelle ein 4×4-Bingo für Minecraft auf mittel").fill(sentence);
    await page.getByRole("button", { name: "Übernehmen" }).click();
    await page.getByRole("button", { name: "Bingo erstellen", exact: true }).last().click();
    await expect(page.locator(".bingo-layout")).toBeVisible();
  };
  const cells = page.locator(".bingo-layout .bingo-cell");
  await make("Erstelle ein 4×4-Bingo für Elden Ring auf mittel");
  await expect(cells).toHaveCount(16);
  await make("Erstelle ein 5×5-Bingo für PEAK auf sehr schwer");
  await expect(cells).toHaveCount(25);
  await make("Erstelle ein 3×3-Bingo für Minecraft auf leicht");
  await expect(cells).toHaveCount(9);
  await expect(page.locator(".bingo-layout")).toContainText("Aufgaben: Katalog");
  for (const i of [0, 3, 6]) await cells.nth(i).click();
  await page.locator(".bingo-celebrate").click(); // the animation can be clicked away
  await expect(page.locator(".bingo-progress").first()).toContainText("3 von 9");
  await expect(page.locator(".bingo-layout .bingo-cell.line")).toHaveCount(3);
  await expect(page.locator(".bingo-layout")).toContainText("Spalte 1");
  await cells.nth(8).click();
  await page.reload(); // right away – the tick must not get lost
  await expect(page.locator(".bingo-progress").first()).toContainText("4 von 9");
  await page.getByRole("button", { name: "Link teilen" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("share=");
  const link = await page.evaluate(() => navigator.clipboard.readText());

  const other = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" });
  const friend = await other.newPage();
  await friend.goto(link);
  await expect(friend.getByText("Geteilte Karte")).toBeVisible();
  await expect(friend.locator(".bingo-cell")).toHaveCount(9);
  await friend.getByRole("button", { name: "Als eigene Karte speichern" }).click();
  await expect(friend.locator(".bingo-progress").first()).toContainText("0 von 9"); // ticks are not shared
  await friend.goto(`${COMPANION}/#/play?tab=bingo&share=kaputt`);
  await expect(friend.getByText("Link ist ungültig oder beschädigt")).toBeVisible();

  await page.goto(`${COMPANION}/#/assistant`);
  const box = page.getByRole("textbox").last();
  await box.fill("Erstelle ein 4×4-Bingo für Minecraft auf mittel");
  await box.press("Enter");
  // JARVIS asks first whether it may look on the internet (for every game) – "Nein" keeps the built-in tasks.
  await page.getByRole("button", { name: /^Nein,/ }).last().click();
  await expect(page.locator(".as-bingo .bingo-cell")).toHaveCount(16);
  await page.locator(".as-bingo .bingo-cell").first().click();
  await expect(page.locator(".as-bingo .bingo-progress")).toContainText("1 von 16");
  // The chat builds on itself: a follow-up right after a bingo changes that card – no web lookup, no new question.
  await box.fill("Erstelle ein 4×4-Bingo für Among Us auf leicht");
  await box.press("Enter");
  await page.getByRole("button", { name: /^Nein,/ }).last().click();
  await expect(page.getByText(/Bingo für Among Us \(Leicht/).last()).toBeVisible();
  await box.fill("Das macht teilweise noch kein Sinn es soll Mittel sein und ich bin impostor");
  await box.press("Enter");
  await page.getByRole("button", { name: /^Nein,/ }).last().click();
  await expect(page.getByText(/Bingo für Among Us \(Mittel, als Impostor\)/).last()).toBeVisible();
  await expect(page.getByText("Ohne PC habe ich nur offene Wikis")).toHaveCount(0);
  await expect(page.locator(".as-bingo").last().locator(".bingo-cell")).toHaveCount(16);

  await page.goto(`${COMPANION}/#/play?tab=challenges`);
  await page.getByRole("button", { name: "Vorschläge erzeugen" }).click();
  await expect(page.locator(".j-conflict")).toHaveCount(3);
  await page.locator(".j-conflict").first().getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("1 offen · 0 geschafft")).toBeVisible();
  await page.locator(".card", { hasText: "Meine Challenges" }).locator("input[type=checkbox]").first().click();
  await expect(page.getByText("0 offen · 1 geschafft")).toBeVisible();
  await ctx.close(); await other.close();
});

test("Welten & Bauen: Welt mit Koordinaten prüft Eingaben, rechnet Nether um, Bauprojekt zählt Aufgaben, Löschen entfernt Verknüpfung", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" });
  const p = await ctx.newPage();
  const dlg = () => p.getByRole("dialog").last();
  await p.goto(`${COMPANION}/#/worlds`);
  await p.getByRole("button", { name: "Neu" }).click();
  await dlg().getByLabel("Name der Welt *").fill("E2E-Welt");
  await dlg().getByRole("button", { name: "Zeile hinzufügen" }).click();
  const row = dlg().locator(".rows-edit").first();
  await row.getByLabel("Name", { exact: true }).fill("Basis");
  await row.getByLabel("X", { exact: true }).fill("803");
  await row.getByLabel("Z", { exact: true }).fill("1.5");
  await dlg().getByRole("button", { name: "Speichern" }).click();
  await expect(row).toContainText("„Z“ muss eine ganze Zahl sein.");
  await row.getByLabel("Z", { exact: true }).fill("-1601");
  await dlg().getByRole("button", { name: "Speichern" }).click();
  await dlg().getByLabel("X", { exact: true }).fill("803");
  await dlg().getByLabel("Z", { exact: true }).fill("-1601");
  await expect(dlg().getByText("X 100 · Y 64 · Z -201")).toBeVisible();
  await dlg().getByRole("button", { name: "Schließen" }).click();

  await p.getByRole("tab", { name: "Bauprojekte" }).click();
  await p.getByRole("button", { name: "Neu" }).click();
  await dlg().getByRole("button", { name: "Haus" }).click();
  await dlg().getByLabel("Projekt *").fill("E2E-Haus");
  await dlg().getByLabel("Welt").selectOption({ label: "E2E-Welt" });
  await dlg().getByRole("button", { name: "Speichern" }).click();
  await dlg().locator("label.checkbox", { hasText: "Fundament" }).locator("input").click();
  await expect(dlg().getByText("1 von 5 Aufgaben")).toBeVisible();
  await dlg().getByRole("button", { name: "Schließen" }).click();

  await p.getByRole("tab", { name: "Minecraft-Welten" }).click();
  await p.locator(".j-page-card", { hasText: "E2E-Welt" }).click();
  await dlg().getByRole("button", { name: "Löschen" }).click();
  await p.getByRole("dialog").last().getByRole("button", { name: "Löschen" }).last().click();
  await p.getByRole("tab", { name: "Bauprojekte" }).click();
  await expect(p.locator(".j-page-card", { hasText: "E2E-Haus" })).not.toContainText("E2E-Welt");
  await p.reload();
  await expect(p.locator(".j-page-card", { hasText: "E2E-Haus" })).toContainText("1 von 5 Aufgaben");
  await ctx.close();
});

test("Freunde: Abstimmung per Link (Antwort zählt, zurückgezogener Link nicht), Turnier mit Freilosen, Gruppen-Finder ohne erfundenes Crossplay", async ({ browser }) => {
  const host = await newCtx(browser, { viewport: { width: 1200, height: 900 }, locale: "de-DE", permissions: ["clipboard-read", "clipboard-write"] });
  const friendCtx = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE", timezoneId: "America/New_York", permissions: ["clipboard-read", "clipboard-write"] });
  for (const c of [host, friendCtx]) await c.addInitScript(() => { Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); });
  const p = await host.newPage(), f = await friendCtx.newPage();
  const dlg = () => p.getByRole("dialog").last();
  const clip = (pg: Page) => pg.evaluate(() => navigator.clipboard.readText());
  await p.goto(`${COMPANION}/#/friends`);
  for (const [name, games] of [["Ich", [["Minecraft", "PC"], ["Fortnite", "PC"]]], ["Mia", [["Minecraft", "PC"], ["Fortnite", "PlayStation"]]]] as const) {
    await p.getByRole("button", { name: "Neu" }).click();
    await dlg().getByLabel("Spielername *").fill(name);
    for (const [g, pl] of games) { await dlg().getByRole("button", { name: "Zeile hinzufügen" }).click(); const r = dlg().locator(".rows-edit").last(); await r.getByLabel("Spiel", { exact: true }).fill(g); await r.getByLabel("Plattform", { exact: true }).fill(pl); }
    await dlg().getByRole("button", { name: "Speichern" }).click();
    await dlg().getByRole("button", { name: "Schließen" }).click();
  }
  await p.getByRole("tab", { name: "Was spielen wir?" }).click();
  await p.getByRole("button", { name: "Ich", exact: true }).click();
  await p.getByRole("button", { name: "Mia", exact: true }).click();
  await expect(p.locator(".j-conflict", { hasText: "Minecraft" })).toContainText("Alle auf PC");
  await expect(p.locator(".j-conflict", { hasText: "Fortnite" })).toContainText("Crossplay unbekannt");

  await p.getByRole("tab", { name: "Abstimmungen" }).click();
  await p.getByRole("button", { name: "Neue Abstimmung" }).click();
  await dlg().getByLabel("Option 1").fill("Minecraft");
  await dlg().getByLabel("Option 2").fill("Fortnite");
  await dlg().getByRole("button", { name: "Speichern" }).click();
  await dlg().getByRole("button", { name: "Einladungs-Link" }).click();
  await expect.poll(() => clip(p)).toContain("&l=");
  await f.goto(await clip(p));
  await f.getByLabel("Dein Name").fill("Mia");
  await f.getByLabel("Fortnite").check();
  await f.getByRole("button", { name: "Antwort-Link senden" }).click();
  await expect.poll(() => clip(f)).toContain("&l=");
  const reply = await clip(f);
  await p.keyboard.press("Escape");
  await p.goto(reply);
  await expect(p.getByText("Stimme von Mia gezählt")).toBeVisible();
  await p.getByRole("button", { name: "OK", exact: true }).click();
  await p.locator(".j-hit", { hasText: "Was spielen wir?" }).click();
  await dlg().getByRole("button", { name: "Link zurückziehen" }).click();
  await p.getByRole("dialog").last().getByRole("button", { name: "Zurückziehen" }).click();
  await p.keyboard.press("Escape");
  await p.goto(reply);
  await expect(p.getByText("Der Link gehört zu einer zurückgezogenen oder fremden Einladung.")).toBeVisible();
  await p.getByRole("button", { name: "OK", exact: true }).click();

  await p.getByRole("tab", { name: "Turniere" }).click();
  await p.getByRole("button", { name: "Neues Turnier" }).click();
  await dlg().getByLabel("Teilnehmer (einer pro Zeile)").fill("A\nB\nA");
  await expect(dlg().getByText("Jeder Name darf nur einmal vorkommen.")).toBeVisible();
  await dlg().getByLabel("Teilnehmer (einer pro Zeile)").fill("A\nB\nC\nD\nE");
  await dlg().getByRole("button", { name: "Anlegen" }).click();
  await expect(p.locator(".bracket-match.bye")).toHaveCount(3);
  for (let i = 0; i < 4; i++) {
    await p.locator(".bracket-match.ready").first().click();
    await dlg().locator("input").nth(0).fill("1");
    await dlg().locator("input").nth(1).fill("1");
    await expect(dlg().getByRole("button", { name: "Speichern" })).toBeDisabled(); // no draw in knockout
    await dlg().locator("input").nth(0).fill("2");
    await dlg().getByRole("button", { name: "Speichern" }).click();
  }
  await expect(p.locator(".banner", { hasText: "Sieger" })).toBeVisible();
  await host.close(); await friendCtx.close();
});

test("Medien: Fotomuseum erkennt dasselbe Bild, Foto ins Erinnerungsbuch, Clip-Moment springt bei YouTube an die Stelle", async ({ browser }) => {
  const ctx = await newCtx(browser, { viewport: { width: 1200, height: 900 }, locale: "de-DE" });
  const p = await ctx.newPage();
  const dlg = () => p.getByRole("dialog").last();
  // 1×1 PNG
  const png = { name: "boss.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") };
  await p.goto(`${COMPANION}/#/media?tab=museum`);
  await p.locator("[data-testid=museum-input]").setInputFiles(png);
  await expect(p.locator(".m-tile")).toHaveCount(1);
  await p.locator("[data-testid=museum-input]").setInputFiles(png);
  await expect(dlg()).toContainText("schon im Fotomuseum");
  await dlg().getByRole("button", { name: "Abbrechen" }).click();
  await expect(p.locator(".m-tile")).toHaveCount(1);
  await p.getByRole("button", { name: /^boss/ }).click();
  await expect(dlg()).toContainText("1 × 1");
  await dlg().getByRole("button", { name: "Ins Erinnerungsbuch" }).click();
  await expect(dlg()).toContainText("Aus dem Fotomuseum");
  await p.keyboard.press("Escape");
  await expect(p.locator(".m-timeline")).toContainText("boss");

  await p.goto(`${COMPANION}/#/media?tab=clips`);
  await p.getByRole("button", { name: "Neu" }).click();
  await dlg().locator("input").first().fill("Raid");
  await dlg().getByPlaceholder("https://").first().fill("https://www.youtube.com/watch?v=abc");
  await dlg().getByRole("button", { name: "Zeile hinzufügen" }).click();
  await dlg().getByLabel("Zeit").fill("1:75");
  await dlg().getByLabel("Was passiert").fill("Boss liegt");
  await dlg().getByRole("button", { name: "Speichern" }).click();
  await expect(dlg()).toContainText("Zeile 1: Zeit wie 1:23");
  await dlg().getByLabel("Zeit").fill("1:02");
  await dlg().getByRole("button", { name: "Speichern" }).click();
  await expect(dlg().getByRole("link", { name: "Bei 1:02 öffnen" })).toHaveAttribute("href", "https://www.youtube.com/watch?v=abc&t=62s");
  await ctx.close();
});

test("JARVIS Spielzeitanalyse: nichts erfunden, eigene Angaben mit Quelle, Spanne statt Zahl, Frist, sichtbar und löschbar", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  const last = () => p.locator(".as-turn.bot").last();
  // Unknown play time and no IGDB access: no number, and it says what is missing and where to add it.
  await say.fill("Wie lange brauche ich noch für E2E Langspiel?");
  await say.press("Enter");
  await expect(last()).toContainText("JARVIS – Spielzeitanalyse: E2E Langspiel");
  await expect(last()).toContainText("Durchschnittsdauer: nicht bekannt");
  await expect(last()).toContainText("lässt sich nicht seriös sagen");
  await expect(last()).toContainText("IGDB-Zugang");
  await expect(last()).not.toContainText(/\d+ – \d+ Tage/);
  // A progress statement is remembered with date.
  await say.fill("Ich bin bei 25 % in E2E Langspiel");
  await say.press("Enter");
  await expect(last()).toContainText("Gemerkt: E2E Langspiel – 25 %");
  // Own figures on the Spielzeit page, marked as such.
  await last().getByRole("link", { name: "Spielzeit ansehen und ändern" }).or(last().getByRole("button", { name: "Spielzeit ansehen und ändern" })).click();
  const card = p.locator(".card", { hasText: "E2E Langspiel" }).first();
  await card.getByLabel("Eigene Spielzeit in Std. (z. B. Konsole)").fill("5");
  await card.getByLabel("Eigene Dauer Hauptstory in Std.").fill("20");
  await card.getByLabel("Fortschritt in % (deine Angabe)").click();
  await expect(card).toContainText("Bisher gespielt: 5 Std. · deine Angabe");
  await expect(card).toContainText("Geschätzt noch (Hauptstory): 12,8 Std. – 17,3 Std.");
  // Days at a daily budget and a deadline, as a range.
  await p.goto(`${COMPANION}/#/assistant`);
  await say.fill("Schaffe ich E2E Langspiel bis morgen bei 1 Stunde pro Tag?");
  await say.press("Enter");
  await expect(last()).toContainText("[deine Angabe]");
  await expect(last()).toContainText("bei 1 Std. pro Tag: 13 – 18 Tage");
  await expect(last()).toContainText("eher nicht");
  // Deletable.
  await p.goto(`${COMPANION}/#/journal?tab=playtime`);
  await p.getByRole("button", { name: "„E2E Langspiel“ löschen" }).click();
  await p.getByRole("dialog").getByRole("button", { name: "Löschen" }).click();
  await expect(p.locator(".card", { hasText: "E2E Langspiel" })).toHaveCount(0);
});

test("JARVIS Gaming-Wissen: Sensitivität rechnen, Ratgeber mit Quelle, Ausgaben notieren und löschen", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  const last = () => p.locator(".as-turn.bot").last();
  await say.fill("Rechne meine CS2-Sensitivität 1,2 bei 800 DPI in Valorant um");
  await say.press("Enter");
  await expect(last()).toContainText("Counter-Strike 2 1,2 → Valorant 0,377");
  await expect(last()).toContainText("43,3 cm");
  // Tone "locker": a one-liner after the answer, facts unchanged; "sachlich" again removes it.
  await say.fill("Sei lockerer");
  await say.press("Enter");
  await expect(last()).toContainText("Ab jetzt locker");
  await p.getByRole("tab", { name: "KI & Einstellungen" }).click();
  await p.locator("summary", { hasText: "Stimme & Ton" }).click();
  await expect(p.getByRole("button", { name: "Locker (mit Sprüchen)" })).toHaveAttribute("aria-pressed", "true");
  await p.getByRole("tab", { name: "Gespräch" }).click();
  await say.fill("Rechne meine CS2-Sensitivität 1,2 bei 800 DPI in Valorant um");
  await say.press("Enter");
  await expect(last()).toContainText("Valorant 0,377");
  await expect(last()).toContainText("😏");
  await say.fill("Sprich wieder sachlich");
  await say.press("Enter");
  await expect(last()).toContainText("wieder sachlich");
  await say.fill("Meine Augen brennen nach dem Zocken");
  await say.press("Enter");
  await expect(last()).toContainText("20-20-20");
  await expect(last().getByRole("button", { name: "AAO: Bildschirm & Augen" })).toBeVisible();
  await say.fill("Ich habe 12,50 € für E2E Kaufspiel ausgegeben");
  await say.press("Enter");
  await expect(last()).toContainText("Notiert: 12,50 € für E2E Kaufspiel");
  await last().getByRole("button", { name: "Ausgaben ansehen" }).click();
  await expect(p.getByText("12,50 € · E2E Kaufspiel")).toBeVisible();
  await p.getByRole("button", { name: /^Ausgabe vom .* löschen$/ }).first().click();
  await p.getByRole("dialog").getByRole("button", { name: "Löschen" }).click();
  await expect(p.getByText("12,50 € · E2E Kaufspiel")).toHaveCount(0);
});

test("JARVIS Quest-Coach: Stand merken, offene Nebenquest, Spoiler-Stufe, „Wo war ich?“ und „Was als Nächstes?“ aus dem Journal", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  const last = () => p.locator(".as-turn.bot").last();
  const ask = async (q: string) => { await say.fill(q); await say.press("Enter"); };
  await ask("Wo war ich in E2E Questspiel stehen geblieben?");
  await expect(last()).toContainText("rate nicht");
  await ask("Ich bin in E2E Questspiel gerade bei der Quest Der Kartenraum");
  await expect(last()).toContainText("Gemerkt: E2E Questspiel");
  await ask("Erinnere mich daran, dass ich in E2E Questspiel noch die Nebenquest Der verlorene Kessel machen will");
  await expect(last()).toContainText("„Nebenquest Der verlorene Kessel“");
  await ask("Speichere diesen Hinweis für E2E Questspiel: Kessel liegt hinter dem Wasserfall");
  await expect(last()).toContainText("Hinweis für E2E Questspiel gespeichert");
  await ask("Wo war ich in E2E Questspiel?");
  await expect(last()).toContainText("Stelle: der Quest Der Kartenraum");
  await expect(last()).toContainText("Offen: Nebenquest Der verlorene Kessel");
  await ask("Was sollte ich in E2E Questspiel als Nächstes machen?");
  await expect(last()).toContainText("Noch offen: Nebenquest Der verlorene Kessel");
  await expect(last()).toContainText("keine Story-Spoiler");
  // The example from the brief: one sentence, both answers.
  await ask("JARVIS, ich möchte E2E Questspiel abschließen. Wie lange brauche ich noch, und was sollte ich als Nächstes machen?");
  await expect(last()).toContainText("Spielzeitanalyse: E2E Questspiel");
  await expect(last()).toContainText("lässt sich nicht seriös sagen");
  await expect(last()).toContainText("Noch offen: Nebenquest Der verlorene Kessel");
  await ask("Ausführliche Lösung für E2E Questspiel");
  await expect(last()).toContainText("Spoiler-Stufe für E2E Questspiel: ausführliche Lösung");
  // Everything is visible, changeable and deletable in the journal.
  await p.goto(`${COMPANION}/#/journal?tab=finds`);
  await expect(p.getByText("Nebenquest Der verlorene Kessel").first()).toBeVisible();
  await p.goto(`${COMPANION}/#/journal?tab=playtime`);
  await expect(p.locator(".card", { hasText: "E2E Questspiel" }).getByLabel("Spoiler-Stufe für JARVIS")).toHaveValue("solution");
});

test("Programme: installierte Apps automatisch anzeigen – Schalter, Prüfen, ehrlicher Hinweis ohne Windows", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/programs`);
  const sw = p.getByRole("switch", { name: /Installierte Apps automatisch anzeigen/ });
  await expect(sw).toBeChecked();
  await p.getByRole("button", { name: "Jetzt prüfen" }).click();
  await expect(p.getByText("Das geht nur mit dem Begleiter auf einem Windows-PC.").first()).toBeVisible();
  await sw.click();
  await expect(sw).not.toBeChecked();
  await expect(p.getByRole("button", { name: "Jetzt prüfen" })).toHaveCount(0);
  await sw.click();
  await expect(sw).toBeChecked();
  await p.context().close();
});

test("Automatisierungen: Vorlage „andere Spiele schließen“, Uhrzeit mit Wochentagen, Bedingungen und Quick Action als Schritt", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/automations`);
  await p.getByRole("button", { name: "Vorlagen" }).click();
  await p.getByRole("button", { name: "Spiel startet → alle anderen Spiele schließen" }).click();
  const dlg = p.getByRole("dialog");
  await expect(dlg.getByRole("textbox", { name: "Name" })).toHaveValue("Nur ein Spiel gleichzeitig");
  await dlg.getByRole("button", { name: "Speichern" }).click();
  const card = p.locator(".card", { hasText: "Nur ein Spiel gleichzeitig" });
  await expect(card).toContainText("Wenn ein Spiel startet");
  await expect(card).toContainText("Alle anderen Spiele schließen");

  await p.getByRole("button", { name: "Neue Regel" }).click();
  await dlg.getByRole("textbox", { name: "Name" }).fill("E2E Wochenende abends");
  await dlg.getByRole("combobox", { name: "Auslöser" }).selectOption("schedule");
  await dlg.locator('input[type="time"]').first().fill("21:30");
  for (const d of ["Mo", "Di", "Mi", "Do", "Fr"]) await dlg.getByRole("button", { name: d, exact: true }).click();
  const actionSel = dlg.getByRole("combobox", { name: "Aktion" }).first();
  await actionSel.selectOption("ifNoGameRunning");
  await dlg.getByRole("button", { name: "Schritt hinzufügen" }).click();
  await dlg.getByRole("combobox", { name: "Aktion" }).nth(1).selectOption("notify");
  await dlg.getByPlaceholder("Text des Hinweises").fill("Zeit zum Zocken");
  await dlg.getByRole("button", { name: "Speichern" }).click();
  const c2 = p.locator(".card", { hasText: "E2E Wochenende abends" });
  await expect(c2).toContainText("Zu einer Uhrzeit: 21:30 Wochenende");
  await expect(c2).toContainText("Nur weiter, wenn kein Spiel läuft → Hinweis anzeigen: Zeit zum Zocken");
  await p.context().close();
});

test("JARVIS: Gaming-Gedächtnis (Plan, heute, offene Projekte) und Challenge-Generator (Anzahl, schwieriger, geschafft)", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  const last = () => p.locator(".as-turn.bot").last();
  const ask = async (q: string) => { await say.fill(q); await say.press("Enter"); };
  await ask("Merke dir, dass ich als Nächstes mein Minecraft-Haus fertigbauen möchte.");
  await expect(last()).toContainText("Für Minecraft gemerkt");
  await ask("Was sollte ich heute in Minecraft machen?");
  await expect(last()).toContainText("Mein Minecraft-Haus fertigbauen");
  await ask("Erstelle drei leichte Minecraft-Challenges");
  await expect(last()).toContainText("3 Challenges für Minecraft · Leicht");
  await expect(last()).toContainText("geprüfter Aufgaben-Katalog für Minecraft");
  await ask("Zeig mir alle offenen Projekte in meinen Spielen.");
  await expect(last()).toContainText("▸ Minecraft");
  await expect(last()).toContainText("Plan: Mein Minecraft-Haus fertigbauen");
  await ask("Erstelle eine sehr schwere Elden-Ring-Challenge ohne Story-Spoiler.");
  await expect(last()).toContainText("Challenge für Elden Ring · Sehr schwer");
  await ask("Mach die aktuelle Challenge leichter.");
  await expect(last()).toContainText("jetzt Schwer");
  await ask("Challenge geschafft");
  await expect(last()).toContainText("Geschafft: Elden Ring:");
  await expect(last()).toContainText("Im Gedächtnis von Elden Ring");
  await p.goto(`${COMPANION}/#/play?tab=challenges`);
  await expect(p.getByText("JARVIS · geprüfter Katalog").first()).toBeVisible();
  await p.context().close();
});

test("KI-Design-Editor: Vorschau, Verwerfen, Übernehmen (bleibt nach Neuladen), Rückgängig, ursprüngliches Design", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  const last = () => p.locator(".as-turn.bot").last();
  const ask = async (q: string) => { await say.fill(q); await say.press("Enter"); };
  const primary = () => p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim());
  const before = await primary();
  await ask("Verwende ein dunkles Design mit lila Neon-Akzenten.");
  await expect(last()).toContainText("Design-Vorschau");
  const bar = p.getByRole("region", { name: "Design-Vorschau" });
  await expect(bar).toBeVisible();
  expect(await primary()).toBe("#c084fc");
  await bar.getByRole("button", { name: "Verwerfen" }).click();
  await expect(bar).toHaveCount(0);
  expect(await primary()).toBe(before);
  // Preview, then "Übernehmen" in the chat: saved and still there after reloading.
  await ask("Mach die Schaltflächen größer, damit ich sie auf meinem iPad besser bedienen kann, und Controller-Design");
  await expect(bar).toBeVisible();
  expect(await p.evaluate(() => document.documentElement.dataset.touch)).toBe("1");
  await ask("Übernehmen");
  await expect(last()).toContainText("Design übernommen");
  await p.reload();
  await expect(p.getByRole("textbox", { name: "Nachricht an den Assistenten" })).toBeVisible({ timeout: 15000 });
  expect(await p.evaluate(() => document.documentElement.dataset.touch)).toBe("1");
  expect(await primary()).toBe("#9a8cff");
  await ask("Letzte Designänderung rückgängig");
  await expect(last()).toContainText("rückgängig gemacht");
  expect(await primary()).toBe(before);
  expect(await p.evaluate(() => document.documentElement.dataset.touch)).toBe("0");
  await p.context().close();
});

test("PC-Steuerung und Leistungsanalyse: echte Werte vom Begleiter, Messung auf Anfrage, JARVIS trennt Messung und Vermutung", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/control`);
  await expect(p.getByRole("heading", { name: "PC-Steuerung" })).toBeVisible();
  await expect(p.getByText("Verbunden", { exact: true })).toBeVisible();
  await expect(p.getByText(/^CPU:/).first()).toBeVisible({ timeout: 10000 });
  await p.getByRole("button", { name: "Jetzt messen" }).click();
  await expect(p.getByText("Arbeitsspeicher", { exact: true })).toBeVisible({ timeout: 10000 });
  await p.goto(`${COMPANION}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  const last = () => p.locator(".as-turn.bot").last();
  await say.fill("Welche Programme verbrauchen am meisten RAM?"); await say.press("Enter");
  await expect(last()).toContainText("📊 Gemessen (vom PC, jetzt)", { timeout: 15000 });
  await expect(last()).toContainText("Meister RAM:");
  // 3.59: a performance problem becomes a diagnosis of the control centre – measured values with their source, FPS honestly
  // "not measured", and nothing runs before the person confirms.
  await say.fill("Warum läuft mein Spiel langsam?"); await say.press("Enter");
  const plan = last().getByLabel("JARVIS-Auftrag");
  await expect(plan).toBeVisible({ timeout: 15000 });
  await expect(plan.getByText("Gemessene Werte")).toBeVisible();
  await expect(plan).toContainText("FPS misst der PC nicht");
  await expect(plan).toContainText("Quelle: PC-Messung (jetzt)");
  await p.context().close();
});

test("JARVIS schlägt Unbekanntes nach: fragt vorher, Spiel-Wiki mit Quelle, merkt es sich, nichts erfunden", async ({ browser }) => {
  const p = await adminPage(browser);
  await p.evaluate(() => localStorage.setItem("pgl.jarvis.web", JSON.stringify("ask")));   // "Vorher fragen" (it looks by itself otherwise)
  // The test machine has no free internet: the wiki answers like the real MediaWiki API.
  await p.route("https://de.minecraft.wiki/api.php**", (route) => {
    const u = new URL(route.request().url());
    const body = u.searchParams.get("list") === "search"
      ? { query: { search: [{ title: "Creeper", snippet: "Creeper" }] } }
      : { query: { pages: { 1: { title: "Creeper", extract: "Creeper sind aggressive Monster, die nur in der Oberwelt spawnen. Beim Angriff explodieren sie." } } } };
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(body) });
  });
  await p.route(/llm7\.io|pollinations\.ai|\/api\/ai\//, (route) => route.fulfill({ status: 429, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: "{}" }));   // no free AI at hand: the passage itself is shown
  await p.route("https://*.wikipedia.org/**", (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ query: { search: [] } }) }));
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  const last = () => p.locator(".as-turn.bot").last();
  await say.fill("Was ist ein Creeper in Minecraft?"); await say.press("Enter");
  await expect(last()).toContainText("Darf ich im Internet nachsehen?", { timeout: 15000 });
  await last().getByRole("button", { name: "Ja, nachsehen" }).click();
  await expect(last()).toContainText("Creeper sind aggressive Monster");
  await expect(last()).toContainText("Quelle: Minecraft Wiki");
  await say.fill("Was ist ein Creeper in Minecraft?"); await say.press("Enter");
  await expect(last()).toContainText("von mir nachgeschlagen am");
  await say.fill("Was ist ein Blorbfisch?"); await say.press("Enter");
  await expect(last()).toContainText("Darf ich im Internet nachsehen?");
  await last().getByRole("button", { name: "Ja, nachsehen" }).click();
  await expect(last()).toContainText(/nichts (?:Verlässliches|Belastbares|Passendes)|raten will ich nicht|steht in meinen Quellen nichts|erfinde keine/);
  // With the PC: the free AI may answer without a source – only on a tap. This test PC has no AI set up: said honestly.
  await last().getByRole("button", { name: "KI fragen (ohne Quelle)" }).click();
  await expect(last()).toContainText("Am PC ist noch keine KI eingerichtet");
  // Not a question, just a name the app does not know: JARVIS still finds out instead of "weiß ich nicht".
  await say.fill("Blorbfisch Deluxe"); await say.press("Enter");
  await expect(last()).toContainText("Darf ich im Internet nachsehen?");
  // "Direkt von der KI": asks the AI at the PC first; none set up here → honest, then the sources.
  await p.evaluate(() => localStorage.setItem("pgl.jarvis.answerFrom", JSON.stringify("ai")));
  await say.fill("Was ist ein Glorbtier?"); await say.press("Enter");
  await expect(last()).toContainText("Darf ich die KI an deinem PC fragen");
  await last().getByRole("button", { name: "Ja, KI fragen" }).click();
  await expect(last()).toContainText("Am PC ist noch keine KI eingerichtet");
  await expect(last()).toContainText("Deshalb habe ich in den Quellen nachgesehen");
  // "Quellen, sonst KI": nothing found → the AI is asked right away, without an extra tap.
  await p.evaluate(() => localStorage.setItem("pgl.jarvis.answerFrom", JSON.stringify("auto")));
  await say.fill("Was ist ein Wumpelkraut?"); await say.press("Enter");
  await last().getByRole("button", { name: "Ja, nachsehen" }).click();
  await expect(last()).toContainText(/nichts (?:Verlässliches|Belastbares|Passendes)|raten will ich nicht|steht in meinen Quellen nichts|erfinde keine/);
  await expect(last()).toContainText("Am PC ist noch keine KI eingerichtet");
  await p.evaluate(() => localStorage.removeItem("pgl.jarvis.answerFrom"));
  await say.fill("Welche Fragen konntest du nicht beantworten?"); await say.press("Enter");
  await expect(last()).toContainText("Was ist ein Blorbfisch?");
  // Several sources at once, the best wins: Skyrim (not in the catalog) → UESP, Fandom, Arqade, Wikipedia.
  const json = (body: unknown) => ({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(body) });
  await p.route("https://en.uesp.net/**", (route) => route.fulfill(json({ query: { search: [] } })));
  await p.route("https://elderscrolls.fandom.com/**", (route) => route.fulfill(json(new URL(route.request().url()).searchParams.get("list") === "search"
    ? { query: { search: [{ title: "Weapons (Skyrim)", snippet: "" }] } }
    : { parse: { text: { "*": "<aside>Infobox</aside><p>Weapons in The Elder Scrolls V: Skyrim offer a similar level of diversity as previous titles.</p>" } } })));
  await p.route("https://api.stackexchange.com/**", (route) => route.fulfill(json(route.request().url().includes("/answers")
    ? { items: [{ answer_id: 257238, score: 4, is_accepted: false, body: "<p>A Daedric or Dragonbone weapon smithed to Legendary is the strongest without enchantments.</p>", owner: { display_name: "Comic Sans Seraphim" } }] }
    : { items: [{ question_id: 257237, title: "What is the strongest weapon in Skyrim without enchantments or DLC?", score: 4, is_answered: true }] })));
  await say.fill("Was ist die stärkste Waffe in Skyrim?"); await say.press("Enter");
  await expect(last()).toContainText("Darf ich im Internet nachsehen?");
  await expect(last()).toContainText("UESP (Elder Scrolls Wiki), Elder Scrolls Wiki (Fandom), Arqade (Stack Exchange)");
  await last().getByRole("button", { name: "Ja, nachsehen" }).click();
  await expect(last()).toContainText("Daedric or Dragonbone");
  await expect(last()).toContainText("Beste Quelle: Arqade (Stack Exchange) – Antwort von Comic Sans Seraphim");
  await expect(last().getByRole("button", { name: /Elder Scrolls Wiki \(Fandom\)/ })).toBeVisible();
  await expect(last().getByRole("button", { name: "TikTok-Suche" })).toBeVisible();
  await p.context().close();
});

test("KI-Chat: Weiche vor jeder Antwort, Recherche mit Quellen und Datum, Abbrechen, Modellwahl, Rückfrage beim Spiel", async ({ browser }) => {
  const p = await adminPage(browser);
  await p.evaluate(() => localStorage.setItem("pgl.jarvis.web", JSON.stringify("ask")));   // "Vorher fragen" (it looks by itself otherwise)
  // No free internet on the test machine: the open wikis answer "nothing found"; Mojang's feed is a local stand-in.
  const empty = (route: import("@playwright/test").Route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ query: { search: [] }, items: [] }) });
  await p.route(/api\.php|wikipedia\.org|api\.stackexchange\.com/, empty);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  const last = () => p.locator(".as-turn.bot").last();
  // Model choice: only what is set up at this PC (no Claude key here → no Claude in the list).
  const engines = p.getByRole("combobox", { name: "KI-Modell für diesen Chat" });
  await expect(engines).toBeVisible();
  await expect(engines.locator("option")).toHaveText(["Standard des PCs (eingebaut)", "Eingebaut (ohne KI, 0 €)"]); // no free AI here → no "Automatisch" yet

  // B: current question → asks first, then a real search (Mojang patch notes); no AI at this PC → the passages themselves.
  await say.fill("Was gibt es Neues bei Minecraft?"); await say.press("Enter");
  await expect(last()).toContainText("Darf ich im Internet nachsehen?");
  await last().getByRole("button", { name: "Ja, nachsehen" }).click();
  await expect(p.locator(".as-progress")).toBeVisible(); // phase line with "Abbrechen" while it runs
  await expect(last()).toContainText("Keine KI am PC eingerichtet – ich zeige die Fundstellen wörtlich", { timeout: 20000 });
  await expect(last()).toContainText("Minecraft 26.4 Snapshot 6 (Vorabversion) (27.10.2026)");
  const sources = last().locator(".as-sources");
  await expect(sources).toContainText("Quellen (2)");
  await expect(sources).toContainText("Mojang-Patchnotes");
  // The stand-in runs on http – only https links become clickable (the real feed is https).
  await expect(sources).toContainText("Minecraft Java Edition 26.3 (Vollversion)");
  await expect(sources.getByRole("link")).toHaveCount(0);
  await expect(last().getByRole("button", { name: "Antwort kopieren" })).toBeVisible();
  await expect(last().getByRole("button", { name: "Neu erzeugen" })).toBeVisible();

  // clarify: no game named → JARVIS asks instead of guessing.
  await say.fill("Erkläre mir eine Quest spoilerfrei."); await say.press("Enter");
  await expect(last()).toContainText("Zu welchem Spiel ist die Quest?");

  // A: stable knowledge goes straight to the chosen model (here the built-in one) – no search, no sources panel.
  await say.fill("Was ist der Unterschied zwischen RAM und VRAM?"); await say.press("Enter");
  await expect(last().locator(".as-meta")).toBeVisible();
  await expect(last().locator(".as-sources")).toHaveCount(0);

  // There is no switch for the internet any more (it is always searched). Cancel: the request stops, a late answer is dropped.
  const slow = async (route: import("@playwright/test").Route) => { await new Promise((r) => setTimeout(r, 2500)); await empty(route).catch(() => undefined); };
  await p.route(/api\.php|wikipedia\.org|api\.stackexchange\.com/, slow);   // slow enough to be cancelled
  await expect(p.getByRole("button", { name: "Im Internet suchen" })).toHaveCount(0);
  await say.fill("Suche die neuesten offiziellen Patchnotes für Minecraft."); await say.press("Enter");
  await p.locator(".as-progress").getByRole("button", { name: "Abbrechen" }).click();
  await expect(last()).toContainText("Abgebrochen – die Anfrage wurde gestoppt.");
  await p.waitForTimeout(3500);
  await expect(last()).toContainText("Abgebrochen"); // nothing arrived afterwards
  await p.unroute(/api\.php|wikipedia\.org|api\.stackexchange\.com/, slow);

  // Phone, tablet and PC: the chat fits without sideways scrolling.
  for (const size of [{ width: 390, height: 844 }, { width: 820, height: 1180 }, { width: 1440, height: 900 }]) {
    await p.setViewportSize(size);
    await expect(say).toBeVisible();
    expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  }
  await p.context().close();
});

test("KI-Chat ohne PC: nur offene Wikis, offen gesagt – keine vorgetäuschte Websuche", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" });
  const p = await ctx.newPage();
  await p.route(/api\.php|wikipedia\.org|api\.stackexchange\.com/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ query: { search: [] } }) }));
  await ctx.addInitScript(() => localStorage.setItem("pgl.freeai", JSON.stringify("no")));   // the free AI would answer otherwise
  await p.goto(`${HOSTED_SITE}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  await say.fill("Was gibt es Neues zu Hollow Knight?"); await say.press("Enter");
  const last = p.locator(".as-turn.bot").last();
  await expect(last).toContainText("raten will ich nicht", { timeout: 20000 });
  await expect(last).toContainText("offene Wikis (im Browser)");
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await ctx.close();
});


test("JARVIS-Stimme (ElevenLabs): Schlüssel am PC, nur Standardstimmen, einschalten, Probe zählt Zeichen, Schlüssel entfernen", async () => {
  await adminRpc("voice.configure", { key: "" });
  await pc.goto(`${COMPANION}/#/assistant`);
  await pc.getByRole("tab", { name: "KI & Einstellungen" }).click();
  await pc.locator("summary", { hasText: "Stimme & Ton" }).click();
  const card = pc.getByRole("region", { name: "ElevenLabs-Stimme" });
  await expect(card).toContainText("Noch kein Schlüssel");
  // A wrong key is refused by the service, nothing is saved as working.
  await card.getByLabel("ElevenLabs-Schlüssel").fill("falscher-schluessel-0123456789");
  await card.getByRole("button", { name: "Schlüssel speichern" }).click();
  await expect(card).toContainText("Schlüssel gespeichert, Stimme aus");
  await card.getByRole("button", { name: "Standardstimmen laden" }).click();
  await expect(pc.getByText("ElevenLabs lehnt den Schlüssel ab")).toBeVisible();
  await card.getByRole("button", { name: "Schlüssel entfernen" }).click();
  await expect(card).toContainText("Noch kein Schlüssel");
  // The right key: only the stock voice is offered (not the cloned or community ones).
  await card.getByLabel("ElevenLabs-Schlüssel").fill("e2e-eleven-key-0123456789");
  await card.getByRole("button", { name: "Schlüssel speichern" }).click();
  await card.getByRole("button", { name: "Standardstimmen laden" }).click();
  const pick = card.getByLabel("Stimme von ElevenLabs");
  await expect(pick.locator("option")).toHaveCount(2); // placeholder + Rachel
  await expect(pick).not.toContainText("Mein Klon");
  await pick.selectOption({ label: "Rachel · female · american" });
  await expect(card.getByRole("switch", { name: /ElevenLabs-Stimme benutzen/ })).toBeEnabled();
  await card.getByRole("switch", { name: /ElevenLabs-Stimme benutzen/ }).click();
  await expect(card).toContainText("An – Stimme: Rachel");
  expect((await adminRpc<{ used: number }>("voice.status")).used).toBe(0);
  // "Probe hören" goes through the PC to the (test) service and is counted.
  await pc.getByRole("button", { name: "Probe hören", exact: true }).click();
  await expect.poll(async () => (await adminRpc<{ used: number }>("voice.status")).used, { timeout: 10000 }).toBeGreaterThan(0);
  await expect(card).toContainText(/Diesen Monat [1-9]\d* von 20000 Zeichen/);
  // Clean up: the key is gone and the voice is off again.
  await card.getByRole("button", { name: "Schlüssel entfernen" }).click();
  await expect(card).toContainText("Noch kein Schlüssel");
  const st = await adminRpc<{ enabled: boolean; keySet: boolean }>("voice.status");
  expect(st.enabled).toBe(false);
  expect(st.keySet).toBe(false);
});

test("Handy (Pixel 7, mit Daten des PCs): Startseite ohne Überlauf, Kacheln normal hoch, Mehr und Menü öffnen „Alle Bereiche“, Insel auffindbar, Name antippen", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["Pixel 7"], locale: "de-DE" });
  const p = await ctx.newPage();
  await p.goto(`${COMPANION}/#admin=${state().adminToken}`);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await expect(p.getByRole("region", { name: "Deine Spiele" })).toBeVisible();
  // Nothing wider than the screen, game tiles at least 100 px high (the touch rule for buttons must not squash them).
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  const tile = p.locator(".hs-tile").first();
  await expect(tile).toBeVisible();
  expect((await tile.boundingBox())!.height).toBeGreaterThanOrEqual(100);
  // No hardware chips (Windows | GPU | RAM) on the home screen.
  await expect(p.locator(".hs-chips")).toHaveCount(0);
  // "Mehr" in the bottom bar and the menu button on top both open "Alle Bereiche".
  await p.locator(".bottom-nav").getByRole("button", { name: "Mehr", exact: true }).click();
  const sheet = p.getByRole("dialog", { name: "Alle Bereiche" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("link", { name: "Minispiele" })).toBeVisible();
  await expect(sheet.locator(".sheet-more").getByRole("link", { name: "Rund ums Spielen" })).toBeVisible();
  await sheet.getByRole("button", { name: "Schließen" }).first().click().catch(async () => { await p.keyboard.press("Escape"); });
  await expect(sheet).toHaveCount(0);
  await p.getByRole("button", { name: "Alle Bereiche öffnen" }).click();
  await expect(p.getByRole("dialog", { name: "Alle Bereiche" })).toBeVisible();
  await p.keyboard.press("Escape");
  // The island (switched on in its settings, off by default) is there as a small pill at the top and opens into JARVIS and the widgets.
  await p.evaluate(() => localStorage.setItem("pgl.island.inapp", "true")); await p.reload();
  const isl = p.locator(".isl-float .isl-host");
  await expect(isl).toBeVisible();
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  await expect(p.getByRole("dialog", { name: "JARVIS-Insel" })).toBeVisible();
  await p.keyboard.press("Escape");
  // The greeting name can be changed with a tap.
  await p.locator(".hs-title .hs-name").click();
  await p.getByRole("textbox", { name: "Dein Name auf der Startseite" }).fill("Nils");
  await p.getByRole("button", { name: "Speichern" }).click();
  await expect(p.getByRole("heading", { level: 1 })).toContainText("Hallo Nils!");
  await p.evaluate(() => localStorage.removeItem("pgl.userName"));
  await ctx.close();
});

test("Seitenmenü: Home, Spiele, Apps, Soundboard, Meine Spiele, JARVIS, Einstellungen und „Mehr“ mit allen weiteren Bereichen", async () => {
  await pc.goto(`${COMPANION}/#/`);
  const menu = pc.locator(".sidebar").getByRole("navigation", { name: "Hauptmenü" });
  for (const n of ["Home", "Spiele", "Apps", "Soundboard", "Meine Spiele", "JARVIS", "Einstellungen", "Mehr"]) await expect(menu.getByRole(n === "Mehr" ? "button" : "link", { name: n, exact: true })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(pc.getByRole("button", { name: "Alle Bereiche öffnen" })).toHaveCount(0);   // next to the sidebar no second menu button
  // "Meine Spiele" is one page with everything one can play right here.
  await menu.getByRole("link", { name: "Meine Spiele", exact: true }).click();
  for (const n of ["ABSAUFEN!", "Gezeitenwerk", "Nullpegel"]) await expect(pc.getByRole("heading", { name: n })).toBeVisible();
  await expect(pc.locator(".hub-tile", { hasText: "Minispiele" })).toBeVisible();
  await menu.getByRole("link", { name: "Spiele", exact: true }).click();
  await expect(pc.getByRole("toolbar", { name: "Filter" }).getByRole("button", { name: "Alle", exact: true })).toHaveClass(/\bon\b/);
  await menu.getByRole("link", { name: "JARVIS", exact: true }).click();
  await expect(pc).toHaveURL(/#\/assistant/);
  // "Mehr" opens a window with the full navigation (categories, other functions) and closes it again.
  const sheet = await openMore(pc);
  await expect(sheet.getByRole("region", { name: "PC & System" })).toBeVisible();
  await sheet.getByRole("link", { name: "Konto & Hilfe" }).first().click();
  await pc.locator(".hub-tile", { hasText: "Diagnose" }).click();
  await expect(pc).toHaveURL(/#\/diagnostics/);
  await openMore(pc);
  await pc.keyboard.press("Escape");
  await expect(pc.getByRole("dialog", { name: "Alle Bereiche" })).toHaveCount(0);
  await pc.goto(`${COMPANION}/#/`);
});

test("Designs: fünf Designs (Lavendel-Glas ist Standard), jedes mit eigener Startseite, Oberfläche wählbar, 3D-Neigung, Zurücksetzen", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  const html = p.locator("html");
  // The standard design is the lavender glass one – with its own home screen made of real data.
  await expect(html).toHaveAttribute("data-surface", "glass");
  await expect(html).toHaveAttribute("data-home", "glass");
  await expect(p.getByRole("heading", { level: 1, name: /^Hallo .+!/ })).toBeVisible();
  await expect(p.getByRole("region", { name: "Deine Spiele" })).toBeVisible();
  await expect(p.getByRole("region", { name: "Zuletzt verwendet" })).toBeVisible();
  await expect(p.getByRole("link", { name: "Performance" })).toBeVisible();
  await p.screenshot({ path: "test-results/design-lavendel.png", animations: "disabled" });
  await p.goto(`${COMPANION}/#/settings?s=design`);
  const swatches = p.locator(".swatch");
  await expect(swatches).toHaveCount(5); // the other designs are gone
  await expect(p.getByRole("button", { name: /Lavendel-Glas/ })).toHaveAttribute("aria-pressed", "true");
  // Each design changes colours, background and the composition of the home screen.
  for (const [name, home, mode, scene] of [["Controller Dunkel", "controller", "dark", "h-controller"], ["Nacht-Blau", "stats", "dark", "h-nacht"], ["Chrom Dunkel", "chrome", "dark", "h-chrom"], ["Chrom Hell", "chromelight", "light", "h-chromhell"]] as const) {
    await p.getByRole("button", { name }).click();
    await expect(html).toHaveAttribute("data-home", home);
    await expect(html).toHaveAttribute("data-mode", mode);
    expect(await html.evaluate((e) => getComputedStyle(e).getPropertyValue("--bg-image"))).toContain(scene + ".svg");
    await p.goto(`${COMPANION}/#/`);
    await expect(p.locator(`.home-showcase.v-${home}`)).toBeVisible();
    await expect(p.getByRole("region", { name: "Deine Spiele" })).toBeVisible();
    await p.screenshot({ path: `test-results/design-${home}.png`, animations: "disabled" });
    await p.goto(`${COMPANION}/#/settings?s=design`);
  }
  // The controller design keeps only the icons in the sidebar.
  await p.getByRole("button", { name: "Controller Dunkel" }).click();
  await p.goto(`${COMPANION}/#/`);
  await expect(p.locator(".sidebar .mn-link:not(.active) .mn-t").first()).toBeHidden();
  await p.goto(`${COMPANION}/#/settings?s=design`);
  await p.getByRole("button", { name: /Lavendel-Glas/ }).click();
  await expect(html).toHaveAttribute("data-home", "glass");
  // The surface can still be changed on its own; the blur can be set (glass only).
  const surfaces = p.getByRole("radiogroup", { name: "Oberfläche" });
  await surfaces.getByRole("radio", { name: "Erhaben 3D" }).click();
  await expect(html).toHaveAttribute("data-surface", "raised");
  await surfaces.getByRole("radio", { name: "Klar-Glas" }).click();
  await expect(html).toHaveAttribute("data-surface", "clear");
  const alpha = await p.locator(".card").first().evaluate((e) => { const m = /rgba\(\d+, \d+, \d+, ([\d.]+)\)/.exec(getComputedStyle(e).backgroundColor); return m ? +m[1] : 1; });
  expect(alpha).toBeLessThan(0.3);
  await surfaces.getByRole("radio", { name: "Glas", exact: true }).click();
  await expect(html).toHaveAttribute("data-surface", "glass");
  const blur = p.getByRole("slider", { name: /Glas-Unschärfe: 26 px/ });
  await blur.fill("12");
  expect(await html.evaluate((e) => getComputedStyle(e).getPropertyValue("--glass-blur").trim())).toBe("12px");
  await p.getByRole("button", { name: /Lavendel-Glas/ }).click(); // back to the standard (blur included)
  expect(await html.evaluate((e) => getComputedStyle(e).getPropertyValue("--glass-blur").trim())).toBe("26px");
  // Tilt: switched on, the card under the mouse leans (this test browser has a mouse); switched off it stays still.
  await p.setViewportSize({ width: 860, height: 1000 }); // cards wider than 900 px stay still on purpose
  // Another test may have left it on (the presets in settings.spec do, and the PC keeps it): start from "off".
  if (await html.getAttribute("data-tilt") === "1") { await p.getByText("Karten neigen sich zur Maus (3D)").click(); await expect(html).toHaveAttribute("data-tilt", "0"); }
  await p.getByText("Karten neigen sich zur Maus (3D)").click();
  await expect(html).toHaveAttribute("data-tilt", "1");
  const card = p.locator(".card").nth(1);
  await card.hover({ position: { x: 760, y: 200 }, force: true }); // inside the card, lower right, clear of the sticky top bar
  await expect(card).toHaveClass(/tilting/);
  expect(await card.evaluate((e) => getComputedStyle(e).getPropertyValue("--ry"))).toMatch(/^[1-9.]+deg$/);
  await p.mouse.move(2, 2);
  await expect(card).not.toHaveClass(/tilting/);
  await p.getByText("Karten neigen sich zur Maus (3D)").click();
  await expect(html).toHaveAttribute("data-tilt", "0");
  await p.context().close();
});

test("JARVIS-Insel: eigenes Fenster mit Augen, Rückfrage vom PC mit Erlauben/Ablehnen, Widgets, nicht im Website-Kopf", async ({ browser }) => {
  test.setTimeout(150_000);                                         // the island now asks the same JARVIS as the assistant page, which checks that a started game really runs
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await expect(p.locator(".topbar .isl")).toHaveCount(0); // never in the website's top bar
  // The switches live in the PC software; this test companion is not the Windows one – it says so instead of pretending.
  await p.goto(`${COMPANION}/#/assistant?tab=ai`);
  await expect(p.getByText("Insel oben auf dem PC-Bildschirm")).toBeVisible();
  await expect(p.getByText("Die Insel gibt es nur im Windows-Begleiter.").first()).toBeVisible();
  // The island page as the Windows window shows it: only the eyes until something happens.
  const isl = await p.context().newPage();
  // Like the Windows window: the companion hands the page its admin token before it loads.
  await isl.addInitScript((tok) => { (window as unknown as { __PGL_ADMIN__: string; __PGL_EMBEDDED__: boolean }).__PGL_ADMIN__ = tok; (window as unknown as { __PGL_EMBEDDED__: boolean }).__PGL_EMBEDDED__ = true; }, state().adminToken);
  await isl.setViewportSize({ width: 620, height: 380 });
  await isl.goto(`${COMPANION}/#/island`);
  const bar = isl.locator(".isl");
  await expect(bar.getByRole("img", { name: "JARVIS: Bereit" })).toBeVisible({ timeout: 15000 });
  // The mouse leaves the window (like moving away from the top of the screen) → only the eyes.
  const leave = () => isl.locator(".isl-host").dispatchEvent("mouseout", { relatedTarget: null });
  await leave();
  await expect(isl.locator(".isl-host")).toHaveClass(/s-notch/, { timeout: 12000 }); // a notification of the PC keeps the bar open for a few seconds
  await expect(bar.locator(".isl-text")).toHaveCount(0);
  await isl.locator(".isl-host").dispatchEvent("mouseover", { relatedTarget: null }); // the mouse comes in from the screen
  await expect(isl.locator(".isl-host")).toHaveClass(/s-bar/);
  await expect(bar).toContainText("JARVIS – antippen für Widgets");
  await leave();
  await expect(isl.locator(".isl-host")).toHaveClass(/s-notch/, { timeout: 12000 }); // a notification of the PC keeps the bar open for a few seconds
  // A launch asked in the chat (JARVIS off: it needs a yes) reaches the island from the PC; "Ablehnen" starts nothing.
  await p.evaluate(() => localStorage.setItem("pgl.jarvis", "false"));
  await p.reload();
  await p.getByRole("tab", { name: "Gespräch" }).click();
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  await say.fill("Starte E2E Testspiel"); await say.press("Enter");
  await expect(bar).toContainText("JARVIS fragt: E2E Testspiel starten?");
  await expect(isl.locator(".isl-host")).toHaveClass(/s-ask/);
  await expect(bar.getByRole("img", { name: "JARVIS: Fragt dich" })).toBeVisible();
  await bar.getByRole("button", { name: "Ablehnen" }).click();
  await expect(bar.getByRole("button", { name: "Erlauben" })).toHaveCount(0);
  await expect(bar.getByRole("img", { name: "JARVIS: Bereit" })).toBeVisible();
  // Widgets: game, clock, music keys, focus timer; a question goes to JARVIS and the answer shows up here.
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  const panel = isl.getByRole("dialog", { name: "JARVIS-Insel" });
  await expect(panel).toBeVisible();
  await expect(isl.locator(".isl-host")).toHaveClass(/s-panel/);
  // Home: three cards (JARVIS, music, focus) and the row of tabs.
  await expect(panel.getByRole("tablist", { name: "Bereiche der Insel" })).toBeVisible();
  await expect(panel).toContainText("Gerade läuft nichts");
  await expect(panel.getByRole("button", { name: "Wiedergabe/Pause" })).toBeEnabled();
  await islandTab(panel, "PC").click();
  // PC values: real numbers from the companion's sample or the honest "n. v." – never an invented number, never NaN.
  const stats = panel.getByLabel("PC-Werte");
  await expect(stats).toBeVisible();
  await expect(stats).toContainText(/CPU/);
  await expect.poll(async () => (await stats.textContent()) ?? "", { timeout: 15000 }).toMatch(/\d+ %|n\. v\.|aus/);
  expect(await stats.textContent()).not.toMatch(/NaN|undefined/);
  await isl.screenshot({ path: "test-results/island-panel.png", animations: "disabled" });
  await islandTab(panel, "Fokus").click();
  await panel.getByRole("button", { name: "5 min", exact: true }).click();
  await expect(panel).toContainText(/[345]:[0-5]\d/);
  await islandTab(panel, "JARVIS").click();
  await panel.getByRole("textbox", { name: "Frag JARVIS …" }).fill("Wie geht es meinem PC?");
  await panel.getByRole("button", { name: "Fragen" }).click();
  await expect(panel.locator(".isl-last")).toContainText("CPU");
  await expect(panel.locator(".isl2-answer")).not.toContainText("Antwort von");
  // "Meine KIs" in the island: which mode, which order, which model each AI starts with – and what is chosen for the next question.
  // since 3.57 it lives in the folded part under the input, so the answer keeps the room
  await panel.locator("details.isl2-more > summary").click();
  const mine = panel.getByRole("region", { name: "Meine KIs" });
  await mine.locator("summary").click();
  await expect(mine.getByLabel("So antwortet JARVIS gerade")).toContainText(/Ausgewählt für die nächste Frage: (Automatisch|Standard)/);
  await expect(mine.getByLabel("So antwortet JARVIS gerade")).toContainText("Befehle und PC-Werte beantwortet die eingebaute Hilfe");
  await expect(mine.getByLabel("So antwortet JARVIS gerade")).toContainText(/Noch keine KI bereit|Eine nach der anderen|Schnellster gewinnt|Nur eine KI/);     // only the answer – no source line
  await expect(panel.locator(".isl2-via")).toHaveCount(0);
  // The source is told when asked for.
  await panel.getByRole("textbox", { name: "Frag JARVIS …" }).fill("Woher weißt du das?");
  await panel.getByRole("button", { name: "Fragen" }).click();
  await expect(panel.locator(".isl-last")).toContainText(/eingebauten Hilfe|geantwortet/);
  // A command typed in the island runs at once: no question, no "Erlauben".
  await panel.getByRole("textbox", { name: "Frag JARVIS …" }).fill("Starte E2E Testspiel");
  await panel.getByRole("button", { name: "Fragen" }).click();
  await expect(panel.locator(".isl-last")).toContainText(/E2E Testspiel/, { timeout: 15000 });
  await expect(panel.locator(".isl-last")).not.toContainText("starten?");
  await expect(isl.locator(".isl-host")).not.toHaveClass(/s-ask/);
  await closeIsland(panel);
  await expect(panel).toHaveCount(0, { timeout: 3000 }); // it plays its exit animation first, then it is gone
  // The focus timer keeps running with the panel shut: the closed island shows the time with a progress ring.
  await expect(async () => { await leave(); await expect(isl.locator(".isl-host")).toHaveClass(/s-notch/, { timeout: 600 }); }).toPass({ timeout: 10000 });
  await expect(bar.locator(".isl-live")).toContainText(/[345]:[0-5]\d/);
  await expect(bar.locator(".isl-live .isl-ring")).toBeVisible();
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  await islandTab(panel, "Fokus").click();
  await panel.getByRole("button", { name: "Stopp" }).click();
  await closeIsland(panel);
  await expect(bar.locator(".isl-live")).toHaveCount(0);
  // Music: the test companion plays a steady tone like the PC's sound. Switched on, the companion listens, the eyes dance,
  // and a bars equaliser shows next to them; switched off, it stops listening and the eyes calm down.
  const { adminRpc } = await import("./rpc");
  // The mouse leaves the window: back to the compact notch. (After closing the panel the browser reports the still pointer as
  // "inside" once more, so leaving is repeated until the notch stays.)
  await expect(async () => { await leave(); await expect(isl.locator(".isl-host")).toHaveClass(/s-notch/, { timeout: 600 }); }).toPass({ timeout: 10000 });
  await expect(bar.getByRole("img", { name: "JARVIS: Tanzt" })).toHaveCount(0);
  await adminRpc("island.configure", { desktop: true }); // not the Windows companion → it reports that it cannot show a window, but listens
  await expect(bar.getByRole("img", { name: "JARVIS: Tanzt" })).toBeVisible({ timeout: 15000 });
  await expect(bar.locator(".isl-bars")).toBeVisible();
  await adminRpc("island.configure", { desktop: false });
  await expect(bar.getByRole("img", { name: "JARVIS: Tanzt" })).toHaveCount(0, { timeout: 15000 });
  await expect(bar.locator(".isl-bars")).toHaveCount(0);
  // A tap on the top of the closed island opens it – and a tap on the top of the open island (eyes and date) closes it again, no menu needed.
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).dispatchEvent("click");
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "JARVIS-Insel schließen" }).click();
  await expect(panel).toHaveCount(0, { timeout: 3000 });
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).dispatchEvent("click");
  await expect(panel).toBeVisible();
  await p.context().close();
});

test("JARVIS-Insel: neue Widgets (Stoppuhr, Zuletzt gespielt, Profile, Sounds) und Stoppuhr läuft bei geschlossenem Panel weiter", async ({ browser }) => {
  test.setTimeout(150_000);                                         // many waits in a row; under load 60 s was too tight
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  const { adminRpc } = await import("./rpc");
  const before = (await adminRpc<{ look: { widgets: string[] } }>("island.get")).look.widgets;
  await adminRpc("island.configure", { look: { widgets: ["game", "start", "focus", "stopwatch", "profile", "sounds"] } });
  const isl = await p.context().newPage();
  await isl.addInitScript((tok) => { (window as unknown as { __PGL_ADMIN__: string; __PGL_EMBEDDED__: boolean }).__PGL_ADMIN__ = tok; (window as unknown as { __PGL_EMBEDDED__: boolean }).__PGL_EMBEDDED__ = true; }, state().adminToken);
  await isl.setViewportSize({ width: 620, height: 380 });
  await isl.goto(`${COMPANION}/#/island`);
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  const panel = isl.getByRole("dialog", { name: "JARVIS-Insel" });
  await islandTab(panel, "PC").click();
  await expect(panel).toContainText(/Noch nichts gestartet|E2E Testspiel/);
  await expect(panel.getByRole("button", { name: "Starten" })).toBeVisible();
  await expect(panel.getByText("Profile", { exact: true })).toBeVisible();
  await expect(panel.getByText("Sounds", { exact: true })).toBeVisible();
  // Stopwatch (under "Fokus"): start, it counts, pause keeps the time, reset zeroes it.
  await islandTab(panel, "Fokus").click();
  const watch = panel.getByLabel("Stoppuhr", { exact: true });
  await expect(watch).toHaveText("0:00");
  await panel.getByRole("button", { name: "Start", exact: true }).click();
  await expect(watch).not.toHaveText("0:00", { timeout: 5000 });
  await closeIsland(panel); // keeps running with the panel shut
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  await islandTab(panel, "Fokus").click();
  await expect(panel.getByRole("button", { name: "Anhalten" })).toBeVisible();
  await panel.getByRole("button", { name: "Anhalten" }).click();
  const frozen = await watch.textContent();
  await isl.waitForTimeout(1500);
  await expect(watch).toHaveText(frozen ?? "");
  await panel.getByRole("button", { name: "Zurücksetzen" }).click();
  await expect(watch).toHaveText("0:00");
  await adminRpc("island.configure", { look: { widgets: before } });
  await p.context().close();
});

test("JARVIS-Insel 3.0: Tabs, Widgets im Wackel-Modus hinzufügen/entfernen, Timer pausieren, Verlauf, Mikrofon, WhatsApp-Hinweis, Feder-Größe", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  const { adminRpc } = await import("./rpc");
  const before = (await adminRpc<{ look: { widgets: string[] } }>("island.get")).look.widgets;
  const isl = await p.context().newPage();
  await isl.addInitScript((tok) => { (window as unknown as { __PGL_ADMIN__: string; __PGL_EMBEDDED__: boolean }).__PGL_ADMIN__ = tok; (window as unknown as { __PGL_EMBEDDED__: boolean }).__PGL_EMBEDDED__ = true; }, state().adminToken);
  await isl.setViewportSize({ width: 620, height: 380 });
  await isl.goto(`${COMPANION}/#/island`);
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  const panel = isl.getByRole("dialog", { name: "JARVIS-Insel" });
  await expect(panel).toBeVisible();
  // The spring ends exactly at the size of the open island (the page runs it and tells the Windows window the shape of every frame).
  await expect.poll(async () => { const b = await isl.locator(".isl-host").boundingBox(); return b ? [Math.round(b.width), Math.round(b.height)] : null; }, { timeout: 5000 }).toEqual([560, 344]);
  for (const n of ["Home", "Musik", "JARVIS", "Fokus", "Meldungen", "Apps", "PC"]) await expect(islandTab(panel, n)).toBeVisible();
  await expect(islandTab(panel, "Notiz")).toHaveCount(0); // not switched on yet
  // Wiggle mode: + adds a widget (saved on the PC), − removes it again.
  await panel.getByRole("button", { name: "Mehr", exact: true }).click();
  await panel.getByRole("menuitem", { name: "Widgets im Bereich PC" }).click();
  await panel.getByRole("button", { name: "Notiz hinzufügen" }).click();
  await expect.poll(async () => (await adminRpc<{ look: { widgets: string[] } }>("island.get")).look.widgets).toContain("note");
  await expect(panel.getByRole("button", { name: "Notiz entfernen" })).toBeVisible();
  await panel.getByRole("button", { name: "Notiz entfernen" }).click({ force: true }); // it wiggles forever – never "stable" for the click check
  await expect.poll(async () => (await adminRpc<{ look: { widgets: string[] } }>("island.get")).look.widgets).not.toContain("note");
  await panel.getByRole("button", { name: "Fertig", exact: true }).click();
  // Timer: start, pause keeps the time, resume continues, stop ends.
  await islandTab(panel, "Fokus").click();
  await panel.getByRole("button", { name: "15 min", exact: true }).click();
  await panel.getByRole("button", { name: "Pausieren" }).click();
  await expect(panel).toContainText("Pausiert");
  const frozen = await panel.locator(".isl2-ttext .isl2-time").textContent();
  await isl.waitForTimeout(2200);
  await expect(panel.locator(".isl2-ttext .isl2-time")).toHaveText(frozen ?? "");
  await panel.getByRole("button", { name: "Fortsetzen" }).click();
  await expect(panel).not.toContainText("Pausiert");
  await panel.getByRole("button", { name: "Stopp" }).click();
  // JARVIS: microphone button exists (speech recognition is the browser's own; in the Windows window it may be missing – then it says so), text field works.
  await islandTab(panel, "JARVIS").click();
  await expect(panel.getByRole("button", { name: /Mit JARVIS sprechen|Zuhören beenden/ })).toBeVisible();
  await expect(panel.getByRole("textbox", { name: "Frag JARVIS …" })).toBeVisible();
  // Apps: WhatsApp is only offered when it is in the library – otherwise the island says what to do (no invented entry).
  await islandTab(panel, "Apps").click();
  await expect(panel).toContainText(/WhatsApp ist nicht in deiner Bibliothek|WhatsApp/);
  await expect(panel.getByRole("button", { name: "WhatsApp", exact: true })).toHaveCount(0);
  // Messages: the history is there (empty or with entries) next to the PC's messages.
  await islandTab(panel, "Meldungen").click();
  await expect(panel).toContainText("Verlauf");
  await expect(panel).toContainText("Meldungen des PCs");
  await adminRpc("island.configure", { look: { widgets: before } });
  await p.context().close();
});

test("Freie KI ohne PC: läuft ohne Schlüssel von selbst und beantwortet allgemeine Fragen – gesendet wird nur die Frage", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["iPad Mini"], locale: "de-DE" });
  const p = await ctx.newPage();
  const sent: { body: string; headers: Record<string, string> }[] = [];
  await p.route(/api\.php|wikipedia\.org|api\.stackexchange\.com/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ query: { search: [] } }) }));
  await p.route(/text\.pollinations\.ai/, async (route) => {
    if (route.request().method() === "OPTIONS") { await route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" } }); return; }
    sent.push({ body: route.request().postData() ?? "", headers: route.request().headers() });
    await route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ choices: [{ message: { content: "Erwachsene brauchen im Durchschnitt etwa 7 bis 9 Stunden Schlaf." } }], model: "gpt-oss-20b" }) });
  });
  await p.goto(`${HOSTED_SITE}/#/assistant`);
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  await say.fill("Suche wie lange man im durchschnitt schlafen muss"); await say.press("Enter");
  // On out of the box: no question first, no key – the free AI answers right away.
  await expect(p.locator(".as-turn.bot").last()).toContainText("7 bis 9 Stunden", { timeout: 20000 });
  await expect(p.locator(".as-turn.bot").last()).toContainText("Freie KI ohne PC");
  expect(sent).toHaveLength(1);
  expect(sent[0].body).toContain("schlafen");
  expect(Object.keys(sent[0].headers).filter((h) => /authorization|cookie/i.test(h))).toEqual([]);
  // The next general question goes to it as well.
  await say.fill("Wie hoch ist der Mount Everest?"); await say.press("Enter");
  await expect.poll(() => sent.length, { timeout: 20000 }).toBe(2);
  expect(sent[1].body).toContain("Everest");
  await ctx.close();
});

test("KI-Verwaltung: sechs Anbieter in Reihenfolge, falsche Schlüssel werden abgelehnt, Reihenfolge und Automatik änderbar, ohne KI gibt es kein „Automatisch“, nichts läuft über", async ({ browser }) => {
  const { adminRpc } = await import("./rpc");
  type Prov = { id: string; state: string; keySet: boolean; enabled: boolean };
  const status = () => adminRpc<{ providers: Prov[]; auto: boolean; mode: string; anyReady: boolean }>("ai.status");
  // Rules at the PC: the right key shape per service, no switching on without key/confirmation/consent, no "Automatisch" without a free AI.
  await expect(adminRpc("ai.set", { provider: "openrouter", key: "AIzaSyA0123456789abcdefghijklmnopqrstuv" })).rejects.toThrow(/OpenRouter-Schlüssel/);
  await expect(adminRpc("ai.set", { provider: "groq", key: "sk-or-v1-0123456789abcdef0123456789" })).rejects.toThrow(/Groq-Schlüssel/);
  await expect(adminRpc("ai.set", { provider: "groq", enabled: true })).rejects.toThrow(/Schlüssel/);
  await expect(adminRpc("ai.set", { provider: "pollinations", enabled: true })).rejects.toThrow(/zustimmen/);
  await expect(adminRpc("ai.set", { provider: "pollinations", key: "sk-or-v1-0123456789abcdef0123456789" })).rejects.toThrow(/keinen Schlüssel/);
  await expect(adminRpc("ai.order", { order: ["groq", "irgendwas", "openrouter", "ollama"] })).rejects.toThrow(/Unbekannter Anbieter/);
  await expect(adminRpc("assistant.configure", { mode: "smart" })).rejects.toThrow(/kostenlose KI einrichten/);
  const st0 = await status();
  expect(st0.providers.map((x) => x.id)).toEqual(["openrouter", "groq", "cerebras", "mistral", "sambanova", "pollinations", "ollama"]);
  expect(st0.anyReady).toBe(false);
  expect(JSON.stringify(st0)).not.toMatch(/sk-or-|gsk_|Bearer/);
  const eng = await adminRpc<{ engines: { id: string }[] }>("assistant.status");
  expect(eng.engines.map((e) => e.id)).not.toContain("smart");

  const p = await adminPage(browser);
  const isl = await p.context().newPage();
  await isl.addInitScript((tok) => { (window as unknown as { __PGL_ADMIN__: string; __PGL_EMBEDDED__: boolean }).__PGL_ADMIN__ = tok; (window as unknown as { __PGL_EMBEDDED__: boolean }).__PGL_EMBEDDED__ = true; }, state().adminToken);
  await isl.setViewportSize({ width: 620, height: 380 });
  await isl.goto(`${COMPANION}/#/island`);
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  const panel = isl.getByRole("dialog", { name: "JARVIS-Insel" });
  await islandTab(panel, "JARVIS").click();
  await expect(panel.locator("details.isl2-setup")).toHaveAttribute("open", "");     // nothing set up yet → the manager is open
  await expect(panel).toContainText("0,00 € – nur kostenlose Modelle");
  for (const n of ["OpenRouter", "Groq", "Cerebras", "Mistral", "Pollinations", "Ollama"]) await expect(panel.getByRole("region", { name: n, exact: true })).toBeVisible();
  await expect(panel.getByRole("radiogroup", { name: "Welche KI antwortet" })).toHaveCount(0);  // nothing to choose yet
  const or = panel.getByRole("region", { name: "OpenRouter", exact: true });
  await expect(or).toContainText("Schlüssel fehlt");
  await expect(or.getByRole("switch", { name: "OpenRouter einschalten" })).toBeDisabled();      // cannot be switched on without key
  await expect(or).toContainText("niemals Guthaben");
  const key = or.getByLabel("OpenRouter-Schlüssel");
  await key.fill("AIzaSyA0123456789abcdefghijklmnopqrstuv");                                       // a Google key: the PC refuses it
  await or.getByRole("button", { name: "Speichern & testen" }).click();
  await expect(or.getByRole("alert")).toContainText("OpenRouter-Schlüssel");
  // a rejected key stays in the field (to fix a typo) but is never written to any browser storage
  const stored = await isl.evaluate(() => JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]));
  expect(stored).not.toContain("AIzaSyA0123456789");
  const gr = panel.getByRole("region", { name: "Groq", exact: true });
  await expect(gr.getByRole("button", { name: "Speichern & testen" })).toBeDisabled();            // first the free-plan confirmation
  // order and automatic switching are changed at the PC and shown again
  await panel.getByRole("button", { name: "Groq weiter nach oben" }).click();
  await expect.poll(async () => (await status()).providers.map((x) => x.id)).toEqual(["groq", "openrouter", "cerebras", "mistral", "sambanova", "pollinations", "ollama"]);
  await panel.getByRole("button", { name: "OpenRouter weiter nach oben" }).click();
  await expect.poll(async () => (await status()).providers.map((x) => x.id)).toEqual(["openrouter", "groq", "cerebras", "mistral", "sambanova", "pollinations", "ollama"]);
  // How the AIs work together: three modes, one tap each – changed at the PC and shown again.
  type Strat = { strategy: string; single: string | null };
  const strat = async () => (await adminRpc<Strat>("ai.status"));
  await expect(panel.getByRole("radio", { name: /Ersatz-Reihenfolge/ })).toHaveAttribute("aria-checked", "true");
  await panel.getByRole("radio", { name: /Schnellster gewinnt/ }).click();
  await expect.poll(async () => (await strat()).strategy).toBe("race");
  await panel.getByRole("radio", { name: /Nur eine KI/ }).click();
  await expect.poll(async () => (await strat()).strategy).toBe("single");
  await expect(panel.getByText("Noch keine KI eingerichtet – zuerst unten")).toBeVisible();              // nothing to choose from yet
  await expect(panel.getByRole("button", { name: "OpenRouter: einrichten" })).toBeVisible();            // quick row: nothing set up yet → "einrichten"
  await panel.getByRole("radio", { name: /Ersatz-Reihenfolge/ }).click();
  await expect.poll(async () => (await strat()).strategy).toBe("fallback");
  await expect(adminRpc("ai.strategy", { strategy: "mix" })).rejects.toThrow(/Betriebsart/);
  await expect(adminRpc("ai.strategy", { strategy: "single", single: "gemini" })).rejects.toThrow(/Unbekannter Anbieter/);
  await p.context().close();
});

test("Sprechen mit JARVIS: Füllwörter fallen weg, „Stopp“ ist kein Auftrag, im Gespräch hört JARVIS von selbst wieder zu, „Danke“ und Stille beenden es", async ({ browser }) => {
  const p = await adminPage(browser);
  const isl = await p.context().newPage();
  await isl.addInitScript((tok) => {
    const w = window as unknown as Record<string, unknown>;
    w.__PGL_ADMIN__ = tok; w.__PGL_EMBEDDED__ = true;
    try { localStorage.setItem("pgl.jarvis.voice", "false"); } catch { /* ignore */ }
    // A stand-in for the browser's speech recognition: every start() "hears" the next prepared sentence (an empty one = silence).
    w.__SAY = []; w.__recs = 0;
    class FakeRec {
      lang = ""; interimResults = true; continuous = false; maxAlternatives = 1;
      onresult: ((e: unknown) => void) | null = null; onend: (() => void) | null = null; onerror: ((e: { error: string }) => void) | null = null;
      constructor() { (w.__recs as number)++; }
      start() { const phrase = (w.__SAY as string[]).shift(); setTimeout(() => { if (phrase) this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: phrase }], { isFinal: true })] }); this.onend?.(); }, 60); }
      stop() { /* nothing */ } abort() { /* nothing */ }
    }
    w.SpeechRecognition = FakeRec; w.webkitSpeechRecognition = FakeRec;
  }, state().adminToken);
  await isl.setViewportSize({ width: 620, height: 380 });
  await isl.goto(`${COMPANION}/#/island`);
  await isl.getByRole("button", { name: "JARVIS-Insel öffnen" }).click();
  const panel = isl.getByRole("dialog", { name: "JARVIS-Insel" });
  await islandTab(panel, "JARVIS").click();
  const say = (...x: string[]) => isl.evaluate((l) => { (window as unknown as { __SAY: string[] }).__SAY.push(...l); }, x);
  const recs = () => isl.evaluate(() => (window as unknown as { __recs: number }).__recs);

  // 1 · one sentence with wake word and filler: understood like a typed one, answered by the PC
  await say("Hey Jarvis, ähm, wie geht es meinem PC bitte.");
  await panel.getByRole("button", { name: "Mit JARVIS sprechen" }).click();
  await expect(panel).toContainText(/CPU|RAM|Prozessor|Arbeitsspeicher/i, { timeout: 20000 });
  // 2 · "Stopp" is a control word, not a question
  const before = await panel.innerText();
  await say("Stopp");
  await panel.getByRole("button", { name: "Mit JARVIS sprechen" }).click();
  await expect.poll(recs).toBe(2);
  await isl.waitForTimeout(800);
  expect((await panel.innerText()).includes("Stopp")).toBe(false);
  expect(await panel.getByRole("button", { name: "Fragen" }).isDisabled()).toBe(true);        // nothing was typed or sent
  void before;
  // 3 · conversation: it listens by itself, answers, listens again – and "Danke" ends it
  await say("Wie geht es meinem PC", "Danke");
  const convo = panel.getByRole("button", { name: "Gespräch starten" });
  await convo.click();
  await expect.poll(recs, { timeout: 20000 }).toBeGreaterThanOrEqual(4);                      // two more listenings without a tap
  await expect(panel.getByRole("button", { name: "Gespräch starten" })).toBeVisible({ timeout: 20000 });   // ended by "Danke"
  // 4 · silence twice in a row ends the conversation, too
  await say("", "");
  await panel.getByRole("button", { name: "Gespräch starten" }).click();
  await expect(panel.getByRole("button", { name: "Gespräch starten" })).toBeVisible({ timeout: 20000 });
  await p.context().close();
});

test("Selbsttest in der KI-Verwaltung: PC, echter PC-Befehl, Internetsuche, Sprache – und die Wiederverbindung", async ({ browser }) => {
  const p = await adminPage(browser);
  // The open wikis are stand-ins here (no real internet in the test): one answer for the search test.
  await p.route(/api\.php|wikipedia\.org|api\.stackexchange\.com/, (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ query: { search: [{ title: "Mount Everest", snippet: "Der Mount Everest ist <b>8849 m</b> hoch.", pageid: 1 }], pages: { "1": { title: "Mount Everest", extract: "Der Mount Everest ist mit 8849 Metern der höchste Berg der Erde." } } }, title: "Mount Everest", extract: "Der Mount Everest ist mit 8849 Metern der höchste Berg der Erde." }) }));
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant?tab=ai`);
  const card = p.getByRole("region", { name: "KI-Verwaltung – kostenlose KI" }).or(p.locator(".card", { hasText: "KI-Verwaltung – kostenlose KI" })).first();
  await card.getByText("Selbsttest", { exact: true }).click();
  await card.getByRole("button", { name: "Alles testen" }).click();
  const steps = card.locator(".aim-step");
  await expect(steps.filter({ hasText: "PC erreichbar" })).toContainText("antwortet in", { timeout: 20000 });
  await expect(steps.filter({ hasText: "PC erreichbar" })).toHaveClass(/ok/);
  await expect(steps.filter({ hasText: "PC-Befehl" })).toHaveClass(/ok|warn/, { timeout: 20000 });
  await expect(steps.filter({ hasText: "Internetsuche" })).toHaveClass(/ok|fail/, { timeout: 20000 });
  await expect(steps.filter({ hasText: "KI-Anbieter" })).toContainText("Noch keine KI eingerichtet");      // honest: nothing to test yet
  await expect(steps.filter({ hasText: "Spracheingabe" })).toBeVisible();
  // Reconnection: the connection is closed and must come back by itself.
  await card.getByRole("button", { name: "Wiederverbindung prüfen" }).click();
  await expect(card.getByText(/automatische Wiederverbindung funktioniert|noch nicht wieder verbunden/)).toBeVisible({ timeout: 30000 });
  await expect(card.getByText(/automatische Wiederverbindung funktioniert/)).toBeVisible();
  await p.context().close();
});

test("KI-Verwaltung auf dem Handy: passt auf den Bildschirm, ohne PC antwortet Pollinations von selbst und lässt sich abschalten", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" });
  const p = await ctx.newPage();
  await p.goto(`${HOSTED_SITE}/#/assistant?tab=ai`);
  const card = p.getByRole("heading", { name: "KI-Verwaltung – kostenlose KI" });
  await expect(card).toBeVisible();
  await expect(p.getByText("Ohne PC antwortet Pollinations von selbst (ohne Konto, ohne Schlüssel")).toBeVisible();
  // "Meine KIs": at a glance what works and what is not set up – without the PC only what is on this device.
  const roster = p.getByRole("region", { name: "Meine KIs" });
  await expect(roster).toContainText("Eingebaute Hilfe"); await expect(roster).toContainText("Funktioniert immer");
  await expect(roster.locator(".aim-rrow", { hasText: "OpenRouter" })).toContainText("Nicht eingerichtet");
  // On out of the box: no key, no yes needed.
  await expect(roster.locator(".aim-rrow", { hasText: "Pollinations" })).toContainText("antwortet auch ohne PC");
  await expect(roster).toContainText("2 funktionieren · 0 angefangen · 5 nicht eingerichtet");
  const sw = p.getByRole("switch", { name: "Pollinations ohne PC erlauben" });
  await expect(sw).toHaveAttribute("aria-checked", "true");
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await sw.click();
  await expect(sw).toHaveAttribute("aria-checked", "false");
  await expect(roster.locator(".aim-rrow", { hasText: "Pollinations" })).toContainText("Nicht erlaubt");   // the list follows at once
  await expect(roster).toContainText("1 funktionieren");
  await sw.click();
  await expect(sw).toHaveAttribute("aria-checked", "true");
  await ctx.close();
});

test("OpenRouter ohne PC einrichten: Schlüssel einmal eingeben (ohne Passwort), nur Gratis-Modelle, Antwort nennt die KI, nach Neuladen sofort wieder bereit", async ({ browser }) => {
  const KEY = "sk-or-v1-e2e0123456789abcdef0123456789";
  const ctx = await newCtx(browser, { ...devices["iPad (gen 7)"], locale: "de-DE" });
  const p = await ctx.newPage();
  const chats: { auth: string | null; body: Record<string, unknown> }[] = [];
  const hosts = new Set<string>();
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  await p.route(/https:\/\/(openrouter\.ai|api\.groq\.com|text\.pollinations\.ai)\//, async (r) => {
    const req = r.request(), u = new URL(req.url());
    hosts.add(u.host);
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    if (u.host !== "openrouter.ai") return r.fulfill({ status: 500, headers: cors, body: "{}" });
    if (u.pathname.endsWith("/models")) {
      const m = (id: string, price: string) => ({ id, context_length: 131072, pricing: { prompt: price, completion: price, request: "0", image: "0" }, architecture: { input_modalities: ["text"], output_modalities: ["text"] } });
      return r.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ data: [m("openrouter/free", "0"), m("meta/llama-3.3-70b:free", "0"), m("big/paid-model", "0.00003")] }) });
    }
    chats.push({ auth: req.headers()["authorization"] ?? null, body: JSON.parse(req.postData() ?? "{}") });
    return r.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ model: "meta/llama-3.3-70b:free", choices: [{ message: { role: "assistant", content: "Erwachsene brauchen meist sieben bis neun Stunden Schlaf." } }], usage: { completion_tokens: 12 } }) });
  });
  await p.goto(`${HOSTED_SITE}/#/assistant?tab=ai`);
  await p.locator("summary", { hasText: "Eigene Schlüssel" }).click();
  const card = p.getByRole("region", { name: "Schlüssel ohne PC" });
  await expect(card).toBeVisible();
  const or = card.getByRole("group", { name: /OpenRouter auf diesem Gerät/ });
  await or.locator("summary").click();
  await expect(or.getByText("Nicht eingerichtet")).toBeVisible();
  // A wrong key shape is refused before anything leaves the device; the right one is sealed with this device's key – no password field at all.
  await expect(or.getByLabel("Passwort für die Schlüssel")).toHaveCount(0);
  await or.getByLabel("OpenRouter-Schlüssel").fill("AIzaSyA0123456789abcdefghijklmnopqrstuv");
  await or.getByRole("button", { name: "Speichern & testen" }).click();
  await expect(or.getByRole("alert")).toContainText("OpenRouter-Schlüssel");
  expect(hosts.size).toBe(0);
  await or.getByLabel("OpenRouter-Schlüssel").fill(KEY);
  await or.getByRole("button", { name: "Speichern & testen" }).click();
  await expect(or.getByText("Bereit (auf diesem Gerät)")).toBeVisible({ timeout: 15000 });
  // The key is not readable anywhere in the storage, and the device key itself cannot be read out of the browser.
  const stored = await p.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(stored).not.toContain("sk-or-v1");
  const extractable = await p.evaluate(() => new Promise<boolean | null>((res) => { const r = indexedDB.open("pgl-device-key"); r.onsuccess = () => { const g = r.result.transaction("k").objectStore("k").get("device"); g.onsuccess = () => res(g.result ? (g.result as CryptoKey).extractable : null); g.onerror = () => res(null); }; r.onerror = () => res(null); }));
  expect(extractable).toBe(false);
  // Ask without a PC: free-only request, maximum price 0, the key only to openrouter.ai, and the answer names the AI.
  await p.getByRole("tab", { name: "Gespräch" }).click();
  await p.getByLabel("Nachricht an den Assistenten").fill("Suche wie lange man im durchschnitt schlafen muss");
  await p.getByLabel("Nachricht an den Assistenten").press("Enter");
  await expect(p.getByText("Erwachsene brauchen meist sieben bis neun Stunden Schlaf.")).toBeVisible({ timeout: 20000 });
  await expect(p.getByText(/Beantwortet von OpenRouter – kostenloses Modell/)).toBeVisible();
  expect(chats.length).toBeGreaterThan(0);
  const last = chats.at(-1)!;
  expect(last.auth).toBe(`Bearer ${KEY}`);
  expect(last.body.model).toBe("openrouter/free");
  expect(last.body.provider).toEqual({ max_price: { prompt: 0, completion: 0, request: 0, image: 0 } });
  expect([...hosts]).toEqual(["openrouter.ai"]);
  // After a reload the key is ready again by itself – no password, nothing "gesperrt".
  await p.reload();
  await p.getByRole("tab", { name: "KI & Einstellungen" }).click();
  await p.locator("summary", { hasText: "Eigene Schlüssel" }).click();
  await expect(or.getByText("Bereit (auf diesem Gerät)")).toBeVisible({ timeout: 10000 });
  await expect(card.locator(".aim-badge", { hasText: /Gesperrt|Einmal Passwort nötig|Neu eintragen/ })).toHaveCount(0);
  await expect(card.getByLabel("Passwort zum Entsperren")).toHaveCount(0);
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await ctx.close();
});

test("Am Gerät eingerichteter OpenRouter-Schlüssel wird, sobald der PC verbunden ist, automatisch an den PC übertragen", async ({ browser }) => {
  const { adminRpc } = await import("./rpc");
  type Prov = { id: string; state: string; keySet: boolean };
  const status = () => adminRpc<{ providers: Prov[] }>("ai.status");
  const KEY = "sk-or-v1-e2etransfer0123456789abcdef";
  await adminRpc("ai.set", { provider: "openrouter", key: "" }).catch(() => {});
  expect((await status()).providers.find((x) => x.id === "openrouter")!.keySet).toBe(false);
  const p = await adminPage(browser);                                  // the PC is connected
  await p.route(/https:\/\/openrouter\.ai\//, (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify({ data: [{ id: "openrouter/free", context_length: 200000, pricing: { prompt: "0", completion: "0", request: "0", image: "0" }, architecture: { input_modalities: ["text"], output_modalities: ["text"] } }], model: "x:free", choices: [{ message: { role: "assistant", content: "Verbindung steht." } }] }) }));
  await p.goto(`${COMPANION}/#/assistant?tab=ai`);
  await p.locator("summary", { hasText: "Eigene Schlüssel" }).click();
  const local = p.getByRole("region", { name: "Schlüssel ohne PC" });
  await expect(local.getByText(/übertragen sich automatisch/)).toBeVisible({ timeout: 15000 });
  const or = local.getByRole("group", { name: /OpenRouter auf diesem Gerät/ });
  await or.locator("summary").click();
  await or.getByLabel("OpenRouter-Schlüssel").fill(KEY);
  await or.getByRole("button", { name: "Speichern & testen" }).click();
  await expect(or.getByText("Bereit (auf diesem Gerät)")).toBeVisible({ timeout: 15000 });
  await expect.poll(async () => (await status()).providers.find((x) => x.id === "openrouter")!.keySet, { timeout: 30000 }).toBe(true);
  await expect(p.getByText(/OpenRouter automatisch an den PC übertragen/)).toBeVisible();
  await adminRpc("ai.set", { provider: "openrouter", key: "" }).catch(() => {});
  await p.context().close();
});

test("Seite vom PC ist älter als die Webseite: ehrlicher Hinweis statt „Neu laden“, das nichts ändert", async ({ browser }) => {
  const newer = { version: "99.0.0", url: "https://example.com/Nexus.exe", sha256: "a".repeat(64), size: 1000, signature: null, date: "2099-01-01" };
  const ctx = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" });
  const p = await ctx.newPage();
  await p.route("**/download/update.json*", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(newer) }));
  await p.goto(`${COMPANION}/#/`);                                  // the page the PC itself serves
  await expect(p.getByText(/Diese Seite kommt von deinem PC und ist noch v.* – neu ist v99\.0\.0/)).toBeVisible({ timeout: 15000 });
  await expect(p.getByText("„Neu laden“ ändert daran nichts")).toBeVisible();
  await p.getByRole("button", { name: "Zu den Updates" }).click();
  await expect(p).toHaveURL(/#\/updates/);
  await ctx.close();
});

test("KI-Router: nur am PC einzurichten, kostenlose Modelle live, Reihenfolge, Ausweichmodell wird genannt", async ({ browser }) => {
  const p = await adminPage(browser);
  await expect(p.getByRole("heading", { name: "Gaming-Zentrale", exact: true })).toBeVisible({ timeout: 15000 });
  await p.goto(`${COMPANION}/#/assistant`);
  await p.getByRole("button", { name: "Einrichten", exact: true }).click();
  const dlg = p.getByRole("dialog", { name: "Assistent einrichten" });
  // Not set up yet: choosing the router only shows what is missing – the mode stays free/local.
  await dlg.getByRole("radio", { name: "KI-Router" }).click();
  await expect(dlg.getByText("Trag unten Router-Adresse, Schlüssel und mindestens ein Modell ein")).toBeVisible();
  const card = dlg.locator(".card", { hasText: "KI-Router (OpenRouter, Groq, MixRoute …)" });
  await card.getByRole("button", { name: "OpenRouter", exact: true }).click();
  await expect(card.getByLabel("Router-Adresse")).toHaveValue("https://openrouter.ai/api/v1");
  await expect(card.getByText(/20 Anfragen pro Minute, 50 pro Tag/)).toBeVisible();
  // Plain http into the internet is refused; the own router on this PC (stand-in) is fine.
  await card.getByLabel("Router-Adresse").fill("http://example.com/v1");
  await card.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(p.getByText("Ohne https nur auf diesem PC oder im Heimnetz").first()).toBeVisible();
  await card.getByLabel("Router-Adresse").fill(`http://127.0.0.1:${ROUTER_PORT}/v1`);
  await card.getByLabel("Router-Schlüssel").fill("sk-test-router");
  await card.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(card.getByLabel("Schlüssel (gespeichert – neu eintragen zum Ersetzen)")).toBeVisible();
  await expect(card.getByLabel("Schlüssel (gespeichert – neu eintragen zum Ersetzen)")).toHaveValue(""); // never shown again
  // Models live from the router: only the free ones by default.
  await card.getByRole("button", { name: "Modelle laden" }).click();
  await expect(card.getByRole("checkbox")).toHaveCount(2);
  await expect(card.getByText("test/paid-model")).toHaveCount(0);
  await card.getByRole("checkbox", { name: /test\/busy-model:free/ }).check();
  await card.getByRole("checkbox", { name: /test\/good-model:free/ }).check();
  await expect(card.getByText("Reihenfolge: 1. test/busy-model:free → 2. test/good-model:free")).toBeVisible();
  await card.getByRole("button", { name: "Modelle übernehmen" }).click();
  await dlg.getByRole("radio", { name: "Lokal (0 €)" }).click();
  await dlg.getByRole("radio", { name: "KI-Router" }).click();
  await expect(dlg.getByRole("radio", { name: "KI-Router" })).toHaveAttribute("aria-checked", "true");
  await expect(dlg.getByText("Trag unten Router-Adresse")).toHaveCount(0);
  await dlg.getByRole("button", { name: "Fertig" }).click();
  await expect(p.locator(".page-head .badge").last()).toHaveText("KI-Router · test/busy-model:free");
  // The first model is busy → the next one answers, and the answer says which model it really was.
  const say = p.getByRole("textbox", { name: "Nachricht an den Assistenten" });
  await say.fill("Erzähl mir etwas über die Geschichte der Videospiele"); await say.press("Enter");
  const last = p.locator(".as-turn.bot").last();
  await expect(last).toContainText("Router-Antwort auf: Erzähl mir etwas über die Geschichte der Videospiele");
  await expect(last.locator(".as-meta")).toContainText("test/good-model:free · kostenlos");
  await expect(last).toContainText("Ausweichmodell test/good-model:free");
  // Clean up: back to local, router removed.
  await p.getByRole("button", { name: "Einrichten", exact: true }).click();
  await dlg.getByRole("radio", { name: "Lokal (0 €)" }).click();
  await card.getByRole("button", { name: "Router entfernen" }).click();
  await expect(card.getByLabel("Router-Adresse")).toHaveValue("");
  await dlg.getByRole("button", { name: "Fertig" }).click();
  await expect(p.locator(".page-head .badge").last()).toHaveText("Lokal · 0 €");
  await p.context().close();
});

test("JARVIS MEMORY: echter Ordner mit Markdown-Dateien – merken, nachfragen, Seite, Pfad-Angriffe, nur mit Recht löschen", async ({ browser }) => {
  const vault = join(state().workDir, "JARVIS-MEMORY");
  const sess = await adminSession();
  const adminRpc = sess.call;
  type Ask = { reply: { text: string } };
  // Not set up yet: JARVIS works, the memory is simply off.
  const off = await adminRpc<{ state: string }>("memory.status");
  expect(["off", "no-folder"]).toContain(off.state);
  const st = await adminRpc<{ state: string; notes: number }>("memory.configure", { path: vault, enabled: true });
  expect(st.state).toBe("ok");
  expect(existsSync(join(vault, "02-Projekte", "Minecraft.md"))).toBe(true);
  expect(existsSync(join(vault, "00-System", "Gedächtnis-Regeln.md"))).toBe(true);

  // Say it → a real file changes on disk, no duplicate on repeating.
  const a1 = await adminRpc<Ask>("assistant.ask", { text: "Merk dir, dass mein Minecraft-Projekt noch nicht fertig ist" });
  expect(a1.reply.text).toMatch(/Minecraft/);
  const file = join(vault, "02-Projekte", "Minecraft.md");
  expect(readFileSync(file, "utf8")).toMatch(/noch nicht fertig/);
  const before = readFileSync(file, "utf8");
  await adminRpc<Ask>("assistant.ask", { text: "Merk dir, dass mein Minecraft-Projekt noch nicht fertig ist" });
  expect(readFileSync(file, "utf8")).toBe(before);
  // Ask it → the answer comes from the note.
  const a2 = await adminRpc<Ask>("assistant.ask", { text: "Wo war ich bei meinem Minecraft-Projekt stehen geblieben?" });
  expect(a2.reply.text).toMatch(/nicht fertig/);
  expect(a2.reply.text).toMatch(/Minecraft/);
  // Something that is nowhere in the memory is not invented.
  const a3 = await adminRpc<Ask>("assistant.ask", { text: "Wo war ich bei meinem Raumschiff-Projekt stehen geblieben?" });
  expect(a3.reply.text).not.toMatch(/nicht fertig/);
  // Status change → the note is updated, the old status stays in the text.
  await adminRpc<Ask>("assistant.ask", { text: "Merk dir, dass mein Minecraft-Projekt jetzt fertig ist" });
  expect(readFileSync(file, "utf8")).toMatch(/\*\*Status:\*\* fertig/);
  expect(readFileSync(file, "utf8")).toMatch(/Status geändert von/);

  // A contradiction is asked about, not written quietly: replace → the old line is struck through, the answer "Behalte beides" keeps both.
  const profile = join(vault, "01-Personen", "Nutzerprofil.md");
  await adminRpc<Ask>("assistant.ask", { text: "Merk dir, dass mein Lieblingsspiel Celeste ist" });
  expect(readFileSync(profile, "utf8")).toContain("mein Lieblingsspiel ist Celeste");           // "dass …" – the verb moved to second place
  const q1 = await adminRpc<Ask>("assistant.ask", { text: "Merk dir, dass mein Lieblingsspiel Hollow Knight ist" });
  expect(q1.reply.text).toMatch(/widerspricht/); expect(q1.reply.text).toMatch(/Celeste/);
  expect(readFileSync(profile, "utf8")).not.toContain("Hollow Knight");                        // nothing saved before the answer
  const q2 = await adminRpc<Ask>("assistant.ask", { text: "Ersetze es" });
  expect(q2.reply.text).toMatch(/Ersetzt/);
  expect(readFileSync(profile, "utf8")).toMatch(/~~mein Lieblingsspiel ist Celeste~~/); expect(readFileSync(profile, "utf8")).toContain("mein Lieblingsspiel ist Hollow Knight");
  // Attacks on the path never leave the vault.
  for (const bad of ["../escape.md", "..\\..\\escape.md", "/etc/passwd", "C:\\Windows\\win.ini", ".obsidian/x.md"]) {
    await expect(adminRpc("memory.write", { path: bad, content: "x" })).rejects.toThrow();
    await expect(adminRpc("memory.read", { path: bad })).rejects.toThrow();
  }
  expect(existsSync(join(vault, "..", "escape.md"))).toBe(false);

  // Delete is off by default; JARVIS never deletes by himself ("vergiss …" is refused with an explanation).
  await adminRpc("memory.write", { path: "05-Wissen/Wegwerf.md", content: "# Wegwerf\nweg damit\n", createOnly: true });
  await expect(adminRpc("memory.delete", { path: "05-Wissen/Wegwerf.md", confirm: true })).rejects.toThrow(/Löschen|erlaubt/);
  const f = await adminRpc<Ask>("assistant.ask", { text: "Vergiss alles über Wegwerf" });
  expect(f.reply.text).toMatch(/lösch|Löschen|nicht von selbst|erlaub/i);
  expect(existsSync(join(vault, "05-Wissen", "Wegwerf.md"))).toBe(true);

  // The page: status, project, search, editing a note on disk.
  const page = await adminPage(browser);
  await page.goto(`${COMPANION}/#/memory`);
  await expect(page.getByRole("heading", { name: "JARVIS MEMORY" })).toBeVisible();
  await expect(page.getByText("Verbunden", { exact: true }).first()).toBeVisible();
  await expect(page.locator(".mem-stats")).toContainText("Notizen");
  await expect(page.getByRole("button", { name: /Minecraft/ }).first()).toBeVisible();
  await page.getByPlaceholder(/Minecraft-Projekt/).fill("Minecraft Projekt");
  await expect(page.locator(".mem-row", { hasText: "Minecraft" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Neue Notiz" }).click();
  await page.getByLabel("Titel").fill("Redstone Tipps");
  await page.getByLabel("Inhalt").fill("Repeater verlängern das Signal.");
  await page.getByRole("button", { name: "Anlegen" }).click();
  await expect.poll(() => existsSync(join(vault, "05-Wissen", "Redstone Tipps.md"))).toBe(true);
  expect(readFileSync(join(vault, "05-Wissen", "Redstone Tipps.md"), "utf8")).toContain("Repeater verlängern");
  await expect(page.getByRole("dialog", { name: "Neue Notiz" })).toBeHidden();
  await page.locator("textarea[aria-label='Notiz']").fill("# Redstone Tipps\nComparatoren messen Füllstände.\n");
  await page.getByRole("dialog").getByRole("button", { name: "Speichern" }).click();   // the note editor's button – the settings card has its own
  await expect.poll(() => readFileSync(join(vault, "05-Wissen", "Redstone Tipps.md"), "utf8")).toContain("Comparatoren");
  await page.keyboard.press("Escape");

  // A phone sees the same memory over its own login; the Obsidian app does not have to run (it is only files).
  const hits = await adminRpc<{ hits: { path: string }[] }>("memory.search", { query: "Comparatoren" });
  expect(hits.hits[0].path).toBe("05-Wissen/Redstone Tipps.md");

  // Folder gone (drive removed): the status says so, JARVIS keeps answering, nothing crashes; coming back = works again.
  const moved = vault + "-weg";
  const { renameSync } = await import("node:fs");
  renameSync(vault, moved);
  expect((await adminRpc<{ state: string }>("memory.status")).state).toBe("missing");
  const alive = await adminRpc<Ask>("assistant.ask", { text: "Hallo" });
  expect(alive.reply.text.length).toBeGreaterThan(0);
  renameSync(moved, vault);
  expect((await adminRpc<{ state: string; notes: number }>("memory.status")).state).toBe("ok");
  await page.context().close();
  sess.close();
});

test("An PC senden: Text und Link vom Gerät, Liste, Link-Öffnen (Headless: ehrlicher Fehler), Löschen, Ungültiges abgelehnt", async ({ browser }) => {
  const sess = await adminSession();
  const call = sess.call;
  type Item = { id: string; kind: string; text: string; opened?: boolean };
  await call("inbox.clear");
  try {
    const t = (await call<{ item: Item }>("inbox.send", { text: "Notiz vom Handy: Controller laden" })).item;
    expect(t.kind).toBe("text");
    const l = (await call<{ item: Item }>("inbox.send", { text: "https://example.com/spiel" })).item;
    expect(l.kind).toBe("link");
    // The same text again within a minute is not a second entry.
    await call("inbox.send", { text: "https://example.com/spiel" });
    const list = await call<{ items: Item[] }>("inbox.list");
    expect(list.items.filter((i) => i.text === "https://example.com/spiel")).toHaveLength(1);
    expect(list.items).toHaveLength(2);
    // Opening on the PC: the headless companion has no desktop → an honest answer, not a fake success.
    const linkId = list.items.find((i) => i.kind === "link")!.id;
    expect(linkId).not.toBe(l.id); // the repeated send replaced the first entry
    await expect(call("inbox.open", { id: linkId })).rejects.toThrow(/Windows/);
    await expect(call("inbox.open", { id: t.id })).rejects.toThrow();
    // Nothing that is no real link can be opened by the "open" flag.
    await expect(call("inbox.send", { text: "   " })).rejects.toThrow();

    // The page shows the entries and can delete one.
    const page = await adminPage(browser);
    await page.goto(`${COMPANION}/#/inbox`);
    await expect(page.getByText("Controller laden")).toBeVisible();
    await expect(page.getByRole("link", { name: "https://example.com/spiel" })).toBeVisible();
    await page.getByRole("textbox", { name: "Link oder Text" }).fill("Zweite Notiz per Seite");
    await page.getByRole("button", { name: "An PC senden", exact: true }).click();
    await expect(page.getByText("Zweite Notiz per Seite")).toBeVisible();
    await page.locator(".inbox-item", { hasText: "Controller laden" }).getByRole("button", { name: "Eintrag löschen" }).click();
    await expect(page.getByText("Controller laden")).toHaveCount(0);
    await page.context().close();
  } finally {
    await call("inbox.clear");
    sess.close();
  }
});

test("PC aus: App öffnet trotzdem, Design änderbar, verbindet sich automatisch wieder", async ({ browser }) => {
  const ctx = await newCtx(browser, { ...devices["iPhone 13"], locale: "de-DE" });
  const ipad = await ctx.newPage();
  await pair(ipad, COMPANION);
  // The offline cache (service worker) must be active before the PC goes away.
  await ipad.reload();
  await expect.poll(() => ipad.evaluate(async () => !!(await navigator.serviceWorker?.getRegistration())?.active), { timeout: 15000 }).toBe(true);
  await ipad.reload();

  // Look at the games once while the PC is on: that is what the phone keeps.
  await ipad.goto(`${COMPANION}/#/games`).catch(() => {});
  await expect(ipad.getByText("E2E Testspiel")).toBeVisible({ timeout: 30000 });
  await expect.poll(() => ipad.evaluate(() => !!localStorage.getItem("pgl.cache.library.list") && !!localStorage.getItem("pgl.cache.state.get")), { timeout: 15000 }).toBe(true);

  // "Turn the PC off": stop the companion.
  const s = state();
  process.kill(s.pids[0], "SIGTERM");
  await expect.poll(async () => { try { await fetch(`${COMPANION}/healthz`); return "up"; } catch { return "down"; } }, { timeout: 15000 }).toBe("down");

  await ipad.goto(`${COMPANION}/#/`).catch(() => {});
  await ipad.reload();
  // The home page shows the saved overview of the PC (name, "Nicht verbunden", date of the last state).
  await expect(ipad.getByText("Nicht verbunden").first()).toBeVisible({ timeout: 15000 });
  await expect(ipad.getByText(/^Stand .* der PC ist gerade nicht verbunden/)).toBeVisible();
  // Still signed in (pairing kept) and the last state is there: games from the saved copy, PC name from the saved overview.
  expect(await ipad.evaluate(() => !!localStorage.getItem("pgl.cred"))).toBe(true);
  await ipad.goto(`${COMPANION}/#/games`).catch(() => {});
  await expect(ipad.getByText("E2E Testspiel")).toBeVisible({ timeout: 15000 });
  await expect(ipad.getByRole("link", { name: "PC verbinden" })).toHaveCount(0);
  await ipad.goto(`${COMPANION}/#/settings?s=design`).catch(() => {});
  await ipad.getByRole("button", { name: "Nacht-Blau" }).click();
  expect(await ipad.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim())).toBe("#8b7cff");

  // "Turn the PC on" again: same data directory, so the iPad's pairing is still valid.
  const { spawn } = await import("node:child_process");
  const { existsSync } = await import("node:fs");
  const dotnet = process.env.DOTNET ?? (existsSync("/opt/dotnet/dotnet") ? "/opt/dotnet/dotnet" : "dotnet");
  const root = join(s.workDir, "..");
  void root;
  const dll = new URL("../../companion/src/Companion.Headless/bin/Debug/net8.0/pgl-companion-headless.dll", import.meta.url).pathname;
  const proc = spawn(dotnet, [dll, "--data", s.dataDir], { env: { ...process.env, PGL_PCLINK_API: "off", PGL_TEST_LAN_HOST: "127.0.0.1", PGL_WEB_DIR: new URL("../dist", import.meta.url).pathname }, stdio: "ignore", detached: true });
  proc.unref();
  try {
    // The open app reconnects by itself, without reloading: at most 1 s between tries while it is on screen.
    await expect.poll(async () => { try { return (await fetch(`${COMPANION}/healthz`)).ok; } catch { return false; } }, { timeout: 30000 }).toBe(true);
    const up = Date.now();
    await expect(ipad.locator(".connect-item .dot.ok, .conn-pill .dot.ok").first()).toBeVisible({ timeout: 10000 });
    expect(Date.now() - up).toBeLessThan(2500);
    await ipad.goto(`${COMPANION}/#/games`).catch(() => {});
    await expect(ipad.getByText("E2E Testspiel")).toBeVisible({ timeout: 30000 });
  } finally {
    process.kill(proc.pid!, "SIGTERM");
  }
});

/** A real, tiny 16-bit mono WAV file (0.1 s of a 440 Hz tone). */
function wav() {
  const rate = 8000, n = 800, data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) data.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * 8000), i * 2);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}
