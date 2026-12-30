import { PLINKOS } from "../../shared/ways";
import { PLINKO } from "../../shared/balance";
import { baseReset, run, toShow, type GameModule } from "./types";
import type { Rng } from "../rng";

/** One bubble: twelve times left (0) or right (1); the compartment is the number of rights. */
export const dropBubble = (rng: Rng) => Array.from({ length: PLINKO.rows }, () => rng.int(2));
export const slotOf = (path: number[]) => path.reduce((a, b) => a + b, 0);

export const plinko: GameModule = {
  id: "plinko", window: 0,
  /** pick = number of bubbles; the stake is shared evenly between them */
  placeBet: (_t, bet) => (bet.pick < 1 || bet.pick > PLINKO.maxBalls ? "err.pick" : null),
  start(t, ctx) {
    const n = t.s.bets[0].pick;
    run(t, ctx, PLINKO.dropSeconds + (n - 1) * 0.5);
    t.s.turn = t.s.bets[0].pid;
    t.s.drops = Array.from({ length: n }, () => dropBubble(ctx.rng));
    ctx.fx("bubbles_up");
  },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    const pays = t.s.drops!.map((d) => PLINKOS[t.s.way ?? 0][slotOf(d)]), f = pays.reduce((a, b) => a + b, 0) / pays.length;
    t.s.result = f;
    ctx.settle(t.s, t.s.bets[0], f, pays.includes(PLINKOS[t.s.way ?? 0][0]) ? ["edge"] : []);
    ctx.fx(f >= 8 ? "jackpot" : f > 1 ? "slots_win" : "slots_lose"); toShow(t, ctx);
  },
  reset: baseReset,
};
