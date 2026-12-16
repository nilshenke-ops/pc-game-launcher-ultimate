import { describe, expect, it } from "vitest";
import { twDrift, twRate, twTap, twWinner } from "./tugofwar";
describe("Tauziehen", () => {
  it("taps move the knot and decide a winner", () => {
    let p = 0; expect(twTap(p, 0)).toBeLessThan(0); expect(twTap(p, 1)).toBeGreaterThan(0);
    for (let i = 0; i < 40; i++) p = twTap(p, 1); expect(twWinner(p)).toBe(1); expect(twWinner(0)).toBeNull();
  });
  it("levels get faster and the rope drifts back", () => { expect(twRate("extra")).toBeGreaterThan(twRate("easy")); expect(Math.abs(twDrift(0.5, 1))).toBeLessThan(0.5); });
});
