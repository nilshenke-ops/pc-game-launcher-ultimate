import { describe, expect, it } from "vitest";
import { MAPS, cellPos, lMove, lNew } from "./ladders";

describe("ladders", () => {
  it("maps are sane", () => {
    for (const m of MAPS) {
      const starts = [...m.snakes.map((x) => x[0]), ...m.ladders.map((x) => x[0])];
      expect(new Set(starts).size).toBe(starts.length);
      for (const [a, b] of m.snakes) { expect(a).toBeGreaterThan(b); expect(a).toBeLessThan(100); expect(b).toBeGreaterThanOrEqual(1); }
      for (const [a, b] of m.ladders) { expect(b).toBeGreaterThan(a); expect(b).toBeLessThanOrEqual(100); }
      const ends = new Set([...m.snakes.map((x) => x[1]), ...m.ladders.map((x) => x[1])]);
      for (const s of starts) expect(ends.has(s) && s !== 100 ? s : 0).toBe(0); // no chains
    }
  });
  it("numbers the board like a snake", () => {
    expect(cellPos(1)).toEqual({ row: 0, col: 0 });
    expect(cellPos(11)).toEqual({ row: 1, col: 9 });
    expect(cellPos(100)).toEqual({ row: 9, col: 0 });
  });
  it("ladders, snakes, bounce and sixes", () => {
    let s = lNew(2, "classic");
    s = lMove(s, 1); expect(s.pos[0]).toBe(38); expect(s.last?.via).toBe("ladder"); expect(s.turn).toBe(1);
    s = { ...s, pos: [97, 0], turn: 0 }; s = lMove(s, 5); expect(s.pos[0]).toBe(98 === 98 ? 78 : 0); // 102 → bounce to 98 → snake 78
    s = { ...s, pos: [94, 0], turn: 0 }; s = lMove(s, 6); expect(s.over).toBe(true);
    s = lNew(2, "classic"); s = lMove(s, 6); expect(s.turn).toBe(0); expect(s.last?.again).toBe(true);
  });
});
