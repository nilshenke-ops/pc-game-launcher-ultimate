import { describe, expect, it } from "vitest";
import { Game, emptyInput } from "./game";
import type { Player } from "./game";
import { EQUIP, MOVE, TIMES, WEAPONS } from "./data";

const T = 1 / 64, buyTime = () => { const g = new Game({ mode: "match", seed: 5, humans: 0 }); for (const p of g.players) p.money = 16000; return g; };
const pair = (g: Game, side: 0 | 1) => g.players.filter((p) => g.side(p) === side) as [Player, Player, ...Player[]];
const state = (p: Player) => ({ money: p.money, armor: p.armor, helmet: p.helmet, kit: p.kit, nades: [...p.nades], one: p.primary && { ...p.primary }, two: p.secondary && { ...p.secondary }, slot: p.slot });

describe("nullpegel buying", () => {
  it("everything goes to the chosen team mate and only the buyer pays", () => {
    const g = buyTime(), [a, b] = pair(g, 0), before = state(a);
    for (const it of ["vestHelmet", "kit", "nebel", "blitz", "blitz", "lotse", "anker"] as const) expect(g.buy(a, it, b.id)).toBe(true);
    expect(b.armor).toBe(100); expect(b.helmet).toBe(true); expect(b.kit).toBe(true); expect(b.nades).toEqual(["nebel", "blitz", "blitz"]); expect(b.primary?.id).toBe("lotse"); expect(b.secondary?.id).toBe("anker"); expect(b.money).toBe(16000);
    expect({ ...state(a), money: 0 }).toEqual({ ...before, money: 0 }); expect(a.money).toBe(16000 - 1000 - 400 - 300 - 400 - WEAPONS.lotse.price - 700);
    expect(g.buyable(a, "blitz", b.id)).toBe("Schon vorhanden"); expect(g.buyable(a, "blitz")).toBeNull(); expect(g.buyable(a, "vest", b.id)).toBe("Schon vorhanden");
    const enemy = pair(g, 1)[0]; g.buy(a, "vest", enemy.id); expect(enemy.armor).toBe(0); // never for the other side
  });
  it("giving back restores exactly the state before, for oneself and for others, from every state", () => {
    for (const [armor, helmet] of [[0, false], [60, false], [60, true], [100, false]] as const) for (const other of [false, true]) for (const it of ["vest", "vestHelmet", "kit", "nebel", "blitz", "spreng", "brand", "koeder", "lotse", "leuchtturm", "anker"] as const) {
      const g = buyTime(), [a, b] = pair(g, 0), t = other ? b : a, id = other ? b.id : -1; t.armor = armor; t.helmet = helmet; t.primary = g.newGun("stint", t); t.primary.ammo = 7; t.slot = 1; t.nades = ["blitz"];
      const sa = state(a), sb = state(b), n = g.drops.length; if (!g.buy(a, it, id)) { expect(it).toBe("vest"); expect(armor).toBe(100); continue; }
      expect(state(t)).not.toEqual(other ? sb : sa); expect(g.sell(a, it, id)).toBe(true); expect(state(a)).toEqual(sa); expect(state(b)).toEqual(sb); expect(g.drops.length).toBe(n); expect(g.sell(a, it, id)).toBe(false);
    }
  });
  it("a helmet on a bought vest goes back together with the vest; a picked up weapon does not come twice", () => {
    const g = buyTime(), [a, b] = pair(g, 0), s = state(a); g.buy(a, "vest"); g.buy(a, "vestHelmet"); expect(a.money).toBe(16000 - EQUIP.vestHelmet); g.sell(a, "vest"); expect(state(a)).toEqual(s);
    a.primary = g.newGun("stint", a); g.buy(a, "lotse"); b.primary = g.drops.pop()!.gun; g.sell(a, "lotse"); expect(a.primary).toBeNull(); expect(a.money).toBe(16000); expect(b.primary?.id).toBe("stint");
  });
});

describe("nullpegel resonator", () => {
  it("the defence knows the place only after somebody has seen it", () => {
    const g = new Game({ mode: "match", seed: 5, humans: 0 }), run = (s: number) => { for (let i = 0; i < s * 64; i++) g.step(); }; run(TIMES.buy + 0.1);
    const c = g.players.find((p) => p.resonator)!; c.x = 16.5; c.z = 22.5; c.y = 0; c.input = { ...emptyInput(), use: true }; run(TIMES.plant + 0.2); c.input = emptyInput(); expect(g.phase).toBe("planted"); run(0.5); expect(g.res.seen).toBe(false);
    const d = pair(g, 0)[0]; d.x = 16.5; d.z = 18.5; d.y = 0; d.input = { ...emptyInput(), yaw: 0 }; run(0.3); expect(g.res.seen).toBe(false); d.input = { ...emptyInput(), yaw: Math.PI, pitch: -0.3 }; run(0.3); expect(g.res.seen).toBe(true);
  });
});

/** Runs a script of key presses at a given picture rate, like the engine does: inputs are read per picture, the game in fixed ticks. */
function walk(fps: number, keys: (t: number, p: Player) => Partial<ReturnType<typeof emptyInput>>, sec: number, look?: (p: Player, t: number) => void) {
  const g = new Game({ mode: "dm", seed: 3, humans: 0 }), p = g.players[0]; g.players = [p]; p.x = 40.5; p.z = 80.5; p.y = 0; p.vx = p.vz = 0; p.primary = g.newGun("lotse", p); p.slot = 1; p.drawEnd = 0; p.input = emptyInput(); g.step(); p.x = 40.5; p.z = 80.5; p.y = 0;
  let acc = 0, n = 0; for (let f = 0; f < sec * fps; f++) { acc += 1 / fps; while (acc >= T - 1e-9) { acc -= T; const t = n++ * T; p.input = { ...emptyInput(), ...keys(t, p) }; g.step(); look?.(p, t); } } return p;
}
const top = WEAPONS.lotse.moveSpeed;
describe("nullpegel movement", () => {
  const measure = (fps: number) => {
    let runUp = 0, soft = 0, hard = 0, high = 0, z0 = 0, far = 0, air = 0;
    walk(fps, () => ({ fwd: 1 }), 1.5, (p, t) => { if (!runUp && p.speed() > top * 0.95) runUp = t; });
    walk(fps, (t) => ({ fwd: t < 1 ? 1 : 0 }), 2, (p, t) => { if (t >= 1 && !soft && p.speed() < top * 0.34) soft = t - 1; });
    walk(fps, (t, p) => ({ fwd: t < 1 ? 1 : p.vz < 0 ? -1 : 0 }), 2, (p, t) => { if (t >= 1 && !hard && p.speed() < top * 0.34) hard = t - 1; });
    walk(fps, (t) => ({ fwd: 1, jump: t >= 1 && t < 1.1 }), 2.2, (p, t) => { if (t < 1) z0 = p.z; else if (!p.onGround) { high = Math.max(high, p.y); air = t; far = z0 - p.z; } });
    return { runUp, soft, hard, high, far, air: air - 1 };
  };
  it("is the same at 30, 60, 144 and 240 pictures per second", () => { const a = measure(60); for (const f of [30, 144, 240]) expect(measure(f)).toEqual(a); if (process.env.SHOW) console.log("MESS", JSON.stringify(a)); });
  it("steering against stops at least twice as fast as letting go", () => { const m = measure(60); expect(m.hard).toBeLessThan(0.1); expect(m.soft).toBeGreaterThan(0.16); expect(m.soft).toBeLessThan(0.3); expect(m.runUp).toBeLessThan(0.6); expect(m.high).toBeGreaterThan(1.3); expect(m.high).toBeLessThan(1.5); });
  it("reaches full speed, first shot is exact below a third of it", () => {
    expect(walk(60, () => ({ fwd: 1 }), 1.2).speed()).toBeCloseTo(top, 1); const g = new Game({ mode: "dm", seed: 3, humans: 0 }), p = g.players[0]; p.primary = g.newGun("lotse", p); p.slot = 1; p.onGround = true; p.landT = -9; p.vx = top * 0.33; expect(g.inaccuracy(p)).toBeCloseTo(WEAPONS.lotse.spread.base, 5); p.vx = top; expect(g.inaccuracy(p)).toBeGreaterThan(3);
  });
  it("jumping in a row tires and never beats running for long", () => {
    let last = 0, tops: number[] = [], up = 0; walk(60, (t, p) => ({ fwd: 1, jump: p.onGround && Math.round(t * 64) % 2 === 0 }), 5, (p) => { if (!p.onGround) up = Math.max(up, p.y); else if (up) { tops.push(up); up = 0; } last = Math.max(last, p.speed()); });
    expect(tops[1]).toBeLessThan(tops[0] * 0.95); expect(last).toBeLessThanOrEqual(top * MOVE.jumpCap + 0.05); const p = walk(60, (t, q) => ({ fwd: 1, jump: q.onGround && Math.round(t * 64) % 2 === 0 }), 5), r = walk(60, () => ({ fwd: 1 }), 5); expect(80.5 - p.z).toBeLessThan(80.5 - r.z);
  });
  it("turning the view with a side key bends the jump", () => { let side = 0; const p = walk(60, (t) => (t < 1 ? { fwd: 1 } : { right: 1, jump: t < 1.05, yaw: -(t - 1) * 1.6 }), 1.5, (q) => { side = Math.max(side, q.vx); }); expect(side).toBeGreaterThan(1.5); expect(Math.hypot(side, p.vz)).toBeGreaterThan(2); });
  it("hammering crouch gets slower", () => { const time = (n: number) => { let t0 = -1, dur = 0; walk(60, (t) => ({ crouch: Math.floor(t / 0.2) % 2 === 1 && Math.floor(t / 0.4) < n }), 4, (p, t) => { if (Math.floor(t / 0.4) === n - 1 && Math.floor(t / 0.2) % 2 === 1) { if (t0 < 0) t0 = t; dur = p.crouch; } }); return dur; }; expect(time(1)).toBe(1); expect(time(5)).toBeLessThan(1); });
  it("stands on a team mate and falls when that one leaves", () => {
    const g = new Game({ mode: "dm", seed: 3, humans: 0 }), [a, b] = g.players; g.players = [a, b]; a.x = b.x = 40.5; a.z = b.z = 80.5; a.y = 0; b.y = 2.1; b.onGround = false; a.input = b.input = emptyInput(); for (let i = 0; i < 40; i++) g.step(); expect(b.y).toBeCloseTo(a.y + a.height, 2); expect(b.onGround).toBe(true);
    a.input = { ...emptyInput(), fwd: 1 }; for (let i = 0; i < 90; i++) g.step(); expect(b.y).toBe(0);
  });
  it("ladder: up, hold, down, jump off", () => {
    const g = new Game({ mode: "dm", seed: 3, humans: 0 }), p = g.players[0]; g.players = [p]; const l = g.world.m.ladders[0], w = g.world.ladderWall(l), yaw = Math.atan2(-w.x, -w.z), go = (n: number, i: object) => { for (let k = 0; k < n; k++) { p.input = { ...emptyInput(), yaw, ...i }; g.step(); } }; p.x = l.x + 0.5; p.z = l.z + 0.5; p.y = 0; p.vx = p.vz = 0; p.onGround = true;
    go(20, { fwd: 1 }); const y = p.y; expect(y).toBeGreaterThan(0.6); go(20, {}); expect(p.y).toBeCloseTo(y, 3); go(8, { fwd: -1 }); expect(p.y).toBeLessThan(y); go(1, { jump: true }); expect(p.ladder).toBe(false); expect(p.vx * w.x + p.vz * w.z).toBeLessThan(-2);
    go(60, {}); p.x = l.x + 0.5; p.z = l.z + 0.5; go(90, { fwd: 1 }); expect(p.y).toBeCloseTo(l.top, 1);
  });
});
