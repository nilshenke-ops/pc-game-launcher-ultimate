// Game logic for the card games of 3.85: Poker (Texas Hold'em, play money) and Blackjack (play money).
// Pure functions without UI, so they can be tested.
import type { Lvl } from "./minigames2";

type Rng = () => number;
const shuffle = <T,>(a: T[], rng: Rng) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ================================================================== Poker (Texas Hold'em)
/** r: 2..14 (14 = ass), s: 0..3 (♠ ♥ ♦ ♣) */
export interface PCard { r: number; s: number }
export const pkDeck = (rng: Rng = Math.random): PCard[] => shuffle(Array.from({ length: 52 }, (_, i) => ({ r: 2 + (i % 13), s: Math.floor(i / 13) })), rng);

export const PK_HANDS = ["Höchste Karte", "Ein Paar", "Zwei Paare", "Drilling", "Straße", "Flush", "Full House", "Vierling", "Straight Flush"];
const B = 15;
/** Value of exactly five cards – higher is better. */
function eval5(c: PCard[]): number {
  const rs = c.map((x) => x.r).sort((a, b) => b - a);
  const flush = c.every((x) => x.s === c[0].s);
  const uniq = [...new Set(rs)];
  let straight = 0;
  if (uniq.length === 5) {
    if (rs[0] - rs[4] === 4) straight = rs[0];
    else if (rs[0] === 14 && rs[1] === 5) straight = 5; // A-2-3-4-5
  }
  const val = (cat: number, ks: number[]) => ks.reduce((v, k) => v * B + k, cat) * Math.pow(B, 5 - ks.length);
  if (straight && flush) return val(8, [straight]);
  const cnt = new Map<number, number>(); for (const r of rs) cnt.set(r, (cnt.get(r) ?? 0) + 1);
  const groups = [...cnt.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const ks = groups.map((g) => g[0]);
  if (groups[0][1] === 4) return val(7, ks);
  if (groups[0][1] === 3 && groups[1][1] === 2) return val(6, ks);
  if (flush) return val(5, rs);
  if (straight) return val(4, [straight]);
  if (groups[0][1] === 3) return val(3, ks);
  if (groups[0][1] === 2 && groups[1][1] === 2) return val(2, ks);
  if (groups[0][1] === 2) return val(1, ks);
  return val(0, rs);
}
/** Best five out of five to seven cards. */
export function pkEval(cards: PCard[]): number {
  if (cards.length <= 5) return eval5(cards);
  let best = 0; const n = cards.length, chosen: PCard[] = [];
  const pick = (start: number) => {
    if (chosen.length === 5) { const v = eval5(chosen); if (v > best) best = v; return; }
    for (let k = start; k <= n - (5 - chosen.length); k++) { chosen.push(cards[k]); pick(k + 1); chosen.pop(); }
  };
  pick(0);
  return best;
}
export const pkCategory = (v: number) => Math.floor(v / Math.pow(B, 5));
export const pkHandName = (v: number) => PK_HANDS[pkCategory(v)];

export interface PkPlayer { name: string; chips: number; cards: PCard[]; bet: number; total: number; folded: boolean; allIn: boolean; acted: boolean; cpu: Lvl | null; out: boolean }
export interface PkWin { i: number; amount: number; hand: string }
export interface Pk {
  players: PkPlayer[]; deck: PCard[]; board: PCard[]; dealer: number; turn: number;
  street: number; // 0 preflop, 1 flop, 2 turn, 3 river, 4 hand over
  sb: number; bb: number; curBet: number; minRaise: number; hand: number;
  result: null | { wins: PkWin[]; showdown: boolean };
  last: { i: number; what: string } | null;
}
export type PkAction = { t: "fold" } | { t: "check" } | { t: "call" } | { t: "raise"; to: number };

export function pkNew(players: { name: string; cpu: Lvl | null }[], chips = 1000): Pk {
  return {
    players: players.map((p) => ({ ...p, chips, cards: [], bet: 0, total: 0, folded: false, allIn: false, acted: false, out: false })),
    deck: [], board: [], dealer: -1, turn: -1, street: 4, sb: 10, bb: 20, curBet: 0, minRaise: 20, hand: 0, result: null, last: null,
  };
}
const nextSeat = (s: Pk, from: number, ok: (p: PkPlayer) => boolean) => {
  const n = s.players.length;
  for (let k = 1; k <= n; k++) { const i = (from + k) % n; if (ok(s.players[i])) return i; }
  return -1;
};
const canAct = (p: PkPlayer) => !p.out && !p.folded && !p.allIn;
export const pkPot = (s: Pk) => s.players.reduce((a, p) => a + p.total, 0);
export const pkAlive = (s: Pk) => s.players.filter((p) => !p.out).length;
/** The game is over when only one player has chips left. */
export const pkGameOver = (s: Pk) => s.street === 4 && s.players.filter((p) => p.chips > 0).length <= 1;

function put(p: PkPlayer, amount: number) {
  const a = Math.min(amount, p.chips);
  p.chips -= a; p.bet += a; p.total += a;
  if (p.chips === 0) p.allIn = true;
  return a;
}

/** Starts the next hand: moves the dealer button, posts the blinds (they double every 10 hands) and deals. */
export function pkDeal(prev: Pk, rng: Rng = Math.random): Pk {
  const s: Pk = structuredClone(prev);
  for (const p of s.players) { if (p.chips <= 0) p.out = true; Object.assign(p, { cards: [], bet: 0, total: 0, folded: p.out, allIn: false, acted: false }); }
  s.hand++; s.board = []; s.result = null; s.last = null; s.street = 0;
  const level = Math.floor((s.hand - 1) / 10); s.sb = 10 * 2 ** level; s.bb = 20 * 2 ** level;
  s.deck = pkDeck(rng);
  s.dealer = nextSeat(s, s.dealer < 0 ? s.players.length - 1 : s.dealer, (p) => !p.out);
  const heads = pkAlive(s) === 2;
  const sbAt = heads ? s.dealer : nextSeat(s, s.dealer, (p) => !p.out);
  const bbAt = nextSeat(s, sbAt, (p) => !p.out);
  put(s.players[sbAt], s.sb); put(s.players[bbAt], s.bb);
  for (let k = 0; k < 2; k++) for (const p of s.players) if (!p.out) p.cards.push(s.deck.pop()!);
  s.curBet = s.bb; s.minRaise = s.bb;
  s.turn = bbAt; // the first to act is the player after the big blind
  return settleIfDone(s, rng);
}

export interface PkOptions { toCall: number; canCheck: boolean; minTo: number; maxTo: number; canRaise: boolean }
export function pkOptions(s: Pk): PkOptions {
  const p = s.players[s.turn];
  const toCall = Math.min(p.chips, s.curBet - p.bet), maxTo = p.bet + p.chips;
  const minTo = Math.min(maxTo, s.curBet + s.minRaise);
  // a raise must be possible and someone else must still be able to answer it
  const others = s.players.some((q, i) => i !== s.turn && canAct(q));
  return { toCall, canCheck: toCall === 0, minTo, maxTo, canRaise: maxTo > s.curBet && others };
}

export function pkAct(prev: Pk, a: PkAction, rng: Rng = Math.random): Pk {
  if (prev.street > 3 || prev.turn < 0) return prev;
  const s: Pk = structuredClone(prev), i = s.turn, p = s.players[i], o = pkOptions(prev);
  let what = "";
  if (a.t === "fold") { p.folded = true; what = "Passt"; }
  else if (a.t === "check" && o.canCheck) what = "Schiebt";
  else if (a.t === "call" || (a.t === "check" && !o.canCheck) || (a.t === "raise" && !o.canRaise)) {
    if (o.toCall === 0) what = "Schiebt"; else { put(p, o.toCall); what = p.allIn ? "All-in" : "Geht mit"; }
  } else if (a.t === "raise") {
    const to = Math.max(o.minTo, Math.min(o.maxTo, Math.round(a.to)));
    const raiseBy = to - s.curBet;
    put(p, to - p.bet);
    if (raiseBy >= s.minRaise) { s.minRaise = raiseBy; for (const q of s.players) q.acted = false; } // a full raise reopens the betting
    s.curBet = Math.max(s.curBet, p.bet);
    what = p.allIn ? "All-in" : prev.curBet === 0 ? "Setzt" : "Erhöht";
  }
  p.acted = true; s.last = { i, what };
  return settleIfDone(s, rng);
}

function settleIfDone(s: Pk, rng: Rng = Math.random): Pk {
  const live = s.players.filter((p) => !p.out && !p.folded);
  if (live.length === 1) return award(s, false);
  const open = s.players.filter(canAct);
  const roundDone = open.every((p) => p.acted && p.bet === s.curBet) && s.players.every((p) => p.out || p.folded || p.allIn || p.bet === s.curBet);
  if (!roundDone) {
    s.turn = nextSeat(s, s.turn < 0 ? s.dealer : s.turn, (p) => canAct(p) && (!p.acted || p.bet < s.curBet));
    return s;
  }
  // next street
  for (const p of s.players) { p.bet = 0; p.acted = false; }
  s.curBet = 0; s.minRaise = s.bb;
  if (s.street === 3) return award(s, true);
  s.street++;
  s.deck.pop(); // burn card
  const n = s.street === 1 ? 3 : 1;
  for (let k = 0; k < n; k++) s.board.push(s.deck.pop()!);
  // nobody (or only one player) can still bet: deal the rest without asking
  if (s.players.filter(canAct).length <= 1) return settleIfDone({ ...s, turn: -1 }, rng);
  s.turn = nextSeat(s, s.dealer, canAct);
  return s;
}

function award(s: Pk, showdown: boolean): Pk {
  const live = s.players.map((p, i) => ({ p, i })).filter((x) => !x.p.out && !x.p.folded);
  const val = new Map<number, number>();
  if (showdown) for (const x of live) val.set(x.i, pkEval([...x.p.cards, ...s.board]));
  const wins = new Map<number, number>();
  // side pots: every level of contribution is its own pot, open only to players who paid that much
  const levels = [...new Set(s.players.map((p) => p.total).filter((v) => v > 0))].sort((a, b) => a - b);
  let below = 0;
  for (const lv of levels) {
    const pot = s.players.reduce((a, p) => a + Math.max(0, Math.min(p.total, lv) - below), 0);
    const elig = live.filter((x) => x.p.total >= lv);
    if (pot > 0 && elig.length) {
      const best = showdown ? Math.max(...elig.map((x) => val.get(x.i)!)) : 0;
      const winners = showdown ? elig.filter((x) => val.get(x.i) === best) : elig;
      const share = Math.floor(pot / winners.length); let rest = pot - share * winners.length;
      // odd chips go to the first winner left of the dealer
      const order = [...winners].sort((a, b) => ((a.i - s.dealer + s.players.length) % s.players.length) - ((b.i - s.dealer + s.players.length) % s.players.length));
      for (const w of order) { wins.set(w.i, (wins.get(w.i) ?? 0) + share + (rest > 0 ? 1 : 0)); if (rest > 0) rest--; }
    } else if (pot > 0) {
      // nobody left who paid this much (only folded players did): give it back to the biggest live contributor
      const back = live.sort((a, b) => b.p.total - a.p.total)[0]; wins.set(back.i, (wins.get(back.i) ?? 0) + pot);
    }
    below = lv;
  }
  for (const [i, amt] of wins) s.players[i].chips += amt;
  s.result = { wins: [...wins.entries()].map(([i, amount]) => ({ i, amount, hand: showdown ? pkHandName(val.get(i)!) : "" })), showdown };
  s.street = 4; s.turn = -1;
  return s;
}

/** Chance (0..1) to win against `opp` random hands, estimated by playing the rest of the board many times. */
export function pkEquity(hole: PCard[], board: PCard[], opp: number, iters: number, rng: Rng = Math.random): number {
  const known = new Set([...hole, ...board].map((c) => c.r * 4 + c.s));
  const rest = Array.from({ length: 52 }, (_, i) => ({ r: 2 + (i % 13), s: Math.floor(i / 13) })).filter((c) => !known.has(c.r * 4 + c.s));
  let score = 0;
  for (let it = 0; it < iters; it++) {
    const d = rest.slice();
    for (let k = 0; k < 2 * opp + 5 - board.length; k++) { const j = k + Math.floor(rng() * (d.length - k)); [d[k], d[j]] = [d[j], d[k]]; }
    let at = 0; const full = [...board]; for (; full.length < 5;) full.push(d[at++]);
    const mine = pkEval([...hole, ...full]);
    let best = 0, ties = 0;
    for (let o = 0; o < opp; o++) { const v = pkEval([d[at++], d[at++], ...full]); if (v > best) { best = v; ties = 0; } else if (v === best) ties++; }
    if (mine > best) score += 1; else if (mine === best) score += 1 / (ties + 2);
  }
  return score / iters;
}

/** What a computer player does. Easy plays loose and passive with sloppy judgement, normal plays by its winning
 * chance against the pot odds, hard also bets for value, bluffs now and then and sizes its bets. */
export function pkAi(s: Pk, rng: Rng = Math.random): PkAction {
  const me = s.players[s.turn], lvl = me.cpu ?? "normal", o = pkOptions(s);
  const opp = s.players.filter((p, i) => i !== s.turn && !p.out && !p.folded).length;
  const iters = lvl === "easy" ? 80 : lvl === "normal" ? 300 : 700;
  let eq = pkEquity(me.cards, s.board, Math.max(1, opp), iters, rng);
  if (lvl === "easy") eq = Math.min(1, Math.max(0, eq + (rng() - 0.5) * 0.3));
  const pot = pkPot(s), odds = o.toCall / Math.max(1, pot + o.toCall);
  const fair = 1 / (opp + 1); // the winning chance of an average hand
  const raiseTo = (frac: number) => ({ t: "raise", to: Math.max(o.minTo, Math.min(o.maxTo, s.curBet + Math.round((pot * frac) / s.bb) * s.bb)) }) as PkAction;
  if (lvl === "easy") {
    if (o.canRaise && eq > fair * 2 && rng() < 0.3) return raiseTo(0.5);
    if (o.canCheck) return { t: "check" };
    return eq > odds * 0.7 || rng() < 0.25 ? { t: "call" } : { t: "fold" };
  }
  const strong = eq > Math.min(0.85, fair * (lvl === "hard" ? 1.7 : 1.9));
  const good = eq > fair * 1.2;
  if (o.canRaise && strong) return raiseTo(lvl === "hard" ? 0.5 + rng() * 0.5 : 0.6);
  if (o.canRaise && lvl === "hard" && o.canCheck && rng() < 0.12) return raiseTo(0.5); // a bluff
  if (o.canRaise && good && o.canCheck && rng() < (lvl === "hard" ? 0.55 : 0.35)) return raiseTo(0.4);
  if (o.canCheck) return { t: "check" };
  const margin = lvl === "hard" ? 0.02 : 0.06;
  return eq > odds + margin ? { t: "call" } : { t: "fold" };
}

// ================================================================== Blackjack
/** r: 1..13 (1 = ass, 11–13 = Bube, Dame, König), s: 0..3 */
export interface BCard { r: number; s: number }
export interface BjHand { cards: BCard[]; bet: number; done: boolean; doubled: boolean; fromSplit: boolean; result?: "bj" | "win" | "push" | "lose"; payout?: number }
export interface Bj { shoe: BCard[]; dealer: BCard[]; hands: BjHand[]; active: number; phase: "bet" | "insurance" | "play" | "done"; chips: number; insurance: number; decks: number }
export const BJ_DECKS = 6;
export const bjShoe = (decks = BJ_DECKS, rng: Rng = Math.random): BCard[] => shuffle(Array.from({ length: 52 * decks }, (_, i) => ({ r: 1 + (i % 13), s: Math.floor(i / 13) % 4 })), rng);
export const bjCardValue = (c: BCard) => (c.r === 1 ? 11 : Math.min(10, c.r));
export function bjValue(cards: BCard[]): { total: number; soft: boolean } {
  let total = 0, aces = 0;
  for (const c of cards) { total += bjCardValue(c); if (c.r === 1) aces++; }
  while (total > 21 && aces) { total -= 10; aces--; }
  return { total, soft: aces > 0 };
}
export const bjIsBlackjack = (h: BjHand | BCard[]) => { const c = Array.isArray(h) ? h : h.cards; return c.length === 2 && bjValue(c).total === 21 && (Array.isArray(h) || !h.fromSplit); };
export const bjNew = (chips = 1000, rng: Rng = Math.random): Bj => ({ shoe: bjShoe(BJ_DECKS, rng), dealer: [], hands: [], active: 0, phase: "bet", chips, insurance: 0, decks: BJ_DECKS });

const draw = (s: Bj, rng: Rng) => { if (s.shoe.length < 15) s.shoe = bjShoe(s.decks, rng); return s.shoe.pop()!; };

/** Places the bet and deals. A new shoe is used once three quarters are played. */
export function bjDeal(prev: Bj, bet: number, rng: Rng = Math.random): Bj {
  if (prev.phase !== "bet" && prev.phase !== "done") return prev;
  bet = Math.floor(bet);
  if (bet <= 0 || bet > prev.chips) return prev;
  const s: Bj = structuredClone(prev);
  if (s.shoe.length < 52 * s.decks * 0.25) s.shoe = bjShoe(s.decks, rng);
  s.chips -= bet; s.insurance = 0;
  const h: BjHand = { cards: [draw(s, rng)], bet, done: false, doubled: false, fromSplit: false };
  s.dealer = [draw(s, rng)]; h.cards.push(draw(s, rng)); s.dealer.push(draw(s, rng));
  s.hands = [h]; s.active = 0;
  if (s.dealer[0].r === 1 && s.chips >= Math.ceil(bet / 2)) { s.phase = "insurance"; return s; }
  return afterStart(s, rng);
}
function afterStart(s: Bj, rng: Rng): Bj {
  // a dealer blackjack ends the hand at once (peek), a player blackjack too
  if (bjIsBlackjack(s.dealer) || bjIsBlackjack(s.hands[0])) { s.hands[0].done = true; return finish(s, rng); }
  s.phase = "play"; return s;
}
/** Insurance: half the bet against a dealer blackjack, pays 2:1. */
export function bjInsure(prev: Bj, take: boolean, rng: Rng = Math.random): Bj {
  if (prev.phase !== "insurance") return prev;
  const s: Bj = structuredClone(prev);
  if (take) { s.insurance = Math.ceil(s.hands[0].bet / 2); s.chips -= s.insurance; }
  return afterStart(s, rng);
}

export interface BjOptions { hit: boolean; stand: boolean; double: boolean; split: boolean }
export function bjOptions(s: Bj): BjOptions {
  const h = s.hands[s.active];
  if (s.phase !== "play" || !h || h.done) return { hit: false, stand: false, double: false, split: false };
  const two = h.cards.length === 2;
  const splitAces = h.fromSplit && h.cards[0].r === 1;
  return {
    hit: !splitAces, stand: true,
    double: two && !splitAces && s.chips >= h.bet,
    split: two && Math.min(10, h.cards[0].r) === Math.min(10, h.cards[1].r) && s.hands.length < 4 && s.chips >= h.bet,
  };
}
function next(s: Bj, rng: Rng): Bj {
  const h = s.hands[s.active];
  if (h && !h.done && bjValue(h.cards).total >= 21) h.done = true;
  while (s.active < s.hands.length && s.hands[s.active].done) s.active++;
  if (s.active >= s.hands.length) return finish(s, rng);
  const a = s.hands[s.active];
  if (a.cards.length === 1) { a.cards.push(draw(s, rng)); if (a.fromSplit && a.cards[0].r === 1) a.done = true; return next(s, rng); }
  return s;
}
export function bjHit(prev: Bj, rng: Rng = Math.random): Bj {
  if (!bjOptions(prev).hit) return prev;
  const s: Bj = structuredClone(prev); s.hands[s.active].cards.push(draw(s, rng)); return next(s, rng);
}
export function bjStand(prev: Bj, rng: Rng = Math.random): Bj {
  if (!bjOptions(prev).stand) return prev;
  const s: Bj = structuredClone(prev); s.hands[s.active].done = true; return next(s, rng);
}
export function bjDouble(prev: Bj, rng: Rng = Math.random): Bj {
  if (!bjOptions(prev).double) return prev;
  const s: Bj = structuredClone(prev), h = s.hands[s.active];
  s.chips -= h.bet; h.bet *= 2; h.doubled = true; h.cards.push(draw(s, rng)); h.done = true; return next(s, rng);
}
export function bjSplit(prev: Bj, rng: Rng = Math.random): Bj {
  if (!bjOptions(prev).split) return prev;
  const s: Bj = structuredClone(prev), h = s.hands[s.active];
  s.chips -= h.bet;
  const second: BjHand = { cards: [h.cards[1]], bet: h.bet, done: false, doubled: false, fromSplit: true };
  h.cards = [h.cards[0]]; h.fromSplit = true;
  s.hands.splice(s.active + 1, 0, second);
  return next(s, rng);
}
/** The dealer draws to 17 and stands on soft 17; then every hand is paid. Blackjack pays 3:2. */
function finish(s: Bj, rng: Rng): Bj {
  const anyLive = s.hands.some((h) => bjValue(h.cards).total <= 21 && !bjIsBlackjack(h));
  if (anyLive && !bjIsBlackjack(s.dealer)) while (bjValue(s.dealer).total < 17) s.dealer.push(draw(s, rng));
  const d = bjValue(s.dealer).total, dbj = bjIsBlackjack(s.dealer);
  if (s.insurance && dbj) s.chips += s.insurance * 3;
  for (const h of s.hands) {
    const v = bjValue(h.cards).total, pbj = bjIsBlackjack(h);
    if (pbj && !dbj) { h.result = "bj"; h.payout = h.bet + Math.floor(h.bet * 1.5); }
    else if (pbj && dbj) { h.result = "push"; h.payout = h.bet; }
    else if (v > 21 || dbj) { h.result = "lose"; h.payout = 0; }
    else if (d > 21 || v > d) { h.result = "win"; h.payout = h.bet * 2; }
    else if (v === d) { h.result = "push"; h.payout = h.bet; }
    else { h.result = "lose"; h.payout = 0; }
    s.chips += h.payout;
  }
  s.phase = "done"; s.active = s.hands.length;
  return s;
}

/** Basic strategy for 6 decks, dealer stands on soft 17, double after split allowed. */
export function bjHint(s: Bj): "hit" | "stand" | "double" | "split" | null {
  const h = s.hands[s.active], o = bjOptions(s);
  if (!h || s.phase !== "play") return null;
  const up = bjCardValue(s.dealer[0]), { total, soft } = bjValue(h.cards);
  if (o.split) {
    const r = Math.min(10, h.cards[0].r);
    const split = r === 1 || r === 8 || (r === 9 && ![7, 10, 11].includes(up)) || ((r === 2 || r === 3 || r === 7) && up <= 7) || (r === 6 && up <= 6) || (r === 4 && (up === 5 || up === 6));
    if (split) return "split";
  }
  const dbl = (ok: boolean) => (ok && o.double ? "double" : null);
  if (soft) {
    if (total >= 20) return "stand";
    if (total === 19) return dbl(up === 6) ?? "stand";
    if (total === 18) return dbl(up >= 2 && up <= 6) ?? (up <= 8 ? "stand" : "hit");
    if (total === 17) return dbl(up >= 3 && up <= 6) ?? "hit";
    if (total >= 15) return dbl(up >= 4 && up <= 6) ?? "hit";
    return dbl(up === 5 || up === 6) ?? "hit";
  }
  if (total >= 17) return "stand";
  if (total >= 13) return up <= 6 ? "stand" : "hit";
  if (total === 12) return up >= 4 && up <= 6 ? "stand" : "hit";
  if (total === 11) return dbl(true) ?? "hit";
  if (total === 10) return dbl(up <= 9) ?? "hit";
  if (total === 9) return dbl(up >= 3 && up <= 6) ?? "hit";
  return "hit";
}
