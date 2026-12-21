// Minigame hub helpers (3.199): recently played, play counts, favourites and the daily pick. Pure functions over plain data.
export type Plays = { recent: string[]; count: Record<string, number> };
export const EMPTY_PLAYS: Plays = { recent: [], count: {} };

/** Note one start of a game: it moves to the front of "recent" (max `keep`) and its counter goes up. */
export function recordPlay(p: Plays, id: string, keep = 8): Plays {
  return { recent: [id, ...p.recent.filter((x) => x !== id)].slice(0, keep), count: { ...p.count, [id]: (p.count[id] ?? 0) + 1 } };
}
export const toggleId = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** Same game for everyone on the same day; never yesterday's game twice in a row. */
export function dailyPick(ids: string[], date: Date): string | undefined {
  if (!ids.length) return undefined;
  const n = ids.length, d = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  if (n === 1) return ids[0];
  // walk the list with a step that shares no factor with n: every game comes up once per cycle, never twice in a row
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  let step = Math.max(1, Math.floor(n * 0.618)); while (gcd(step, n) !== 1) step++;
  return ids[(((d * step) % n) + n) % n];
}
/** A random game that is not the one just played. */
export function randomGame(ids: string[], avoid?: string, rnd = Math.random): string | undefined {
  const pool = ids.length > 1 && avoid ? ids.filter((x) => x !== avoid) : ids;
  return pool.length ? pool[Math.floor(rnd() * pool.length)] : undefined;
}
/** Case- and accent-insensitive match over label, text and tags. */
export function matchGame(q: string, fields: string[]): boolean {
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
  const words = norm(q).split(/\s+/).filter(Boolean); if (!words.length) return true;
  const hay = norm(fields.join(" "));
  return words.every((w) => hay.includes(w));
}
