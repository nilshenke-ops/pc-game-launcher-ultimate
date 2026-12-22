// Every table game implements the same small interface: placeBet, start, onAction, resolve, reset
// (plus update for games that run over time).
import type { BetInfo, TableState } from "../../shared/protocol";
import type { GameId } from "../../shared/balance";
import type { Rng } from "../rng";

export interface GameCtx {
  now: number;
  rng: Rng;
  /** Players who are connected right now. */
  awake(): string[];
  /** Pays `factor × stake` for one bet (0 = lost). Applies items and events. */
  settle(table: TableState, bet: BetInfo, factor: number): void;
  refund(table: TableState, bet: BetInfo): void;
  note(key: string, p?: Record<string, string | number>, kind?: "good" | "bad" | "info"): void;
  fx(fx: string, extra?: { pid?: string; n?: number }): void;
  name(pid: string): string;
}

export interface Table { s: TableState; secret: Record<string, unknown> }

export interface GameModule {
  id: GameId;
  /** How many seconds further bets are collected after the first one (0 = starts at once, single player). */
  window: number;
  /** Returns an error key if this bet is not allowed. */
  placeBet(t: Table, pid: string, pick: number, ctx: GameCtx): string | null;
  start(t: Table, ctx: GameCtx): void;
  onAction(t: Table, pid: string, action: string, ctx: GameCtx): void;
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

export function baseReset(t: Table) {
  const s = t.s;
  s.state = "idle"; s.bets = []; s.until = 0; s.startedAt = 0;
  delete s.turn; delete s.result; delete s.reels; delete s.dice; delete s.multiplier; delete s.hand; delete s.dealer; delete s.opened; delete s.pressed;
  t.secret = {};
}
