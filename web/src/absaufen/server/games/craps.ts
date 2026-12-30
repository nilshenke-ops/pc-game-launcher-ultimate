import { FIELD_PAYS } from "../../shared/ways";
import { CRAPS, TIMING } from "../../shared/balance";
import { baseReset, once, run, toShow, type GameModule, type Table, type GameCtx } from "./types";

/** 1 = won, 0 = lost, null = roll again */
export function crapsRoll(sum: number, point: number): 1 | 0 | null {
  if (!point) return sum === 7 || sum === 11 ? 1 : sum === 2 || sum === 3 || sum === 12 ? 0 : null;
  return sum === point ? 1 : sum === 7 ? 0 : null;
}
function roll(t: Table, ctx: GameCtx) {
  t.s.dice = [1 + ctx.rng.int(6), 1 + ctx.rng.int(6)];
  t.s.rolls = (t.s.rolls ?? 0) + 1; t.secret.rolling = true;
  t.s.startedAt = ctx.now; t.s.until = ctx.now + CRAPS.rollSeconds;
  ctx.fx("dice_throw", { pid: t.s.turn });
}
export const craps: GameModule = {
  id: "craps", window: TIMING.betWindow,
  placeBet(t, bet) { if (once(t, bet.pid)) return "err.alreadyBet"; t.s.turn ??= bet.pid; return null; },
  start(t, ctx) { run(t, ctx, CRAPS.turnSeconds); t.s.rolls = 0; },
  onAction(t, pid, action, ctx) { if (action === "roll" && t.s.state === "running" && t.s.turn === pid && !t.secret.rolling) roll(t, ctx); },
  update(t, ctx) {
    if (!t.secret.rolling) { if (ctx.now >= t.s.until || !ctx.awake().includes(t.s.turn!)) roll(t, ctx); return; }
    if (ctx.now < t.s.until) return;
    t.secret.rolling = false;
    const sum = t.s.dice![0] + t.s.dice![1]; if (t.s.way === 2) { t.s.result = FIELD_PAYS[sum] ?? 0; return this.resolve(t, ctx); }
    const r = crapsRoll(sum, t.s.point ?? 0);
    if (r === null) { t.s.point ??= sum; t.s.until = ctx.now + CRAPS.turnSeconds; return ctx.fx("point"); }
    t.s.result = r; this.resolve(t, ctx);
  },
  resolve(t, ctx) {
    const tags = t.s.result ? [t.s.rolls === 1 ? "natural" : "point"] : [];
    const f = t.s.way === 2 ? t.s.result! : t.s.way === 1 ? (t.s.result ? 0 : t.s.rolls === 1 && t.s.dice![0] + t.s.dice![1] === 12 ? 1 : CRAPS.factor) : t.s.result ? CRAPS.factor : 0;
    for (const b of t.s.bets) ctx.settle(t.s, b, f, t.s.way ? [] : tags);
    t.s.multiplier = f; ctx.fx(f > 1 ? "slots_win" : "slots_lose"); toShow(t, ctx);
  },
  reset: baseReset,
};
