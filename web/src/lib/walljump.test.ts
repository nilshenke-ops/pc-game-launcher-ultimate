import { describe, expect, it } from "vitest";
import { WJ, WJ_DIFFS, wjJump, wjNew, wjOver, wjSpeed, wjStep, wjX, type Wj } from "./walljump";

let seed = 11; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** A player who jumps when something on its wall comes close. */
function bot(s: Wj, seconds: number) {
  const dt = 1 / 60;
  for (let k = 0; k < seconds * 60 && !wjOver(s); k++) {
    const p = s.players[0], v = wjSpeed(s.diff, s.time);
    if (p.t < 0 && s.obstacles.some((o) => o.side === p.side && o.y + o.h < WJ.py - 6 && WJ.py - 6 - (o.y + o.h) < v * 0.5)) wjJump(s, 0);
    wjStep(s, dt);
  }
}
describe("Wandsprung", () => {
  it("jumps to the other wall and lands there", () => {
    const s = wjNew("easy", 1, rng); const a = wjX(s.players[0]);
    wjJump(s, 0); expect(s.players[0].t).toBe(0);
    s.obstacles = []; s.spawnY = 1e9;
    for (let i = 0; i < 40; i++) { wjStep(s, 0.01); s.obstacles = []; }
    expect(s.players[0].side).toBe(1); expect(wjX(s.players[0])).toBeGreaterThan(a + 50);
  });
  it("dies when a crate hits the clinging player", () => {
    const s = wjNew("normal", 1, rng); s.obstacles = [{ side: 0, y: WJ.py - 5, h: 17, len: 22 }]; s.spawnY = -500;
    expect(wjStep(s, 0.01).died).toEqual([0]); expect(wjOver(s)).toBe(true);
  });
  it("a jump saves the player from a crate on its wall", () => {
    const s = wjNew("normal", 1, rng); s.obstacles = [{ side: 0, y: WJ.py - 60, h: 17, len: 22 }]; s.spawnY = -500;
    wjJump(s, 0); for (let i = 0; i < 120; i++) wjStep(s, 1 / 60);
    expect(s.players[0].alive).toBe(true);
  });
  it("gets faster with time and with the level", () => {
    expect(wjSpeed("extra", 0)).toBeGreaterThan(wjSpeed("easy", 0)); expect(wjSpeed("easy", 30)).toBeGreaterThan(wjSpeed("easy", 0));
  });
  it("a careful player survives a long time on easy and normal", () => {
    for (const d of ["easy", "normal"] as const) { const s = wjNew(d, 1, rng); bot(s, 45); expect(s.players[0].alive).toBe(true); }
    expect(WJ_DIFFS).toHaveLength(4);
  });
  it("two players start on opposite walls", () => { const s = wjNew("hard", 2, rng); expect(s.players.map((p) => p.side)).toEqual([0, 1]); });
});
