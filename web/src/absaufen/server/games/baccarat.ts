import { BACCARAT, TIMING } from "../../shared/balance";
import { newDeck } from "./blackjack";
import { baseReset, once, run, toShow, type GameModule } from "./types";

const val = (c: number) => { const r = (c % 13) + 1; return r > 9 ? 0 : r; };
export const points = (h: number[]) => h.reduce((a, c) => a + val(c), 0) % 10;
/** The usual third card rules. Returns both hands from the top of `deck`. */
export function dealBaccarat(deck: number[]): { crew: number[]; kraken: number[] } {
  const take = () => deck.pop()!;
  const crew = [take()], kraken = [take()]; crew.push(take()); kraken.push(take());
  if (points(crew) >= 8 || points(kraken) >= 8) return { crew, kraken };
  let third = -1;
  if (points(crew) <= 5) { crew.push(take()); third = val(crew[2]); }
  const b = points(kraken);
  const draws = third < 0 ? b <= 5 : b <= 2 || (b === 3 && third !== 8) || (b === 4 && third >= 2 && third <= 7) || (b === 5 && third >= 4 && third <= 7) || (b === 6 && (third === 6 || third === 7));
  if (draws) kraken.push(take());
  return { crew, kraken };
}
/** 0 = crew, 1 = kraken, 2 = tie */
export const baccaratResult = (crew: number[], kraken: number[]) => (points(crew) === points(kraken) ? 2 : points(crew) > points(kraken) ? 0 : 1);
export const baccaratFactor = (pick: number, result: number) =>
  result === 2 ? (pick === 2 ? BACCARAT.tie : 1) : pick !== result ? 0 : pick === 0 ? BACCARAT.crew : BACCARAT.kraken;

export const baccarat: GameModule = {
  id: "baccarat", window: TIMING.betWindow,
  placeBet: (t, bet) => (bet.pick > 2 ? "err.pick" : once(t, bet.pid)),
  start(t, ctx) {
    run(t, ctx, BACCARAT.dealSeconds);
    const { crew, kraken } = dealBaccarat(newDeck(ctx.rng, BACCARAT.decks));
    t.s.hand = crew; t.s.dealer = kraken; t.s.result = baccaratResult(crew, kraken);
    ctx.fx("splash_card");
  },
  onAction() {},
  update(t, ctx) { if (ctx.now >= t.s.until) this.resolve(t, ctx); },
  resolve(t, ctx) {
    for (const b of t.s.bets) ctx.settle(t.s, b, baccaratFactor(b.pick, t.s.result!));
    ctx.fx(t.s.result === 1 ? "octopus_laugh" : "octopus_grumble"); toShow(t, ctx, 3.5);
  },
  reset: baseReset,
};
