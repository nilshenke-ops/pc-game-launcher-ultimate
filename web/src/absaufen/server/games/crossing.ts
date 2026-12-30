import { LANE, laneFactor } from "../../shared/ways";
import { CROSSING } from "../../shared/balance";
import { baseReset, run, toShow, type GameModule, type Table, type GameCtx } from "./types";

function step(t: Table, ctx: GameCtx) {
  t.s.opened!++;
  t.s.until = ctx.now + CROSSING.turnSeconds;
  if (ctx.rng.float() >= LANE[t.s.way ?? 0]) { t.s.result = -1; ctx.fx("crossing_hit"); return crossing.resolve(t, ctx); }
  ctx.fx("crossing_step", { n: t.s.opened });
  if (t.s.opened! >= CROSSING.lanes) crossing.resolve(t, ctx);
}
/** A hermit crab crosses ten lanes. Every lane is decided when it is entered. */
export const crossing: GameModule = {
  id: "crossing", window: 0,
  placeBet: () => null,
  start(t, ctx) { run(t, ctx, CROSSING.turnSeconds); t.s.turn = t.s.bets[0].pid; t.s.opened = 0; },
  onAction(t, pid, action, ctx) {
    if (t.s.state !== "running" || t.s.turn !== pid) return;
    if (action === "step") step(t, ctx);
    else if (action === "leave" && t.s.opened! > 0) this.resolve(t, ctx);
  },
  update(t, ctx) { if (ctx.now >= t.s.until || !ctx.awake().includes(t.s.turn!)) { if (t.s.opened! > 0) this.resolve(t, ctx); else step(t, ctx); } },
  resolve(t, ctx) {
    const f = t.s.result === -1 ? 0 : laneFactor(t.s.way ?? 0, t.s.opened!);
    if (t.s.result !== -1) t.s.result = f;
    ctx.settle(t.s, t.s.bets[0], f, t.s.opened === CROSSING.lanes && f ? ["all"] : []);
    toShow(t, ctx);
  },
  reset: baseReset,
};
