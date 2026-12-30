import { kenoPick, KENOS } from "../../shared/ways";
import { KENO, TIMING } from "../../shared/balance";
import { baseReset, once, run, toShow, type GameModule } from "./types";
import type { Rng } from "../rng";

export function drawKeno(rng: Rng): number[] {
  const pool = Array.from({ length: KENO.fields }, (_, i) => i + 1);
  return Array.from({ length: KENO.open }, () => pool.splice(rng.int(pool.length), 1)[0]);
}
export const kenoHits = (nums: number[], drawn: number[]) => nums.filter((n) => drawn.includes(n)).length;

export const keno: GameModule = {
  id: "keno", window: TIMING.betWindow + 2,
  placeBet(t, bet) {
    const n = bet.nums ?? [], want = kenoPick(t.s.way);
    if (n.length !== want || new Set(n).size !== want || n.some((x) => x < 1 || x > KENO.fields)) return "err.pick5";
    return once(t, bet.pid);
  },
  start(t, ctx) { run(t, ctx, KENO.drawSeconds); t.s.drawn = drawKeno(ctx.rng); ctx.fx("keno_start"); },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    let best = 0;
    for (const b of t.s.bets) { const f = KENOS[t.s.way ?? 0][kenoHits(b.nums!, t.s.drawn!)]; best = Math.max(best, f); ctx.settle(t.s, b, f); }
    t.s.result = best;
    ctx.fx(best >= 15 ? "jackpot" : best > 0 ? "slots_win" : "slots_lose"); toShow(t, ctx, 3.5);
  },
  reset: baseReset,
};
