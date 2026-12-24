import { describe, expect, it } from "vitest";
import { BLAST, ECON, TIMES } from "./data";
import { Game, HOW, blastDamage, emptyInput } from "./game";
import type { Player } from "./game";

const run = (g: Game, s: number) => { for (let i = 0; i < Math.round(s / TIMES.tick); i++) g.step(); };
const start = (seed = 4) => { const g = new Game({ seed, humans: 0 }); return { g, atk: g.players.filter((p) => g.side(p) === 1), def: g.players.filter((p) => g.side(p) === 0) }; };
const down = (g: Game, v: Player, a: Player | null) => { v.spawnProt = 0; v.armor = 0; g.damage(v, a, 999, "chest", "lotse", false, v.x, v.y + 1, v.z); };
const plant = (g: Game, p: Player) => { const c = g.world.m.siteSpots.A[0]; g.phase = "planted"; g.res = { ...g.res, state: "planted", carrier: -1, x: c.x, y: g.world.top(c.x, c.z), z: c.z, site: "A", fuseEnd: g.time + 40, beep: g.time, plantedBy: p.id }; for (const q of g.players) q.resonator = false; return g.res; };

describe("nullpegel rounds and money", () => {
  it("buying goes on for five seconds in the own start area, not elsewhere and not later", () => {
    const { g, def } = start(), [p, q] = def; p.money = q.money = 5000; run(g, TIMES.buy + 1); expect(g.phase).toBe("live"); expect(g.buy(p, "vest")).toBe(true); expect(g.sell(p, "vest")).toBe(true); expect(p.money).toBe(5000);
    q.x = 40; q.z = 60; expect(g.buy(q, "vest")).toBe(false); run(g, TIMES.buyLate); expect(g.buy(p, "vest")).toBe(false);
  });
  it("a weapon that has fired is not taken back", () => { const { g, def } = start(), p = def[0]; p.money = 5000; expect(g.buy(p, "lotse")).toBe(true); p.primary!.ammo--; expect(g.sell(p, "lotse")).toBe(false); p.primary!.ammo++; expect(g.sell(p, "lotse")).toBe(true); });
  it("a win lowers the loss bonus by one step only", () => {
    const { g, atk, def } = start(), sq = atk[0].squad; g.loss[sq] = 4; run(g, TIMES.buy + 0.1); for (const p of def) down(g, p, null); g.step(); expect(g.loss[sq]).toBe(3);
  });
  it("every defender gets 50 for each attacker taken out", () => { const { g, atk, def } = start(); run(g, TIMES.buy + 0.1); const m = def.map((p) => p.money), a = atk.map((p) => p.money); down(g, atk[0], def[0]); expect(def.map((p, i) => p.money - m[i])).toEqual([300 + ECON.defenceKill, 50, 50, 50, 50]); down(g, def[4], atk[1]); expect(atk.map((p, i) => p.money - a[i])).toEqual([0, 300, 0, 0, 0]); });
  it("the minimum for the next round is what a lost round really leaves", () => { const { g, atk } = start(), p = atk[0]; run(g, TIMES.buy + 0.1); const min = g.minNext(p); expect(min).toBe(p.money + ECON.lossBase); for (const q of atk) down(g, q, null); g.step(); expect(p.money).toBe(min); });
  it("shutting down needs a look at the resonator, letting go is a fake", () => {
    const { g, atk, def } = start(), p = def[0]; run(g, TIMES.buy + 0.1); const r = plant(g, atk[0]); p.x = p.px = r.x + 0.8; p.z = p.pz = r.z; p.y = p.py = r.y; p.kit = true;
    const go = (yaw: number, pitch: number, s: number, use = true) => { for (let i = 0; i < s * 64; i++) { p.input = { ...emptyInput(), yaw, pitch, use }; g.step(); } }, to = Math.PI / 2;
    go(-to, 0, 1); expect(p.defusing).toBe(0); go(to, -1.1, 1); expect(p.defusing).toBeGreaterThan(0); go(to, -1.1, 0.1, false); expect(p.defusing).toBe(0); go(to, -1.1, TIMES.defuseKit + 0.2); expect(r.state).toBe("defused");
  });
  it("the blast gets weaker with the way through the open and never crosses the map", () => {
    expect(blastDamage(3)).toBe(BLAST.damage); expect(blastDamage(16)).toBeLessThan(blastDamage(12)); expect(blastDamage(BLAST.reach)).toBe(0);
    const { g, atk, def } = start(), [n, f, w] = def; run(g, TIMES.buy + 0.1); const r = plant(g, atk[0]), way = g.world.flow(r.x, r.y + 0.5, r.z, BLAST.reach); let hid: [number, number, number, number] | null = null;
    for (const [c, d] of way) { const [x, y, z] = g.world.mid(c); if (y > 1) continue; const s = Math.hypot(x - r.x, z - r.z); if (g.world.walkable(x | 0, z | 0) && d > s + 6 && d < BLAST.reach - 1 && (!hid || d - s > hid[2])) hid = [x, z, d - s, y]; }
    n.x = r.x + 2; n.z = r.z; f.x = 40; f.z = 95; for (const p of [n, f]) p.y = g.world.top(p.x, p.z); if (hid) { w.x = hid[0]; w.z = hid[1]; w.y = g.world.top(w.x, w.z, hid[3] + 0.5); }
    const free = 100 - blastDamage(Math.hypot(w.x - r.x, w.z - r.z)); r.fuseEnd = g.time; run(g, 1); expect(n.alive).toBe(false); expect(f.hp).toBe(100); expect(hid).not.toBeNull(); expect(w.hp).toBeGreaterThan(Math.max(0, free));
  });
  it("best weapon, dearest grenade and tool roll stay behind and can be picked up", () => {
    const { g, atk, def } = start(), [v, m] = def; run(g, TIMES.buy + 0.1); v.primary = g.newGun("lotse", v); v.nades = ["koeder", "brand", "blitz"]; v.kit = true; m.primary = null; m.kit = false; v.x = v.px = 40.5; v.z = v.pz = 70.5; v.y = 0; down(g, v, atk[0]);
    expect(g.drops.filter((d) => !d.res).map((d) => d.gun?.id ?? d.nade ?? (d.kit ? "kit" : "?")).sort()).toEqual(["brand", "kit", "lotse"]); run(g, 0.7); for (const q of g.players) if (q !== m) { q.x = 40; q.z = 97; q.y = 0; } m.x = 40.5; m.z = 70.5; m.y = 0; run(g, 0.2); expect([m.primary!.id, m.nades, m.kit]).toEqual(["lotse", ["brand"], true]); expect(g.drops.filter((d) => !d.res).length).toBe(0);
    m.slot = 4; m.nade = "brand"; m.input = { ...emptyInput(), drop: true }; g.step(); expect(m.nades).toEqual([]); expect(g.drops.some((d) => d.nade === "brand")).toBe(true);
  });
  it("auto buy: a full set with much money, protection only with little, never more than allowed", () => {
    const { g, def } = start(), [a, b] = def; a.money = 16000; b.money = 1000; g.autoBuy(a); g.autoBuy(b); expect(a.primary?.id).toBe("lotse"); expect(a.helmet && a.kit).toBe(true); expect(a.nades.length).toBe(4); expect(b.primary).toBeNull(); expect(b.armor).toBe(100); expect(b.money).toBeGreaterThanOrEqual(0);
  });
});
describe("nullpegel how it happened", () => {
  it("smoke, blindness, jump, missing telescope, flash help and payback are noted with the kill", () => {
    const g = new Game({ mode: "match", seed: 5, humans: 0 }); const a = g.players.find((p) => g.side(p) === 0)!, m = g.players.find((p) => g.side(p) === 0 && p !== a)!, v = g.players.find((p) => g.side(p) === 1)!; g.phase = "live"; g.events.length = 0;
  a.primary = (g as unknown as { newGun(id: string, p: Player): Player["primary"] }).newGun("leuchtturm", a); a.zoom = 0; a.onGround = false; a.flashEnd = g.time + 2; v.flashEnd = g.time + 2; v.flashBy = m.id; a.nemesis = v.id; const before = m.stats.assists;
    g.damage(v, a, 500, "chest", "leuchtturm", false, v.x, v.y + 1, v.z); const k = g.events.find((e) => e.t === "kill"); expect(k?.t === "kill" && k.how & (HOW.air | HOW.blind | HOW.noscope | HOW.flash | HOW.payback)).toBe(HOW.air | HOW.blind | HOW.noscope | HOW.flash | HOW.payback);
    expect(m.stats.assists).toBe(before + 1); expect(a.nemesis).toBe(-1); expect(v.nemesis).toBe(a.id);
  });
});
