// Games over a net as they really are: the ball flies by weight alone, bounces, and somebody has to get to it. Server and pages work out the
// same flight from the same few numbers. All places are counted from the middle of the court: x across, z along, side 0 stands at +z.
import { HOOPS } from "./hoops";
import { boxOf, COURTS, hoopsOf, rallyOf, sgn, sideOf, type Match, type Grade, type RallyId, type Stroke } from "./sport";

/** hw, hl = half width and length of the field, net = its height, floor = what the ball bounces on, r = ball, g = weight (a light ball falls slower), hop = how much
 *  speed is left after a bounce, arm = how far one reaches, low/high = between which heights, run = how fast a computer player runs, keep = where one may walk. */
export const FIELD: Record<RallyId, { hw: number; hl: number; net: number; floor: number; r: number; g: number; hop: number; arm: number; low: number; high: number; ideal: number; run: number; speed: readonly [number, number, number]; scatter: number; keep: { hx: number; near: number; far: number } }> = {
  tennis: { hw: 4.1, hl: 8.5, net: 0.95, floor: 0, r: 0.075, g: 9.2, hop: 0.74, arm: 1.95, low: 0.08, high: 2.75, ideal: 1, run: 4.6, speed: [10.2, 12.6, 15.2], scatter: 1, keep: { hx: 5.5, near: 0.7, far: 10.6 } },
  pingpong: { hw: 1.02, hl: 1.85, net: 0.97, floor: 0.805, r: 0.038, g: 6.6, hop: 0.86, arm: 1.5, low: 0.55, high: 2.1, ideal: 1.15, run: 2.4, speed: [3.7, 4.5, 5.5], scatter: 0.17, keep: { hx: 2.6, near: 2.2, far: 4.7 } },
  volley: { hw: 3.9, hl: 6.4, net: 2.26, floor: 0.04, r: 0.16, g: 6.2, hop: 0, arm: 1.6, low: 0.1, high: 2.75, ideal: 1.5, run: 4.2, speed: [7, 8, 9], scatter: 0.75, keep: { hx: 5.4, near: 0.45, far: 9.4 } },
};
interface Leg { t: number; p: [number, number, number]; v: [number, number, number] }
export interface Flight { legs: Leg[]; t0: number; /** first touch of the ground or the table: where and when */ land: [number, number, number]; /** the rally is over by then: second touch */ end: number; /** seat of whoever struck it; -1 = tossed up for a serve */ by: number; stroke: Stroke; grade: Grade; /** the first touch is outside the field */ out?: true }
const legAt = (l: Leg, g: number, t: number): [number, number, number] => { const s = t - l.t; return [l.p[0] + l.v[0] * s, l.p[1] + l.v[1] * s - (g / 2) * s * s, l.p[2] + l.v[2] * s]; };
export function ballAt(f: Flight, sport: RallyId, t: number): [number, number, number] { let l = f.legs[0]; for (const q of f.legs) if (q.t <= t) l = q; const p = legAt(l, FIELD[sport].g, Math.max(f.t0, t)), least = FIELD[sport].r + 0.01; if (t > f.end) { const e = legAt(l, FIELD[sport].g, f.end), k = Math.min(0.5, t - f.end); return [e[0] + l.v[0] * k * 0.4, Math.max(least, e[1]), e[2] + l.v[2] * k * 0.4]; } return [p[0], Math.max(least, p[1]), p[2]]; }
/** How often the ball has touched the ground by then. */
export const bounces = (f: Flight, t: number) => f.legs.filter((l) => l.t <= t).length - 1;
/** When something that starts at height y with speed vy comes down to h; NaN if it never gets there. */
const down = (y: number, vy: number, h: number, g: number) => (vy + Math.sqrt(vy * vy + 2 * g * (y - h))) / g;
/** The whole flight up to the second touch. */
export function flight(sport: RallyId, p: readonly number[], v: readonly number[], t0: number, by: number, stroke: Stroke, grade: Grade): Flight {
  const F = FIELD[sport], legs: Leg[] = [{ t: t0, p: [p[0], p[1], p[2]], v: [v[0], v[1], v[2]] }], over = (x: number, z: number) => sport !== "pingpong" || (Math.abs(x) <= F.hw + F.r && Math.abs(z) <= F.hl + F.r); let land: [number, number, number] | null = null, end = t0;
  for (let n = 0; n < 2; n++) {
    const l = legs[legs.length - 1], h = F.floor + F.r, s = down(l.p[1], l.v[1], h, F.g), at = legAt(l, F.g, l.t + s), ground = !(s > 0) || !over(at[0], at[2]), s2 = ground ? down(l.p[1], l.v[1], F.r, F.g) : s, q = ground ? legAt(l, F.g, l.t + s2) : at, t = l.t + s2; end = t; land ??= [q[0], q[2], t];
    if (ground && sport === "pingpong") break; if (n === 1 || !F.hop) break; legs.push({ t, p: [q[0], h, q[2]], v: [l.v[0] * F.hop, -(l.v[1] - F.g * s2) * F.hop, l.v[2] * F.hop] });
  }
  return { legs, t0, land: land!, end, by, stroke, grade, ...(Math.abs(land![0]) > F.hw + F.r || Math.abs(land![1]) > F.hl + F.r ? { out: true as const } : {}) };
}
/** The speed that brings a ball from p to a place on the ground, over the net, at about so many metres a second; `slow` = at least so many seconds. */
export function aimed(sport: RallyId, p: readonly number[], x: number, z: number, speed: number, slow = 0): [number, number, number] {
  const F = FIELD[sport], d = Math.hypot(x - p[0], z - p[2]), cross = p[2] * z < 0; let T = Math.max(slow, 0.22, d / speed), v: [number, number, number] = [0, 0, 0];
  for (let n = 0; n < 60; n++) { v = [(x - p[0]) / T, (F.floor + F.r - p[1] + (F.g / 2) * T * T) / T, (z - p[2]) / T]; if (!cross) break; const s = -p[2] / v[2], y = p[1] + v[1] * s - (F.g / 2) * s * s; if (y >= F.net + F.r + (sport === "pingpong" ? 0.05 : 0.14)) break; T *= 1.035; } return v;
}
/** Where somebody aims who stands at x, z and looks that way: the line of sight says left or right, looking up says how deep. */
export function aimSpot(sport: RallyId, side: 0 | 1, x: number, z: number, yaw: number, pitch: number): [number, number] {
  const F = FIELD[sport], s = sgn(side), k = Math.max(0, Math.min(1, (pitch + 0.34) / 0.46)), tz = -s * F.hl * (0.3 + 0.62 * k), dx = -Math.sin(yaw), dz = -Math.cos(yaw), ahead = -dz * s, tx = ahead > 0.2 ? x + (dx / (ahead * -s)) * (tz - z) : 0; return [Math.max(-F.hw * 0.92, Math.min(F.hw * 0.92, tx)), tz];
}
/** Volleyball: a high ball for somebody on the own side, in the direction one looks, near the net. */
export function passSpot(side: 0 | 1, x: number, z: number, yaw: number, mate?: { x: number; z: number }): [number, number] { const s = sgn(side), dx = -Math.sin(yaw), at = mate ? mate.x * 0.55 + (x + dx * 2.4) * 0.45 : x + dx * 1.6; void z; return [Math.max(-3.1, Math.min(3.1, at)), s * 1.9]; }
/** Against easy computer players the own arm reaches further. */
export const HELP = [1.3, 1.12, 1] as const;
/** How well the ball can be struck from here: 0 in the best place, 1 just in reach, more = out of reach. Jumping lifts the arm. */
export function contact(sport: RallyId, p: readonly number[], x: number, y: number, z: number, help = 1): number {
  const F = FIELD[sport], h = p[1] - y, d = Math.hypot(p[0] - x, p[2] - z); if (d > F.arm * help || h < F.low || h > F.high) return 9; return Math.max(Math.abs(d - F.arm * 0.4) / (F.arm * (help - 0.4)), Math.abs(h - F.ideal) / 1.9);
}
export const gradeAt = (q: number): Grade => (q < 0.42 ? 2 : q < 0.74 ? 1 : 0);
/** May this seat strike now? In table tennis the ball has to touch the own half of the table first. */
export function mayHit(sport: RallyId, f: Flight, seat: number, size: number, t: number): boolean {
  if (f.by < 0) return true; if (sport === "volley") return f.by !== seat || size < 2 ? true : false; if (sideOf(f.by) === sideOf(seat)) return false; return sport === "tennis" || (!f.out && bounces(f, t) >= 1);
}
/** Where one may walk during a match. */
export function keepOf(sport: RallyId, side: 0 | 1) { const k = FIELD[sport].keep, s = sgn(side); return { x: 0, z: (s * (k.near + k.far)) / 2, hx: k.hx, hz: (k.far - k.near) / 2 }; }
/** A ball tossed up by whoever serves, a little in front of the right shoulder. */
export function tossed(sport: RallyId, side: 0 | 1, x: number, z: number, t: number): Flight { const s = sgn(side), up = sport === "tennis" ? 4.9 : sport === "volley" ? 4.4 : 2.9; return flight(sport, [x + 0.3 * s, 1.15, z - 0.55 * s], [0, up, -0.12 * s], t, -1, "serve", 1); }
/** The first moment at which a ball can be taken somewhere in the own half, for the computer players. */
export function meet(sport: RallyId, f: Flight, side: 0 | 1, from: { x: number; z: number }, now: number, pace: number, high = false): { t: number; x: number; z: number; late: number } | null {
  const F = FIELD[sport], s = sgn(side); let best: { t: number; x: number; z: number; late: number } | null = null;
  for (let t = Math.max(now + 0.12, f.t0 + 0.2); t < f.end - 0.02; t += 0.03) {
    const p = ballAt(f, sport, t); if (p[2] * s < 0.15 || (sport !== "volley" && bounces(f, t) < 1) || p[1] < F.low + 0.35 || p[1] > (high ? 2.7 : F.ideal + 0.55) || (high && p[1] < 2)) continue; const z = p[2] + s * 0.6, late = (Math.max(0, Math.hypot(p[0] - from.x, z - from.z) - 0.35) / (F.run * pace)) - (t - now), q = { t, x: p[0], z, late };
    if (late <= 0 && Math.abs(p[1] - F.ideal) < 0.35) return q; if (!best || q.late < best.late - 0.02) best = q;
  } return best;
}
/** The part of the ground somebody may walk on during a match, in the world. */
export function fieldFor(m: Match, seat: number): { x: number; z: number; hx: number; hz: number } | undefined { const s = m.seats[seat]; if (!s) return undefined; if (hoopsOf(m)) return { x: HOOPS.x, z: HOOPS.z, hx: HOOPS.bx, hz: HOOPS.bz }; if (rallyOf(m)) { const c = COURTS[m.sport], k = keepOf(m.sport, sideOf(seat)); return { x: c.x + k.x, z: c.z + k.z, hx: k.hx, hz: k.hz }; } return boxOf(m.sport, seat, m.seats[seat]); }
