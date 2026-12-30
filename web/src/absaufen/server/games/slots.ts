import { REEL, reelFactor, STOPS } from "../../shared/ways";
import { SLOTS } from "../../shared/balance";
import { baseReset, toShow, type GameModule } from "./types";
import type { Rng } from "../rng";

/** Three reels, each one stops on its own. Whatever they show is what chance has made of it: nothing is staged. */
export const rollSlots = (rng: Rng, way = 0): { factor: number; reels: number[] } => { const reels = [0, 1, 2].map(() => { let x = rng.int(STOPS), i = 0; while (x >= REEL[i]) x -= REEL[i++]; return i; }); return { factor: reelFactor(reels, way).f, reels }; };

export const slots: GameModule = {
  id: "slots", window: 0,
  placeBet: () => null,
  start(t, ctx) {
    const r = rollSlots(ctx.rng, t.s.way);
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.until = ctx.now + SLOTS.spinSeconds;
    t.s.turn = t.s.bets[0].pid; t.s.reels = r.reels; t.s.result = r.factor;
    ctx.fx("slots_spin");
  },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    for (const b of t.s.bets) ctx.settle(t.s, b, t.s.result!);
    ctx.fx(t.s.result! >= 8 ? "jackpot" : t.s.result! > 0 ? "slots_win" : "slots_lose");
    toShow(t, ctx);
  },
  reset: baseReset,
};
