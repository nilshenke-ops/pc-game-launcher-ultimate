import { describe, expect, it } from "vitest";
import { emptyInput, Game } from "./game";
import { GRENADES, MOVE, OIL, TIMES } from "./data";

/** Lonely player in the training yard. */
function solo() { const g = new Game({ mode: "train", seed: 3, humans: 1 }), p = g.players.find((q) => !q.bot && !q.dummy)!; for (const q of g.players) if (q !== p) q.alive = false; g.phase = "live"; return { g, p, run: (n: number, inp: Partial<ReturnType<typeof emptyInput>> = {}) => { for (let i = 0; i < n; i++) { p.input = { ...emptyInput(), yaw: p.yaw, ...inp }; g.step(); } } }; }
/** Hold a grenade ready, press, let go; returns speed of the flying thing right after. */
function toss(how: { fire?: boolean; alt?: boolean }) { const { g, p, run } = solo(); p.nades = ["spreng"]; run(80, { slot: 4, nade: "spreng" }); run(8, how); g.nades = []; run(1); const n = g.nades[0]; return Math.hypot(n.vx, n.vy, n.vz); }

describe("nullpegel grenades", () => {
  it("left is far, right is short, both together in between", () => { const far = toss({ fire: true }), short = toss({ alt: true }), mid = toss({ fire: true, alt: true }); expect(far).toBeGreaterThan(mid + 3); expect(mid).toBeGreaterThan(short + 3); });
  it("a jump throw leaves the hand the same way, no matter when exactly the button is let go", () => {
    const out = [2, 5, 9, 14].map((late) => { const { g, p, run } = solo(); p.nades = ["spreng"]; run(80, { slot: 4, nade: "spreng" }); run(8, { fire: true }); run(late, { fire: true, jump: true }); expect(p.onGround).toBe(false); const y0 = p.jumpY; g.throwNade(p, "spreng", 1); const n = g.nades[g.nades.length - 1]; return [n.y - y0, n.vy]; });
    for (const [y, v] of out) { expect(y).toBeCloseTo(out[0][0], 5); expect(v).toBeCloseTo(out[0][1], 5); }
    const { g, p, run } = solo(); p.nades = ["spreng"]; run(4); g.throwNade(p, "spreng", 1); expect(out[0][1]).toBeGreaterThan(g.nades[0].vy + 2); expect(out[0][0]).toBeGreaterThan(MOVE.eye);
  });
  it("burning oil costs what the own side pays, also when it goes back", () => {
    const g = new Game({ mode: "match", seed: 5, humans: 0 }); for (const side of [0, 1] as const) { const p = g.players.find((q) => g.side(q) === side)!; p.money = 5000; p.nades = []; expect(g.buy(p, "brand")).toBe(true); expect(p.money).toBe(5000 - OIL[side].price); expect(g.sell(p, "brand")).toBe(true); expect(p.money).toBe(5000); }
    expect(OIL[1].price).toBeLessThan(OIL[0].price);
  });
  it("a bullet drills a hole into smoke that closes quickly, an explosion one that lasts about two seconds", () => {
    const { g, p, run } = solo(); p.nades = ["nebel"]; g.throwNade(p, "nebel", 0.33); run(64 * 4); const c = g.clouds.find((k) => k.kind === "nebel")!; expect(c.cells.length).toBeGreaterThan(60); expect(c.end - g.time).toBeLessThan(GRENADES.nebel.duration);
    g.tearSmoke(c.x - 6, c.y + 1, c.z, 1, 0, 0, 12); const shot = g.smokeHoles.size; expect(shot).toBeGreaterThan(2); run(Math.ceil(0.6 / TIMES.tick)); expect(g.smokeHoles.size).toBe(0);
    g.ripSmoke(c.x, c.y + 1, c.z); expect(g.smokeHoles.size).toBeGreaterThan(shot * 3); run(Math.ceil(1.6 / TIMES.tick)); expect(g.smokeHoles.size).toBeGreaterThan(0); run(Math.ceil(0.4 / TIMES.tick)); expect(g.smokeHoles.size).toBe(0);
  });
});
