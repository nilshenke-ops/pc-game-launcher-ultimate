import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { decodeGeo, drawScore, geoOptions, geoPool, higherLowerPair, kmBetween, nextCountry, outlineShape, type GeoCountry, type Pt } from "./geo";
import { seeded } from "./minigames";

const all: GeoCountry[] = decodeGeo(JSON.parse(readFileSync(new URL("./geo-data.json", import.meta.url), "utf8")));
const by = (a: string) => all.find((c) => c.a === a)!;

describe("Geografie-Daten", () => {
  it("enthält rund 190 Länder mit Name, Hauptstadt und Umriss", () => {
    expect(all.length).toBeGreaterThan(185);
    for (const c of all) { expect(c.d.length).toBeGreaterThan(1); expect(c.polys.some((p) => p.main)).toBe(true); expect(c.polys[0].pts.length).toBeGreaterThan(3); }
    expect(by("DE").cap).toBe("Berlin"); expect(by("AT").cap).toBe("Wien"); expect(by("JP").cap).toBe("Tokio");
    expect(all.filter((c) => !c.cap).map((c) => c.a)).toEqual([]);
  });
  it("Umrisse liegen an den richtigen Orten", () => {
    const de = by("DE").polys[0].pts; const lng = de.map((p) => p[0]), lat = de.map((p) => p[1]);
    expect(Math.min(...lng)).toBeGreaterThan(5); expect(Math.max(...lng)).toBeLessThan(16); expect(Math.min(...lat)).toBeGreaterThan(46); expect(Math.max(...lat)).toBeLessThan(56);
  });
  it("der Umriss zeigt nur die Hauptlandmasse (ohne Übersee)", () => {
    const fr = outlineShape(by("FR")), us = outlineShape(by("US"));
    expect(fr.w / fr.h).toBeLessThan(1.6); // no Guiana, no Réunion
    expect(us.w / us.h).toBeGreaterThan(1.3); expect(us.w / us.h).toBeLessThan(2.2); // contiguous states, no Hawaii/Alaska stretching it
  });
});

describe("Umriss zeichnen", () => {
  const truth = outlineShape(by("DE"));
  it("der echte Umriss bekommt volle Punkte, egal wo und wie groß gezeichnet", () => {
    const strokes: Pt[][] = truth.rings.map((r) => r.map(([x, y]) => [x * 3 + 40, y * 3 - 12] as Pt));
    const s = drawScore(truth, strokes);
    expect(s.overlap).toBeGreaterThan(0.97); expect(s.points).toBe(100); expect(s.stars).toBe(3);
  });
  it("ein Kreis ist deutlich schlechter als der echte Umriss, nichts gezeichnet gibt null", () => {
    const circle: Pt[] = Array.from({ length: 40 }, (_, i) => [Math.cos((i / 40) * 6.283) * 50, Math.sin((i / 40) * 6.283) * 50]);
    const c = drawScore(truth, [circle]);
    expect(c.points).toBeLessThan(drawScore(truth, truth.rings).points);
    expect(c.stars).toBeLessThan(3);
    expect(drawScore(truth, []).points).toBe(0);
    expect(drawScore(truth, [[[0, 0], [1, 1]]]).stars).toBe(0);
  });
  it("ein anderes Land passt schlechter als das richtige", () => {
    const wrong = drawScore(truth, outlineShape(by("IT")).rings), right = drawScore(truth, outlineShape(by("DE")).rings);
    expect(wrong.overlap).toBeLessThan(right.overlap - 0.3);
  });
});

describe("Fragen", () => {
  it("vier verschiedene Antworten, die richtige ist dabei, meist vom selben Kontinent", () => {
    const rng = seeded(3); let same = 0, n = 0;
    for (let i = 0; i < 100; i++) {
      const a = nextCountry(all, rng, []); const o = geoOptions(all, a, rng);
      expect(o).toHaveLength(4); expect(new Set(o.map((c) => c.a)).size).toBe(4); expect(o.some((c) => c.a === a.a)).toBe(true);
      n += 3; same += o.filter((c) => c.a !== a.a && c.rg === a.rg).length;
    }
    expect(same / n).toBeGreaterThan(0.9);
  });
  it("kleine Regionen funktionieren auch (Ozeanien hat wenige Länder)", () => {
    const pool = geoPool(all, "oc"); const rng = seeded(5);
    for (let i = 0; i < 30; i++) expect(geoOptions(pool, nextCountry(pool, rng, []), rng)).toHaveLength(4);
  });
  it("Höher/Tiefer nimmt zwei verschiedene Länder mit spürbarem Unterschied", () => {
    const rng = seeded(9);
    for (let i = 0; i < 60; i++) { const [a, b] = higherLowerPair(all, "pop", rng); expect(a.a).not.toBe(b.a); expect(Math.abs(a.pop - b.pop) / Math.max(a.pop, b.pop)).toBeGreaterThanOrEqual(0.12); }
  });
  it("Entfernungen stimmen grob (Berlin–Paris ≈ 880 km)", () => { const d = kmBetween([13.4, 52.5], [2.35, 48.85]); expect(d).toBeGreaterThan(850); expect(d).toBeLessThan(910); });
});
