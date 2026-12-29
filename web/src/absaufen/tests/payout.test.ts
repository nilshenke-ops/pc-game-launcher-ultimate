// One order of calculation for all bonuses, on every table and for every pair of things.
import { describe, expect, it } from "vitest";
import { GAME_IDS, MAX_BONUS, type ItemId } from "../shared/balance";
import { payout, type Boost } from "../server/payout";
import { MODULES } from "../server/games";
import { SECTION_GAMES } from "../shared/balance";
import { buildLevel } from "../shared/halls";

import { levelWith, setup } from "./helpers";

describe("payout", () => {
  it("adds bonuses to the win only and stops at +150 %", () => {
    expect(payout(100, 2, {}).paid).toBe(200); expect(payout(100, 2, { hook: true }).paid).toBe(250); expect(payout(100, 2, { happy: true }).paid).toBe(210); expect(payout(200, 2.1, { happy: true }).paid).toBe(442);
    expect(payout(100, 2, { hook: true, fizz: true, camera: true, hubris: 3, mic: 1, happy: true, amp: 2 }).net).toBe(100 + 100 * MAX_BONUS);
    expect(payout(100, 1, { hook: true, happy: true })).toMatchObject({ paid: 100, net: 0, usedHook: false });
  });
  it("gives losses back in one order and never more than the stake", () => {
    expect(payout(100, 0, { police: true }).paid).toBe(50); expect(payout(100, 0, { insure: 1 }).paid).toBe(25); expect(payout(1000, 0, { insure: 2 }).paid).toBe(437); expect(payout(100, 0, { police: true, insure: 1 }).paid).toBe(62);
    expect(payout(100, 0, { figure: true, police: true, insure: 3 })).toMatchObject({ paid: 100, usedPolice: false }); expect(payout(100, 0.5, { police: true }).paid).toBe(75);
    for (let n = 0; n < 40; n++) expect(payout(99, 0, { police: true, insure: n, amp: n }).paid).toBeLessThanOrEqual(99);
  });
  it("pays only the win of a free stake", () => { expect(payout(100, 2, { free: true }).paid).toBe(100); expect(payout(100, 0, { free: true })).toMatchObject({ paid: 0, net: 0 }); expect(payout(100, 1, { free: true }).paid).toBe(0); expect(payout(100, 0.5, { free: true, figure: true }).paid).toBe(0); });
});

const boosts: [string, (g: ReturnType<typeof setup>, table: string) => void, Boost][] = [
  ["nothing", () => {}, {}], ["happy hour", (g, t) => { g.room.state.happyGame = t; g.room.state.happyUntil = g.room.now + 900; }, { happy: true }],
  ["hook", (g) => { g.room.player(g.ids[0])!.hook = true; }, { hook: true }], ["police", (g) => { g.room.player(g.ids[0])!.police = true; }, { police: true }],
  ["fizz", (g) => { g.room.player(g.ids[0])!.fizzUntil = g.room.now + 900; }, { fizz: true }], ["camera", (g) => { g.room.player(g.ids[0])!.cameraUntil = g.room.now + 900; }, { camera: true }],
  ["figure", (g) => { g.room.state.auras.push({ pid: g.ids[0], kind: "figure", until: g.room.now + 900 }); }, { figure: true }],
  ["upgrades", (g) => { g.room.state.upgrades = { hubris: 1, insure: 2 }; }, { hubris: 1, insure: 2 }],
];
describe("every table with every bonus shows exactly what was booked", () => {
  for (const game of GAME_IDS) it(game, { timeout: 30_000 }, () => {
    const section = Math.max(0, SECTION_GAMES.findIndex((l) => l.includes(game))), level = levelWith(buildLevel, section, [game]);
    const wish = game === "keno" ? { nums: [3, 4, 5, 6, 7] } : game === "depth" ? { pick: 50, nums: [1] } : game === "plinko" || game === "mines" ? { pick: 3 } : game === "roulette" ? { pick: 38 } : {};
    let won = 0, lost = 0;
    for (const [name, arm, b] of boosts) for (let seed = 1; seed <= 4; seed++) {
      const g = setup(1, { seed: seed * 17, level: level - section * 3 }); g.toHarbour();
      if (section) { const r = g.room as unknown as { toHarbour(n: number): void }; r.toHarbour(section * 3 + 1); }
      g.sail(); g.setMoney(50_000); const id = g.table(game), base = MODULES[game].window; expect(id, game).toBeTruthy(); arm(g, id);
      const before = g.room.state.money, rat = g.room.state.stats.won;
      g.send(0, { t: "bet", table: id, amount: Math.min(200, g.st(id).limit), ...wish }); expect(g.st(id).bets, `${game} ${name}: ${g.notes(0)}`).toHaveLength(1);
      if (game === "allin") { g.run(3.1); g.send(0, { t: "act", table: id, a: "press" }); }
      if (base && game !== "allin") g.send(0, { t: "act", table: id, a: "go" });
      for (let i = 0; i < 900 && g.st(id).state !== "show"; i++) { g.run(0.1); for (const a of ["cashout", "stand", "step", "roll"]) if (i > 4) g.send(0, { t: "act", table: id, a }); if (i > 4 && i % 3 === 0) g.send(0, { t: "act", table: id, a: i > 7 ? "leave" : "open", n: i % 25 }); if (game === "poker") g.send(0, { t: "act", table: id, a: "draw", nums: [0, 1] }); }
      const t = g.st(id); expect(t.state, `${game} ${name}`).toBe("show");
      const net = t.bets.reduce((n, x) => n + x.paid! - x.amount, 0); expect(g.room.state.money - before, `${game} ${name}`).toBe(net);
      if (net > 0) { won++; if (b.happy || b.hook) expect(net).toBeGreaterThan(0); } else if (net < 0) lost++; if (b.figure) expect(net).toBeGreaterThanOrEqual(0); expect(rat).toBe(0);
    }
    expect(won + lost, game).toBeGreaterThan(0);
  });
});

describe("every pair of things", () => {
  const list: ItemId[] = ["grate", "police", "hook", "lock", "tooth", "oyster", "eel", "fizz", "harpoon", "camera", "mic", "hourglass", "figure", "pump", "bell", "boots"];
  const level = levelWith(buildLevel, 0, ["roulette", "slots"]);
  // one test for each first thing: slow machines get their time per row, not for all 512 rounds together
  it.each(list)("%s: books nothing twice, never goes negative and earns nothing without a game", { timeout: 60_000 }, (a) => {
    for (const b of list) for (const factor of [2, 0]) {
      const g = setup(1, { seed: 5, level }); g.startRound(); g.run(3); g.setMoney(2000); g.run(62); const me = g.room.player(g.ids[0])!, id = g.table("roulette"), room = g.room as unknown as { rng: { int(n: number): number; float(): number }; itemProp(i: ItemId, x: number, y: number, z: number): { id: string; held: string } };
      room.rng = { int: () => (factor ? 1 : 0), float: () => 0.9 }; // wheel: red one or zero; tooth: lost
      const use = (item: ItemId) => { const o = room.itemProp(item, me.body.x, me.body.y, me.body.z); g.send(0, { t: "throw", yaw: 0, pitch: 0, soft: true }); o.held = me.id; me.carrying = o.id; g.send(0, { t: "use", slot: 2, yaw: 0, pitch: 0, table: id }); if (item === "harpoon") g.send(0, { t: "consent", yes: false }); };
      use(a); use(b); const start = g.room.state.money; g.send(0, { t: "bet", table: id, amount: 100, pick: 37 }); g.send(0, { t: "act", table: id, a: "go" }); g.run(8.2);
      const t = g.st(id); expect(t.state, `${a}+${b}`).toBe("show"); const bet = t.bets[0]; expect(g.room.state.money, `${a}+${b}`).toBe(start - (bet.free ? 0 : bet.amount) + bet.paid!);
      expect(bet.paid! - (bet.free ? 0 : bet.amount)).toBeLessThanOrEqual(bet.amount * (1 + MAX_BONUS)); g.run(4);
      const mid = g.room.state.money; use(a); use(b); use(a); use(b); const end = g.room.state.money, loss = bet.free ? 0 : bet.amount - bet.paid!;
      expect(end).toBeGreaterThanOrEqual(0);
      const back = a === "hourglass" || b === "hourglass" ? Math.max(0, 2000 - mid) : 0; // the hourglass returns to a till that existed
      expect(end - mid, `${a}+${b}`).toBeLessThanOrEqual(Math.max(0, loss) + back); expect(new Set(g.room.ledger.log.map((x) => x.id)).size).toBe(g.room.ledger.log.length);
    }
  });
});
