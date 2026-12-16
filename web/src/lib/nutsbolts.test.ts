import { describe, expect, it } from "vitest";
import { NB_CAP, nbCanMove, nbDone, nbGenerate, nbHint, nbMove, nbParams, nbStuck } from "./nutsbolts";

let seed = 3; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
describe("Schrauben-Sortierer", () => {
  it("only moves onto the same colour or an empty bolt", () => {
    const b = [[1, 2], [2], [3], []];
    expect(nbCanMove(b, 0, 1)).toBe(true);
    expect(nbCanMove(b, 0, 2)).toBe(false);
    expect(nbCanMove(b, 0, 3)).toBe(true);
    expect(nbCanMove(b, 0, 0)).toBe(false);
    expect(nbMove(b, 0, 1)).toEqual([[1], [2, 2], [3], []]);
  });
  it("respects the bolt capacity", () => {
    expect(nbCanMove([[1], [1, 1, 1, 1]], 0, 1)).toBe(false);
    expect(NB_CAP).toBe(4);
  });
  it("generates levels with the right amount of nuts, unsolved at the start", () => {
    for (const d of ["easy", "normal", "hard", "extra"] as const) {
      const b = nbGenerate(d, 2, rng), p = nbParams(d, 2);
      expect(b).toHaveLength(p.colors + p.empty);
      expect(b.flat()).toHaveLength(p.colors * NB_CAP);
      expect(nbDone(b)).toBe(false);
    }
  });
  it("every generated level can be solved with the hint", () => {
    for (const d of ["easy", "normal", "hard"] as const) {
      let b = nbGenerate(d, 1, rng), steps = 0;
      while (!nbDone(b) && steps++ < 200) { const h = nbHint(b); expect(h).not.toBeNull(); b = nbMove(b, h![0], h![1]); }
      expect(nbDone(b)).toBe(true);
    }
  });
  it("detects a dead end", () => { expect(nbStuck([[1, 2, 3, 4], [2, 3, 4, 1], [3, 4, 1, 2]])).toBe(true); });
});
