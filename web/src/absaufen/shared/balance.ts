// All tuning values of "ABSAUFEN!" in one place. Server and client read the same numbers.

import { crazyOf, type CrazyState } from "./spice";

// ───────────────────────── campaign ─────────────────────────
export const ROUNDS = 12;
/** From which share of the bill a win, a loss or a stake of everything is a big moment for the whole crew. */
export const MOMENTS = { small: 0.08, good: 0.25, win: 0.6, jackpot: 1.5, loss: 0.6, hush: 0.15, hushSeconds: 1.9 } as const;
export const ROUNDS_PER_SECTION = 3;
/** Twelve rounds in four sections; an endless run stays in the last one. */
export const sectionOf = (round: number) => Math.max(0, Math.min(3, Math.floor((round - 1) / ROUNDS_PER_SECTION)));
/** Bills of a crew that never has anything left over. The steps between them are the growth per round. */
export const BILLS = [800, 1100, 1600, 2700, 4900, 9300, 20000, 46000, 120000, 320000, 930000, 2900000];
export const ENDLESS_GROWTH = 3.1, ENDLESS_STEP = 0.1; // growth after round 12 and how much it rises each round
export const SURPLUS_SHARE = 0.75;          // this share of what is left over makes the next bill bigger
export const ADVANCE_RATIO = 0.3;           // the advance fills the box up to this share of the bill
export const CHORE_MIN_PAY = 20;
/**
 * How much smaller wages, the advance and the table limits are on "hard" and "extreme", for 1 to 6 people. A crew of one has nobody to make up
 * for a bad round, so the same step would hit it much harder. Tuned with 10,000 trips each to half and a quarter of the trips won on "normal".
 */
export const HARD: Record<number, Record<"wage" | "advance" | "limit" | "marks", number[]>> = {
  1.15: { wage: [1.035, 1.06, 1.06, 1.065, 1.07, 1.075], advance: [1.035, 1.06, 1.06, 1.065, 1.07, 1.075], limit: [2.4, 2.6, 3.1, 3.1, 3.1, 3.2], marks: [3.5, 2, 2, 2.4, 3, 3.5] },
  1.3: { wage: [1.07, 1.12, 1.12, 1.13, 1.115, 1.1], advance: [1.07, 1.12, 1.12, 1.13, 1.115, 1.1], limit: [2.7, 3, 3.4, 3.4, 3.5, 3.4], marks: [4.5, 3, 3.2, 4.5, 6, 8] },
};
/** Marks for a paid bill: the creditor is stingier on the harder trips. */
export const paidMarks = (marks: number, difficulty: number, players: number) => { const h = HARD[difficulty]; return h ? Math.max(1, Math.round(marks / byCrew(h.marks, players))) : marks; };
export const easeOf = (bill: number, difficulty: number, players: number, of: "wage" | "advance" | "limit") => { const h = HARD[difficulty]; return h ? bill / byCrew(h[of], players) : bill / difficulty; };
/**
 * Wages of the board jobs. `pay` = share of the bill per job, by section: the start forgives more. `crew` = factor for 1 … 6 people,
 * because fewer hands get less done in the same time. `tired`: every finished job makes the next one of this round cheaper, so
 * that work alone never pays a bill. Whoever has less than `broke` of the bill left still gets at least `floor` of the wage.
 */
export const WAGES = { pay: [0.155, 0.15, 0.15, 0.15], crew: [1.11, 1.1, 1.085, 1.08, 1.06, 1.03], tired: 0.73, broke: 0.05, floor: 0.2 };
const byCrew = (list: number[], players: number) => list[Math.max(1, Math.min(MAX_PLAYERS, players)) - 1];
/** `done` = board jobs the crew has finished in this round. */
export const chorePay = (bill: number, round: number, difficulty = 1, players = 3, done = 0, broke = false) =>
  Math.max(CHORE_MIN_PAY, Math.round(easeOf(bill, difficulty, players, "wage") * WAGES.pay[sectionOf(round)] * byCrew(WAGES.crew, players) * Math.max(broke ? WAGES.floor : 0, WAGES.tired ** done)));
/** Rewards beside the ordinary work (events, stowaway, the hidden chest): one share of the bill by section, it never tires. */
export const BONUS_PAY = [0.075, 0.06, 0.05, 0.045];
export const bonusPay = (bill: number, round: number, difficulty = 1, players = 3) => Math.max(CHORE_MIN_PAY, Math.round(easeOf(bill, difficulty, players, "wage") * BONUS_PAY[sectionOf(round)]));
/** What the next ordinary job brings right now. Server and prompt use the same line. */
/** The real people; the two shipmates of a lonely captain change neither bills nor wages. */
export const crewOf = <T extends { bot?: boolean }>(players: T[]): T[] => players.filter((p) => !p.bot);
export const wageNow = (s: { bill: number; round: number; rules: { difficulty: number; risk?: number }; players: { bot?: boolean }[]; jobs: number; money: number; crazy?: CrazyState }) =>
  Math.round((crazyOf(s).wage ?? 1) * chorePay(plainBill(s.bill, s.rules), s.round, s.rules.difficulty, crewOf(s.players).length, s.jobs, s.money < s.bill * WAGES.broke));
export const RICH_RATIO = 0.5;              // "stinking rich": this share of the last bill is left at the end
export const MAX_MONEY = 9e15;              // everything stays a safe whole number
export const BUOYS = 1;
export const teamFactor = (n: number) => (n <= 1 ? 0.8 : n <= 3 ? 1 : 1.15);

/** Rounded to two significant digits. */
export function nice(v: number): number {
  if (v < 10) return Math.max(1, Math.round(v));
  const p = 10 ** (Math.floor(Math.log10(v)) - 1);
  return Math.round(v / p) * p;
}
export const growthInto = (round: number) => (round <= 1 ? 1 : round <= ROUNDS ? BILLS[round - 1] / BILLS[round - 2] : ENDLESS_GROWTH + (round - ROUNDS - 1) * ENDLESS_STEP);
export const firstBill = (players: number) => nice(BILLS[0] * teamFactor(players));
/** The next bill. `surplus` is what the crew keeps after paying. Difficulty changes the growth, not every bill again. */
export function nextBill(bill: number, surplus: number, round: number, difficulty = 1): number {
  return Math.min(1e15, nice((bill + SURPLUS_SHARE * Math.max(0, surplus)) * growthInto(round) * difficulty));
}
export const advanceFor = (bill: number, money: number, difficulty = 1, players = 3) => Math.max(0, Math.round(easeOf(bill, difficulty, players, "advance") * ADVANCE_RATIO) - money);

/** How much is at stake: the bills grow by `bill`, the tables take `limit` times as much. Jobs, advance and pawn shop pay
 *  as in a normal trip, so more of the bill has to come from the tables. The chances of the tables stay the same. */
export const RISK = [{ bill: 1, limit: 1 }, { bill: 1.05, limit: 1.5 }, { bill: 1.15, limit: 2 }] as const;
export const riskOf = (rules?: { risk?: number }) => RISK[rules?.risk ?? 0] ?? RISK[0];
/** The bill a normal trip would have here: what jobs, advance, limits and pawned parts are measured by. */
export const plainBill = (bill: number, rules?: { risk?: number }) => bill / riskOf(rules).bill;
export interface Rules { /** 0 Normal, 1 high, 2 extreme; old trips have none */ risk?: number; /** 0 = no clock: the water rises with every stake */ minutes: number; /** factor on every step of the bills */ difficulty: number; /** start money in parts of the first bill */ money: number; noLimit: boolean; endless: boolean; marks: number; harbour: number; /** only your own stakes: nobody presses for others */ own?: boolean; /** the playground: a toolbox instead of a goal, nothing of it counts */ play?: boolean; /** people may be picked up and thrown */ grab?: boolean; /** a crazy rule every round: 0 none, 1 the crew chooses a card, 2 drawn */ crazy?: number; /** the wheel before the ship goes down, once */ last?: boolean; /** a secret task for everybody */ spy?: boolean }
export const RULES: Rules = { risk: 0, minutes: 5, difficulty: 1, money: 0, noLimit: false, endless: false, marks: 4, harbour: 0, own: false, grab: true, play: false, crazy: 1, last: true, spy: true };
export const RULE_CHOICES = { risk: [0, 1, 2], minutes: [3, 5, 7, 10, 0], difficulty: [1, 1.15, 1.3], money: [0, 0.5, 1], marks: [0, 4, 12], harbour: [0, 60, 120], crazy: [0, 1, 2] };

/** Without a clock: every stake brings the water closer, `stakes` per person (plus `base`) fill the ship. `flow` = how fast it rises then. */
export const TIDE = { seconds: 300, base: 14, stakes: 9, flow: 4 };

/** The practice trip for new people: one short round alone, then the harbour. Nothing of it is kept. */
export const TOUR = { seed: 327, bill: 120, money: 300, marks: 12 };
/** The map shows a table once somebody of the crew has been this close to it (metres). */
export const MAP_SIGHT = 6.5;

export const TIMING = {
  /** harbour: until the boat casts off with everybody on board, and the trip itself */ cast: 1.5, ride: 12,
  briefing: 9, payday: 30, paid: 4, finale: 60, coin: 7, coinShow: 4, sinking: 7,
  callAt: 75, /** seconds that are left when the ship begins to list */ lastMinute: 60,
  flood1At: 1 / 2, // share of the round that is left when the floor of the first hall goes under
  flood2At: 1 / 3, // … when it is full
  flood3At: 1 / 6, // … when the water reaches the second hall
  reconnect: 60,
  betWindow: 6,    // shared tables collect bets for this long
  allInWindow: 1,  // "Alle Mann!": everyone presses within this window
  allInCountdown: 3,
};

// ───────────────────────── marks ─────────────────────────
/** Breath: seconds with the head under water, longer in diver's boots, how deep one has to be, and how quickly the breath comes back. */
export const AIR_LEFT = { seconds: 8, boots: 36, under: 1.5, refill: 4 };
/** Health plays a small part only: a deep fall costs some, without breath it runs out. Nobody is out for good; whoever has none left falls over and gets up again. */
export const HEALTH = { full: 100, /** a drop faster than this hurts (about 4.3 metres) */ safeFall: 11, fall: 11, /** a second without breath */ drown: 25, /** after a fall that was too much, and after a day under water */ back: 30, night: 4 };
/** The harbour jobs: how many are on offer a day (none of them from the day before), seconds for the one try, how close the parcel must come. The reward in marks is the easy order of the section. */
/** The work the shops of the town have on their boards: how many shops a day, how near one has to be, how long an order is shown that has to be remembered. */
export const ERRAND = { options: 6, reach: 2, show: 9 };
export const MARKS = {
  base: [9, 11, 13, 15],
  /** [money / bill, marks per section]; only the best tier counts */
  surplus: [[5, [5, 10, 20, 25]], [3, [5, 10, 15, 20]], [2, [4, 8, 12, 16]], [1.5, [3, 6, 9, 12]], [1.25, [2, 4, 6, 8]], [1.1, [1, 2, 3, 4]]] as [number, number[]][],
  task: 1, reroll: 2, rerollStep: 1, questReroll: [2, 3, 4, 5], quest: [[4, 6, 8], [7, 9, 11], [10, 12, 14], [12, 16, 20]],
};
export const surplusMarks = (money: number, bill: number, section: number) => MARKS.surplus.find(([k]) => money >= bill * k)?.[1][section] ?? 0;

// ───────────────────────── people ─────────────────────────
export const PLAYER = {
  walk: 4, run: 6, swim: 2.5, crouch: 2, wade: 2.6, roll: 2.7, rollMild: 3.4,
  height: 1.6, crouchHeight: 1.0, radius: 0.35, eye: 1.45, crouchEye: 0.9, rollEye: 0.62,
  jumpSpeed: 5.2, gravity: 14, coyote: 0.1, jumpBuffer: 0.12, step: 0.45,
  ragdoll: 3.5, /** getting up by hand is possible after this */ ragdollMin: 0.7, /** nobody can be knocked over again right away */ safe: 2, /** longest time a healthy friend can be carried */ carryMax: 5, /** longest walk hand in hand */ pullMax: 12, wriggle: 4, throwFriend: 8.5, carryOne: 2.6, carryTwo: 4.2, climb: 2.6, carryHeight: 1.72,
};
export const TICK_HZ = 30;
export const SNAPSHOT_HZ = 20;
export const INTERP_MS = 100;
export const MAX_PLAYERS = 6;

export type PartId = "eye" | "mouth" | "legs";
export const PART_IDS: PartId[] = ["eye", "mouth", "legs"];
/** marks: what the press pays; bill: share of the bill it is worth on payday */
export const PARTS: Record<PartId, { marks: number; bill: number }> = { eye: { marks: 7, bill: 0.12 }, mouth: { marks: 5, bill: 0.08 }, legs: { marks: 10, bill: 0.18 } };
/** The parts of a small crew are worth more, those of a big one less: otherwise eighteen parts would carry six people through half a trip. */
export const PART_CREW = [0.7, 0.5, 0.4, 0.3, 0.25, 0.2];
export const partBill = (part: PartId, players: number) => PARTS[part].bill * byCrew(PART_CREW, players);
export const REDEEM_EXTRA = 2;

// ───────────────────────── bets ─────────────────────────
export const MIN_BET = 10;
export const BET_SHARES = [0.01, 0.05, 0.1, 0.25];
export const LIMIT_SHARE = 0.6;
export const chipValues = (bill: number): number[] => {
  const out: number[] = [];
  for (const s of BET_SHARES) { const v = Math.max(MIN_BET, roundChip(bill * s)); if (!out.includes(v)) out.push(v); }
  return out;
};
/** 1, 2, 2.5 or 5 times a power of ten. */
export function roundChip(v: number): number {
  const p = 10 ** Math.floor(Math.log10(Math.max(1, v)));
  const m = v / p, k = [1, 2, 2.5, 5, 10].reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
  return Math.round(k * p);
}

export type GameId = "crabs" | "cannon" | "boiler" | "slots" | "blackjack" | "chests" | "dice" | "allin"
  | "roulette" | "helm" | "baccarat" | "poker" | "crossing" | "keno" | "tower" | "plinko" | "depth" | "craps" | "mines";
export const GAME_IDS: GameId[] = ["boiler", "cannon", "slots", "crabs", "allin", "dice", "chests", "blackjack",
  "roulette", "helm", "baccarat", "poker", "crossing", "keno", "tower", "plinko", "depth", "craps", "mines"];
export type GameClass = "simple" | "shared" | "risky";
/** What a table is good for (a table can be more than one) and which share of the normal limit it takes. */
export const GAME_INFO: Record<GameId, { is: GameClass[]; limit: number; high?: boolean }> = {
  slots: { is: ["simple", "risky"], limit: 0.5, high: true }, roulette: { is: ["simple", "shared"], limit: 1 }, helm: { is: ["simple", "shared"], limit: 1, high: true },
  blackjack: { is: ["shared"], limit: 1 }, crabs: { is: ["shared", "risky"], limit: 1 }, craps: { is: ["simple", "shared"], limit: 1 },
  boiler: { is: ["shared", "risky"], limit: 1, high: true }, cannon: { is: ["shared"], limit: 1, high: true }, depth: { is: ["simple", "risky"], limit: 1 },
  crossing: { is: ["simple", "risky"], limit: 1 }, plinko: { is: ["simple", "risky"], limit: 1, high: true }, keno: { is: ["shared", "risky"], limit: 0.5 },
  poker: { is: ["risky"], limit: 1 }, mines: { is: ["risky"], limit: 0.5 }, tower: { is: ["risky"], limit: 0.5, high: true }, chests: { is: ["simple", "risky"], limit: 1 },
  baccarat: { is: ["simple", "shared"], limit: 1 }, dice: { is: ["simple", "shared"], limit: 1 }, allin: { is: ["shared"], limit: 1, high: true },
};
/** Which games stand in which hall. Below the well-known tables, then machines that swing, then nerves and cards, and at the top nearly everything. */
export const SECTION_GAMES: GameId[][] = [
  ["blackjack", "slots", "roulette", "helm", "crabs", "craps", "chests"],
  ["boiler", "cannon", "depth", "crossing", "plinko", "keno", "slots", "roulette", "blackjack"],
  ["poker", "mines", "tower", "helm", "craps", "depth", "crossing", "chests", "blackjack", "slots"],
  ["baccarat", "roulette", "blackjack", "tower", "mines", "keno", "plinko", "boiler", "cannon", "crabs", "crossing", "slots", "poker"],
];
/** When a hall has more places than kinds, these come twice: rows of machines and card tables, as in any casino. */
export const TWICE: readonly GameId[] = ["slots", "blackjack", "roulette"];
/** Games one thinks about: one or two of them always stand up on the gallery, away from the loud machines. */
export const QUIET: readonly GameId[] = ["blackjack", "poker", "baccarat", "mines", "chests", "keno", "depth"];
/** The newest hall takes the highest stakes; the further below, the quieter and cheaper it gets. */
export const HALL_LIMIT = [1, 0.7, 0.5, 0.4];
export const tableLimit = (bill: number, game: GameId, difficulty = 1, players = 3, below = 0) => Math.max(MIN_BET, nice(easeOf(bill, difficulty, players, "limit") * LIMIT_SHARE * GAME_INFO[game].limit * HALL_LIMIT[below]));

// Payout factors include the stake.
export const CRABS = { chances: [0.35, 0.25, 0.18, 0.13, 0.09], factors: [2.8, 3.9, 5.4, 7.5, 10.8], raceSeconds: 12 };
export const CANNON = { coral: 11, petrol: 11, pearl: 2, coralFactor: 2.1, petrolFactor: 2.1, pearlFactor: 11.8, flightSeconds: 7 };
export const BOILER = { edge: 0.97, cap: 50, growth: 0.18 };
export const SLOTS = { spinSeconds: 4.5 }; // what the reels pay: shared/ways.ts
export const BLACKJACK = { win: 2, natural: 2.5, push: 1, dealerStands: 17, turnSeconds: 20, seats: 4, decks: 6, doubleFrom: 9, doubleTo: 11, /** share that comes back with sensible play, measured over 1.5 million hands */ measured: 0.991 };
export const CHESTS = { factors: [1.16, 1.45, 1.94, 2.91, 5.82], count: 6, turnSeconds: 15 };
export const DICE = { count: 8, middle: 28, sideFactor: 2.1, exactFactor: 12, rollSeconds: 6 };
export const ALLIN = { chance: 0.5, factor: 2.2 };
export const ROULETTE = { fields: 37, half: 2, third: 3, number: 36, spinSeconds: 7, maxBets: 12 };
/** picks 0…36 = number, then the outside bets */
export const ROULETTE_OUTSIDE = ["red", "black", "even", "odd", "low", "high", "dozen1", "dozen2", "dozen3", "column1", "column2", "column3"] as const;
export const ROULETTE_RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
export const ROULETTE_WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
export const HELM = { fields: [5, 0.2, 1.5, 0.2, 0.5, 0.2, 2, 0.2, 0.5, 0.2, 1.5, 0.5, 3, 0.2, 0.5, 1.5, 0.2, 0.5, 2, 0.2, 0.5, 1.5, 0.2, 0.2], spinSeconds: 6 };
export const BACCARAT = { crew: 2, kraken: 1.95, tie: 10, decks: 8, dealSeconds: 6, /** crew, kraken, tie: known for eight decks, checked by docs/ABSAUFEN-BALANCE.md */ chances: [0.4462, 0.4586, 0.0952] };
export const POKER = { pays: [0, 1, 2, 3, 4, 6, 9, 25, 50, 250], turnSeconds: 40, /** with sensible holding, measured over 2.5 million hands */ measured: 0.977 }; // nothing, jacks, two pair, three, straight, flush, full house, four, straight flush, royal
export const CROSSING = { lanes: 10, chance: 0.85, edge: 0.97, turnSeconds: 15 };
export const KENO = { fields: 40, choose: 5, open: 10, pays: [0, 0, 1.7, 4, 15, 100], drawSeconds: 7 };
export const TOWER = { levels: 8, doors: 3, edge: 0.97, turnSeconds: 20 };
export const PLINKO = { rows: 12, pays: [24, 8, 3.5, 1.6, 1.1, 0.7, 0.4, 0.7, 1.1, 1.6, 3.5, 8, 24], dropSeconds: 5.5, maxBalls: 5 };
export const DEPTH = { edge: 0.97, min: 5, max: 92, dropSeconds: 3.5 }; // chance in percent: ×19.4 … ×1.05
export const CRAPS = { factor: 2, chance: 244 / 495, turnSeconds: 12, rollSeconds: 2.4 };
export const MINES = { fields: 25, min: 1, max: 15, edge: 0.97, cap: 100, turnSeconds: 25 };

export const floor2 = (v: number) => Math.floor(v * 100 + 1e-7) / 100;
export const round2 = (v: number) => Math.round(v * 100) / 100;
export const crossingFactor = (n: number) => round2(CROSSING.edge / CROSSING.chance ** n);
export const towerFactor = (n: number) => round2(TOWER.edge / (2 / 3) ** n);
export const depthFactor = (chance: number) => floor2((DEPTH.edge * 100) / chance);
export function minesFactor(mines: number, open: number): number {
  let p = 1;
  for (let i = 0; i < open; i++) p *= (MINES.fields - mines - i) / (MINES.fields - i);
  return Math.min(MINES.cap, floor2(MINES.edge / p));
}

// ───────────────────────── items ─────────────────────────
export type ItemId =
  | "grate" | "pump" | "police" | "hook" | "lock" | "whistle" | "megaphone" | "glove" | "boots" | "bell" | "bubble" | "hat"
  | "tooth" | "oyster" | "crate" | "eel" | "fizz" | "harpoon" | "camera" | "mic" | "hourglass" | "figure" | "paddle" | "jelly" | "rat";
export type UpgradeId = "amp" | "hubris" | "insure" | "lucky";
export type OfferId = ItemId | UpgradeId;
/** Prices in marks per section. 0 = never on the shelf, only in the flotsam crate. */
export const PRICES: Record<OfferId, number[]> = {
  grate: [4, 6, 8, 10], pump: [4, 6, 8, 10], police: [3, 4, 6, 8], hook: [5, 7, 10, 13], lock: [2, 3, 4, 5], whistle: [1, 1, 2, 2],
  megaphone: [1, 2, 2, 3], glove: [2, 3, 4, 5], boots: [2, 3, 4, 5], bell: [3, 4, 6, 8], bubble: [1, 2, 2, 3], hat: [1, 2, 2, 3],
  tooth: [3, 5, 7, 9], oyster: [4, 6, 8, 10], crate: [4, 6, 8, 10], eel: [4, 6, 8, 10], fizz: [5, 8, 11, 14], harpoon: [5, 8, 11, 14],
  camera: [6, 9, 12, 15], mic: [6, 9, 12, 15], hourglass: [6, 9, 12, 15], figure: [7, 11, 15, 19], paddle: [0, 0, 0, 0], jelly: [0, 0, 0, 0], rat: [0, 0, 0, 0],
  amp: [6, 9, 12, 15], hubris: [7, 10, 13, 16], insure: [7, 10, 13, 16], lucky: [8, 10, 12, 14],
};
export const UPGRADE_IDS: UpgradeId[] = ["amp", "hubris", "insure", "lucky"];
export const ITEM_IDS = (Object.keys(PRICES) as OfferId[]).filter((k): k is ItemId => !UPGRADE_IDS.includes(k as UpgradeId));
export const isUpgrade = (id: OfferId): id is UpgradeId => UPGRADE_IDS.includes(id as UpgradeId);
/** Need both hands: they never fit into a pocket. */
export const BIG_ITEMS: ItemId[] = ["figure", "crate", "hourglass", "harpoon", "paddle"];
/** Stay in the hand after use. */
export const KEEP_ITEMS: ItemId[] = ["paddle"];
/** Pointless without somebody else, so a lone diver never gets them. */
export const CREW_ITEMS: ItemId[] = ["bubble", "megaphone", "whistle", "glove", "hat", "paddle"];
export const ITEMS = {
  slots: 2, shopOffers: 5,
  grateMaxRatio: 0.25, pumpSeconds: 45, hookBonus: 0.5, policeRefund: 0.5, lockSeconds: 30, lockRatio: 0.1,
  megaphoneSeconds: 20, bootsSeconds: 120, bellSeconds: 40, bubbleSeconds: 4, gloveRange: 9,
  toothChance: 1 / 3, eelBonus: 0.5, eelMax: 2, fizzSeconds: 30, fizzBonus: 0.5, harpoonShare: 0.33,
  cameraSeconds: 6, cameraBonus: 0.25, cameraRange: 12, micSeconds: 20, micBonus: 0.3, micRange: 6,
  hourglassSeconds: 60, figureSeconds: 15, figureRange: 5, paddlePush: 15, ratSeconds: 40, ratShare: 0.004,
};
/** What the flotsam crate can hold; the chances are printed on it. */
export const CRATE: [ItemId, number][] = [["paddle", 12], ["jelly", 12], ["rat", 14], ["grate", 12], ["police", 12], ["hook", 10], ["eel", 8], ["tooth", 8], ["fizz", 6], ["camera", 4], ["figure", 2]];
export const UPGRADES = { amp: 0.5, hubris: 0.2, insure: 0.25, luckyChance: 0.1, luckyMin: 0.02, luckyMax: 5 };
export const MAX_BONUS = 1.5;               // all bonuses together add at most this share of the win

// ───────────────────────── ship life ─────────────────────────
export type EventId = "blackout" | "leak" | "seagull" | "tilt" | "happy" | "safe" | "moray" | "jellies" | "band" | "stowaway";
export const EVENTS = {
  blackout: 15, leak: 45, seagull: 10, tilt: 20, happy: 60, happyBonus: 0.1, /** the gull brings the hats back after this time and may come again */ hatsBack: 40, gullAgain: 0.35,
  safe: 45, /** jobs' pay for the safe that was hauled in */ safePay: 3,
  moray: 45, /** a win of at least this share of the bill at her table earns one mark */ morayMin: 0.02,
  jellies: 30, jellyCount: 9, /** seconds a sting lifts you, and until the next one */ jellyLift: 1.1, jellyRest: 3.5,
  band: 30, /** everybody walks faster */ bandSpeed: 1.25,
  stowaway: 40, stowPay: 2,
};
export const EVENT_IDS: EventId[] = ["blackout", "leak", "seagull", "tilt", "happy", "safe", "moray", "jellies", "band", "stowaway"];

/** "safe" is only there while a safe drifts past. */
export type ChoreId = "bottles" | "leak" | "crabfeed" | "porthole" | "coal" | "glasses" | "pipes" | "freight" | "safe";
export const CHORE_IDS: ChoreId[] = ["bottles", "leak", "crabfeed", "porthole", "coal", "glasses", "pipes", "freight"];
/** The easy way: hold the button for so long. */
export const CHORE_SECONDS: Record<ChoreId, number> = { bottles: 9, leak: 12, crabfeed: 10, porthole: 11, coal: 10, glasses: 9, pipes: 11, freight: 10, safe: 14 };
export const CHORE_COOLDOWN = 35;
/**
 * The handiwork of a job. "dir" = press the direction you see, "tilt" = press against it in time, "beat" = press when the needle
 * is in the field, "turn" = turn a piece until it fits, "crank" = left and right in turn.
 */
export type JobWay = "dir" | "tilt" | "beat" | "turn" | "crank";
export const JOBS: Record<ChoreId, { way: JobWay; /** good moves until it is done */ n: number; keys?: number; period?: number; zone?: number; limit?: number }> = {
  bottles: { way: "dir", n: 10, keys: 2 }, porthole: { way: "dir", n: 14, keys: 4 }, freight: { way: "dir", n: 13, keys: 3 },
  glasses: { way: "tilt", n: 12, keys: 2, limit: 1.35 }, coal: { way: "beat", n: 6, period: 1.7, zone: 0.12 }, crabfeed: { way: "beat", n: 5, period: 2.3, zone: 0.12 },
  pipes: { way: "turn", n: 9 }, leak: { way: "crank", n: 26 }, safe: { way: "crank", n: 36 },
};
/** seconds: short rest after a good move and after a slip, tolerance for the way through the net, and after which silence a job is free again */
/** the shanty microphone: seconds between two beats, how far off a press may be, how long a hit keeps the full bonus */
export const SONG = { beat: 0.6, miss: 0.17, keep: 2.5 };
export const JOB_TIME = { next: 0.22, slip: 0.7, grace: 0.35, idle: 15 };

/** The passenger lift. All times in seconds. */
export const LIFT = { close: 1.5, start: 0.9, perDeck: 1.1, stop: 0.9, stay: 2.5 };
/** What the chest in the hidden room holds: chips (in pays of a job), a mark or an item. */
export const SECRET = { chips: 2, marks: 1, chance: { chips: 0.55, mark: 0.25 } };
/** The lowest deck closes when the water is this deep there; it is announced so many seconds before. */
export const FLOOD = { depth: 1.4, warn: 30 };

export type TaskId = "tables3" | "meet" | "chores3" | "allinbet" | "items" | "bigwin";

// ───────────────────────── looks ─────────────────────────
export const COLORS = ["#F2694B", "#D9A441", "#2F7F79", "#F6E7C8", "#8FB8DE", "#C85C8E", "#7BA05B", "#5B5F97", "#26323D", "#B4DC6A", "#A4502F", "#BBA6E6"];
/** Everything a figure can wear: [id, price in marks]. Price 0 is free for everybody; bought clothes stay in the profile for good and never help in the game. */
const free = (...ids: string[]) => ids.map((id): [string, number] => [id, 0]);
/** "price" of what cannot be bought */
export const STOLEN = -1;
/** The place in CLOTHES.top of hat n (1 to 6) of a guest. */
export const GUEST_HAT = 24;
export const CLOTHES = {
  color: [...free("coral", "brass", "sea", "cream", "sky", "berry", "weed", "ink"), ["night", 5], ["lime", 3], ["rust", 4], ["lilac", 6]],
  helmet: free("ball", "bell", "wide", "bowl", "kettle", "lantern", "tower", "parrot"),
  top: [["none", 0], ["captain", 0], ["sailor", 0], ["fez", 6], ["tophat", 8], ["crown", 20], ["cone", 5], ["bucket", 5], ["shark", 14], ["propeller", 10], ["chef", 7], ["pirate", 9], ["halo", 16], ["octopus", 18],
    ["straw", 4], ["beanie", 3], ["paperboat", 6], ["beret", 4], ["jester", 12], ["mushroom", 8], ["teapot", 11], ["gull", 15], ["lighthouse", 22], ["cake", 13], ["periscope", 25],
    // the hats of the guests: not for sale, one has to take them off somebody
    ["guest_sailor", STOLEN], ["guest_tophat", STOLEN], ["guest_straw", STOLEN], ["guest_fez", STOLEN], ["guest_captain", STOLEN], ["guest_bow", STOLEN]],
  face: [["none", 0], ["monocle", 7], ["shades", 6], ["moustache", 5], ["round", 4], ["stars", 8], ["hearts", 8], ["patch", 6], ["clown", 3], ["goggles", 9], ["beard", 10], ["lips", 5], ["cheeks", 3], ["cinema", 7], ["pipe", 12], ["carrot", 4], ["teeth", 16]],
  wear: [["none", 0], ["scarf", 0], ["bow", 5], ["apron", 6], ["vest", 8], ["cape", 12], ["tutu", 10], ["jacket", 14], ["shell", 9], ["jumper", 4], ["raincoat", 7], ["flowers", 6], ["lifevest", 5], ["tuxedo", 18], ["barrel", 11], ["poncho", 9], ["armour", 24]],
  gear: [["none", 0], ["wellies", 3], ["mittens", 4], ["fins", 6], ["oven", 5], ["boxing", 8], ["sneakers", 7], ["claws", 14], ["knight", 17], ["skates", 15], ["duck", 10], ["moon", 12], ["gold", 25]],
  pattern: [...free("plain", "rings", "dots", "checks", "waves", "stripes"), ["diagonal", 3], ["scales", 6], ["camouflage", 5], ["stars", 8], ["hearts", 8], ["leopard", 12]],
  back: [...free("tanks", "barrel", "case", "pineapple", "buoy", "turtle", "flippers", "funnel"), ["treasure", 9], ["fishbowl", 13], ["sail", 16], ["plush", 7]],
  trinket: [["none", 0], ["medal", 0], ["pearls", 8], ["chain", 12], ["flower", 5], ["lantern", 11]],
} satisfies Record<string, [string, number][]>;
export type ClothKind = keyof typeof CLOTHES;
export const CLOTH_KINDS = Object.keys(CLOTHES) as ClothKind[];
/** 0 free, 1 common, 2 rare, 3 precious, 4 legendary: only a word for the price */
export const rarity = (price: number) => (price <= 0 ? 0 : price <= 6 ? 1 : price <= 12 ? 2 : price <= 18 ? 3 : 4);
export const LOOKS = 5; // places to save a look
export const EMOTES = ["wave", "cheer", "clap", "thumbs", "no", "shrug", "laugh", "facepalm", "point", "salute", "bow", "beg", "pray", "cry", "dance", "trumpet", "sit", "highfive", "hug", "rps"] as const;
export type EmoteId = (typeof EMOTES)[number];
/** These need a second person who answers with the same gesture. */
export const DUETS = ["highfive", "hug", "rps"] as const satisfies readonly EmoteId[];
export type DuetId = (typeof DUETS)[number];
export const isDuet = (e: string): e is DuetId => (DUETS as readonly string[]).includes(e);
/** seconds a gesture lasts, how long an offered one waits, how close the two have to be, how long the common one takes */
export const EMOTE_TIME = { one: 2.5, sit: 600, wait: 8, near: 2.2, both: 2.6 };

export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L
export const CODE_RX = /^[A-HJKMNP-Z2-9]{5}$/;
/** The amplifier makes things work stronger or longer. */
export const ampOf = (n: number | undefined) => 1 + UPGRADES.amp * (n ?? 0);
/** What the pawn harpoon brings right now: the question shows exactly what the till then gets. */
export const harpoonPay = (s: { bill: number; money: number; upgrades: Partial<Record<UpgradeId, number>> }) => Math.min(Math.round(s.bill * ITEMS.harpoonShare * ampOf(s.upgrades.amp)), s.bill - s.money);

/** Guests: how long they put up with it. */
/** How far the ship leans in the last minute, -1 … 1: the same for the picture and for everything that slides. */
export const listing = (now: number) => Math.sin(now * 0.62);
export const CROWD = { lines: 7, walkOn: 7, patience: 6, calmSeconds: 25, bouncerSeconds: 1.8 };
