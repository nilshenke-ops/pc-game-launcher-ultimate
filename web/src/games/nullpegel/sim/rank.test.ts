import { describe, expect, it } from "vitest";
import { autoStep, chooser, cleanDraft, drawnMap, newDraft, pickMap, pickSide, sideOf, turn } from "./draft";
import { RANKED } from "./map";
import { change, chance, stepName, stepOf, worth, botRating } from "./rank";
import { rng } from "./game";
import { RATING } from "./data";

describe("map choice", () => {
  it("one, two, two, one: then the lot, and the other team takes the side", () => {
    for (let seed = 1; seed < 40; seed++) {
      const r = rng(seed); let d = newDraft(r); const a = d.lead, b = 1 - a; expect(turn(d)).toBe(a);
      expect(pickMap(d, b, "siel", r)).toBeNull(); d = pickMap(d, a, "siel", r)!; expect(turn(d)).toBe(b); expect(pickMap(d, b, "siel", r)).toBeNull(); expect(pickMap(d, b, "kurhaus", r)).toBeNull();
      d = pickMap(d, b, "werft", r)!; expect(turn(d)).toBe(b); d = pickMap(d, b, "zeche", r)!; expect(turn(d)).toBe(a); expect(pickSide(d, a, 0)).toBeNull(); d = pickMap(d, a, "speicher", r)!;
      const own = d.picks.find((p) => p.map === drawnMap(d))!.team; expect(chooser(d)).toBe(1 - own); expect(turn(d)).toBe(1 - own); expect(pickSide(d, own, 1)).toBeNull(); expect(cleanDraft(JSON.parse(JSON.stringify(d)))).toEqual(d);
      d = pickSide(d, chooser(d), 1)!; expect(turn(d)).toBe(-1); expect(sideOf(d, chooser(d))).toBe(1); expect(sideOf(d, own)).toBe(0); expect(pickMap(d, a, "plattform", r)).toBeNull();
    }
  });
  it("bots and the clock finish it, every map comes up, nonsense is refused", () => {
    const seen = new Set<string>(); for (let s = 1; s < 200; s++) { const r = rng(s); let d = newDraft(r); for (let i = 0; i < 5; i++) d = autoStep(d, r); expect(turn(d)).toBe(-1); expect(new Set(d.picks.map((p) => p.map)).size).toBe(4); seen.add(drawnMap(d)!); } expect(seen.size).toBe(RANKED.length);
    for (const x of [null, {}, { lead: 0, picks: [{ map: "siel", team: 0 }], drawn: 0, side: null }, { lead: 0, picks: [{ map: "kurhaus", team: 0 }], drawn: -1, side: null }, { lead: 3, picks: [], drawn: -1, side: null }]) expect(cleanDraft(x)).toBeNull();
  });
});
describe("ratings", () => {
  it("beating stronger ones gives more, losing to weaker ones costs more, nobody falls below zero", () => {
    for (const l of ["prem", "comp"] as const) { const m = RATING[l].start * 2, hi = m + RATING[l].spread / 2, lo = m - RATING[l].spread / 2; expect(change(m, hi, 1, 20, l)).toBeGreaterThan(change(m, lo, 1, 20, l)); expect(change(m, lo, 0, 20, l)).toBeLessThan(change(m, hi, 0, 20, l)); expect(change(m, m, 0.5, 20, l)).toBe(0); expect(change(m, m, 1, 0, l)).toBe(2 * change(m, m, 1, 20, l)); expect(change(5, m, 0, 0, l)).toBeGreaterThanOrEqual(-5); expect(chance(m, hi, l) + chance(hi, m, l)).toBeCloseTo(1); }
  });
  it("somebody who wins 60 % against a level settles near it", () => {
    for (const l of ["prem", "comp"] as const) for (const lvl of ["leicht", "normal", "schwer", "experte"] as const) { const r = rng(7), foe = botRating(lvl, l); let v: number = RATING[l].start, sum = 0; for (let n = 0; n < 600; n++) { v += change(v, foe, r() < 0.6 ? 1 : 0, n, l); if (n >= 200) sum += v; } const want = foe + RATING[l].spread * Math.log10(1.5); expect(Math.abs(sum / 400 - want)).toBeLessThan(RATING[l].spread * 0.12); }
  });
  it("18 steps with names, and 1.00 for the average", () => {
    expect(stepOf(0)).toBe(1); expect(stepOf(1799)).toBe(18); expect(stepOf(9999)).toBe(18); expect(new Set(Array.from({ length: 18 }, (_, i) => stepName(i + 1))).size).toBe(18);
    const A = RATING.mean; expect(worth({ rounds: 1000, kills: A.kills * 1000, deaths: (1 - A.alive) * 1000, dmg: A.dmg * 1000, use: A.use * 1000 })).toBe(1); expect(worth({ rounds: 0, kills: 0, deaths: 0, dmg: 0, use: 0 })).toBe(0);
  });
});
