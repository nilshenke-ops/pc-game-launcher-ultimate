// Every table game implements the same small interface: placeBet, start, onAction, resolve, reset
// (plus update for games that run over time).
import type { ActionId, BetInfo, TableState } from "../../shared/protocol";
import type { GameId } from "../../shared/balance";
import type { Rng } from "../rng";

export interface GameCtx {
  now: number;
  rng: Rng;
  /** Players who are connected right now. */
  awake(): string[];
  /** Pays `factor × stake` for one bet (0 = lost). Applies items and events and stores the booked amount in `bet.paid`. */
  settle(table: TableState, bet: BetInfo, factor: number, tags?: string[]): void;
  refund(table: TableState, bet: BetInfo): void;
  /** Takes another stake out of the box (doubling, splitting). False if there is not enough. */
  raise(table: TableState, bet: BetInfo, amount: number): boolean;
  note(key: string, p?: Record<string, string | number>, kind?: "good" | "bad" | "info"): void;
  /** Sound and effect at this table. */
  fx(fx: string, extra?: { pid?: string; n?: number }): void;
  name(pid: string): string;
}

export interface Table { s: TableState; secret: Record<string, unknown> }
export interface ActionData { n?: number; nums?: number[] }

export interface GameModule {
  id: GameId;
  /** How many seconds further bets are collected after the first one (0 = starts at once, single player). */
  window: number;
  /** Returns an error key if this bet is not allowed. */
  placeBet(t: Table, bet: BetInfo, ctx: GameCtx): string | null;
  start(t: Table, ctx: GameCtx): void;
  onAction(t: Table, pid: string, action: ActionId, ctx: GameCtx, data?: ActionData): void;
  update(t: Table, ctx: GameCtx): void;
  /** Settles all open bets and switches the table to "show". */
  resolve(t: Table, ctx: GameCtx): void;
  reset(t: Table): void;
}

export const SHOW_SECONDS = 2.5;

export function toShow(t: Table, ctx: GameCtx, seconds = SHOW_SECONDS) {
  t.s.state = "show";
  t.s.until = ctx.now + seconds;
}
export const once = (t: Table, pid: string) => (t.s.bets.some((b) => b.pid === pid) ? "err.alreadyBet" : null);
export function run(t: Table, ctx: GameCtx, seconds: number) { t.s.state = "running"; t.s.startedAt = ctx.now; t.s.until = ctx.now + seconds; }

const KEEP = new Set(["id", "game", "flooded", "limit", "boosts", "chip", "used", "log", "desk", "hall", "vip"]);
export function baseReset(t: Table) {
  const s = t.s as unknown as Record<string, unknown>;
  for (const k of Object.keys(s)) if (!KEEP.has(k)) delete s[k];
  Object.assign(t.s, { state: "idle", bets: [], until: 0, startedAt: 0 });
  t.secret = {};
}
