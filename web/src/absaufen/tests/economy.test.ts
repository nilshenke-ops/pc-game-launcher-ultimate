import { HALL_STAKES } from "../shared/ways";
import { describe, expect, it } from "vitest";
import { Ledger } from "../server/economy";
import { TIMING, BILLS, PARTS, advanceFor, chipValues, firstBill, nextBill, nice, surplusMarks, tableLimit } from "../shared/balance";
import { buildLevel } from "../shared/halls";

import { GameRoomCore } from "../server/room";
import { RoomHost } from "../server/host";
import { PROTOCOL } from "../shared/protocol";
import { levelWith, setup } from "./helpers";

const L1 = levelWith(buildLevel, 0, ["roulette", "slots", "helm", "blackjack"]);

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

  it("follows the bill formula", () => {
    for (let r = 2; r <= 12; r++) expect(nextBill(BILLS[r - 2], 0, r)).toBe(BILLS[r - 1]);
    expect(nextBill(800, 400, 2)).toBe(nice((800 + 300) * (1100 / 800)));
    expect(nice(1234567)).toBe(1200000);
    expect([advanceFor(1000, 0), advanceFor(1000, 120), advanceFor(1000, 300), advanceFor(1000, 5000)]).toEqual([300, 180, 0, 0]);
    expect(surplusMarks(1099, 1000, 0)).toBe(0); expect(surplusMarks(1100, 1000, 0)).toBe(1); expect(surplusMarks(9000, 1000, 3)).toBe(25);
    let b = 800; for (let r = 2; r < 60; r++) { b = nextBill(b, b * 3, r, 1.06); expect(Number.isSafeInteger(b)).toBe(true); }
    for (const bill of [800, 2700, 46000, 2900000]) { const c = chipValues(bill); expect(c[0]).toBeGreaterThanOrEqual(10); expect(c.at(-1)!).toBeLessThanOrEqual(tableLimit(bill, "roulette")); expect([...c].sort((x, y) => x - y)).toEqual(c); }
  });

  it("fills the box up at the start of the round and names the advance separately", () => {
    const g = setup(2); g.startRound();
    const s = g.room.state;
    expect(s.phase).toBe("round"); expect(s.bill).toBe(firstBill(2)); expect(s.advance).toBe(s.bill * 0.3); expect(s.money).toBe(s.advance);
    g.setMoney(s.bill * 2); g.payday(); g.sail();
    expect(g.room.state.advance).toBe(0); expect(g.room.state.money).toBeGreaterThan(0); // whoever has more gets nothing
  });

  it("lets the first of two ALL bets win; the later one gets a clear answer", () => {
    const g = setup(2, { level: L1 }); g.startRound({ noLimit: true });
    g.send(0, { t: "bet", table: g.table("helm"), amount: 0, all: true });
    g.send(1, { t: "bet", table: g.table("roulette"), amount: 0, all: true, pick: 37 });
    expect(g.room.state.money).toBe(0);
    expect(g.notes(1)).toContain("err.empty");
    expect(g.st(g.table("roulette")).bets).toHaveLength(0);
  });

  it("keeps the table limit, the smallest bet and unknown messages in check", () => {
    const g = setup(1, { level: L1 }); g.startRound(); g.setMoney(5000);
    const id = g.table("roulette"), limit = g.st(id).limit;
    expect(limit).toBe(nice(nice(g.room.state.bill * 0.6) * HALL_STAKES[0].limit)); // the promenade is the hall of small stakes
    g.send(0, { t: "bet", table: id, amount: limit + 1, pick: 37 }); expect(g.notes(0)).toContain("err.limit");
    g.send(0, { t: "bet", table: id, amount: 9, pick: 37 }); expect(g.notes(0)).toContain("err.minBet");
    g.send(0, { t: "bet", table: id, amount: -5, pick: 37 }); g.send(0, { t: "money", amount: 5000 }); g.send(0, { t: "bet", table: id, amount: 1.5, pick: 37 });
    expect(g.room.state.money).toBe(5000);
    g.send(0, { t: "bet", table: id, amount: 1, all: true, pick: 37 }); expect(g.room.state.money).toBe(5000 - limit); // ALL goes up to the limit
  });

  it("uses the lifebuoy once, then the ship sinks", () => {
    const g = setup(1); g.startRound({}); /* without the last chance, which has tests of its own */ g.run(303);
    expect(g.room.state.phase).toBe("payday");
    g.run(31);
    expect(g.room.state.phase).toBe("harbour"); expect(g.room.state.lastBill).toMatchObject({ paid: false, buoy: true }); expect(g.room.state.money).toBe(0);
    g.sail(); g.run(303); expect(g.room.state.phase).toBe("payday");
    for (let i = 0; i < 40 && g.room.state.phase === "payday"; i++) g.run(1);
    expect(g.room.state.phase).toBe("sinking"); g.run(8);
    expect(g.room.state.ending).toBe("sunk");
    g.send(0, { t: "again" });
    expect(g.room.state.phase).toBe("lobby"); expect(g.room.state.money).toBe(0);
  });

  it("covers a small gap on payday with a part of the suit, only for the person who gives it", () => {
    const g = setup(2); g.startRound(); g.setMoney(g.room.state.bill - 20);
    g.each({ t: "interact", target: "bell" }); g.run(2); expect(g.room.state.phase).toBe("payday");
    g.send(1, { t: "pawn", part: "eye" });
    expect(g.room.state.money).toBe(g.room.state.bill); expect(g.room.state.players[1].off).toEqual(["eye"]);
    g.send(0, { t: "pawn", part: "legs" }); expect(g.room.state.players[0].off).toEqual([]); // nothing missing any more
    g.each({ t: "lever" }); g.run(2 + TIMING.paid);
    expect(g.room.state.lastBill).toMatchObject({ paid: true });
    const marks = g.room.state.marks;
    g.send(0, { t: "redeem", pid: g.ids[1], part: "eye" }); expect(g.room.state.marks).toBe(marks - PARTS.eye.marks - 2); expect(g.room.state.players[1].off).toEqual([]);
  });
});

describe("what the screen shows is what was booked", () => {
  it("puts the booked amount on every bet", () => {
    const g = setup(1, { level: L1, seed: 5 }); g.startRound(); g.setMoney(20000);
    const id = g.table("roulette"); let checked = 0;
    for (let i = 0; i < 8; i++) {
      const before = g.room.state.money; g.send(0, { t: "bet", table: id, amount: 100, pick: 37 }); g.send(0, { t: "bet", table: id, amount: 50, pick: 5 });
      g.send(0, { t: "act", table: id, a: "go" }); g.run(8.2);
      const t = g.st(id); if (t.state !== "show") continue;
      expect(g.room.state.money - before).toBe(t.bets.reduce((n, b) => n + b.paid! - b.amount, 0)); checked++; g.run(4);
    }
    expect(checked).toBeGreaterThan(3);
  });
});

describe("silent connections", () => {
  it("lets somebody doze off after 20 silent seconds, hands over the captain and wakes them again", () => {
    const g = setup(2); g.startRound();
    for (let i = 0; i < 30 * 21; i++) { if (i % 60 === 0) g.send(1, { t: "hb", at: 0 }); g.room.tick(); }
    expect(g.room.state.players[0].asleep).toBe(true); expect(g.room.state.players[1].host).toBe(true);
    g.send(0, { t: "hb", at: 0 }); g.room.tick(); expect(g.room.state.players[0].asleep).toBe(false);
    g.send(0, { t: "hb", at: 0, away: true }); g.room.tick(); expect(g.room.state.players[0].asleep).toBe(true);
  });
  it("stops the clock while nobody is there", () => {
    const g = setup(1); g.startRound(); g.send(0, { t: "hb", at: 0, away: true });
    const before = g.room.state.timeLeft; for (let i = 0; i < 300; i++) g.room.tick(); expect(g.room.state.timeLeft).toBe(before);
  });
  it("settles a running bet normally when the player disconnects and lets them come back", () => {
    const g = setup(2, { level: L1 }); g.startRound(); const id = g.table("helm");
    g.send(0, { t: "bet", table: id, amount: 100 });
    const welcome = g.inbox.get("c0")!.find((m) => m.t === "welcome") as { token: string };
    g.room.leave("c0");
    expect(g.room.state.players.find((p) => p.id === g.ids[0])!.asleep).toBe(true); expect(g.room.state.players.find((p) => p.id === g.ids[1])!.host).toBe(true);
    g.run(16); expect(g.st(id).state).toBe("idle");
    expect(g.room.join("c9", "other", welcome.token)).toBe(g.ids[0]); expect(g.room.state.players).toHaveLength(2);
  });
});

describe("coming back", () => {
  const token = (g: ReturnType<typeof setup>, i: number) => (g.inbox.get(`c${i}`)!.find((m) => m.t === "welcome") as { token: string }).token;
  it("lets a figure walk at once after a reconnect (the client counts its steps from zero again)", () => {
    const g = setup(1); g.startRound();
    const step = (i: number, mz: number) => g.send(0, { t: "in", seq: i, mx: 0, mz, yaw: 0, pitch: 0, run: false, jump: false, crouch: false });
    for (let i = 1; i <= 300; i++) { step(i, 0); if (i % 2) g.room.tick(); }
    const t = token(g, 0); g.room.leave("c0"); g.room.tick(); g.room.join("c1", "Bot0", t); g.conns[0] = "c1";
    const z = g.room.player(g.ids[0])!.body.z;
    for (let i = 1; i <= 30; i++) { step(i, 1); g.room.tick(); }
    expect(Math.abs(g.room.player(g.ids[0])!.body.z - z)).toBeGreaterThan(1);
  });

  it("continues a saved run after the server was restarted and gives open bets back", () => {
    const g = setup(2, { level: L1 }); g.startRound(); const tokens = [0, 1].map((i) => token(g, i));
    g.run(30); const before = g.room.state.money, left = g.room.state.timeLeft, id = g.table("helm");
    g.room.player(g.ids[1])!.pub.items = ["hook"];
    g.send(0, { t: "bet", table: id, amount: 100 }); g.room.tick(); expect(g.room.state.money).toBe(before - 100);
    const saved = JSON.parse(JSON.stringify(g.room.save()));
    const next = GameRoomCore.restore({ code: "ABCDE", noRange: true, send: () => {} }, saved)!;
    expect(next.state.money).toBe(before); expect(next.state.phase).toBe("round"); expect(next.state.players.every((p) => p.asleep)).toBe(true);
    for (let i = 0; i < 90; i++) next.tick(); expect(Math.abs(next.state.timeLeft - left)).toBeLessThan(0.1); // the clock waits for the crew
    expect(next.join("n0", "Bot0", tokens[0])).toBe(g.ids[0]); expect(next.join("n1", "Bot1", tokens[1])).toBe(g.ids[1]);
    expect(next.state.players[1].items).toEqual(["hook"]); expect(next.state.players.filter((p) => p.host)).toHaveLength(1);
    next.message("n1", { t: "bet", table: id, amount: 20 });
    for (let i = 0; i < 300; i++) { if (i % 60 === 0) for (const c of ["n0", "n1"]) next.message(c, { t: "hb", at: 0 }); next.tick(); }
    expect(next.state.stats.wagered).toBe(20); /* the stake that was given back never counted */ expect(next.state.timeLeft).toBeLessThan(left - 5);
    expect(GameRoomCore.restore({ code: "ABCDE", send: () => {} }, { v: 99 } as never)).toBeNull();
  });

  it("keeps a trip when the whole crew leaves, for days, and refuses to overwrite it", async () => {
    const v = String(PROTOCOL); let store: unknown = null; const got: { t: string; s?: { phase: string; round: number } }[] = [];
    const socket = { send: (d: string) => { got.push(JSON.parse(d)); }, close: () => {} };
    const host = new RoomHost("ABCDE", undefined, { store: (s) => { store = s && JSON.parse(JSON.stringify(s)); } });
    const c = host.connect(socket, { v, name: "A", create: "1" })!; const t = (got.find((m) => m.t === "welcome") as unknown as { token: string }).token;
    c.message(JSON.stringify({ t: "start" })); c.close();
    const core = host.room!; for (let i = 0; i < 30 * 62; i++) core.tick();
    expect(core.isEmpty).toBe(true); await new Promise((r) => setTimeout(r, 120));
    expect(host.room).toBeNull(); expect(host.parked).toBe(true); expect(store).not.toBeNull();
    expect(host.connect(socket, { v, name: "X", create: "1" })).toBeNull();
    const later = new RoomHost("ABCDE", undefined, { saved: store as never }); got.length = 0;
    const back = later.connect(socket, { v, name: "A", token: t })!; expect(back).not.toBeNull();
    expect(got.find((m) => m.t === "state")!.s).toMatchObject({ phase: "harbour", round: 1 }); expect(later.room!.state.players).toHaveLength(1);
    later.stop(); host.stop();
  });
});
