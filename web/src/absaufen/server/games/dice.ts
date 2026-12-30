import { FAR, fieldOf, fieldPays } from "../../shared/ways";
import { DICE, TIMING } from "../../shared/balance";
import { baseReset, toShow, type GameModule } from "./types";

/** Fields 0…2 the sum, 10…12 even, odd and four alike, 20…22 far below, far above and in between. */
export function diceFactor(pick: number, sum: number, d: number[] = []): number {
  const hit = [sum < DICE.middle, sum > DICE.middle, sum === DICE.middle, , , , , , , , sum % 2 === 0, sum % 2 === 1, d.some((x) => d.filter((y) => y === x).length >= 4), , , , , , , , sum < FAR.low, sum > FAR.high, sum >= FAR.low && sum <= FAR.high][pick];
  return hit ? fieldPays("dice", pick) : 0;
}

export const dice: GameModule = {
  id: "dice", window: TIMING.betWindow,
  placeBet(t, bet) {
    if (!fieldOf("dice", bet.pick)) return "err.pick";
    return t.s.bets.some((b) => b.pid === bet.pid && b.pick === bet.pick) ? "err.alreadyBet" : null;
  },
  start(t, ctx) {
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.until = ctx.now + DICE.rollSeconds;
    t.s.dice = Array.from({ length: DICE.count }, () => 1 + ctx.rng.int(6));
    t.s.result = t.s.dice.reduce((a, b) => a + b, 0);
    ctx.fx("dice_throw");
  },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    for (const b of t.s.bets) ctx.settle(t.s, b, diceFactor(b.pick, t.s.result!, t.s.dice));
    toShow(t, ctx);
  },
  reset: baseReset,
};
