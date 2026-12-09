import { describe, expect, it } from "vitest";
import { CATEGORIES, calc, clock, convert, downloadSeconds, fmtDuration, makePassword, makeTeams, rollDice, shortcutMatches, SHORTCUTS } from "./tools-logic";

describe("Rechner", () => {
  it("versteht das echte Minuszeichen", () => { expect(calc("10−4×2")).toBe(2); });
  it("rechnet Punkt vor Strich, Klammern, Potenz, Prozent", () => {
    expect(calc("2+3*4")).toBe(14); expect(calc("(2+3)*4")).toBe(20); expect(calc("2^3^2")).toBe(512); expect(calc("50%")).toBe(0.5); expect(calc("-2*-3")).toBe(6);
    expect(calc("1,5+1,5")).toBe(3); expect(calc("10/4")).toBe(2.5);
  });
  it("lehnt alles ab, was keine saubere Rechnung ist (kein eval)", () => {
    for (const bad of ["", "2+", "alert(1)", "2**3x", "(2", "1/0", "2 2", "constructor", "1;2"]) expect(calc(bad)).toBeNull();
  });
});
describe("Umrechner", () => {
  const c = (id: string) => CATEGORIES.find((x) => x.id === id)!;
  it("Länge, Daten, Temperatur", () => {
    expect(convert(c("len"), "km", "m", 2)).toBe(2000);
    expect(convert(c("data"), "GB", "MB", 1.5)).toBe(1500);
    expect(convert(c("data"), "GiB", "MiB", 1)).toBe(1024);
    expect(convert(c("temp"), "C", "F", 100)).toBe(212); expect(convert(c("temp"), "K", "C", 273.15)).toBeCloseTo(0);
    expect(convert(c("len"), "x", "m", 1)).toBeNull();
  });
});
describe("Download-Zeit", () => {
  it("50 GB bei 100 Mbit/s", () => { expect(downloadSeconds(50, 100)).toBe(4000); expect(fmtDuration(4000)).toBe("1 h 6 min"); });
  it("ungültige Werte", () => { expect(downloadSeconds(0, 100)).toBeNull(); expect(downloadSeconds(5, -1)).toBeNull(); });
  it("clock", () => { expect(clock(65)).toBe("01:05"); expect(clock(-3)).toBe("00:00"); });
});
describe("Zufall", () => {
  it("Teams sind fast gleich groß und enthalten alle genau einmal", () => {
    const t = makeTeams(["a", "b", "c", "d", "e", " ", "f", "g"], 3);
    expect(t.map((x) => x.length).sort()).toEqual([2, 2, 3]); expect(t.flat().sort()).toEqual(["a", "b", "c", "d", "e", "f", "g"]);
  });
  it("Passwort hat die Länge und von jeder gewählten Art ein Zeichen", () => {
    for (let i = 0; i < 20; i++) { const p = makePassword(12, ["lower", "upper", "digits", "symbols"]); expect(p).toHaveLength(12); expect(p).toMatch(/[a-z]/); expect(p).toMatch(/[A-Z]/); expect(p).toMatch(/[2-9]/); expect(p).toMatch(/[!@#$%&*?+\-=_]/); }
  });
  it("Würfel liegen im Bereich", () => { for (const v of rollDice(6, 50)) expect(v >= 1 && v <= 6).toBe(true); expect(rollDice(20, 100)).toHaveLength(20); });
});
describe("Tastenkürzel", () => {
  it("Suche findet nach Taste und Wirkung", () => { expect(SHORTCUTS.filter((s) => shortcutMatches(s, "game bar")).length).toBeGreaterThan(0); expect(SHORTCUTS.filter((s) => shortcutMatches(s, "ctrl + shift + esc"))).toHaveLength(1); });
});
