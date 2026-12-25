import { BUILD, type BuildDef, type PortDef } from "../data/buildings";
import { DEG, type Ent } from "./types";

/** turns a point from the building's own space into the world */
export const turn = (x: number, z: number, rot: number): [number, number] => { const c = Math.cos(rot * DEG), s = Math.sin(rot * DEG); return [x * c + z * s, z * c - x * s]; };
export const heading = (deg: number): [number, number] => [Math.sin(deg * DEG), Math.cos(deg * DEG)];
export interface PortAt { x: number; y: number; z: number; a: number; def: PortDef }
export function portsOf(e: Ent): PortDef[] { const d = BUILD[e.def]; return d.ports ?? (isLine(d) ? LINE : []); }
const LINE: PortDef[] = [{ k: "b", io: "i", x: 0, y: 0, z: 0, a: 180 }, { k: "b", io: "o", x: 0, y: 0, z: 0, a: 0 }];
export const isLine = (d: BuildDef) => d.kind === "belt" || d.kind === "lift" || d.kind === "pipe" || d.kind === "rail";
export function portAt(e: Ent, i: number): PortAt {
  const d = BUILD[e.def];
  if (isLine(d)) { const p = e.p!; return i === 0 ? { x: p[0], y: p[1], z: p[2], a: e.a0! + 180, def: { ...LINE[0], k: d.kind === "pipe" ? "p" : "b", io: d.kind === "pipe" ? "x" : "i" } } : { x: p[3], y: p[4], z: p[5], a: e.a1!, def: { ...LINE[1], k: d.kind === "pipe" ? "p" : "b", io: d.kind === "pipe" ? "x" : "o" } }; }
  const q = d.ports![i], [x, z] = turn(q.x, q.z, e.rot); return { x: e.x + x, y: e.y + q.y, z: e.z + z, a: q.a + e.rot, def: q };
}

/** Curve of a belt, pipe or rail. t from 0 to 1. */
export function curve(p: number[], a0: number, a1: number, t: number, lift = false, bend = 0.42): [number, number, number] {
  if (lift) { // one metre in, straight up or down, one metre out
    const h = Math.abs(p[4] - p[1]), L = h + 2, s = t * L, d0 = heading(a0), d1 = heading(a1);
    if (s < 1) return [p[0] + d0[0] * s, p[1], p[2] + d0[1] * s];
    if (s < 1 + h) return [p[0] + d0[0], p[1] + Math.sign(p[4] - p[1]) * (s - 1), p[2] + d0[1]];
    const r = s - 1 - h; return [p[3] - d1[0] * (1 - r), p[4], p[5] - d1[1] * (1 - r)];
  }
  const D = Math.hypot(p[3] - p[0], p[5] - p[2]), k = D * bend, d0 = heading(a0), d1 = heading(a1), u = 1 - t;
  const b0 = u * u * u, b1 = 3 * u * u * t, b2 = 3 * u * t * t, b3 = t * t * t;
  const s = t * t * (3 - 2 * t), y = p[1] + (p[4] - p[1]) * (D > 6 ? s * 0.6 + t * 0.4 : t);
  return [b0 * p[0] + b1 * (p[0] + d0[0] * k) + b2 * (p[3] - d1[0] * k) + b3 * p[3], y, b0 * p[2] + b1 * (p[2] + d0[1] * k) + b2 * (p[5] - d1[1] * k) + b3 * p[5]];
}
export interface Track { pts: Float32Array; len: number; n: number }
const tracks = new WeakMap<Ent, Track>();
/** the curve as points with equal arc length between them */
export function track(e: Ent): Track {
  const c = tracks.get(e); if (c) return c;
  const t = makeTrack(e.p!, e.a0!, e.a1!, BUILD[e.def].kind === "lift"); tracks.set(e, t); return t;
}
export function makeTrack(p: number[], a0: number, a1: number, lift: boolean): Track {
  if (lift) { const len = Math.abs(p[4] - p[1]) + 2, n = Math.max(8, Math.ceil(len * 2)), pts = new Float32Array((n + 1) * 3); for (let i = 0; i <= n; i++) pts.set(curve(p, a0, a1, i / n, true), i * 3); return { pts, len, n }; }
  const M = 48, raw: [number, number, number][] = []; for (let i = 0; i <= M; i++) raw.push(curve(p, a0, a1, i / M));
  const acc = [0]; for (let i = 1; i <= M; i++) acc.push(acc[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1], raw[i][2] - raw[i - 1][2]));
  const len = acc[M], n = Math.max(2, Math.ceil(len)), pts = new Float32Array((n + 1) * 3);
  for (let i = 0, k = 0; i <= n; i++) { const s = (i / n) * len; while (k < M - 1 && acc[k + 1] < s) k++; const f = (s - acc[k]) / Math.max(1e-6, acc[k + 1] - acc[k]); for (let q = 0; q < 3; q++) pts[i * 3 + q] = raw[k][q] + (raw[k + 1][q] - raw[k][q]) * f; }
  return { pts, len, n };
}
export function along(t: Track, s: number, out: { x: number; y: number; z: number; dx: number; dy: number; dz: number }) {
  const f = Math.max(0, Math.min(t.n - 1e-4, (s / t.len) * t.n)), i = f | 0, k = f - i, p = t.pts, a = i * 3;
  out.x = p[a] + (p[a + 3] - p[a]) * k; out.y = p[a + 1] + (p[a + 4] - p[a + 1]) * k; out.z = p[a + 2] + (p[a + 5] - p[a + 2]) * k;
  const dx = p[a + 3] - p[a], dy = p[a + 4] - p[a + 1], dz = p[a + 5] - p[a + 2], l = Math.hypot(dx, dy, dz) || 1; out.dx = dx / l; out.dy = dy / l; out.dz = dz / l;
  return out;
}
/** tightest turn of the curve in degrees per metre */
export function sharpness(t: Track): number { let m = 0; const p = t.pts; for (let i = 1; i < t.n; i++) { const a = Math.atan2(p[i * 3] - p[i * 3 - 3], p[i * 3 + 2] - p[i * 3 - 1]), b = Math.atan2(p[i * 3 + 3] - p[i * 3], p[i * 3 + 5] - p[i * 3 + 2]); let d = Math.abs(a - b); if (d > Math.PI) d = 2 * Math.PI - d; m = Math.max(m, d / DEG / (t.len / t.n)); } return m; }

export interface Box { x: number; z: number; w: number; d: number; rot: number; y0: number; y1: number }
export const boxOf = (def: BuildDef, x: number, y: number, z: number, rot: number): Box => ({ x, z, w: def.w, d: def.d, rot, y0: y, y1: y + def.h });
/** every solid body of a piece: one box, or the parts of an open frame */
export function bodies(def: BuildDef, x: number, y: number, z: number, rot: number): Box[] {
  if (!def.boxes) return [boxOf(def, x, y, z, rot)]; return def.boxes.map(([bx, by, bz, w, h, d]) => { const [ox, oz] = turn(bx, bz, rot); return { x: x + ox, z: z + oz, w, d, rot, y0: y + by, y1: y + by + h }; });
}
export function overlap(a: Box, b: Box, slack = 0.12): boolean {
  if (a.y1 - slack <= b.y0 || b.y1 - slack <= a.y0) return false;
  const dx = b.x - a.x, dz = b.z - a.z; if (Math.hypot(dx, dz) > Math.hypot(a.w, a.d) / 2 + Math.hypot(b.w, b.d) / 2) return false;
  for (const r of [a.rot, a.rot + 90, b.rot, b.rot + 90]) {
    const [ux, uz] = heading(r), ext = (o: Box) => { const [fx, fz] = heading(o.rot), [sx, sz] = heading(o.rot + 90); return (Math.abs(ux * sx + uz * sz) * o.w + Math.abs(ux * fx + uz * fz) * o.d) / 2; };
    if (Math.abs(dx * ux + dz * uz) >= ext(a) + ext(b) - slack) return false;
  }
  return true;
}
export const inBox = (b: Box, x: number, z: number, pad = 0): boolean => { const [lx, lz] = turn(x - b.x, z - b.z, -b.rot); return Math.abs(lx) <= b.w / 2 + pad && Math.abs(lz) <= b.d / 2 + pad; };
