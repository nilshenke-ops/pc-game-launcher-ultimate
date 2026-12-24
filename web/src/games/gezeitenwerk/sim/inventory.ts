import { item } from "../data/items";
import type { Slot } from "./types";
export type Inv = (Slot | null)[];
export const count = (inv: Inv, id: string) => { let n = 0; for (const s of inv) if (s && s.i === id) n += s.n; return n; };
/** adds as much as fits, returns what is left over */
export function add(inv: Inv, id: string, n: number): number {
  const max = item(id).stack;
  for (const s of inv) if (n > 0 && s && s.i === id && s.n < max) { const k = Math.min(n, max - s.n); s.n += k; n -= k; }
  for (let i = 0; i < inv.length && n > 0; i++) if (!inv[i]) { const k = Math.min(n, max); inv[i] = { i: id, n: k }; n -= k; }
  return n;
}
export const room = (inv: Inv, id: string) => { const max = item(id).stack; let n = 0; for (const s of inv) n += !s ? max : s.i === id ? max - s.n : 0; return n; };
/** removes up to n, returns how many were taken */
export function take(inv: Inv, id: string, n: number): number { let got = 0; for (let i = inv.length - 1; i >= 0 && got < n; i--) { const s = inv[i]; if (s && s.i === id) { const k = Math.min(s.n, n - got); s.n -= k; got += k; if (!s.n) inv[i] = null; } } return got; }
export function sort(inv: Inv) { const m = new Map<string, number>(); for (const s of inv) if (s) m.set(s.i, (m.get(s.i) ?? 0) + s.n); const L = inv.length; inv.fill(null); for (const [k, n] of [...m].sort((a, b) => item(a[0]).kind.localeCompare(item(b[0]).kind) || a[0].localeCompare(b[0]))) add(inv, k, n); inv.length = L; }
/** stores keep one number per good; this is how many slots that fills */
export const slotsUsed = (inv: Record<string, number>) => { let n = 0; for (const k in inv) n += Math.ceil(inv[k] / item(k).stack); return n; };
export const fits = (inv: Record<string, number>, slots: number, id: string) => { const st = item(id).stack, have = inv[id] ?? 0; return (have % st !== 0 ? st - (have % st) : 0) + Math.max(0, slots - slotsUsed(inv)) * st; };
