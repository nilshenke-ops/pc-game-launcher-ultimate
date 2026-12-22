import { describe, expect, it } from "vitest";
import { seeded } from "./minigames";
import { loadGeo } from "./geo";
import { DUEL_HP, areaBounds, areaCountries, areaMax, challengeCode, dailyPlaces, duelFactor, duelState, km, openGuessrCode, openGuessrUrl, readChallenge, loadWelt, nearLng, panoUrl, pickPlaces, placeId, validWelt, weltPoints, wrapLng } from "./welt";

describe("Welt-Raten", () => {
  it("has valid places in many countries, every one with a name", async () => {
    const d = await loadWelt(), geo = await loadGeo(), all = Object.values(d).flatMap((c) => c.places);
    expect(Object.keys(d).length).toBeGreaterThan(100); expect(all.length).toBeGreaterThan(8000);
    for (const p of all) expect(Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180 && p[2] >= 0 && p[2] < 360, placeId(p)).toBe(true);
    const named = new Set(geo.map((c) => c.a));
    // territories without an outline of their own (Hong Kong, Greenland …) get their name from the browser and are not asked in the streak
    const names = new Intl.DisplayNames(["de"], { type: "region" });
    expect(Object.keys(d).filter((c) => !named.has(c) && names.of(c) === c)).toEqual([]);
    expect(d.DE.places.length).toBeGreaterThan(100);
  });
  it("picks different places from the area, unseen ones first", async () => {
    const d = await loadWelt(), geo = await loadGeo();
    const eu = areaCountries(d, geo, "eu"); expect(eu).toContain("DE"); expect(eu).not.toContain("US");
    const a = pickPlaces(d, ["DE"], 5, seeded(1)), seen = new Set(a.map(placeId)), b = pickPlaces(d, ["DE"], 5, seeded(1), seen);
    expect(new Set(a.map(placeId)).size).toBe(5); expect(a.every((p) => p[3] === "DE")).toBe(true);
    expect(b.some((p) => seen.has(placeId(p)))).toBe(false);
    expect(areaCountries(d, geo, "DE")).toEqual(["DE"]);
    for (const x of ["all", "eu", "as", "af", "na", "sa", "oc", "DE"]) { const [[s, w], [n, e]] = areaBounds(d, x); expect(s < n && w < e, x).toBe(true); }
  });
  it("gives points like WorldGuessr", async () => {
    expect(weltPoints(0, 20000)).toBe(5000); expect(weltPoints(2000, 20000)).toBe(1839); expect(weltPoints(20000, 20000)).toBe(0);
    expect(weltPoints(200, areaMax(await loadWelt(), "DE"))).toBeLessThan(weltPoints(200, 20000)); // smaller area, stricter
    expect(km([52.52, 13.405], [48.137, 11.575])).toBeCloseTo(504, -1);
  });
  it("handles the date line", () => { expect(wrapLng(190)).toBe(-170); expect(wrapLng(-190)).toBe(170); expect(nearLng(-170, 175)).toBe(190); });
  it("builds the Google address and refuses broken messages", () => {
    expect(panoUrl([1.5, -2.25, 90, "GH"], "de")).toContain("!1d1.5!2d-2.25!3f90");
    const places = Array(5).fill([1, 2, 3, "DE"]), cfg = { area: "all", max: 20000, secs: 60, still: false };
    expect(validWelt({ a: "start", places, cfg })).toBe(true);
    expect(validWelt({ a: "start", places: places.slice(1), cfg })).toBe(false);
    expect(validWelt({ a: "start", places: [...places.slice(1), ["1!x", 2, 3, "DE"]], cfg })).toBe(false);
    expect(validWelt({ a: "guess", r: 1, g: null })).toBe(true); expect(validWelt({ a: "guess", r: 1, g: [99, 0] })).toBe(false);
    expect(validWelt({ a: "next", r: 11 })).toBe(false);
    expect(validWelt({ a: "start", places, cfg: { ...cfg, duel: true } })).toBe(false); expect(validWelt({ a: "start", places: [...places, ...places], cfg: { ...cfg, duel: true } })).toBe(true); expect(validWelt(null)).toBe(false);
  });
  it("has the same daily places for everybody, other ones the next day", async () => {
    const d = await loadWelt(), a = dailyPlaces(d, "2026-12-22");
    expect(dailyPlaces(d, "2026-12-22")).toEqual(a); expect(dailyPlaces(d, "2026-12-23")).not.toEqual(a); expect(new Set(a.map(placeId)).size).toBe(5);
  });
  it("counts a duel: the difference to the best guess hurts, later rounds more", () => {
    expect(duelState([], [0, 1])).toMatchObject({ hp: { 0: DUEL_HP, 1: DUEL_HP }, over: false });
    expect(duelState([{ 0: 5000, 1: 3000 }], [0, 1])).toEqual({ hp: { 0: 6000, 1: 4000 }, hit: { 0: 0, 1: 2000 }, over: false });
    expect(duelFactor(2)).toBe(1); expect(duelFactor(4)).toBe(2);
    const end = duelState([{ 0: 5000, 1: 0 }, { 0: 5000 }], [0, 1]); // no answer = 0 points
    expect(end).toEqual({ hp: { 0: 6000, 1: 0 }, hit: { 0: 0, 1: 1000 }, over: true });
    // whoever is out no longer sets the pace for the others
    expect(duelState([{ 0: 5000, 1: 4000, 2: 0 }, { 0: 5000, 1: 4000, 2: 0 }, { 0: 1000, 1: 1000, 2: 5000 }], [0, 1, 2]).hp).toEqual({ 0: 6000, 1: 4000, 2: 0 });
    expect(duelState(Array(10).fill({ 0: 10, 1: 10 }), [0, 1]).over).toBe(true);
  });
  it("packs a challenge into a link and refuses broken ones", async () => {
    const d = await loadWelt(), c = { places: pickPlaces(d, ["DE"], 5, seeded(3)), cfg: { area: "DE", max: areaMax(d, "DE"), secs: 60, still: true }, pts: 12345, name: "Nils_P" };
    const code = challengeCode(d, c); expect(readChallenge(d, code)).toEqual(c); expect(code.length).toBeLessThan(80);
    for (const x of ["", "abc", `1${code}`, code.replace("_DE_", "_XX_"), code.replace(/-[^-_]+_/, "_")]) expect(readChallenge(d, x), x).toBeNull();
  });
  it("reads OpenGuessr codes from what people paste", () => {
    for (const x of ["5kxgy9", "5KX-GY9", " https://openguessr.com/?join=5KXGY9 "]) expect(openGuessrCode(x)).toBe("5KXGY9");
    expect(openGuessrUrl("5KXGY9")).toBe("https://openguessr.com/?join=5KXGY9"); expect(openGuessrUrl("5K")).toBe("https://openguessr.com/");
  });
});
