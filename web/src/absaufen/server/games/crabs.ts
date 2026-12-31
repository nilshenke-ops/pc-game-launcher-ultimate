import { fieldOf, fieldPays } from "../../shared/ways";
import { CRABS, TIMING } from "../../shared/balance";
import { baseReset, toShow, type GameModule } from "./types";
import type { Rng } from "../rng";

export function crabWinner(rng: Rng): number {
  let x = rng.int(100), i = 0;
  for (; i < CRABS.chances.length - 1; i++) { const w = Math.round(CRABS.chances[i] * 100); if (x < w) break; x -= w; }
  return i;
}

/** The winner first, then place by place by the same strength. */
export function crabOrder(rng: Rng): number[] {
  const out = [crabWinner(rng)]; let left = [0, 1, 2, 3, 4].filter((i) => i !== out[0]);
  while (left.length > 1) { let x = rng.float() * left.reduce((a, i) => a + CRABS.chances[i], 0), at = left[left.length - 1]; for (const i of left) { x -= CRABS.chances[i]; if (x < 0) { at = i; break; } } out.push(at); left = left.filter((i) => i !== at); }
  return [...out, ...left];
}
/** Fields 0…4 come first, 10…14 among the first two, 20…24 last. */
export const crabFactor = (pick: number, order: number[]) => { const at = order.indexOf(pick % 10), way = Math.floor(pick / 10); return (way === 0 ? at === 0 : way === 1 ? at < 2 : at === 4) ? fieldPays("crabs", pick) : 0; };

export const crabs: GameModule = {
  id: "crabs", window: TIMING.betWindow,
  placeBet(t, bet) {
    if (!fieldOf("crabs", bet.pick)) return "err.pick";
    if (t.s.bets.some((b) => b.pid === bet.pid && b.pick === bet.pick)) return "err.alreadyBet";
    return null;
  },
  start(t, ctx) {
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.until = ctx.now + CRABS.raceSeconds;
    t.s.order = crabOrder(ctx.rng); t.s.result = t.s.order[0];
    ctx.fx("crabs_start");
  },
  // Throwing food only triggers animations on the clients; the winner is already fixed.
  onAction(_t, pid, action, ctx) { if (action === "press") ctx.fx("feed", { pid }); },
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    for (const b of t.s.bets) ctx.settle(t.s, b, crabFactor(b.pick, t.s.order!));
    ctx.fx("crabs_end", { n: t.s.result });
    toShow(t, ctx);
  },
  reset: baseReset,
};
