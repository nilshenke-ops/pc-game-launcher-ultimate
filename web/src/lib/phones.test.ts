import { describe, expect, it } from "vitest";
import { phoneState } from "./phones";
describe("Handy-Status am PC", () => {
  it("sagt, ob wirklich ein Handy verbunden ist", () => {
    expect(phoneState([])).toMatchObject({ ok: false, title: "Kein Handy verbunden", to: "/pair" });
    expect(phoneState([{ name: "Pixel", online: false }])).toMatchObject({ ok: false, title: "Wartet auf Handy-App", text: "Öffne die App auf dem Handy – sie verbindet sich von selbst", to: "/devices" });
    expect(phoneState([{ name: "Pixel", online: true }, { name: "iPad" }])).toMatchObject({ ok: true, title: "Handy verbunden", text: "Pixel" });
    expect(phoneState([{ name: "Pixel", online: true }, { name: "iPad", online: true }]).title).toBe("2 Geräte verbunden");
  });
});
