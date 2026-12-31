// Who is on the move in the town: little boats on wheels and people taking a walk. Everybody works out the same places from the clock of the server.
export interface Way { pts: readonly (readonly [number, number])[]; /** metres a second */ speed: number; /** back and forth instead of round */ back?: true }
const len = (w: Way) => { let l = 0; const n = w.pts.length; for (let i = 0; i < (w.back ? n - 1 : n); i++) { const a = w.pts[i], b = w.pts[(i + 1) % n]; l += Math.hypot(b[0] - a[0], b[1] - a[1]); } return l; };
/** The place `d` metres along the way. */
function along(w: Way, d: number): { x: number; z: number } {
  const n = w.pts.length; let i = 0;
  for (;;) { const a = w.pts[i], b = w.pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || (w.back && i === n - 2)) { const t = l ? Math.min(1, d / l) : 0; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t }; } d -= l; i = (i + 1) % n; }
}
export interface Mover { x: number; z: number; yaw: number; /** 0 = stands still */ go: number }
export function moverAt(w: Way, t: number, offset: number): Mover {
  const l = len(w), at = (s: number): { x: number; z: number; go: number } => {
    let d = (((s * w.speed + offset * l) % (w.back ? 2 * l + 16 * w.speed : l)) + (w.back ? 2 * l + 16 * w.speed : l)) % (w.back ? 2 * l + 16 * w.speed : l), go = 1;
    if (w.back) { const rest = 8 * w.speed; if (d > 2 * l + rest) { d = 0; go = 0; } else if (d > l + rest) d = 2 * l + rest - d; else if (d > l) { d = l; go = 0; } } // a rest of eight seconds at both ends
    return { ...along(w, Math.max(0, d)), go };
  };
  const p = at(t), a = at(t - 0.35), b = at(t + 0.35), dx = b.x - a.x, dz = b.z - a.z;
  return { x: p.x, z: p.z, yaw: Math.hypot(dx, dz) > 0.05 ? Math.atan2(dx, dz) : (offset * 40) % 6.28, go: p.go };
}
/** The roads: [x0, x1, z0, z1]. The ground is painted from this list and the carts stay on it. */
export const ROADS: readonly (readonly [number, number, number, number])[] = [[-44, -20.4, -21.6, -16], [20.4, 44, -21.6, -16], [-44, 44, -40.8, -37.2], [-23.9, -21.3, -37, -21.6], [20.9, 23.5, -37, -21.6], [-20.4, 20.4, -23.2, -20.6], [-21.3, -20.4, -23.2, -21.6], [20.4, 20.9, -23.2, -21.6], [-12.1, -9.9, -37, -33.4], [9.9, 12.1, -37, -26.6]];
/** Round the block of the hotel, on the road; the corners are rounded. */
export const CART_WAY: Way = { pts: [[-22.3, -23.6], [-22.3, -36.3], [-21.8, -37.6], [-20.4, -38.1], [20.3, -38.1], [21.7, -37.6], [22.2, -36.3], [22.2, -23.8], [21.6, -22.5], [20.2, -21.9], [-20.4, -21.9], [-21.8, -22.4]], speed: 3.1 };
export const onRoad = (x: number, z: number, slack = 0) => ROADS.some(([a, b, c, d]) => x > a - slack && x < b + slack && z > c - slack && z < d + slack);
export const CARTS = [0, 1, 2] as const;
/** Where the carts wait for passengers, on the road: in front of the hotel and in the north street. */
export const STOPS = [[0, -21.9], [0, -38.1]] as const;
const REST = 7, RAMP = 1.6, ROUND = len(CART_WAY), HALTS = STOPS.map(([x, z]) => { let best = 0, d = 99; for (let s = 0; s < ROUND; s += 0.05) { const p = along(CART_WAY, s), q = Math.hypot(p.x - x, p.z - z); if (q < d) { d = q; best = s; } } return best; }).sort((p, q) => p - q);
const LEGS = HALTS.map((h, i) => ({ from: h, l: (HALTS[(i + 1) % HALTS.length] - h + ROUND) % ROUND })), took = (l: number) => l / CART_WAY.speed + RAMP;
/** One round with both stops, in seconds. */
export const CART_LAP = LEGS.reduce((n, g) => n + REST + took(g.l), 0);
/** How far a cart has come, and whether it drives. */
function cartRun(i: number, t: number): { s: number; go: number } {
  let u = (((t + (i * CART_LAP) / CARTS.length) % CART_LAP) + CART_LAP) % CART_LAP;
  for (const g of LEGS) { if (u < REST) return { s: g.from, go: 0 }; u -= REST; const all = took(g.l); if (u < all) { const v = CART_WAY.speed, a = v / RAMP, e = all - u, s = u < RAMP ? (a * u * u) / 2 : e < RAMP ? g.l - (a * e * e) / 2 : v * (u - RAMP / 2); return { s: g.from + s, go: 1 }; } u -= all; } return { s: LEGS[0].from, go: 0 };
}
export function cartAt(i: number, t: number): Mover { const { s, go } = cartRun(i, t), at = (d: number) => along(CART_WAY, (((s + d) % ROUND) + ROUND) % ROUND), p = at(0), a = at(-1.1), b = at(1.1); return { x: p.x, z: p.z, yaw: Math.atan2(b.x - a.x, b.z - a.z), go }; }
export const CART = { half: 0.75, long: 1.45 } as const;
/** Is somebody in the way of a cart? Then the direction to jump aside, sideways. */
export function cartHits(t: number, x: number, z: number, r: number): { x: number; z: number } | null {
  for (let i = 0; i < CARTS.length; i++) {
    const c = cartAt(i, t), s = Math.sin(c.yaw), k = Math.cos(c.yaw), dx = x - c.x, dz = z - c.z, ahead = dx * s + dz * k, side = dx * k - dz * s;
    if (Math.abs(ahead) < CART.long + r && Math.abs(side) < CART.half + r) { const w = side < 0 ? -1 : 1; return { x: k * w, z: -s * w }; }
  }
  return null;
}
const stroll = (x0: number, x1: number, z: number, speed: number, offset: number) => ({ pts: [[x0, z], [x1, z]] as const, speed, back: true as const, offset });
/** Lanes without anything in the way; tests/traffic.test.ts looks after that. */
export const WALKS: readonly (Way & { offset: number })[] = [
  stroll(-42.4, -9, -2.2, 1.15, 0), stroll(42.4, 9.4, -3.8, 1.3, 0.3), stroll(-43, -24, -14.6, 1, 0.6), stroll(42.6, 26.8, -23, 1.2, 0.1), stroll(-24.6, -42, -23.6, 1.1, 0.45), stroll(-27.2, -6.6, -41.2, 1.25, 0.8),
  stroll(22.2, 6.6, -41.2, 1.05, 0.2), stroll(-42, -24.6, -36.8, 1.2, 0.7), stroll(-39.6, -20, 8.4, 0.95, 0.4), stroll(20.8, 40, -0.2, 1.1, 0.15), stroll(-41, -15, 14, 1.2, 0.55), stroll(41, 20, 14, 1, 0.9), stroll(-41, -12, -52.6, 1.1, 0.35), stroll(41, 12, -52.6, 1.2, 0.65), stroll(-27, -8, -75.8, 1, 0.1), stroll(28.6, 8, -75.8, 1.15, 0.5),
];
