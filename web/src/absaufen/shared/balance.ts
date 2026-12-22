// All tuning values of "ABSAUFEN!" in one place. Server and client read the same numbers.

export const ROUNDS = 8;
export const BILLS = [800, 1400, 2400, 4000, 6500, 10000, 15500, 24000];
export const ADVANCE_RATIO = 0.6;           // paid out at round start, relative to the bill
export const CHORE_PAY_RATIO = 0.03;        // one board job pays this share of the bill
export const CHORE_MIN_PAY = 20;
export const RICH_THRESHOLD = 10000;
export const teamFactor = (n: number) => (n <= 1 ? 0.8 : n <= 3 ? 1 : 1.15);
export const billFor = (round: number, players: number) => Math.round((BILLS[round - 1] * teamFactor(players)) / 10) * 10;

export const TIMING = {
  briefing: 10, round: 360, payday: 20, shop: 60, finale: 45,
  flood1At: 240,   // seconds left when the lowest deck goes waist deep
  flood2At: 120,   // seconds left when the lowest deck is full
  reconnect: 60,
  betWindow: 4,    // shared tables collect bets for this long
  allInWindow: 1,  // "Alle Mann!": everyone presses within this window
  allInCountdown: 3,
};

export const PLAYER = {
  walk: 4, run: 6, swim: 2.5, crouch: 2, wade: 2.6,
  height: 1.6, crouchHeight: 1.0, radius: 0.35, eye: 1.45, crouchEye: 0.9,
  jumpSpeed: 5.2, gravity: 14, coyote: 0.1, jumpBuffer: 0.12, step: 0.45,
  ragdoll: 1.5,
};

export const TICK_HZ = 30;
export const SNAPSHOT_HZ = 20;
export const INTERP_MS = 100;
export const MAX_PLAYERS = 6;

export type BetStep = "10" | "50" | "100" | "quarter" | "all";
export const BET_STEPS: BetStep[] = ["10", "50", "100", "quarter", "all"];
export function betAmount(step: BetStep, money: number): number {
  if (step === "all") return money;
  if (step === "quarter") return Math.floor(money * 0.25);
  return Number(step);
}

export type GameId = "crabs" | "cannon" | "boiler" | "slots" | "blackjack" | "chests" | "dice" | "allin";
export const GAME_IDS: GameId[] = ["boiler", "cannon", "slots", "crabs", "allin", "dice", "chests", "blackjack"];

// Payout factors include the stake.
export const CRABS = { chances: [0.35, 0.25, 0.18, 0.13, 0.09], factors: [2.8, 3.9, 5.4, 7.5, 10.8], raceSeconds: 12 };
export const CANNON = { coral: 11, petrol: 11, pearl: 2, coralFactor: 2.1, petrolFactor: 2.1, pearlFactor: 12, flightSeconds: 7 };
export const BOILER = { edge: 0.97, cap: 50, growth: 0.18 };
export const SLOTS = { table: [[0.68, 0], [0.2, 1.5], [0.09, 3], [0.025, 8], [0.005, 40]] as [number, number][], spinSeconds: 5 };
export const BLACKJACK = { win: 2, natural: 2.5, push: 1, dealerStands: 17, turnSeconds: 20 };
export const CHESTS = { factors: [1.16, 1.45, 1.94, 2.91, 5.82], count: 6, turnSeconds: 15 };
export const DICE = { count: 8, middle: 28, sideFactor: 2.1, exactFactor: 12, rollSeconds: 6 };
export const ALLIN = { chance: 0.5, factor: 2.2 };

export type ItemId =
  | "grate" | "pump" | "police" | "hook" | "lock" | "whistle"
  | "megaphone" | "glove" | "boots" | "bell" | "bubble" | "hat";
export const ITEM_PRICES: Record<ItemId, number> = {
  grate: 3, pump: 3, police: 2, hook: 4, lock: 2, whistle: 1,
  megaphone: 1, glove: 2, boots: 2, bell: 3, bubble: 1, hat: 2,
};
export const ITEM_IDS = Object.keys(ITEM_PRICES) as ItemId[];
export const ITEMS = {
  slots: 2, shopOffers: 5, marksPerBill: 2, marksPerTask: 1,
  grateMaxRatio: 0.25, pumpSeconds: 45, hookBonus: 0.5, lockSeconds: 30, lockRatio: 0.1,
  megaphoneSeconds: 20, bootsSeconds: 120, bellSeconds: 40, bubbleSeconds: 4, gloveRange: 9,
};

export type EventId = "blackout" | "leak" | "seagull" | "tilt" | "happy";
export const EVENTS = { blackout: 15, leak: 45, seagull: 10, tilt: 20, happy: 60, happyBonus: 0.1 };

export type ChoreId = "bottles" | "leak" | "crabfeed" | "porthole";
export const CHORE_SECONDS: Record<ChoreId, number> = { bottles: 10, leak: 14, crabfeed: 11, porthole: 12 };
export const CHORE_COOLDOWN = 35;

export type TaskId = "tables3" | "deck2" | "chores3" | "allinbet" | "items" | "bigwin";

export const COLORS = ["#F2694B", "#D9A441", "#2F7F79", "#F6E7C8", "#8FB8DE", "#C85C8E", "#7BA05B", "#5B5F97"];
export const HELMETS = 8;
export const BACKS = 8;
export const PATTERNS = 6;
export type EmoteId = "wave" | "cheer" | "facepalm" | "beg" | "dance" | "point" | "cry" | "salute";
export const EMOTES: EmoteId[] = ["wave", "cheer", "facepalm", "beg", "dance", "point", "cry", "salute"];

export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L
export const CODE_RX = /^[A-HJKMNP-Z2-9]{5}$/;
