// The chain between climbers. Everybody calculates only the own figure: a taut chain pulls softly, a very taut one holds.
import { DT, type Climber } from "./climber";
export interface Mate { x: number; y: number; z: number; ground: boolean; pull: boolean }
export const CHAIN = { len: 6, min: 2.1, reel: 2.4 };
/** `len` = current length of each link. Returns 0…1 how taut it is */
export function chainStep(c: Climber, mates: { m: Mate; len: number }[], dt = DT): number {
  let taut = 0; c.ext[0] = c.ext[1] = c.ext[2] = 0; if (c.mode === "mantle") { return 0; }
  for (const { m, len } of mates) {
    const dx = m.x - c.x, dy = m.y - c.y, dz = m.z - c.z, d = Math.hypot(dx, dy, dz); if (d < len || d < .01) continue; const nx = dx / d, ny = dy / d, nz = dz / d, over = d - len; taut = Math.max(taut, Math.min(1, over / 1.2)); const own = c.mode === "ground";
    if (!own && (m.ground || dy > 0)) { // hanging: the chain is a rope with a fixed end
      const v = c.vx * nx + c.vy * ny + c.vz * nz; if (v < 0) { const k = m.ground ? 1 : .6; c.vx -= nx * v * k; c.vy -= ny * v * k; c.vz -= nz * v * k; }
      const f = Math.min(over, 2) * (m.ground ? 9 : 5) * (m.pull ? 1.5 : 1) * dt, s = Math.min(.05, f); c.x += nx * s; c.y += ny * s; c.z += nz * s; if (m.pull && m.ground && c.vy < 4 && dy > 0) c.vy += 34 * dt;
    } else { const a = Math.min(46, 17 * over + 14 * over * over) * (m.pull ? 1.35 : 1) * (own && !m.ground ? .8 : 1); c.ext[0] += nx * a; c.ext[2] += nz * a; if (!own || (ny > .5 && over > 1.6)) c.ext[1] += ny * a; if (own && over > 2.6) { c.x += nx * dt * 3; c.z += nz * dt * 3; } }
  }
  return taut;
}
/** who hangs on whom: in a row, or in a ring when closed */
export function links(ids: number[], me: number, ring: boolean): number[] { const s = [...ids].sort((a, b) => a - b), i = s.indexOf(me), o: number[] = []; if (i > 0) o.push(s[i - 1]); if (i >= 0 && i < s.length - 1) o.push(s[i + 1]); if (ring && s.length > 2) { if (i === 0) o.push(s[s.length - 1]); if (i === s.length - 1) o.push(s[0]); } return o; }
