import { describe, expect, it } from "vitest";
import { aimStats, bestStreak, contrast, dayKey, fmtOffsetDiff, harmony, hexToRgb, hslToRgb, rate, reactionRating, rgbToHex, rgbToHsl, sparkPoints, streak, weatherInfo, zoneOffset, zoneParts } from "./apps-logic";

describe("Apps-Logik", () => {
  it("übersetzt Wettercodes", () => {
    expect(weatherInfo(0).sky).toBe("clear");
    expect(weatherInfo(63).label).toBe("Regen");
    expect(weatherInfo(81).label).toBe("Regenschauer");
    expect(weatherInfo(75).sky).toBe("snow");
    expect(weatherInfo(96).sky).toBe("storm");
  });
  it("skaliert Sparkline-Punkte", () => {
    expect(sparkPoints([0, 10], 100, 20, 0)).toBe("0.0,20.0 100.0,0.0");
    expect(sparkPoints([], 10, 10)).toBe("");
  });
  it("rechnet Zeitzonen", () => {
    const winter = new Date(Date.UTC(2026, 0, 15, 12, 0, 0));
    expect(zoneOffset(winter, "Europe/Berlin")).toBe(60);
    expect(zoneOffset(winter, "Asia/Kolkata")).toBe(330);
    expect(zoneParts(winter, "Asia/Tokyo").h).toBe(21);
    expect(fmtOffsetDiff(330 - 60)).toBe("+4:30 h");
    expect(fmtOffsetDiff(-360)).toBe("−6 h");
    expect(fmtOffsetDiff(0)).toBe("gleiche Zeit");
  });
  it("zählt Serien bei Gewohnheiten", () => {
    const today = new Date(2026, 11, 10);
    const done = ["2026-12-07", "2026-12-08", "2026-12-09"];
    expect(streak(done, today)).toBe(3); // today not done yet: the streak still counts
    expect(streak([...done, "2026-12-10"], today)).toBe(4);
    expect(streak(["2026-12-05"], today)).toBe(0);
    expect(bestStreak(["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-05"])).toBe(3);
    expect(rate(["2026-12-10", "2026-12-09"], today, 10)).toBeCloseTo(0.2);
    expect(dayKey(new Date(2026, 0, 3))).toBe("2026-01-03");
  });
  it("wandelt Farben um", () => {
    expect(hexToRgb("#f80")).toEqual({ r: 255, g: 136, b: 0 });
    expect(hexToRgb("nope")).toBeNull();
    expect(rgbToHex({ r: 255, g: 136, b: 0 })).toBe("#ff8800");
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, l: 50 });
    expect(hslToRgb(120, 100, 50)).toEqual({ r: 0, g: 255, b: 0 });
    expect(contrast({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21);
    expect(harmony("#ff0000", "komplementär")[3]).toBe("#00ffff");
    expect(harmony("#ff0000", "analog")).toHaveLength(5);
  });
  it("bewertet den Aim-Trainer", () => {
    expect(aimStats({ hits: 10, misses: 0, times: [300, 300] })).toEqual({ accuracy: 1, avgMs: 300, score: 970 });
    expect(aimStats({ hits: 0, misses: 0, times: [] }).score).toBe(0);
    expect(reactionRating(170)).toBe("Profi-Niveau");
    expect(reactionRating(400)).toBe("Da geht noch was");
  });
});
