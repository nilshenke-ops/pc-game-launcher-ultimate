// The texts of the current language and everything that turns numbers into words.
import {
  ALLIN, BACCARAT, BLACKJACK, BOILER, CANNON, CHESTS, CRABS, CRAPS, CROSSING, crossingFactor, DEPTH, DICE, EVENTS, HELM, ITEMS, KENO, MARKS, MINES, PLINKO, POKER, ROULETTE, ROULETTE_OUTSIDE, SLOTS, TOWER, towerFactor, UPGRADES,
  type GameId, type OfferId, type TaskId,
} from "../../shared/balance";
import { GAME_WINS, questById, type FeatId, type OtherFeat } from "../../shared/quests";
import { REWARDS } from "../../shared/rewards";
import type { TaskState } from "../../shared/protocol";
import { de, type Texts } from "./de";
import { loadFonts } from "./fonts";

export type { Texts };
/** Every language with its own name and the tag for numbers and dates. */
export const LANGUAGES = [["de", "Deutsch", "de-DE"], ["en", "English", "en-GB"], ["fr", "Français", "fr-FR"], ["it", "Italiano", "it-IT"], ["es", "Español (España)", "es-ES"], ["es-419", "Español (Latinoamérica)", "es-419"], ["pt-BR", "Português (Brasil)", "pt-BR"], ["pl", "Polski", "pl-PL"], ["tr", "Türkçe", "tr-TR"], ["uk", "Українська", "uk-UA"], ["ru", "Русский", "ru-RU"], ["ja", "日本語", "ja-JP"], ["ko", "한국어", "ko-KR"], ["zh-Hans", "简体中文", "zh-CN"]] as const;
export type Language = (typeof LANGUAGES)[number][0];
export const isLanguage = (l: unknown): l is Language => LANGUAGES.some(([id]) => id === l);
/** Live binding: always the chosen language. */
export let T: Texts = de;
export let language: Language = "de";
/** What stands between a number and the percent sign: an unbreakable gap (50 %) or nothing (50%) */
let gap = "\u00a0";
let nf = new Intl.NumberFormat("de-DE");
const tag = () => LANGUAGES.find(([id]) => id === language)![2];
export const locale = tag;
/** French sets a narrow gap before ? ! : ; and inside the quotation marks; it must never break there. */
function french<X>(x: X): X {
  if (typeof x === "string") return x.replace(/ ([?!;»])/g, "\u202f$1").replace(/ :/g, "\u00a0:").replace(/« /g, "«\u202f") as X;
  if (Array.isArray(x)) return x.map(french) as X;
  return x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, french(v)])) as X : x;
}
const LOAD: Record<Language, () => Promise<Texts>> = {
  de: async () => de,
  en: async () => (await import("./en")).en,
  fr: async () => french((await import("./fr")).fr),
  it: async () => (await import("./it")).it,
  es: async () => (await import("./es")).es,
  "es-419": async () => (await import("./es-419")).es419,
  "pt-BR": async () => (await import("./pt-BR")).ptBR,
  pl: async () => (await import("./pl")).pl,
  tr: async () => (await import("./tr")).tr,
  uk: async () => (await import("./uk")).uk,
  ru: async () => (await import("./ru")).ru,
  ja: async () => (await import("./ja")).ja,
  ko: async () => (await import("./ko")).ko,
  "zh-Hans": async () => (await import("./zh-Hans")).zhHans,
};
export const loadTexts = (l: Language): Promise<Texts> => LOAD[l]();
export async function useTexts(l: Language): Promise<void> {
  const [next] = await Promise.all([loadTexts(l), loadFonts(l)]);
  T = next; language = l; nf = new Intl.NumberFormat(tag());
  gap = /\s%/.test((0.5).toLocaleString(tag(), { style: "percent" })) ? "\u00a0" : "";
}

/** Fills {placeholders}. Values are plain text and rendered by React, so nothing can inject markup. */
export function fmt(text: string, p: Record<string, string | number> = {}): string {
  return text.replace(/ %/g, `${gap}%`).replace(/\{(\w+)\}(\.?)/g, (_, k: string, dot: string) => {
    const v = p[k] === undefined ? "" : typeof p[k] === "number" ? money(p[k] as number) : String(p[k]);
    return dot && v.endsWith(".") ? v : v + dot; // "5 Mio." closes the sentence on its own
  });
}
const num = (n: number, max: number, min = 0) => n.toLocaleString(tag(), { maximumFractionDigits: max, minimumFractionDigits: min });
/** Big amounts are cut (never rounded up), so "enough" on the screen is always enough. */
export function money(n: number | bigint): string {
  if (typeof n === "bigint") {
    if (n <= 9_000_000_000_000_000n && n >= -9_000_000_000_000_000n) return money(Number(n));
    // digits, not decimals: nothing is rounded, the rest is simply not shown
    const d = String(n < 0n ? -n : n), sign = n < 0n ? "−" : "";
    if (d.length <= 18) return `${sign}${num(Number(d.slice(0, -15)), 0)} ${T.units.quadrillion}`;
    return `${sign}${num(Number(`${d[0]}.${d.slice(1, 3)}`), 2)} × 10${[...String(d.length - 1)].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("")}`;
  }
  const a = Math.abs(n);
  if (a < 1e6) return nf.format(n);
  const [d, u] = a < 1e9 ? [1e6, T.units.million] : a < 1e12 ? [1e9, T.units.billion] : a < 1e15 ? [1e12, T.units.trillion] : [1e15, T.units.quadrillion];
  const v = n / d, k = Math.abs(v) < 10 ? 100 : Math.abs(v) < 100 ? 10 : 1;
  return `${num(Math.trunc(v * k + (v < 0 ? -1e-9 : 1e-9)) / k, 2)} ${u}`;
}
/** What lies in the till, all of it. */
export const till = (s: { money: number; bank?: string }) => money(s.bank ? BigInt(s.bank) : s.money);
export const factor = (n: number) => num(n, 2, Number.isInteger(n) && n >= 10 ? 0 : 2);
/** ×2,1 instead of ×2,10 for the fixed payouts. */
export const short = (n: number) => num(n, 2);
/** The sign stands where the language wants it: 50 %, 50%, %50. */
export const percent = (n: number) => n.toLocaleString(tag(), { style: "percent", maximumFractionDigits: n < 0.01 ? 2 : 1 });
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export const gameName = (g?: string) => (g ? T.games[g as GameId]?.[0] ?? "" : "");
export const thing = (id: string): [string, string] => { const x = T.items[id as OfferId]; return x ? [x[0], fmt(x[1], itemNumbers())] : ["", ""]; };
const itemNumbers = (): Record<string, string> => ({
  grate: percent(ITEMS.grateMaxRatio), pump: `${ITEMS.pumpSeconds}`, police: percent(ITEMS.policeRefund), hook: percent(ITEMS.hookBonus), lock: `${ITEMS.lockSeconds}`, lockRatio: percent(ITEMS.lockRatio), mega: `${ITEMS.megaphoneSeconds}`, glove: `${ITEMS.gloveRange}`, boots: `${ITEMS.bootsSeconds}`, bell: `${ITEMS.bellSeconds}`, bubble: `${ITEMS.bubbleSeconds}`,
  tooth: "1/3", eel: percent(ITEMS.eelBonus), eelMax: `${ITEMS.eelMax}`, fizz: `${ITEMS.fizzSeconds}`, fizzBonus: percent(ITEMS.fizzBonus), harpoon: percent(ITEMS.harpoonShare), camera: percent(ITEMS.cameraBonus), mic: `${ITEMS.micSeconds}`, micBonus: percent(ITEMS.micBonus), micRange: `${ITEMS.micRange}`, hour: `${ITEMS.hourglassSeconds}`, figure: `${ITEMS.figureSeconds}`, figureRange: `${ITEMS.figureRange}`, rat: `${ITEMS.ratSeconds}`,
  amp: percent(UPGRADES.amp), hubris: percent(UPGRADES.hubris), insure: percent(UPGRADES.insure), luckyMin: percent(UPGRADES.luckyMin), lucky: percent(UPGRADES.luckyChance), luckyMax: `${UPGRADES.luckyMax}`,
});
export function questText(id: string): [string, string] {
  const q = questById(id), x = T.quests[id];
  if (!q || !x) return ["", ""];
  return [x[0], fmt(x[1], { goal: `${q.goal}`, share: percent(q.share ?? 0), factor: short(q.factor ?? 0) })];
}
export const featText = (id: FeatId): [string, string] => (id.startsWith("quest:") ? questText(id.slice(6)) : id.startsWith("game:") ? [fmt(T.medals.master, { game: T.games[id.slice(5) as GameId][0] }), fmt(T.medals.masterText, { n: GAME_WINS })] : T.feats[id as OtherFeat] ?? ["", ""]);
export const day = (at: number) => new Date(at).toLocaleDateString(tag());
/** "deck:x:room" from the server becomes "Palmenhof, Oberdeck". */
export function taskText(t: Pick<TaskState, "id"> & Partial<TaskState>): string {
  const [deck, , room] = (t.at ?? "").split(":");
  return fmt(T.tasks[t.id as TaskId] ?? "", { goal: `${t.goal ?? 2}`, room: T.rooms[room] ?? "…", deck: T.decks[Number(deck)] ?? "" });
}
export const pickName = (g: GameId, pick: number): string =>
  g === "roulette" ? (pick <= 36 ? `${pick}` : T.outside[ROULETTE_OUTSIDE[pick - 37]] ?? "") : g === "depth" ? percent(pick / 100) : g === "mines" ? fmt(T.table.mines, { n: pick }) : g === "plinko" ? fmt(T.table.balls, { n: pick }) : T.picks[g]?.[pick] ?? "";
export const taskReward = () => fmt(T.phases.taskReward, { n: MARKS.task });
export const happyBonus = () => percent(EVENTS.happyBonus);

/** What each choice pays, for the buttons. */
export const PICK_PAYS: Partial<Record<GameId, number[]>> = { cannon: [CANNON.coralFactor, CANNON.petrolFactor, CANNON.pearlFactor], crabs: CRABS.factors, dice: [DICE.sideFactor, DICE.sideFactor, DICE.exactFactor], baccarat: [BACCARAT.crew, BACCARAT.kraken, BACCARAT.tie] };

function choose(n: number, k: number) { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; }
/** Chance that `count` dice show exactly `sum`. */
function diceChance(count: number, test: (sum: number) => boolean): number {
  let d = [1];
  for (let i = 0; i < count; i++) { const n = new Array<number>(d.length + 6).fill(0); d.forEach((p, s) => { for (let f = 1; f <= 6; f++) n[s + f] += p / 6; }); d = n; }
  return d.reduce((a, p, s) => a + (test(s) ? p : 0), 0);
}
const p1 = (v: number) => num(v * 100, v < 0.01 ? 2 : 1);

/** The real chances of a table, computed from the same numbers the server plays with. */
export function odds(g: GameId): string[] {
  const o = T.odds, c = (what: string, p: number, f: number) => fmt(o.chance, { what, p: p1(p), f: short(f) }), pays = (what: string, f: number) => fmt(o.pays, { what, f: short(f) }), back = (v: number) => fmt(o.back, { p: p1(v) });
  switch (g) {
    case "boiler": return [...[2, 5, 20].map((f) => fmt(o.boiler2, { f: short(f), p: p1(BOILER.edge / f) })), fmt(o.boilerCap, { f: short(BOILER.cap) }), back(BOILER.edge)];
    case "cannon": { const n = CANNON.coral + CANNON.petrol + CANNON.pearl; return [CANNON.coral, CANNON.petrol, CANNON.pearl].map((k, i) => c(T.picks.cannon![i], k / n, PICK_PAYS.cannon![i])); }
    case "slots": return [...SLOTS.table.slice(1).map(([p, f], i) => c(fmt(o.three, { what: T.symbols[i] }), p, f)), fmt(o.nothing, { p: p1(SLOTS.table[0][0]) }), back(SLOTS.table.reduce((a, [p, f]) => a + p * f, 0))];
    case "crabs": return CRABS.chances.map((p, i) => c(T.picks.crabs![i], p, CRABS.factors[i]));
    case "allin": return [c(o.win, ALLIN.chance, ALLIN.factor), o.once, o.allinMiss];
    case "dice": { const m = DICE.middle, s = diceChance(DICE.count, (x) => x < m); return [c(T.picks.dice![0], s, DICE.sideFactor), c(T.picks.dice![1], s, DICE.sideFactor), c(T.picks.dice![2], 1 - 2 * s, DICE.exactFactor)]; }
    case "chests": return [...CHESTS.factors.map((f, i) => c(fmt(o.chest, { n: i + 1 }), (CHESTS.count - 1 - i) / CHESTS.count, f)), o.chestFish];
    case "blackjack": return [pays(o.bjWin, BLACKJACK.win), pays(o.bj, BLACKJACK.natural), o.push, o.bjDraw, o.bjDouble, fmt(o.backMind, { p: p1(BLACKJACK.measured) })];
    case "roulette": return [c(o.half, 18 / ROULETTE.fields, ROULETTE.half), c(o.third, 12 / ROULETTE.fields, ROULETTE.third), c(o.number, 1 / ROULETTE.fields, ROULETTE.number), back((18 / ROULETTE.fields) * ROULETTE.half)];
    case "helm": return [...[...new Set(HELM.fields)].sort((a, b) => b - a).map((f) => fmt(o.helm, { f: short(f), n: HELM.fields.filter((x) => x === f).length })), back(HELM.fields.reduce((a, b) => a + b, 0) / HELM.fields.length)];
    case "baccarat": return [c(T.picks.baccarat![0], BACCARAT.chances[0], BACCARAT.crew), c(T.picks.baccarat![1], BACCARAT.chances[1], BACCARAT.kraken), c(T.picks.baccarat![2], BACCARAT.chances[2], BACCARAT.tie), o.tieBack];
    case "poker": return [...POKER_ROWS(), fmt(o.backMind, { p: p1(POKER.measured) })];
    case "crossing": return [fmt(o.lane, { p: p1(CROSSING.chance) }), ...[1, 3, 5, CROSSING.lanes].map((n) => c(fmt(o.laneAt, { n }), CROSSING.chance ** n, crossingFactor(n))), back(CROSSING.edge)];
    case "keno": { const all = choose(KENO.fields, KENO.open), hit = (k: number) => (choose(KENO.choose, k) * choose(KENO.fields - KENO.choose, KENO.open - k)) / all; return [...[2, 3, 4, 5].map((k) => c(fmt(o.kenoHit, { n: k }), hit(k), KENO.pays[k])), back([2, 3, 4, 5].reduce((a, k) => a + hit(k) * KENO.pays[k], 0))]; }
    case "tower": return [fmt(o.level, { p: p1(1 - 1 / TOWER.doors) }), ...[1, 3, 5, TOWER.levels].map((n) => c(fmt(o.levelAt, { n }), (1 - 1 / TOWER.doors) ** n, towerFactor(n))), back(TOWER.edge)];
    case "plinko": { const half = PLINKO.pays.slice(0, 7); return [fmt(o.pot, { list: half.map((f) => `×${short(f)}`).join(", ") }), ...[0, 1, 2].map((k) => c(`×${short(PLINKO.pays[k])}`, (2 * choose(PLINKO.rows, k)) / 2 ** PLINKO.rows, PLINKO.pays[k])), back(PLINKO.pays.reduce((a, f, k) => a + (f * choose(PLINKO.rows, k)) / 2 ** PLINKO.rows, 0))]; }
    case "depth": return [fmt(o.depth, { e: short(DEPTH.edge) }), fmt(o.depthRange, { a: `${DEPTH.min}`, b: `${DEPTH.max}` }), back(DEPTH.edge)];
    case "craps": return [fmt(o.crapsWin, { p: p1(CRAPS.chance) }), pays(o.win, CRAPS.factor), back(CRAPS.chance * CRAPS.factor)];
    case "mines": return [o.mineFormula, fmt(o.mineCap, { f: short(MINES.cap) }), back(MINES.edge)];
  }
}
const POKER_ROWS = () => POKER.pays.map((f, i) => [f, i]).slice(1).reverse().map(([f, i]) => fmt(T.odds.pays, { what: T.pokerHands[i], f: short(f) }));

/** What a feat gives, by name. */
export const rewardText = (id: FeatId): string => { const r = REWARDS[id]; return r ? T.clothes[r[0]][r[1]] : ""; };
