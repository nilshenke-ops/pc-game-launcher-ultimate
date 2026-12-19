import { describe, expect, it } from "vitest";
import { HOLES, MG, inPoly, mgBall, mgHoles, mgShoot, mgStep } from "./minigolf";

const run = (h = HOLES[0], b = mgBall(h), max = 20) => { let t = 0, ev = ""; while (b.moving && t < max) { const e = mgStep(b, h, 1 / 60, t); if (e) ev = e; t += 1 / 60; } return ev; };
describe("Minigolf", () => {
  it("every hole has its tee and cup on open ground", () => {
    expect(HOLES.length).toBeGreaterThanOrEqual(18);
    for (const h of HOLES) for (const p of [h.start, h.cup]) {
      expect(inPoly(p, h.outer), h.name).toBe(true);
      expect(h.blocks.some((b) => inPoly(p, b)) || h.water.some((w) => inPoly(p, w)), h.name).toBe(false);
    }
  });
  it("a gentle straight putt sinks on the first hole", () => {
    const h = HOLES[0]; let ok = 0; for (let p = 0.5; p <= 1; p += 0.01) { const b = mgBall(h); mgShoot(b, 0, -1, p); if (run(h, b) === "sink") ok++; } expect(ok).toBeGreaterThan(3);
  });
  it("a hard shot bounces off the walls and stops inside", () => {
    const h = HOLES[0], b = mgBall(h); mgShoot(b, 0.3, -1, 1); run(h, b); expect(b.moving).toBe(false); expect(inPoly([b.x, b.y], h.outer)).toBe(true);
  });
  it("water puts the ball back where it was hit from", () => {
    const h = HOLES.find((x) => x.name === "Brücke")!, b = mgBall(h); b.x = 28; b.y = 150; mgShoot(b, 0, -1, 0.7);
    expect(run(h, b)).toBe("water"); expect([b.x, b.y]).toEqual([28, 150]);
  });
  it("courses split easy and hard", () => { expect(mgHoles("easy").length).toBeGreaterThan(8); expect(mgHoles("hard").length).toBeGreaterThan(8); expect(MG.maxStrokes).toBe(10); });
});
