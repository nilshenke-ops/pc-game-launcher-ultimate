import { describe, expect, it } from "vitest";
import { GR, grBot, grFlip, grFrac, grNew, grOver, grSpeed, grStep, grY } from "./gravityrun";
function run(d: "easy" | "normal" | "hard" | "extra", sec: number, seed0: number) {
  let sd = seed0; const rng = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const s = grNew(d, 1, rng);
  for (let k = 0; k < 120 * sec && !grOver(s); k++) { grBot(s, 0, rng); grStep(s, 1 / 120); }
  return s;
}
describe("Gravity Run", () => {
  it("flipping makes the runner fall to the ceiling with acceleration", () => {
    const s = grNew("easy", 1, () => 0.5); s.nextX = 1e9; const y0 = grY(s.players[0]);
    expect(grFlip(s, 0)).toBe(true);
    grStep(s, 0.05); const early = y0 - grY(s.players[0]); grStep(s, 0.05); const later = y0 - grY(s.players[0]) - early;
    expect(later).toBeGreaterThan(early); // accelerates
    for (let i = 0; i < 30; i++) grStep(s, 0.02);
    expect(s.players[0].grounded).toBe(true); expect(grFrac(s.players[0])).toBe(1);
  });
  it("reacts at once: a tap in mid-air reverses the fall immediately", () => {
    const s = grNew("easy", 1, () => 0.5); s.nextX = 1e9; grFlip(s, 0);
    for (let i = 0; i < 6; i++) grStep(s, 0.01);
    expect(s.players[0].grounded).toBe(false); expect(grFlip(s, 0)).toBe(true); expect(s.players[0].g).toBe(1);
    for (let i = 0; i < 40; i++) grStep(s, 0.01);
    expect(s.players[0].grounded).toBe(true); expect(grFrac(s.players[0])).toBe(0);
  });
  it("reaches the other surface in well under a quarter second", () => {
    const s = grNew("easy", 1, () => 0.5); s.nextX = 1e9; grFlip(s, 0); let t = 0;
    while (!s.players[0].grounded && t < 1) { grStep(s, 0.005); t += 0.005; }
    expect(t).toBeLessThan(0.2);
  });
  it("gets much faster and harder over a minute", () => { expect(grSpeed("normal", 60)).toBeGreaterThan(grSpeed("normal", 0) * 2); });
  it("a floor block kills a runner on the floor but not one on the ceiling", () => {
    const a = grNew("normal", 2, () => 0.5); a.nextX = 1e9; a.blocks = [{ x: GR.rx + 22, side: 0, w: 20, h: 24, kind: "block" }]; grFlip(a, 1);
    for (let i = 0; i < 80; i++) grStep(a, 0.01);
    expect(a.players[0].alive).toBe(false); expect(a.players[1].alive).toBe(true);
  });
  it("spikes are lower than blocks but still deadly", () => {
    const a = grNew("normal", 1, () => 0.5); a.nextX = 1e9; a.blocks = [{ x: GR.rx + 10, side: 0, w: 20, h: 14, kind: "spike" }];
    for (let i = 0; i < 60; i++) grStep(a, 0.01);
    expect(a.players[0].alive).toBe(false);
  });
  it("generates every obstacle kind", () => {
    let sd = 3; const rng = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const s = grNew("normal", 1, rng); s.players[0].alive = false; const seen = new Set<string>();
    for (let k = 0; k < 120 * 60; k++) { grStep(s, 1 / 120); s.blocks.forEach((b) => seen.add(b.kind + b.h)); }
    expect([...seen].some((x) => x.startsWith("spike"))).toBe(true); expect([...seen].some((x) => x.startsWith("block"))).toBe(true);
  });
  it("gets faster with level and time", () => { expect(grSpeed("extra", 0)).toBeGreaterThan(grSpeed("easy", 0)); expect(grSpeed("easy", 20)).toBeGreaterThan(grSpeed("easy", 0)); });
  it("the CPU survives 60s on easy and normal for several courses", () => {
    for (const d of ["easy", "normal"] as const) for (const sd of [1, 7, 42]) expect(grOver(run(d, 60, sd))).toBe(false);
  });
});
