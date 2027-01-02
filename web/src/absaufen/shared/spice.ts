// What makes every trip another one: the crazy rule of a round, the last chance, secret tasks, pearls, the two shops for bets and
// duels, and the prizes at the very end. Pure numbers and rules for server and client.
import type { GameId } from "./balance";
import type { PlayerState } from "./protocol";

// ───────────────────────── crazy rules ─────────────────────────
export const CRAZY_IDS = ["turbo", "lazy", "workday", "bigfish", "pillow", "moon", "storm", "together", "party", "favourite"] as const;
export type CrazyId = (typeof CRAZY_IDS)[number];
/** Every number a rule touches; what is missing stays as always. The odds of the tables never change. */
export interface Crazy { /** factor on the length of the round */ time?: number; /** added to every win */ win?: number; /** factor on the table limits */ limit?: number; /** factor on wages */ wage?: number; /** share of a loss that comes back */ back?: number; /** marks on top of a paid bill */ marks?: number; /** high and slow jumps */ moon?: true; /** everybody runs like with the band */ fast?: true; /** twice as many events */ events?: true; /** the win bonus only counts with a friend this close */ near?: number; /** the win bonus only counts at one kind of table */ one?: true }
export const CRAZY: Readonly<Record<CrazyId, Crazy>> = {
  turbo: { time: 0.8, win: 0.25 }, lazy: { time: 1.25, wage: 0.95 }, workday: { wage: 1.15, limit: 0.6 }, bigfish: { limit: 1.5, time: 0.95 }, pillow: { back: 0.15, time: 0.85 },
  moon: { moon: true }, storm: { events: true, marks: 3 }, together: { win: 0.2, near: 4, time: 0.9 }, party: { fast: true, time: 0.92, marks: 1 }, favourite: { win: 0.4, one: true, limit: 0.85 },
};
/** Cards that make no sense for somebody who is alone on board. */
export const CREW_CARDS: readonly CrazyId[] = ["together"];
export const CARDS = 3;
export interface CrazyState { /** what one can choose from in the harbour */ cards: CrazyId[]; /** person → card */ votes: Record<string, number>; /** in force this round */ rule?: CrazyId; /** the table of "favourite" */ game?: GameId }
export const crazyOf = (s: { crazy?: CrazyState }): Crazy => (s.crazy?.rule ? CRAZY[s.crazy.rule] : {});
/** Most votes win; with the same number the dice decide between them. Nobody has voted: an ordinary day. */
export function chosen(c: CrazyState, int: (n: number) => number): CrazyId | undefined {
  const n = c.cards.map((_, i) => Object.values(c.votes).filter((v) => v === i).length), top = Math.max(0, ...n); if (!top) return undefined;
  const best = c.cards.filter((_, i) => n[i] === top); return best[int(best.length)];
}

// ───────────────────────── the last chance ─────────────────────────
export const LAST = { /** seconds to pull the lever together */ wait: 25, spin: 6.5, show: 3.5, least: 0.05, most: 0.85, edge: 0.85 } as const;
/** The chance is what the till is worth against the bill, a little less: whole percent, and exactly that is drawn. */
export const lastChance = (money: number, bill: number) => Math.round(Math.max(LAST.least, Math.min(LAST.most, (money / Math.max(1, bill)) * LAST.edge)) * 100) / 100;
export interface LastState { chance: number; /** the wheel turns since then */ at?: number; /** where it stopped, 0 to 1: below `chance` is green */ stop?: number; won?: boolean }

// ───────────────────────── pearls ─────────────────────────
/** Every person has a purse of their own: pearls are for bets and duels among friends, never for the tables. */
export const PEARLS = { start: 5, paid: 3, swap: 5, /** exchanges for the crew per harbour */ swaps: 2, stakes: [1, 2, 3, 5], spy: 2 } as const;
export const pearlsOf = (s: { pearls?: Record<string, number> }, pid: string) => s.pearls?.[pid] ?? PEARLS.start;

// ───────────────────────── bets on friends ─────────────────────────
export const TIP_IDS = ["plus", "minus", "win", "loss", "busy", "bets"] as const;
export type TipId = (typeof TIP_IDS)[number];
export interface TipState { q: TipId; /** who has put something down; on whom stays a secret until the evening */ in: string[] }
export interface DayFigures { net: number; win: number; loss: number; chores: number; bets: number }
const score: Record<TipId, (r: DayFigures) => number> = { plus: (r) => r.net, minus: (r) => -r.net, win: (r) => r.win, loss: (r) => r.loss, busy: (r) => r.chores, bets: (r) => r.bets };
/** Alone on board one bets on oneself: this much is needed then. */
export const ALONE: Record<TipId, (r: DayFigures, bill: number) => boolean> = { plus: (r) => r.net > 0, minus: (r) => r.net < 0, win: (r, b) => r.win >= b * 0.25, loss: (r, b) => r.loss >= b * 0.25, busy: (r) => r.chores >= 3, bets: (r) => r.bets >= 12 };
/** Everybody who is right; several if they are level, nobody if nothing of the kind has happened. */
export function tipWinners(q: TipId, rows: Record<string, DayFigures>, crew: string[], bill: number): string[] {
  const zero: DayFigures = { net: 0, win: 0, loss: 0, chores: 0, bets: 0 };
  if (crew.length === 1) return ALONE[q](rows[crew[0]] ?? zero, bill) ? [...crew] : [];
  const n = crew.map((id) => score[q](rows[id] ?? zero)), top = Math.max(...n); return top > 0 ? crew.filter((_, i) => n[i] === top) : [];
}
/** What a right bet pays back for every pearl. */
export const tipFactor = (crew: number) => Math.max(2, crew);

// ───────────────────────── secret tasks ─────────────────────────
export const SPY_IDS = ["loss3", "win2", "games3", "bigwin", "jobs2", "shove2", "dance2", "item", "minus", "plus", "allin", "fall2"] as const;
export type SpyId = (typeof SPY_IDS)[number];
export const SPY_GOAL: Readonly<Record<SpyId, number>> = { loss3: 3, win2: 2, games3: 3, bigwin: 1, jobs2: 2, shove2: 2, dance2: 2, item: 1, minus: 1, plus: 1, allin: 1, fall2: 2 };
/** Needs somebody else on board. */
export const SPY_CREW: readonly SpyId[] = ["shove2"];
export interface SpyState { id: SpyId; n: number; done: boolean }
/** Only for the eyes of one person. */
export interface Mine { spy?: SpyState; tip?: { who: string; n: number } }
/** What was secret during the day. */
export interface Reveal { round: number; q?: TipId; winners: string[]; tips: { pid: string; who: string; n: number; paid: number }[]; spies: { pid: string; id: SpyId; done: boolean }[] }

// ───────────────────────── duels ─────────────────────────
export const DUELS = ["quick", "arm", "dice"] as const;
export type DuelKind = (typeof DUELS)[number];
/** The keeper of the shop takes anybody on who finds nobody else. */
export const HOUSE = "house";
export const DUEL = {
  need: 2, /** times the keeper plays per harbour */ house: 3, count: 3, /** quick: the lamp waits between */ calm: [1.4, 5.2], /** seconds until nobody has pressed */ sleep: 2.5, /** the slower line gets this long to answer */ grace: 0.45, /** nobody reacts faster */ human: 90,
  /** arm: one swing of the needle, the pause after a press, the longest fight */ beat: 1.15, rest: 0.42, long: 24, push: 0.3, slip: 0.03, show: 2.2, over: 5,
} as const;
export interface DuelSide { pid: string; won: number; /** quick: milliseconds of this go; dice: the two dice */ ms?: number; foul?: boolean; dice?: [number, number]; /** arm: quality of the last press and when */ q?: number; at?: number }
export interface Duel { kind: DuelKind; stake: number; a: DuelSide; b?: DuelSide; /** wait = a hand is still free */ phase: "wait" | "count" | "calm" | "play" | "show" | "over"; at: number; /** arm: −1 = a has won, 1 = b */ tilt: number; go: number; winner?: string }
/** Arm wrestling: the needle swings between 0 and 1; in the middle a press is worth most. */
export const needle = (t: number) => 0.5 - 0.5 * Math.cos((t / DUEL.beat) * Math.PI);
export const gripOf = (t: number) => Math.max(0, 1 - Math.abs(needle(t) - 0.5) / 0.5);
export const pushOf = (q: number) => (q > 0.3 ? DUEL.slip + DUEL.push * ((q - 0.3) / 0.7) ** 1.6 : -DUEL.slip);

// ───────────────────────── prizes at the end ─────────────────────────
export const PRIZE_IDS = ["gold", "jackpot", "busy", "duel", "spy", "pearls", "sinker", "unlucky", "gambler", "tumble", "soul"] as const;
export type PrizeId = (typeof PRIZE_IDS)[number];
/** What one person did on the whole trip. */
export interface TripRow extends DayFigures { duels: number; spies: number; falls: number }
export const blankTrip = (): TripRow => ({ net: 0, win: 0, loss: 0, chores: 0, bets: 0, duels: 0, spies: 0, falls: 0 });
export interface Prize { id: PrizeId; pid: string; n: number }
const worth: Record<Exclude<PrizeId, "soul">, (r: TripRow, pearls: number) => number> = { gold: (r) => r.net, jackpot: (r) => r.win, busy: (r) => r.chores, duel: (r) => r.duels, spy: (r) => r.spies, pearls: (_, p) => p - PEARLS.start, sinker: (r) => r.loss, unlucky: (r) => -r.net, gambler: (r) => r.bets, tumble: (r) => r.falls };
/** One prize for everybody: first whoever is best at something, then what suits those who are left. Alone one gets up to three. */
export function prizes(crew: Pick<PlayerState, "id">[], trip: Record<string, TripRow>, pearls: Record<string, number>): Prize[] {
  const out: Prize[] = [], row = (id: string) => trip[id] ?? blankTrip(), ids = Object.keys(worth) as Exclude<PrizeId, "soul">[], val = (k: (typeof ids)[number], id: string) => worth[k](row(id), pearls[id] ?? PEARLS.start);
  const most = crew.length === 1 ? 3 : 1, has = (id: string) => out.filter((p) => p.pid === id).length;
  for (const k of ids) { const top = [...crew].sort((a, b) => val(k, b.id) - val(k, a.id))[0]; if (top && val(k, top.id) > 0 && has(top.id) < most) out.push({ id: k, pid: top.id, n: val(k, top.id) }); }
  for (const p of crew) if (!has(p.id)) { const k = ids.find((x) => !out.some((o) => o.id === x) && val(x, p.id) > 0); out.push(k ? { id: k, pid: p.id, n: val(k, p.id) } : { id: "soul", pid: p.id, n: 0 }); }
  return out;
}

// ───────────────────────── places ─────────────────────────
/** What everybody can ask the server for. */
export const SPICE_DO = ["card", "tip", "swap", "duel", "join", "house", "leave", "hit"] as const;
/** The table in the duel shop, and the stand with the cards on the quay near the boat. */
export const DUEL_AT = { x: -18.9, z: -28.7, side: 1.02, half: 0.48 } as const;
export const CARD_AT = { x: 13.6, z: 17.4 } as const;
/** The wheel of the last chance in the grotto. */
export const WHEEL_AT = { x: 0, y: 2.35, z: -1.2, r: 1.55 } as const;
