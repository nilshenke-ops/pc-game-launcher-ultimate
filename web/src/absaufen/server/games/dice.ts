import { DICE, TIMING } from "../../shared/balance";
import { baseReset, toShow, type GameModule } from "./types";

export const diceFactor = (pick: number, sum: number) =>
  pick === 0 ? (sum < DICE.middle ? DICE.sideFactor : 0)
  : pick === 1 ? (sum > DICE.middle ? DICE.sideFactor : 0)
  : sum === DICE.middle ? DICE.exactFactor : 0;

export const dice: GameModule = {
  id: "dice", window: TIMING.betWindow,
  placeBet(t, bet) {
    if (bet.pick > 2) return "err.pick";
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
    for (const b of t.s.bets) ctx.settle(t.s, b, diceFactor(b.pick, t.s.result!));
    toShow(t, ctx);
  },
  reset: baseReset,
};
