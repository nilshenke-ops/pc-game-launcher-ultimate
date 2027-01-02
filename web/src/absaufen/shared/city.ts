import { SPORT_SPOTS } from "./sport";
import { PARK_BENCHES, PARK_LAMPS } from "./park";
import { CABLE, CAROUSEL, TOWER, WHEEL } from "./rides";
// The town around the harbour quarter: which house stands where, what it sells, where the beds are. Pure numbers for server and client.
/** The whole town: 88 metres wide, from the quay in the south over the fair to the park with the big rides in the north. */
export const CITY = { x: 44, north: -222, south: 20 } as const;
export const SHOP_IDS = ["bakery", "florist", "ice", "grill", "post", "tailor", "hotel", "noodles", "gym", "music", "toys", "workshop", "cinema", "candy", "books"] as const;
export type ShopId = (typeof SHOP_IDS)[number];
/** A house one can walk into; its door is in the south. `top` = height of the roof, above the shop there are flats. */
export interface CityHouse { id: ShopId | "home" | "bets" | "duel"; x0: number; x1: number; z0: number; z1: number; h: number; top: number; door: number; wall: string; roof: string; /** middle of the counter along x */ cx: number; /** the way it is built, see storeys() and upperHouse() */ style: 0 | 1 | 2 | 3 | 4 | 5 | 6 }
const house = (id: CityHouse["id"], x0: number, x1: number, z1: number, depth: number, top: number, wall: string, roof: string, style: CityHouse["style"], more: Partial<CityHouse> = {}): CityHouse =>
  ({ id, x0, x1, z0: z1 - depth, z1, h: 3.2, top, door: 2.8, wall, roof, cx: (x0 + x1) / 2, style, ...more });
export const CITY_HOUSES: readonly CityHouse[] = [
  // along the quay street
  house("bakery", -41, -33.2, -6.4, 5.6, 6.6, "#D98A4E", "#8A4A35", 4), house("florist", -31.2, -23.6, -6.4, 5.6, 5.9, "#6FA067", "#3F6B52", 1),
  house("ice", 23.6, 31.2, -6.4, 5.6, 5.9, "#E79BB4", "#4F8F9A", 2), house("grill", 33.2, 41, -6.4, 5.6, 6.6, "#3E7FA3", "#B23A48", 6),
  // the middle street
  house("post", -41, -33, -26.5, 6, 7.2, "#D9A441", "#39506E", 3), house("tailor", -30.8, -23.6, -26.5, 6, 6.2, "#8A5AA8", "#4A2F62", 0),
  house("hotel", -9.4, 9.4, -26.5, 8.6, 10.4, "#C9574A", "#2F4A66", 3, { door: 3.6, cx: -5.2 }), house("duel", -21, -12.6, -26.5, 6.5, 7.4, "#A8433A", "#3A2A4E", 3, { cx: -15.2 }), house("bets", 35.4, 42.6, -26.5, 6, 6.6, "#2F7F79", "#8A5232", 1), house("noodles", 13, 20.6, -26.5, 6, 6.6, "#B23A48", "#3B3350", 5), house("home", 24.4, 33.6, -26.5, 6, 6.2, "#4F9A8C", "#8A4A35", 6),
  // the north street
  house("gym", -40, -30.4, -42.5, 6.4, 6.6, "#5B6F9E", "#2C3E55", 2), house("music", -26.6, -18.8, -42.5, 6.4, 7.2, "#7B3F6B", "#C58A50", 4),
  house("toys", 14.4, 22, -42.5, 6.4, 6.2, "#F0B84C", "#B23A48", 2), house("workshop", 27.4, 37, -42.5, 6.4, 6.6, "#8E7A6B", "#3F6B7A", 5),
  // at the fair
  house("cinema", -9, 9, -78, 6.2, 8.8, "#27497A", "#B23A48", 3, { door: 3.6 }), house("candy", -21.8, -13.4, -78, 6, 6.2, "#F4A0C0", "#8C5BB5", 2), house("books", 13.4, 21.8, -78, 6, 6.6, "#6B4A3A", "#2F5A5E", 4),
];
export const cityHouse = (id: CityHouse["id"]) => CITY_HOUSES.find((h) => h.id === id)!;
/** The counter of a shop, and where one stands in front of it. */
export const counterOf = (h: CityHouse) => ({ x: h.cx, z: h.z0 + 2 });
export const standAt = (h: CityHouse) => ({ x: h.cx, z: h.z0 + 3 });
/** The little board beside the door with the work of the day. */
export const boardOf = (h: CityHouse) => ({ x: h.x0 + 0.75, z: h.z1 + 0.75 });
/** Inside a shop or right in front of it. */
export const shopAt = (x: number, z: number): CityHouse | undefined => CITY_HOUSES.find((h) => x > h.x0 - 0.8 && x < h.x1 + 0.8 && z > h.z0 && z < h.z1 + 2.6);

/** Tubs with a hedge, letter boxes, bins, bicycles, handcarts: [kind, x, z, turn]. */
export const STREET: readonly (readonly ["tub" | "post" | "bin" | "bike" | "cart" | "crates" | "hydrant" | "stand", number, number, number])[] = [
  ["tub", -34.5, -13.9, 0], ["tub", -27.4, -13.9, 0], ["tub", 27.4, -13.9, 0], ["tub", 34.5, -13.9, 0], ["tub", -4.4, -24.8, 0], ["tub", 4.4, -24.8, 0], ["tub", -16, -35.6, 0], ["tub", 16, -35.6, 0], ["tub", -34, -35.4, 0], ["tub", 31, -35.4, 0], ["tub", -5.6, -44.6, 0], ["tub", 5.6, -44.6, 0],
  ["post", -42.2, -24.8, 0.4], ["post", 19.9, -24.6, 0], ["post", -28.4, -41.4, 0], ["bin", -20.6, -24.4, 0], ["bin", 10.2, -24.6, 0], ["bin", 23.4, -41.6, 0], ["bin", -22.6, -5.7, 0], ["bin", 31.6, -4.9, 0], ["hydrant", -32, -15.2, 0], ["hydrant", 32, -15.2, 0], ["hydrant", -10, -42, 0],
  ["bike", -33.6, -25.4, 0.2], ["bike", 18.65, -25.4, 0], ["bike", -17.6, -42, 0.1], ["bike", 39.8, -41.6, 0.4], ["bike", 32, -5.2, 0.2], ["cart", 34.6, -24.6, 0.5], ["cart", 24.6, -41.6, -0.3], ["cart", -42.6, -5, 1.2],
  ["crates", -39.6, -12.9, 0], ["crates", 29.8, -12.9, 0], ["crates", -39.4, -33.9, 0], ["crates", 30.6, -33.4, 0], ["crates", -6.6, -36, 0], ["stand", 12, -25.4, 0], ["stand", -31, -41.4, 0],
  ["stand", -9.4, -54.6, 0], ["stand", 9.4, -54.6, 0], ["tub", -6.6, -70.4, 0], ["tub", 6.6, -70.4, 0], ["cart", 12.6, -58.4, 0.4], ["bin", -11, -73.4, 0], ["bin", 11, -73.4, 0], ["crates", 34.6, -58, 0], ["post", 34.6, -74.6, 0], ["tub", -33.6, -72.4, 0],
];
const STREET_SIZE = { tub: [0.85, 0.35, 0.85], post: [0.28, 0.28, 1.3], bin: [0.26, 0.26, 0.8], bike: [0.75, 0.25, 0.9], cart: [0.7, 0.6, 0.8], crates: [0.75, 0.42, 0.7], hydrant: [0.2, 0.2, 0.7], stand: [0.7, 0.5, 1.1] } as const;
/** The masts of the rides and the cable car. */
export const MASTS: readonly (readonly [number, number, number, number, number])[] = [[TOWER.x - 0.35, TOWER.x + 0.35, TOWER.z - 0.35, TOWER.z + 0.35, 18], [CAROUSEL.x - 0.8, CAROUSEL.x + 0.8, CAROUSEL.z - 0.8, CAROUSEL.z + 0.8, 5], ...[-1, 1].flatMap((s) => [-1, 1].map((q) => [WHEEL.x + s * 3.6 - 0.2, WHEEL.x + s * 3.6 + 0.2, WHEEL.z + q * 1.5 - 0.2, WHEEL.z + q * 1.5 + 0.2, 3] as const)), ...[-6.2, 6.2].map((x) => [x - 0.35, x + 0.35, -52.35, -51.65, 5] as const), ...[-6.6, -34].map((z) => [CABLE.x - 0.2, CABLE.x + 0.2, z - 0.2, z + 0.2, 14] as const)];
/** Solid things in the open: [x0, x1, z0, z1, height]. The first ones are blocks of flats that nobody enters. */
export const FLATS = [[-42.6, -31, -84, -77.4, 8.4], [31, 42.6, -84, -77.4, 7.6], [-43, -36.4, -72, -58, 6.8], [37, 43, -73, -59, 8]] as const;
/** Houses that exist only once; nobody lives there who opens, but one can walk around them. `turn` = where the door looks. */
export interface Landmark { id: "observatory" | "windmill" | "boathouse" | "smokehouse" | "shell" | "greenhouse" | "lookout"; x: number; z: number; w: number; d: number; h: number; turn: number }
export const LANDMARKS: readonly Landmark[] = [
  { id: "observatory", x: -14, z: -46.4, w: 5.6, d: 4.4, h: 6.6, turn: 0 }, { id: "windmill", x: 40.8, z: -46.4, w: 4, d: 4, h: 7.6, turn: 0 },
  { id: "boathouse", x: -38.6, z: 17.6, w: 4.6, d: 3, h: 3.7, turn: Math.PI }, { id: "smokehouse", x: -25.4, z: 17.6, w: 4, d: 3, h: 4, turn: Math.PI }, { id: "lookout", x: 22.6, z: 17.6, w: 2.6, d: 2.6, h: 6, turn: Math.PI },
  { id: "shell", x: 35, z: 17.4, w: 3.6, d: 3.4, h: 4.6, turn: Math.PI }, { id: "greenhouse", x: 40.8, z: 17.6, w: 4, d: 3, h: 3.8, turn: Math.PI },
];
export const CLOCK = { x: 0, z: -45.5 } as const, POND = { x: -34.5, z: 5.5, r: 2.6 } as const, GAZEBO = { x: -26, z: 9.4 } as const;
export const STALLS = [[25.5, 2.2], [30.5, 2.2], [35.5, 2.2]] as const;
export const TREES = [[-40.6, 0.4], [-29.4, 1.2], [-40.8, 10.6], [-30, 12.6], [-23.4, 2.6], [22.8, 9.6], [41.2, 0.6], [41, 11.4], [-19.9, -24.3], [13.4, -23.6], [-11.4, -23.6], [25.6, -23.4], [-9, -44.6], [9.4, -44.6], [-18, -42.9], [-34, -55.4], [-13, -56], [12.6, -66], [-12.6, -68], [34, -55.4], [-29, -75.4], [29.6, -73]] as const;
export const SOLIDS: readonly (readonly [number, number, number, number, number])[] = [
  ...FLATS, ...MASTS, ...LANDMARKS.map((l) => [l.x - l.w / 2, l.x + l.w / 2, l.z - l.d / 2, l.z + l.d / 2, l.h] as const), ...STREET.map(([k, x, z]) => { const [a, b, h] = STREET_SIZE[k]; return [x - a, x + a, z - b, z + b, h] as const; }), [CLOCK.x - 1.3, CLOCK.x + 1.3, CLOCK.z - 1.3, CLOCK.z + 1.3, 11], [POND.x - 2.3, POND.x + 2.3, POND.z - 2.3, POND.z + 2.3, 0.5],
  ...STALLS.map(([x, z]) => [x - 1.5, x + 1.5, z - 0.6, z + 0.6, 1] as const), ...TREES.map(([x, z]) => [x - 0.3, x + 0.3, z - 0.3, z + 0.3, 3] as const),
  ...[[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]].map(([a, b]) => [GAZEBO.x + a - 0.1, GAZEBO.x + a + 0.1, GAZEBO.z + b - 0.1, GAZEBO.z + b + 0.1, 2.6] as const),
];
/** Benches, chairs and lamps: [model, x, z, turn]. */
export const CITY_DECOR: readonly (readonly [string, number, number, number])[] = [
  ["bench", -37, 1.4, 0], ["bench", -32, 1.4, 0], ["bench", -38.4, 5.5, Math.PI / 2], ["bench", -34.5, 9.4, Math.PI], ["bench", -4.6, -41.4, Math.PI], ["bench", 4.6, -41.4, Math.PI], ["bench", -20.4, -25.4, 0],
  // the open-air tables of the food places
  ...([[26, 6.6], [30, 6.6], [34, 6.6], [38, 6.6]] as const).flatMap(([x, z]) => [["side_table", x, z, 0], ["x_cork", x - 1.05, z, Math.PI / 2], ["x_cork", x + 1.05, z, -Math.PI / 2]] as const), ["parasol", 28, 6.6, 0], ["parasol", 36, 6.6, 0],
  ["armchair", 0.4, -27.9, Math.PI], ["armchair", -1.9, -27.9, Math.PI], ["trampoline", -37.6, -45.2, 0], ["bench", -5.6, -73, 0], ["bench", 5.6, -73, 0], ["bench", -20, -56.6, Math.PI], ["bench", 24.6, -58.4, Math.PI / 2],
  ...([[-33.9, -5], [-24.3, -5], [-20.6, -5], [20.8, -5], [30.4, -5], [40.2, -5], [-41.8, -14], [-27, -14], [27, -14], [41.8, -14], [-32, -24.6], [-10.6, -20.4], [10.6, -20.4], [32, -24.6], [-35, -36.2], [-21, -36.2], [-8, -36.8], [8, -36.8], [24.3, -36.2], [35, -36.2], [-7, -42.6], [7, -42.6], [-21.4, 9], [-42.6, 13], [21.6, 12.6], [42.4, 6.4], [-30, 17], [31.8, 17.6], [-30, -53.4], [-8, -57], [8, -57], [28, -53.4], [-14, -74.6], [14, -74.6], [-34, -75], [34, -75], [-15.4, -61], [23, -69]] as const).map(([x, z]) => ["harbour_lamp", x, z, 0] as const),
  ...SPORT_SPOTS.lamps.map(([x, z]) => ["harbour_lamp", x, z, 0] as const), ...SPORT_SPOTS.benches.map(([x, z, r]) => ["bench", x, z, r] as const),
  ...PARK_LAMPS.map(([x, z]) => ["harbour_lamp", x, z, 0] as const), ...PARK_BENCHES.map(([x, z, r]) => ["bench", x, z, r] as const),
];
export const CITY_BOUNCE = { x0: -38.7, x1: -36.5, z0: -46.3, z1: -44.1, y0: 0, y1: 0.9 } as const;

// ───────────────────────── beds ─────────────────────────
export const BED = { half: 0.55, long: 1.05, y: 0.56, /** where the feet of a sleeper are */ feet: 0.6 } as const;
const row = (x: number, z: number, gap: number) => Array.from({ length: 6 }, (_, i) => ({ x: x + i * gap, z }));
/** Six places each; only as many stand there as there are people on board. The first six are in the hotel, the others in the crew's house. */
/** Three rooms for two in the hotel, side by side behind the hall: walls, a door each to the south. */
export const ROOMS = (() => { const h = cityHouse("hotel"), x0 = -2.5, wide = (h.x1 - 0.3 - x0) / 3; return [0, 1, 2].map((i) => ({ n: 101 + i, x0: x0 + i * wide, x1: x0 + (i + 1) * wide, z0: h.z0 + 0.3, z1: h.z0 + 4.5, /** middle of the door */ door: x0 + (i + 0.5) * wide, half: 0.62 })); })();
export const ROOM_WALLS: readonly (readonly [number, number, number, number])[] = ROOMS.flatMap((r, i) => [[r.x0 - 0.06, r.x0 + 0.06, r.z0, r.z1], [r.x0, r.door - r.half, r.z1 - 0.12, r.z1], [r.door + r.half, i === 2 ? r.x1 : r.x1, r.z1 - 0.12, r.z1]] as [number, number, number, number][]);
const hotelBeds = ROOMS.flatMap((r) => [-1, 1].map((s) => ({ x: Math.round(((r.x0 + r.x1) / 2 + s * 1.16) * 100) / 100, z: cityHouse("hotel").z0 + 1.45 })));
export const BEDS = [...hotelBeds, ...row(25.4, cityHouse("home").z0 + 1.45, 1.42)] as const;
/** In the hotel every bed is made, in the house of the crew one for everybody. */
export const bedStands = (i: number, crew: number) => i < hotelBeds.length || i - hotelBeds.length < Math.max(1, crew);

// ───────────────────────── what one can buy ─────────────────────────
/** Always over the counter for marks: something to eat or a ball. The florist, the tailor and the workshop have one piece a day in the window. */
export const GOODS: Partial<Record<CityHouse["id"], { price: number; what: "food" | "ball"; food?: "croissant" | "bowl" | "cone" | "fishbun" }>> = {
  bakery: { price: 1, what: "food", food: "croissant" }, ice: { price: 1, what: "food", food: "cone" }, grill: { price: 2, what: "food", food: "fishbun" }, noodles: { price: 3, what: "food", food: "bowl" },
  toys: { price: 1, what: "ball" }, candy: { price: 1, what: "food", food: "cone" },
};
