// Basketball on the whole court: two hoops, two teams, one ball. Numbers and arithmetic for the server, which decides, and for the
// pages, which draw the same ball. All places are counted from the middle of the court; team 0 plays towards -z, team 1 towards +z.
export const HOOPS = {
  x: 27, z: -178.4, /** middle line to hoop */ half: 8.8, rim: 2.75, /** how far one may walk to the sides and behind the hoops */ bx: 6.3, bz: 9.9, /** from here a basket counts three */ arc: 6.25,
  sizes: [1, 2, 3], time: 180, clock: 20, /** the bar: seconds until it is full, and where its green field lies */ fill: 0.7, zone: 0.6, g: 11, ball: 0.14, reach: 1.5,
} as const;
export type Team = 0 | 1;
export interface HoopSeat { pid: string; bot?: number; team: Team; score: number; /** holds the shot since */ charge?: number; /** reached for the ball */ reach?: number }
/** In somebody's hands, or in the air since t0 from p with the speed v. */
export type HoopBall = { k: "held"; by: number; since: number } | { k: "fly"; p: number[]; v: number[]; t0: number; by?: number; /** a pass for this seat */ to?: number; shot?: { team: Team; in: boolean; n: 2 | 3; t1: number; dunk?: true }; rest?: true };
export type HoopNote = { k: "goal" | "three" | "dunk" | "steal" | "block" | "clock" | "extra" | "miss"; team: Team; seat?: number; at: number; /** how the shot was let go: 2 perfect, 1 good, 0 just, -1 too early, -2 too late */ grade?: number };
export interface HoopMatch { sport: "hoops"; phase: "wait" | "play" | "over"; level: 0 | 1 | 2; size: 1 | 2 | 3; seats: HoopSeat[]; points: [number, number]; until: number; /** end of the game; 0 = the next basket decides */ end: number; ball?: HoopBall; /** who has it, and how long they may still keep it */ own?: Team; clockAt?: number; note?: HoopNote; best?: number; mark?: true }
export const aimZ = (t: Team) => (t ? 1 : -1) * HOOPS.half;
export const other = (t: Team) => (1 - t) as Team;
/** Where the ball is at a moment. */
export function flyAt(b: Extract<HoopBall, { k: "fly" }>, now: number): [number, number, number] {
  if (b.rest) return [b.p[0], b.p[1], b.p[2]]; const t = Math.max(0, now - b.t0); return [b.p[0] + b.v[0] * t, Math.max(HOOPS.ball, b.p[1] + b.v[1] * t - (HOOPS.g / 2) * t * t), b.p[2] + b.v[2] * t];
}
/** The speed with which something thrown from a lands on b after t seconds. */
export const toss = (a: readonly number[], b: readonly number[], t: number): number[] => [(b[0] - a[0]) / t, (b[1] - a[1]) / t + (HOOPS.g / 2) * t, (b[2] - a[2]) / t];
/** Half the width of the green field: near the hoop it is wide, from far away and with somebody in front of one it is narrow. */
export function greenHalf(d: number, guard: number, running: boolean): number {
  const near = d < 2.2, base = near ? 0.26 : Math.max(0.055, 0.15 - (d - 2.2) * 0.0155), close = Math.max(0, Math.min(1, (1.9 - guard) / 1.2)); return base * (1 - close * (near ? 0.35 : 0.5)) * (running && !near ? 0.72 : 1);
}
/** How near the closest of the others is, counted only from the front half: nobody is bothered by somebody left behind. */
export function guardOf(x: number, z: number, team: Team, all: readonly { x: number; z: number; team: Team }[]): number {
  const hx = -x, hz = aimZ(team) - z, h = Math.hypot(hx, hz) || 1; let best = 9; for (const o of all) { if (o.team === team) continue; const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz); best = Math.min(best, (dx * hx + dz * hz) / h < -0.35 ? d + 1 : d); } return best;
}
/** Starts: both teams in their own half, looking at each other. */
export const startAt = (team: Team, i: number) => ({ x: [0, -2.6, 2.6][i], z: -aimZ(team) * (i ? 0.42 : 0.16), yaw: team ? Math.PI : 0 });
