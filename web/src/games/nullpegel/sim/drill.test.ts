import { describe, expect, it } from "vitest";
import { DRILL } from "./data";
import { Drill } from "./drill";
import { emptyInput, Game } from "./game";
import { MAPS } from "./map";
import type { MapId } from "./map";

const yard = () => { const g = new Game({ mode: "train", seed: 3, humans: 1 }), me = g.human()!, d = new Drill(g, me); me.yaw = 0; return { g, me, d, run: (n: number, inp: Partial<ReturnType<typeof emptyInput>> = {}, each?: () => void) => { for (let i = 0; i < n; i++) { me.input = { ...emptyInput(), yaw: me.yaw, pitch: me.pitch, ...inp }; g.step(); each?.(); d.step(); g.events.length = 0; } } }; };
describe("nullpegel training aids", () => {
  it("sets up targets in every pose where one looks; they move, duck and never exceed the limit", () => {
    const { g, me, d, run } = yard(); run(5);
    for (const pose of ["stand", "duck", "walk", "strafe"] as const) { d.pose = pose; me.yaw += 0.15; expect(d.place()).toBe(true); }
    const [, duck, walk, strafe] = d.own; const a = [walk.x, walk.z, strafe.x, strafe.z]; run(50); expect(duck.crouch).toBe(1); expect(Math.hypot(walk.x - a[0], walk.z - a[1])).toBeGreaterThan(0.5); expect(Math.hypot(strafe.x - a[2], strafe.z - a[3])).toBeGreaterThan(0.5);
    for (let i = 0; i < 20; i++) { me.yaw += 0.1; d.place(); } expect(d.own.length).toBeLessThanOrEqual(DRILL.most); const all = g.players.length; d.clear(); expect(d.own.length).toBe(0); expect(g.players.length).toBeLessThan(all);
  });
  it("repeats a throw to the centimetre and leads back to its place", () => {
    const { g, me, d, run } = yard(); run(5); const land = () => { let at = [0, 0]; for (let i = 0; i < 64 * 4; i++) run(1, {}, () => { for (const e of g.events) if (e.t === "pop") at = [e.x, e.z]; }); return at; };
    me.nades = ["spreng"]; me.pitch = 0.2; run(1, {}, () => g.throwNade(me, "spreng", 1)); const x = me.x, first = land(); me.x += 3; expect(d.again()).not.toBeNull(); const second = land(); expect(second[0]).toBeCloseTo(first[0], 2); expect(second[1]).toBeCloseTo(first[1], 2); expect(d.back()?.pitch).toBeCloseTo(0.2); expect(me.x).toBeCloseTo(x, 5);
  });
  it("reaction test: five targets appear one by one, shots before that count as too early", () => {
    const { g, me, d, run } = yard(); run(5); d.startReact(); run(8, { fire: true }); expect(d.react!.early).toBeGreaterThan(0);
    for (let i = 0; i < 64 * 60 && d.react!.state !== "done"; i++) { run(1); const r = d.react!; if (r.state === "show" && g.time - r.at > 0.25) { const t = g.byId(r.target)!; me.yaw = Math.atan2(-(t.x - me.x), -(t.z - me.z)); me.pitch = Math.atan2(t.y + 1.1 - me.eye, Math.hypot(t.x - me.x, t.z - me.z)); run(1, { fire: true }); } }
    const r = d.react!; expect(r.state).toBe("done"); expect(r.hits).toHaveLength(DRILL.rounds); expect(r.shots).toHaveLength(DRILL.rounds); for (const h of r.hits) expect(h).toBeGreaterThanOrEqual(0.24); expect(d.own.length).toBe(0);
  });
  it("the recoil record holds what the weapon and the mouse did", () => {
    const { me, d, run } = yard(); run(80); run(64, { fire: true }, () => { me.pitch -= 0.001; }); expect(d.spray.length).toBeGreaterThan(5); const l = d.spray[d.spray.length - 1]; expect(l.up).toBeGreaterThan(1); expect(l.mouseUp).toBeLessThan(0);
  });
  for (const map of Object.keys(MAPS) as MapId[]) it(`practice on ${map}: targets stand free, look at the start and come back`, () => {
    const g = new Game({ mode: "train", map, seed: 3, humans: 1 }), me = g.human()!, d = new Drill(g, me), t = g.players.filter((p) => p.dummy); expect(g.world.m.id).toBe(map); expect(t.length).toBeGreaterThan(5); expect(d.own.length).toBe(0);
    expect(g.world.room(me.x, me.z, 0.34, me.y + 0.02, 1.8)).toBe(true); for (const p of t) expect(g.world.room(p.x, p.z, 0.34, p.y + 0.02, 1.8), `${p.x}/${p.z}/${p.y}`).toBe(true);
    for (let i = 0; i < 64; i++) { d.step(); g.step(); g.events.length = 0; } t[0].alive = false; t[0].deadAt = g.time; for (let i = 0; i < 64 * 3; i++) { d.step(); g.step(); g.events.length = 0; } expect(t[0].alive).toBe(true); d.clear(); expect(g.players.filter((p) => p.dummy).length).toBe(t.length);
    for (const p of t) expect(Math.abs(p.y - g.world.top(p.x, p.z, p.y + 0.1)), `${p.x}/${p.z}`).toBeLessThan(0.1);
  });
});
