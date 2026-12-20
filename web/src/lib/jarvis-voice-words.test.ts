import { describe, expect, it } from "vitest";
import { spokenWords } from "./jarvis-voice";
describe("spokenWords", () => {
  it("liest Einheiten, Abkürzungen und Markdown wie ein Mensch", () => {
    expect(spokenWords("Der Eiffelturm ist **ca. 330 m** hoch.")).toBe("Der Eiffelturm ist circa 330 Meter hoch.");
    expect(spokenWords("z. B. 2,5 km und 16 GB")).toBe("zum Beispiel 2,5 Kilometer und 16 Gigabyte");
    expect(spokenWords("## Titel\n- 3-5 Spiele")).toBe("Titel\n3 bis 5 Spiele");
  });
  it("lässt normale Wörter und Uhrzeiten in Ruhe", () => {
    expect(spokenWords("Anpfiff um 18:30 Uhr in Hamburg")).toBe("Anpfiff um 18:30 Uhr in Hamburg");
  });
});
