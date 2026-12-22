import { describe, expect, it } from "vitest";
import { seeded } from "./minigames";
import { loadGeo } from "./geo";
import { areaBounds, areaCountries, areaMax, km, loadWelt, nearLng, panoUrl, pickPlaces, placeId, validWelt, weltPoints, wrapLng } from "./welt";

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
    expect(validWelt({ a: "next", r: 9 })).toBe(false); expect(validWelt(null)).toBe(false);
  });
});
