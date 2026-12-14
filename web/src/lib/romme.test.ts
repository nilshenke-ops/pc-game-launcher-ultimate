import { describe, expect, it } from "vitest";
import { analyze, findMelds, rAdd, rAi, rDiscard, rDraw, rMeld, rNew, rTakeBack, type Romme } from "./romme";

const c = (suit: number, rank: number, deck = 0) => deck * 52 + suit * 13 + rank - 1;
const J = 104;
const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

describe("romme", () => {
  it("checks sets and runs", () => {
    expect(analyze([c(0, 7), c(1, 7), c(2, 7)])?.kind).toBe("set");
    expect(analyze([c(0, 7), c(0, 7, 1), c(2, 7)])).toBeNull();          // same suit twice
    expect(analyze([c(1, 5), c(1, 6), c(1, 7)])?.value).toBe(18);
    expect(analyze([c(1, 12), c(1, 13), c(1, 1)])?.value).toBe(31);       // Q K A, ace high = 11
    expect(analyze([c(1, 1), c(1, 2), c(1, 3)])?.value).toBe(6);          // A 2 3, ace low = 1
    expect(analyze([c(1, 5), J, c(1, 7)])?.order[1]).toBe(J);
    expect(analyze([c(1, 5), c(2, 6), c(1, 7)])).toBeNull();
    expect(analyze([c(1, 5), J, J + 1])).toBeNull();                       // more jokers than cards
  });
  const base = (hand: number[]): Romme => ({ ...rNew(2, seeded(2)), hands: [hand, [c(3, 2), c(3, 9)]], turn: 0, phase: "play" });
  it("first lay-out needs 30 points", () => {
    let s = base([c(0, 2), c(1, 2), c(2, 2), c(0, 13), c(1, 13), c(2, 13), c(3, 5)]);
    s = rMeld(s, 0, [c(0, 2), c(1, 2), c(2, 2)]);
    expect(s.opened[0]).toBe(false);
    expect(rDiscard(s, 0, c(3, 5))).toBe(s);                                // 6 points: not yet
    s = rMeld(s, 0, [c(0, 13), c(1, 13), c(2, 13)]);
    expect(s.opened[0]).toBe(true);
    s = rDiscard(s, 0, c(3, 5));
    expect(s.over).toBe(true);
  });
  it("takes back unfinished first melds", () => {
    let s = base([c(0, 2), c(1, 2), c(2, 2), c(3, 5)]);
    s = rMeld(s, 0, [c(0, 2), c(1, 2), c(2, 2)]);
    s = rTakeBack(s, 0);
    expect(s.hands[0].length).toBe(4); expect(s.melds.length).toBe(0);
  });
  it("adds to melds after opening", () => {
    let s = base([c(1, 10), c(1, 11), c(1, 12), c(1, 13), c(2, 4), c(2, 5)]);
    s = rMeld(s, 0, [c(1, 10), c(1, 11), c(1, 12)]);
    expect(s.opened[0]).toBe(true);
    s = rAdd(s, 0, 0, [c(1, 13)]);
    expect(s.melds[0].cards.length).toBe(4);
  });
  it("finds melds and computers finish a game", () => {
    expect(findMelds([c(0, 3), c(0, 4), c(0, 5), c(2, 9), c(1, 9), c(3, 9), c(2, 1)]).length).toBe(2);
    const rnd = seeded(11);
    for (const players of [2, 4, 6]) {
      let s = rNew(players, rnd);
      for (let i = 0; i < 20000 && !s.over; i++) {
        const m = rAi(s);
        const before = s;
        if (m.kind === "draw") s = rDraw(s, s.turn, m.from, rnd);
        else if (m.kind === "meld") s = rMeld(s, s.turn, m.ids);
        else if (m.kind === "add") s = rAdd(s, s.turn, m.meld, m.ids);
        else s = m.id < 0 ? rTakeBack(s, s.turn) : rDiscard(s, s.turn, m.id);
        if (s === before) s = rDiscard(rTakeBack(s, s.turn), s.turn, s.hands[s.turn][0]);
      }
      const all = s.hands.flat().length + s.stock.length + s.discard.length + s.melds.reduce((t, m) => t + m.cards.length, 0);
      expect(all).toBe(110);
      expect(s.over).toBe(true);
    }
  });
});
