import { describe, expect, it } from "vitest";
import { setup } from "./helpers";
import { ITEM_IDS, ROUNDS } from "../shared/balance";
import type { TableState } from "../shared/protocol";

/** Plays a whole run with a rich cash box and checks every phase, game, and item on the way. */
describe("whole run", { timeout: 60_000 }, () => {
  it("goes lobby → 8 rounds → finale → result and plays all eight games", () => {
    const g = setup(3, { seed: 3 });
    g.startRound();
    const played = new Set<string>();
    for (let round = 1; round <= ROUNDS; round++) {
      expect(g.room.state.phase).toBe("round");
      g.room.ledger.applyTransaction({ id: `test${round}`, pid: "", reason: "test", amount: 200000 });
      const bets: [string, number][] = [["boiler", 0], ["cannon", 1], ["slots", 0], ["crabs", 2], ["dice", 1], ["blackjack", 0], ["chests", 0], ["allin", 0]];
      for (const [table, pick] of bets) g.send(0, { t: "bet", table, step: "100", pick });
      for (const [table] of bets) {
        const t = g.room.state.tables.find((x) => x.id === table) as TableState;
        if (!t.flooded) expect(t.state, table).not.toBe("idle");
        played.add(table);
      }
      g.run(2.9);
      for (let i = 0; i < 3; i++) g.send(i, { t: "act", table: "allin", a: "press" });
      g.run(2);
      g.send(0, { t: "act", table: "boiler", a: "cashout" });
      g.send(0, { t: "act", table: "blackjack", a: "stand" });
      g.send(0, { t: "act", table: "chests", a: "open" });
      g.send(0, { t: "act", table: "chests", a: "leave" });
      g.run(30);
      expect(g.room.state.tables.every((t) => t.state === "idle")).toBe(true);
      g.run(328);
      expect(g.room.state.phase).toBe("payday");
      for (let i = 0; i < 3; i++) g.send(i, { t: "lever" });
      g.run(2);
      if (round < ROUNDS) {
        expect(g.room.state.phase).toBe("shop");
        const offer = g.room.state.offers[0];
        g.send(1, { t: "buy", item: offer });
        for (let i = 0; i < 3; i++) g.send(i, { t: "shopDone" });
        g.run(10.5);
        for (let s = 0; s < 2; s++) g.send(1, { t: "use", slot: 0, yaw: 0, pitch: 0 });
      }
    }
    expect(played.size).toBe(8);
    expect(g.room.state.phase).toBe("finale");
    for (let i = 0; i < 3; i++) g.send(i, { t: "lever" });
    g.run(4.2); // the wave rolls for four seconds
    expect(g.room.state.phase).toBe("result");
    expect(["secret", "saved"]).toContain(g.room.state.ending);
  }, 30_000);

  it("ends rich or saved when not everyone joins the finale bet", () => {
    for (const [extra, ending] of [[0, "saved"], [20000, "rich"]] as const) {
      const g = setup(2);
      g.startRound();
      for (let r = 1; r <= ROUNDS; r++) {
        g.room.ledger.applyTransaction({ id: `t${r}`, pid: "", reason: "t", amount: 40000 });
        if (r === ROUNDS) g.room.ledger.applyTransaction({ id: "trim", pid: "", reason: "t", amount: -(g.room.ledger.money - 27600 - extra) });
        g.run(364); g.send(0, { t: "lever" }); g.send(1, { t: "lever" }); g.run(2);
        if (r < ROUNDS) { g.send(0, { t: "shopDone" }); g.send(1, { t: "shopDone" }); g.run(10.5); }
      }
      g.run(46);
      expect(g.room.state.ending).toBe(ending);
    }
  });

  it("lets every one of the 12 items be used", () => {
    for (const item of ITEM_IDS) {
      const g = setup(2, { seed: 11 });
      g.startRound();
      const me = g.room.player(g.ids[0])!;
      const other = g.room.player(g.ids[1])!;
      me.body.x = 0; me.body.z = 3; other.body.x = 0; other.body.z = 1; other.body.y = me.body.y;
      me.lastLoss = 50;
      me.pub.items = [item];
      g.send(0, { t: "use", slot: 0, yaw: 0, pitch: 0 });
      expect(me.pub.items, item).toEqual([]);
    }
  });

  it("locks tables on the flooded deck until the diving bell is used", () => {
    const g = setup(1);
    g.startRound();
    g.run(245);
    g.send(0, { t: "bet", table: "slots", step: "10" });
    expect(g.room.state.tables.find((t) => t.id === "slots")!.flooded).toBe(true);
    expect(g.room.state.tables.find((t) => t.id === "slots")!.bets).toHaveLength(0);
  });

  it("enforces standing next to the table", () => {
    const g = setup(1, { noRange: false });
    g.startRound();
    g.send(0, { t: "bet", table: "slots", step: "10" });
    expect(g.room.state.tables.find((t) => t.id === "slots")!.bets).toHaveLength(0);
  });

  it("freezes the clock when nobody is connected", () => {
    const g = setup(1);
    g.startRound();
    g.room.leave("c0");
    const left = g.room.state.timeLeft;
    g.run(20);
    expect(g.room.state.timeLeft).toBe(left);
  });
});
