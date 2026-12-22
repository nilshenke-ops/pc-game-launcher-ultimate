// Live races on one course for 2 to 4 devices (3.213): Wandsprung and Gravity Run. Everybody runs the same seeded course and decides
// about the own runner alone; falls are compared by the time on the course, so a slow line costs nobody a point. Pure logic.
export const RACE_MAX = 4;
/** `out[i]`: course time at which runner i fell, null = still running. Everyone gets a point for each runner that fell before them. */
export function racePoints(base: number[], out: (number | null)[], same = 0.02): number[] {
  return base.map((b, i) => b + out.filter((o, j) => { const mine = out[i]; return j !== i && o !== null && (mine === null || mine > o + same); }).length);
}
/** The only one at the top with enough points, otherwise the match goes on. */
export function raceWinner(pts: number[], goal: number): number | null {
  const top = Math.max(...pts), lead = pts.flatMap((v, i) => (v === top ? [i] : []));
  return top >= goal && lead.length === 1 ? lead[0] : null;
}
/** Who runs next: everybody still there keeps the points, newcomers start with none. */
export function raceNext(seats: number[], pts: number[], here: number[]): { seats: number[]; pts: number[] } {
  const keep = seats.flatMap((s, i) => (here.includes(s) ? [{ s, p: pts[i] ?? 0 }] : []));
  const all = [...keep, ...here.filter((s) => !seats.includes(s)).map((s) => ({ s, p: 0 }))].slice(0, RACE_MAX);
  return { seats: all.map((x) => x.s), pts: all.map((x) => x.p) };
}
/** Later match, or a later round of the same match. */
export const laterRound = (m: number, r: number, m0: number, r0: number) => m > m0 || (m === m0 && r > r0);
