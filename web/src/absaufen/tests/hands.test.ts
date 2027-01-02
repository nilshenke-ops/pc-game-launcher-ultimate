// Playing with the hands: every table only through the things that can be pressed on it.
import { describe, expect, it } from "vitest";
import { GAME_IDS, MIN_BET, SECTION_GAMES, type GameId } from "../shared/balance";
import { buildLevel } from "../shared/halls";
import { deskKey, newDesk, purse, spotsOf, stakeOf, stepped } from "../shared/spots";
import { levelWith, setup } from "./helpers";

type G = ReturnType<typeof setup>;
let n = 0;
const at = (game: GameId, players = 1, seed = 3, rules?: object) => {
  const section = Math.max(0, SECTION_GAMES.findIndex((l) => l.includes(game))), g = setup(players, { seed, level: levelWith(buildLevel, section, [game]) - section * 3 }); g.toHarbour(rules);
  if (section) (g.room as unknown as { toHarbour(n: number): void }).toHarbour(section * 3 + 1);
  g.sail(); g.setMoney(50_000); return { g, id: g.table(game) };
};
const spots = (g: G, id: string) => spotsOf(g.st(id), g.room.state.bill);
const tap = (g: G, id: string, b: string, who = 0) => g.send(who, { t: "tap", table: id, b, i: ++n });
/** The till must be what it was, minus what lies on the tables, plus what was paid. */
const square = (g: G) => { let v = 0; for (const e of g.room.ledger.log) v += Number(e.amount); expect(v).toBe(g.room.ledger.money); expect(g.room.ledger.money).toBeGreaterThanOrEqual(0); };

describe("every table with nothing but the hands", () => {
  for (const game of GAME_IDS) it(game, () => {
    for (let seed = 1; seed <= 5; seed++) {
      const { g, id } = at(game, 1, seed); g.run(0.2);
      expect(spots(g, id).some((s) => s.do.k === "start"), "start").toBe(true);
      const before = g.room.state.money, open = spots(g, id).filter((s) => s.do.k === "chip");
      if (open.length) tap(g, id, open[seed % open.length].id);
      if (game !== "allin") { tap(g, id, "dmin"); tap(g, id, "d5"); tap(g, id, "d0"); expect(g.st(id).desk!.n).toBe(50); }
      // the thing on the device itself starts the game just like the big button
      tap(g, id, seed % 2 ? "a1" : spots(g, id).find((s) => s.do.k === "start")!.id);
      if (game === "blackjack" && g.st(id).state === "show") { const b = g.st(id).bets[0]; expect(b.amount).toBe(50); expect(b.paid).toBeGreaterThan(100); g.run(6); expect(g.st(id).state).toBe("idle"); square(g); continue; } // twenty-one with the first two cards is paid at once
      expect(["running", "betting"], g.notes(0).join()).toContain(g.st(id).state); if (game !== "allin") expect(g.st(id).state).toBe("running");
      for (let i = 0; i < 700 && g.st(id).state !== "show"; i++) {
        g.run(0.1); if (i % 5) continue;
        const l = spots(g, id).filter((s) => s.do.k === "act"), out = l.find((s) => s.label === "out"), k = (i / 5) % 3 === 2 && out ? out : l[(i * 7) % Math.max(1, l.length)];
        if (k) tap(g, id, k.id);
      }
      expect(g.st(id).state, game).toBe("show");
      expect(g.room.state.money - before).toBe(g.st(id).bets.reduce((a, b) => a + b.paid! - b.amount, 0)); square(g);
      // one press for the next game
      if (game === "allin") continue;
      g.run(4); expect(g.st(id).state).toBe("idle"); tap(g, id, "a1"); /* a blackjack from the first two cards ends the hand at once */ expect(game === "blackjack" ? ["running", "show"] : ["running"], `${game} again`).toContain(g.st(id).state);
    }
  });
});
describe("console", () => {
  it("types, halves, steps and stays within the limits", () => {
    const p = purse(1000, 400), d = newDesk("slots", 500);
    expect(purse(5, 0)).toEqual({ cap: 5, low: 5 }); expect(purse(1000, 0, true, 0.5).cap).toBe(500);
    let x = d; for (const v of [2, 5, 0]) x = deskKey(x, "digit", v, p);
    expect(x.n).toBe(250); expect(deskKey(x, "digit", 9, p).n).toBe(400); expect(deskKey(x, "half", 0, p).n).toBe(200); expect(deskKey(x, "quarter", 0, p).n).toBe(100);
    expect(stakeOf(deskKey(x, "c", 0, p), p)).toBe(MIN_BET);
    const flap = deskKey(x, "all", 0, p); expect(flap.all).toBeUndefined(); // only with the flap open
    const all = deskKey(deskKey(x, "flap", 0, p), "all", 0, p); expect(stakeOf(all, p)).toBe(400); expect(deskKey(all, "min", 0, p).all).toBeUndefined();
    let v = 10; const up = [v]; for (let i = 0; i < 40; i++) { v = stepped(v, true, purse(1e6, 0)); up.push(v); }
    for (let i = 1; i < up.length; i++) expect(up[i]).toBeGreaterThan(up[i - 1]);
    for (let i = 0; i < 60; i++) { const w = stepped(v, false, purse(1e6, 0)); expect(w === 10 ? v >= 10 : w < v).toBe(true); v = w; } expect(v).toBe(10);
  });
  it("has names of their own for all buttons of a table", () => {
    for (const game of GAME_IDS) { const { g, id } = at(game), l = spots(g, id).map((s) => s.id); expect(new Set(l).size, game).toBe(l.length); for (const s of l) expect(s.length).toBeLessThan(9); }
  });
});
describe("several hands at one table", () => {
  it("piles chips, moves them and gives them back", () => {
    const { g, id } = at("roulette", 2); tap(g, id, "dmin"); tap(g, id, "f38"); tap(g, id, "f38"); tap(g, id, "f38", 1); tap(g, id, "f7", 1);
    expect(g.st(id).bets.map((b) => [b.pick, b.amount])).toEqual([[38, 20], [38, 10], [7, 10]]); expect(g.room.state.stats.wagered).toBe(0);
    tap(g, id, "a3"); expect(g.st(id).bets).toHaveLength(2); tap(g, id, "a3"); expect(g.st(id).state).toBe("idle"); expect(g.room.state.money).toBe(50_000); square(g);
    tap(g, id, "f3"); tap(g, id, "a1"); expect(g.st(id).state).toBe("running"); expect(g.room.state.stats.wagered).toBe(10);
    const b = at("baccarat"); tap(b.g, b.id, "f0"); tap(b.g, b.id, "f2"); expect(b.g.st(b.id).bets.map((x) => x.pick)).toEqual([2]);
  });
  it("books two presses in the same moment exactly once each", () => {
    const { g, id } = at("slots", 2); g.setMoney(300); tap(g, id, "dmax", 0); tap(g, id, "a1", 0); tap(g, id, "a1", 1);
    expect(g.st(id).bets).toHaveLength(1); expect(g.room.ledger.log.filter((e) => e.reason === "slots")).toHaveLength(1); square(g);
    const r = at("roulette", 2); r.g.setMoney(100); tap(r.g, r.id, "dflap"); tap(r.g, r.id, "dall"); tap(r.g, r.id, "f38"); tap(r.g, r.id, "f39", 1);
    expect(r.g.room.state.money).toBe(0); expect(r.g.st(r.id).bets).toHaveLength(1); expect(r.g.notes(1)).toContain("err.empty"); square(r.g);
  });
  it("lets a friend change the stake and press for you, unless the house rule forbids it", () => {
    const { g, id } = at("boiler", 2); tap(g, id, "a2"); expect(g.st(id).state).toBe("betting"); tap(g, id, "dmax", 1); tap(g, id, "a1", 1); expect(g.st(id).state).toBe("running");
    g.run(0.5); if (g.st(id).state === "running") { tap(g, id, "valve", 1); expect(g.st(id).bets[0].out).toBeGreaterThan(0); }
    const s = at("tower", 2); tap(s.g, s.id, "a1"); tap(s.g, s.id, "o1", 1); expect(s.g.st(s.id).open!.length + (s.g.st(s.id).state === "show" ? 1 : 0)).toBeGreaterThan(0);
    const o = at("tower", 2, 3, { own: true }); tap(o.g, o.id, "a1"); tap(o.g, o.id, "o1", 1); expect(o.g.st(o.id).open).toEqual([]); expect(o.g.notes(1)).toContain("err.notYours");
    const q = at("boiler", 2, 3, { own: true }); tap(q.g, q.id, "a2"); const was = q.g.st(q.id).desk!.n; tap(q.g, q.id, "dmax", 1); expect(q.g.st(q.id).desk!.n).toBe(was); tap(q.g, q.id, "a1", 1); expect(q.g.st(q.id).state).toBe("betting");
  });
  it("puts the one who climbs in into the barrel", () => {
    const { g, id } = at("cannon", 2); tap(g, id, "tube", 1); tap(g, id, "f0", 0); tap(g, id, "tube", 1); tap(g, id, "a1"); expect(g.st(id).turn).toBe(g.ids[1]);
  });
  it("ignores presses from far away, unknown names and floods of nonsense", () => {
    const { g, id } = at("slots"); tap(g, id, "nix"); tap(g, "t99", "a1"); g.send(0, { t: "tap", table: id, b: "a1" }); expect(g.st(id).state).toBe("idle");
  });
});
