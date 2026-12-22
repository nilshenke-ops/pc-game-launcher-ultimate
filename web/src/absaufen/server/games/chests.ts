import { CHESTS } from "../../shared/balance";
import { baseReset, toShow, type GameModule, type Table, type GameCtx } from "./types";

function nextPlayer(t: Table, ctx: GameCtx): string {
  const ids = ctx.awake();
  const i = ids.indexOf(t.s.turn!);
  return ids[(i + 1) % ids.length] ?? t.s.turn!;
}
function open(t: Table, ctx: GameCtx) {
  if (t.s.opened === (t.secret.puffer as number)) {
    t.s.result = -1;
    ctx.fx("puffer", { pid: t.s.turn });
    return chests.resolve(t, ctx);
  }
  t.s.opened!++;
  ctx.fx("chest_open", { n: t.s.opened });
  t.s.until = ctx.now + CHESTS.turnSeconds;
  if (t.s.opened! >= CHESTS.factors.length) chests.resolve(t, ctx);
}

export const chests: GameModule = {
  id: "chests", window: 0,
  placeBet: () => null,
  start(t, ctx) {
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.turn = t.s.bets[0].pid; t.s.opened = 0;
    t.s.until = ctx.now + CHESTS.turnSeconds;
    t.secret.puffer = ctx.rng.int(CHESTS.count); // position in the opening order
  },
  onAction(t, pid, action, ctx) {
    if (t.s.state !== "running" || t.s.turn !== pid) return;
    if (action === "open") open(t, ctx);
    else if (action === "pass") { t.s.turn = nextPlayer(t, ctx); t.s.until = ctx.now + CHESTS.turnSeconds; }
    else if (action === "leave" && t.s.opened! > 0) this.resolve(t, ctx);
  },
  update(t, ctx) {
    if (!ctx.awake().includes(t.s.turn!)) t.s.turn = nextPlayer(t, ctx);
    if (ctx.now < t.s.until) return;
    if (t.s.opened! > 0) this.resolve(t, ctx);
    else open(t, ctx);
  },
  resolve(t, ctx) {
    const f = t.s.result === -1 ? 0 : CHESTS.factors[t.s.opened! - 1] ?? 0;
    t.s.result = t.s.result === -1 ? -1 : f;
    for (const b of t.s.bets) ctx.settle(t.s, b, f);
    toShow(t, ctx);
  },
  reset: baseReset,
};
