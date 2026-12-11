import { describe, expect, it } from "vitest";
import { seeded } from "./minigames";
import type { Lvl } from "./minigames2";
import {
  kkAi, kkBoxLines, kkCount, kkFree, kkLineBoxes, kkNew, kkPlay, type Kk,
  solAuto, solCanFinish, solDraw, solFinishStep, solFits, solMove, solNew, solPick, solWon, type Card, type Sol,
  wbAi, wbBonus, wbNew, wbPick, wbRoll, wbScore, wbTotal, type Wb,
  WR_LIVES, WR_WORDS, wrGuess, wrMask, wrNew, wrNorm, wrRandom,
} from "./minigames4";

describe("Käsekästchen", () => {
  it("maps lines and boxes both ways", () => {
    const n = 4;
    for (let b = 0; b < n * n; b++) for (const l of kkBoxLines(n, b)) expect(kkLineBoxes(n, l)).toContain(b);
    expect(kkFree(kkNew(n))).toHaveLength(40);
  });
  it("closing a box scores and gives another turn", () => {
    let s = kkNew(3);
    const [t, b, l, r] = kkBoxLines(3, 0);
    s = kkPlay(s, t); s = kkPlay(s, b); s = kkPlay(s, l);
    expect(s.turn).toBe(2);
    s = kkPlay(s, r);
    expect(s.boxes[0]).toBe(2); expect(s.turn).toBe(2); expect(kkCount(s)[2]).toBe(1);
  });
  const match = (a: Lvl, b: Lvl, seed: number, n = 4) => {
    const rng = seeded(seed); let s: Kk = kkNew(n);
    while (!s.over) s = kkPlay(s, kkAi(s, s.turn === 1 ? a : b, rng)!);
    return s.over.winner;
  };
  it("the levels are clearly different", () => {
    let hard = 0, normal = 0;
    for (let g = 0; g < 10; g++) { if (match("hard", "easy", g) === 1) hard++; if (match("normal", "easy", 100 + g) === 1) normal++; }
    expect(hard).toBeGreaterThanOrEqual(9);
    expect(normal).toBeGreaterThanOrEqual(8);
    let hn = 0; for (let g = 0; g < 12; g++) { if (match("hard", "normal", 200 + g) === 1) hn++; if (match("normal", "hard", 300 + g) === 2) hn++; }
    expect(hn).toBeGreaterThanOrEqual(15);
  });
});

describe("Solitär", () => {
  it("deals 28 cards to the tableau with the top cards face up", () => {
    const s = solNew(1, seeded(1));
    expect(s.tab.map((p) => p.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(s.tab.every((p) => p[p.length - 1].up && p.slice(0, -1).every((c) => !c.up))).toBe(true);
    expect(s.stock).toHaveLength(24);
    const all = [...s.stock, ...s.tab.flat()].map((c) => `${c.s}-${c.r}`);
    expect(new Set(all).size).toBe(52);
  });
  it("draws one or three and recycles the waste", () => {
    let s = solNew(3, seeded(2));
    s = solDraw(s); expect(s.waste).toHaveLength(3); expect(s.stock).toHaveLength(21);
    for (let k = 0; k < 7; k++) s = solDraw(s);
    expect(s.stock).toHaveLength(0);
    s = solDraw(s); expect(s.stock).toHaveLength(24); expect(s.waste).toHaveLength(0); expect(s.passes).toBe(1);
  });
  it("stacks alternating colours downwards and kings on empty piles", () => {
    const c = (s: Card["s"], r: number): Card => ({ s, r, up: true });
    expect(solFits(c(1, 6), [c(0, 7)])).toBe(true);
    expect(solFits(c(3, 6), [c(0, 7)])).toBe(false);
    expect(solFits(c(0, 13), [])).toBe(true);
    expect(solFits(c(0, 12), [])).toBe(false);
  });
  it("moves groups, flips the uncovered card and builds foundations", () => {
    const c = (s: Card["s"], r: number, up = true): Card => ({ s, r, up });
    const s: Sol = { stock: [], waste: [c(1, 1)], found: [[], [], [], []], draw: 1, moves: 0, passes: 0,
      tab: [[c(2, 5, false), c(0, 9), c(1, 8)], [c(1, 10)], [], [], [], [], []] };
    expect(solPick(s, { k: "tab", i: 0, at: 0 })).toBeNull();
    const m = solMove(s, { k: "tab", i: 0, at: 1 }, { k: "tab", i: 1 })!;
    expect(m.tab[1].map((x) => x.r)).toEqual([10, 9, 8]);
    expect(m.tab[0]).toEqual([c(2, 5, true)]);
    const f = solAuto(m, { k: "waste" })!;
    expect(f.found[0]).toEqual([c(1, 1)]);
    expect(solMove(m, { k: "tab", i: 1, at: 1 }, { k: "tab", i: 1 })).toBeNull();
  });
  it("finishes a solved layout automatically", () => {
    const found: Card[][] = [0, 1, 2, 3].map((s) => Array.from({ length: 11 }, (_, k) => ({ s: s as Card["s"], r: k + 1, up: true })));
    let s: Sol = { stock: [], waste: [], found, draw: 1, moves: 0, passes: 0, tab: [[{ s: 0, r: 13, up: true }, { s: 1, r: 12, up: true }], [{ s: 1, r: 13, up: true }, { s: 0, r: 12, up: true }], [{ s: 2, r: 13, up: true }, { s: 3, r: 12, up: true }], [{ s: 3, r: 13, up: true }, { s: 2, r: 12, up: true }], [], [], []] };
    expect(solCanFinish(s)).toBe(true);
    for (let k = 0; k < 8; k++) s = solFinishStep(s)!;
    expect(solWon(s)).toBe(true);
  });
});

describe("Würfelblock", () => {
  it("scores every box", () => {
    expect(wbScore([3, 3, 3, 2, 2], 2)).toBe(9);
    expect(wbScore([3, 3, 3, 2, 2], 6)).toBe(13);
    expect(wbScore([3, 3, 3, 2, 2], 7)).toBe(0);
    expect(wbScore([3, 3, 3, 2, 2], 8)).toBe(25);
    expect(wbScore([1, 2, 3, 4, 6], 9)).toBe(30);
    expect(wbScore([1, 2, 3, 4, 6], 10)).toBe(0);
    expect(wbScore([2, 3, 4, 5, 6], 10)).toBe(40);
    expect(wbScore([5, 5, 5, 5, 5], 11)).toBe(50);
    expect(wbScore([5, 5, 5, 5, 5], 8)).toBe(25);
    expect(wbScore([1, 1, 2, 6, 6], 12)).toBe(16);
  });
  it("adds the bonus at 63 in the upper part", () => {
    const sh = [3, 6, 9, 12, 15, 18, null, null, null, null, null, null, null];
    expect(wbBonus(sh)).toBe(35); expect(wbTotal(sh)).toBe(98);
  });
  it("allows three rolls, holds dice and moves on after a box", () => {
    const rng = seeded(3);
    let s = wbRoll(wbNew(2), rng); expect(s.rolls).toBe(1);
    s = { ...s, held: [true, false, false, false, false] };
    const first = s.dice[0];
    s = wbRoll(wbRoll(s, rng), rng); expect(s.rolls).toBe(3); expect(s.dice[0]).toBe(first);
    expect(wbRoll(s, rng)).toBe(s);
    s = wbPick(s, 12); expect(s.turn).toBe(1); expect(s.rolls).toBe(0); expect(s.sheets[0][12]).not.toBeNull();
  });
  const solo = (level: Lvl, seed: number) => {
    const rng = seeded(seed); let s: Wb = wbNew(1);
    while (!s.over) {
      s = wbRoll(s, rng);
      for (;;) { const d = wbAi(s, level, rng); if ("cat" in d) { s = wbPick(s, d.cat); break; } s = wbRoll({ ...s, held: d.hold }, rng); }
    }
    return wbTotal(s.sheets[0]);
  };
  it("the levels score clearly differently", () => {
    const avg = (l: Lvl) => { let t = 0; for (let g = 0; g < 16; g++) t += solo(l, 50 + g); return t / 16; };
    const e = avg("easy"), n = avg("normal"), h = avg("hard");
    expect(n).toBeGreaterThan(e + 15);
    expect(h).toBeGreaterThan(n + 10);
  }, 120000);
});

describe("Wortraten", () => {
  it("has clean word lists", () => {
    for (const ws of Object.values(WR_WORDS)) for (const w of ws) expect(wrNorm(w)).toBe(w);
  });
  it("reveals letters and ends after the lives are gone", () => {
    let s = wrNew("Käse-Brot");
    expect(s.word).toBe("KÄSE-BROT");
    expect(wrMask(s).join("|")).toBe("||||-||||");
    s = wrGuess(s, "e"); expect(wrMask(s)[3]).toBe("E");
    for (const l of "XYZQJ") s = wrGuess(s, l);
    expect(s.wrong).toBe(5);
    s = wrGuess(s, "X"); expect(s.wrong).toBe(5);
    for (const l of "WVU") s = wrGuess(s, l);
    expect(s.wrong).toBe(WR_LIVES); expect(s.over).toBe("lost");
    let w = wrNew("Ei"); w = wrGuess(wrGuess(w, "E"), "I"); expect(w.over).toBe("won");
  });
  it("picks a word from the category and avoids repeats", () => {
    const s = wrRandom("Tiere", seeded(4), WR_WORDS.Tiere.slice(1));
    expect(s.word).toBe(WR_WORDS.Tiere[0]); expect(s.cat).toBe("Tiere");
  });
});
