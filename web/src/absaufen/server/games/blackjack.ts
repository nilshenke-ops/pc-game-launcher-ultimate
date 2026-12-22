import { BLACKJACK } from "../../shared/balance";
import { baseReset, toShow, type GameModule, type Table, type GameCtx } from "./types";
import type { Rng } from "../rng";

/** Cards are 0..51; rank = card % 13 with 0 = ace, 9..12 count ten. */
export function handValue(cards: number[]): number {
  let sum = 0, aces = 0;
  for (const c of cards) { const r = c % 13; sum += r === 0 ? 11 : Math.min(10, r + 1); if (r === 0) aces++; }
  while (sum > 21 && aces > 0) { sum -= 10; aces--; }
  return sum;
}
export function newDeck(rng: Rng): number[] {
  const d = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 51; i > 0; i--) { const j = rng.int(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const natural = (h: number[]) => h.length === 2 && handValue(h) === 21;
export function blackjackFactor(hand: number[], dealer: number[]): number {
  const p = handValue(hand), d = handValue(dealer);
  if (p > 21) return 0;
  if (natural(hand)) return natural(dealer) ? BLACKJACK.push : BLACKJACK.natural;
  if (natural(dealer)) return 0;
  if (d > 21 || p > d) return BLACKJACK.win;
  return p === d ? BLACKJACK.push : 0;
}

function finish(t: Table, ctx: GameCtx) {
  const deck = t.secret.deck as number[], dealer = t.secret.dealer as number[];
  if (handValue(t.s.hand!) <= 21 && !natural(t.s.hand!)) while (handValue(dealer) < BLACKJACK.dealerStands) dealer.push(deck.pop()!);
  t.s.dealer = dealer.slice();
  blackjack.resolve(t, ctx);
}

export const blackjack: GameModule = {
  id: "blackjack", window: 0,
  placeBet: () => null,
  start(t, ctx) {
    const deck = newDeck(ctx.rng);
    const dealer = [deck.pop()!, deck.pop()!];
    t.secret.deck = deck; t.secret.dealer = dealer;
    t.s.state = "running"; t.s.startedAt = ctx.now; t.s.turn = t.s.bets[0].pid;
    t.s.hand = [deck.pop()!, deck.pop()!];
    t.s.dealer = [dealer[0]]; // the second card stays secret
    t.s.until = ctx.now + BLACKJACK.turnSeconds;
    ctx.fx("splash_card");
    if (natural(t.s.hand) || natural(dealer)) finish(t, ctx);
  },
  onAction(t, pid, action, ctx) {
    if (t.s.state !== "running" || t.s.turn !== pid) return;
    if (action === "hit") {
      t.s.hand!.push((t.secret.deck as number[]).pop()!);
      t.s.until = ctx.now + BLACKJACK.turnSeconds;
      ctx.fx("splash_card");
      if (handValue(t.s.hand!) >= 21) finish(t, ctx);
    } else if (action === "stand") finish(t, ctx);
  },
  update(t, ctx) { if (ctx.now >= t.s.until || !ctx.awake().includes(t.s.turn!)) finish(t, ctx); },
  resolve(t, ctx) {
    const f = blackjackFactor(t.s.hand!, t.s.dealer!);
    t.s.result = f;
    for (const b of t.s.bets) ctx.settle(t.s, b, f);
    ctx.fx(f > 1 ? "octopus_grumble" : "octopus_laugh");
    toShow(t, ctx, 3.5);
  },
  reset: baseReset,
};
