// Plays one game on the real server modules without a room: used for odds and for the balance simulation.
import { CROSSING, minesFactor, type GameId } from "../shared/balance";
import { MODULES } from "../server/games";
import { canDouble, canSplit, handInfo, rankValue } from "../server/games/blackjack";
import { pokerHold } from "../server/games/poker";
import type { GameCtx, Table } from "../server/games/types";
import type { Rng } from "../server/rng";

export interface Wish { pick?: number; nums?: number[]; stop?: number; /** poker: cards to keep */ hold?: number[]; /** blackjack: never draws from this sum on */ calm?: number }
/** A common simple strategy: hard/soft totals, double 10/11, split aces and eights. */
export function blackjackMove(cards: number[], up: number, split: boolean): "hit" | "stand" | "double" | "split" {
  const { sum, soft } = handInfo(cards), d = rankValue(up);
  if (canSplit(cards, split) && (rankValue(cards[0]) === 11 || (rankValue(cards[0]) === 8 && d < 10))) return "split";
  if (canDouble(cards) && ((sum === 11 && d < 11) || (sum === 10 && d < 10) || (sum === 9 && d >= 3 && d <= 6)) && !soft) return "double";
  if (soft) return sum <= 17 || (sum === 18 && d >= 9) ? "hit" : "stand";
  if (sum >= 17) return "stand";
  if (sum <= 11) return "hit";
  return d >= 7 ? "hit" : sum === 12 && d < 4 ? "hit" : "stand";
}
/** Returns [money staked in total, money paid back] for a stake of 1000. */
export function play(game: GameId, rng: Rng, w: Wish = {}): [number, number] { const r = playFull(game, rng, w); return [r.staked, r.paid]; }
export interface Played { staked: number; paid: number; results: { amount: number; factor: number; tags: string[] }[]; /** about how long it takes at the table */ seconds: number }
export function playFull(game: GameId, rng: Rng, w: Wish = {}): Played {
  const t: Table = { s: { id: "x", game, state: "idle", until: 0, startedAt: 0, flooded: false, bets: [], limit: 0, boosts: 0 }, secret: {} };
  const mod = MODULES[game];
  let staked = 1000, paid = 0, moves = 0;
  const results: Played["results"] = [];
  const ctx: GameCtx = {
    now: 0, rng, awake: () => ["a"], name: () => "", note: () => {}, fx: () => {},
    settle: (_t, b, f, tags) => { paid += b.amount * f; b.paid = b.amount * f; results.push({ amount: b.amount, factor: f, tags: tags ?? [] }); }, refund: (_t, b) => { paid += b.amount; }, raise: (_t, _b, n) => { staked += n; return true; },
  };
  const bet = { pid: "a", amount: 1000, pick: w.pick ?? 0, nums: w.nums, auto: w.stop };
  const err = mod.placeBet(t, bet, ctx);
  if (err) throw new Error(`${game}: ${err}`);
  t.s.bets.push(bet);
  if (game === "allin") t.s.pressed = ["a"];
  mod.start(t, ctx);
  for (let i = 0; i < 400 && t.s.state === "running"; i++) {
    const s = t.s, stop = w.stop ?? 1;
    moves++;
    if (game === "blackjack") { const h = s.hands![s.active!]; mod.onAction(t, "a", w.calm && handInfo(h.cards).sum >= w.calm ? "stand" : blackjackMove(h.cards, s.dealer![0], s.hands!.length > 1), ctx); }
    else if (game === "chests") mod.onAction(t, "a", s.opened! >= stop ? "leave" : "open", ctx);
    else if (game === "crossing") mod.onAction(t, "a", s.opened! >= Math.min(stop, CROSSING.lanes) ? "leave" : "step", ctx);
    else if (game === "tower") mod.onAction(t, "a", s.open!.length >= stop ? "leave" : "open", ctx, { n: 1 });
    else if (game === "mines") mod.onAction(t, "a", s.open!.length >= stop || minesFactor(s.mineCount!, s.open!.length) >= 100 ? "leave" : "open", ctx, { n: s.open!.length });
    else if (game === "poker") mod.onAction(t, "a", "draw", ctx, { nums: w.hold ?? pokerHold(s.hand!) });
    else if (game === "craps") { if (!t.secret.rolling) mod.onAction(t, "a", "roll", ctx); else { ctx.now = s.until; mod.update(t, ctx); } }
    else { ctx.now = game === "boiler" ? ctx.now + 0.5 : s.until; mod.update(t, ctx); }
  }
  if (t.s.state !== "show") throw new Error(`${game} did not finish`);
  return { staked, paid, results, seconds: mod.window + (ctx.now || moves * 2.2) + 4 };
}
