import { beforeEach, describe, expect, it, vi } from "vitest";
const store = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
import { PIPER_VOICES, piperHave, piperReady, piperVoice, setPiperVoice } from "./voice-piper";

describe("Lokale Stimme (Piper)", () => {
  beforeEach(() => store.clear());
  it("wählt Thorsten als Standard und merkt sich die Wahl", () => {
    expect(piperVoice()).toBe("de_DE-thorsten-medium");
    setPiperVoice("de_DE-kerstin-low"); expect(piperVoice()).toBe("de_DE-kerstin-low");
    setPiperVoice("quatsch"); expect(piperVoice()).toBe("de_DE-thorsten-medium");
  });
  it("gilt erst als bereit, wenn die gewählte Stimme geladen wurde", () => {
    expect(piperReady()).toBe(false);
    store.set("pgl.piper", JSON.stringify({ have: ["de_DE-kerstin-low"] })); expect(piperReady()).toBe(false);
    store.set("pgl.piper", JSON.stringify({ voice: "de_DE-kerstin-low", have: ["de_DE-kerstin-low"] })); expect(piperReady()).toBe(true);
    expect(piperHave()).toEqual(["de_DE-kerstin-low"]);
  });
  it("alle angebotenen Stimmen sind deutsche Piper-Stimmen", () => { for (const v of PIPER_VOICES) expect(v.id).toMatch(/^de_DE-/); });
});
