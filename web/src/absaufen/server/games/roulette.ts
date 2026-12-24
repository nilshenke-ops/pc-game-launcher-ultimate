import { ROULETTE, ROULETTE_OUTSIDE, ROULETTE_RED } from "../../shared/balance";
import { baseReset, run, toShow, type GameModule } from "./types";

const RED = new Set(ROULETTE_RED);
/** picks 0…36 are numbers, 37… the outside bets in the order of ROULETTE_OUTSIDE. Zero only pays on zero. */
export function rouletteFactor(pick: number, n: number): number {
  if (pick <= 36) return pick === n ? ROULETTE.number : 0;
  if (n === 0) return 0;
  const hit = (x: boolean, f: number) => (x ? f : 0);
  switch (ROULETTE_OUTSIDE[pick - 37]) {
    case "red": return hit(RED.has(n), ROULETTE.half);
    case "black": return hit(!RED.has(n), ROULETTE.half);
    case "even": return hit(n % 2 === 0, ROULETTE.half);
    case "odd": return hit(n % 2 === 1, ROULETTE.half);
    case "low": return hit(n <= 18, ROULETTE.half);
    case "high": return hit(n > 18, ROULETTE.half);
    case "dozen1": return hit(n <= 12, ROULETTE.third);
    case "dozen2": return hit(n > 12 && n <= 24, ROULETTE.third);
    case "dozen3": return hit(n > 24, ROULETTE.third);
    case "column1": return hit(n % 3 === 1, ROULETTE.third);
    case "column2": return hit(n % 3 === 2, ROULETTE.third);
    case "column3": return hit(n % 3 === 0, ROULETTE.third);
    default: return 0;
  }
}
export const roulette: GameModule = {
  id: "roulette", window: 10,
  placeBet(t, bet) {
    if (bet.pick > 48) return "err.pick";
    const mine = t.s.bets.filter((b) => b.pid === bet.pid);
    if (mine.length >= ROULETTE.maxBets) return "err.maxBets";
    return mine.some((b) => b.pick === bet.pick) ? "err.alreadyBet" : null;
  },
  start(t, ctx) { run(t, ctx, ROULETTE.spinSeconds); t.s.result = ctx.rng.int(ROULETTE.fields); ctx.fx("whirl_spin"); },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    for (const b of t.s.bets) ctx.settle(t.s, b, rouletteFactor(b.pick, t.s.result!));
    ctx.fx("whirl_stop"); toShow(t, ctx, 3.5);
  },
  reset: baseReset,
};
