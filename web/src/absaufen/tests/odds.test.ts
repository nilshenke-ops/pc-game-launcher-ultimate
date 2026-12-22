// Return-to-player per game, measured with at least one million simulated plays each.
import { describe, expect, it, vi } from "vitest";
import { ALLIN, BOILER, CHESTS, CRABS } from "../shared/balance";
import { crashPoint } from "../server/games/boiler";
import { cannonFactor, WHEEL } from "../server/games/cannon";
import { rollSlots } from "../server/games/slots";
import { crabWinner } from "../server/games/crabs";
import { diceFactor } from "../server/games/dice";
import { blackjackFactor, handValue, newDeck } from "../server/games/blackjack";
import { seededRng } from "./helpers";

const N = 1_000_000;
vi.setConfig({ testTimeout: 60_000 }); // a million plays take more than the default 5 s on a slow build machine
const rtp = (play: () => number) => { let s = 0; for (let i = 0; i < N; i++) s += play(); return s / N; };
const results: Record<string, number> = {};
const check = (name: string, value: number, lo = 0.96, hi = 1.0) => {
  results[name] = Math.round(value * 10000) / 100;
  console.log(`RTP ${name}: ${(value * 100).toFixed(2)} %`);
  expect(value).toBeGreaterThan(lo - 0.006);
  expect(value).toBeLessThan(hi + 0.006);
};

describe("odds", () => {
  const rng = seededRng(99);
  it("boiler", () => {
    for (const target of [1.5, 2, 5]) check(`boiler@${target}`, rtp(() => (crashPoint(1 - rng.float()) > target ? target : 0)));
    check("boiler@cap", rtp(() => (crashPoint(1 - rng.float()) >= BOILER.cap ? BOILER.cap : 0)), 0.93, 1.02);
  });
  it("cannon", () => { for (const pick of [0, 1, 2]) check(`cannon:${pick}`, rtp(() => cannonFactor(pick, rng.int(WHEEL.length)))); });
  it("slots", () => check("slots", rtp(() => rollSlots(rng).factor), 0.96, 0.98));
  it("crabs", () => { for (let pick = 0; pick < 5; pick++) check(`crabs:${pick}`, rtp(() => (crabWinner(rng) === pick ? CRABS.factors[pick] : 0))); });
  it("dice", () => {
    for (const pick of [0, 1, 2]) check(`dice:${pick}`, rtp(() => { let s = 0; for (let d = 0; d < 8; d++) s += 1 + rng.int(6); return diceFactor(pick, s); }), 0.95, 1.0);
  });
  it("chests", () => {
    for (let stop = 1; stop <= 5; stop++) check(`chests:${stop}`, rtp(() => (rng.int(CHESTS.count) >= stop ? CHESTS.factors[stop - 1] : 0)));
  });
  it("all hands", () => check("allin", rtp(() => (rng.float() < ALLIN.chance ? ALLIN.factor : 0)), 1.1, 1.1));
  it("angler blackjack with a simple strategy", () => {
    // Strategy: hit below 12; on 12–16 hit only against a dealer card of 7 or better; stand from 17.
    const value = rtp(() => {
      const deck = newDeck(rng);
      const dealer = [deck.pop()!, deck.pop()!], hand = [deck.pop()!, deck.pop()!];
      const up = handValue([dealer[0]]);
      if (handValue(dealer) !== 21) {
        while (handValue(hand) < 12 || (handValue(hand) < 17 && up >= 7)) hand.push(deck.pop()!);
        if (handValue(hand) < 21 || hand.length > 2) while (handValue(dealer) < 17) dealer.push(deck.pop()!);
      }
      return blackjackFactor(hand, dealer);
    });
    console.log(`RTP blackjack: ${(value * 100).toFixed(2)} %`);
    expect(value).toBeGreaterThan(0.93);
    expect(value).toBeLessThan(1.0);
  });
});
