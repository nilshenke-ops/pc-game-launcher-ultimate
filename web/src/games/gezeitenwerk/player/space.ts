// What feet and eyes meet: ground, decks, ramps, belts, walls – and a ray for pointing at things.
import { BUILD, type BuildDef } from "../data/buildings";
import { isLine, track, turn } from "../sim/geom";
import type { Sim } from "../sim/sim";
import type { Ent } from "../sim/types";
import { roofAt } from "../world/roof";
import { solidFloor, solidPush } from "../world/solids";
const soft = (d: BuildDef) => isLine(d) || d.kind === "sign" || d.kind === "meter" || d.id === "leiter";
/** a piece as its solid parts, each seen as a building of its own */
const partCache = new WeakMap<Ent, { x: number; y: number; z: number; rot: number; l: Ent[] }>(), partDefs = new Map<BuildDef, BuildDef[]>();
function partsOf(e: Ent, d: BuildDef): Ent[] { let c = partCache.get(e); if (c && c.x === e.x && c.y === e.y && c.z === e.z && c.rot === e.rot) return c.l; c = { x: e.x, y: e.y, z: e.z, rot: e.rot, l: d.boxes!.map(([bx, by, bz]) => { const [ox, oz] = turn(bx, bz, e.rot); return { ...e, x: e.x + ox, y: e.y + by, z: e.z + oz }; }) }; partCache.set(e, c); return c.l; }
function defsOf(d: BuildDef): BuildDef[] { let l = partDefs.get(d); if (!l) { l = d.boxes!.map(([, , , w, h, q]) => ({ ...d, w, h, d: q, boxes: undefined })); partDefs.set(d, l); } return l; }
/** everything solid nearby: the body, its data and the building it belongs to */
function* solids(sim: Sim, x: number, z: number, r: number): Generator<[Ent, BuildDef, Ent]> { for (const e of sim.near(x, z, r)) { const d = BUILD[e.def]; if (!d.boxes) { yield [e, d, e]; continue; } const p = partsOf(e, d), q = defsOf(d); for (let i = 0; i < p.length; i++) yield [p[i], q[i], e]; } }
/** height of a pitched roof above its foot */
const pitch = (d: BuildDef, lz: number) => d.h * Math.max(0, Math.min(1, 0.5 + lz / d.d));
/** small bodies are narrower than their footprint */
const body = (d: BuildDef): [number, number, number] => (d.kind === "pole" || d.kind === "lamp" || d.kind === "zipline" || d.kind === "signal" || d.id === "wimpelmast" || d.id === "bandstuetze" ? [0.4, 0.4, d.h] : d.kind === "junction" ? [2.6, 2.6, 1.7] : d.kind === "bench" ? [d.w, d.d, 1.1] : d.id === "sitzbank" ? [3, 0.8, 0.55] : d.id === "regenbecken" ? [d.w, d.d, 2] : [d.w, d.d, d.h]);
export interface Floor { y: number; ent: Ent | null; belt?: { e: Ent; dx: number; dz: number }; /** a fixed floor nobody built */ fixed?: boolean }
/** highest thing to stand on that is not above `top` */
export function floorAt(sim: Sim, x: number, z: number, top: number, out: Floor = { y: 0, ent: null }): Floor {
  out.y = sim.groundAt(x, z); out.ent = null; out.belt = undefined; const r = roofAt(sim.geo, x, z); if (r && r[1] <= top + 0.4 && r[1] > out.y) out.y = r[1]; const fx = solidFloor(sim.geo, x, z, top); out.fixed = fx > out.y; if (out.fixed) out.y = fx;
  for (const [e, d, own] of solids(sim, x, z, 2)) {
    if (d.kind === "belt" || d.kind === "rail") { const t = track(e), p = t.pts, W = d.kind === "rail" ? 1.5 : 0.85; for (let i = 0; i < t.n; i++) { const a = i * 3, dx = p[a + 3] - p[a], dz = p[a + 5] - p[a + 2], L = dx * dx + dz * dz; if (L < 1e-6) continue; const f = ((x - p[a]) * dx + (z - p[a + 2]) * dz) / L; if (f < -0.05 || f > 1.05) continue; const l = Math.sqrt(L), s = Math.abs((x - p[a]) * dz - (z - p[a + 2]) * dx) / l; if (s > W) continue; const y = p[a + 1] + (p[a + 4] - p[a + 1]) * f + (d.kind === "rail" ? 0.25 : d.sealed ? 1.45 : 0.08); if (y <= top && y > out.y) { out.y = y; out.ent = e; out.belt = d.kind === "belt" && !d.sealed ? { e, dx: dx / l, dz: dz / l } : undefined; } } continue; }
    if (soft(d)) continue; const [w, dd, h] = body(d), [lx, lz] = turn(x - e.x, z - e.z, -e.rot), pad = 0.12; if (Math.abs(lx) > w / 2 + pad || Math.abs(lz) > dd / 2 + pad) continue; if (d.kind === "gate" && e.open && Math.abs(lx) < (d.gap ?? 1.7)) continue;
    let y = e.y + h; if (d.slope) y = e.y + d.h * Math.max(0, Math.min(1, 0.5 + lx / d.w)); else if (d.kind === "ramp") y = e.y + (d.roof ? 0.3 : 0) + d.h * Math.max(0, Math.min(1, 0.5 + lz / d.d)); else if (d.kind === "stairs") y = e.y + d.h * Math.max(0, Math.min(1, 0.5 + lz / d.d)); if (y <= top && y > out.y) { out.y = y; out.ent = own; out.belt = undefined; out.fixed = false; }
  }
  return out;
}
/** pushes a standing cylinder out of walls; returns the lowest ceiling above it */
export function collide(sim: Sim, p: { x: number; y: number; z: number }, r: number, h: number, step: number): { roof: number; ladder: Ent | null; hit: boolean } {
  let roof = 1e9, ladder: Ent | null = null, hit = false; const cv = roofAt(sim.geo, p.x, p.z); if (cv && cv[0] > p.y + 0.5) roof = cv[0]; if (solidPush(sim.geo, p, r, h, step)) hit = true;
  for (let pass = 0; pass < 2; pass++) for (const [e, d] of solids(sim, p.x, p.z, 2)) {
    if (d.id === "leiter") { const [lx, lz] = turn(p.x - e.x, p.z - e.z, -e.rot); if (Math.abs(lx) < 0.7 && Math.abs(lz) < 0.85 && p.y > e.y - 0.6 && p.y < e.y + d.h + 0.1) ladder = e; continue; }
    if (soft(d)) continue; const [w, dd, bh] = body(d); let y0 = e.y, y1 = e.y + bh; const [lx, lz] = turn(p.x - e.x, p.z - e.z, -e.rot); if (d.slope) y1 = e.y + d.h * Math.max(0, Math.min(1, 0.5 + lx / d.w)); else if (d.kind === "ramp" || d.kind === "stairs") { y1 = e.y + d.h * Math.max(0, Math.min(1, 0.5 + lz / d.d)); if (d.roof || d.kind === "stairs") y0 = y1 - 0.5; } else if (d.id === "bandwand" && Math.abs(lx) < 1.2 && p.y < e.y + 0.6) continue;
    const ox = w / 2 + r - Math.abs(lx), oz = dd / 2 + r - Math.abs(lz); if (ox <= 0 || oz <= 0) continue; if (d.kind === "gate" && e.open && Math.abs(lx) < (d.gap ?? 1.75) - r) continue;
    if (y1 <= p.y + step) continue; if (y0 >= p.y + h) { if (ox > r && oz > r) roof = Math.min(roof, y0); continue; } if (d.kind === "ramp" && y0 < p.y && y1 - p.y < 1) continue;
    hit = true; const cx = Math.max(-w / 2, Math.min(w / 2, lx)), cz = Math.max(-dd / 2, Math.min(dd / 2, lz)); let nx = lx - cx, nz = lz - cz; const L = Math.hypot(nx, nz); if (L > 1e-5) { if (L >= r) continue; nx = cx + (nx / L) * r; nz = cz + (nz / L) * r; } else if (ox < oz) { nx = Math.sign(lx || 1) * (w / 2 + r); nz = lz; } else { nx = lx; nz = Math.sign(lz || 1) * (dd / 2 + r); } const [ax, az] = turn(nx, nz, e.rot); p.x = e.x + ax; p.z = e.z + az;
  }
  return { roof, ladder, hit };
}
export interface Hit { t: number; x: number; y: number; z: number; nx: number; ny: number; nz: number; ent: Ent | null; ground: boolean }
/** first thing a look meets */
export function ray(sim: Sim, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, filter?: (e: Ent, d: BuildDef) => boolean): Hit | null {
  let best = max, hit: Hit | null = null; const T = sim.geo.terrain; let a = 0;
  for (let t = 0; t <= max; ) { const y = oy + dy * t, g = T.at(ox + dx * t, oz + dz * t); if (y < g) { let lo = a, hi = t; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (oy + dy * m < T.at(ox + dx * m, oz + dz * m)) hi = m; else lo = m; } best = hi; const x = ox + dx * hi, z = oz + dz * hi, e = 0.6, nx = T.at(x - e, z) - T.at(x + e, z), nz = T.at(x, z - e) - T.at(x, z + e), l = Math.hypot(nx, 2 * e, nz); hit = { t: hi, x, y: oy + dy * hi, z, nx: nx / l, ny: (2 * e) / l, nz: nz / l, ent: null, ground: true }; break; } a = t; t += Math.max(0.2, Math.min(4, (y - g) * 0.45)); }
  const seen = new Set<Ent>(); for (let t = 0; t <= best + 8; t += 12) for (const [e, d, own] of solids(sim, ox + dx * t, oz + dz * t, 9)) {
    if (seen.has(e)) continue; seen.add(e); if (filter && !filter(own, d)) continue;
    if (isLine(d)) { const p = track(e).pts, R = d.kind === "rail" ? 1.3 : 0.75; for (let i = 0; i < p.length; i += 3) { const vx = p[i] - ox, vy = p[i + 1] - oy, vz = p[i + 2] - oz, s = vx * dx + vy * dy + vz * dz; if (s < 0 || s - R * 0.6 >= best) continue; if ((vx - dx * s) ** 2 + (vy - dy * s) ** 2 + (vz - dz * s) ** 2 < R * R * 0.6) { best = Math.max(0, s - R * 0.6); hit = { t: best, x: p[i], y: p[i + 1], z: p[i + 2], nx: 0, ny: 1, nz: 0, ent: e, ground: false }; } } continue; }
    let [w, dd, h] = body(d); if (d.id === "leiter") { w = 1; dd = 0.4; } if (d.kind === "pole" || d.kind === "lamp" || d.kind === "zipline" || d.kind === "signal") w = dd = 0.9; const [lx, lz] = turn(ox - e.x, oz - e.z, -e.rot), [vx, vz] = turn(dx, dz, -e.rot), ly = oy - e.y; let t0 = 0, t1 = best, ax = -1, sg = 1; const O = [lx, ly, lz], V = [vx, dy, vz], lo = [-w / 2, 0, -dd / 2], hi = [w / 2, h, dd / 2]; let ok = true;
    for (let k = 0; k < 3 && ok; k++) { if (Math.abs(V[k]) < 1e-7) { if (O[k] < lo[k] || O[k] > hi[k]) ok = false; continue; } let q0 = (lo[k] - O[k]) / V[k], q1 = (hi[k] - O[k]) / V[k], s = -1; if (q0 > q1) { [q0, q1] = [q1, q0]; s = 1; } if (q0 > t0) { t0 = q0; ax = k; sg = s; } t1 = Math.min(t1, q1); if (t0 > t1) ok = false; }
    if (ok && d.kind === "ramp" && d.roof) { // thin skin: met from above and from below
      const F = (q: number) => ly + dy * q - pitch(d, lz + vz * q), a0 = F(t0), step = 0.1; let f = -1; if (Math.abs(a0) < 0.05 && t0 > 0) f = t0; else for (let q = t0 + step; q <= t1 + 0.01; q += step) if (F(q) * a0 <= 0) { f = q; break; } if (f < 0 || f >= best) continue; best = f; hit = { t: f, x: ox + dx * f, y: oy + dy * f, z: oz + dz * f, nx: 0, ny: a0 > 0 ? 1 : -1, nz: 0, ent: own, ground: false }; continue; }
    if (!ok || ax < 0 || t0 >= best) continue;
    if (d.kind === "ramp" || d.kind === "stairs") { let f = -1; for (let s = t0; s <= t1 + 0.01; s += 0.1) { if (ly + dy * s <= d.h * Math.max(0, Math.min(1, 0.5 + (lz + vz * s) / d.d))) { f = s; break; } } if (f < 0) continue; if (f > t0 + 0.05) { ax = 1; sg = 1; } t0 = f; }
    if (d.slope) { let f = -1; for (let q = t0; q <= t1 + 0.01; q += 0.05) if (ly + dy * q <= d.h * Math.max(0, Math.min(1, 0.5 + (lx + vx * q) / d.w))) { f = q; break; } if (f < 0) continue; if (f > t0 + 0.1) { ax = 1; sg = 1; } t0 = f; }
    best = t0; const [nx, nz] = ax === 0 ? turn(sg, 0, e.rot) : ax === 2 ? turn(0, sg, e.rot) : [0, 0]; hit = { t: t0, x: ox + dx * t0, y: oy + dy * t0, z: oz + dz * t0, nx, ny: ax === 1 ? sg : 0, nz, ent: own, ground: false };
  }
  return hit;
}
