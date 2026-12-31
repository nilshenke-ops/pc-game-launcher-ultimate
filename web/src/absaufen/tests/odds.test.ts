// Return-to-player of every table. Exact sums where a formula exists, otherwise many plays on the real server modules.
import { describe, expect, it, vi } from "vitest";
import { ALLIN, BACCARAT, CHESTS, CRABS, CRAPS, DEPTH, HELM, KENO, MINES, PLINKO, ROULETTE_OUTSIDE, CROSSING, TOWER, crossingFactor, depthFactor, minesFactor, towerFactor } from "../shared/balance";
import { reelOdds } from "../shared/ways";
import { crashPoint } from "../server/games/boiler";
import { cannonFactor, WHEEL } from "../server/games/cannon";
import { crabWinner } from "../server/games/crabs";
import { diceFactor } from "../server/games/dice";
import { rollSlots } from "../server/games/slots";
import { rouletteFactor } from "../server/games/roulette";
import { crapsRoll } from "../server/games/craps";
import { depthWins } from "../server/games/depth";
import { baccaratFactor, baccaratResult, dealBaccarat, points } from "../server/games/baccarat";
import { pokerHold, pokerRank } from "../server/games/poker";
import { newDeck } from "../server/games/blackjack";
import { play } from "./play";
import { seededRng } from "./helpers";

vi.setConfig({ testTimeout: 90_000 });
const N = 1_000_000;
const avg = (n: number, f: () => number) => { let s = 0; for (let i = 0; i < n; i++) s += f(); return s / n; };
const check = (name: string, value: number, lo = 0.95, hi = 0.99, slack = 0.006) => {
  console.log(`RTP ${name}: ${(value * 100).toFixed(2)} %`);
  expect(value, name).toBeGreaterThan(lo - slack); expect(value, name).toBeLessThan(hi + slack);
};
const choose = (n: number, k: number) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };

describe("exact odds", () => {
  it("cannon, crabs, slots, chests, all hands", () => {
    for (const pick of [0, 1, 2]) check(`cannon:${pick}`, WHEEL.reduce((a, _, f) => a + cannonFactor(pick, f), 0) / 24, 0.95, 1, 0);
    CRABS.factors.forEach((f, i) => check(`crabs:${i}`, f * CRABS.chances[i], 0.95, 0.99, 0));
    check("slots", reelOdds().back, 0.95, 0.99, 0);
    CHESTS.factors.forEach((f, i) => check(`chests:${i + 1}`, f * ((CHESTS.count - i - 1) / CHESTS.count), 0.95, 0.99, 0));
    expect(ALLIN.chance * ALLIN.factor).toBeCloseTo(1.1);
  });
  it("roulette: every bet", () => { for (let pick = 0; pick < 37 + ROULETTE_OUTSIDE.length; pick++) { let s = 0; for (let n = 0; n < 37; n++) s += rouletteFactor(pick, n); expect(s / 37).toBeCloseTo(36 / 37, 5); } });
  it("helm, plinko, keno", () => {
    expect(HELM.fields).toHaveLength(24);
    for (const [v, n] of [[0.2, 10], [0.5, 6], [1.5, 4], [2, 2], [3, 1], [5, 1]]) expect(HELM.fields.filter((f) => f === v)).toHaveLength(n);
    check("helm", HELM.fields.reduce((a, b) => a + b, 0) / 24, 0.95, 0.99, 0);
    check("plinko", PLINKO.pays.reduce((a, f, i) => a + (f * choose(12, i)) / 4096, 0), 0.95, 0.99, 0);
    check("keno", KENO.pays.reduce((a, f, k) => a + (f * choose(5, k) * choose(35, 10 - k)) / choose(40, 10), 0), 0.95, 0.99, 0);
  });
  it("crossing, tower, mines, depth: every stop", () => {
    for (let n = 1; n <= CROSSING.lanes; n++) check(`crossing:${n}`, crossingFactor(n) * CROSSING.chance ** n, 0.95, 0.99, 0);
    for (let n = 1; n <= TOWER.levels; n++) check(`tower:${n}`, towerFactor(n) * (2 / 3) ** n, 0.95, 0.99, 0);
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(crossingFactor)).toEqual([1.14, 1.34, 1.58, 1.86, 2.19, 2.57, 3.03, 3.56, 4.19, 4.93]);
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(towerFactor)).toEqual([1.46, 2.18, 3.27, 4.91, 7.37, 11.05, 16.57, 24.86]);
    for (let m = MINES.min; m <= MINES.max; m++) for (let k = 1; k <= 25 - m; k++) {
      const p = choose(25 - m, k) / choose(25, k), f = minesFactor(m, k);
      if (f < MINES.cap) { expect(p * f, `mines ${m}/${k}`).toBeGreaterThan(0.95); expect(p * f).toBeLessThanOrEqual(0.9701); }
    }
    for (let c = DEPTH.min; c <= DEPTH.max; c++) for (const deeper of [true, false]) {
      let hits = 0; for (let m = 0; m < 100; m++) if (depthWins(c, deeper, m)) hits++;
      expect(hits).toBe(c); expect((c / 100) * depthFactor(c)).toBeGreaterThan(0.95); expect((c / 100) * depthFactor(c)).toBeLessThanOrEqual(0.9701);
      expect(depthFactor(c)).toBeGreaterThanOrEqual(1.05); expect(depthFactor(c)).toBeLessThanOrEqual(20);
    }
  });
  it("harbour dice", () => {
    const p = (s: number) => (6 - Math.abs(7 - s)) / 36; let win = 0;
    for (let s = 2; s <= 12; s++) { const r = crapsRoll(s, 0); if (r === 1) win += p(s); else if (r === null) win += (p(s) * p(s)) / (p(s) + p(7)); }
    check("craps", win * CRAPS.factor, 0.95, 0.99, 0);
  });
  it("poker hands are recognised", () => {
    const c = (s: string) => s.split(" ").map((x) => "A23456789TJQK".indexOf(x[0]) + 13 * "shdc".indexOf(x[1]));
    for (const [h, r] of [["As Ks Qs Js Ts", 9], ["9h 8h 7h 6h 5h", 8], ["As 2s 3s 4s 5s", 8], ["7s 7h 7d 7c 2s", 7], ["7s 7h 7d 2c 2s", 6], ["As 9s 7s 4s 2s", 5], ["Ah 2s 3s 4s 5s", 4], ["Ah Ks Qs Js Ts", 4], ["Qh Ks As 2s 3s", 0], ["7s 7h 7d 3c 2s", 3], ["7s 7h 3d 3c 2s", 2], ["Js Jh 3d 4c 2s", 1], ["Ts Th 3d 4c 2s", 0], ["As Ah 3d 4c 2s", 1]] as const) expect(pokerRank(c(h)), h).toBe(r);
    expect(pokerHold(c("Js Jh 3d 4c 2s"))).toEqual([0, 1]);
    const d = newDeck(seededRng(3)); expect(new Set(d).size).toBe(52); // no double cards
  });
  it("baccarat drawing rules", () => {
    const deck = (...v: number[]) => v.map((x) => (x === 0 ? 9 : x - 1)).reverse(); // crew, kraken, crew, kraken, third cards
    expect(dealBaccarat(deck(9, 2, 0, 3, 1, 1)).crew).toHaveLength(2); // natural nine: nobody draws
    let r = dealBaccarat(deck(2, 3, 3, 0, 8, 9)); expect(r.kraken).toHaveLength(2); expect(points(r.crew)).toBe(3); // kraken three stands against an eight
    r = dealBaccarat(deck(2, 6, 3, 0, 6, 9)); expect(r.kraken).toHaveLength(3); // kraken six draws against a six
    r = dealBaccarat(deck(6, 5, 0, 0, 4)); expect(r.crew).toHaveLength(2); expect(points(r.kraken)).toBe(9); // crew stands: kraken five draws
  });
});

describe("measured odds", () => {
  const rng = seededRng(99);
  it("boiler", () => { for (const target of [1.5, 2, 5]) check(`boiler@${target}`, avg(N, () => (crashPoint(1 - rng.float()) > target ? target : 0))); });
  it("dice", () => { for (const pick of [0, 1, 2]) check(`dice:${pick}`, avg(N, () => { let s = 0; for (let d = 0; d < 8; d++) s += 1 + rng.int(6); return diceFactor(pick, s); })); });
  it("slots and crabs draw what they promise", () => {
    check("slots drawn", avg(N, () => rollSlots(rng).factor), 0.95, 0.99, 0.02);
    for (let p = 0; p < 5; p++) check(`crabs drawn:${p}`, avg(300_000, () => (crabWinner(rng) === p ? CRABS.factors[p] : 0)), 0.95, 0.99, 0.02);
  });
  it("baccarat", () => {
    const sum = [0, 0, 0]; const n = 200_000;
    for (let i = 0; i < n; i++) { const { crew, kraken } = dealBaccarat(newDeck(rng, 1)); const r = baccaratResult(crew, kraken); for (const p of [0, 1, 2]) sum[p] += baccaratFactor(p, r); }
    check("baccarat crew", sum[0] / n); check("baccarat kraken", sum[1] / n); check("baccarat tie", sum[2] / n, 0.95, 0.99, 0.02);
    expect(BACCARAT.tie).toBeGreaterThan(8);
  });
  it("captain's poker with sound play", () => {
    const pays = [0, 1, 2, 3, 4, 6, 9, 25, 50, 250];
    check("poker", avg(700_000, () => play("poker", rng)[1] / 1000), 0.95, 0.99, 0.012); expect(pays).toHaveLength(10);
  });
  it("blackjack with a simple strategy", () => { let a = 0, b = 0; for (let i = 0; i < 60_000; i++) { const [s, p] = play("blackjack", rng); a += s; b += p; } check("blackjack", b / a, 0.95, 0.995, 0.012); });
  it("the modules themselves pay the promised amounts", () => {
    const cases: [Parameters<typeof play>[0], Parameters<typeof play>[2]][] = [["boiler", { stop: 2 }], ["roulette", { pick: 37 }], ["helm", {}], ["baccarat", { pick: 1 }], ["crossing", { stop: 3 }], ["keno", { nums: [1, 9, 17, 25, 33] }], ["tower", { stop: 2 }], ["plinko", { pick: 5 }], ["depth", { pick: 50, nums: [1] }], ["craps", {}], ["mines", { pick: 5, stop: 3 }], ["chests", { stop: 2 }], ["dice", { pick: 0 }], ["cannon", { pick: 1 }], ["crabs", { pick: 0 }]];
    for (const [g, w] of cases) { let a = 0, b = 0; for (let i = 0; i < 60_000; i++) { const [s, p] = play(g, rng, w); a += s; b += p; } check(`module ${g}`, b / a, 0.95, 0.99, 0.025); }
    let a = 0; for (let i = 0; i < 60_000; i++) a += play("allin", rng)[1]; check("module allin", a / 6e7, 1.1, 1.1, 0.02);
  });
});
