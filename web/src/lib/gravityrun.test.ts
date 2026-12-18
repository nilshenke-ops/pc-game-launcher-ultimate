import { describe, expect, it } from "vitest";
import { GR, grBot, grFlip, grFrac, grNew, grOver, grSpeed, grStep, type Gr, type GrSkill } from "./gravityrun";
function run(d: "easy" | "normal" | "hard" | "extra", sec: number, seed0: number, players: 1 | 2 | 3 | 4 = 1) {
  let sd = seed0; const rng = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const s = grNew(d, players, rng);
  for (let k = 0; k < 120 * sec && !(players === 1 ? grOver(s) : s.players.every((p) => !p.alive)); k++) { for (let i = 0; i < players; i++) grBot(s, i, rng); grStep(s, 1 / 120); }
  return s;
}
const empty = (n: 1 | 2 | 3 | 4 = 1): Gr => { const s = grNew("normal", n, () => 0.5); s.nextX = 1e9; return s; };
describe("Gravity Run", () => {
  it("a tap reverses gravity and the runner reaches the ceiling quickly, but cannot be flipped again in mid-air", () => {
    const s = empty(); grFlip(s, 0); let t = 0; while (!s.players[0].grounded && t < 1) { grStep(s, 0.005); t += 0.005; }
    expect(t).toBeLessThan(0.22); expect(grFrac(s.players[0])).toBe(1);
    grFlip(s, 0); for (let i = 0; i < 6; i++) grStep(s, 0.01);
    expect(s.players[0].grounded).toBe(false); expect(grFlip(s, 0)).toBe(false); expect(s.players[0].g).toBe(1);
  });
  it("a block is solid: the runner stops at its face, is pushed out of the picture and dies there – but does not die from the touch", () => {
    const s = empty(); s.obs = [{ x: s.players[0].x + 20, w: 20, h: 30, side: 0, kind: "block" }];
    for (let i = 0; i < 40; i++) grStep(s, 0.01);
    expect(s.players[0].alive).toBe(true); expect(s.players[0].stuck).toBe(true); expect(s.players[0].x).toBeLessThan(s.obs[0].x);
    for (let i = 0; i < 400; i++) grStep(s, 0.01);
    expect(s.players[0].alive).toBe(false); expect(s.players[0].why).toBe("edge");
  });
  it("you can run over a block by landing on top of it", () => {
    const s = empty(); const p = s.players[0]; p.y = 30; p.vy = 0; s.obs = [{ x: p.x - 10, w: 50, h: 30, side: 0, kind: "block" }];
    for (let i = 0; i < 30; i++) grStep(s, 0.01);
    expect(p.alive).toBe(true); expect(p.grounded).toBe(true); expect(p.y).toBeLessThan(GR.floor - 30);
  });
  it("spikes kill, a floor hole kills a runner on the floor but not one on the ceiling", () => {
    const a = empty(); a.obs = [{ x: a.players[0].x + 10, w: 20, h: 12, side: 0, kind: "spike" }]; for (let i = 0; i < 60; i++) grStep(a, 0.01);
    expect(a.players[0].alive).toBe(false); expect(a.players[0].why).toBe("spike");
    const b = empty(2); b.obs = [{ x: b.players[0].x + 5, w: 40, h: 0, side: 0, kind: "hole" }]; grFlip(b, 1);
    for (let i = 0; i < 80; i++) grStep(b, 0.01);
    expect(b.players[0].alive).toBe(false); expect(b.players[0].why).toBe("hole"); expect(b.players[1].alive).toBe(true);
  });
  it("the camera follows the front-most runner", () => {
    const s = empty(2); s.players[0].x += 80; for (let i = 0; i < 20; i++) grStep(s, 0.01);
    expect(s.cam).toBeGreaterThan(s.players[0].x - GR.rx - 5);
  });
  it("gets much faster over a minute", () => { expect(grSpeed("normal", 60)).toBeGreaterThan(grSpeed("normal", 0) * 2); });
  it("generates every obstacle kind", () => {
    let sd = 3; const rng = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); const s = grNew("normal", 1, rng); const seen = new Set<string>();
    for (let k = 0; k < 120 * 80; k++) { s.players[0].alive = true; s.players[0].x = s.cam + GR.rx; s.players[0].y = 78; grStep(s, 1 / 120); s.obs.forEach((o) => seen.add(o.kind)); }
    expect([...seen].sort()).toEqual(["block", "hole", "mace", "saw", "spike"]);
  });
  it("it keeps getting faster the longer a run lasts", () => {
    expect(grSpeed("normal", 30)).toBeGreaterThan(grSpeed("normal", 10));
    expect(grSpeed("normal", 90)).toBeGreaterThan(grSpeed("normal", 45));
    expect(grSpeed("normal", 120)).toBeGreaterThan(grSpeed("normal", 80));
  });
  it("the CPU survives 60s on easy and normal over several courses, alone and as a pack", () => {
    for (const d of ["easy", "normal"] as const) for (const sd of [1, 7, 42, 99]) expect(grOver(run(d, 60, sd))).toBe(false);
    expect(run("normal", 40, 5, 4).players.some((p) => p.alive)).toBe(true);
  });
  it("CPU skill: weak runners die early at silly things, strong ones last long – always at different times, never forever", () => {
    const life = (skill: GrSkill, seed0: number) => {
      let sd = seed0; const rng = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      const s = grNew("easy", 1, rng); s.players[0].skill = skill; let t = 0;
      while (s.players[0].alive && t < 400) { grBot(s, 0, rng); grStep(s, 1 / 60); t += 1 / 60; }
      return t;
    };
    const med = (skill: GrSkill) => { const ts = Array.from({ length: 11 }, (_, i) => life(skill, 5 + i * 31)).sort((a, b) => a - b); expect(new Set(ts.map((x) => Math.round(x))).size).toBeGreaterThan(5); expect(ts[10]).toBeLessThan(400); return ts[5]; };
    const [r, n, p, m] = (["rookie", "normal", "pro", "master"] as const).map(med);
    expect(r).toBeLessThan(n); expect(n).toBeLessThan(p); expect(p).toBeLessThan(m); expect(r).toBeLessThan(25); expect(m).toBeGreaterThan(40);
  });
  it("points count metres plus hazards left behind", () => {
    const s = empty(); s.obs = [{ x: s.players[0].x + 20, w: 14, h: 12, side: 0, kind: "spike" }]; s.players[0].g = -1; s.players[0].y = 12; s.players[0].grounded = false;
    for (let i = 0; i < 120 && s.players[0].alive; i++) grStep(s, 0.01);
    expect(s.bonus).toBe(1);
  });
});
