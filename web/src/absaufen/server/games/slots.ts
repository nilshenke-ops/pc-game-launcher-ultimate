import { SLOTS } from "../../shared/balance";
import { baseReset, toShow, type GameModule } from "./types";
import type { Rng } from "../rng";

export const SYMBOLS = 5;
export function rollSlots(rng: Rng): { factor: number; reels: number[] } {
  let x = rng.int(1000), tier = 0;
  for (; tier < SLOTS.table.length - 1; tier++) {
    const w = Math.round(SLOTS.table[tier][0] * 1000);
    if (x < w) break;
    x -= w;
  }
  const factor = SLOTS.table[tier][1];
  if (tier > 0) return { factor, reels: [tier - 1, tier - 1, tier - 1] };
  // a loss shows three different symbols – never a staged near-win
  const pool = [0, 1, 2, 3, 4];
  const reels = [0, 1, 2].map(() => pool.splice(rng.int(pool.length), 1)[0]);
  return { factor: 0, reels };
}

export const slots: GameModule = {
  id: "slots", window: 0,
  placeBet: () => null,
  start(t, ctx) {
    const r = rollSlots(ctx.rng);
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
