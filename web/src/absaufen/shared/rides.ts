// The rides of the fair and the cable car over the roofs. Where they are depends only on the time of the server, as on the wreck course.
import { CART_LAP, cartAt, CARTS } from "./traffic";
import { Track, type Spot } from "./track";
import type { Pose } from "./wreck";
export const WHEEL = { x: -24, z: -66, y: 7.35, r: 7, cabins: 8, turn: 52, hx: 0.95, hz: 0.8 } as const;
export const TOWER = { x: 29, z: -64, top: 24, low: 0.3, hx: 1.75, period: 30, /** the seats: so far from the middle, so far beside each other */ out: 1.12, side: 0.6 } as const;
export const CABLE = { x: 18.4, z0: 8.4, z1: -57, up: 12.2, hx: 1.1, hz: 1.45, rest: 7, way: 24, climb: 14, /** each cabin has a rope of its own, so far from the masts */ side: 1.5 } as const;
export const CAROUSEL = { x: 0, z: -62, r: 4.6, y: 0.3, spin: 0.42 } as const;
/** The park behind the cinema. Coaster: the train is a sea serpent of five cars. Flume: three tree trunks, one after the other. */
export const COASTER = { cars: 5, gap: 1.75, hx: 0.68, z: -100, x0: -34, x1: -21 } as const;
export const FLUME = { boats: 3, hx: 0.72, z: -103, x0: 15, x1: 26 } as const;
export const SHIP = { x: 0, y: 7.75, z: -96, r: 7.4, rows: 5, step: 0.18, hx: 0.68, hz: 1.15, period: 44, rest: 10, swing: 5.5, most: 0.98 } as const;
export const KRAKEN = { x: 32, z: -93, r: 5.4, arms: 8, hx: 0.72, period: 42, rest: 11, low: 0.3, high: 2.1, turns: 5 } as const;
export const COASTER_TRACK = new Track({ rest: 11, chain: 5, pull: 3.4, min: 3.6, max: 16, drag: 0.0045, points: [
  [-23, 0.3, -100], [-17.5, 0.35, -100], [-12, 2.6, -100], [-3, 9.4, -101], [3, 13.4, -102.4], [8.4, 14.6, -106], [9.6, 13.8, -112], [5, 9, -117.5], [-3, 3.6, -120], [-11, 7.6, -120.6], [-19, 9.8, -120], [-27, 6, -121], [-34.6, 3.2, -125.6], [-37.4, 4.6, -133.6], [-32.6, 7.4, -141.4], [-23.4, 6.2, -144.4], [-13, 3.4, -143.6], [-3.4, 6.6, -143.4], [4.6, 7.2, -139.4], [6.6, 5.8, -132.4], [0.6, 4.6, -127.8], [-8.6, 3.4, -129], [-16.6, 3.3, -131], [-22.6, 3.4, -127], [-23.6, 3.2, -119.4], [-25.6, 3.1, -111.4], [-31.6, 2.9, -107.4], [-37.4, 2.2, -106.2], [-40.2, 1.3, -103.2], [-38, 0.5, -100.3], [-33, 0.3, -100], [-28, 0.3, -100],
] });
export const FLUME_TRACK = new Track({ rest: 8, chain: 6, pull: 2.6, min: 2.6, max: 11, drag: 0.02, points: [
  [20, 0.3, -103], [25, 0.3, -103], [31, 0.6, -103.6], [36.6, 2.4, -107.4], [38.6, 5.4, -115], [38.4, 8.4, -124], [35.6, 9.6, -132.6], [29, 9.5, -137.6], [21.4, 9.3, -137], [16.4, 9.1, -132.4], [15.8, 7.4, -127.6], [15.8, 1.2, -118], [15.8, 0.35, -114], [14.8, 0.3, -109.3], [13.6, 0.3, -105.6], [14.8, 0.3, -103.05],
] });
/** The bench at the back of the town carts: so far behind the middle and beside the driver, so high is the floor. */
export const CART_SEAT = { back: 0.5, side: 0.32, y: 0.5, half: 0.5 } as const;
export { CART_LAP };
export type RideKind = "wheel" | "tower" | "cable" | "coaster" | "flume" | "ship" | "kraken" | "cart";
export interface Ride { kind: RideKind; n: number; hx: number; hz: number }
const many = (kind: RideKind, n: number, hx: number, hz: number) => Array.from({ length: n }, (_, i): Ride => ({ kind, n: i, hx, hz }));
export const RIDES: readonly Ride[] = [
  ...many("wheel", WHEEL.cabins, WHEEL.hx, WHEEL.hz), { kind: "tower", n: 0, hx: TOWER.hx, hz: TOWER.hx }, ...many("cable", 2, CABLE.hx, CABLE.hz),
  ...many("coaster", COASTER.cars, COASTER.hx, COASTER.hx), ...many("flume", FLUME.boats, FLUME.hx, FLUME.hx), ...many("ship", SHIP.rows, SHIP.hx, SHIP.hz), ...many("kraken", KRAKEN.arms, KRAKEN.hx, KRAKEN.hx), ...many("cart", CARTS.length, CART_SEAT.half, CART_SEAT.half),
];
export const rideNumber = (kind: RideKind, n = 0) => RIDES.findIndex((r) => r.kind === kind && r.n === n);
/** Where each kind can be met: nobody further away has to look. */
const AREA: Record<RideKind, readonly [x0: number, x1: number, z0: number, z1: number]> = { wheel: [-33, -15, -69, -63], tower: [26, 32, -67, -61], cable: [15, 22, -60, 12], coaster: [-43, 13, -148, -97], flume: [11, 42, -141, -100], ship: [-10, 10, -99, -93], kraken: [25, 39, -100, -86], cart: [-24, 24, -40, -20] };
const smooth = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); }, mod = (a: number, n: number) => ((a % n) + n) % n;
/** The fall, in steps of 1/240 s: weight pulls, then the magnets catch the car; both come in softly, so that nothing jerks. */
const DROP: readonly number[] = (() => {
  const d = 1 / 240, out: number[] = [TOWER.top]; let y = TOWER.top - TOWER.low, v = 0, a = 0; const brake = y * 0.5;
  for (let n = 0; n < 240 * 6.5 && y > 0.00005; n++) { const want = y > brake ? -9.8 : y > 1.2 ? (v * v) / (2 * (y - 0.6)) : -v * 8 - y * 16, most = (n < 40 ? 90 : 70) * d; a += Math.max(-most, Math.min(most, want - a)); v = Math.min(-0.0001, v + a * d); y += v * d; out.push(TOWER.low + Math.max(0, y)); } return out;
})();
/** Height of the tower's platform: waits, climbs slowly, holds its breath, drops, brakes. */
export function towerY(t: number): number {
  // a slow way up, a breath at the top, a free fall with the gravity of the real world
  const u = mod(t, TOWER.period), { top, low } = TOWER; if (u < 9) return low; if (u < 21) return low + (top - low) * smooth((u - 9) / 12); if (u < 23) return top;
  const w = (u - 23) * 240, n = Math.floor(w); return n >= DROP.length - 1 ? low : DROP[n] + (DROP[n + 1] - DROP[n]) * (w - n);
}
const Q: Spot = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, roll: 0 };
/** Place and direction of a car of the coaster or a boat of the flume. */
export function trainSpot(r: { kind: RideKind; n: number }, t: number, out: Spot = Q): Spot {
  return r.kind === "coaster" ? COASTER_TRACK.spot(COASTER_TRACK.run(t) - r.n * COASTER.gap, out) : FLUME_TRACK.spot(FLUME_TRACK.run(t + (r.n * FLUME_TRACK.lap) / FLUME.boats), out);
}
/** The swing of the ship: rests, builds up, swings, dies away. */
export function shipAngle(t: number): number {
  const u = mod(t, SHIP.period) - SHIP.rest, all = SHIP.period - SHIP.rest; if (u <= 0) return 0; return Math.sin((u / SHIP.swing) * Math.PI * 2) * SHIP.most * smooth(u / 13) * smooth((all - u) / 9);
}
/** The kraken: how far it has turned, how much its arms are up, where the wave through the arms is. */
export function krakenRun(t: number): { turn: number; lift: number; wave: number } {
  const u = (mod(t, KRAKEN.period) - KRAKEN.rest) / (KRAKEN.period - KRAKEN.rest), k = Math.max(0, u); return { turn: smooth(k) * KRAKEN.turns * Math.PI * 2, lift: smooth(k * 5) * smooth((1 - k) * 5), wave: k * Math.PI * 2 * 7 };
}
/** While this is true the bar is down: whoever is on it stays on it, and nobody else gets close. */
export function locked(i: number, t: number): boolean {
  const r = RIDES[i]; switch (r.kind) {
    case "wheel": return WHEEL.y - 0.05 - Math.cos((t / WHEEL.turn + r.n / WHEEL.cabins) * Math.PI * 2) * WHEEL.r > 0.8;
    case "tower": return mod(t, TOWER.period) > 9 && towerY(t) > TOWER.low + 0.01;
    case "cable": { const u = mod(t + r.n * (CABLE.rest + CABLE.way), CABLE.rest + CABLE.way); return u > CABLE.rest + 1.2 && u < CABLE.rest + CABLE.way - 1.2; }
    case "coaster": return !COASTER_TRACK.resting(t);
    case "flume": return !FLUME_TRACK.resting(t + (r.n * FLUME_TRACK.lap) / FLUME.boats);
    case "ship": return mod(t, SHIP.period) > SHIP.rest;
    case "cart": return cartAt(r.n, t).go > 0;
    default: return mod(t, KRAKEN.period) > KRAKEN.rest;
  }
}
/** Where the floor of ride `i` is. */
export function ridePose(i: number, t: number, out: Pose): Pose {
  const r = RIDES[i]; out.on = true;
  if (r.kind === "wheel") { const a = (t / WHEEL.turn + r.n / WHEEL.cabins) * Math.PI * 2; out.x = WHEEL.x + Math.sin(a) * WHEEL.r; out.y = WHEEL.y - 0.05 - Math.cos(a) * WHEEL.r; out.z = WHEEL.z; }
  else if (r.kind === "tower") { out.x = TOWER.x; out.y = towerY(t); out.z = TOWER.z; }
  else if (r.kind === "coaster" || r.kind === "flume") { const q = trainSpot(r, t); out.x = q.x; out.y = q.y; out.z = q.z; }
  else if (r.kind === "cart") { const c = cartAt(r.n, t); const s = Math.sin(c.yaw), k = Math.cos(c.yaw); out.x = c.x - s * CART_SEAT.back - k * CART_SEAT.side; out.y = CART_SEAT.y; out.z = c.z - k * CART_SEAT.back + s * CART_SEAT.side; }
  else if (r.kind === "ship") { const a = shipAngle(t) + (r.n - (SHIP.rows - 1) / 2) * SHIP.step; out.x = SHIP.x + Math.sin(a) * SHIP.r; out.y = SHIP.y - Math.cos(a) * SHIP.r; out.z = SHIP.z; }
  else if (r.kind === "kraken") { const k = krakenRun(t), a = k.turn + (r.n / KRAKEN.arms) * Math.PI * 2; out.x = KRAKEN.x + Math.sin(a) * KRAKEN.r; out.z = KRAKEN.z + Math.cos(a) * KRAKEN.r; out.y = KRAKEN.low + k.lift * KRAKEN.high * (1 - Math.cos(k.wave + r.n * Math.PI * 0.5)) * 0.5 + k.lift * 0.4; }
  else { // two cabins that change ends, side by side
    const { rest, way } = CABLE, u = mod(t + r.n * (rest + way), (rest + way) * 2), k = u < rest ? 0 : u < rest + way ? smooth((u - rest) / way) : u < rest * 2 + way ? 1 : 1 - smooth((u - rest * 2 - way) / way), long = CABLE.z0 - CABLE.z1, d = k * long;
    out.x = CABLE.x + (r.n ? CABLE.side : -CABLE.side); out.z = CABLE.z0 - d; out.y = 0.3 + CABLE.up * smooth(Math.min(d, long - d) / CABLE.climb);
  }
  return out;
}
const P: Pose = { x: 0, y: 0, z: 0, on: true };
const inside = (k: RideKind, x: number, z: number) => { const a = AREA[k]; return x > a[0] && x < a[1] && z > a[2] && z < a[3]; };
// ───────────────────────── seats ─────────────────────────
/** A seat, measured from the middle of the floor: so far forwards, so far to the right, and where one looks (0 = forwards). */
interface Seat { f: number; s: number; turn: number }
const pair = (f: number, s: number, turn = 0): Seat[] => [{ f, s: -s, turn }, { f, s, turn }];
const SEATS: Record<RideKind, readonly Seat[]> = {
  coaster: pair(-0.28, 0.27), flume: [...pair(0.38, 0.25), ...pair(-0.48, 0.25)], kraken: pair(-0.34, 0.22), wheel: [...pair(0.5, 0.27, Math.PI), ...pair(-0.5, 0.27)], cable: [-0.62, 0, 0.62].flatMap((s) => [{ f: 0.68, s, turn: Math.PI }, { f: -0.68, s, turn: 0 }]), cart: [],
  ship: [-0.62, 0, 0.62].map((s) => ({ f: -0.24, s, turn: 0 })),
  tower: [0, 1, 2, 3].flatMap((q) => [-1, 0, 1].map((k): Seat => { const a = (q * Math.PI) / 2, c = Math.round(Math.cos(a)), n = Math.round(Math.sin(a)); return { f: c * TOWER.out + n * k * TOWER.side, s: -n * TOWER.out + c * k * TOWER.side, turn: a }; })),
};
/** On these one sits as soon as they drive; in the others one may stand. */
export const mustSit = (i: number) => { const k = RIDES[i].kind; return k === "coaster" || k === "flume" || k === "ship" || k === "kraken" || k === "tower"; };
export const seatCount = (i: number) => SEATS[RIDES[i].kind].length;
export interface SeatSpot { x: number; y: number; z: number; yaw: number }
const B: Pose = { x: 0, y: 0, z: 0, on: true }, S: SeatSpot = { x: 0, y: 0, z: 0, yaw: 0 };
/** Where seat `k` of ride `i` is, with everything the ride does: bends, climbs, swings. */
export function seatSpot(i: number, k: number, t: number, out: SeatSpot = S): SeatSpot {
  const r = RIDES[i], q = SEATS[r.kind][k]; ridePose(i, t, B); let yaw = 0, up = 0; if (r.kind === "coaster" || r.kind === "flume") { const d = trainSpot(r, t); yaw = Math.atan2(-d.dx, -d.dz); up = Math.atan2(d.dy, Math.hypot(d.dx, d.dz)); } else if (r.kind === "kraken") yaw = rideYaw(i, t)!;
  else if (r.kind === "ship") { const a = shipAngle(t) + (r.n - (SHIP.rows - 1) / 2) * SHIP.step, side = r.n < 2 ? 1 : -1; yaw = (-side * Math.PI) / 2; up = a * side; } else if (r.kind === "wheel" || r.kind === "cable") yaw = -Math.PI / 2; else if (r.kind === "tower") yaw = Math.PI;
  const f = q.f * Math.cos(up), n = Math.sin(yaw), c = Math.cos(yaw); out.x = B.x - n * f + c * q.s; out.z = B.z - c * f - n * q.s; out.y = B.y + q.f * Math.sin(up); out.yaw = yaw + q.turn; return out;
}
/** The seat next to a place, and how far away it is. */
export function seatNear(i: number, t: number, x: number, z: number, taken?: (k: number) => boolean): { k: number; d: number } {
  let best = -1, d = 99; for (let k = 0; k < seatCount(i); k++) { if (taken?.(k)) continue; const q = seatSpot(i, k, t), e = Math.hypot(q.x - x, q.z - z); if (e < d - 1e-6) { d = e; best = k; } } return { k: best, d };
}
/** Takes somebody along from one moment to another: on the own seat, or standing where one stood. */
export function carry(i: number, from: number, to: number, b: Mass): void {
  if (seatCount(i)) { const q = seatNear(i, from, b.x, b.z); if (q.d < 0.1 || (mustSit(i) && locked(i, to))) { const s = seatSpot(i, q.k, to); b.x = s.x; b.y = s.y; b.z = s.z; return; } }
  ridePose(i, from, WAS); ridePose(i, to, IS); b.x += IS.x - WAS.x; b.y += IS.y - WAS.y; b.z += IS.z - WAS.z;
}
const WAS: Pose = { x: 0, y: 0, z: 0, on: true }, IS: Pose = { x: 0, y: 0, z: 0, on: true };
/** The ride under somebody's feet, or -1. */
export function rideAt(t: number, x: number, y: number, z: number, slack = 0.12): number {
  for (let i = 0; i < RIDES.length; i++) { if (!mustSit(i) || !inside(RIDES[i].kind, x, z) || !locked(i, t)) continue; const k = seatNear(i, t, x, z); if (k.d < slack && Math.abs(seatSpot(i, k.k, t).y - y) < slack) return i; }
  for (let i = 0; i < RIDES.length; i++) { const r = RIDES[i]; if (!inside(r.kind, x, z)) continue; ridePose(i, t, P); if (Math.abs(x - P.x) <= r.hx && Math.abs(z - P.z) <= r.hz && Math.abs(y - P.y) < slack) return i; } return -1;
}
/** Height of the ride below a point, or -100. */
export function rideGround(t: number, x: number, z: number, y: number): number {
  let best = -100; for (let i = 0; i < RIDES.length; i++) { const r = RIDES[i]; if (!inside(r.kind, x, z)) continue; ridePose(i, t, P); if (Math.abs(x - P.x) <= r.hx && Math.abs(z - P.z) <= r.hz && P.y <= y && P.y > best) best = P.y; } return best;
}
interface Mass { x: number; y: number; z: number }
/** Out of a box on the shortest way, for a body of radius `r`. */
function out(b: Mass, x0: number, x1: number, z0: number, z1: number, r: number): void {
  const cx = Math.max(x0, Math.min(x1, b.x)), cz = Math.max(z0, Math.min(z1, b.z)), dx = b.x - cx, dz = b.z - cz, d2 = dx * dx + dz * dz; if (d2 >= r * r) return;
  if (d2 > 1e-9) { const d = Math.sqrt(d2); b.x += (dx / d) * (r - d); b.z += (dz / d) * (r - d); return; }
  const w = b.x - x0, e = x1 - b.x, n = b.z - z0, s = z1 - b.z, m = Math.min(w, e, n, s); if (m === w) b.x = x0 - r; else if (m === e) b.x = x1 + r; else if (m === n) b.z = z0 - r; else b.z = z1 + r;
}
/** Walls that travel along, from the middle of the floor: [x0, x1, z0, z1]. Where there is none one can get in. */
function rails(r: Ride): readonly (readonly [number, number, number, number])[] {
  const { hx, hz } = r, e = 0.03; switch (r.kind) {
    case "wheel": case "cable": case "coaster": case "flume": return [[-hx - e, -hx, -hz, hz], [hx, hx + e, -hz, hz]];
    case "tower": return [[-0.78, 0.78, -0.78, 0.78]];
    case "ship": return [[-hx, hx, -hz - e, -hz], ...(r.n === 0 || r.n === SHIP.rows - 1 ? [[-hx, hx, hz, hz + e] as const] : []), ...(r.n === 0 ? [[-hx - e, -hx, -hz, hz] as const] : r.n === SHIP.rows - 1 ? [[hx, hx + e, -hz, hz] as const] : [])];
    default: return [];
  }
}
/** The arms sweep over the whole round place. */
const SWEEP = KRAKEN.r + 1.1;
/** Nobody walks through a railing, a train or a swinging ship: rides are as solid as houses. `own` = the one somebody stands on. */
export function fend(b: Mass, t: number, own: number, height: number, radius: number): void {
  if (own < 0) own = rideAt(t, b.x, b.y, b.z, 0.25); // stands in it already
  for (let i = 0; i < RIDES.length; i++) {
    const r = RIDES[i], a = AREA[r.kind]; if (r.kind === "cart") continue; /* the server lets them ring and hop aside */ if (b.x < a[0] || b.x > a[1] || b.z < a[2] || b.z > a[3]) continue; const shut = locked(i, t); ridePose(i, t, P);
    if (shut && i !== own) {
      if (own >= 0 && RIDES[own].kind === r.kind) continue;
      // the tower and the ship need the whole room below them, the others only as much as they are high
      if (r.kind === "ship") { if (b.y < 6) out(b, SHIP.x - 6.6, SHIP.x + 6.6, SHIP.z - r.hz - 0.15, SHIP.z + r.hz + 0.15, radius); }
      else if (r.kind === "kraken") { const dx = b.x - KRAKEN.x, dz = b.z - KRAKEN.z, d = Math.hypot(dx, dz) || 1, far = SWEEP + radius; if (b.y < 3 && d < far) { b.x = KRAKEN.x + (dx / d) * far; b.z = KRAKEN.z + (dz / d) * far; } return; }
      else if (r.kind === "tower" ? b.y < P.y + 1 : b.y + height > P.y - 0.35 && b.y < P.y + 1) out(b, P.x - r.hx, P.x + r.hx, P.z - r.hz, P.z + r.hz, radius);
      continue;
    }
    if (b.y + height > P.y && b.y < P.y + 1) for (const [x0, x1, z0, z1] of rails(r)) out(b, P.x + x0, P.x + x1, P.z + z0, P.z + z1, radius * 0.72);
  }
}
/** Which way a car looks, for eyes that turn with it. */
export function rideYaw(i: number, t: number): number | null {
  const r = RIDES[i]; if (r.kind === "coaster" || r.kind === "flume") { const q = trainSpot(r, t); return Math.atan2(-q.dx, -q.dz); } if (r.kind === "cart") return cartAt(r.n, t).yaw + Math.PI; if (r.kind === "kraken") return krakenRun(t).turn + (r.n / KRAKEN.arms) * Math.PI * 2; return null;
}
/** One sits in these: the eyes are lower and the figure is folded up. */
export const seated = (i: number, t: number) => { const k = RIDES[i].kind; return (k === "coaster" || k === "flume" || k === "ship" || k === "kraken" || k === "cart" || k === "tower") && locked(i, t); };
/** How steep the track under somebody is, for eyes that look along it; null = this ride stays level. */
export function ridePitch(i: number, t: number): number | null { const r = RIDES[i]; if (r.kind !== "coaster" && r.kind !== "flume") return null; const q = trainSpot(r, t); return Math.atan2(q.dy, Math.hypot(q.dx, q.dz)); }
/** Seconds until ride `i` starts (positive) or can be boarded again (negative); 0 = not within a minute. */
export function departs(i: number, t: number): number {
  const shut = locked(i, t); for (let s = 0.5; s < 60; s += 0.5) if (locked(i, t + s) !== shut) return shut ? -s : s; return 0;
}
/** What the swinging ship does to the eyes on row `n`: the slope towards the middle; 0 on every other ride. */
export function shipSlope(i: number, t: number): number { const r = RIDES[i]; return r?.kind === "ship" ? shipAngle(t) + (r.n - (SHIP.rows - 1) / 2) * SHIP.step : 0; }
/** The strongman at the fair: where he stands, how high the bell hangs, from which strength on it rings, and how fast the needle runs. */
export const LUKAS = { x: 9.8, z: -96.2, low: 0.62, high: 4.35, bell: 97, beat: 1.15 } as const;
/** Strength 0 to 100 of a blow after so many seconds of swinging. */
export const blow = (s: number) => Math.round((0.5 - 0.5 * Math.cos((s / LUKAS.beat) * Math.PI * 2)) * 100);
