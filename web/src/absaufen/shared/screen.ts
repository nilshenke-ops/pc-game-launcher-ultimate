// What the big screen over a running table shows. Only what is already public: the stakes, the factors printed on the
// table, and what the server has booked. Nothing about a result that has not been drawn.
import { ALLIN, BLACKJACK, CRAPS, depthFactor, minesFactor } from "./balance";
import { chestFactor, fieldPays, HELMS, KENOS, laneFactor, PLINKOS, POKERS, REEL_PAYS, towerPays } from "./ways";
import type { BetInfo, TableState } from "./protocol";

export type Screen =
  /** decided: what came back minus what was staked */
  | { kind: "done"; net: number; factor: number }
  /** a game that can be left: this is what leaving brings now */
  | { kind: "now"; factor: number; win: number }
  /** waiting for the draw: the most these stakes can bring */
  | { kind: "upTo"; factor: number; win: number };

const most = (xs: readonly number[]) => Math.max(...xs);
/** The best factor a stake can still reach. */
function best(t: TableState, b: BetInfo): number {
  switch (t.game) {
    case "crabs": case "cannon": case "dice": case "baccarat": return fieldPays(t.game, b.pick);
    case "roulette": return b.pick <= 36 ? 36 : b.pick <= 42 ? 2 : 3;
    case "depth": return depthFactor(b.pick);
    case "slots": return most(REEL_PAYS[t.way ?? 0].three);
    case "plinko": return most(PLINKOS[t.way ?? 0]);
    case "keno": return most(KENOS[t.way ?? 0]);
    case "poker": return most(POKERS[t.way ?? 0]);
    case "helm": return most(HELMS[t.way ?? 0]);
    case "blackjack": return t.way === 1 ? BLACKJACK.win : t.way === 2 ? 2.2 : BLACKJACK.natural;
    case "craps": return t.way === 2 ? 4 : CRAPS.factor;
    case "allin": return ALLIN.factor;
    default: return 0;
  }
}
/** The factor somebody gets who stops right now; undefined for games that cannot be left. */
function now(t: TableState): number | undefined {
  const opened = t.opened ?? 0, open = t.open?.length ?? 0;
  switch (t.game) {
    case "boiler": return t.state === "running" ? (t.multiplier ?? 1) : undefined;
    case "crossing": return opened ? laneFactor(t.way ?? 0, opened) : 1;
    case "tower": return open ? towerPays(t.way ?? 0, open) : 1;
    case "mines": return open ? minesFactor(t.mineCount ?? 1, open) : 1;
    case "chests": return opened ? (chestFactor(t.way ?? 0, opened) || 1) : 1;
    default: return undefined;
  }
}
export function screenOf(t: TableState): Screen | null {
  if (t.state === "idle" || !t.bets.length) return null;
  const stake = t.bets.reduce((n, b) => n + b.amount, 0);
  if (t.bets.every((b) => b.paid !== undefined)) { const paid = t.bets.reduce((n, b) => n + b.paid!, 0); return { kind: "done", net: paid - stake, factor: stake ? paid / stake : 0 }; }
  const live = t.bets.filter((b) => b.paid === undefined), f = now(t);
  if (f !== undefined) return { kind: "now", factor: f, win: Math.round(live.reduce((n, b) => n + b.amount * f, 0)) };
  const win = live.reduce((n, b) => n + b.amount * best(t, b), 0);
  return win ? { kind: "upTo", factor: Math.max(...live.map((b) => best(t, b))), win: Math.round(win) } : { kind: "now", factor: 1, win: live.reduce((n, b) => n + b.amount, 0) };
}
