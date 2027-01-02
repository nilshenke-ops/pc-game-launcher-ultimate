// Wire format between browser and game server. The client only sends intentions; every client
// message is validated on the server with these schemas.
import { SPORTS, type Match } from "./sport";
import type { Vehicle } from "./vehicles";
import { DUELS, SPICE_DO, type CrazyState, type Duel, type LastState, type Mine, type Prize, type Reveal, type TipState, type TripRow } from "./spice";
import type { Explore } from "./explore";
import type { WreckState } from "./wreck";
import type { ErrandState } from "./errands";
import type { ShopId } from "./city";
import { z } from "zod";
import { CLOTH_KINDS, CLOTHES, EMOTES, PART_IDS, PRICES, type ChoreId, type ClothKind, type EventId, type GameId, type ItemId, type OfferId, type PartId, type Rules, type TaskId, type UpgradeId } from "./balance";
import type { LiftState } from "./level";
import type { FeatId, QuestState } from "./quests";

/** Goes up with every change that old and new pages could not play together. */
export const PROTOCOL = 8;
/** Longest sealed trip a server accepts */
export const SAVE_MAX = 80_000;

const num = z.number().finite();
const table = z.string().max(16);
const cloth = (kind: ClothKind) => z.number().int().min(0).max(CLOTHES[kind].length - 1).default(0);
export const clientMessage = z.discriminatedUnion("t", [
  z.object({ t: z.literal("in"), seq: z.number().int().min(0), mx: num.min(-1).max(1), mz: num.min(-1).max(1), yaw: num, pitch: num.min(-1.6).max(1.6), run: z.boolean(), jump: z.boolean(), crouch: z.boolean(), /** time of the server this step was made for */ at: num.optional() }),
  // several input steps in one message: [seq, strafe, forward, yaw, pitch, buttons (1 run, 2 jump, 4 crouch)]
  z.object({ t: z.literal("q"), q: z.array(z.tuple([z.number().int().min(0), num.min(-1).max(1), num.min(-1).max(1), num, num.min(-1.6).max(1.6), z.number().int().min(0).max(7), num])).min(1).max(4) }),
  z.object({ t: z.literal("ready"), ready: z.boolean() }),
  z.object({ t: z.literal("look"), color: cloth("color"), helmet: cloth("helmet"), back: cloth("back"), pattern: cloth("pattern"), top: cloth("top"), face: cloth("face"), wear: cloth("wear"), gear: cloth("gear"), trinket: cloth("trinket") }),
  z.object({ t: z.literal("name"), name: z.string().max(64) }),
  z.object({ t: z.literal("rules"), minutes: num.min(0).max(20), difficulty: num.min(0.5).max(2), money: num.min(0).max(2), noLimit: z.boolean(), endless: z.boolean(), marks: z.number().int().min(0).max(50), harbour: num.min(0).max(600), own: z.boolean().optional(), grab: z.boolean().optional(), play: z.boolean().optional(), risk: z.number().int().min(0).max(2).optional(), crazy: z.number().int().min(0).max(2).optional(), last: z.boolean().optional(), spy: z.boolean().optional() }),
  /** the cards on the quay, the shop for bets and the shop for duels */ z.object({ t: z.literal("spice"), do: z.enum(SPICE_DO), n: z.number().int().min(0).max(9).optional(), who: z.string().max(24).optional(), kind: z.enum(DUELS).optional(), at: num.optional(), ms: num.min(0).max(9999).optional() }),
  /** computer players for people who sail alone, and how many */ z.object({ t: z.literal("mates"), on: z.boolean(), n: z.number().int().min(0).max(5).optional() }),
  /** the toolbox of the playground */ z.object({ t: z.literal("tool"), do: z.enum(["item", "money", "hall", "go", "clock", "event", "heal", "marks", "harbour"]), id: z.string().max(24).optional(), n: z.number().int().min(0).max(1e9).optional() }),
  z.object({ t: z.literal("start") }),
  z.object({ t: z.literal("bet"), table, amount: z.number().int().min(0).max(9e15), all: z.boolean().optional(), pick: z.number().int().min(0).max(100).optional(), nums: z.array(z.number().int().min(0).max(100)).max(8).optional() }),
  z.object({ t: z.literal("act"), table, a: z.enum(["cashout", "auto", "hit", "stand", "double", "split", "open", "pass", "leave", "press", "step", "draw", "roll", "go", "hold"]), n: num.min(0).max(1000).optional(), nums: z.array(z.number().int().min(0).max(4)).max(5).optional() }),
  // one press with the hand on something at a table (names: shared/spots.ts); `i` counts the presses of this person
  z.object({ t: z.literal("tap"), table, b: z.string().max(8), i: z.number().int().min(0) }),
  z.object({ t: z.literal("lever") }),
  z.object({ t: z.literal("vote"), coin: z.boolean() }),
  z.object({ t: z.literal("shelf"), i: z.number().int().min(0).max(4) }),
  z.object({ t: z.literal("checkout") }),
  z.object({ t: z.literal("reroll"), what: z.enum(["shop", "quest"]) }),
  z.object({ t: z.literal("quest"), take: z.boolean() }),
  /** the sports ground: join, press at the server time `at`, throw with aim and strength */ z.object({ t: z.literal("sport"), do: z.enum(["join", "leave", "level", "start", "hit", "throw", "size", "side", "charge", "shoot", "pass", "steal"]), sport: z.enum(SPORTS).optional(), level: z.number().int().min(0).max(2).optional(), aim: num.min(-1).max(1).optional(), yaw: num.optional(), pitch: num.min(-2).max(2).optional(), alt: z.boolean().optional(), at: num.optional(), a: num.min(-1).max(1).optional(), b: num.min(-1).max(1).optional(), p: num.min(0).max(1).optional() }),
  z.object({ t: z.literal("errand"), id: z.string().max(24) }),
  z.object({ t: z.literal("wardrobe"), kind: z.enum(CLOTH_KINDS as [ClothKind, ...ClothKind[]]), i: z.number().int().min(1).max(40) }),
  z.object({ t: z.literal("pawn"), part: z.enum(PART_IDS as [PartId, ...PartId[]]) }),
  z.object({ t: z.literal("redeem"), pid: z.string().max(24), part: z.enum(PART_IDS as [PartId, ...PartId[]]) }),
  z.object({ t: z.literal("consent"), yes: z.boolean() }),
  z.object({ t: z.literal("boat"), on: z.boolean() }),
  z.object({ t: z.literal("mild"), on: z.boolean() }),
  z.object({ t: z.literal("use"), slot: z.number().int().min(0).max(2), yaw: num, pitch: num, table: table.optional() }),
  z.object({ t: z.literal("hand"), slot: z.number().int().min(0).max(1) }),
  z.object({ t: z.literal("stow") }),
  /** at = server time of the press, so that a slow line keeps the beat */ z.object({ t: z.literal("sing"), at: num.optional() }),
  z.object({ t: z.literal("interact"), target: z.string().max(40) }),
  z.object({ t: z.literal("release") }),
  // one move of a job: 0 left, 1 up, 2 right, 3 down, 4 press; `at` = server time the person saw
  z.object({ t: z.literal("work"), k: z.number().int().min(0).max(4), at: num }),
  z.object({ t: z.literal("consume") }),
  z.object({ t: z.literal("throw"), yaw: num, pitch: num, soft: z.boolean().optional() }),
  z.object({ t: z.literal("push"), yaw: num }),
  z.object({ t: z.literal("emote"), emote: z.enum(EMOTES) }),
  z.object({ t: z.literal("getup") }),
  z.object({ t: z.literal("ping"), x: num, y: num, z: num }),
  z.object({ t: z.literal("chat"), text: z.string().max(400) }),
  z.object({ t: z.literal("rtc"), to: z.string().max(24), data: z.string().max(12000) }),
  z.object({ t: z.literal("voice"), on: z.boolean() }),
  z.object({ t: z.literal("again") }),
  z.object({ t: z.literal("lock"), on: z.boolean() }),
  /** the founder saves the trip right now */ z.object({ t: z.literal("save") }),
  z.object({ t: z.literal("kick"), pid: z.string().max(24) }),
  z.object({ t: z.literal("captain"), pid: z.string().max(24) }),
  z.object({ t: z.literal("life"), won: num.min(0).max(9e15) }),
  z.object({ t: z.literal("hb"), at: num, away: z.boolean().optional() }),
]);
export type ClientMessage = z.infer<typeof clientMessage>;
export type ActionId = Extract<ClientMessage, { t: "act" }>["a"];

/** "harbour" = the floating harbour before every round, "coin" = the last throw, "sinking" = the end of a lost run */
export type Phase = "lobby" | "harbour" | "briefing" | "round" | "payday" | "finale" | "coin" | "sinking" | "result";
export type Ending = "saved" | "rich" | "sunk" | "secret";

export type Look = Record<ClothKind, number>;
export const lookOf = (p: Partial<Look>): Look => Object.fromEntries(CLOTH_KINDS.map((k) => [k, Math.max(0, Math.min(CLOTHES[k].length - 1, Math.floor(p[k] ?? 0) || 0))])) as Look;
export interface PlayerState extends Look {
  id: string; name: string; host: boolean; ready: boolean; asleep: boolean; /** breath left, 0 to 1, only sent under water */ air?: number; /** health, 1 to 99; without it: full */ hp?: number; /** drowned: out until the next harbour */ out?: boolean; items: ItemId[]; voice: boolean; hat: boolean; /** a shipmate moved by the server */ bot?: boolean;
  /** parts of the suit that are pawned right now */
  off: PartId[]; mild: boolean; carriedBy?: string[]; /** hat taken from a guest */ topper?: number; /** led by the hand */ pulledBy?: string; /** without a helmet for a moment */ bare?: boolean; pets: ItemId[]; armed: string[];
}
export interface BetInfo {
  pid: string; amount: number; pick: number; nums?: number[];
  /** boiler: left at this value */ out?: number; auto?: number;
  /** what was really booked for this stake, including every bonus */
  paid?: number; free?: boolean; all?: boolean;
}
export interface Hand { bet: number; cards: number[]; doubled?: boolean; done?: boolean; factor?: number }
/** The console of a table. Everybody at the table shares it. */
export interface Desk { /** the way chosen for the next game */ way?: number; n: number; /** digits follow each other */ typed?: true; all?: true; /** the flap over ALL is up */ flap?: true; pick: number; nums?: number[]; deep?: boolean; /** who touched it last, and when */ by?: string; /** the fields of the last game; without n: with what the console shows */ last?: { pid: string; pick: number; n?: number }[]; /** last counted press of every person */ seen?: Record<string, number>; /** cannon: who sits in the barrel before anybody has staked */ ball?: string }
export interface TableState {
  id: string; game: GameId; state: "idle" | "betting" | "running" | "show";
  /** the way this game is played (shared/ways.ts), the hall it stands in, and whether it is the golden table */ way?: number; hall?: number; vip?: boolean;
  /** seconds: end of betting window / animation / turn (server clock, see `now`) */
  until: number; startedAt: number; flooded: boolean; bets: BetInfo[];
  /** highest stake per bet; 0 = no limit */
  limit: number; boosts: number; chip?: boolean;
  turn?: string; used?: boolean; go?: string[]; desk?: Desk; /** blackjack: what the hand allows besides card and stand */ may?: "double" | "split";
  // revealed only once decided
  result?: number; reels?: number[]; dice?: number[]; multiplier?: number; hand?: number[]; dealer?: number[]; opened?: number; pressed?: string[];
  hands?: Hand[]; active?: number; held?: number[]; drawn?: number[]; open?: number[]; mines?: number[]; mineCount?: number; point?: number; drops?: number[][]; /** crabs in the order they came in */ order?: number[]; target?: number; rolls?: number;
  /** boiler: the last ten values */ log?: number[];
}
export interface TaskState { id: TaskId; done: boolean; progress: number; goal: number; at?: string }
export interface ChoreState { id: string; kind: ChoreId; readyAt: number; by?: string; /** only when somebody does it the easy way */ until?: number; at?: [number, number, number] }
/** What the person at a job has to do right now; only this person gets it. */
export interface JobStep { n: number; of: number; /** counts from here on */ from: number; /** direction shown, or the shape of the pipe */ want?: number; /** turn of the pipe, 0 fits */ turn?: number; /** middle of the field for the needle */ mid?: number; /** last slip */ slip?: number }
export interface Note { key: string; p?: Record<string, string | number> }
export interface BookRow { n: number; name: string; game: GameId | ""; net: number; at: number }
export interface Offer { id: OfferId; price: number; state: "shelf" | "cart" | "sold"; pid?: string }
/** What one person did in one round. */
export interface DayRow { bets: number; net: number; win: number; winGame: GameId | ""; loss: number; lossGame: GameId | ""; chores: number; /** table → how many games, and what came of them */ games?: Partial<Record<GameId, [n: number, net: number]>> }
/** One booking of the day: seconds since the round began, who, how much up or down, and at which table. */
export type DayEntry = [number, string, number, GameId | "job"];
export const DAY_ENTRIES = 120;
export interface Day { round: number; rows: Record<string, DayRow>; /** server time the round began */ from?: number; log?: DayEntry[]; /** the best catch of the underwater camera; the picture itself stays on that device */ photo?: { pid: string; amount: number } }
/** Today's piece in a window of the town. */
export interface Ware { shop: ShopId; price: number; cloth?: { kind: ClothKind; i: number }; item?: ItemId }
export interface GameState {
  phase: Phase; round: number; money: number; bill: number; marks: number; timeLeft: number; now: number; seed: number; /** guests without their hats */ robbed: string[];
  /** server time at which briefing, payday, harbour, coin or finale end (0 = no limit) */
  phaseUntil: number;
  rules: Rules; roundSeconds: number; /** all digits of a till bigger than a safe whole number */ bank?: string; /** nobody new comes aboard */ locked?: boolean; /** playground: the clock stands still */ frozen?: boolean;
  lifebuoy: boolean; lockUntil: number; happyUntil: number; happyGame?: string;
  players: PlayerState[]; tables: TableState[]; chores: ChoreState[]; tasks: TaskState[];
  offers: Offer[]; rerolls: number; line: number;
  quest?: QuestState & { reward: number; taken: boolean }; questRerolls: number; /** the work the shops have today */ errand?: ErrandState; /** harbour: the wreck course */ wreck?: WreckState; /** harbour: everybody lies in bed, the new day begins then */ nightUntil?: number; /** harbour: the night is over */ slept?: true; /** harbour: what lies in the windows of the florist, the tailor and the workshop today */ wares?: Ware[];
  /** harbour: what is being played on the sports ground */ sports?: Match[]; /** what has been found in town, park, wood and on the mountain */ explore?: Explore; /** what the crew has bought to drive in the town */ vehicles?: Vehicle[];
  /** cards and rule of the round */ crazy?: CrazyState; /** the purse of every person */ pearls?: Record<string, number>; /** harbour: the question of the day in the shop for bets */ tip?: TipState; /** harbour: the table in the shop for duels */ duel?: Duel; /** who won the last duel */ champ?: string; /** payday: the wheel, once on a trip */ last?: LastState; lastUsed?: true; /** what was secret yesterday */ reveal?: Reveal; /** figures of the whole trip */ trip?: Record<string, TripRow>; /** the very end: a cup for everybody */ prizes?: Prize[];
  orders: ItemId[]; upgrades: Partial<Record<UpgradeId, number>>; luckyMarks: number;
  levers: string[]; /** payday: the bill is settled and the grotto celebrates */ paidAt?: number; /** harbour: the boat casts off */ departAt?: number; votes: Record<string, boolean>; coin?: { at: number; result?: boolean };
  event?: { id: EventId; until: number; from: number; /** table of the visitor */ table?: string; deck?: number };
  lift?: LiftState; /** the hidden room: who found it, and what the chest held */ secret?: { by?: string; took?: string; what?: "chips" | "mark" | "item"; n?: number }; ending?: Ending;
  /** board jobs finished in this round: each one makes the next a little cheaper */ jobs: number;
  advance: number; pumpUsed: boolean; rewound: boolean; auras: { pid: string; kind: "mic" | "figure"; until: number; /** where the figure was put down */ at?: { x: number; y: number; z: number } }[];
  lastBill?: { paid: boolean; buoy: boolean; amount: number; surplus: number; marks: { base: number; surplus: number; tasks: number; quest: number; lucky: number; press: number; /** from the crazy rule */ crazy?: number } };
  ask?: { to: string; from: string; part: PartId; until: number };
  /** ids of the tables the crew has found this round */ found: string[];
  hoops: number; bestHoops: number; book: BookRow[]; sums: Record<string, number>;
  /** the running round, until the next one starts */ day?: Day;
  stats: { wagered: number; won: number; lost: number; chores: number; best: number; bestName: string; bestGame: string; quests: number; paid: number; earned: number };
}

/** Compact position record: [id, x, y, z, yaw, pitch, flags, emote, lastInputSeq, vx, vy, vz] */
export type PosRow = [string, number, number, number, number, number, number, string, number, number, number, number];
export const FLAG = { grounded: 1, swimming: 2, crouching: 4, ragdoll: 8, carrying: 16, asleep: 32, talking: 64, float: 128, boots: 256, legless: 512, fizz: 1024, carried: 2048, singing: 4096, slow: 8192, shield: 16384, fast: 32768, glide: 65536 };
/** [id, kind, x, y, z, heldBy]; items are called "i_<item>" */
export type PropRow = [string, string, number, number, number, string];

export type ServerMessage =
  | { t: "welcome"; you: string; token: string; code: string }
  | { t: "state"; s: GameState }
  | { t: "pos"; now: number; water: number; p: PosRow[]; o: PropRow[]; /** the computer players on the basketball court: seat, x, y, z, yaw, vx, vz */ h?: number[][]; /** now and then the list is complete, in between only what moves */ all?: boolean }
  | { t: "note"; n: Note; kind?: "good" | "bad" | "info" }
  | { t: "chat"; from: string; text: string }
  | { t: "fx"; fx: string; x?: number; y?: number; z?: number; pid?: string; n?: number; table?: string; to?: string; pair?: number[] }
  | { t: "job"; id: string; step: JobStep | null; ok?: boolean }
  | { t: "feat"; id: FeatId }
  /** the own secrets; nobody else gets them */ | { t: "mine"; m: Mine }
  | { t: "unlock"; kind: ClothKind; i: number; /** into the chest only, not onto the body */ keep?: true }
  | { t: "rtc"; from: string; data: string }
  /** The trip as the captain who founded it may keep it; an empty file = the trip is over. */
  | { t: "save"; file: string; info?: SaveInfo }
  /** the answer to "save": the trip is stored as it is now */ | { t: "saved" }
  | { t: "hb"; at: number; now: number }
  | { t: "error"; code: ErrorCode };
export type ErrorCode = "full" | "notfound" | "exists" | "flood" | "bad" | "version" | "badsave" | "locked" | "kicked";
export interface SaveInfo { round: number; money: number; marks: number; bill: number; endless: boolean; finale: boolean; names: string[] }
export { PRICES };
