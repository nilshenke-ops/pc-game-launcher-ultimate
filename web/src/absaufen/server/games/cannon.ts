import { CANNON } from "../../shared/balance";
import { baseReset, toShow, type GameModule } from "./types";

/** 24 wheel fields: 0 = coral, 1 = petrol, 2 = pearl. */
export const WHEEL: number[] = Array.from({ length: 24 }, (_, i) => (i === 0 || i === 12 ? 2 : i < 12 ? (i % 2 ? 0 : 1) : i % 2 ? 1 : 0));
export const cannonFactor = (pick: number, field: number) =>
  WHEEL[field] !== pick ? 0 : pick === 2 ? CANNON.pearlFactor : pick === 0 ? CANNON.coralFactor : CANNON.petrolFactor;

export const cannon: GameModule = {
  id: "cannon", window: 4,
  placeBet(t, pid, pick) {
    if (pick < 0 || pick > 2) return "err.pick";
    if (t.s.bets.some((b) => b.pid === pid)) return "err.alreadyBet";
    if (!t.s.turn) t.s.turn = pid; // the first bettor volunteers as cannonball
    return null;
  },
  start(t, ctx) {
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.until = ctx.now + CANNON.flightSeconds;
    t.s.result = ctx.rng.int(WHEEL.length);
    ctx.fx("cannon_fire", { pid: t.s.turn });
  },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    for (const b of t.s.bets) ctx.settle(t.s, b, cannonFactor(b.pick, t.s.result!));
    ctx.fx("wheel_stop");
    toShow(t, ctx);
  },
  reset: baseReset,
};
