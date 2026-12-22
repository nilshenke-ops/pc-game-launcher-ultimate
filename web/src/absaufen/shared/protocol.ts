// Wire format between browser and game server. The client only sends intentions; every client
// message is validated on the server with these schemas.
import { z } from "zod";
import { BET_STEPS, EMOTES, ITEM_IDS, type BetStep, type ChoreId, type EmoteId, type EventId, type GameId, type ItemId, type TaskId } from "./balance";

const num = z.number().finite();
export const clientMessage = z.discriminatedUnion("t", [
  z.object({ t: z.literal("in"), seq: z.number().int().min(0), mx: num.min(-1).max(1), mz: num.min(-1).max(1), yaw: num, pitch: num.min(-1.6).max(1.6), run: z.boolean(), jump: z.boolean(), crouch: z.boolean() }),
  // several input steps in one message: [seq, strafe, forward, yaw, pitch, buttons (1 run, 2 jump, 4 crouch)]
  z.object({ t: z.literal("q"), q: z.array(z.tuple([z.number().int().min(0), num.min(-1).max(1), num.min(-1).max(1), num, num.min(-1.6).max(1.6), z.number().int().min(0).max(7)])).min(1).max(4) }),
  z.object({ t: z.literal("ready"), ready: z.boolean() }),
  z.object({ t: z.literal("look"), color: z.number().int().min(0).max(7), helmet: z.number().int().min(0).max(7), back: z.number().int().min(0).max(7), pattern: z.number().int().min(0).max(5) }),
  z.object({ t: z.literal("name"), name: z.string().max(64) }),
  z.object({ t: z.literal("start") }),
  z.object({ t: z.literal("bet"), table: z.string().max(12), step: z.enum(BET_STEPS as [BetStep, ...BetStep[]]), pick: z.number().int().min(0).max(5).optional() }),
  z.object({ t: z.literal("act"), table: z.string().max(12), a: z.enum(["cashout", "hit", "stand", "open", "pass", "leave", "press"]) }),
  z.object({ t: z.literal("lever") }),
  z.object({ t: z.literal("buy"), item: z.enum(ITEM_IDS as [ItemId, ...ItemId[]]) }),
  z.object({ t: z.literal("shopDone") }),
  z.object({ t: z.literal("use"), slot: z.number().int().min(0).max(1), yaw: num, pitch: num }),
  z.object({ t: z.literal("interact"), target: z.string().max(40) }),
  z.object({ t: z.literal("release") }),
  z.object({ t: z.literal("throw"), yaw: num, pitch: num }),
  z.object({ t: z.literal("push"), yaw: num }),
  z.object({ t: z.literal("emote"), emote: z.enum(EMOTES as [EmoteId, ...EmoteId[]]) }),
  z.object({ t: z.literal("ping"), x: num, y: num, z: num }),
  z.object({ t: z.literal("chat"), text: z.string().max(400) }),
  z.object({ t: z.literal("rtc"), to: z.string().max(24), data: z.string().max(12000) }),
  z.object({ t: z.literal("voice"), on: z.boolean() }),
  z.object({ t: z.literal("again") }),
  z.object({ t: z.literal("hb"), at: num, away: z.boolean().optional() }),
]);
export type ClientMessage = z.infer<typeof clientMessage>;

export type Phase = "lobby" | "briefing" | "round" | "payday" | "shop" | "finale" | "result";
export type Ending = "saved" | "rich" | "sunk" | "secret";

export interface Look { color: number; helmet: number; back: number; pattern: number }
export interface PlayerState extends Look {
  id: string; name: string; host: boolean; ready: boolean; asleep: boolean; items: ItemId[]; voice: boolean; hat: boolean;
}
export interface BetInfo { pid: string; amount: number; pick: number; out?: number }
export interface TableState {
  id: string; game: GameId; state: "idle" | "betting" | "running" | "show";
  /** seconds: end of betting window / animation / turn (server clock, see `now`) */
  until: number; startedAt: number; flooded: boolean; bets: BetInfo[];
  turn?: string; used?: boolean;
  // revealed only once decided
  result?: number; reels?: number[]; dice?: number[]; multiplier?: number; hand?: number[]; dealer?: number[]; opened?: number; pressed?: string[];
}
export interface TaskState { id: TaskId; done: boolean; progress: number; goal: number }
export interface ChoreState { id: string; kind: ChoreId; readyAt: number; by?: string; until?: number; at?: [number, number, number] }
export interface Note { key: string; p?: Record<string, string | number> }
export interface GameState {
  phase: Phase; round: number; money: number; bill: number; marks: number; timeLeft: number; now: number; seed: number;
  /** server time at which briefing, payday, shop or finale end */
  phaseUntil: number;
  lifebuoy: boolean; lockUntil: number; happyUntil: number; happyGame?: GameId;
  players: PlayerState[]; tables: TableState[]; chores: ChoreState[]; tasks: TaskState[];
  offers: ItemId[]; levers: string[]; event?: { id: EventId; until: number }; ending?: Ending;
  lastBill?: { paid: boolean; buoy: boolean; amount: number };
  stats: { wagered: number; won: number; chores: number };
}

/** Compact position record: [id, x, y, z, yaw, pitch, flags, emote, lastInputSeq, vx, vy, vz] */
export type PosRow = [string, number, number, number, number, number, number, string, number, number, number, number];
export const FLAG = { grounded: 1, swimming: 2, crouching: 4, ragdoll: 8, carrying: 16, asleep: 32, talking: 64, float: 128, boots: 256 };
/** [id, kind, x, y, z, heldBy] */
export type PropRow = [string, string, number, number, number, string];

export type ServerMessage =
  | { t: "welcome"; you: string; token: string; code: string }
  | { t: "state"; s: GameState }
  | { t: "pos"; now: number; water: number; p: PosRow[]; o: PropRow[] }
  | { t: "note"; n: Note; kind?: "good" | "bad" | "info" }
  | { t: "chat"; from: string; text: string }
  | { t: "fx"; fx: string; x?: number; y?: number; z?: number; pid?: string; n?: number }
  | { t: "rtc"; from: string; data: string }
  | { t: "hb"; at: number; now: number }
  | { t: "error"; code: "full" | "notfound" | "exists" | "flood" | "bad" };
