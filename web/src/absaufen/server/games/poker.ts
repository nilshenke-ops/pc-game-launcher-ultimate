import { POKERS } from "../../shared/ways";
import { POKER } from "../../shared/balance";
import { newDeck } from "./blackjack";
import { baseReset, run, toShow, type GameModule } from "./types";

/** Index into POKER.pays: 0 nothing, 1 jacks or better, … 9 royal flush. */
export function pokerRank(cards: number[]): number {
  const ranks = cards.map((c) => (c % 13 === 0 ? 14 : (c % 13) + 1)).sort((a, b) => a - b);
  const count = new Map<number, number>();
  for (const r of ranks) count.set(r, (count.get(r) ?? 0) + 1);
  const n = [...count.values()].sort((a, b) => b - a);
  const flush = cards.every((c) => Math.floor(c / 13) === Math.floor(cards[0] / 13));
  const wheel = ranks.join() === "2,3,4,5,14";
  const straight = n[0] === 1 && (ranks[4] - ranks[0] === 4 || wheel);
  if (straight && flush) return ranks[0] === 10 ? 9 : 8;
  if (n[0] === 4) return 7;
  if (n[0] === 3 && n[1] === 2) return 6;
  if (flush) return 5;
  if (straight) return 4;
  if (n[0] === 3) return 3;
  if (n[0] === 2 && n[1] === 2) return 2;
  return n[0] === 2 && [...count].some(([r, k]) => k === 2 && r >= 11) ? 1 : 0;
}
/** A sound simple strategy: used when the time runs out, for the hint in the panel and for the simulation. */
export function pokerHold(cards: number[]): number[] {
  const rank = pokerRank(cards), r = cards.map((c) => (c % 13 === 0 ? 14 : (c % 13) + 1)), s = cards.map((c) => Math.floor(c / 13));
  const all = [0, 1, 2, 3, 4], same = (k: number) => all.filter((i) => r.filter((x) => x === r[i]).length === k);
  const suited = all.map((i) => all.filter((j) => s[j] === s[i])).sort((a, b) => b.length - a.length)[0];
  const royal = suited.filter((i) => r[i] >= 10);
  if (rank >= 7) return rank === 7 ? same(4) : all;
  if (royal.length === 4 && rank < 7) return royal;
  if (rank >= 4) return all;
  if (rank === 3) return same(3);
  if (rank === 2) return same(2);
  if (rank === 1) return same(2);
  if (royal.length === 3) return royal;
  if (suited.length === 4) return suited;
  if (same(2).length === 2) return same(2);
  const sorted = [...all].sort((a, b) => r[a] - r[b]);
  for (const o of [0, 1]) { const q = sorted.slice(o, o + 4); if (r[q[3]] - r[q[0]] === 3 && r[q[3]] < 14 && r[q[0]] > 1 && new Set(q.map((i) => r[i])).size === 4) return q; }
  const high = all.filter((i) => r[i] >= 11), hs = high.filter((i) => high.some((j) => j !== i && s[j] === s[i]));
  if (hs.length === 2) return hs;
  return high.sort((a, b) => r[a] - r[b]).slice(0, 2);
}

export const poker: GameModule = {
  id: "poker", window: 0,
  placeBet: () => null,
  start(t, ctx) {
    run(t, ctx, POKER.turnSeconds);
    const deck = newDeck(ctx.rng);
    t.s.turn = t.s.bets[0].pid; t.s.hand = deck.splice(0, 5); t.secret.deck = deck;
    ctx.fx("splash_card");
  },
  onAction(t, pid, action, ctx, data) {
    if (t.s.state !== "running" || t.s.turn !== pid) return;
    if (action === "hold") { const i = Math.floor(data?.n ?? -1), h = t.s.held ?? []; if (i >= 0 && i < 5) t.s.held = h.includes(i) ? h.filter((x) => x !== i) : [...h, i]; return; }
    if (action !== "draw") return;
    const hold = new Set(data?.nums ?? t.s.held ?? []), deck = t.secret.deck as number[];
    t.s.held = [...hold];
    t.s.hand = t.s.hand!.map((c, i) => (hold.has(i) ? c : deck.pop()!));
    ctx.fx("splash_card");
    this.resolve(t, ctx);
  },
  update(t, ctx) { if (ctx.now >= t.s.until || !ctx.awake().includes(t.s.turn!)) this.onAction(t, t.s.turn!, "draw", ctx, { nums: t.s.held?.length ? t.s.held : pokerHold(t.s.hand!) }); },
  resolve(t, ctx) {
    const rank = pokerRank(t.s.hand!), f = POKERS[t.s.way ?? 0][rank];
    t.s.result = rank;
    ctx.settle(t.s, t.s.bets[0], f, [...(t.s.held!.length ? [] : ["nohold"]), ...(rank === 9 ? ["royal"] : [])]);
    ctx.fx(f >= 25 ? "jackpot" : f > 1 ? "octopus_grumble" : "octopus_laugh"); toShow(t, ctx, 3.5);
  },
  reset: baseReset,
};
