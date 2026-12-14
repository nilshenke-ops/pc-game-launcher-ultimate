// "Kartenwirbel" (3.105): the shedding card game with four colours, action and wild cards – our own cards and name.
// Pure rules, shared by local play, computers and online rooms (the whole state is sent, cards are numbers).
export type Col = 0 | 1 | 2 | 3 | 4; // red, blue, yellow, green, 4 = wild (black)
/** v: 0–9 numbers, 10 skip, 11 reverse, 12 draw two, 13 wild, 14 wild draw four */
export interface WCard { c: Col; v: number }
export const COLORS = ["#e5394b", "#2f7de1", "#f5c517", "#2fb36a"] as const;
export const COLOR_NAMES = ["Rot", "Blau", "Gelb", "Grün"] as const;
export const SKIP = 10, REV = 11, DRAW2 = 12, WILD = 13, WILD4 = 14;

/** The 108 cards: per colour one 0, two of 1–9, two skip, two reverse, two draw-two; four wild and four wild-draw-four. */
export const DECK: WCard[] = (() => {
  const d: WCard[] = [];
  for (let c = 0 as Col; c < 4; c = (c + 1) as Col) {
    d.push({ c, v: 0 });
    for (let v = 1; v <= 12; v++) { d.push({ c, v }); d.push({ c, v }); }
  }
  for (let i = 0; i < 4; i++) { d.push({ c: 4, v: WILD }); d.push({ c: 4, v: WILD4 }); }
  return d;
})();

export interface Wirbel {
  n: number; hands: number[][]; draw: number[]; pile: number[]; color: 0 | 1 | 2 | 3; turn: number; dir: 1 | -1;
  drew: number | null;       // the card the player to move has just drawn (then: play it or pass)
  said: boolean[];           // "Letzte Karte!" called
  over: boolean; winner: number | null;
  last: { p: number; card?: number; drew?: number; color?: number; penalty?: boolean } | null;
  rule: boolean;             // last-card rule on
}

export function shuffle<T>(a: T[], rnd: () => number = Math.random): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

export function wNew(n: number, rnd: () => number = Math.random, rule = true): Wirbel {
  let draw = shuffle(DECK.map((_, i) => i), rnd);
  const hands = Array.from({ length: n }, () => draw.splice(0, 7));
  // the first open card is a number card
  let k = draw.findIndex((id) => DECK[id].v <= 9);
  if (k < 0) k = 0;
  const first = draw[k]; draw = draw.filter((_, i) => i !== k);
  return { n, hands, draw, pile: [first], color: DECK[first].c as 0 | 1 | 2 | 3, turn: 0, dir: 1, drew: null, said: Array(n).fill(false), over: false, winner: null, last: null, rule };
}

export const top = (s: Wirbel) => DECK[s.pile[s.pile.length - 1]];
export const next = (s: Wirbel, from = s.turn, steps = 1) => (((from + s.dir * steps) % s.n) + s.n) % s.n;
export function canPlay(s: Wirbel, id: number): boolean {
  const c = DECK[id], t = top(s);
  return c.c === 4 || c.c === s.color || (t.c !== 4 && c.v === t.v);
}
export const playable = (s: Wirbel, p = s.turn) => s.hands[p].filter((id) => canPlay(s, id) && (s.drew === null || id === s.drew));

function take(s: Wirbel, p: number, k: number, rnd: () => number): number[] {
  const got: number[] = [];
  for (let i = 0; i < k; i++) {
    if (!s.draw.length) { const keep = s.pile.pop()!; s.draw = shuffle(s.pile, rnd); s.pile = [keep]; }
    if (!s.draw.length) break;
    got.push(s.draw.pop()!);
  }
  s.hands[p] = [...s.hands[p], ...got];
  return got;
}
const clone = (s: Wirbel): Wirbel => ({ ...s, hands: s.hands.map((h) => h.slice()), draw: s.draw.slice(), pile: s.pile.slice(), said: s.said.slice() });

/** "Letzte Karte!": allowed with two cards in hand, on your own turn. */
export function wSay(s: Wirbel, p: number): Wirbel {
  if (s.over || s.hands[p].length > 2) return s;
  const n = clone(s); n.said[p] = true; return n;
}

/** Plays a card. Wild cards need the colour. Returns the same state when the move is not allowed. */
export function wPlay(s: Wirbel, p: number, id: number, color?: number, rnd: () => number = Math.random): Wirbel {
  if (s.over || p !== s.turn || !s.hands[p].includes(id) || !canPlay(s, id) || (s.drew !== null && id !== s.drew)) return s;
  const c = DECK[id];
  if (c.c === 4 && (color === undefined || color < 0 || color > 3)) return s;
  const n = clone(s);
  n.hands[p] = n.hands[p].filter((x) => x !== id);
  n.pile.push(id);
  n.color = (c.c === 4 ? color : c.c) as 0 | 1 | 2 | 3;
  n.drew = null;
  n.last = { p, card: id, color: c.c === 4 ? color : undefined };
  if (!n.hands[p].length) { n.over = true; n.winner = p; return n; }
  if (n.rule && n.hands[p].length === 1 && !n.said[p]) { take(n, p, 2, rnd); n.last.penalty = true; }
  if (n.hands[p].length > 1) n.said[p] = false;
  let skip = 1;
  if (c.v === REV) { n.dir = (n.dir * -1) as 1 | -1; if (n.n === 2) skip = 2; }
  if (c.v === SKIP) skip = 2;
  if (c.v === DRAW2 || c.v === WILD4) { const victim = next(n, p); take(n, victim, c.v === DRAW2 ? 2 : 4, rnd); n.said[victim] = false; skip = 2; }
  n.turn = next(n, p, skip);
  return n;
}

/** Draws one card. A playable drawn card may be played (or kept with wPass); otherwise the turn passes on. */
export function wDraw(s: Wirbel, p: number, rnd: () => number = Math.random): Wirbel {
  if (s.over || p !== s.turn || s.drew !== null) return s;
  const n = clone(s);
  const [got] = take(n, p, 1, rnd);
  n.said[p] = false;
  n.last = { p, drew: 1 };
  if (got !== undefined && canPlay(n, got)) { n.drew = got; return n; }
  n.turn = next(n, p);
  return n;
}
export function wPass(s: Wirbel, p: number): Wirbel {
  if (s.over || p !== s.turn || s.drew === null) return s;
  return { ...clone(s), drew: null, turn: next(s, p) };
}

/** Points left in a hand (for the score): numbers face value, action cards 20, wild cards 50. */
export const handPoints = (h: number[]) => h.reduce((t, id) => t + (DECK[id].v <= 9 ? DECK[id].v : DECK[id].c === 4 ? 50 : 20), 0);

/** The computer: action cards against a player who is almost out, otherwise get rid of the most common colour; wild last. */
export function wAi(s: Wirbel, rnd: () => number = Math.random): { kind: "play"; id: number; color?: number; say: boolean } | { kind: "draw" } | { kind: "pass" } {
  const p = s.turn, hand = s.hands[p];
  const ok = playable(s, p);
  if (!ok.length) return s.drew !== null ? { kind: "pass" } : { kind: "draw" };
  const count = [0, 0, 0, 0];
  for (const id of hand) if (DECK[id].c < 4) count[DECK[id].c]++;
  const danger = s.hands[next(s, p)].length <= 2;
  const score = (id: number) => {
    const c = DECK[id];
    if (c.c === 4) return c.v === WILD4 ? (danger ? 50 : -20) : -10;
    let v = count[c.c] * 3 + (c.v <= 9 ? c.v / 10 : 0);
    if (c.v >= 10) v += danger ? 30 : 2;
    return v + rnd() * 0.5;
  };
  const id = ok.slice().sort((a, b) => score(b) - score(a))[0];
  const best = count.indexOf(Math.max(...count));
  return { kind: "play", id, color: DECK[id].c === 4 ? (best < 0 ? 0 : best) : undefined, say: hand.length === 2 };
}

/** Cheap check of a state that came over the network. */
export const wValid = (s: unknown): s is Wirbel => {
  const x = s as Wirbel;
  return !!x && Number.isInteger(x.n) && x.n >= 2 && x.n <= 6 && Array.isArray(x.hands) && x.hands.length === x.n && Array.isArray(x.pile) && x.pile.length > 0 && Array.isArray(x.draw) && x.turn >= 0 && x.turn < x.n;
};
