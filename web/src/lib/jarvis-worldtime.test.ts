import { describe, expect, it } from "vitest";
import { worldTimeAnswer } from "./jarvis-worldtime";
const now = new Date("2026-01-15T12:00:00Z");
describe("Weltzeit", () => {
  it("Uhrzeit, Unterschied und Umrechnung", () => {
    expect(worldTimeAnswer("Wie spät ist es in Tokio?", now, "Europe/Berlin")?.text).toContain("21:00");
    expect(worldTimeAnswer("Zeitunterschied zu New York", now, "Europe/Berlin")?.text).toContain("6 Stunden hinterher");
    expect(worldTimeAnswer("Wann ist 20 Uhr in Los Angeles bei uns?", now, "Europe/Berlin")?.text).toContain("05:00 Uhr bei dir (am Folgetag)");
    expect(worldTimeAnswer("Wie ist das Wetter", now)).toBeNull();
    expect(worldTimeAnswer("Wie spät ist es?", now)).toBeNull();
  });
});
