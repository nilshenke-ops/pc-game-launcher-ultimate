import { describe, expect, it } from "vitest";
import { BotDirector } from "./bots";
import { Game } from "./game";

describe("nullpegel going on as a bot", () => {
  const start = (rules = {}) => { const g = new Game({ mode: "custom", seed: 4, humans: 1, rules }), me = g.human()!, b = new BotDirector(g, "normal"); const run = (n: number) => { for (let i = 0; i < n; i++) { b.update(); g.step(); g.events.length = 0; } }; while (g.phase !== "live") run(1); return { g, me, run }; };
  it("only when out, only for bots of the own side, and the bot gets its things back", () => {
    const { g, me, run } = start(), mate = g.players.find((p) => p.bot && p.squad === me.squad)!, foe = g.players.find((p) => p.squad !== me.squad)!;
    expect(g.act(me, "takeover", mate.id)).toBe(false); me.alive = false; me.hp = 0; me.primary = null; mate.primary = { id: "brecher", ammo: 7, reserve: 1, skin: 0 }; mate.hp = 61; const at = [mate.x, mate.z], cash = [me.money, mate.money];
    expect(g.canTake(me, foe.id)?.squad).toBe(me.squad); expect(g.act(me, "takeover", mate.id)).toBe(true);
    expect(((p: typeof me) => [p.alive, mate.alive, p.hp, p.primary?.id, p.primary?.ammo])(me)).toEqual([true, false, 61, "brecher", 7]); expect([me.x, me.z]).toEqual(at); expect([me.money, mate.money]).toEqual(cash); run(10); expect(me.alive).toBe(true);
    const round = g.round; g.restartRound(); expect(g.round).toBe(round); expect(me.took).toBe(-1); expect(mate.primary?.id).toBe("brecher"); expect(me.primary).toBeNull(); expect(me.alive && mate.alive).toBe(true);
  });
  it("works twice in a row, keeps the resonator with its body and can be switched off", () => {
    const { g, me } = start(), mates = g.players.filter((p) => p.bot && p.squad === me.squad); const [a, b] = mates; for (const p of g.players) p.resonator = false; b.resonator = true; g.res.state = "carried"; g.res.carrier = b.id; me.alive = false;
    expect(g.act(me, "takeover", a.id)).toBe(true); me.alive = false; expect(g.act(me, "takeover", b.id)).toBe(true); expect(me.took).toBe(b.id); expect(a.alive || b.alive).toBe(false); expect(me.resonator && g.res.carrier === me.id).toBe(true); expect(g.players.filter((p) => p.resonator)).toHaveLength(1);
    const off = start({ takeover: false }); off.me.alive = false; expect(off.g.act(off.me, "takeover", -1)).toBe(false);
  });
});
