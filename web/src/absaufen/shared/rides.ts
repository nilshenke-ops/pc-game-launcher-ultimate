// The rides of the fair and the cable car over the roofs. Where they are depends only on the time of the server, as on the wreck course.
import type { Pose } from "./wreck";
export const WHEEL = { x: -24, z: -66, y: 7.35, r: 7, cabins: 8, turn: 52, hx: 0.95, hz: 0.8 } as const;
export const TOWER = { x: 29, z: -64, top: 15, low: 0.3, hx: 1.75, period: 24 } as const;
export const CABLE = { x: 18.4, z0: 8.4, z1: -57, up: 12.2, hx: 1.1, hz: 1.45, rest: 7, way: 24, climb: 14, /** each cabin has a rope of its own, so far from the masts */ side: 1.5 } as const;
export const CAROUSEL = { x: 0, z: -62, r: 4.6, y: 0.3, spin: 0.42 } as const;
export interface Ride { kind: "wheel" | "tower" | "cable"; n: number; hx: number; hz: number }
export const RIDES: readonly Ride[] = [
  ...Array.from({ length: WHEEL.cabins }, (_, n): Ride => ({ kind: "wheel", n, hx: WHEEL.hx, hz: WHEEL.hz })), { kind: "tower", n: 0, hx: TOWER.hx, hz: TOWER.hx }, { kind: "cable", n: 0, hx: CABLE.hx, hz: CABLE.hz }, { kind: "cable", n: 1, hx: CABLE.hx, hz: CABLE.hz },
];
const smooth = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); }, mod = (a: number, n: number) => ((a % n) + n) % n;
/** Height of the tower's platform: waits, climbs slowly, holds its breath, drops, brakes. */
export function towerY(t: number): number {
  const u = mod(t, TOWER.period), { top, low } = TOWER, soft = low + 3.2; if (u < 7) return low; if (u < 16) return low + (top - low) * smooth((u - 7) / 9); if (u < 18) return top;
  if (u < 19.4) { const k = (u - 18) / 1.4; return top - (top - soft) * k * k; } const k = Math.min(1, (u - 19.4) / 1.6); return soft - (soft - low) * (1 - (1 - k) ** 3);
}
/** Where the floor of ride `i` is. */
export function ridePose(i: number, t: number, out: Pose): Pose {
  const r = RIDES[i]; out.on = true;
  if (r.kind === "wheel") { const a = (t / WHEEL.turn + r.n / WHEEL.cabins) * Math.PI * 2; out.x = WHEEL.x + Math.sin(a) * WHEEL.r; out.y = WHEEL.y - 0.05 - Math.cos(a) * WHEEL.r; out.z = WHEEL.z; }
  else if (r.kind === "tower") { out.x = TOWER.x; out.y = towerY(t); out.z = TOWER.z; }
  else { // two cabins that change ends, side by side
    const { rest, way } = CABLE, u = mod(t + r.n * (rest + way), (rest + way) * 2), k = u < rest ? 0 : u < rest + way ? smooth((u - rest) / way) : u < rest * 2 + way ? 1 : 1 - smooth((u - rest * 2 - way) / way), long = CABLE.z0 - CABLE.z1, d = k * long;
    out.x = CABLE.x + (r.n ? CABLE.side : -CABLE.side); out.z = CABLE.z0 - d; out.y = 0.3 + CABLE.up * smooth(Math.min(d, long - d) / CABLE.climb);
  }
  return out;
}
const P: Pose = { x: 0, y: 0, z: 0, on: true };
const near = (x: number, z: number) => z < -50 || Math.abs(x - CABLE.x) < 2.8;
/** The ride under somebody's feet, or -1. */
export function rideAt(t: number, x: number, y: number, z: number, slack = 0.12): number {
  if (near(x, z)) for (let i = 0; i < RIDES.length; i++) { ridePose(i, t, P); if (Math.abs(x - P.x) <= RIDES[i].hx && Math.abs(z - P.z) <= RIDES[i].hz && Math.abs(y - P.y) < slack) return i; } return -1;
}
/** Height of the ride below a point, or -100. */
export function rideGround(t: number, x: number, z: number, y: number): number {
  let best = -100; if (near(x, z)) for (let i = 0; i < RIDES.length; i++) { ridePose(i, t, P); if (Math.abs(x - P.x) <= RIDES[i].hx && Math.abs(z - P.z) <= RIDES[i].hz && P.y <= y && P.y > best) best = P.y; } return best;
}
