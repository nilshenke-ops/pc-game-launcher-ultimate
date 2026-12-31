import { HELMS } from "../../shared/ways";
import { HELM, TIMING } from "../../shared/balance";
import { baseReset, once, run, toShow, type GameModule } from "./types";

export const helm: GameModule = {
  id: "helm", window: TIMING.betWindow,
  placeBet(t, bet) {
    if (once(t, bet.pid)) return "err.alreadyBet";
    t.s.turn ??= bet.pid; // turns the wheel; the swing only changes how it looks
    return null;
  },
  start(t, ctx) { run(t, ctx, HELM.spinSeconds); t.s.result = ctx.rng.int(HELMS[t.s.way ?? 0].length); ctx.fx("helm_spin", { pid: t.s.turn }); },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    const f = HELMS[t.s.way ?? 0][t.s.result!];
    for (const b of t.s.bets) ctx.settle(t.s, b, f);
    ctx.fx(f >= 3 ? "jackpot" : "wheel_stop"); toShow(t, ctx);
  },
  reset: baseReset,
};
