// Rommé (3.105): two packs of 52 plus six jokers, 2–6 players. Sets (same rank, different suits) and runs (same suit
// in a row, ace low or high), first lay-out needs 30 points, then add to any meld; go out by discarding the last card.
export const JOKER_FROM = 104;
export const isJoker = (id: number) => id >= JOKER_FROM;
export const suitOf = (id: number) => Math.floor((id % 52) / 13);   // 0 ♠ 1 ♥ 2 ♦ 3 ♣
export const rankOf = (id: number) => (id % 52) % 13 + 1;           // 1 = ace … 13 = king
export const pipValue = (rank: number) => (rank === 1 || rank === 14 ? 11 : rank >= 10 ? 10 : rank);

export interface Meld { cards: number[]; kind: "set" | "run"; owner: number }
export interface Romme {
  n: number; hands: number[][]; stock: number[]; discard: number[]; melds: Meld[];
  opened: boolean[];             // has laid out the first 30 points
  staged: number[];              // melds laid this turn by a player who has not opened yet (taken back if under 30)
  turn: number; phase: "draw" | "play";
  over: boolean; winner: number | null;
  last: { p: number; took?: "stock" | "discard"; discarded?: number; melded?: number } | null;
}

import { shuffle } from "./wirbel";

export function rNew(n: number, rnd: () => number = Math.random): Romme {
  const all = shuffle(Array.from({ length: 110 }, (_, i) => i), rnd);
  const hands = Array.from({ length: n }, () => all.splice(0, 13));
  const discard = [all.pop()!];
  return { n, hands, stock: all, discard, melds: [], opened: Array(n).fill(false), staged: [], turn: 0, phase: "draw", over: false, winner: null, last: null };
}

/** Checks a group of cards. Returns its order (jokers placed) and value, or null. */
export function analyze(ids: number[]): { kind: "set" | "run"; order: number[]; value: number } | null {
  if (ids.length < 3) return null;
  const jokers = ids.filter(isJoker), nat = ids.filter((x) => !isJoker(x));
  if (!nat.length || jokers.length > nat.length) return null;
  // set: 3–4 cards, same rank, all suits different
  const r0 = rankOf(nat[0]);
  if (ids.length <= 4 && nat.every((x) => rankOf(x) === r0) && new Set(nat.map(suitOf)).size === nat.length) {
    return { kind: "set", order: [...nat.sort((a, b) => suitOf(a) - suitOf(b)), ...jokers], value: pipValue(r0) * ids.length };
  }
  // run: same suit, different ranks; try ace low and ace high
  const s0 = suitOf(nat[0]);
  if (!nat.every((x) => suitOf(x) === s0)) return null;
  for (const aceHigh of [false, true]) {
    const r = (x: number) => (rankOf(x) === 1 && aceHigh ? 14 : rankOf(x));
    const sorted = nat.slice().sort((a, b) => r(a) - r(b));
    const ranks = sorted.map(r);
    if (new Set(ranks).size !== ranks.length) continue;
    const gaps = ranks[ranks.length - 1] - ranks[0] + 1 - ranks.length;
    if (gaps > jokers.length) continue;
    let extra = jokers.length - gaps;
    let lo = ranks[0], hi = ranks[ranks.length - 1];
    const minR = aceHigh ? 2 : 1, maxR = aceHigh ? 14 : 13;
    const addHi = Math.min(extra, maxR - hi); hi += addHi; extra -= addHi;
    const addLo = Math.min(extra, lo - minR); lo -= addLo; extra -= addLo;
    if (extra > 0) continue;
    const order: number[] = []; const js = jokers.slice(); let k = 0; let value = 0;
    for (let v = lo; v <= hi; v++) {
      if (k < sorted.length && ranks[k] === v) order.push(sorted[k++]); else order.push(js.pop()!);
      value += v === 1 ? 1 : v === 14 ? 11 : pipValue(v);
    }
    return { kind: "run", order, value };
  }
  return null;
}

const clone = (s: Romme): Romme => ({ ...s, hands: s.hands.map((h) => h.slice()), stock: s.stock.slice(), discard: s.discard.slice(), melds: s.melds.map((m) => ({ ...m, cards: m.cards.slice() })), opened: s.opened.slice(), staged: s.staged.slice() });

export function rDraw(s: Romme, p: number, from: "stock" | "discard", rnd: () => number = Math.random): Romme {
  if (s.over || p !== s.turn || s.phase !== "draw") return s;
  const n = clone(s);
  if (from === "discard") { if (!n.discard.length) return s; n.hands[p].push(n.discard.pop()!); }
  else {
    if (!n.stock.length) { const keep = n.discard.pop()!; n.stock = shuffle(n.discard, rnd); n.discard = [keep]; }
    if (!n.stock.length) return s;
    n.hands[p].push(n.stock.pop()!);
  }
  n.phase = "play"; n.last = { p, took: from };
  return n;
}

/** Lays out a new meld from the hand. At least one card must stay for the final discard. */
export function rMeld(s: Romme, p: number, ids: number[]): Romme {
  if (s.over || p !== s.turn || s.phase !== "play" || !ids.every((x) => s.hands[p].includes(x)) || new Set(ids).size !== ids.length) return s;
  if (s.hands[p].length - ids.length < 1) return s;
  const a = analyze(ids); if (!a) return s;
  const n = clone(s);
  n.hands[p] = n.hands[p].filter((x) => !ids.includes(x));
  n.melds.push({ cards: a.order, kind: a.kind, owner: p });
  if (!n.opened[p]) { n.staged.push(n.melds.length - 1); if (stagedValue(n) >= 30) { n.opened[p] = true; n.staged = []; } }
  n.last = { p, melded: ids.length };
  return n;
}
export const stagedValue = (s: Romme) => s.staged.reduce((t, i) => t + (analyze(s.melds[i].cards)?.value ?? 0), 0);

/** Adds cards from the hand to a meld on the table (only after opening). */
export function rAdd(s: Romme, p: number, meld: number, ids: number[]): Romme {
  if (s.over || p !== s.turn || s.phase !== "play" || !s.opened[p] || !s.melds[meld] || !ids.length || !ids.every((x) => s.hands[p].includes(x))) return s;
  if (s.hands[p].length - ids.length < 1) return s;
  const a = analyze([...s.melds[meld].cards, ...ids]); if (!a || a.kind !== s.melds[meld].kind) return s;
  const n = clone(s);
  n.hands[p] = n.hands[p].filter((x) => !ids.includes(x));
  n.melds[meld] = { ...n.melds[meld], cards: a.order };
  n.last = { p, melded: ids.length };
  return n;
}

/** Takes back the melds of this turn (when the 30 points are not reached). */
export function rTakeBack(s: Romme, p: number): Romme {
  if (p !== s.turn || !s.staged.length) return s;
  const n = clone(s);
  for (const i of n.staged) n.hands[p].push(...n.melds[i].cards);
  n.melds = n.melds.filter((_, i) => !n.staged.includes(i));
  n.staged = [];
  return n;
}

/** Discards one card and ends the turn – with the last card, the player wins. Not allowed with unfinished first melds. */
export function rDiscard(s: Romme, p: number, id: number): Romme {
  if (s.over || p !== s.turn || s.phase !== "play" || !s.hands[p].includes(id) || s.staged.length) return s;
  const n = clone(s);
  n.hands[p] = n.hands[p].filter((x) => x !== id);
  n.discard.push(id);
  n.last = { p, discarded: id };
  if (!n.hands[p].length) { n.over = true; n.winner = p; return n; }
  n.turn = (p + 1) % n.n; n.phase = "draw";
  return n;
}

/** Penalty points left in a hand: jokers 20, aces 11, pictures 10, others face value. */
export const handValue = (h: number[]) => h.reduce((t, x) => t + (isJoker(x) ? 20 : pipValue(rankOf(x))), 0);

// ---------------------------------------------------------------- computer
/** All melds that can be built from a hand, greedily: sets, then runs, jokers fill single gaps. */
export function findMelds(hand: number[]): number[][] {
  const left = hand.slice(); const out: number[][] = [];
  const jokers = () => left.filter(isJoker);
  const take = (ids: number[]) => { for (const x of ids) left.splice(left.indexOf(x), 1); out.push(ids); };
  // runs first (they use more cards), per suit
  for (let s = 0; s < 4; s++) {
    for (;;) {
      const cards = left.filter((x) => !isJoker(x) && suitOf(x) === s);
      const byRank = new Map<number, number>(); for (const c of cards) if (!byRank.has(rankOf(c))) byRank.set(rankOf(c), c);
      if (byRank.has(1)) byRank.set(14, byRank.get(1)!);
      let best: number[] | null = null;
      for (let start = 1; start <= 12; start++) {
        const run: number[] = []; let used = 0; const jk = jokers();
        for (let v = start; v <= 14; v++) {
          const c = byRank.get(v);
          if (c !== undefined && !run.includes(c)) run.push(c);
          else if (used < jk.length && run.length && byRank.has(v + 1)) run.push(jk[used++]);
          else break;
        }
        if (run.length >= 3 && analyze(run) && (!best || run.length > best.length)) best = run;
      }
      if (!best) break;
      take(best);
    }
  }
  for (let r = 1; r <= 13; r++) {
    const same: number[] = []; const suits = new Set<number>();
    for (const x of left) if (!isJoker(x) && rankOf(x) === r && !suits.has(suitOf(x))) { same.push(x); suits.add(suitOf(x)); }
    if (same.length >= 3) take(same.slice(0, 4));
    else if (same.length === 2 && jokers().length) take([...same, jokers()[0]]);
  }
  return out;
}

export type RAiStep = { kind: "draw"; from: "stock" | "discard" } | { kind: "meld"; ids: number[] } | { kind: "add"; meld: number; ids: number[] } | { kind: "discard"; id: number };
/** One step of the computer at a time (draw, then melds, then add-ons, then discard). */
export function rAi(s: Romme): RAiStep {
  const p = s.turn, hand = s.hands[p];
  if (s.phase === "draw") {
    const top = s.discard[s.discard.length - 1];
    const before = findMelds(hand).flat().length, after = top !== undefined ? findMelds([...hand, top]).flat().length : 0;
    return { kind: "draw", from: top !== undefined && (isJoker(top) || after > before + 1) ? "discard" : "stock" };
  }
  const melds = findMelds(hand).filter((m) => hand.length - m.length >= 1);
  if (melds.length) {
    if (s.opened[p]) return { kind: "meld", ids: melds[0] };
    const total = melds.reduce((t, m) => t + (analyze(m)?.value ?? 0), 0) + stagedValue(s);
    if (total >= 30 && hand.length - melds[0].length >= 1) return { kind: "meld", ids: melds[0] };
  }
  if (s.opened[p] && !s.staged.length) {
    for (const c of hand) {
      if (hand.length <= 1) break;
      const i = s.melds.findIndex((m) => { const a = analyze([...m.cards, c]); return !!a && a.kind === m.kind; });
      if (i >= 0) return { kind: "add", meld: i, ids: [c] };
    }
  }
  if (s.staged.length) return { kind: "discard", id: -1 }; // the caller takes back first
  // throw the most expensive card that is not part of a pair/near-run; never a joker
  const keep = new Set(findMelds(hand).flat());
  const near = (c: number) => hand.some((o) => o !== c && !isJoker(o) && (rankOf(o) === rankOf(c) || (suitOf(o) === suitOf(c) && Math.abs(rankOf(o) - rankOf(c)) <= 2)));
  const cand = hand.filter((c) => !isJoker(c) && !keep.has(c));
  const pool = cand.length ? cand : hand.filter((c) => !isJoker(c)).length ? hand.filter((c) => !isJoker(c)) : hand;
  const worst = pool.slice().sort((a, b) => (near(a) ? 0 : 100) + pipValue(rankOf(a)) - ((near(b) ? 0 : 100) + pipValue(rankOf(b))))[pool.length - 1];
  return { kind: "discard", id: worst };
}

export const rValid = (s: unknown): s is Romme => {
  const x = s as Romme;
  return !!x && Number.isInteger(x.n) && x.n >= 2 && x.n <= 6 && Array.isArray(x.hands) && x.hands.length === x.n && Array.isArray(x.melds) && Array.isArray(x.stock) && Array.isArray(x.discard) && x.turn >= 0 && x.turn < x.n;
};
