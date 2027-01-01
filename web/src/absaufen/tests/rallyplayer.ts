// A person at the net as a page would play: walks with the own legs, looks where the ball should go, swings when it is in reach.
import { ballAt, contact, mayHit, meet, FIELD } from "../shared/rally";
import { COURTS, home, sgn, sideOf, type RallyMatch } from "../shared/sport";
import type { Body } from "../shared/movement";

export interface Person { seat: number; body: Body; /** below this the ball is well in reach */ good: number; /** where to: -1 to 1 */ aim?: () => number; /** sometimes the ball is left alone */ skip?: (t0: number) => boolean; /** never passes to a mate */ selfish?: boolean; seq: number; done: number; until: number; left: number; asked: number }
export const person = (seat: number, body: Body, more: Partial<Person> = {}): Person => ({ seat, body, good: 0.72, seq: 1, done: -1, until: 0, left: -1, asked: -1, ...more });
/** What to send this time: the step, and perhaps a stroke. */
export function act(q: Person, m: RallyMatch, now: number): { step: object; hit?: object } {
  const c = COURTS[m.sport], side = sideOf(q.seat), s = sgn(side), x = q.body.x - c.x, z = q.body.z - c.z, f = m.ball, F = FIELD[m.sport]; let to = home(m.sport, q.seat, m.size), hit: object | undefined, jump = false;
  const aim = q.aim?.() ?? 0, tz = -s * F.hl * 0.66, tx = aim * F.hw * 0.72, yaw = Math.atan2(x - tx, z - tz), pitch = -0.34 + ((0.66 - 0.3) / 0.62) * 0.46;
  if (m.phase === "serve" && m.serve === q.seat) { if (now > q.until) { q.until = now + 0.5; hit = { do: "hit", yaw, pitch, at: now }; } }
  else if (m.phase === "toss" && m.serve === q.seat && f) { if (now > f.t0 + f.legs[0].v[1] / F.g + 0.08 && q.done !== f.t0) { q.done = f.t0; hit = { do: "hit", yaw, pitch, at: now }; } }
  else if (m.phase === "play" && f) {
    const mine = mayHit(m.sport, f, q.seat, m.size, m.sport === "pingpong" ? f.end - 0.01 : now), here = f.land[1] * s > 0, mate = m.size > 1 ? q.seat ^ 2 : -1, near = (k: number) => { const r = m.seats[k].run; return Math.hypot(r.x1 - f.land[0], r.z1 - f.land[1]); };
    if (mine && here && !f.out && (mate < 0 || sideOf(f.by) === side || (m.seats[mate].bot === undefined ? Math.abs(f.land[0] - home(m.sport, q.seat, m.size).x) <= Math.abs(f.land[0] - home(m.sport, mate, m.size).x) : Math.hypot(x - f.land[0], z - f.land[1]) < near(mate) + 1.5))) { // two people share the court, each takes the own half
      const w = meet(m.sport, f, side, { x, z }, now - 0.05, 0.95); if (w) to = { x: w.x, z: w.z };
      if (q.asked !== f.t0) { q.asked = f.t0; if (q.skip?.(f.t0)) q.left = f.t0; } const p = ballAt(f, m.sport, now);
      if (q.left !== f.t0 && now > q.until && mayHit(m.sport, f, q.seat, m.size, now) && contact(m.sport, p, x, q.body.y, z) < q.good) { q.until = now + 0.45; const alt = m.sport === "volley" && m.touch < 2 && !q.selfish && m.size > 1; hit = { do: "hit", yaw: alt ? 0 : yaw, pitch, alt, at: now }; }
    }
  }
  const dx = to.x - x, dz = to.z - z, d = Math.hypot(dx, dz), go = d > 0.12 ? Math.min(1, d * 2.5) : 0; // yaw 0 looks to -z: right is +x, forward is -z
  return { step: { t: "in", seq: ++q.seq, mx: go ? (dx / d) * go : 0, mz: go ? (-dz / d) * go : 0, yaw: 0, pitch: 0, run: d > 1.2, jump, crouch: false }, hit };
}
