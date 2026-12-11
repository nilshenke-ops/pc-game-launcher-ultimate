import { describe, expect, it } from "vitest";
import { seeded } from "./minigames";
import {
  pkAct, pkAi, pkDeal, pkEquity, pkEval, pkGameOver, pkHandName, pkNew, pkOptions, pkPot, type PCard, type Pk,
  bjDeal, bjDouble, bjHint, bjHit, bjInsure, bjNew, bjOptions, bjSplit, bjStand, bjValue, type BCard, type Bj,
} from "./minigames5";

const c = (txt: string): PCard[] => txt.split(" ").map((x) => ({ r: "23456789TJQKA".indexOf(x[0]) + 2, s: "shdc".indexOf(x[1]) }));
const chips = (s: Pk) => s.players.reduce((a, p) => a + p.chips, 0) + pkPot(s) * (s.street === 4 ? 0 : 1);

describe("Poker hand values", () => {
  it("ranks the categories in the right order", () => {
    const hands = ["2s 7h 9d Jc Kd", "2s 2h 9d Jc Kd", "2s 2h 9d 9c Kd", "2s 2h 2d 9c Kd", "5s 6h 7d 8c 9d", "2h 7h 9h Jh Kh", "2s 2h 2d 9c 9d", "2s 2h 2d 2c 9d", "5h 6h 7h 8h 9h"];
    const v = hands.map((h) => pkEval(c(h)));
    for (let k = 1; k < v.length; k++) expect(v[k]).toBeGreaterThan(v[k - 1]);
    expect(pkHandName(v[6])).toBe("Full House");
  });
  it("knows the wheel, kickers and the best five of seven", () => {
    expect(pkHandName(pkEval(c("As 2h 3d 4c 5d")))).toBe("Straße");
    expect(pkEval(c("As 2h 3d 4c 5d"))).toBeLessThan(pkEval(c("2h 3d 4c 5d 6s")));
    expect(pkEval(c("Ks Kh 9d 5c 2d"))).toBeLessThan(pkEval(c("Kd Kc 9s 5h 3d")));
    expect(pkHandName(pkEval(c("Ah Kh 2c 7h 9h 3s Qh")))).toBe("Flush");
  });
  it("estimates winning chances sensibly", () => {
    const rng = seeded(3);
    expect(pkEquity(c("As Ah"), [], 1, 800, rng)).toBeGreaterThan(0.78);
    expect(pkEquity(c("7s 2h"), [], 1, 800, rng)).toBeLessThan(0.42);
  });
});

describe("Poker game flow", () => {
  it("posts blinds, deals and keeps every chip", () => {
    const s = pkDeal(pkNew([{ name: "A", cpu: null }, { name: "B", cpu: "normal" }, { name: "C", cpu: "normal" }]), seeded(1));
    expect(s.players.every((p) => p.cards.length === 2)).toBe(true);
    expect(pkPot(s)).toBe(30);
    expect(chips(s)).toBe(3000);
    // dealer 0, small blind 1, big blind 2 → player 0 acts first
    expect(s.dealer).toBe(0); expect(s.turn).toBe(0);
    expect(pkOptions(s).toCall).toBe(20);
  });
  it("gives the pot to the last player who did not fold", () => {
    let s = pkDeal(pkNew([{ name: "A", cpu: null }, { name: "B", cpu: null }, { name: "C", cpu: null }]), seeded(2));
    s = pkAct(s, { t: "raise", to: 100 });
    s = pkAct(s, { t: "fold" });
    s = pkAct(s, { t: "fold" });
    expect(s.street).toBe(4);
    expect(s.players[0].chips).toBe(1000 + 30);
    expect(s.result?.showdown).toBe(false);
  });
  it("goes through all streets to a showdown when everybody checks", () => {
    let s = pkDeal(pkNew([{ name: "A", cpu: null }, { name: "B", cpu: null }]), seeded(4));
    // heads-up: the dealer is the small blind and acts first before the flop
    expect(s.turn).toBe(s.dealer);
    s = pkAct(s, { t: "call" }); s = pkAct(s, { t: "check" });
    expect(s.board.length).toBe(3);
    for (let k = 0; k < 6 && s.street < 4; k++) s = pkAct(s, { t: "check" });
    expect(s.street).toBe(4); expect(s.board.length).toBe(5); expect(s.result?.showdown).toBe(true);
    expect(s.players[0].chips + s.players[1].chips).toBe(2000);
  });
  it("splits side pots correctly when a short stack is all-in", () => {
    let s = pkNew([{ name: "A", cpu: null }, { name: "B", cpu: null }, { name: "C", cpu: null }]);
    s.players[0].chips = 100;
    s = pkDeal(s, seeded(9));
    s = pkAct(s, { t: "raise", to: 100 }); // A all-in
    expect(s.players[0].allIn).toBe(true);
    s = pkAct(s, { t: "raise", to: 400 });
    s = pkAct(s, { t: "call" });
    for (let k = 0; k < 10 && s.street < 4; k++) s = pkAct(s, { t: "check" });
    expect(s.street).toBe(4);
    expect(s.players.reduce((a, p) => a + p.chips, 0)).toBe(2100);
    // A can win at most the main pot (3 × 100)
    expect(s.players[0].chips).toBeLessThanOrEqual(300);
  });
  it("lets computer players finish whole games without losing chips", () => {
    const rng = seeded(7);
    for (let g = 0; g < 2; g++) {
      let s = pkNew([{ name: "A", cpu: "easy" }, { name: "B", cpu: "normal" }, { name: "C", cpu: "hard" }], 300);
      for (let hand = 0; hand < 200 && !pkGameOver(s); hand++) {
        s = pkDeal(s, rng);
        for (let k = 0; k < 60 && s.street < 4; k++) s = pkAct(s, pkAi(s, rng), rng);
        expect(s.street).toBe(4);
        expect(s.players.reduce((a, p) => a + p.chips, 0)).toBe(900);
      }
    }
  }, 60000);
  it("the hard computer beats the easy one in the long run", () => {
    const rng = seeded(11); let hard = 0;
    for (let g = 0; g < 8; g++) {
      let s = pkNew([{ name: "E", cpu: "easy" }, { name: "H", cpu: "hard" }], 400);
      for (let hand = 0; hand < 120 && !pkGameOver(s); hand++) {
        s = pkDeal(s, rng);
        for (let k = 0; k < 60 && s.street < 4; k++) s = pkAct(s, pkAi(s, rng), rng);
      }
      if (s.players[1].chips > s.players[0].chips) hard++;
    }
    expect(hard).toBeGreaterThanOrEqual(6);
  }, 60000);
});

const card = (r: number): BCard => ({ r, s: 0 });
/** A shoe whose next cards (popped from the end) are `next`, in order. */
const rig = (s: Bj, next: number[]): Bj => ({ ...s, shoe: [...Array.from({ length: 200 }, () => card(5)), ...next.map(card).reverse()] });

describe("Blackjack", () => {
  it("counts aces as 1 or 11", () => {
    expect(bjValue([card(1), card(13)])).toEqual({ total: 21, soft: true });
    expect(bjValue([card(1), card(1), card(9)])).toEqual({ total: 21, soft: true });
    expect(bjValue([card(1), card(9), card(5)]).total).toBe(15);
  });
  it("pays 3:2 for a blackjack", () => {
    // deal order: player, dealer, player, dealer
    const s = bjDeal(rig(bjNew(1000), [1, 9, 13, 8]), 100);
    expect(s.phase).toBe("done"); expect(s.hands[0].result).toBe("bj"); expect(s.chips).toBe(1150);
  });
  it("dealer draws to 17 and the higher hand wins", () => {
    let s = bjDeal(rig(bjNew(1000), [10, 10, 8, 6, 5]), 100); // player 18, dealer 16 → draws 5 = 21
    s = bjStand(s);
    expect(bjValue(s.dealer).total).toBe(21); expect(s.hands[0].result).toBe("lose"); expect(s.chips).toBe(900);
  });
  it("doubles with one card and splits pairs", () => {
    let s = bjDeal(rig(bjNew(1000), [6, 10, 5, 7, 10, 10]), 100); // player 11 vs dealer 17
    expect(bjHint(s)).toBe("double");
    s = bjDouble(s);
    expect(s.hands[0].cards.length).toBe(3); expect(s.hands[0].result).toBe("win"); expect(s.chips).toBe(1200);
    s = bjDeal(rig(s, [8, 10, 8, 7, 3, 10, 2, 10]), 100); // 8,8 vs 17
    expect(bjOptions(s).split).toBe(true); expect(bjHint(s)).toBe("split");
    s = bjSplit(s);
    expect(s.hands.length).toBe(2); expect(s.hands[0].cards.length).toBe(2);
    while (s.phase === "play") s = bjStand(s);
    expect(s.phase).toBe("done");
  });
  it("offers insurance against a dealer ace", () => {
    let s = bjDeal(rig(bjNew(1000), [10, 1, 9, 13]), 100);
    expect(s.phase).toBe("insurance");
    s = bjInsure(s, true);
    expect(s.phase).toBe("done"); // dealer had blackjack: bet lost, insurance pays 2:1
    expect(s.chips).toBe(1000 - 100 - 50 + 150);
  });
  it("busts above 21", () => {
    let s = bjDeal(rig(bjNew(1000), [10, 10, 6, 7, 9]), 50);
    s = bjHit(s);
    expect(s.hands[0].result).toBe("lose"); expect(s.chips).toBe(950);
  });
});
