import { CANNONS, fieldOf } from "../../shared/ways";
import { CANNON, TIMING } from "../../shared/balance";
import { baseReset, once, run, toShow, type GameModule } from "./types";

/** 24 wheel fields of the usual way: 0 = coral, 1 = petrol, 2 = pearl. */
export const WHEEL = CANNONS[0].fields;
export const cannonFactor = (pick: number, at: number) => { const w = CANNONS[Math.floor(pick / 10)]; return w && w.fields[at] === pick % 10 ? w.pays[pick % 10] : 0; };

export const cannon: GameModule = {
  id: "cannon", window: TIMING.betWindow,
  placeBet(t, bet) {
    if (!fieldOf("cannon", bet.pick)) return "err.pick";
    if (once(t, bet.pid)) return "err.alreadyBet";
    if (!t.s.turn) t.s.turn = bet.pid; // the first bettor volunteers as cannonball
    return null;
  },
  start(t, ctx) {
    run(t, ctx, CANNON.flightSeconds);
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
