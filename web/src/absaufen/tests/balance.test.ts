// Whole trips against the clock on the real tables, items, orders and prices (see trip.ts). The table in
// docs/ABSAUFEN-BALANCE.md comes from the same code with 10,000 trips each: `npm run balance:absaufen`.
import { describe, expect, it, vi } from "vitest";
import { ADVANCE_RATIO, CHORE_COOLDOWN, CHORE_IDS, ITEMS, MIN_BET, PART_IDS, UPGRADES, WAGES, chorePay, firstBill, partBill, tableLimit } from "../shared/balance";
import { measure, STYLES, type Style } from "./trip";

vi.setConfig({ testTimeout: 120_000 });
const N = 1200, wins = (s: Style, players: number, difficulty = 1, n = N) => measure(s, players, difficulty, n).wins;

describe("balance of a whole trip", () => {
  // three standard errors of 1,200 trips are about four points
  it.each([["careful", 0.15, 0.25], ["daring", 0.3, 0.45], ["planned", 0.45, 0.6]] as const)("%s crews of 1, 3 and 6 are saved as often as planned", (name, low, high) => {
    for (const players of [1, 3, 6]) { const p = wins(STYLES[name], players); expect(p, `${name} ${players}`).toBeGreaterThan(low - 0.045); expect(p, `${name} ${players}`).toBeLessThan(high + 0.045); }
  });
  it("harder is really harder, step by step", () => {
    for (const name of ["daring", "planned"] as const) { const [a, b, c] = [1, 1.15, 1.3].map((d) => wins(STYLES[name], 3, d)); expect(b).toBeLessThan(a * 0.75); expect(c).toBeLessThan(b * 0.8); expect(c).toBeGreaterThan(0.01); }
  });
  it("work alone never saves a crew, and no way to play wins for sure", () => {
    const only: Style = { ...STYLES.careful, work: 9, wage: 0, stake: 0, ofTill: 0 }, best: Style = { ...STYLES.planned, work: 0.95, wage: 0.02, stake: 0.6, ofTill: 1 };
    for (const players of [1, 2, 3, 4, 5, 6]) { expect(wins(only, players, 1, 200), `jobs only, ${players}`).toBe(0); expect(wins(best, players, 1, 400), `best, ${players}`).toBeLessThan(0.88); }
    expect(ADVANCE_RATIO + ITEMS.harpoonShare).toBeLessThan(1); expect(UPGRADES.hubris).toBeLessThan(0.5);
  });
  it("wages fall with every job but never add up to a bill", () => {
    for (let players = 1; players <= 6; players++) for (const round of [1, 4, 7, 10]) {
      const bill = 50_000, sum = Array.from({ length: 200 }, (_, n) => chorePay(bill, round, 1, players, n)).filter((x) => x > 20).reduce((a, b) => a + b, 0);
      expect(chorePay(bill, round, 1, players, 1)).toBeLessThan(chorePay(bill, round, 1, players, 0)); expect(sum / bill + ADVANCE_RATIO).toBeLessThan(0.97);
      expect(PART_IDS.reduce((n, x) => n + partBill(x, players), 0) * players).toBeLessThan(0.5);
    }
  });
  it("a broke crew has a sensible stake again within a minute", () => {
    for (let players = 1; players <= 6; players++) for (const round of [1, 6, 12]) {
      const bill = round === 1 ? firstBill(players) : 40_000 * round, tired = 40;
      // about 20 seconds for the way and the job, every person at another workplace
      const jobs = Math.min(CHORE_IDS.length, players * Math.floor(60 / 20)); let got = 0;
      for (let i = 0; i < jobs; i++) got += chorePay(bill, round, 1, players, tired + i, got < bill * WAGES.broke);
      expect(CHORE_COOLDOWN).toBeLessThan(60); expect(got).toBeGreaterThanOrEqual(Math.max(MIN_BET, bill * 0.05)); expect(got).toBeLessThan(tableLimit(bill, "roulette"));
    }
  });
});
