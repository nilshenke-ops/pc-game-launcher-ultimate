// 10,000 simulated runs per bot style on the real economy numbers. Bots bet between bills; the odds are the
// real game odds. Target: median run ends in rounds 4–6, careful bots win ~10 %, bold bots ~30 %.
import { describe, expect, it } from "vitest";
import { ADVANCE_RATIO, CHORE_MIN_PAY, CHORE_PAY_RATIO, ROUNDS, billFor } from "../shared/balance";
import { mulberry32 } from "../shared/level";

const RTP = 0.97;
/** One bet at factor f with the house edge; returns the payout. */
const bet = (rnd: () => number, stake: number, f: number) => (rnd() < RTP / f ? Math.floor(stake * f) : 0);

function run(rnd: () => number, style: "careful" | "bold", players: number): number {
  let money = 0, buoy = true;
  for (let round = 1; round <= ROUNDS; round++) {
    const bill = billFor(round, players);
    money += Math.round(bill * ADVANCE_RATIO);
    const jobs = 3 + Math.floor(rnd() * 5); // an active team manages 3–7 board jobs a round (≈15 % of the bill)
    money += jobs * Math.max(CHORE_MIN_PAY, Math.round(bill * CHORE_PAY_RATIO));
    for (let turn = 0; turn < 40 && money > 0; turn++) {
      // careful: never more than a quarter of the box on the 2.1 tables, at most ten bets, stops once the bill is covered.
      // bold: any size up to ALL, keeps going until there is a small cushion for the next round.
      const c = style === "careful" ? { max: 0.25, goal: 1, turns: 10 } : { max: 1, goal: 1.1, turns: 30 };
      if (turn >= c.turns || money >= bill * c.goal) break;
      const need = Math.ceil((bill * c.goal - money) / 1.1);
      const stake = Math.min(money, Math.max(10, Math.min(need, Math.floor(money * c.max))));
      money += bet(rnd, stake, 2.1) - stake;
    }
    if (money >= bill) money -= bill;
    else if (buoy) { buoy = false; money = 0; }
    else return round;
  }
  return 99; // saved
}

describe("balance", () => {
  for (const style of ["careful", "bold"] as const) {
    it(`${style} bots`, () => {
      const rnd = mulberry32(style === "careful" ? 5 : 6);
      const ends = Array.from({ length: 10000 }, () => run(rnd, style, 3)).sort((a, b) => a - b);
      const wins = ends.filter((e) => e === 99).length / ends.length;
      const median = ends[5000];
      console.log(`${style}: win rate ${(wins * 100).toFixed(1)} %, median end ${median === 99 ? "saved" : "round " + median}`);
      expect(median).toBeGreaterThanOrEqual(4);
      expect(median).toBeLessThanOrEqual(6);
      if (style === "careful") { expect(wins).toBeGreaterThan(0.04); expect(wins).toBeLessThan(0.18); }
      else { expect(wins).toBeGreaterThan(0.2); expect(wins).toBeLessThan(0.42); }
    });
  }
});
