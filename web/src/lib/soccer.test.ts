import { describe, expect, it } from "vitest";
import { SO, soCpu, soNew, soStep, type SoIn } from "./soccer";
const idle: SoIn = { left: false, right: false, jump: false };
describe("Kopfball-Fußball", () => {
  it("the ball falls and bounces on the ground", () => {
    const s = soNew("normal"); s.p[0].x = 5; s.p[1].x = 195; for (let i = 0; i < 300; i++) soStep(s, [idle, idle], 1 / 120);
    expect(s.ball.y).toBeLessThanOrEqual(SO.ground - SO.br + 0.01);
  });
  it("counts a goal into the right goal and pauses", () => {
    const s = soNew("normal"); s.ball = { x: SO.w + 6, y: 90, vx: 50, vy: 0 };
    expect(soStep(s, [idle, idle], 0.01).goal).toBe(0); expect(s.score).toEqual([1, 0]); expect(s.pause).toBeGreaterThan(0);
  });
  it("bounces off the crossbar side above the goal", () => {
    const s = soNew("normal"); s.ball = { x: 3, y: 20, vx: -80, vy: 0 }; soStep(s, [idle, idle], 0.01);
    expect(s.ball.vx).toBeGreaterThan(0); expect(s.score).toEqual([0, 0]);
  });
  it("a head kicks the ball away", () => {
    const s = soNew("normal"); s.ball = { x: s.p[0].x + 10, y: s.p[0].y - 2, vx: 0, vy: 0 }; const r = soStep(s, [idle, idle], 0.01);
    expect(r.touch).toBe(true); expect(s.ball.vx).toBeGreaterThan(50);
  });
  it("jumping works and the computer chases the ball", () => {
    const s = soNew("hard"); soStep(s, [{ ...idle, jump: true }, idle], 0.02); expect(s.p[0].vy).toBeLessThan(0);
    s.ball.x = 130; s.ball.vx = 0; expect(soCpu(s).left).toBe(true);
  });
});
