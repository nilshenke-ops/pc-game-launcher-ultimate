// A new version is taken over in the menu, never in the middle of a trip; and the Windows program can be downloaded.
import { expect, test } from "@playwright/test";
import { harbour, leaveAll, person, phase } from "./helpers";

test("Neue Version: in der Fahrt nicht, im Menü von selbst – und das Windows-Programm steht zum Herunterladen bereit", async ({ browser }) => {
  test.setTimeout(150_000);
  const p = await person(browser, "Mia", "", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 OPR/125.0.0.0" });
  await harbour([p]); await p.evaluate(() => { (window as unknown as { old: boolean }).old = true; window.dispatchEvent(new Event("pgl-app-updated")); });
  await p.waitForTimeout(1500); expect(await p.evaluate(() => (window as unknown as { old?: boolean }).old)).toBe(true); await phase(p, "harbour");
  const again = p.waitForEvent("load"); await p.keyboard.press("Escape"); await p.getByText("Spiel verlassen").first().click(); await p.getByText("Wirklich verlassen?").click(); await again;
  await p.waitForFunction(() => (window as unknown as { __absaufen?: { ui(): { ready3d: boolean } } }).__absaufen?.ui().ready3d, null, { timeout: 60_000 }); expect(await p.evaluate(() => (window as unknown as { old?: boolean }).old)).toBeUndefined();
  await p.getByTestId("download").click(); const a = p.getByTestId("get-program"); await expect(a).toHaveAttribute("href", /^https:.*\/absaufen\/app\/ABSAUFEN-Setup\.exe$/);
  const file = await p.request.get("/absaufen/app/ABSAUFEN-Setup.exe"), info = await (await p.request.get("/absaufen/app/app.json")).json(); expect((await file.body()).length).toBe(info.size);
  await leaveAll([p]);
});
