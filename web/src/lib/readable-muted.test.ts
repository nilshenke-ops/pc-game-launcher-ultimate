import { describe, expect, it } from "vitest";
import { contrast, mix, readableMuted } from "./prefs-core";

describe("Lesbare Zweitschrift", () => {
  it("lässt ein normales dunkles Theme unverändert", () => {
    expect(readableMuted("#93a0b8", "#e8edf7", "#10131f")).toBe("#93a0b8");
  });
  it("hellt die Farbe nur so weit auf, dass sie auf hellerem Grund lesbar ist (mindestens 4,5 : 1)", () => {
    const bg = "#5a5a96";                                          // Lavendel-Glas mit hellen Blasen
    expect(contrast("#93a0b8", bg)).toBeLessThan(4.5);
    const c = readableMuted("#93a0b8", "#e8edf7", bg);
    expect(c).not.toBe("#93a0b8");
    expect(contrast(c, bg)).toBeGreaterThanOrEqual(4.5);
  });
  it("geht nie über 90 % zur Haupt-Textfarbe, auch wenn der Grund zu hell für jede Zweitschrift ist", () => {
    expect(readableMuted("#93a0b8", "#e8edf7", "#c9c9e8")).toBe(mix("#93a0b8", "#e8edf7", 0.9));
  });
  it("Hellmodus: die dunkle Zweitschrift bleibt auf hellem Grund", () => {
    expect(readableMuted("#475569", "#0f172a", "#f4f5fb")).toBe("#475569");
  });
});
