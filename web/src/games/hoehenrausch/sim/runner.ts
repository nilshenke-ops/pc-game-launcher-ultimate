// The test runner: jumps every jump with the real physics. A route only enters the world when this bot makes it.
import { World, type Lift, type Piece } from "./world";
import { Climber, DT, MOVE, type Input } from "./climber";
/** gravity by height: the last biome is nearly weightless */
export const gravityAt = (y: number, bands: number[]) => { const a = bands[8] ?? 1e9; return y < a - 12 ? 1 : y > a + 6 ? 0.52 : 1 - 0.48 * (y - a + 12) / 18; };
const inp: Input = { x: 0, z: 0, sprint: true, jump: false };
/** one attempt: run from A towards B, jump `off` metres after leaving the walkable middle line edge (negative = before it) */
export function attempt(w: World, a: number, b: number, off: number, sprint: boolean, t0: number, grav: number): boolean {
  const A = w.pieces[a], c = new Climber(w); c.grav = grav; w.time = t0; w.touched.clear(); const pa = { ...w.pose(a, t0) }, pb = { ...w.pose(b, t0) };
  let dx = pb.x - pa.x, dz = pb.z - pa.z; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
  const sh = w.shape(a), la = Math.atan2(dx * Math.sin(pa.r) + dz * Math.cos(pa.r), dx * Math.cos(pa.r) - dz * Math.sin(pa.r)), edge = sh.reach(la) * A.s, back = Math.min(sh.reach(la + Math.PI) * A.s * 0.75, 2.6), ring = A.a.startsWith("donut");
  const s0 = ring ? edge - 0.75 : -back, sx = pa.x + dx * s0, sz = pa.z + dz * s0, sy = w.down(sx, sz, pa.y + 1, pa.y - 1.2); if (sy < -1e8) return false; c.put(sx, sy + 0.02, sz); c.yaw = Math.atan2(dx, dz);
  if (w.pose(a, t0).off) return false;
  const bounce = A.k === "bounce" || A.k === "vent"; let up = !bounce; let left = false, slow = 0, high = 0; const B = w.shape(b), rb = Math.min(B.r * w.pieces[b].s * 0.5, 1.2);
  if (bounce) c.put(pa.x, pa.y + 1.2, pa.z);
  for (let i = 0; i < 5.5 / DT; i++) {
    const p = w.pose(b, w.time); let tx = p.x - c.x, tz = p.z - c.z; const d = Math.hypot(tx, tz), top = p.y; if (d > 0.05) { tx /= d; tz /= d; }
    if (!left && !bounce) {
      const q = w.pose(a, w.time), along = (c.x - q.x) * dx + (c.z - q.z) * dz; inp.x = dx; inp.z = dz; inp.sprint = sprint; inp.jump = along > edge + off; if (c.mode === "air" && c.airT < 0.05 && c.vy > 3) left = true; if (c.mode === "air" && c.airT > 0.3) return false;
    } else {
      // steer: straight to the target, brake over it
      const want = Math.min(7.2, Math.sqrt(2 * 15 * Math.max(0, d - 0.05))) / 7.2; if (c.vy > 5) up = true; if (!up) { inp.x = inp.z = 0; inp.jump = false; c.step(inp); continue; } inp.jump = c.vy > 0 ? c.y < top + 0.4 : c.y < top - 0.25; inp.sprint = true;
      if (bounce && c.y < top - 0.9 && d < rb + 1.6 && c.vy > 0) { inp.x = -tx * 0.3; inp.z = -tz * 0.3; } else { inp.x = tx * want; inp.z = tz * want; }
    }
    c.step(inp); if (c.y > high) high = c.y;
    if (c.on === b && c.mode === "ground" && w.pieces[b].a === "moonball") return true;
    if (c.on === b && c.mode === "ground") { if (++slow > 12) return true; } else if (c.on === b && (w.pieces[b].k === "bounce" || w.pieces[b].k === "vent")) return true;
    if (left && c.mode === "ground" && c.on !== b && c.on !== a) return false;
    if (w.pieces[b].k === "bounce" || w.pieces[b].k === "vent") { if (left && d < B.r * w.pieces[b].s * 0.72 && c.y < top + 0.7 && c.y > top - 0.15) return true; }
    if (c.y < Math.min(pa.y, top) - 6 || c.mode === "stun") return false;
  }
  return false;
}
const moves = (p: Piece) => p.k === "mv" || p.k === "rot" || p.k === "swing" || p.k === "timed" || p.k === "lift", period = (p: Piece) => (p.k === "mv" ? p.p![3] : p.k === "swing" ? p.p![2] : p.k === "timed" ? p.p![0] : p.k === "lift" ? p.p![1] : 0), span = (a: Piece, b: Piece) => Math.max(period(a), period(b), 6), windy = (w: World, y: number) => w.winds.some((q) => y > q.y0 - 2 && y < q.y1);
/** size of the take-off window in metres (best of walking and sprinting), 0 = impossible. For moving pieces: over the best moment. */
export function windowOf(w: World, a: number, b: number, grav: number, enough = 9): number {
  const A = w.pieces[a], moving = [A, w.pieces[b]].some(moves) || windy(w, A.y), T = span(A, w.pieces[b]); let best = 0;
  if (A.k === "bounce" || A.k === "vent") { let n = 0; for (const t of [0, 0.02, 0.05]) if (attempt(w, a, b, 0, true, A.k === "vent" ? -A.p![2] * A.p![1] + t : t, grav)) n++; return n === 3 ? 2 : 0; }
  for (let k = 0; k < (moving ? 8 : 1); k++) for (const s of [true, false]) {
    const t = moving ? k * T / 8 : 0; if (!attempt(w, a, b, 0, s, t, grav) && !attempt(w, a, b, -0.45, s, t, grav)) continue; // hopeless: do not measure
    let run = 0, m = 0; for (let o = -1.5; o <= 0.75; o += 0.15) { if (attempt(w, a, b, o, s, t, grav)) { run += 0.15; if (run > m) m = run; if (m >= enough) return m; } else run = 0; }
    if (m > best) best = m;
  }
  return best;
}
/** through a column of rising air: jump in from A, be carried, get off on B */
export function rides(w: World, a: number, b: number, l: Lift, grav: number): boolean {
  const c = new Climber(w), A = w.pose(a, 0), ax = A.x, az = A.z, ay = A.y; c.grav = grav; w.time = 0; w.touched.clear(); c.put(ax, ay + .4, az); const P = w.pieces[b];
  for (let i = 0; i < 12 / DT; i++) { const up = c.y > P.y + .5, tx = (up ? P.x : l.x) - c.x, tz = (up ? P.z : l.z) - c.z, d = Math.hypot(tx, tz) || 1, k = up ? 1 : Math.min(1, d / 1.2); inp.x = tx / d * k; inp.z = tz / d * k; inp.sprint = up; const e = Math.hypot(c.x - ax, c.z - az); inp.jump = !up && c.mode === "ground" ? e > w.shape(a).r * w.pieces[a].s * .45 : c.vy > 0; c.step(inp); if (c.on === b && c.mode === "ground") return true; if (c.y < ay - 7) return false; }
  return false;
}
/** is there any take-off that works? */
export function possible(w: World, a: number, b: number, g: number): boolean {
  const A = w.pieces[a], B = w.pieces[b], T = span(A, B), moving = [A, B].some(moves) || windy(w, A.y), t0 = A.k === "vent" ? [-A.p![2] * A.p![1]] : moving ? [0, 1, 2, 3, 4, 5, 6, 7].map((k) => k * T / 8) : [0];
  for (const t of t0) for (const s of [true, false]) for (let o = -1.35; o <= 0.76; o += 0.15) if (attempt(w, a, b, o, s, t, g)) return true;
  return false;
}
export { MOVE, type Piece };
