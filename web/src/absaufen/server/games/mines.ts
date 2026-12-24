import { MINES, minesFactor } from "../../shared/balance";
import { baseReset, run, toShow, type GameModule } from "./types";

export const mines: GameModule = {
  id: "mines", window: 0,
  /** pick = number of mines */
  placeBet: (_t, bet) => (bet.pick < MINES.min || bet.pick > MINES.max ? "err.pick" : null),
  start(t, ctx) {
    run(t, ctx, MINES.turnSeconds);
    t.s.turn = t.s.bets[0].pid; t.s.open = []; t.s.mineCount = t.s.bets[0].pick;
    const pool = Array.from({ length: MINES.fields }, (_, i) => i);
    t.secret.mines = Array.from({ length: t.s.mineCount }, () => pool.splice(ctx.rng.int(pool.length), 1)[0]);
  },
  onAction(t, pid, action, ctx, data) {
    const s = t.s;
    if (s.state !== "running" || s.turn !== pid) return;
    if (action === "leave" && s.open!.length) return this.resolve(t, ctx);
    if (action !== "open") return;
    const cell = Math.floor(data?.n ?? -1);
    if (cell < 0 || cell >= MINES.fields || s.open!.includes(cell)) return;
    s.open!.push(cell); s.until = ctx.now + MINES.turnSeconds;
    if ((t.secret.mines as number[]).includes(cell)) { s.result = -1; ctx.fx("mine_boom"); return this.resolve(t, ctx); }
    ctx.fx("mine_safe", { n: s.open!.length });
    if (s.open!.length >= MINES.fields - s.mineCount! || minesFactor(s.mineCount!, s.open!.length) >= MINES.cap) this.resolve(t, ctx);
  },
  update(t, ctx) {
    if (ctx.now < t.s.until && ctx.awake().includes(t.s.turn!)) return;
    if (t.s.open!.length) this.resolve(t, ctx); else this.onAction(t, t.s.turn!, "open", ctx, { n: ctx.rng.int(MINES.fields) });
  },
  resolve(t, ctx) {
    const f = t.s.result === -1 ? 0 : minesFactor(t.s.mineCount!, t.s.open!.length);
    if (t.s.result !== -1) t.s.result = f;
    t.s.mines = t.secret.mines as number[];
    ctx.settle(t.s, t.s.bets[0], f, t.s.mineCount! >= 10 ? ["tenmines"] : []);
    if (f >= 10) ctx.fx("jackpot");
    toShow(t, ctx, 3);
  },
  reset: baseReset,
};
