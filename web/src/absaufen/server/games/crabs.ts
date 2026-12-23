import { CRABS, TIMING } from "../../shared/balance";
import { baseReset, toShow, type GameModule } from "./types";
import type { Rng } from "../rng";

export function crabWinner(rng: Rng): number {
  let x = rng.int(100), i = 0;
  for (; i < CRABS.chances.length - 1; i++) { const w = Math.round(CRABS.chances[i] * 100); if (x < w) break; x -= w; }
  return i;
}

export const crabs: GameModule = {
  id: "crabs", window: TIMING.betWindow,
  placeBet(t, bet) {
    if (bet.pick > 4) return "err.pick";
    if (t.s.bets.some((b) => b.pid === bet.pid && b.pick === bet.pick)) return "err.alreadyBet";
    return null;
  },
  start(t, ctx) {
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.until = ctx.now + CRABS.raceSeconds;
    t.s.result = crabWinner(ctx.rng);
    ctx.fx("crabs_start");
  },
  // Throwing food only triggers animations on the clients; the winner is already fixed.
  onAction(_t, pid, action, ctx) { if (action === "press") ctx.fx("feed", { pid }); },
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    for (const b of t.s.bets) ctx.settle(t.s, b, b.pick === t.s.result ? CRABS.factors[b.pick] : 0);
    ctx.fx("crabs_end", { n: t.s.result });
    toShow(t, ctx);
  },
  reset: baseReset,
};
