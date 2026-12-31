// The work the shops of the town have on their boards: a few shops a day, the crew does one of them, with one try. Pure data for server and client.
import { CLOTHES, ERRAND, ITEM_IDS, MARKS, PRICES, type ClothKind, type ItemId } from "./balance";
import { CITY_HOUSES, CLOCK, counterOf, GAZEBO, SHOP_IDS, type ShopId } from "./city";
import { HARBOUR, HOUSES } from "./level";
import type { Ware } from "./protocol";

/** the id of the parcel among the loose things */
export const PARCEL = "parcel";
export type Spot = { x: number; z: number };
/** carry = a parcel to one place, round = to three in turn, fragile = it must never touch the ground, run = past the places against the clock,
 *  find = pick up what was lost, tour = ring at the shops in turn, recall = the same from memory */
export const WORK = ["carry", "tour", "round", "run", "find", "recall", "fragile"] as const;
export type Work = (typeof WORK)[number];
export const STARS: Record<Work, 1 | 2 | 3> = { carry: 1, tour: 1, round: 2, run: 2, find: 2, recall: 3, fragile: 3 };

const front = (h: { x0: number; x1: number; z1: number }): Spot => ({ x: (h.x0 + h.x1) / 2, z: h.z1 + 1.3 });
/** Everywhere a job can send you. The names are in the texts. */
export const PLACES = {
  ...(Object.fromEntries(SHOP_IDS.map((id) => [id, front(CITY_HOUSES.find((h) => h.id === id)!)])) as Record<ShopId, Spot>),
  office: front(HOUSES[0]), press: front(HOUSES[3]), lighthouse: { x: HARBOUR.lighthouse.x, z: HARBOUR.lighthouse.z + 2.9 }, jetty: { x: HARBOUR.fishing.x, z: HARBOUR.fishing.z - 1.2 },
  clock: { x: CLOCK.x, z: CLOCK.z + 2.4 }, gazebo: { x: GAZEBO.x, z: GAZEBO.z },
} satisfies Record<string, Spot>;
export type PlaceId = keyof typeof PLACES;
export const PLACE_IDS = Object.keys(PLACES) as PlaceId[];
/** Bells one can ring: the four things in the old houses, then the counters of the shops in the order of SHOP_IDS. */
export const TOUCH: readonly Spot[] = [...HARBOUR.touch, ...SHOP_IDS.map((id) => { const c = counterOf(CITY_HOUSES.find((h) => h.id === id)!); return { x: c.x + 1.05, z: c.z }; })];
export const bellOf = (id: ShopId) => 4 + SHOP_IDS.indexOf(id);
/** Where lost things may lie. */
export const HIDES: readonly Spot[] = [[-39, 13.5], [-23, 13], [-36.6, -2.6], [-21.4, -8], [-42.4, -19], [-22, -17], [-8, -19], [8.4, -18.6], [21.8, -16], [42.4, -18], [23, -10.6], [22.4, 0], [40, 14], [32.4, 11], [11.4, -30], [22.6, -30], [-42.3, -36], [-28.4, -46], [-14, -39], [11.6, -47], [25, -46], [40.6, -40], [-22.4, -30], [34.4, -37.6], [-41, -54.6], [-17.6, -74.6], [41, -55.6], [24.6, -72], [-31.6, -64.2], [9.6, -69]].map(([x, z]) => ({ x, z }));

export type Reward = { k: "marks"; n: number } | { k: "cloth"; kind: ClothKind; i: number } | { k: "items"; ids: ItemId[] } | { k: "food"; food: "croissant" | "cone" | "fishbun" | "bowl" };
export interface JobOffer { shop: ShopId; work: Work; stars: 1 | 2 | 3; seconds: number; pay: Reward[]; /** where to, in turn */ places: PlaceId[]; /** things to find: numbers of HIDES */ hides: number[] }
export interface ErrandState { /** what is on the boards today */ offers: JobOffer[]; /** the shop whose job was taken */ id?: ShopId; state: "open" | "run" | "done" | "failed"; until: number; /** when it began */ from: number; /** places already done */ step: number; /** lost things not found yet */ left: number[] }
export const running = (e?: ErrandState): JobOffer | undefined => (e?.id ? e.offers.find((o) => o.shop === e.id) : undefined);
/** Where the running job wants somebody next; from memory means from memory. */
export function errandTarget(e: ErrandState): Spot | null {
  const o = running(e); if (!o || e.state !== "run" || o.work === "recall" || o.work === "find") return null;
  const id = o.places[Math.min(e.step, o.places.length - 1)]; return o.work === "tour" ? TOUCH[bellOf(id as ShopId)] : PLACES[id];
}

const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.z - b.z);
/** Seconds for a way: speed in metres a second as the crow flies, so that the streets cost something. */
const PACE: Record<Work, [speed: number, extra: number]> = { carry: [2.6, 14], tour: [2.9, 14], round: [3.1, 11], run: [4, 5], find: [3, 53], recall: [3.2, 16], fragile: [3.2, 9] };
const COUNT: Record<Work, number> = { carry: 1, tour: 3, round: 3, run: 5, find: 5, recall: 4, fragile: 2 };
/** Everything a piece of clothing of this price class can be: one star up to 5 marks, two up to 11, three above. */
export function clothesFor(stars: 1 | 2 | 3, kinds?: ClothKind[]): { kind: ClothKind; i: number }[] {
  return (Object.keys(CLOTHES) as ClothKind[]).filter((k) => !kinds || kinds.includes(k)).flatMap((kind) => (CLOTHES[kind] as readonly (readonly [string, number])[]).flatMap(([, price], i) => ((stars === 1 ? price > 0 && price <= 5 : stars === 2 ? price > 5 && price <= 11 : price > 11) ? [{ kind, i }] : [])));
}
/** Items a job or the workshop can give at this stage of the trip. */
export const itemsFor = (section: number) => ITEM_IDS.filter((id) => PRICES[id][section] > 0);
/** What the windows show today; cheaper than elsewhere. */
export function dealWares(section: number, int: (n: number) => number): Ware[] {
  const priceOf = (c: { kind: ClothKind; i: number }) => Math.max(1, Math.round((CLOTHES[c.kind][c.i] as readonly [string, number])[1] * 0.6));
  const flowers = (["top", "wear", "trinket", "back"] as ClothKind[]).flatMap((kind) => (CLOTHES[kind] as readonly (readonly [string, number])[]).flatMap(([id], i) => (["flower", "flowers", "straw", "mushroom", "sail"].includes(id) ? [{ kind, i }] : [])));
  const sewn = ([1, 2, 3] as const).flatMap((s) => clothesFor(s, ["top", "wear", "gear"])), a = flowers[int(flowers.length)], b = sewn[int(sewn.length)], items = itemsFor(section), item = items[int(items.length)];
  return [{ shop: "florist", price: priceOf(a), cloth: a }, { shop: "tailor", price: priceOf(b), cloth: b }, { shop: "workshop", price: Math.max(1, Math.round(PRICES[item][section] * 0.75)), item }];
}
export function dealJobs(section: number, before: readonly ShopId[], int: (n: number) => number): JobOffer[] {
  const pool = SHOP_IDS.filter((id) => !before.includes(id)), pick = <T>(l: T[]): T => l.splice(int(l.length), 1)[0], works: Work[] = [], kinds: Reward["k"][] = [];
  return Array.from({ length: Math.min(ERRAND.options, pool.length) }, () => {
    if (!works.length) works.push(...WORK); if (!kinds.length) kinds.push("marks", "cloth", "items", "food");
    const shop = pick(pool), work = pick(works), stars = STARS[work], near = work === "tour" || work === "recall", n = COUNT[work];
    const ways = (near ? [...SHOP_IDS] : [...PLACE_IDS]).filter((id) => id !== shop && (n > 1 || far(PLACES[id], PLACES[shop]) > 28)) as PlaceId[], places = work === "find" ? [] : Array.from({ length: n }, () => pick(ways));
    const all = HIDES.map((_, i) => i), hides = work === "find" ? Array.from({ length: n }, () => pick(all)) : [];
    let way = 0, at = PLACES[shop]; for (const id of places) { way += far(at, PLACES[id]); at = PLACES[id]; } if (hides.length) way = 110;
    let k = pick(kinds); if (k === "food" && stars > 1) k = stars === 3 ? "cloth" : "items"; // a meal is for the easy ones
    const pay: Reward[] = [], marks = MARKS.quest[section], cloth = clothesFor(stars), items = itemsFor(section);
    if (k === "marks") pay.push({ k, n: marks[stars - 1] }); else if (k === "cloth") pay.push({ k, ...cloth[int(cloth.length)] });
    else if (k === "items") pay.push({ k, ids: Array.from({ length: stars === 3 ? 2 : 1 }, () => items[int(items.length)]) }); else pay.push({ k, food: (["croissant", "cone", "fishbun", "bowl"] as const)[int(4)] });
    if (stars > 1 && k !== "marks") pay.push({ k: "marks", n: Math.round(marks[0] / (stars === 3 ? 1 : 2)) }); // the harder ones pay twice
    return { shop, work, stars, seconds: Math.max(25, Math.round(way / PACE[work][0] + PACE[work][1])), pay, places, hides };
  });
}
