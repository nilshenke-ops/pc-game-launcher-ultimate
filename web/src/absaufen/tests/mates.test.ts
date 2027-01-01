// The two shipmates of a lonely captain, and the playground with its toolbox.
import { describe, expect, it } from "vitest";
import { MATE_STAKE } from "../server/mates";
import { GameRoomCore } from "../server/room";
import { firstBill, MAX_MONEY } from "../shared/balance";
import { buildLevel } from "../shared/halls";
import { COURTS } from "../shared/sport";
import { clientMessage } from "../shared/protocol";
import { Ledger } from "../server/economy";
import { levelWith, setup } from "./helpers";

type Inner = { players: Map<string, { body: { x: number; y: number; z: number }; pub: { off: string[]; bot?: boolean }; carriedBy: string[]; carrying: unknown }> };
const inner = (g: ReturnType<typeof setup>) => g.room as unknown as Inner;
const mates = (g: ReturnType<typeof setup>) => [...inner(g).players.values()].filter((p) => p.pub.bot);
const alone = (rules?: object, level = levelWith(buildLevel, 0, ["roulette", "crabs", "blackjack"])) => { const g = setup(1, { level }); g.send(0, { t: "mates", on: true }); g.startRound(rules); return g; };
const go = (g: ReturnType<typeof setup>, x: number, y: number, z: number) => { const b = inner(g).players.get(g.ids[0])!.body; Object.assign(b, { x, y, z }); };

describe("shipmates", () => {
  it("come in the number that was asked for and play by themselves", () => {
    const g = setup(1, { level: levelWith(buildLevel, 0, ["roulette", "crabs", "slots"]) });
    for (const n of [5, 3, 1]) { g.send(0, { t: "mates", on: true, n }); expect(mates(g)).toHaveLength(n); }
    g.send(0, { t: "mates", on: true, n: 0 }); expect(mates(g)).toHaveLength(0);
    g.send(0, { t: "mates", on: true, n: 3 }); g.startRound(); g.setMoney(5000); g.run(70);
    const by = new Set(g.room.ledger.log.filter((b) => b.id.startsWith("bet:") && b.pid.startsWith("m")).map((b) => b.pid)); expect(by.size).toBeGreaterThan(1);
  });
  it("come only to people who sail alone, and change neither bill nor wages", () => {
    const g = alone(); expect(mates(g)).toHaveLength(2); expect(g.room.state.bill).toBe(firstBill(1)); expect(g.room.state.players.filter((p) => p.host)).toHaveLength(1);
    g.send(0, { t: "mates", on: false }); expect(mates(g)).toHaveLength(0);
    const two = setup(2); two.send(0, { t: "mates", on: true }); expect(mates(two)).toHaveLength(0);
  });
  it("leave as soon as a second person comes aboard", () => {
    const g = setup(1); g.send(0, { t: "mates", on: true }); expect(mates(g)).toHaveLength(2);
    g.room.join("late", "Late"); g.run(0.2); expect(mates(g)).toHaveLength(0);
  });
  it("walk along and never lie in a saved trip", () => {
    const g = alone(), l = g.room.level; go(g, l.spawn.x, l.spawn.y, l.spawn.z - 7); g.run(6);
    const me = inner(g).players.get(g.ids[0])!.body; for (const m of mates(g)) expect(Math.hypot(m.body.x - me.x, m.body.z - me.z)).toBeLessThan(4);
    const s = g.room.save(); expect(s.players).toHaveLength(1);
  });
  it("place one small stake each when they are called to an easy table", () => {
    const g = alone(); g.setMoney(20_000); const t = g.room.level.tables.find((x) => x.game === "roulette")!; go(g, t.x, t.y, t.z + 4); g.run(1);
    g.send(0, { t: "ping", x: t.x, y: t.y + 1, z: t.z }); g.run(12);
    const bets = g.room.ledger.log.filter((b) => b.id.startsWith("bet:") && b.pid.startsWith("m")); expect(bets).toHaveLength(2);
    for (const b of bets) expect(-Number(b.amount)).toBeLessThanOrEqual(Math.max(10, Math.ceil((g.room.state.bill * MATE_STAKE) / 10) * 10));

  });
  it("refuse tables that need decisions", () => {
    const g = alone(); g.setMoney(20_000); const t = g.room.level.tables.find((x) => x.game === "blackjack")!; go(g, t.x, t.y, t.z + 4); g.run(1);
    g.send(0, { t: "ping", x: t.x, y: t.y + 1, z: t.z }); g.run(8);
    expect(g.notes(0)).toContain("note.mateNo"); expect(g.room.ledger.log.some((b) => b.id.startsWith("bet:"))).toBe(false);
  });
  it("carry somebody without legs to the place", () => {
    const g = alone(), l = g.room.level, p = inner(g).players.get(g.ids[0])!; go(g, l.spawn.x, l.spawn.y, l.spawn.z); p.pub.off = ["legs"]; g.run(1);
    g.send(0, { t: "ping", x: l.spawn.x, y: l.spawn.y, z: l.spawn.z - 6 }); let carried = false; for (let i = 0; i < 40; i++) { g.run(0.25); carried ||= p.carriedBy.length > 0; }
    expect(carried).toBe(true); expect(Math.abs(p.body.z - (l.spawn.z - 6))).toBeLessThan(2.5); expect(p.carriedBy).toHaveLength(0);
  });
  it("find their way in every hall within seconds", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const g = alone(undefined, seed), l = g.room.level;
      for (const t of l.tables.slice(0, 4)) { go(g, t.x, t.y + 0.05, t.z + 2.2); g.run(7); const me = inner(g).players.get(g.ids[0])!.body; for (const m of mates(g)) expect(Math.hypot(m.body.x - me.x, m.body.z - me.z), `${seed} ${t.id}`).toBeLessThan(7); }
    }
  }, 60_000);
});

describe("playground", () => {
  const play = () => { const g = setup(1); g.send(0, { t: "rules", minutes: 5, difficulty: 1, money: 0, noLimit: false, endless: false, marks: 4, harbour: 0, play: true }); g.send(0, { t: "start" }); g.run(0.2); return g; };
  it("opens at once with a stopped clock and keeps nothing", () => {
    const g = play(), s = g.room.state; expect(s.phase).toBe("round"); expect(s.frozen).toBe(true); const left = s.timeLeft; g.run(5); expect(g.room.state.timeLeft).toBe(left); expect(g.room.running).toBe(false);
    g.setMoney(1_000_000); g.run(1); expect(g.inbox.get("c0")!.some((m) => m.t === "feat" || m.t === "unlock" || m.t === "save")).toBe(false);
  });
  it("has working tools", () => {
    const g = play(), tool = (m: object) => { g.send(0, { t: "tool", ...m }); g.run(0.1); };
    tool({ do: "money", n: 5000 }); expect(g.room.state.money).toBe(5000);
    for (let h = 0; h < 4; h++) { tool({ do: "hall", n: h }); expect(g.room.state.round).toBe(h * 3 + 1); expect(g.room.level.tables.length).toBeGreaterThan(3); expect(g.room.state.phase).toBe("round"); }
    const t = g.room.level.tables[2]; tool({ do: "go", id: t.id }); const b = inner(g).players.get(g.ids[0])!.body; expect(Math.hypot(b.x - t.x, b.z - t.z)).toBeLessThan(3.2);
    const n = (g.room as unknown as { props: unknown[] }).props.length; tool({ do: "item", id: "eel" }); expect((g.room as unknown as { props: unknown[] }).props.length).toBe(n + 1);
    tool({ do: "clock" }); expect(g.room.state.frozen).toBeFalsy(); tool({ do: "clock", n: 15 }); g.run(2); expect(g.room.state.timeLeft).toBeLessThan(15);
    tool({ do: "event", id: "blackout" }); expect(g.room.state.event?.id).toBe("blackout");
  });
  it("lends its tools to nobody else", () => {
    const g = setup(1); g.startRound(); const money = g.room.ledger.money; g.send(0, { t: "tool", do: "money", n: 99999 }); g.send(0, { t: "tool", do: "hall", n: 3 }); g.run(0.2);
    expect(g.room.ledger.money).toBe(money); expect(g.room.state.round).toBe(1);
    expect(clientMessage.safeParse({ t: "tool", do: "money", n: 1e12 }).success).toBe(false);
  });
});

describe("shipmates at the sports ground", () => {
  it("wait at the board and keep off the court while one plays", () => {
    for (const sport of ["tennis", "volley", "bowling"] as const) {
      const g = setup(1); g.send(0, { t: "mates", on: true, n: 5 }); g.toHarbour(); const b = COURTS[sport].board; go(g, b.x, 0, b.z + 1.7); g.run(1);
      g.send(0, { t: "sport", do: "join", sport }); g.send(0, { t: "sport", do: "start" }); g.run(9); expect(g.room.state.sports!.find((m) => m.sport === sport)!.phase).not.toBe("wait");
      const on = g.room.state.sports!.find((m) => m.sport === sport)!.seats.map((q) => q.pid), rest = [...inner(g).players].filter(([id, p]) => p.pub.bot && !on.includes(id)); expect(rest.length).toBe(sport === "volley" ? 2 : 4); // one of them plays along (at volleyball three), the others watch
      for (const [, m] of rest) expect(Math.hypot(m.body.x - b.x, m.body.z - b.z), sport).toBeLessThan(4);
    }
  });
});
describe("very big tills", () => {
  it("count every chip past the safe whole numbers", () => {
    const l = new Ledger(); l.applyTransaction({ id: "a", pid: "", reason: "t", amount: MAX_MONEY }); l.applyTransaction({ id: "b", pid: "", reason: "t", amount: MAX_MONEY }); l.applyTransaction({ id: "c", pid: "", reason: "t", amount: 1 });
    expect(l.exact).toBe(18_000_000_000_000_001n); expect(l.money).toBe(MAX_MONEY); expect(l.applyTransaction({ id: "d", pid: "", reason: "t", amount: -(l.exact + 1n) })).toBe(false);
    expect(l.applyTransaction({ id: "e", pid: "", reason: "t", amount: 0.5 })).toBe(false);
  });
  it("survive saving and loading", () => {
    const g = setup(1); g.startRound({ endless: true }); g.room.ledger.applyTransaction({ id: "big", pid: "", reason: "test", amount: 12_345_678_901_234_567_890n }); g.run(0.2);
    const exact = g.room.ledger.exact, s = JSON.parse(JSON.stringify(g.room.save())); expect(g.room.state.bank).toBe(String(exact)); expect(s.bank).toBe(String(exact));
    const r = GameRoomCore.restore({ code: "ABCDE", send: () => {}, noRange: true, seed: 7 } as never, s); expect(r!.ledger.exact).toBe(exact);
  });
});
