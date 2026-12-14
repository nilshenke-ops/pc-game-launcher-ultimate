import { describe, expect, it } from "vitest";
import { DECK, DRAW2, REV, SKIP, WILD4, canPlay, wAi, wDraw, wNew, wPlay, wSay, type Wirbel } from "./wirbel";

const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const id = (c: number, v: number, nth = 0) => DECK.map((x, i) => (x.c === c && x.v === v ? i : -1)).filter((i) => i >= 0)[nth];
const fixed = (hands: number[][], topId: number, n = hands.length): Wirbel => ({ ...wNew(n, seeded(1)), hands, pile: [topId], color: DECK[topId].c as 0, turn: 0, dir: 1, drew: null, said: Array(n).fill(false) });

describe("wirbel", () => {
  it("has 108 cards and deals 7 each", () => {
    expect(DECK.length).toBe(108);
    const s = wNew(6, seeded(3));
    expect(s.hands.every((h) => h.length === 7)).toBe(true);
    expect(s.hands.flat().length + s.draw.length + s.pile.length).toBe(108);
    expect(DECK[s.pile[0]].v).toBeLessThanOrEqual(9);
  });
  it("matches colour or symbol", () => {
    const s = fixed([[id(0, 5), id(1, 3), id(1, 7)], [id(2, 2)]], id(1, 5));
    expect(canPlay(s, id(0, 5))).toBe(true);
    expect(canPlay(s, id(1, 3))).toBe(true);
    expect(canPlay(s, id(2, 2))).toBe(false);
  });
  it("skip, reverse and draw two", () => {
    let s = fixed([[id(0, SKIP), id(0, 1)], [id(2, 2), id(2, 3)], [id(3, 3), id(3, 4)]], id(0, 9));
    s = wPlay(s, 0, id(0, SKIP)); expect(s.turn).toBe(2);
    s = fixed([[id(0, DRAW2), id(0, 1)], [id(2, 2), id(2, 3)], [id(3, 3), id(3, 4)]], id(0, 9));
    s = wPlay(s, 0, id(0, DRAW2)); expect(s.hands[1].length).toBe(4); expect(s.turn).toBe(2);
    s = fixed([[id(0, REV), id(0, 1)], [id(2, 2), id(2, 3)], [id(3, 3), id(3, 4)]], id(0, 9));
    s = wPlay(s, 0, id(0, REV)); expect(s.turn).toBe(2); expect(s.dir).toBe(-1);
  });
  it("wild four needs a colour and makes the next draw four", () => {
    let s = fixed([[id(4, WILD4), id(0, 1)], [id(2, 2)]], id(1, 9));
    expect(wPlay(s, 0, id(4, WILD4))).toBe(s);
    s = wPlay(wSay(s, 0), 0, id(4, WILD4), 2);
    expect(s.color).toBe(2); expect(s.hands[1].length).toBe(5); expect(s.turn).toBe(0);
  });
  it("last-card rule: forgetting it costs two cards", () => {
    const s = fixed([[id(0, 1), id(0, 2)], [id(2, 2), id(2, 3)]], id(0, 9));
    expect(wPlay(s, 0, id(0, 1)).hands[0].length).toBe(3);
    expect(wPlay(wSay(s, 0), 0, id(0, 1)).hands[0].length).toBe(1);
  });
  it("drawing a playable card lets you play it", () => {
    const s = fixed([[id(2, 1)], [id(2, 2)]], id(0, 9));
    const d = wDraw({ ...s, draw: [id(0, 4)] }, 0);
    expect(d.drew).toBe(id(0, 4)); expect(d.turn).toBe(0);
    const d2 = wDraw({ ...s, draw: [id(3, 4)] }, 0);
    expect(d2.turn).toBe(1);
  });
  it("computers finish a game", () => {
    const rnd = seeded(7);
    let s = wNew(4, rnd);
    for (let i = 0; i < 3000 && !s.over; i++) {
      const m = wAi(s, rnd);
      if (m.kind === "draw") s = wDraw(s, s.turn, rnd);
      else if (m.kind === "pass") s = { ...s, drew: null, turn: (s.turn + s.dir + s.n) % s.n };
      else { if (m.say) s = wSay(s, s.turn); s = wPlay(s, s.turn, m.id, m.color, rnd); }
    }
    expect(s.over).toBe(true);
    expect(s.hands.flat().length + s.draw.length + s.pile.length).toBe(108);
  });
});
