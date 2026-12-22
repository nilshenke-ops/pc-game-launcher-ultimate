import { BOILER } from "../../shared/balance";
import { baseReset, toShow, type GameModule, type Table, type GameCtx } from "./types";

export const crashPoint = (u: number) => Math.min(BOILER.cap, BOILER.edge / Math.max(u, 1e-12));
export const multiplierAt = (seconds: number) => Math.exp(BOILER.growth * seconds);

function current(t: Table, ctx: GameCtx) { return Math.floor(multiplierAt(ctx.now - t.s.startedAt) * 100) / 100; }

export const boiler: GameModule = {
  id: "boiler", window: 4,
  placeBet: (t, pid) => (t.s.bets.some((b) => b.pid === pid) ? "err.alreadyBet" : null),
  start(t, ctx) {
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.multiplier = 1;
    t.secret.crash = crashPoint(1 - ctx.rng.float());
    ctx.fx("boiler_start");
  },
  onAction(t, pid, action, ctx) {
    if (action !== "cashout" || t.s.state !== "running") return;
    const bet = t.s.bets.find((b) => b.pid === pid && b.out === undefined);
    const m = current(t, ctx);
    if (!bet || m < 1 || m >= (t.secret.crash as number)) return;
    bet.out = m;
    ctx.settle(t.s, bet, m);
  },
  update(t, ctx) {
    const crash = t.secret.crash as number;
    const m = current(t, ctx);
    if (m >= crash) return this.resolve(t, ctx);
    t.s.multiplier = m;
    if (t.s.bets.every((b) => b.out !== undefined)) this.resolve(t, ctx);
  },
  resolve(t, ctx) {
    const crash = t.secret.crash as number;
    const open = t.s.bets.filter((b) => b.out === undefined);
    const capped = crash >= BOILER.cap;
    for (const b of open) {
      if (capped) b.out = BOILER.cap;
      ctx.settle(t.s, b, capped ? BOILER.cap : 0);
    }
    t.s.multiplier = Math.floor(crash * 100) / 100;
    t.s.result = t.s.multiplier;
    ctx.fx(capped ? "jackpot" : "boiler_burst");
    toShow(t, ctx, 3);
  },
  reset: baseReset,
};
