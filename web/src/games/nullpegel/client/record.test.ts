import { beforeEach, describe, expect, it, vi } from "vitest";
import { Game } from "../sim/game";
import { BotDirector } from "../sim/bots";
import { AWARDS, Recorder, addYear, loadRec, readRec, yearStage } from "./record";
import { tasksFor, weekOf, count, loadTasks } from "./tasks";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); }, clear: () => m.clear(), key: () => null, length: 0 }; };
beforeEach(() => { vi.stubGlobal("localStorage", mem()); });
/** One bot match, watched by the recorder of player 0. */
function play(mode: "match" | "premier" | "short" | "custom" | "dm", seed = 3, until = Infinity) {
  const g = new Game({ mode, map: "siel", seed, humans: 0, level: "normal" }), b = new BotDirector(g, "normal"), me = g.players[0], rec = new Recorder();
  for (let i = 0; i < 64 * 3600 && g.phase !== "over" && g.round <= until; i++) { b.update(); g.step(); for (const e of g.events.splice(0)) rec.on(e, g, me); } for (const e of g.events.splice(0)) rec.on(e, g, me);
  return { g, me, rec };
}
describe("memory of the own matches", () => {
  it("agrees with the score of the match", () => {
    const { g, me, rec } = play("premier"), r = loadRec(), s = r.sum, x = r.log[0];
    expect(g.phase).toBe("over"); expect(s.kills).toBe(me.stats.kills); expect(s.deaths).toBe(me.stats.deaths); expect(s.assists).toBe(me.stats.assists); expect(s.heads).toBe(me.stats.hs); expect(s.mvp).toBe(me.stats.mvp); expect(Math.abs(s.dmg - me.stats.damage)).toBeLessThan(1);
    expect(s.rounds).toBe(g.history.length); expect(s.roundsWon).toBe(g.score[me.squad]); expect(x.own).toBe(g.score[me.squad]); expect(x.rounds).toBe(g.history.length); expect(x.people).toBe(false);
    expect(r.prem.bots.n).toBe(1); expect(r.prem.people.n).toBe(0); expect(Math.sign(x.by!)).toBe(g.won(me) ? 1 : -1); expect(r.prem.bots.r).toBe(x.r); expect(rec.result!.rate!.after.r).toBe(x.r); expect(Object.keys(r.comp.bots)).toHaveLength(0);
    for (const q of Object.values(r.guns)) { expect(q!.hits).toBeLessThanOrEqual(q!.shots + q!.kills); expect(q!.heads).toBeLessThanOrEqual(q!.hits); }
  }, 120000);
  it("a rank per map in the competitive mode, none elsewhere; own rules do not count", () => {
    play("match"); let r = loadRec(); expect(r.comp.bots.siel!.n).toBe(1); expect(r.prem.bots.n).toBe(0); play("custom"); expect(loadRec().sum.n).toBe(1); play("short"); r = loadRec(); expect(r.sum.n).toBe(2); expect(r.comp.bots.siel!.n).toBe(1); expect(r.log).toHaveLength(2);
  }, 120000);
  it("leaving a ranked match is a defeat, once; the first round is free", () => {
    const a = play("match", 5, 3); a.rec.leave(a.g, a.me); a.rec.leave(a.g, a.me); const r = loadRec(); expect(r.log).toHaveLength(1); expect(r.log[0].left).toBe(true); expect(r.log[0].got).toBe(0); expect(r.comp.bots.siel!.r).toBeLessThan(400);
    const b = play("match", 6, 0); b.rec.leave(b.g, b.me); const c = play("short", 6, 3); c.rec.leave(c.g, c.me); expect(loadRec().log).toHaveLength(1);
  }, 120000);
  it("people in the other team count in their own list with their own number", () => {
    const g = new Game({ mode: "premier", map: "siel", seed: 1, humans: 0, rate: [4000, 12000, 1, 1] }), me = g.players.find((p) => p.squad === 0)!, rec = new Recorder(); rec.book(g, me, 1); const r = loadRec(); expect(r.prem.people.n).toBe(1); expect(r.prem.bots.n).toBe(0); expect(r.prem.people.r).toBeGreaterThan(4000 + 640); expect(r.sum.human).toBe(1);
  });
  it("broken memory does not break anything", () => { for (const x of [null, 5, "x", { log: [null, 1, {}], sum: { kills: "a" }, guns: { nix: 1 }, prem: 3, maps: { siel: 3 } }]) { const r = readRec(x); expect(r.log).toHaveLength(0); expect(r.sum.kills).toBe(0); for (const a of AWARDS) expect(Number.isFinite(a.now(r))).toBe(true); } });
  it("at least 60 different awards", () => { expect(new Set(AWARDS.map((a) => a.id)).size).toBe(AWARDS.length); expect(new Set(AWARDS.map((a) => a.de)).size).toBe(AWARDS.length); expect(AWARDS.length).toBeGreaterThanOrEqual(60); });
});
describe("tasks of the week", () => {
  it("from Monday to Sunday the same three, paid once", () => {
    expect(weekOf(new Date(2026, 11, 21))).toBe(weekOf(new Date(2026, 11, 27))); expect(weekOf(new Date(2026, 11, 27))).not.toBe(weekOf(new Date(2026, 11, 28)));
    const t = tasksFor(weekOf())[0]; expect(t.week).toBe(true); expect(count(t.id, t.need).some((x) => x.week)).toBe(true); expect(count(t.id, 1).some((x) => x.week)).toBe(false); expect(loadTasks(true)[0].n).toBe(t.need);
  });
});
it("the badge of a year grows with the XP of that year and stays afterwards", () => {
  addYear(9999, new Date(2026, 11, 31)); expect(yearStage(loadRec().years["2026"])).toBe(0); addYear(1, new Date(2026, 11, 31)); expect(yearStage(loadRec().years["2026"])).toBe(1);
  addYear(60000, new Date(2027, 0, 1)); expect(yearStage(loadRec().years["2026"])).toBe(1); expect(yearStage(loadRec().years["2027"])).toBe(3);
});
