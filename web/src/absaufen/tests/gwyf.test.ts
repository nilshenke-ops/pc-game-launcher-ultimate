// What was still missing beside the big model: stakes that grow from hall to hall, friends through the hoop, a rubber fish, own figures and a report.
import { beforeEach, describe, expect, it } from "vitest";
import { addRound, CAREER_LAST, NO_CAREER } from "../client/settings";
import { KEPT, plain, trouble, troubles } from "../client/trouble";
import { MATES_MAX } from "../server/mates";
import { MIN_BET } from "../shared/balance";
import { buildLevel } from "../shared/halls";
import { HARBOUR } from "../shared/level";
import type { DayEntry, DayRow } from "../shared/protocol";
import { leastOf, newDesk, purse, stakeOf } from "../shared/spots";
import { setup } from "./helpers";

type P = { id: string; kind: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; held: string };
const props = (g: ReturnType<typeof setup>) => (g.room as unknown as { props: P[] }).props;

describe("smallest stakes", () => {
  it("grow from hall to hall, stay below the golden table and never above what there is", () => {
    const least = [0, 1, 2, 3].map((h) => leastOf(5000, false, h)); expect(least[0]).toBe(MIN_BET); for (let h = 1; h < 4; h++) expect(least[h]).toBeGreaterThan(least[h - 1]);
    expect(leastOf(5000, true, 3)).toBeGreaterThan(least[3]); expect(leastOf(0, false, 3)).toBe(MIN_BET);
    expect(purse(40, 5000, false, 1, false, 3)).toEqual({ cap: 40, low: 40 }); expect(stakeOf({ ...newDesk("slots", 5000), n: 1 }, purse(1e6, 5000, false, 1, false, 3))).toBe(least[3]);
  });
  it("are kept by the server, but the last chips and a locked till always get through", () => {
    const seed = [...Array(60).keys()].find((s) => buildLevel(s, 3).tables.some((t) => t.deck === 3 && t.game === "roulette" && !t.vip))!, g = setup(1, { level: seed }); g.startRound();
    const room = g.room as unknown as { tables: { s: { id: string; hall?: number; vip?: boolean; game: string; limit: number; bets: unknown[] } }[]; limitOf(t: unknown): number }, t = room.tables.find((x) => x.s.game === "roulette" && !x.s.vip)!;
    t.s.hall = 3; g.setMoney(50_000); const least = leastOf(room.limitOf(t), false, 3); expect(least).toBeGreaterThan(MIN_BET);
    const bet = (amount: number) => { const n = t.s.bets.length; g.send(0, { t: "bet", table: t.s.id, amount, pick: 37 }); return t.s.bets.length > n; };
    expect(bet(least - 1)).toBe(false); expect(g.notes(0)).toContain("err.hall"); expect(bet(least)).toBe(true);
    g.run(30); g.setMoney(MIN_BET + 1); expect(bet(MIN_BET + 1)).toBe(true);
    g.run(30); g.setMoney(least * 5); g.room.state.lockUntil = 1e9; expect(bet(Math.floor(least * 0.5))).toBe(true); // a tenth of the till is all the lock allows
  });
  it("do not keep the shipmates from playing upstairs", () => {
    const g = setup(1); g.send(0, { t: "mates", on: true, n: MATES_MAX }); g.startRound(); g.setMoney(1e6);
    for (const t of (g.room as unknown as { tables: { s: { hall?: number } }[] }).tables) t.s.hall = 3;
    g.run(75); expect(g.room.ledger.log.filter((b) => b.id.startsWith("bet:") && b.pid.startsWith("m")).length).toBeGreaterThan(0);
  });
});

describe("the amplifier", () => {
  it("works on the oyster, the eel and the shark tooth as its label says", () => {
    const g = setup(1, { noRange: true }); g.startRound(); g.setMoney(1e6); const me = g.room.player(g.ids[0])!, id = g.table("roulette"), was = g.st(id).limit;
    const use = (item: "eel" | "oyster" | "tooth") => { me.pub.items = [item]; g.send(0, { t: "use", slot: 0, yaw: 0, pitch: 0, table: id }); };
    g.room.state.upgrades.amp = 2; use("oyster"); g.send(0, { t: "bet", table: id, amount: 10, pick: 37 }); expect(g.st(id).bets[0]).toMatchObject({ free: true, amount: was * 2 });
    g.run(30); (g.room as unknown as { level: { tables: { id: string }[] } }).level.tables.sort((a) => (a.id === id ? -1 : 1)); use("eel"); expect(g.st(id).limit / was).toBeCloseTo(2, 1);
    (g.room as unknown as { rng: object }).rng = { int: () => 0, float: () => 0.01 }; const till = g.room.ledger.money; me.lastWin = 100; use("tooth"); expect(g.room.ledger.money - till).toBe(400);
  });
});

describe("on the pier", () => {
  it("counts a friend who is thrown through the hoop once, and nobody who just jumps there", () => {
    const g = setup(2); g.toHarbour(); const H = HARBOUR.hoop, p = g.room.player(g.ids[1])! as unknown as { body: Record<string, number>; thrownBy: string; ragdollUntil: number };
    const fall = () => { Object.assign(p.body, { x: H.x, y: H.y + 0.1, z: H.z, vx: 0, vy: 0, vz: 0 }); g.run(1); };
    p.thrownBy = ""; fall(); expect(g.room.state.hoops).toBe(0);
    p.thrownBy = g.ids[0]; p.ragdollUntil = (g.room as unknown as { now: number }).now + 3; fall(); expect(g.room.state.hoops).toBe(1); expect(g.notes(0)).toContain("note.hoopFriend");
  });
  it("has a rubber fish that squeaks when it is squeezed and when it lands", () => {
    const g = setup(1); g.toHarbour(); const f = props(g).find((o) => o.kind === "squeaky")!, me = g.room.player(g.ids[0])! as unknown as { carrying: string; body: { x: number; y: number; z: number } };
    const heard = () => g.inbox.get(g.conns[0])!.filter((m) => m.t === "fx" && m.fx === "squeak").length;
    f.held = g.ids[0]; me.carrying = f.id; g.send(0, { t: "consume" }); g.send(0, { t: "consume" }); expect(heard()).toBe(1); g.run(0.4); g.send(0, { t: "consume" }); expect(heard()).toBe(2); expect(f.held).toBe(g.ids[0]);
    f.held = ""; me.carrying = ""; Object.assign(f, { x: 0, y: 3, z: 12, vx: 0, vy: 0, vz: 0 }); g.run(1.5); expect(heard()).toBeGreaterThan(2);
  });
});

describe("own figures", () => {
  const row = (o: Partial<DayRow>): DayRow => ({ bets: 0, net: 0, win: 0, winGame: "", loss: 0, lossGame: "", chores: 0, ...o });
  it("add up every round once, only with what you did yourself", () => {
    const log: DayEntry[] = [[1, "me", 50, "slots"], [2, "you", 900, "slots"], [3, "me", -20, "slots"], [4, "me", 30, "job"], [5, "me", -10, "crabs"]];
    const a = addRound(NO_CAREER, "t:1", row({ bets: 3, net: 20, win: 50, winGame: "slots", loss: 20, lossGame: "slots", chores: 1 }), log, "me");
    expect(a).toMatchObject({ rounds: 1, bets: 3, net: 20, win: 50, loss: 20, chores: 1, last: [20], games: { slots: [2, 30], crabs: [1, -10] } });
    expect(addRound(a, "t:1", row({ net: 5 }), log, "me")).toBe(a); expect(addRound(a, "t:2", undefined, log, "me")).toBe(a);
    let b = a; for (let i = 0; i < 50; i++) b = addRound(b, `u:${i}`, row({ net: -1, loss: 1 }), [], "me");
    expect(b.last).toHaveLength(CAREER_LAST); expect(b.net).toBe(-30); expect(b).toMatchObject({ win: 50, loss: 20, lossGame: "slots" }); expect(NO_CAREER.rounds).toBe(0);
  });
});

describe("report", () => {
  beforeEach(() => { for (let i = 0; i < KEPT; i++) trouble(`old ${i}`); });
  it("never contains the link of a room and keeps only the last faults", () => {
    trouble(new Error("failed at https://site.example/#/spiele/absaufen?raum=QWERT")); expect(troubles().join("\n")).not.toMatch(/QWERT|site\.example/); expect(troubles()).toHaveLength(KEPT);
    trouble("twice"); trouble("twice"); expect(troubles().filter((x) => x === "twice")).toHaveLength(1); expect(plain("x".repeat(999)).length).toBeLessThanOrEqual(200);
  });
});
