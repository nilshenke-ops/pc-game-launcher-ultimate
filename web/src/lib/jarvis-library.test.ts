import { describe, expect, it } from "vitest";
import { libAnswer, libIntent } from "./jarvis-library";
import type { LibraryItem } from "./types";

const g = (id: string, name: string, extra: Partial<LibraryItem> = {}) => ({ id, name, kind: "game", source: "steam", favorite: false, ...extra } as unknown as LibraryItem);
const items = [g("a", "Minecraft", { favorite: true, rating: 5 }), g("b", "Elden Ring", { source: "epic", rating: 4 }), g("c", "Hades", { favorite: true }), g("d", "Doppelt", { duplicateOf: "a" }), { id: "p", name: "Discord", kind: "program", source: "exe", favorite: false } as unknown as LibraryItem];
const stats = [{ itemId: "a", totalMinutes: 60, lastPlayed: "", sessions: 1 }];

describe("libIntent", () => {
  it("erkennt", () => {
    expect(libIntent("Ist mein PC an?")).toEqual({ kind: "pc" });
    expect(libIntent("Ist mein PC online")).toEqual({ kind: "pc" });
    expect(libIntent("Wie viele Spiele habe ich?")).toEqual({ kind: "count" });
    expect(libIntent("Was sind meine Favoriten?")).toEqual({ kind: "favorites" });
    expect(libIntent("Welche Spiele habe ich noch nie gespielt?")).toEqual({ kind: "unplayed" });
    expect(libIntent("Welche Spiele habe ich auf Steam?")).toEqual({ kind: "source", source: "steam" });
    expect(libIntent("Was sind meine am besten bewerteten Spiele")).toEqual({ kind: "rated" });
  });
  it("lässt anderes in Ruhe", () => {
    expect(libIntent("Starte Steam")).toBeNull();
    expect(libIntent("Ist Steam down?")).toBeNull();
    expect(libIntent("Wie viele Spieler hat Fortnite")).toBeNull();
  });
});

describe("libAnswer", () => {
  it("zählt ohne Duplikate", () => { expect(libAnswer({ kind: "count" }, items, stats, "live").text).toBe("Bibliothek: 3 Spiele (davon 2 Favoriten), außerdem 1 Apps."); });
  it("Favoriten, nie gespielt, Quelle, Bewertung", () => {
    expect(libAnswer({ kind: "favorites" }, items, stats, "live").text).toBe("Deine Favoriten (2): Minecraft, Hades.");
    expect(libAnswer({ kind: "unplayed" }, items, stats, "cache").text).toBe("Noch nie gespielt (2): Elden Ring, Hades.");
    expect(libAnswer({ kind: "source", source: "epic" }, items, stats, "live").text).toBe("Spiele auf Epic (1): Elden Ring.");
    expect(libAnswer({ kind: "rated" }, items, stats, "live").text).toBe("Am besten bewertet: Minecraft (5/5), Elden Ring (4/5).");
  });
  it("ohne Verlauf ehrlich bei „nie gespielt“", () => { expect(libAnswer({ kind: "unplayed" }, items, [], "cache").text).toMatch(/Ohne Spielverlauf/); });
});
