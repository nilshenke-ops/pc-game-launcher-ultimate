// The shared cash box. applyTransaction() is the only way money changes.
// It counts with BigInt: on endless trips the till can grow past the numbers a computer counts without mistakes.
import { MAX_MONEY } from "../shared/balance";

export interface Booking { id: string; pid: string; reason: string; /** whole and signed */ amount: number | bigint }

export class Ledger {
  private balance = 0n;
  private seen = new Set<string>();
  private serial = 0;
  log: Booking[] = [];

  /** What can be staked and paid with at once: never more than a safe whole number. */
  get money(): number { return this.balance > BigInt(MAX_MONEY) ? MAX_MONEY : Number(this.balance); }
  /** Every single chip. */
  get exact(): bigint { return this.balance; }

  nextId(reason: string): string { return `${reason}#${++this.serial}`; }

  /** Books a whole, signed amount. Returns false (and changes nothing) for a repeated id or an overdraft. */
  applyTransaction(b: Booking): boolean {
    if ((typeof b.amount === "number" && !Number.isInteger(b.amount)) || this.seen.has(b.id)) return false;
    const next = this.balance + BigInt(b.amount);
    if (next < 0n) return false;
    this.seen.add(b.id);
    this.balance = next;
    this.log.push(b);
    if (this.log.length > 500) this.log.shift();
    return true;
  }

  reset() { this.balance = 0n; this.seen.clear(); this.log = []; this.serial = 0; }
}
