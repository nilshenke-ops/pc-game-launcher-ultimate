import { describe, expect, it } from "vitest";
import { WJ, WJ_DIFFS, wjBotStep, wjMissChance, wjJump, wjNew, wjOver, wjSpeed, wjStep, wjWalls, wjX, type Wj } from "./walljump";

let seed = 11; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** A player who jumps when a crate comes close – but never into a pillar. */
function bot(s: Wj, seconds: number) {
  const dt = 1 / 60;
  for (let k = 0; k < seconds * 60 && !wjOver(s); k++) {
    const p = s.players[0], v = wjSpeed(s.diff, s.time);
    const crate = s.obstacles.some((o) => o.kind === "crate" && o.side === p.side && o.y + o.h < WJ.py - 6 && WJ.py - 6 - (o.y + o.h) < v * 0.5);
    const blocked = s.obstacles.some((o) => o.kind === "pillar" && [0.1, 0.2, 0.3].some((t) => o.y + v * t < WJ.py + 8 && o.y + o.h + v * t > WJ.py - 8));
    if (p.t < 0 && crate && !blocked) wjJump(s, 0);
    wjStep(s, dt);
  }
}
describe("Wandsprung", () => {
  it("jumps to the other wall and lands there", () => {
    const s = wjNew("easy", 1, rng); const a = wjX(s, s.players[0]);
    wjJump(s, 0); expect(s.players[0].t).toBe(0);
    for (let i = 0; i < 40; i++) { wjStep(s, 0.01); s.obstacles = []; }
    expect(s.players[0].side).toBe(1); expect(wjX(s, s.players[0])).toBeGreaterThan(a + 30);
  });
  it("the walls change thickness along the shaft", () => {
    const s = wjNew("normal", 1, rng); const ts = new Set(s.segs.map((g) => g.l + "-" + g.r)); expect(ts.size).toBeGreaterThan(1);
    expect(wjWalls(s, 50).l).toBeGreaterThan(0);
  });
  it("dies when a crate hits the clinging player", () => {
    const s = wjNew("normal", 1, rng); s.obstacles = [{ kind: "crate", side: 0, x: 6, y: WJ.py - 5, w: 15, h: 15 }]; s.spawnY = -500;
    expect(wjStep(s, 0.01).died).toEqual([0]); expect(wjOver(s)).toBe(true);
  });
  it("a jump saves the player from a crate on its wall", () => {
    const s = wjNew("normal", 1, rng); s.obstacles = [{ kind: "crate", side: 0, x: 6, y: WJ.py - 60, w: 15, h: 15 }]; s.spawnY = -500;
    wjJump(s, 0); for (let i = 0; i < 120; i++) wjStep(s, 1 / 60);
    expect(s.players[0].alive).toBe(true);
  });
  it("a pillar in the middle hits a flying player", () => {
    const s = wjNew("normal", 1, rng); s.obstacles = [{ kind: "pillar", side: 0, x: 47, y: WJ.py - 28, w: 6, h: 34 }]; s.spawnY = -500;
    wjJump(s, 0); for (let i = 0; i < 25; i++) wjStep(s, 0.01);
    expect(s.players[0].alive).toBe(false);
  });
  it("gets faster with time and with the level", () => { expect(wjSpeed("extra", 0)).toBeGreaterThan(wjSpeed("easy", 0)); expect(wjSpeed("easy", 30)).toBeGreaterThan(wjSpeed("easy", 0)); });
  it("a careful player survives a long time on easy and normal", () => {
    for (const d of ["easy", "normal"] as const) { const s = wjNew(d, 1, rng); bot(s, 45); expect(s.players[0].alive).toBe(true); }
    expect(WJ_DIFFS).toHaveLength(4);
  });
  it("up to four players start on alternating walls", () => { expect(wjNew("hard", 4, rng).players.map((p) => p.side)).toEqual([0, 1, 0, 1]); });
  it("a computer opponent usually survives and has no button", () => {
    let ok = 0;
    for (let c = 0; c < 6; c++) {
      const s = wjNew("normal", 2, rng, 1); if (c === 0) expect(s.players.map((p) => !!p.bot)).toEqual([false, true]);
      s.players[0].alive = false;
      for (let k = 0; k < 60 * 15 && s.players[1].alive; k++) { wjBotStep(s, 1 / 60); wjStep(s, 1 / 60); }
      if (s.players[1].alive) ok++;
    }
    expect(ok).toBeGreaterThanOrEqual(3);
  });

});

describe("Wandsprung CPU skill", () => {
  it("miss chance falls with skill, rises with time, stays below 1", () => {
    const s = wjNew("normal", 2, () => 0.5, 1);
    const m = (["rookie", "normal", "pro", "master"] as const).map((k) => wjMissChance(s, k));
    expect(m[0]).toBeGreaterThan(m[1]); expect(m[1]).toBeGreaterThan(m[2]); expect(m[2]).toBeGreaterThan(m[3]);
    const a = wjMissChance(s, "pro"); s.time = 120; expect(wjMissChance(s, "pro")).toBeGreaterThan(a); expect(wjMissChance(s, "rookie")).toBeLessThanOrEqual(0.9);
  });
});
