// Belts, lifts, pipes, rails and wires: long things, poured together per map square.
import * as THREE from "three";
import { BUILD } from "../data/buildings";
import { ITEM_INDEX, ITEMS } from "../data/items";
import { portAt, track, turn, along, isLine, type Track } from "../sim/geom";
import type { Sim } from "../sim/sim";
import type { Ent, Wire } from "../sim/types";
import { patch } from "./gl";
import { C, Kit, SURF } from "./kit";
import { makeSculpt } from "./pool";
const S = 96, key = (x: number, z: number) => Math.floor(x / S) * 4096 + Math.floor(z / S);
interface Cell { ids: Set<number>; wires: Set<number>; body?: THREE.Mesh; belt?: THREE.Mesh; dirty: boolean; x: number; z: number }
const TIER = ["", C.rope, C.brass, C.copper, C.ivory], GR = { c: C.petrol, m: 0.3, r: 0.42 }, ST = { c: C.brass, m: 0.85, r: 0.34 }, OR = ST, WO = { c: C.wood, r: 0.8, g: SURF.plank }, DW = { c: C.woodD, r: 0.75, g: SURF.plank }, RO = { c: C.rope, r: 0.95, g: SURF.rope };
/** profile [side, up] swept along a track */
function sweep(k: Kit, t: Track, prof: [number, number][], c: string, r: number, m: number, closed = false, step = 1, g = 0) {
  const P: number[] = [], N: number[] = [], I: number[] = [], n = prof.length, L: number[] = []; for (let i = 0; i <= t.n; i += step) L.push(Math.min(i, t.n)); if (L[L.length - 1] !== t.n) L.push(t.n);
  const segs = closed ? n : n - 1; L.forEach((i, row) => { const a = Math.max(0, i - 1) * 3, b = Math.min(t.n, i + 1) * 3, p = t.pts; let dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; let sx = dz, sz = -dx; const h = Math.hypot(sx, sz); if (h < 0.05) { sx = 1; sz = 0; } else { sx /= h; sz /= h; } const ux = -sz * dy, uy = sz * dx - sx * dz, uz = sx * dy, s = uy < 0 ? -1 : 1;
    for (let q = 0; q < segs; q++) { const A = prof[q], B = prof[(q + 1) % n], ex = B[0] - A[0], ey = B[1] - A[1], el = Math.hypot(ex, ey) || 1, nx = -ey / el, ny = ex / el; for (const V of [A, B]) { P.push(p[i * 3] + sx * V[0] + ux * s * V[1], p[i * 3 + 1] + uy * s * V[1], p[i * 3 + 2] + sz * V[0] + uz * s * V[1]); N.push(sx * nx + ux * s * ny, uy * s * ny, sz * nx + uz * s * ny); } if (row) { const w = segs * 2, k1 = row * w + q * 2, k0 = k1 - w; I.push(k0, k0 + 1, k1, k0 + 1, k1 + 1, k1); } } });
  const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); o.setIndex(I); k.geo(o, 0, 0, 0, { c, r, m, g: g as 0 });
}
const tubeProf = (r: number, n = 8): [number, number][] => [...Array(n)].map((_, i) => { const a = (-i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
const tmp = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0 };
const face = (o: typeof tmp) => Math.atan2(o.dx, o.dz);
export function lineBody(k: Kit, def: string, t: Track, ground?: (x: number, z: number) => number, fluid?: string) {
  const d = BUILD[def];
  if (d.kind === "belt" || d.kind === "lift") {
    const w = 0.62, side = (s: number, p: [number, number][]) => (s > 0 ? p.slice().reverse() : p.map(([x, y]) => [-x, y] as [number, number])) as [number, number][];
    // four kinds of trough: plank and rope, brass-railed, riveted iron, glazed
    const T = d.tier ?? 1, [bc, br, bm, bg] = ([[C.wood, 0.8, 0, SURF.plank], [C.wood, 0.7, 0, SURF.plank], [C.petrol, 0.42, 0.3, SURF.panel], [C.ivory, 0.2, 0, SURF.glaze]] as [string, number, number, number][])[T - 1];
    for (const s of [-1, 1]) { sweep(k, t, side(s, [[w + 0.02, -0.3], [w + 0.02, 0.1], [w + 0.05, 0.14], [w + 0.15, 0.14], [w + 0.18, 0.1], [w + 0.18 + (T === 4 ? 0.08 : 0), -0.12], [w + 0.18, -0.3], [w + 0.02, -0.3]]), bc, br, bm, false, 1, bg);
      if (T === 1) sweep(k, t, tubeProf(0.05, 5).map(([x, y]) => [x + s * (w + 0.1), y + 0.17] as [number, number]), C.rope, 0.95, 0, true, 1, SURF.rope); else sweep(k, t, side(s, [[w - 0.01, 0.1], [w + 0.03, 0.2], [w + 0.17, 0.2], [w + 0.21, 0.1]]), T === 3 ? C.copper : C.brass, 0.32, 0.85); if (T > 1) sweep(k, t, side(s, [[w + 0.2, -0.22], [w + 0.2, -0.3], [w + 0.04, -0.34]]), T === 3 ? C.copper : C.brass, 0.36, 0.85); }
    if (d.kind === "belt") k.fine(() => { for (let s = 0.5; s < t.len - 0.2; s += 2) { const a = along(t, s, tmp); k.at(a.x, a.y, a.z, () => { for (const x of [-1, 1]) if (T < 3) { k.box(0.06, 0.5, 0.16, x * (w + 0.21), -0.34, 0, { ...(T === 1 ? DW : ST), b: 0.02 }); k.ball(0.035, x * (w + 0.25), 0.03, 0, ST); } else k.ball(0.05, x * (w + 0.22), -0.1, 0, ST); k.box(1.5, 0.09, 0.14, 0, -0.42, 0, { ...(T < 3 ? DW : GR), b: 0.02 }); }, face(a), 1, -Math.asin(a.dy)); } });
    if (d.kind === "lift") { const y0 = t.pts[1], y1 = t.pts[t.n * 3 + 1], lo = Math.min(y0, y1), a = along(t, 1, tmp), x = a.x, z = a.z, ry = face(along(t, 0.3, { ...tmp })); k.at(x, lo - 0.9, z, () => { const H = Math.abs(y1 - y0) + 2; k.lattice(1.96, H, 0, 0, 0, T < 3 ? DW : { ...GR }, 1.96, 0.085); for (const sx of [-1, 1]) for (let y = 0; y < H; y += 6) k.box(0.1, Math.min(2.2, H - y), 1.5, sx * 1.04, y, 0, { ...(T < 3 ? WO : GR), b: 0.03 }); k.box(2.3, 0.5, 2.3, 0, H, 0, { ...GR, b: 0.08 }); k.box(1.6, 0.16, 1.6, 0, H + 0.5, 0, { c: TIER[d.tier ?? 1], r: 0.45, b: 0.04 }); k.box(2.3, 0.3, 2.3, 0, 0, 0, { ...GR, b: 0.06 }); }, ry); }
    else { for (let s = 2.5; s < t.len - 1; s += 5) { const a = along(t, s, tmp), g = ground?.(a.x, a.z) ?? -1e9, h = a.y - 0.3 - g; if (h > 0.25 && h < 40) k.at(a.x, g, a.z, () => { const S = { ...(T < 3 ? { c: C.woodD, r: 0.75 } : GR) }, e = 0.14 + Math.min(0.5, h * 0.09); for (const x of [-1, 1]) { k.body(0.5, 0.4, 0.5, x * (0.46 + e), -0.22, 0, { c: C.stone, r: 0.92, g: SURF.ashlar, cut: 0.1, bulge: 0 }); k.bar([x * (0.46 + e), 0.05, 0], [x * 0.52, h, 0], 0.1, S); } k.box(1.75, 0.18, 0.24, 0, h - 0.24, 0, { ...S, b: 0.03 }); if (h > 1.4) { for (let y = 0.6; y + 0.5 < h; y += 1.6) k.bar([-(0.5 + e * (1 - y / h)), y, 0], [0.5 + e * (1 - Math.min(1, (y + 1.2) / h)), Math.min(h - 0.2, y + 1.2), 0], 0.05, S); } k.fine(() => { for (const x of [-1, 1]) k.ring(0.13, 0.035, x * 0.53, h - 0.16, 0, T < 3 ? { ...RO, m: 0, seg: 10 } : { seg: 10 }); }); }, face(a)); }
      if (d.sealed) { const n = 9, arc: [number, number][] = [...Array(n)].map((_, i) => { const q = Math.PI - (i / (n - 1)) * Math.PI; return [Math.cos(q) * 0.82, 0.1 + Math.sin(q) * 1.05]; }); for (let s = 0; s <= t.len; s += 2) { const a = along(t, s, tmp); k.at(a.x, a.y + 0.1, a.z, () => k.geo(new THREE.TorusGeometry(0.86, 0.06, 5, 12, Math.PI), 0, 0, 0, { ...OR, sy: 1.25 }), face(a)); } void arc; } }
  } else if (d.kind === "pipe") {
    const r = (d.tier ?? 1) > 1 ? 0.42 : 0.33; sweep(k, t, tubeProf(r), (d.tier ?? 1) > 1 ? C.petrol : C.copper, (d.tier ?? 1) > 1 ? 0.16 : 0.36, (d.tier ?? 1) > 1 ? 0 : 0.8, true, 1, (d.tier ?? 1) > 1 ? SURF.glaze : 0); const f = fluid && ITEMS[ITEM_INDEX[fluid]];
    for (let s = 1; s < t.len; s += 4) { const a = along(t, s, tmp), ry = face(a), rx = -Math.asin(a.dy); k.at(a.x, a.y, a.z, () => { k.geo(new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.2, 12), 0, 0, 0, { ...ST, rx: Math.PI / 2 }); k.ring(r * 1.18, 0.05, 0, 0, 0, { rx: 0, c: f ? f.color : C.brass, m: f ? 0.2 : 0.85, g: f ? 3 : 0 }); }, ry, 1, rx); const g = ground?.(a.x, a.z) ?? -1e9, h = a.y - r - g; if (h > 0.2 && h < 40) { k.box(0.2, h, 0.2, a.x, g, a.z, { ...GR, b: 0.03 }); k.box(0.7, 0.12, 0.7, a.x, g, a.z, { c: C.stone, r: 0.9, b: 0.02 }); } }
  } else if (d.kind === "rail") {
    sweep(k, t, [[-1.7, -0.25], [-1.35, 0.05], [1.35, 0.05], [1.7, -0.25]], C.stoneD, 0.95, 0); for (const x of [-0.75, 0.75]) sweep(k, t, [[x - 0.1, 0.05], [x - 0.07, 0.3], [x + 0.07, 0.3], [x + 0.1, 0.05]], C.iron, 0.3, 0.85); for (let s = 0.5; s < t.len; s += 1.1) { const a = along(t, s, tmp); k.at(a.x, a.y, a.z, () => k.box(2.5, 0.14, 0.42, 0, 0.02, 0, { ...DW, b: 0.03 }), face(a), 1, -Math.asin(a.dy)); }
    if (ground) for (let s = 3; s < t.len; s += 8) { const a = along(t, s, tmp), g = ground(a.x, a.z), h = a.y - 0.2 - g; if (h > 0.6 && h < 60) k.at(a.x, g, a.z, () => { for (const x of [-1, 1]) k.bar([x * (1 + h * 0.06), 0, 0], [x * 0.9, h, 0], 0.32, { c: C.stone, r: 0.9, g: SURF.ashlar }); k.box(3.2, 0.4, 0.9, 0, h - 0.4, 0, { ...GR }); k.box(3.24, 0.14, 0.94, 0, h - 0.3, 0, OR); }, face(a)); }
  }
}
export function wireEnd(e: Ent, port: number, other: { x: number; z: number }): [number, number, number] {
  const d = BUILD[e.def]; if (d.kind === "zipline") return [e.x, e.y + 8.7, e.z]; if (d.id === "schalter" || d.id === "prioschalter") { const [x, z] = turn(port ? 0.7 : -0.7, 0, e.rot); return [e.x + x, e.y + 2.85, e.z + z]; }
  if (d.kind === "pole") { const h = d.id === "mast1" ? 6.4 : d.id === "mast2" ? 9.9 : 0.75; const [sx, sz] = turn(1, 0, e.rot), side = (other.x - e.x) * sx + (other.z - e.z) * sz > 0 ? 1 : -1, w = d.id === "mast1" ? 0.75 : d.id === "mast2" ? 1.5 : 0; return [e.x + sx * side * w, e.y + h, e.z + sz * side * w]; }
  const a: Record<string, [number, number, number]> = { laternenmast: [0, 4.2, 0], haengelampe: [0, 1.9, 0], wandlampe: [0, 0.8, 0.05], handkurbel: [-0.5, 1.6, -0.5], tidenrad: [4, 8, 0], windsegel: [2.2, 1.5, 2.2], blitzfaenger: [1.4, 1.5, 1.4], akku: [0.5, 3.8, 0] }; const q = a[d.id] ?? [d.w * 0.32, Math.min(d.h * 0.75, 5.5), -d.d * 0.3], [x, z] = turn(q[0], q[2], e.rot); return [e.x + x, e.y + q[1], e.z + z];
}
export function wireGeo(k: Kit, a: number[], b: number[], zip: boolean) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), sag = zip ? L * 0.02 : Math.min(3, L * 0.05), n = 8, pts = new Float32Array((n + 1) * 3); for (let i = 0; i <= n; i++) { const t = i / n; pts[i * 3] = a[0] + (b[0] - a[0]) * t; pts[i * 3 + 1] = a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * sag; pts[i * 3 + 2] = a[2] + (b[2] - a[2]) * t; } sweep(k, { pts, len: L, n }, tubeProf(zip ? 0.05 : 0.035, 4), zip ? C.brass : "#2a2622", 0.6, zip ? 0.8 : 0.1, true); }

/** roller under the slats; its surface pattern runs with the belt */
function roller(P: number[], N: number[], B: number[], I: number[], a: typeof tmp, r: number, sp: number, tier: number) { const h = Math.hypot(a.dx, a.dz) || 1, sx = a.dz / h, sz = -a.dx / h, fx = a.dx / h, fz = a.dz / h, n = 9, o = P.length / 3; for (let i = 0; i <= n; i++) { const q = (i / n) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q); for (const e of [-0.6, 0.6]) { P.push(a.x + sx * e + fx * c * r, a.y - r - 0.03 + s * r, a.z + sz * e + fz * c * r); N.push(fx * c, s, fz * c); B.push(2, (i / n) * 0.82, sp, tier); } if (i) { const k = o + i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } } }

export class Lines {
  group = new THREE.Group(); private cells = new Map<number, Cell>(); private at = new Map<number, number>(); private wat = new Map<number, { k: number; w: Wire }>(); private mat = makeSculpt([], "line"); private bmat: THREE.MeshStandardMaterial; private fl = new Map<number, string | undefined>();
  constructor() {
    // x: across −1…1, or 2 on a roller; y: way along in metres; z: speed; w: tier
    this.bmat = patch(new THREE.MeshStandardMaterial({ roughness: 0.8 }), { vPars: "attribute vec4 aB; varying vec4 vB;", vBegin: "vB = aB;", fPars: "varying vec4 vB; float bRo = 0.8;", fColor: `{ float t = vB.y - uTime * vB.z, W = floor(vB.w + 0.5); vec3 wood = vec3(0.125, 0.072, 0.042), brass = vec3(0.42, 0.24, 0.07), iron = vec3(0.022, 0.060, 0.070), ivo = vec3(0.62, 0.54, 0.41), rope = vec3(0.36, 0.26, 0.12); vec3 c;
      if (vB.x > 1.5) { float a = abs(fract(t / 0.41) - 0.5), n = texture2D(uNoise, vec2(vB.x * 2.0, t * 0.5)).r; c = W < 2.5 ? wood * 1.5 : iron * 1.4; c = mix(c, W < 2.5 ? wood * 0.35 : brass * 0.9, smoothstep(0.09, 0.05, a)); c *= 0.7 + 0.6 * n; bRo = 0.6; }
      else { float P = W < 1.5 ? 0.34 : W < 2.5 ? 0.28 : W < 3.5 ? 0.42 : 0.5, id = floor(t / P), f = fract(t / P), ax = abs(vB.x), fw = fwidth(vB.y) / P, gap = smoothstep(0.42 - fw, 0.46 + fw, abs(f - 0.5)); gap = mix(gap, 0.12, smoothstep(0.25, 0.9, fw)); float r = fract(sin(id * 12.9898) * 43758.5); vec4 n = texture2D(uNoise, vec2(vB.x * 0.35 + r * 7.0, t * 1.6)), m = texture2D(uNoise, vec2(vB.x * 0.8, t * 0.21));
        c = W < 2.5 ? wood * (0.75 + 0.7 * r) * (0.55 + 0.9 * n.r) : W < 3.5 ? iron * (0.8 + 0.4 * r + 0.4 * m.g) : ivo * (0.82 + 0.2 * r) * (0.8 + 0.35 * m.g); bRo = W < 2.5 ? 0.78 : W < 3.5 ? 0.42 : 0.2;
        if (W > 1.5) { float st = smoothstep(0.80, 0.82, ax) * smoothstep(0.93, 0.91, ax); c = mix(c, brass, st * (W < 2.5 ? 1.0 : 0.75)); bRo = mix(bRo, 0.35, st); }
        c *= mix(1.0, 0.55 + 0.6 * smoothstep(0.0, 0.35, ax), 0.35); c = mix(c, c * 0.25, gap); 
        if (W < 1.5) { float ro = smoothstep(0.70, 0.73, ax) * smoothstep(0.87, 0.84, ax); vec3 rc = rope * (0.65 + 0.35 * sin((t + vB.x * 0.6) * 95.0)); c = mix(c, rc, ro); bRo = mix(bRo, 0.95, ro); }
        float ch = abs(fract(t * 0.25 + ax * 0.16) - 0.5); c = mix(c, W < 3.5 ? brass * 1.15 : iron, smoothstep(0.030, 0.018, ch) * smoothstep(0.52, 0.48, ax) * (1.0 - gap) * 0.75); c = mix(c, c * vec3(0.5, 0.42, 0.34), smoothstep(0.52, 0.75, m.r) * 0.5); }
      diffuseColor.rgb = c; }`, fRough: "roughnessFactor = bRo;" }, "belt2");
  }
  private cell(x: number, z: number): [number, Cell] { const k = key(x, z); let c = this.cells.get(k); if (!c) { c = { ids: new Set(), wires: new Set(), dirty: true, x: (Math.floor(x / S) + 0.5) * S, z: (Math.floor(z / S) + 0.5) * S }; this.cells.set(k, c); } return [k, c]; }
  /** compares with the world and rebuilds the squares that changed */
  sync(sim: Sim, only?: Set<number>) {
    if (only) { for (const id of only) { const e = sim.ents.get(id), k = this.at.get(id); if (k !== undefined) { const c = this.cells.get(k)!; c.dirty = true; if (!e) { c.ids.delete(id); this.at.delete(id); } } else if (e && isLine(BUILD[e.def])) { const [q, c] = this.cell(e.p![0], e.p![2]); c.ids.add(id); c.dirty = true; this.at.set(id, q); } } }
    else { for (const c of this.cells.values()) { c.ids.clear(); c.wires.clear(); c.dirty = true; } this.at.clear(); this.wat.clear(); for (const e of sim.ents.values()) if (isLine(BUILD[e.def])) { const [q, c] = this.cell(e.p![0], e.p![2]); c.ids.add(e.id); this.at.set(e.id, q); } }
    this.syncWires(sim);
  }
  syncWires(sim: Sim) { const now = new Set<number>(); for (const w of sim.g.wires) { now.add(w.id); if (this.wat.has(w.id)) continue; const e = sim.ents.get(w.a)!; const [k, c] = this.cell(e.x, e.z); c.wires.add(w.id); c.dirty = true; this.wat.set(w.id, { k, w }); } for (const [id, v] of this.wat) if (!now.has(id)) { const c = this.cells.get(v.k)!; c.wires.delete(id); c.dirty = true; this.wat.delete(id); } }
  /** pipes show what flows in them */
  fluids(sim: Sim) { for (const n of sim.pipes) { const f = n.amount > 0.5 ? n.fluid : undefined; for (const e of n.ents) { const k = this.at.get(e.id); if (k !== undefined && this.fl.get(e.id) !== f) { this.fl.set(e.id, f); this.cells.get(k)!.dirty = true; } } } }
  update(sim: Sim, cam: THREE.Vector3, far: number, budget = 3) {
    for (const c of this.cells.values()) { const d = Math.hypot(c.x - cam.x, c.z - cam.z), vis = d < far; if (c.body) c.body.visible = vis; if (c.belt) c.belt.visible = vis; if (vis && c.dirty && (budget-- > 0)) this.build(sim, c); }
  }
  private build(sim: Sim, c: Cell) {
    c.dirty = false; for (const m of [c.body, c.belt]) if (m) { this.group.remove(m); m.geometry.dispose(); } c.body = c.belt = undefined; if (!c.ids.size && !c.wires.size) return;
    const k = new Kit(c.ids.size < 60), P: number[] = [], N: number[] = [], B: number[] = [], I: number[] = [], floor = (x: number, z: number) => sim.groundAt(x, z);
    for (const id of c.ids) { const e = sim.ents.get(id); if (!e) continue; const t = track(e), d = BUILD[e.def]; const deck = (x: number, z: number) => { const g = floor(x, z); let y = g; const a = e.p![1] > e.p![4] ? e.p![1] : e.p![4]; for (const o of sim.near(x, z, 1)) { const q = BUILD[o.def]; if (!q.deck || q.kind === "ramp") continue; const [lx, lz] = turn(x - o.x, z - o.z, -o.rot); if (Math.abs(lx) <= q.w / 2 && Math.abs(lz) <= q.d / 2 && o.y + q.h > y && o.y + q.h < a) y = o.y + q.h; } return y; }; lineBody(k, e.def, t, deck, this.fl.get(id));
      if (d.kind === "belt" || d.kind === "lift") { const base = P.length / 3, sp = ((d.rate ?? 60) / 60), w = 0.62; for (let i = 0; i <= t.n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(t.n, i + 1) * 3, p = t.pts; let dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; let sx = dz, sz = -dx; const h = Math.hypot(sx, sz); if (h < 0.05) { sx = 1; sz = 0; } else { sx /= h; sz /= h; } for (const s of [-1, 1]) { P.push(p[i * 3] + sx * w * s, p[i * 3 + 1] + 0.05, p[i * 3 + 2] + sz * w * s); N.push(-sz * -dy, 1 - Math.abs(dy) * 0.5, sx * dy); B.push(s, (i / t.n) * t.len, sp, d.tier ?? 1); } if (i) { const q = base + i * 2; I.push(q - 2, q, q - 1, q - 1, q, q + 1); } }
        if (d.kind === "belt") for (let s = 0.32; s < t.len - 0.1; s += 1) roller(P, N, B, I, along(t, s, tmp), s < 0.5 ? 0.17 : 0.13, sp, d.tier ?? 1); } }
    for (const id of c.wires) { const w = this.wat.get(id)!.w, a = sim.ents.get(w.a), b = sim.ents.get(w.b); if (!a || !b) continue; wireGeo(k, wireEnd(a, w.ap, b), wireEnd(b, w.bp, a), BUILD[a.def].kind === "zipline"); }
    if (k.P.length) { const g = k.build(); c.body = new THREE.Mesh(g, this.mat); c.body.castShadow = c.body.receiveShadow = true; this.group.add(c.body); }
    if (P.length) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("aB", new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); g.computeBoundingSphere(); this.bmat.side = THREE.DoubleSide; c.belt = new THREE.Mesh(g, this.bmat); c.belt.receiveShadow = true; this.group.add(c.belt); }
  }
  dispose() { for (const c of this.cells.values()) { c.body?.geometry.dispose(); c.belt?.geometry.dispose(); } this.mat.dispose(); this.bmat.dispose(); }
}
void portAt;
