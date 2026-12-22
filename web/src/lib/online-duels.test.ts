import { describe, expect, it } from "vitest";
import { duelDone, duelRank, type DuelRow } from "./duel";
import { laterRound, raceNext, racePoints, raceWinner } from "./race";
import { seeded } from "./minigames";
import { grFlip, grHear, grNew, grSay, grStep, GR } from "./gravityrun";
import { wjHear, wjJump, wjNew, wjStep, wjX, type Wj } from "./walljump";
import { TT_H, TT_W, ttGarbage, ttHard, ttNew } from "./minigames6";

const row = (seat: number, s: number, o: Partial<DuelRow> = {}): DuelRow => ({ seat, name: `P${seat}`, s, over: true, fail: false, ms: 1000, gone: false, ...o });
describe("online duel", () => {
  it("ranks points, moves with time, given up and left players", () => {
    expect(duelRank([row(0, 5), row(1, 9)], false, false).map((r) => r.seat)).toEqual([1, 0]);
    expect(duelRank([row(0, 12, { ms: 9000 }), row(1, 12, { ms: 4000 })], true, true).map((r) => [r.seat, r.place])).toEqual([[1, 1], [0, 2]]);
    expect(duelRank([row(0, 3, { fail: true }), row(1, 40)], true, true)[0].seat).toBe(1);
    expect(duelRank([row(0, 7), row(1, 7)], false, false).map((r) => r.place)).toEqual([1, 1]);
    expect(duelRank([row(0, 3, { fail: true }), row(1, 8, { fail: true })], true, true).map((r) => r.place)).toEqual([1, 1]);
    expect(duelDone([row(0, 1), row(1, 1, { over: false })])).toBe(false);
    expect(duelDone([row(0, 1), row(1, 1, { over: false, gone: true })])).toBe(true);
  });
  it("garbage rows push the pile up, keep one hole and end the game at the top", () => {
    const s = ttGarbage(ttNew(seeded(1)), 3, seeded(2));
    for (let y = TT_H - 3; y < TT_H; y++) expect(s.board.slice(y * TT_W, (y + 1) * TT_W).filter((v) => v === 0)).toHaveLength(1);
    expect(s.over).toBe(false);
    let q = s; for (let i = 0; i < 8 && !q.over; i++) q = ttGarbage(q, 4, seeded(i)); expect(q.over).toBe(true);
  });
  it("Blockfall: the same seed gives both the same pieces", () => {
    const ra = seeded(77), rb = seeded(77); let a = ttNew(ra), b = ttNew(rb); const ka: number[] = [], kb: number[] = [];
    for (let i = 0; i < 8; i++) { ka.push(a.piece.k); kb.push(b.piece.k); a = ttHard(a, ra); b = ttHard(b, rb); } expect(ka).toEqual(kb);
  });
});
describe("online race", () => {
  it("counts falls by course time, whatever arrived first", () => {
    expect(racePoints([0, 0], [3, null])).toEqual([0, 1]);
    expect(racePoints([1, 2, 0], [5, 2, null])).toEqual([2, 2, 2]);
    expect(racePoints([0, 0], [4, 4.01])).toEqual([0, 0]);
    expect(raceWinner([5, 5], 5)).toBeNull(); expect(raceWinner([6, 5], 5)).toBe(0); expect(raceWinner([4, 1], 5)).toBeNull();
    expect(raceNext([0, 1, 2], [3, 1, 4], [0, 2, 5])).toEqual({ seats: [0, 2, 5], pts: [3, 4, 0] });
    expect(laterRound(5, 2, 5, 1)).toBe(true); expect(laterRound(4, 9, 5, 1)).toBe(false);
  });
  const pic = (s: Wj) => JSON.stringify([s.segs, s.obstacles]);
  it("Wandsprung: same course on both devices, the other runner is drawn where it is", () => {
    const A = wjNew("hard", 2, seeded(9)), B = wjNew("hard", 2, seeded(9)), dt = 1 / 120; A.players[1].net = true; B.players[0].net = true;
    for (let k = 0; k < 120 * 20; k++) {
      if (k % 97 === 0) wjJump(A, 0); if (k % 131 === 0) wjJump(B, 1);
      if (k % 6 === 0) { const p = A.players[0]; wjHear(B, 0, { s: p.side, t: p.t }, A.time); }
      wjStep(A, dt); wjStep(B, dt);
      if (A.players[0].alive && k % 6 === 5 && k > 10) expect(Math.abs(wjX(A, A.players[0]) - wjX(B, B.players[0]))).toBeLessThan(14);
    }
    expect(pic(A)).toBe(pic(B)); expect(B.players[0].alive).toBe(true); // only the own device decides about a fall
  });
  it("Gravity Run: same course although the runners do not stay together", () => {
    const A = grNew("normal", 2, seeded(5)), B = grNew("normal", 2, seeded(5)), dt = 1 / 120, xs: [Map<string, string>, Map<string, string>] = [new Map(), new Map()];
    for (const s of [A, B]) s.pace = 0; A.players[1].net = true; B.players[0].net = true;
    for (let k = 0; k < 120 * 15; k++) {
      if (k % 80 === 0) grFlip(A, 0); if (k % 55 === 0) grFlip(B, 1);
      if (k % 6 === 0) { if (A.players[0].alive) grHear(B, 0, grSay(A.players[0]), A.time); if (B.players[1].alive) grHear(A, 1, grSay(B.players[1]), B.time); }
      grStep(A, dt); grStep(B, dt);
      [A, B].forEach((s, i) => s.obs.forEach((o) => xs[i].set(`${o.x}|${o.side}|${o.kind}`, `${o.w}|${o.h}`)));
      if (A.players[0].alive) expect(Math.abs(A.players[0].x - B.players[0].x)).toBeLessThan(GR.r * 3);
    }
    expect(xs[0].size).toBeGreaterThan(8); expect([...xs[0]]).toEqual([...xs[1]]);
  });
});
