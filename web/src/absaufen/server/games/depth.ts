import { DEPTH, depthFactor } from "../../shared/balance";
import { baseReset, run, toShow, type GameModule } from "./types";

/** The plumb sinks to 0…99 metres. pick = chance in percent, nums[0] = 1 for "deeper", 0 for "shallower". */
export const depthWins = (chance: number, deeper: boolean, metres: number) => (deeper ? metres >= 100 - chance : metres < chance);

export const depth: GameModule = {
  id: "depth", window: 0,
  placeBet: (_t, bet) => (bet.pick < DEPTH.min || bet.pick > DEPTH.max ? "err.pick" : null),
  start(t, ctx) {
    run(t, ctx, DEPTH.dropSeconds);
    const b = t.s.bets[0]; t.s.turn = b.pid; t.s.target = b.nums?.[0] ? 100 - b.pick : b.pick;
    t.s.result = ctx.rng.int(100);
    ctx.fx("plumb_drop");
  },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    const b = t.s.bets[0], won = depthWins(b.pick, !!b.nums?.[0], t.s.result!), f = won ? depthFactor(b.pick) : 0;
    ctx.settle(t.s, b, f);
    ctx.fx(f >= 8 ? "jackpot" : won ? "slots_win" : "slots_lose"); toShow(t, ctx);
  },
  reset: baseReset,
};
