import { ALLIN, TIMING } from "../../shared/balance";
import { baseReset, toShow, type GameModule } from "./types";

const TOLERANCE = 0.2; // network jitter around the one second window

export const allin: GameModule = {
  id: "allin", window: TIMING.allInCountdown,
  placeBet(t) {
    if (t.s.used) return "err.oncePerRound";
    return t.s.bets.length ? "err.alreadyBet" : null;
  },
  // "start" is the moment the press window opens.
  start(t, ctx) {
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.until = ctx.now + TIMING.allInWindow + TOLERANCE;
    ctx.fx("allin_now");
  },
  onAction(t, pid, action, ctx) {
    if (action !== "press") return;
    const open = t.s.state === "running" && t.s.result === undefined;
    const early = t.s.state === "betting" && ctx.now >= t.s.until - TOLERANCE;
    if (!open && !early) return;
    t.s.pressed ??= [];
    if (!t.s.pressed.includes(pid)) { t.s.pressed.push(pid); ctx.fx("press", { pid }); }
  },
  update(t, ctx) {
    if (t.s.result !== undefined) { if (ctx.now >= t.s.until) this.resolve(t, ctx); return; }
    const everyone = ctx.awake().every((p) => t.s.pressed?.includes(p));
    if (!everyone && ctx.now < t.s.until) return;
    if (!everyone) {
      for (const b of t.s.bets) ctx.refund(t.s, b);
      ctx.note("note.allinMissed", {}, "info");
      t.s.bets = [];
      return toShow(t, ctx);
    }
    t.s.used = true;
    t.s.result = ctx.rng.float() < ALLIN.chance ? 1 : 0;
    t.s.until = ctx.now + 4; // the big wave rolls, then the money moves
    ctx.fx("allin_wave");
  },
  resolve(t, ctx) {
    for (const b of t.s.bets) ctx.settle(t.s, b, t.s.result === 1 ? ALLIN.factor : 0);
    ctx.fx(t.s.result === 1 ? "jackpot" : "allin_lose");
    toShow(t, ctx);
  },
  reset(t) { const used = t.s.used; baseReset(t); t.s.used = used; },
};
