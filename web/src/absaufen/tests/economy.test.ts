import { describe, expect, it } from "vitest";
import { Ledger } from "../server/economy";
import { billFor } from "../shared/balance";
import { setup } from "./helpers";

describe("shared cash box", () => {
  it("never goes negative and never books the same id twice", () => {
    const l = new Ledger();
    expect(l.applyTransaction({ id: "a", pid: "", reason: "advance", amount: 100 })).toBe(true);
    expect(l.applyTransaction({ id: "a", pid: "", reason: "advance", amount: 100 })).toBe(false);
    expect(l.applyTransaction({ id: "b", pid: "p", reason: "bet", amount: -101 })).toBe(false);
    expect(l.applyTransaction({ id: "c", pid: "p", reason: "bet", amount: 1.5 })).toBe(false);
    expect(l.money).toBe(100);
    expect(l.applyTransaction({ id: "d", pid: "p", reason: "bet", amount: -100 })).toBe(true);
    expect(l.money).toBe(0);
  });

  it("pays the advance at round start", () => {
    const g = setup(2);
    g.startRound();
    expect(g.room.state.phase).toBe("round");
    expect(g.room.state.bill).toBe(billFor(1, 2));
    expect(g.room.state.money).toBe(Math.round(billFor(1, 2) * 0.6));
  });

  it("gives the whole box to the first ALL bet; the second one is told it is empty", () => {
    const g = setup(2);
    g.startRound();
    g.send(0, { t: "bet", table: "boiler", step: "all" });
    g.send(1, { t: "bet", table: "cannon", step: "all", pick: 0 });
    expect(g.room.state.money).toBe(0);
    expect(g.inbox.get("c1")!.some((m) => m.t === "note" && m.n.key === "err.empty")).toBe(true);
    expect(g.room.state.tables.find((t) => t.id === "cannon")!.bets).toHaveLength(0);
  });

  it("rejects a bet that is larger than the box and unknown messages", () => {
    const g = setup(1);
    g.startRound();
    g.send(0, { t: "bet", table: "slots", step: "100" });
    const money = g.room.state.money;
    g.send(0, { t: "bet", table: "slots", step: "99999" });
    g.send(0, { t: "money", amount: 5000 });
    g.send(0, { t: "bet", table: "slots", step: "100", money: 1e9 });
    expect(g.room.state.money).toBe(money);
  });

  it("uses the lifebuoy once, then the ship sinks", () => {
    const g = setup(1);
    g.startRound();
    g.run(360 + 3);
    expect(g.room.state.phase).toBe("payday");
    g.run(21);
    expect(g.room.state.lastBill).toMatchObject({ paid: false, buoy: true });
    expect(g.room.state.money).toBe(0);
    g.send(0, { t: "shopDone" }); g.run(0.2);
    g.run(10.2 + 363 + 21);
    expect(g.room.state.phase).toBe("result");
    expect(g.room.state.ending).toBe("sunk");
    g.send(0, { t: "again" });
    expect(g.room.state.phase).toBe("lobby");
    expect(g.room.state.money).toBe(0);
  });

  it("settles a running bet normally when the player disconnects and lets them come back", () => {
    const g = setup(2);
    g.startRound();
    g.send(0, { t: "bet", table: "cannon", step: "100", pick: 0 });
    const welcome = g.inbox.get("c0")!.find((m) => m.t === "welcome") as { token: string };
    g.room.leave("c0");
    expect(g.room.state.players.find((p) => p.id === g.ids[0])!.asleep).toBe(true);
    expect(g.room.state.players.find((p) => p.id === g.ids[1])!.host).toBe(true);
    g.run(14);
    expect(g.room.state.tables.find((t) => t.id === "cannon")!.state).toBe("idle");
    expect(g.room.join("c9", "other", welcome.token)).toBe(g.ids[0]);
    expect(g.room.state.players).toHaveLength(2);
  });
});
