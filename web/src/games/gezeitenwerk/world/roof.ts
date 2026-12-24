// Stone roofs over the cave gorges: one formula for the picture and for feet.
import type { Geo } from "./geo";
import { noise2 } from "./noise";
import { CAVES, type Cave } from "./terrain";
export interface CaveLine { c: Cave; acc: number[]; len: number; W: number }
export const LINES: CaveLine[] = CAVES.map((c) => { const acc = [0]; for (let i = 1; i < c.pts.length; i++) acc.push(acc[i - 1] + Math.hypot(c.pts[i][0] - c.pts[i - 1][0], c.pts[i][1] - c.pts[i - 1][1])); return { c, acc, len: acc[acc.length - 1], W: c.w + 9 }; });
/** place on the middle line and its direction */
export function onLine(l: CaveLine, s: number): [number, number, number, number] { let i = 1; while (i < l.acc.length - 1 && l.acc[i] < s) i++; const a = l.c.pts[i - 1], b = l.c.pts[i], f = (s - l.acc[i - 1]) / (l.acc[i] - l.acc[i - 1]), d = l.acc[i] - l.acc[i - 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / d, (b[1] - a[1]) / d]; }
/** lower and upper side of the roof at the share u (-1 … 1) across */
export function roofY(geo: Geo, l: CaveLine, s: number, u: number, px: number, pz: number): [number, number] {
  const t = geo.terrain, [x, z, dx, dz] = onLine(l, s), W = l.W, a = t.at(x + dz * W * 1.1, z - dx * W * 1.1), b = t.at(x - dz * W * 1.1, z + dx * W * 1.1), rim = Math.min(a, b), base = b + ((a - b) * (u + 1)) / 2, arc = Math.sqrt(Math.max(0, 1 - u * u)), n = noise2(px / 5, pz / 5, 71);
  return [Math.max(l.c.y + 4.5, Math.min(rim, base) - 3.4 + arc * 1.6) - n * 2.2, Math.max(rim - 1, base - 1.5) + arc * 3.2 + n * 1.6];
}
/** roof above or below a point, null outside the caves */
export function roofAt(geo: Geo, x: number, z: number): [number, number] | null {
  for (const l of LINES) { const p = l.c.pts; if (Math.abs(x - p[2][0]) > 160 || Math.abs(z - p[2][1]) > 90) continue; let best = 1e9, bs = 0, bu = 0;
    for (let i = 1; i < p.length; i++) { const ax = p[i - 1][0], az = p[i - 1][1], dx = p[i][0] - ax, dz = p[i][1] - az, L = Math.hypot(dx, dz), f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (L * L))), ex = x - ax - dx * f, ez = z - az - dz * f, d = Math.hypot(ex, ez); if (d < best) { best = d; bs = l.acc[i - 1] + f * L; bu = (ex * dz - ez * dx) / L / l.W; } }
    if (best < l.W && bs > 7 && bs < l.len - 7) return roofY(geo, l, bs, Math.max(-1, Math.min(1, bu)), x, z); } return null;
}
