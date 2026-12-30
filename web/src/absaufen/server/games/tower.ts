import { isArm, towerLevels, towerPays } from "../../shared/ways";
import { TOWER } from "../../shared/balance";
import { baseReset, run, toShow, type GameModule } from "./types";

export const tower: GameModule = {
  id: "tower", window: 0,
  placeBet: () => null,
  start(t, ctx) {
    run(t, ctx, TOWER.turnSeconds);
    t.s.turn = t.s.bets[0].pid; t.s.open = [];
    t.secret.arms = Array.from({ length: TOWER.levels }, () => ctx.rng.int(TOWER.doors));
  },
  onAction(t, pid, action, ctx, data) {
    const s = t.s;
    if (s.state !== "running" || s.turn !== pid) return;
    if (action === "leave" && s.open!.length) return this.resolve(t, ctx);
    if (action !== "open") return;
    const door = Math.floor(data?.n ?? -1);
    if (door < 0 || door >= TOWER.doors) return;
    s.open!.push(door); s.until = ctx.now + TOWER.turnSeconds;
    if (isArm(s.way ?? 0, (t.secret.arms as number[])[s.open!.length - 1], door)) { s.result = -1; ctx.fx("tentacle"); return this.resolve(t, ctx); }
    ctx.fx("hatch_open", { n: s.open!.length });
    if (s.open!.length >= towerLevels(s.way)) this.resolve(t, ctx);
  },
  update(t, ctx) {
    if (ctx.now < t.s.until && ctx.awake().includes(t.s.turn!)) return;
    if (t.s.open!.length) this.resolve(t, ctx); else this.onAction(t, t.s.turn!, "open", ctx, { n: ctx.rng.int(TOWER.doors) });
  },
  resolve(t, ctx) {
    const n = t.s.open!.length, f = t.s.result === -1 ? 0 : towerPays(t.s.way ?? 0, n);
    if (t.s.result !== -1) t.s.result = f;
    t.s.mines = t.secret.arms as number[]; // the whole tower is shown afterwards
    ctx.settle(t.s, t.s.bets[0], f, f && n === towerLevels(t.s.way) ? ["all"] : []);
    if (f >= 10) ctx.fx("jackpot");
    toShow(t, ctx, 3);
  },
  reset: baseReset,
};
