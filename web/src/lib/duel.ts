// Online duel for games everybody plays on their own field (3.213): same start, same task, live scores. Pure logic.
export interface DuelRow { seat: number; name: string; s: number; over: boolean; fail: boolean; ms: number; gone: boolean; v?: unknown }
/** What every device repeats several times a second. `m`: number of the match, `o`: finished, `f`: gave up or lost. */
export interface DuelState { m: number; s: number; o: boolean; f: boolean; ms: number; v?: unknown }
export const fmtMs = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

/** < 0: a is better. `lower`: fewer is better; `time`: with equal scores the faster one wins. */
export function duelCompare(a: DuelRow, b: DuelRow, lower: boolean, time: boolean): number {
  const out = (r: DuelRow) => (r.fail || (r.gone && !r.over) ? 1 : 0);
  if (out(a) !== out(b)) return out(a) - out(b);
  if (out(a) && lower) return 0; // nobody solved it: no winner between the two
  if (a.s !== b.s) return lower ? a.s - b.s : b.s - a.s;
  return time ? Math.round(a.ms / 100) - Math.round(b.ms / 100) : 0;
}
/** Sorted best first with places; equal results share a place. */
export function duelRank(rows: DuelRow[], lower: boolean, time: boolean): (DuelRow & { place: number })[] {
  const l = [...rows].sort((a, b) => duelCompare(a, b, lower, time) || a.seat - b.seat);
  let place = 1;
  return l.map((r, i) => { if (i && duelCompare(l[i - 1], r, lower, time) !== 0) place = i + 1; return { ...r, place }; });
}
export const duelDone = (rows: DuelRow[]) => rows.length > 0 && rows.every((r) => r.over || r.gone);
/** Two people press start at the same moment: the later number wins, everybody ends up in the same match. */
export const newer = (m: number, than: number) => Number.isFinite(m) && m > than;
