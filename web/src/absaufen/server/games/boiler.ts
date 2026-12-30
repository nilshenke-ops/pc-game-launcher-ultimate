import { WAYS } from "../../shared/ways";
import { BOILER, TIMING } from "../../shared/balance";
import { baseReset, once, toShow, type GameModule, type Table, type GameCtx } from "./types";

export const crashPoint = (u: number) => Math.min(BOILER.cap, BOILER.edge / Math.max(u, 1e-12));
export const multiplierAt = (seconds: number) => Math.exp(BOILER.growth * seconds);

function current(t: Table, ctx: GameCtx) { return Math.floor(multiplierAt(ctx.now - t.s.startedAt) * 100) / 100; }

export const boiler: GameModule = {
  id: "boiler", window: TIMING.betWindow,
  placeBet: (t, bet) => once(t, bet.pid),
  start(t, ctx) {
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.multiplier = 1;
    const at = WAYS.boiler![t.s.way ?? 0].n; if (at) for (const b of t.s.bets) b.auto = at; // the valve opens by itself
    t.secret.crash = crashPoint(1 - ctx.rng.float());
    ctx.fx("boiler_start");
  },
  onAction(t, pid, action, ctx, data) {
    const bet = t.s.bets.find((b) => b.pid === pid && b.out === undefined);
    if (!bet) return;
    if (action === "auto") { const v = Math.floor((data?.n ?? 0) * 100) / 100; if (v >= 1.01 && v <= BOILER.cap) bet.auto = v; else delete bet.auto; return; }
    if (action !== "cashout" || t.s.state !== "running") return;
    const m = current(t, ctx);
    if (m < 1 || m >= (t.secret.crash as number)) return;
    bet.out = m;
    ctx.settle(t.s, bet, m);
  },
  update(t, ctx) {
    const crash = t.secret.crash as number;
    const m = current(t, ctx);
    // automatic exits are paid at exactly the chosen value, if the boiler got that far
    for (const b of t.s.bets) if (b.auto && b.out === undefined && m >= b.auto && b.auto < crash) { b.out = b.auto; ctx.settle(t.s, b, b.auto); ctx.fx("coin", { pid: b.pid }); }
    if (m >= crash) return this.resolve(t, ctx);
    t.s.multiplier = m;
    if (t.s.bets.every((b) => b.out !== undefined)) this.resolve(t, ctx);
  },
  resolve(t, ctx) {
    const crash = t.secret.crash as number;
    const capped = crash >= BOILER.cap;
    for (const b of t.s.bets) if (b.out === undefined) {
      if (capped) b.out = BOILER.cap;
      ctx.settle(t.s, b, capped ? BOILER.cap : 0);
    }
    t.s.multiplier = Math.floor(crash * 100) / 100;
    t.s.result = t.s.multiplier;
    t.s.log = [...(t.s.log ?? []), t.s.multiplier].slice(-10);
    ctx.fx(capped ? "jackpot" : "boiler_burst");
    toShow(t, ctx, 3);
  },
  reset: baseReset,
};
