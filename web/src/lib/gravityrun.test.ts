import { describe, expect, it } from "vitest";
import { GR, grBot, grFlip, grNew, grOver, grSpeed, grStep, grY, type Gr } from "./gravityrun";
let seed = 5; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function bot(s: Gr, sec: number) {
  for (let k = 0; k < sec * 60 && !grOver(s); k++) {
    const p = s.players[0];
    if (p.t < 0 && s.blocks.some((b) => b.side === p.side && b.x > GR.rx && b.x - GR.rx < grSpeed(s.diff, s.time) * 0.3)) grFlip(s, 0);
    grStep(s, 1 / 60);
  }
}
describe("Gravity Run", () => {
  it("flipping moves the runner from floor to ceiling", () => {
    const s = grNew("easy", 1, rng); s.nextX = 1e9; const y0 = grY(s.players[0]); grFlip(s, 0);
    for (let i = 0; i < 20; i++) grStep(s, 0.02);
    expect(s.players[0].side).toBe(1); expect(grY(s.players[0])).toBeLessThan(y0 - 30);
  });
  it("a block on the floor kills a runner on the floor but not on the ceiling", () => {
    const a = grNew("normal", 2, rng); a.nextX = 1e9; a.blocks = [{ x: GR.rx + 22, side: 0, w: 20 }]; grFlip(a, 1);
    for (let i = 0; i < 60; i++) grStep(a, 0.01);
    expect(a.players[0].alive).toBe(false); expect(a.players[1].alive).toBe(true);
  });
  it("gets faster with level and time", () => { expect(grSpeed("extra", 0)).toBeGreaterThan(grSpeed("easy", 0)); expect(grSpeed("easy", 20)).toBeGreaterThan(grSpeed("easy", 0)); });
  it("a careful player survives on easy and normal", () => { for (const d of ["easy", "normal"] as const) { const s = grNew(d, 1, rng); bot(s, 40); expect(s.players[0].alive).toBe(true); } });
});

describe("grBot", () => {
  it("survives 30s on easy and normal", () => {
    for (const d of ["easy", "normal"] as const) {
      let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const s = grNew(d, 1, rng);
      for (let k = 0; k < 120 * 30 && !grOver(s); k++) { grBot(s, 0, rng); grStep(s, 1 / 120); }
      expect(grOver(s)).toBe(false);
    }
  });
});
