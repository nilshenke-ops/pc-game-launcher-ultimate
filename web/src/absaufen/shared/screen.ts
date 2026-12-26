// What the big screen over a running table shows. Only what is already public: the stakes, the factors printed on the
// table, and what the server has booked. Nothing about a result that has not been drawn.
import {
  ALLIN, BACCARAT, BLACKJACK, CANNON, CHESTS, CRABS, CRAPS, crossingFactor, DICE, depthFactor, HELM, KENO, minesFactor, PLINKO, POKER, SLOTS, towerFactor,
} from "./balance";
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
    case "crabs": return CRABS.factors[b.pick] ?? 0;
    case "cannon": return b.pick === 2 ? CANNON.pearlFactor : b.pick === 0 ? CANNON.coralFactor : CANNON.petrolFactor;
    case "dice": return b.pick === 2 ? DICE.exactFactor : DICE.sideFactor;
    case "roulette": return b.pick <= 36 ? 36 : b.pick <= 42 ? 2 : 3;
    case "baccarat": return b.pick === 2 ? BACCARAT.tie : b.pick === 0 ? BACCARAT.crew : BACCARAT.kraken;
    case "depth": return depthFactor(b.pick);
    case "slots": return most(SLOTS.table.map((x) => x[1]));
    case "plinko": return most(PLINKO.pays);
    case "keno": return most(KENO.pays);
    case "poker": return most(POKER.pays);
    case "helm": return most(HELM.fields);
    case "blackjack": return BLACKJACK.natural;
    case "craps": return CRAPS.factor;
    case "allin": return ALLIN.factor;
    default: return 0;
  }
}
/** The factor somebody gets who stops right now; undefined for games that cannot be left. */
function now(t: TableState): number | undefined {
  const opened = t.opened ?? 0, open = t.open?.length ?? 0;
  switch (t.game) {
    case "boiler": return t.state === "running" ? (t.multiplier ?? 1) : undefined;
    case "crossing": return opened ? crossingFactor(opened) : 1;
    case "tower": return open ? towerFactor(open) : 1;
    case "mines": return open ? minesFactor(t.mineCount ?? 1, open) : 1;
    case "chests": return opened ? (CHESTS.factors[opened - 1] ?? 1) : 1;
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
