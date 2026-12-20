import { describe, expect, it } from "vitest";
import { playAnswer, playIntent, type PlayStat } from "./jarvis-playtime";
import type { LibraryItem } from "./types";

const item = (id: string, name: string) => ({ id, name, kind: "game" } as unknown as LibraryItem);
const items = [item("a", "Minecraft"), item("b", "Elden Ring"), item("c", "Hades")];
const at = (d: number, h: number) => new Date(2026, 11, d, h).toISOString();
const now = new Date(2026, 11, 20, 12).getTime();
const stats: PlayStat[] = [
  { itemId: "a", totalMinutes: 3000, lastPlayed: at(19, 20), sessions: 40 },
  { itemId: "b", totalMinutes: 5400, lastPlayed: at(10, 20), sessions: 25 },
  { itemId: "c", totalMinutes: 45, lastPlayed: at(20, 8), sessions: 1 },
];

describe("playIntent", () => {
  it("erkennt die Fragen", () => {
    expect(playIntent("Was habe ich zuletzt gespielt?")).toEqual({ kind: "last" });
    expect(playIntent("Welche Spiele habe ich zuletzt gezockt")).toEqual({ kind: "last" });
    expect(playIntent("Was ist mein meistgespieltes Spiel?")).toEqual({ kind: "top" });
    expect(playIntent("Wie viel Spielzeit habe ich insgesamt?")).toEqual({ kind: "total" });
    expect(playIntent("Wie lange habe ich Minecraft gespielt?")).toEqual({ kind: "game", game: "minecraft" });
  });
  it("lässt anderes in Ruhe", () => {
    expect(playIntent("Starte Minecraft")).toBeNull();
    expect(playIntent("Wie lange dauert Elden Ring durchzuspielen?")).toBeNull();
    expect(playIntent("Wie viele Spieler hat Fußball")).toBeNull();
  });
});

describe("playAnswer", () => {
  it("zuletzt gespielt – neueste zuerst, mit Zeitangabe", () => {
    const r = playAnswer({ kind: "last" }, items, stats, "cache", now)!;
    expect(r.text).toBe("Zuletzt gespielt: Hades (heute), Minecraft (gestern), Elden Ring (vor 10 Tagen).");
    expect(r.sources[0]).toMatch(/Cloud/);
  });
  it("meistgespielt", () => {
    expect(playAnswer({ kind: "top" }, items, stats, "live", now)!.text).toMatch(/^Am meisten gespielt: Elden Ring \(90 Stunden\), Minecraft \(50 Stunden\), Hades \(45 Minuten\)/);
  });
  it("gesamt und einzelnes Spiel", () => {
    expect(playAnswer({ kind: "total" }, items, stats, "live", now)!.text).toMatch(/3 Spielen|3 Spiele/);
    expect(playAnswer({ kind: "game", game: "minecraft" }, items, stats, "live", now)!.text).toBe("„Minecraft“: 50 Stunden in 40 Sitzungen, zuletzt gestern.");
    expect(playAnswer({ kind: "game", game: "zelda" }, items, stats, "live", now)!.text).toMatch(/keine gemessene Spielzeit/);
  });
  it("ohne Verlauf ehrlich", () => {
    expect(playAnswer({ kind: "last" }, items, [], "cache", now)!.text).toMatch(/noch keinen Spielverlauf/);
  });
});
