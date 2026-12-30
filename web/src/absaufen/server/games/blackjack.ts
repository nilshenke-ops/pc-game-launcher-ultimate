import { BLACKJACK, TIMING } from "../../shared/balance";
import { baseReset, once, toShow, type GameModule, type Table, type GameCtx } from "./types";
import type { Rng } from "../rng";

/** Cards are 0..51; rank = card % 13 with 0 = ace, 9..12 count ten. */
export function handInfo(cards: number[]): { sum: number; soft: boolean } {
  let sum = 0, aces = 0;
  for (const c of cards) { const r = c % 13; sum += r === 0 ? 11 : Math.min(10, r + 1); if (r === 0) aces++; }
  while (sum > 21 && aces > 0) { sum -= 10; aces--; }
  return { sum, soft: aces > 0 };
}
export const handValue = (cards: number[]) => handInfo(cards).sum;
export const rankValue = (c: number) => (c % 13 === 0 ? 11 : Math.min(10, (c % 13) + 1));
export function newDeck(rng: Rng, decks = 1): number[] {
  const d = Array.from({ length: 52 * decks }, (_, i) => i % 52);
  for (let i = d.length - 1; i > 0; i--) { const j = rng.int(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const natural = (h: number[]) => h.length === 2 && handValue(h) === 21;
/** way 1: both cards of the kraken lie open, but it wins every tie. way 2: five cards without going over win at once. */
export function blackjackFactor(hand: number[], dealer: number[], split = false, way = 0): number {
  const p = handValue(hand), d = handValue(dealer);
  if (p > 21) return 0;
  if (way === 1) return natural(hand) && !split ? BLACKJACK.win : d > 21 || p > d ? BLACKJACK.win : 0;
  if (way === 2) { if (natural(hand) && !split) return natural(dealer) ? BLACKJACK.push : 2.2; if (hand.length >= 5) return BLACKJACK.win; }
  if (natural(hand) && !split) return natural(dealer) ? BLACKJACK.push : BLACKJACK.natural;
  if (natural(dealer)) return 0;
  if (d > 21 || p > d) return BLACKJACK.win;
  return p === d ? BLACKJACK.push : 0;
}
export const canDouble = (cards: number[]) => cards.length === 2 && handValue(cards) >= BLACKJACK.doubleFrom && handValue(cards) <= BLACKJACK.doubleTo;
export const canSplit = (cards: number[], split: boolean) => !split && cards.length === 2 && rankValue(cards[0]) === rankValue(cards[1]);

/** What the big third button offers. */
function may(t: Table) { const h = t.s.hands?.[t.s.active ?? 0]; delete t.s.may; if (t.s.turn && h) { if (canSplit(h.cards, isSplit(t, h.bet))) t.s.may = "split"; else if (canDouble(h.cards)) t.s.may = "double"; } }
const draw = (t: Table) => (t.secret.deck as number[]).pop()!;
const isSplit = (t: Table, bet: number) => t.s.hands!.filter((h) => t.s.bets[h.bet].pid === t.s.bets[bet].pid).length > 1;
function next(t: Table, ctx: GameCtx) {
  const s = t.s;
  while (s.active! < s.hands!.length && s.hands![s.active!].done) s.active!++;
  if (s.active! >= s.hands!.length) return finish(t, ctx);
  const h = s.hands![s.active!];
  s.turn = s.bets[h.bet].pid;
  s.until = ctx.now + BLACKJACK.turnSeconds; may(t);
}
function finish(t: Table, ctx: GameCtx) {
  const dealer = t.secret.dealer as number[];
  if (t.s.hands!.some((h) => handValue(h.cards) <= 21 && !natural(h.cards) && !(t.s.way === 2 && h.cards.length >= 5)))
    for (let i = handInfo(dealer); i.sum < BLACKJACK.dealerStands || (i.sum === 17 && i.soft); i = handInfo(dealer)) dealer.push(draw(t));
  t.s.dealer = dealer.slice();
  blackjack.resolve(t, ctx);
}

export const blackjack: GameModule = {
  id: "blackjack", window: TIMING.betWindow,
  placeBet: (t, bet) => once(t, bet.pid) ?? (t.s.bets.length >= BLACKJACK.seats ? "err.seats" : null),
  start(t, ctx) {
    t.secret.deck = newDeck(ctx.rng, BLACKJACK.decks);
    const dealer = [draw(t), draw(t)];
    t.secret.dealer = dealer;
    t.s.state = "running"; t.s.startedAt = ctx.now;
    t.s.hands = t.s.bets.map((_, bet) => ({ bet, cards: [draw(t), draw(t)] }));
    for (const h of t.s.hands) if (natural(h.cards)) h.done = true;
    t.s.dealer = t.s.way === 1 ? dealer.slice() : [dealer[0]]; // otherwise the second card stays secret
    t.s.active = 0;
    ctx.fx("splash_card");
    if (natural(dealer)) finish(t, ctx); else next(t, ctx);
  },
  onAction(t, pid, action, ctx) {
    const s = t.s;
    if (s.state !== "running" || s.turn !== pid) return;
    const h = s.hands![s.active!], bet = s.bets[h.bet];
    if (action === "hit") {
      h.cards.push(draw(t)); s.until = ctx.now + BLACKJACK.turnSeconds; ctx.fx("splash_card");
      if (handValue(h.cards) >= 21 || (s.way === 2 && h.cards.length >= 5)) { h.done = true; next(t, ctx); } else may(t);
    } else if (action === "stand") { h.done = true; next(t, ctx); }
    else if (action === "double" && canDouble(h.cards)) {
      if (!ctx.raise(s, bet, bet.amount)) return;
      bet.amount *= 2; h.doubled = true; h.done = true; h.cards.push(draw(t)); ctx.fx("splash_card"); next(t, ctx);
    } else if (action === "split" && canSplit(h.cards, isSplit(t, h.bet))) {
      const extra = { pid, amount: bet.amount, pick: bet.pick + 1 };
      if (!ctx.raise(s, extra, extra.amount)) return;
      s.bets.push(extra);
      const moved = h.cards.pop()!;
      h.cards.push(draw(t));
      s.hands!.splice(s.active! + 1, 0, { bet: s.bets.length - 1, cards: [moved, draw(t)] });
      if (moved % 13 === 0) { h.done = true; s.hands![s.active! + 1].done = true; } // split aces get one card each
      else for (const x of [h, s.hands![s.active! + 1]]) if (handValue(x.cards) === 21) x.done = true;
      ctx.fx("splash_card"); next(t, ctx);
    }
  },
  update(t, ctx) { if (ctx.now >= t.s.until || !ctx.awake().includes(t.s.turn!)) { t.s.hands![t.s.active!].done = true; next(t, ctx); } },
  resolve(t, ctx) {
    let best = 0;
    for (const h of t.s.hands!) {
      h.factor = blackjackFactor(h.cards, t.s.dealer!, isSplit(t, h.bet), t.s.way); best = Math.max(best, h.factor);
      const tags = [...(h.doubled ? ["double"] : []), ...(handValue(h.cards) < 15 ? ["low"] : [])];
      ctx.settle(t.s, t.s.bets[h.bet], h.factor, tags);
    }
    t.s.result = best; delete t.s.turn; delete t.s.may;
    ctx.fx(best > 1 ? "octopus_grumble" : "octopus_laugh");
    toShow(t, ctx, 4);
  },
  reset: baseReset,
};
