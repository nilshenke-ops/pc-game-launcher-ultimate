// The ways a table can be played. Every way has its own numbers, and the plate on the console shows its real chances.
// Way 0 is the game as everybody knows it. Fields of a way are numbered 10 × way + field, so a stake says by itself what it is.
import { BACCARAT, CANNON, CHESTS, CRABS, CROSSING, DICE, HELM, KENO, PLINKO, POKER, TOWER, round2, floor2, type GameId } from "./balance";

/** Word on the button (key of T.ways) and the number in it. */
export interface Way { word: string; n?: number }
export const WAYS: Partial<Record<GameId, readonly Way[]>> = {
  slots: [{ word: "normal" }, { word: "wild" }, { word: "calm" }], helm: [{ word: "normal" }, { word: "wild" }, { word: "calm" }], plinko: [{ word: "normal" }, { word: "wild" }, { word: "calm" }],
  crossing: [{ word: "normal" }, { word: "wild" }, { word: "calm" }], cannon: [{ word: "normal" }, { word: "wild" }, { word: "calm" }], poker: [{ word: "normal" }, { word: "wild" }, { word: "calm" }],
  chests: [{ word: "fish", n: 1 }, { word: "fish", n: 2 }, { word: "fish", n: 3 }], tower: [{ word: "arms", n: 1 }, { word: "arms", n: 2 }], keno: [{ word: "pearls", n: 5 }, { word: "pearls", n: 8 }, { word: "pearls", n: 3 }],
  craps: [{ word: "pass" }, { word: "dont" }, { word: "field" }], crabs: [{ word: "win" }, { word: "place" }, { word: "last" }], dice: [{ word: "sum" }, { word: "parity" }, { word: "far" }],
  baccarat: [{ word: "table" }, { word: "sides" }], blackjack: [{ word: "table" }, { word: "open" }, { word: "five" }],
  boiler: [{ word: "hand" }, { word: "auto", n: 1.5 }, { word: "auto", n: 2 }, { word: "auto", n: 5 }, { word: "auto", n: 10 }],
};
/** The wild ways begin in the machine hall: on the promenade one learns the games. */
export const waysOf = (g: GameId, hall: number): number[] => (WAYS[g] ?? []).map((_, i) => i).filter((i) => hall > 0 || WAYS[g]![i].word !== "wild");
export const nextWay = (g: GameId, hall: number, way: number) => { const l = waysOf(g, hall); return l.length ? l[(l.indexOf(way) + 1) % l.length] : 0; };
/** Wild ways take smaller stakes, calm ones larger. */
export const WAY_LIMIT: Record<string, number> = { wild: 0.7, calm: 1.4 };
export const wayLimit = (g: GameId, way = 0) => WAY_LIMIT[WAYS[g]?.[way]?.word ?? ""] ?? 1;

// ───────────────────────── the shell machine ─────────────────────────
/** Three reels that turn on their own, nine pictures and a joker that stands for any of them. */
export const REEL = [13, 11, 9, 8, 7, 6, 4, 3, 2, 1], JOKER = 9, STOPS = REEL.reduce((a, b) => a + b, 0);
/** What three and what two of a picture pay, by way. The best line counts. */
export const REEL_PAYS: { three: number[]; two: number[] }[] = [
  { three: [4, 6, 11, 16, 22, 38, 85, 170, 400, 1000], two: [0, 1, 1.2, 1.5, 2, 2.6, 4, 8, 12] },
  { three: [5, 7, 12, 20, 36, 72, 185, 450, 1200, 3000], two: [0, 0, 0, 0, 0, 2, 4, 7, 14] },
  { three: [4, 5, 7, 9, 12, 18, 35, 60, 120, 250], two: [1, 1.5, 2, 2, 2.5, 3, 4, 5, 8] },
];
export function reelFactor(r: readonly number[], way = 0): { f: number; what: number; n: 0 | 2 | 3 } {
  const p = REEL_PAYS[way], plain = r.filter((x) => x !== JOKER), jokers = r.length - plain.length;
  if (!plain.length) return { f: p.three[JOKER], what: JOKER, n: 3 };
  if (plain.every((x) => x === plain[0])) return { f: p.three[plain[0]], what: plain[0], n: 3 };
  let best = { f: 0, what: -1, n: 0 as 0 | 2 | 3 }; for (const x of plain) if (plain.filter((y) => y === x).length + jokers >= 2 && p.two[x] > best.f) best = { f: p.two[x], what: x, n: 2 };
  return best;
}
/** Exact: all 1000 pictures the reels can show. */
export function reelOdds(way = 0): { back: number; hit: number; three: number[]; big: number } {
  let back = 0, hit = 0, big = 0; const three = new Array<number>(10).fill(0);
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) for (let c = 0; c < 10; c++) { const q = (REEL[a] * REEL[b] * REEL[c]) / STOPS ** 3, r = reelFactor([a, b, c], way); back += q * r.f; if (r.f) hit += q; if (r.f >= 10) big += q; if (r.n === 3) three[r.what] += q; }
  return { back, hit, three, big };
}

// ───────────────────────── wheels ─────────────────────────
export const HELMS: readonly number[][] = [HELM.fields, [11, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0, 2, 0, 0, 0], [2.5, 0.5, 1.2, 0.8, 1.2, 0.5, 1.5, 0.5, 1.2, 0.8, 0.5, 0.8, 1.5, 0.5, 1.2, 0.8, 1.2, 0.5, 1.5, 0.5, 1.2, 0.8, 0.5, 0.8]];
/** Cannon wheel: 0 coral, 1 petrol, 2 pearl. In the wild one the pearl is rare, in the calm one coral takes most of the wheel. */
export const CANNONS: readonly { fields: number[]; pays: number[] }[] = [
  { fields: Array.from({ length: 24 }, (_, i) => (i === 0 || i === 12 ? 2 : i < 12 ? (i % 2 ? 0 : 1) : i % 2 ? 1 : 0)), pays: [CANNON.coralFactor, CANNON.petrolFactor, CANNON.pearlFactor] },
  { fields: Array.from({ length: 24 }, (_, i) => (i === 0 ? 2 : i % 3 === 0 ? 0 : 1)), pays: [3.3, 1.45, 23.2] },
  { fields: Array.from({ length: 24 }, (_, i) => (i % 6 === 0 ? 2 : i % 6 === 3 ? 1 : 0)), pays: [1.45, 5.8, 5.8] },
];
const share = (l: readonly number[], v: number) => l.filter((x) => x === v).length / l.length;

// ───────────────────────── nerves ─────────────────────────
const choose = (n: number, k: number) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
/** Chests: 1, 2 or 3 puffer fish among six chests. */
export const chestCount = (way = 0) => CHESTS.count - 1 - way;
export const chestChance = (way: number, n: number) => choose(CHESTS.count - 1 - way, n) / choose(CHESTS.count, n);
export const chestFactor = (way: number, n: number) => (n < 1 || n > chestCount(way) ? 0 : way ? floor2(0.97 / chestChance(way, n)) : CHESTS.factors[n - 1]);
export const LANE = [CROSSING.chance, 0.7, 0.93];
export const laneFactor = (way: number, n: number) => round2(CROSSING.edge / LANE[way] ** n);
/** Tower: how many of the three hatches hide an arm. Two arms: five floors are plenty. */
export const towerLevels = (way = 0) => (way ? 5 : TOWER.levels);
export const towerChance = (way = 0) => (2 - way) / 3;
export const towerPays = (way: number, n: number) => round2(TOWER.edge / towerChance(way) ** n);
/** Is there an arm behind this hatch? With two arms the number says which hatch is free. */
export const isArm = (way: number, v: number, door: number) => (way ? v !== door : v === door);

// ───────────────────────── drawing ─────────────────────────
export const PLINKOS: readonly number[][] = [PLINKO.pays, ...[[110, 18, 6, 2.3, 0.9, 0.3, 0.2], [8, 3, 1.6, 1.3, 1.1, 0.9, 0.6]].map((h) => [...h, ...h.slice(0, 6).reverse()])];
export const KENOS: readonly number[][] = [KENO.pays, [0, 0, 0, 1.5, 4, 18, 70, 300, 1000], [0, 0, 2.9, 46.5]];
export const kenoPick = (way = 0) => KENOS[way].length - 1;
export const kenoChance = (way: number, k: number) => { const n = kenoPick(way); return (choose(n, k) * choose(KENO.fields - n, KENO.open - k)) / choose(KENO.fields, KENO.open); };
export const POKERS: readonly number[][] = [POKER.pays, [0, 1, 1, 3, 5, 8, 10, 50, 100, 800], [0, 1.2, 2.2, 3, 4, 5, 6, 10, 20, 100]];
/** with sensible holding, measured over many hands (tests/ways.test.ts) */ export const POKER_BACK = [POKER.measured, 0.963, 0.962];
export const BLACK_BACK = [0.991, 0.965, 0.989];

// ───────────────────────── fields ─────────────────────────
const P = CRABS.chances;
/** Chance to come first, to come in among the first two, and to come last, if the places are drawn one after the other. */
const orders = (() => { const two = P.map((p, i) => p + P.reduce((a, q, j) => (j === i ? a : a + (q * p) / (1 - q)), 0)), last = P.map(() => 0); const go = (left: number[], q: number) => { if (left.length === 1) { last[left[0]] += q; return; } const sum = left.reduce((a, i) => a + P[i], 0); for (const i of left) go(left.filter((x) => x !== i), (q * P[i]) / sum); }; go(P.map((_, i) => i), 1); return [P, two, last]; })();
export const crabChance = (way: number, i: number) => orders[way][i];
/** Sum of the eight dice, and how many show the same. */
const sums = (() => { let d = [1]; for (let i = 0; i < DICE.count; i++) { const n = new Array<number>(d.length + 6).fill(0); d.forEach((p, s) => { for (let f = 1; f <= 6; f++) n[s + f] += p / 6; }); d = n; } return d; })();
const sumChance = (test: (s: number) => boolean) => sums.reduce((a, p, s) => a + (test(s) ? p : 0), 0);
/** at least four of eight dice alike */ const FOUR = 0.18331332876085962;
export const FAR = { low: 24, high: 32 };
interface Field { chance: number; pays: number }
const field = (chance: number): Field => ({ chance, pays: floor2(0.97 / chance) });
const old = (pays: number[], chances: number[]): Field[] => pays.map((p, i) => ({ pays: p, chance: chances[i] }));
/** All games with fields: chance and payout of every field, by way. */
export const FIELD_ODDS: Partial<Record<GameId, readonly Field[][]>> = {
  cannon: CANNONS.map((c) => old(c.pays, [0, 1, 2].map((v) => share(c.fields, v)))),
  crabs: [old(CRABS.factors, P), orders[1].map(field), orders[2].map(field)],
  dice: [old([DICE.sideFactor, DICE.sideFactor, DICE.exactFactor], [sumChance((s) => s < 28), sumChance((s) => s > 28), sumChance((s) => s === 28)]), [field(0.5), field(0.5), field(FOUR)], [field(sumChance((s) => s < FAR.low)), field(sumChance((s) => s > FAR.high)), field(sumChance((s) => s >= FAR.low && s <= FAR.high))]],
  baccarat: [old([BACCARAT.crew, BACCARAT.kraken, BACCARAT.tie], BACCARAT.chances), [{ chance: 31 / 415, pays: 13 }, { chance: 31 / 415, pays: 13 }, { chance: 0.343049, pays: 2.82 }]],
};
export const fieldOf = (g: GameId, pick: number): Field | undefined => FIELD_ODDS[g]?.[Math.floor(pick / 10)]?.[pick % 10];
export const fieldPays = (g: GameId, pick: number) => fieldOf(g, pick)?.pays ?? 0;
/** Harbour dice: with the thrower, against, or on a single throw. Twelve gives the stake back to those who are against. */
export const DONT = 949 / 1980, FIELD_PAYS: Record<number, number> = { 2: 3, 3: 2, 4: 2, 9: 2, 10: 2, 11: 2, 12: 4 };
export const FIELD_BACK = Object.entries(FIELD_PAYS).reduce((a, [s, f]) => a + ((6 - Math.abs(7 - Number(s))) / 36) * f, 0);

// ───────────────────────── four halls, four characters ─────────────────────────
/** Every hall has machines with pictures of its own, plays its own way at first and takes stakes of its own size. */
/** `least`: the smallest stake of the hall as a share of the limit of the table. The promenade takes any small change. */
export const HALL_STAKES = [{ limit: 0.8, least: 0 }, { limit: 1, least: 0.02 }, { limit: 1.15, least: 0.04 }, { limit: 1.3, least: 0.06 }] as const;
/** One table in every hall is laid out in gold: twice the limit, but nobody sits down for small change. */
export const VIP = { limit: 2, least: 0.1 };
export const HALL_WAY: Partial<Record<GameId, number>>[] = [{ slots: 2, helm: 2 }, {}, { chests: 1, blackjack: 1, craps: 1 }, { slots: 1, helm: 1, plinko: 1, cannon: 1, crossing: 1, blackjack: 2, chests: 2, tower: 1, keno: 1, dice: 2 }];
export const firstWay = (g: GameId, hall: number) => { const w = HALL_WAY[hall]?.[g] ?? 0; return waysOf(g, hall).includes(w) ? w : 0; };
