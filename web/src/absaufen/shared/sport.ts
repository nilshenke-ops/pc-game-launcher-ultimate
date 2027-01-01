// The sports ground behind the ride park: where every court stands, the rules, and the flight of every ball. Pure arithmetic, so that
// the server decides with exactly the picture the pages draw. Nothing here has to do with money: one plays for the fun of it, and for
// a mark on the first victory of a day.
import type { HoopMatch } from "./hoops";
export const SPORTS = ["tennis", "pingpong", "volley", "hoops", "basket", "bowling", "archery", "cans"] as const;
export type SportId = (typeof SPORTS)[number];
export type RallyId = "tennis" | "pingpong" | "volley";
export type SoloId = Exclude<SportId, RallyId | "hoops">;
export const isRally = (s: SportId): s is RallyId => s === "tennis" || s === "pingpong" || s === "volley";
/** The whole ground, and the way in from the ride park. */
export const GROUND = { x0: -42, x1: 42, z0: -221, z1: -153, gate: { x: 11.8, z: -152.4, half: 3.6 } } as const;
/** Middle of the court (rally) or middle of the line one plays from (alone); lanes stand `lane` metres apart. `board` = where one joins. */
export const COURTS: Record<SportId, { x: number; z: number; lane: number; board: { x: number; z: number } }> = {
  tennis: { x: -28, z: -179, lane: 0, board: { x: -22, z: -167.4 } }, volley: { x: -9.5, z: -179, lane: 0, board: { x: -4.6, z: -167.4 } }, pingpong: { x: 7.5, z: -177.4, lane: 0, board: { x: 11.4, z: -170.4 } }, basket: { x: 27, z: -187.2, lane: 0, board: { x: 18.5, z: -182.2 } }, hoops: { x: 27, z: -178.4, lane: 0, board: { x: 18.5, z: -170 } },
  bowling: { x: -28, z: -201, lane: 2.3, board: { x: -20.2, z: -196.8 } }, archery: { x: 1, z: -198.6, lane: 3, board: { x: 9.8, z: -196.8 } }, cans: { x: 28, z: -200, lane: 3.4, board: { x: 18.8, z: -197 } },
};
/** What stands around the courts: [x, z, turn] of the stands, the big cup, trees [x, z, size], lamps and benches. */
export const SPORT_SPOTS = {
  stands: [[-1.7, -179, -Math.PI / 2], [36.4, -178.4, -Math.PI / 2]], cup: [0, -159.6],
  trees: [[-38.6, -157, 1], [-20.4, -156.6, 0.9], [20.6, -156.8, 0.95], [37.6, -157.4, 1.1], [-39.4, -170, 0.9], [-39.2, -188.6, 1], [17.4, -188.6, 0.8], [39.4, -193.6, 0.9], [-16, -205, 1], [-12.4, -214, 1.1], [13.8, -206, 0.95], [15.6, -215.6, 1.1], [39, -206, 1], [39.4, -217, 1.05], [-38.8, -206, 1], [-38.6, -217, 1.1]],
  lamps: [[4, -160.8], [-10, -160.8], [22, -160.8], [-26, -160.8], [36, -160.8], [-20.4, -172], [-20.4, -186], [18.2, -176], [-12, -196.8], [13.6, -196.8], [37.6, -196.4]], benches: [[-6, -160.9, 0], [6.4, -160.9, 0], [17.4, -160.9, 0], [-14.8, -196.6, 0], [12.2, -191, 0]],
} as const;
export const SEATS = { rally: 2, solo: 4 } as const;
export const LEVELS = [0, 1, 2] as const;
export type SportLevel = (typeof LEVELS)[number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;

// ───────────────────────── over the net ─────────────────────────
/** half = half the width one aims at, base = how far from the net one stands, dur = seconds of an easy stroke, least = of the hardest, run = metres a second,
 *  bounce = where in the flight the ball touches the ground (0 = never), apex = how high it flies, hit = height at which it is struck. */
export const RALLY: Record<RallyId, { half: number; base: number; net: number; dur: number; least: number; run: number; bounce: number; apex: number; hop: number; floor: number; hit: number; points: number; most: number }> = {
  tennis: { half: 3.5, base: 7.8, net: 0.95, dur: 1.5, least: 0.86, run: 5.6, bounce: 0.7, apex: 2, hop: 0.45, floor: 0, hit: 0.95, points: 4, most: 99 },
  pingpong: { half: 0.95, base: 2.3, net: 0.95, dur: 1.02, least: 0.6, run: 2.6, bounce: 0.6, apex: 0.45, hop: 0.16, floor: 0.8, hit: 1.05, points: 7, most: 11 },
  volley: { half: 3.2, base: 4.4, net: 2.3, dur: 1.25, least: 0.78, run: 5, bounce: 0, apex: 2.6, hop: 0, floor: 0, hit: 0.9, points: 5, most: 8 },
};
/** Seconds around the right moment: perfect, good, just about. */
export const TIMING_OK = { perfect: 0.065, good: 0.135, late: 0.25, /** presses this long before it do not count at all */ far: 0.42 } as const;
export type Stroke = "serve" | "drive" | "lob" | "bump" | "set" | "spike" | "block";
export type Grade = 0 | 1 | 2; // just about, good, perfect
export interface Flight { from: [number, number, number]; to: [number, number, number]; /** leaves and arrives */ t0: number; t1: number; /** who has to strike it next */ next: number; /** seat of whoever struck it */ by?: number; stroke: Stroke; grade: Grade; bounce: number; apex: number; hop: number }
export interface Run { x0: number; x1: number; z0: number; z1: number; t0: number; t1: number }
const smooth = (k: number) => { const c = clamp(k, 0, 1); return c * c * (3 - 2 * c); };
export const runAt = (r: Run, t: number) => { const k = r.t1 > r.t0 ? smooth((t - r.t0) / (r.t1 - r.t0)) : 1; return { x: mix(r.x0, r.x1, k), z: mix(r.z0, r.z1, k), moving: t < r.t1 && Math.abs(r.x1 - r.x0) + Math.abs(r.z1 - r.z0) > 0.15 }; };
/** Where the ball is; after `t1` it goes on for a moment, because somebody has missed it. Local to the court: x across, z along, side 0 at +z. */
export function ballAt(f: Flight, t: number, floor: number): [number, number, number] {
  const u = (t - f.t0) / (f.t1 - f.t0), x = f.from[0] + (f.to[0] - f.from[0]) * u, z = f.from[2] + (f.to[2] - f.from[2]) * u; let y: number;
  if (f.bounce > 0 && u < f.bounce) { const s = Math.max(0, u / f.bounce); y = mix(f.from[1], floor, s) + 4 * f.apex * s * (1 - s); }
  else if (f.bounce > 0) { const s = (u - f.bounce) / (1 - f.bounce); y = floor + (f.to[1] - floor) * s + 4 * f.hop * s * (1 - s); if (u > 1) y = Math.max(0.05, f.to[1] - (u - 1) * 1.6); }
  else y = Math.max(0.12, mix(f.from[1], f.to[1], u) + 4 * f.apex * u * (1 - u));
  return [x, y, z];
}
/** Seats of a match over the net: 0 and 1, with two a side also 2 and 3; even ones stand in the south. The points of a side are kept by 0 and 1. */
export const sideOf = (seat: number) => (seat % 2) as 0 | 1;
/** Most people in a match, and most on one side. */
export const MOST = (s: SportId) => (s === "hoops" ? 6 : 4);
export interface RallySeat { pid: string; team: 0 | 1; /** a computer player: number of its name and clothes */ bot?: number; score: number; /** tennis: games won */ games: number; /** how well it goes, 0 to 3: perfect strokes in a row */ heat: number; run: Run }
export interface RallyMatch {
  sport: RallyId; phase: "wait" | "serve" | "toss" | "play" | "point" | "over"; level: SportLevel; size: 1 | 2; seats: RallySeat[]; /** seat of whoever serves */ serve: number; ball?: Flight; /** strokes in this rally */ hits: number; /** volleyball: 1 bump, 2 set, 3 spike */ touch: number;
  /** serves nobody struck: the second one costs the point */ fails?: number;
  until: number; /** the last point */ last?: { side: 0 | 1; why: "miss" | "early" | "late" | "ace" | "block" | "far" | "serve" }; winner?: 0 | 1; /** one mark for the first victory of the day */ mark?: true;
  /** what the last stroke was like, for the words above the heads */ note?: { side: 0 | 1; seat: number; grade: Grade | -1; at: number; off: number };
}
/** The side of the court one stands on, in local coordinates: +1 for side 0 (south, looks north), -1 for side 1. */
export const sgn = (side: 0 | 1) => (side ? -1 : 1);
export const home = (sport: RallyId, seat: number, size = 1) => ({ x: size > 1 ? (seat < 2 ? -1 : 1) * sgn(sideOf(seat)) * RALLY[sport].half * 0.5 : 0, z: sgn(sideOf(seat)) * RALLY[sport].base });
/** Tennis counts 0, 15, 30, 40. */
export function tennisWords(a: number, b: number): [string, string] { const w = ["0", "15", "30", "40"]; if (a >= 3 && b >= 3) return a === b ? ["40", "40"] : a > b ? ["A", "40"] : ["40", "A"]; return [w[Math.min(3, a)], w[Math.min(3, b)]]; }
/** Has this side won the game (tennis) or the match? */
export function decided(sport: RallyId, a: number, b: number): 0 | 1 | -1 { const r = RALLY[sport], hi = Math.max(a, b); if (hi < r.points || (Math.abs(a - b) < 2 && hi < r.most)) return -1; return a > b ? 0 : 1; }
export const GAMES = 2;
/** How much harder a ball is to reach: 1 = just in time, more = only with luck, and from 1.5 on not at all. */
export function stretch(sport: RallyId, run: { x: number }, to: number, seconds: number) { return Math.max(0, Math.abs(to - run.x) - (sport === "pingpong" ? 0.35 : 0.9)) / (RALLY[sport].run * Math.max(0.2, seconds)); }
export const windowOf = (reach: number) => TIMING_OK.late * (reach <= 0.8 ? 1 : reach < 1.5 ? 1 - (reach - 0.8) * 0.9 : 0);
export function gradeOf(off: number, reach: number): Grade | -1 { const w = windowOf(reach) / TIMING_OK.late, d = Math.abs(off); return w <= 0 || d > TIMING_OK.late * w ? -1 : d <= TIMING_OK.perfect * w ? 2 : d <= TIMING_OK.good * w ? 1 : 0; }

// ───────────────────────── bowling ─────────────────────────
export const LANE = { half: 0.53, long: 11, ball: 0.12, pin: 0.062, gap: 0.31, frames: 5 } as const;
/** The ten pins: [x, distance from the line]. */
export const PINS: readonly (readonly [number, number])[] = [0, 1, 2, 3].flatMap((row) => Array.from({ length: row + 1 }, (_, i) => [(i - row / 2) * LANE.gap, LANE.long + row * LANE.gap * 0.866] as const));
export interface Throw { /** where / aim across, -1 to 1 */ a: number; /** aim up and down, or the curve of a bowling ball */ b: number; /** strength 0 to 1 */ p: number }
export interface Rolled { /** the ball every 1/60 s: across, along */ ball: [number, number][]; /** each pin every 1/60 s, only while anything moves */ pins: [number, number][][]; /** moment a pin was hit, in 1/60 s, or -1 */ hit: number[]; /** pins still standing, bit by bit */ left: number; gutter: boolean }
/** A ball rolls into the pins. The same throw always knocks over the same pins: no luck, only aim. */
export function roll(t: Throw, standing: number): Rolled {
  const H = 1 / 240, x0 = clamp(t.a, -1, 1) * (LANE.half - LANE.ball), v = 5.2 + 3.6 * clamp(t.p, 0, 1), wild = Math.max(0, t.p - 0.92) * 2.2; let x = x0, y = 0, vx = 0, vy = v, gutter = false;
  const p = PINS.map(([px, py], i) => ({ x: px, y: py, vx: 0, vy: 0, on: (standing >> i) & 1, ox: px, oy: py })), out: Rolled = { ball: [], pins: [], hit: PINS.map(() => -1), left: 0, gutter: false };
  for (let n = 0; n < 240 * 5; n++) {
    if (n % 4 === 0) { out.ball.push([x, y]); out.pins.push(p.map((q) => [q.x, q.y])); }
    if (!gutter) { const k = Math.min(1, y / LANE.long); vx += clamp(t.b, -1, 1) * 1.15 * k * k * H * (7 / v) * 1.9; vx += wild * Math.sign(t.b || t.a || 1) * k * H; }
    x += vx * H; y += vy * H; if (!gutter && Math.abs(x) > LANE.half) { gutter = true; vx = 0; x = Math.sign(x) * (LANE.half + 0.1); }
    if (y > LANE.long - 1) for (let i = 0; i < p.length; i++) {
      const q = p[i]; if (!q.on) continue;
      if (!gutter) { const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy), r = LANE.ball + LANE.pin; if (d < r && d > 1e-6) { const nx = dx / d, ny = dy / d, rel = (vx - q.vx) * nx + (vy - q.vy) * ny; if (rel > 0) { const j = (1.72 * rel) / (1 / 4.2 + 1); q.vx += j * nx; q.vy += j * ny; vx -= (j / 4.2) * nx; vy -= (j / 4.2) * ny; if (out.hit[i] < 0) out.hit[i] = out.ball.length; } q.x = x + nx * r; q.y = y + ny * r; } }
      for (let m = i + 1; m < p.length; m++) { const o = p[m]; if (!o.on) continue; const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy), far = LANE.pin * 2 + (Math.hypot(q.vx, q.vy) + Math.hypot(o.vx, o.vy) > 0.4 ? 0.035 : 0); /* a falling pin reaches further than a standing one */ if (d < far && d > 1e-6) { const nx = dx / d, ny = dy / d, rel = (q.vx - o.vx) * nx + (q.vy - o.vy) * ny; if (rel > 0) { const j = rel * 0.75; q.vx -= j * nx; q.vy -= j * ny; o.vx += j * nx; o.vy += j * ny; if (out.hit[m] < 0 && j > 0.2) out.hit[m] = out.ball.length; if (out.hit[i] < 0 && j > 0.2) out.hit[i] = out.ball.length; } } }
      const s = Math.hypot(q.vx, q.vy); if (s > 0) { const e = Math.max(0, s - 2.6 * H) / s; q.vx *= e; q.vy *= e; q.x += q.vx * H; q.y += q.vy * H; }
    }
    if (y > LANE.long + 2.2 && p.every((q) => !q.on || Math.hypot(q.vx, q.vy) < 0.05)) break;
  }
  p.forEach((q, i) => { if (q.on && Math.hypot(q.x - q.ox, q.y - q.oy) < 0.045) out.left |= 1 << i; }); out.gutter = gutter; return out;
}
export const FULL = 1023;
export const bits = (n: number) => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
/** Points frame by frame; null = still open, because a strike or a spare counts what comes after. The last frame has up to three balls. */
export function bowlScore(rolls: readonly number[], frames: number = LANE.frames): { frames: { balls: number[]; sum: number | null }[]; total: number; over: boolean; /** pins standing for the next ball */ fresh: boolean; frame: number } {
  const out: { balls: number[]; sum: number | null }[] = []; let i = 0, total = 0, open = false;
  for (let f = 0; f < frames; f++) {
    const last = f === frames - 1, a = rolls[i], b = rolls[i + 1], c = rolls[i + 2]; if (a === undefined) { out.push({ balls: [], sum: null }); open = true; continue; }
    const strike = a === 10, spare = !strike && b !== undefined && a + b === 10, need = strike || spare ? 3 : 2, have = [a, b, c].slice(0, need).filter((x) => x !== undefined), done = have.length === need;
    const balls = last ? have : strike ? [a] : [a, b].filter((x) => x !== undefined); if (done && !open) { total += have.reduce((s, x) => s + x, 0); out.push({ balls, sum: total }); } else { open = true; out.push({ balls, sum: null }); }
    i += last ? balls.length : strike ? 1 : 2;
  }
  const n = out.findIndex((f, k) => { const last = k === frames - 1, [a, b] = f.balls; return last ? f.balls.length < (a === 10 || (a ?? 0) + (b ?? 0) === 10 ? 3 : 2) : f.balls.length < (a === 10 ? 1 : 2); }), at = n < 0 ? frames - 1 : n, q = out[at].balls;
  const fresh = q.length === 0 || (at === frames - 1 && ((q.length === 1 && q[0] === 10) || (q.length === 2 && (q[1] === 10 && q[0] === 10 || q[0] + q[1] === 10)))); return { frames: out, total, over: n < 0, fresh, frame: at };
}

// ───────────────────────── archery ─────────────────────────
export const ARCHERY = { /** metres to the target, one after the other */ far: [11, 15.5, 19.5] as const, arrows: 3, radius: 0.62, height: 1.35, speed: 34, /** the first sway is wide, after a second and a half it is smallest, then the arm gets tired */ calm: 1.5, tired: 3.6 } as const;
/** How much the aim wanders, in metres on the target 12 m away, after drawing for so long. */
export const swayOf = (s: number) => (s < ARCHERY.calm ? mix(0.34, 0.045, smooth(s / ARCHERY.calm)) : s < ARCHERY.tired ? 0.045 : Math.min(0.3, 0.045 + (s - ARCHERY.tired) * 0.12));
export const swayAt = (t: number, s: number): [number, number] => { const w = swayOf(s); return [Math.sin(t * 2.3) * w + Math.sin(t * 5.1) * w * 0.3, Math.cos(t * 1.9) * w * 0.8 + Math.sin(t * 4.3) * w * 0.25]; };
/** The way an arrow leaves the line of sight: down by gravity (the first distance is set in the sight), sideways by the wind. */
export function drift(far: number, wind: number): { x: number; y: number } { const s = far / ARCHERY.speed, s0 = ARCHERY.far[0] / ARCHERY.speed; return { x: wind * s * 0.55, y: -4.9 * (s * s - s0 * s0) }; }
export const ringOf = (dx: number, dy: number) => { const d = Math.hypot(dx, dy) / ARCHERY.radius; return d > 1.02 ? 0 : Math.max(1, 10 - Math.floor(d * 10)); };
/** Aim in metres from the middle of the target. */
export function shoot(t: Throw, far: number, wind: number): { x: number; y: number; points: number } { const d = drift(far, wind), weak = 1 - clamp(t.p, 0, 1), x = t.a * 3 + d.x, y = t.b * 3 + d.y - weak * weak * 2.4; return { x, y, points: ringOf(x, y) }; }

// ───────────────────────── basketball ─────────────────────────
/** Five places around the hoop, three balls each; the last one of every place is golden and counts double. */
export const BASKET = { spots: [-72, -38, 0, 38, 72] as const, r: [4.6, 5.2, 5.6, 5.2, 4.6] as const, balls: 3, hoop: 2.75, /** middle of the green field and its half width */ zone: [0.6, 0.66, 0.72, 0.66, 0.6] as const, half: 0.075, swish: 0.03, /** the bar fills up in so many seconds */ fill: 1.15 } as const;
export const basketSpot = (i: number) => { const a = (BASKET.spots[i] * Math.PI) / 180, r = BASKET.r[i]; return { x: Math.sin(a) * r, z: Math.cos(a) * r }; };
/** Two in a row light the ball: the green field grows a little. */
export const zoneHalf = (streak: number) => BASKET.half * (streak >= 2 ? 1.3 : 1);
export function basket(p: number, spot: number, gold: boolean, streak: number): { in: boolean; swish: boolean; off: number; points: number } { const off = clamp(p, 0, 1) - BASKET.zone[spot], ok = Math.abs(off) <= zoneHalf(streak); return { in: ok, swish: Math.abs(off) <= BASKET.swish, off, points: ok ? (gold ? 4 : 2) + (Math.abs(off) <= BASKET.swish ? 1 : 0) : 0 }; }

// ───────────────────────── cans ─────────────────────────
export const CANS_R = 0.13, CANS_H = 0.3, CANS_BALL = 0.1;
export const CANS = { far: 5, shelf: 0.95, balls: 3, clear: 3, spare: 2 } as const;
export interface Can { x: number; y: number; /** numbers of the cans it stands on */ on: number[] }
const tower = (rows: number[], x = 0, base = 0): Can[] => { const out: Can[] = []; let under: number[] = []; rows.forEach((n, r) => { const now: number[] = []; for (let i = 0; i < n; i++) { const on = under.filter((u) => Math.abs(out[u].x - (x + (i - (n - 1) / 2) * 0.29)) < 0.2); now.push(out.length); out.push({ x: x + (i - (n - 1) / 2) * 0.29, y: r * CANS_H, on }); } under = now; }); return out.map((c) => ({ ...c, on: c.on.map((o) => o + base) })); };
/** Three rounds: a pyramid of six, one of ten, and two towers with a bridge of cans between them. */
export const STACKS: readonly (readonly Can[])[] = [tower([3, 2, 1]), tower([4, 3, 2, 1]), (() => { const l = tower([2, 1, 1], -0.75), r = tower([2, 1, 1], 0.75, l.length), n = l.length + r.length; return [...l, ...r, { x: -0.15, y: 0, on: [] }, { x: 0.15, y: 0, on: [] }, { x: 0, y: CANS_H, on: [n, n + 1] }]; })()];
/** What a ball knocks over: the cans it meets, their neighbours when it is thrown hard, and everything that stood on them. */
export function knock(t: Throw, stack: number, standing: number): { x: number; y: number; left: number; /** order in which they go, with the push sideways */ fall: { i: number; push: number; late: number }[] } {
  const cans = STACKS[stack], weak = 1 - clamp(t.p, 0, 1), x = t.a * 2.2, y = t.b * 1.6 - weak * weak * 1.1, fall: { i: number; push: number; late: number }[] = [], down = new Set<number>(), up = (i: number) => ((standing >> i) & 1) === 1 && !down.has(i), drop = (i: number, push: number, late: number) => { if (up(i)) { down.add(i); fall.push({ i, push, late }); } };
  cans.forEach((c, i) => { if (up(i) && Math.abs(c.x - x) < CANS_R + CANS_BALL * 0.85 && Math.abs(c.y + CANS_H / 2 - y) < CANS_H / 2 + CANS_BALL * 0.8) drop(i, clamp((c.x - x) * 7, -1, 1), 0); });
  if (t.p > 0.45) for (const f of [...fall]) cans.forEach((c, i) => { const d = c.x - cans[f.i].x; if (up(i) && Math.abs(c.y - cans[f.i].y) < 0.05 && Math.abs(d) < 0.33 && d * f.push > 0.02 && Math.abs(f.push) > 0.18) drop(i, f.push * 0.7, 0.07); });
  for (let again = true, late = 0.12; again; late += 0.1) { again = false; cans.forEach((c, i) => { if (up(i) && c.on.length && c.on.some((o) => !up(o))) { const gone = c.on.filter((o) => !up(o)); drop(i, clamp(gone.reduce((s, o) => s + cans[o].x - c.x, 0) * 3, -1, 1), late); again = true; } }); }
  let left = standing; for (const i of down) left &= ~(1 << i); return { x, y, left, fall };
}
export const stackFull = (n: number) => (1 << STACKS[n].length) - 1;

// ───────────────────────── everybody for himself ─────────────────────────
export interface SoloSeat { pid: string; team: 0 | 1; bot?: number; score: number; /** bowling: pins of every ball; otherwise points of every try */ tries: number[]; /** pins or cans still standing */ left: number; done: boolean; /** the last try, for the picture */ shot?: { n: number; at: number; t: Throw; /** what stood before, and which stage it was */ was: number; stage: number }; /** hits in a row */ streak: number; /** not before */ next: number }
export interface SoloMatch { sport: SoloId; phase: "wait" | "play" | "over"; level: SportLevel; /** 1 = everybody for himself, 2 = two teams whose points are added up */ size: 1 | 2; /** the team that won */ top?: 0 | 1; seats: SoloSeat[]; until: number; /** archery: wind per distance */ wind: number[]; best?: number; mark?: true }
export type Match = RallyMatch | SoloMatch | HoopMatch;
export const soloOf = (m: Match | undefined): m is SoloMatch => !!m && !isRally(m.sport) && m.sport !== "hoops";
export const hoopsOf = (m: Match | undefined): m is HoopMatch => m?.sport === "hoops";
/** Does this seat belong to the winners? */
export function wonBy(m: Match, seat: number): boolean { const s = m.seats[seat]; if (!s || m.phase !== "over") return false; if (hoopsOf(m)) return (m.points[0] > m.points[1]) === (s.team === 0); if (rallyOf(m)) return m.winner === sideOf(seat); return m.size > 1 ? m.top === s.team : m.best === seat; }
export const teamSum = (m: SoloMatch, t: 0 | 1) => m.seats.reduce((n, s) => n + (s.team === t ? s.score : 0), 0);
/** Both are played on the same ground. */
export const TWIN: Partial<Record<SportId, SportId>> = { hoops: "basket", basket: "hoops" };
export const rallyOf = (m: Match | undefined): m is RallyMatch => !!m && isRally(m.sport);
export const TRIES = { basket: BASKET.spots.length * BASKET.balls, archery: ARCHERY.far.length * ARCHERY.arrows, cans: STACKS.length * CANS.balls } as const;
/** Seconds a picture of a try takes until the next one may begin. */
export const PAUSE: Record<SoloId, number> = { bowling: 3.6, archery: 1.9, basket: 1.25, cans: 1.7 };
/** Where somebody stands for the next try: spot, distance or stack. Cans go on to the next stack as soon as one is cleared. */
export function stageOf(sport: SoloId, s: Pick<SoloSeat, "tries" | "left" | "shot">): number {
  if (sport === "basket") return Math.min(BASKET.spots.length - 1, Math.floor(s.tries.length / BASKET.balls)); if (sport === "archery") return Math.min(ARCHERY.far.length - 1, Math.floor(s.tries.length / ARCHERY.arrows)); if (sport === "cans") return Math.min(STACKS.length - 1, Math.floor(s.tries.length / CANS.balls)); return bowlScore(s.tries).frame;
}
/** The place of somebody in the world: x, z and the way they look. */
export function standOf(sport: SportId, seat: number, s?: Pick<SoloSeat, "tries" | "left" | "shot">): { x: number; z: number; yaw: number } {
  const c = COURTS[sport]; if (isRally(sport)) { const h = home(sport, seat as 0 | 1); return { x: c.x + h.x, z: c.z + h.z, yaw: seat ? Math.PI : 0 }; }
  if (sport === "hoops") return { x: c.x + [0, -2.6, 2.6, 0][seat], z: c.z + [1.4, 3.7, 3.7, -1.4][seat], yaw: 0 };
  if (sport === "basket") { const p = basketSpot(s ? stageOf("basket", s) : 2), x = p.x * (1 + seat * 0.16), z = p.z * (1 + seat * 0.16); return { x: c.x + x, z: c.z + z, yaw: Math.atan2(x, z) }; } return { x: c.x + (seat - 1.5) * c.lane, z: c.z + (sport === "bowling" ? 0.5 : 0.4), yaw: 0 };
}
