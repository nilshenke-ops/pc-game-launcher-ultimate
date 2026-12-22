// The shared cash box. applyTransaction() is the only way money changes.
export interface Booking { id: string; pid: string; reason: string; amount: number }

export class Ledger {
  private balance = 0;
  private seen = new Set<string>();
  private serial = 0;
  log: Booking[] = [];

  get money(): number { return this.balance; }

  nextId(reason: string): string { return `${reason}#${++this.serial}`; }

  /** Books a whole, signed amount. Returns false (and changes nothing) for a repeated id or an overdraft. */
  applyTransaction(b: Booking): boolean {
    if (!Number.isSafeInteger(b.amount) || this.seen.has(b.id)) return false;
    if (this.balance + b.amount < 0) return false;
    this.seen.add(b.id);
    this.balance += b.amount;
    this.log.push(b);
    if (this.log.length > 500) this.log.shift();
    return true;
  }

  reset() { this.balance = 0; this.seen.clear(); this.log = []; this.serial = 0; }
}
