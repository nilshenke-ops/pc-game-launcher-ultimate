// Building kit for the towns: a vertex collector with houses, roofs, arches, windows, crates, tarps and beams.
// Everything is drawn in the frame of a wall: s runs along it, y up, d away from it.
import * as THREE from "three";

export type V3 = [number, number, number]; export type Tint = [number, number, number, number];
export const WHITE: Tint = [1, 1, 1, 0];
/** Repeatable pseudo random number for a place. */
export const rnd = (a: number, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 1.3) * 43758.5453; return v - Math.floor(v); };
export interface Frame { p: (s: number, y: number, d: number) => V3; n: (s: number, y: number, d: number) => V3 }
/** Frame of a wall plane: `at` on the axis across, `dir` = direction it faces, `x` = the wall faces ±x. */
export const wallFrame = (x: boolean, at: number, dir: number): Frame => x
  ? { p: (s, y, d) => [at + dir * d, y, -dir * s], n: (s, y, d) => [dir * d, y, -dir * s] }
  : { p: (s, y, d) => [dir * s, y, at + dir * d], n: (s, y, d) => [dir * s, y, dir * d] };
/** Free frame: origin and turn around the vertical axis (d points to +z when ry = 0). */
export const frameAt = (x: number, y: number, z: number, ry = 0): Frame => { const c = Math.cos(ry), k = Math.sin(ry); return { p: (s, h, d) => [x + s * c + d * k, y + h, z - s * k + d * c], n: (s, h, d) => [s * c + d * k, h, -s * k + d * c] }; };

export class Geo {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; tint: number[] = []; idx: number[] = [];
  /** `trim` takes the flat pieces that sit on a wall: without the hidden back, and drawn without a shadow of their own. */
  constructor(public tile = 2, public trim: Geo | null = null) {}
  get empty() { return !this.idx.length; }
  vert(p: V3, n: V3, u: number, v: number, t: Tint) { this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0], n[1], n[2]); this.uv.push(u / this.tile, v / this.tile); this.tint.push(t[0], t[1], t[2], t[3]); return this.pos.length / 3 - 1; }
  quad(a: V3, b: V3, c: V3, d: V3, n: V3, uv: number[], t: Tint = WHITE) { const i = this.vert(a, n, uv[0], uv[1], t); this.vert(b, n, uv[2], uv[3], t); this.vert(c, n, uv[4], uv[5], t); this.vert(d, n, uv[6], uv[7], t); this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  /** Front-facing rectangle on a wall. */
  face(f: Frame, s0: number, s1: number, y0: number, y1: number, d: number, t: Tint = WHITE, turn = false) { this.quad(f.p(s0, y0, d), f.p(s1, y0, d), f.p(s1, y1, d), f.p(s0, y1, d), f.n(0, 0, 1), turn ? [y0, s0, y0, s1, y1, s1, y1, s0] : [s0, y0, s1, y0, s1, y1, s0, y1], t); }
  /** Box in frame coordinates with chamfered edges (c metres). `turn` lays the texture grain along s; `off` moves the picture. */
  box(f: Frame, s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, t: Tint = WHITE, c = 0, turn = false, off = 0) {
    const flush = !!this.trim && d0 <= 0 && d0 > -0.06; if (flush && d1 < 0.1) { this.trim!.thin(f, s0, s1, y0, y1, d0, d1, t, c, turn, off); return; }
    this.box2(f, s0, s1, y0, y1, d0, d1, t, flush && y0 > 6 ? 0 : c, turn, off, flush);
  }
  /** Box lying on a wall: no back; high up without chamfers. */
  thin(f: Frame, s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, t: Tint = WHITE, c = 0, turn = false, off = 0) { this.box2(f, s0, s1, y0, y1, d0, d1, t, y0 > 4.4 ? 0 : c, turn, off, true); }
  private box2(f: Frame, s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, t: Tint, c: number, turn: boolean, off: number, flush: boolean) {
    const lo = [s0, y0, d0], hi = [s1, y1, d1]; c = Math.min(c, (s1 - s0) * 0.45, (y1 - y0) * 0.45, (d1 - d0) * 0.45);
    for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
      if (flush && ax === 2 && sg < 0) continue;
      const u = (ax + 1) % 3, v = (ax + 2) % 3, at = sg > 0 ? hi[ax] : lo[ax], q = [[lo[u] + c, lo[v] + c], [hi[u] - c, lo[v] + c], [hi[u] - c, hi[v] - c], [lo[u] + c, hi[v] - c]]; if (sg < 0) q.reverse();
      const n: V3 = [0, 0, 0]; n[ax] = sg; const P = q.map(([a, b]) => { const p: V3 = [0, 0, 0]; p[ax] = at; p[u] = a; p[v] = b; return p; });
      // texture axes: height stays vertical on the sides
      const w = P.map((p) => { let a = ax === 0 ? p[2] : p[0], b = ax === 1 ? p[2] : p[1]; if (turn) [a, b] = [b, a]; return [a + off, b + off * 0.7]; });
      this.quad(f.p(...P[0]), f.p(...P[1]), f.p(...P[2]), f.p(...P[3]), f.n(...n), w.flat(), t);
    }
    if (c <= 0) return;
    for (let ax = 0; ax < 3; ax++) for (const a of [-1, 1]) for (const b of [-1, 1]) { // the 12 edges
      if (flush && ((ax === 0 && b < 0) || (ax === 1 && a < 0))) continue; // those at the wall stay hidden
      const u = (ax + 1) % 3, v = (ax + 2) % 3, A: V3 = [0, 0, 0], B: V3 = [0, 0, 0]; A[u] = a > 0 ? hi[u] : lo[u]; A[v] = b > 0 ? hi[v] - c : lo[v] + c; B[u] = a > 0 ? hi[u] - c : lo[u] + c; B[v] = b > 0 ? hi[v] : lo[v];
      const n: V3 = [0, 0, 0]; n[u] = a * 0.7071; n[v] = b * 0.7071; const l = lo[ax] + c, h = hi[ax] - c, E = (p: V3, k: number): V3 => { const r: V3 = [...p]; r[ax] = k; return r; };
      const Q = a * b > 0 ? [E(A, l), E(A, h), E(B, h), E(B, l)] : [E(A, h), E(A, l), E(B, l), E(B, h)]; if (a * b > 0) Q.reverse(), Q.push(Q.shift()!);
      const flip = (() => { const e1 = [Q[1][0] - Q[0][0], Q[1][1] - Q[0][1], Q[1][2] - Q[0][2]], e2 = [Q[2][0] - Q[0][0], Q[2][1] - Q[0][1], Q[2][2] - Q[0][2]]; return (e1[1] * e2[2] - e1[2] * e2[1]) * n[0] + (e1[2] * e2[0] - e1[0] * e2[2]) * n[1] + (e1[0] * e2[1] - e1[1] * e2[0]) * n[2] < 0; })(); if (flip) Q.reverse();
      this.quad(f.p(...Q[0]), f.p(...Q[1]), f.p(...Q[2]), f.p(...Q[3]), f.n(...n), [off, l, off + c, l, off + c, h, off, h], t);
    }
  }
  /** Beam between two points (square section). */
  beam(a: V3, b: V3, w: number, h = w, t: Tint = WHITE, off = 0) {
    const D = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = D.length(); D.normalize(); const up = Math.abs(D.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), X = new THREE.Vector3().crossVectors(up, D).normalize(), Y = new THREE.Vector3().crossVectors(D, X);
    const m = (s: number, y: number, d: number, k: number): V3 => [a[0] * k + X.x * s + Y.x * y + D.x * d, a[1] * k + X.y * s + Y.y * y + D.y * d, a[2] * k + X.z * s + Y.z * y + D.z * d]; const f: Frame = { p: (s, y, d) => m(s, y, d, 1), n: (s, y, d) => m(s, y, d, 0) };
    const P = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as const, N: V3[] = [[0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]];
    for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], e = i % 2 ? h : w; this.quad(f.p(p[0], p[1], L), f.p(p[0], p[1], 0), f.p(q[0], q[1], 0), f.p(q[0], q[1], L), f.n(...N[i]), [off, L, off, 0, off + e, 0, off + e, L], t); }
    for (const [d, s] of [[0, -1], [L, 1]] as const) { const c = P.map((p) => f.p(p[0], p[1], d)); if (s < 0) c.reverse(); this.quad(c[0], c[1], c[2], c[3], f.n(0, 0, s), [0, 0, w, 0, w, h, 0, h], t); }
  }
  /** Round rod through points (rope, pipe, wire). */
  tube(pts: V3[], r: number, seg = 6, t: Tint = WHITE) {
    const T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0); let len = 0, base = -1;
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); X.crossVectors(Math.abs(T.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : U, T).normalize(); Y.crossVectors(T, X); if (i) len += Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]);
      const first = this.pos.length / 3; for (let k = 0; k <= seg; k++) { const an = k / seg * Math.PI * 2, c = Math.cos(an), s = Math.sin(an), n: V3 = [X.x * c + Y.x * s, X.y * c + Y.y * s, X.z * c + Y.z * s]; this.vert([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n, k / seg * r * 6, len, t); }
      if (base >= 0) for (let k = 0; k < seg; k++) this.idx.push(base + k, base + k + 1, first + k, first + k, base + k + 1, first + k + 1); base = first; });
  }
  /** Surface of revolution around a vertical axis: profile of (radius, height). */
  lathe(cx: number, cz: number, prof: [number, number][], seg = 24, t: Tint = WHITE, uScale = 1) {
    let run = 0; const R = Math.max(...prof.map((p) => p[0]));
    for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], L = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / L, ny = -(r1 - r0) / L, first = this.pos.length / 3;
      for (let k = 0; k <= seg; k++) { const an = k / seg * Math.PI * 2, c = Math.cos(an), s = Math.sin(an), u = k / seg * R * 6.283 * uScale; this.vert([cx + c * r0, y0, cz + s * r0], [c * nr, ny, s * nr], u, run, t); this.vert([cx + c * r1, y1, cz + s * r1], [c * nr, ny, s * nr], u, run + L, t); }
      for (let k = 0; k < seg; k++) { const q = first + k * 2; this.idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } run += L; }
  }
  /** Round-headed ring of wedge stones around an opening (centre s, springing height y, inner radius r, thickness w). */
  arch(f: Frame, s: number, y: number, r: number, w: number, d0: number, d1: number, n: number, t: Tint) {
    for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n + 0.012, a1 = Math.PI * (i + 1) / n - 0.012, key = i === (n - 1) / 2 ? 0.06 : 0, R = r + w + key, D = d1 + key * 0.5, q = (a: number, k: number, d: number) => f.p(s - Math.cos(a) * k, y + Math.sin(a) * k, d), k = 0.9 + rnd(s, i, y) * 0.2, c: Tint = [t[0] * k, t[1] * k, t[2] * k, t[3]], am = (a0 + a1) / 2, o = rnd(i, s) * 3;
      this.quad(q(a0, r, D), q(a1, r, D), q(a1, R, D), q(a0, R, D), f.n(0, 0, 1), [o, o, o + 0.3, o, o + 0.3, o + w, o, o + w], c); // front
      this.quad(q(a1, r, D), q(a0, r, D), q(a0, r, d0), q(a1, r, d0), f.n(Math.cos(am), -Math.sin(am), 0), [o, o, o + 0.3, o, o + 0.3, o + 0.2, o, o + 0.2], c); // soffit
      this.quad(q(a0, R, D), q(a1, R, D), q(a1, R, d0), q(a0, R, d0), f.n(-Math.cos(am), Math.sin(am), 0), [o, o, o + 0.3, o, o + 0.3, o + 0.2, o, o + 0.2], c); // back of the ring
    }
  }
  /** Half disc that fills a round-headed opening. */
  fan(f: Frame, s: number, y: number, r: number, d: number, t: Tint, n = 14) { const c = this.vert(f.p(s, y, d), f.n(0, 0, 1), s, y, t); for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; this.vert(f.p(s + Math.cos(a) * r, y + Math.sin(a) * r, d), f.n(0, 0, 1), s + Math.cos(a) * r, y + Math.sin(a) * r, t); } for (let i = 0; i < n; i++) this.idx.push(c, c + 1 + i, c + 2 + i); }
  /** Cloth thrown over a load: drapes over the box, folds at the sides. */
  tarp(x0: number, z0: number, x1: number, z1: number, h: number, y0: number, t: Tint, seed: number) {
    const W = x1 - x0, D = z1 - z0, per = 2 * (W + D), n = Math.round(per / 0.16), rows = 9, first = this.pos.length / 3, at = (p: number): [number, number, number, number] => { p = ((p % per) + per) % per; if (p < W) return [x0 + p, z0, 0, -1]; p -= W; if (p < D) return [x1, z0 + p, 1, 0]; p -= D; if (p < W) return [x1 - p, z1, 0, 1]; p -= W; return [x0, z1 - p, -1, 0]; };
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, P: V3[] = [];
    for (let j = 0; j < rows + 6; j++) for (let i = 0; i <= n; i++) { const p = i / n * per, [x, z, nx, nz] = at(p), v = j / (rows - 1);
      if (j < rows) { const fold = Math.sin(p * 5.1 + seed) * 0.5 + Math.sin(p * 11.7 + seed * 2) * 0.3 + Math.sin(p * 2.3 + seed * 5) * 0.4, out = (1 - v) * (0.045 + fold * 0.045) - (v > 0.85 ? (v - 0.85) * 0.55 : 0), hem = j === 0 ? Math.sin(p * 3.1 + seed) * 0.05 : 0; P.push([x + nx * out, y0 + (h - y0) * v * (0.985 + 0.015 * (1 - v)) + hem, z + nz * out]); }
      else { const k = (j - rows + 1) / 6, e = 1 - k, bump = Math.sin(x * 2.7 * e + seed) * Math.cos(z * 3.1 * e + seed) * 0.03; P.push([cx + (x - cx) * e * 0.93, h - 0.012 + bump * Math.sin(k * 3.1) + (k > 0.05 ? 0.012 : 0), cz + (z - cz) * e * 0.93]); } }
    const g = new THREE.BufferGeometry(), id: number[] = []; g.setAttribute("position", new THREE.Float32BufferAttribute(P.flat(), 3)); for (let j = 0; j < rows + 5; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; id.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(id); g.computeVertexNormals(); const N = g.attributes.normal;
    P.forEach((p, i) => this.vert(p, [N.getX(i), N.getY(i), N.getZ(i)], i % (n + 1) / n * per, Math.floor(i / (n + 1)) * 0.28, t)); for (const i of id) this.idx.push(first + i); g.dispose();
  }
  /** One mesh per block of the town (side `size` metres), so that only what the camera sees is drawn. All blocks share the vertices. */
  chunks(size: number) {
    const all = this.build(), at = new Map<number, number[]>(), P = this.pos;
    for (let i = 0; i < this.idx.length; i += 3) { const [a, b, c] = [this.idx[i] * 3, this.idx[i + 1] * 3, this.idx[i + 2] * 3], k = Math.floor((P[a] + P[b] + P[c]) / 3 / size) * 1000 + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / size); let l = at.get(k); if (!l) at.set(k, l = []); l.push(this.idx[i], this.idx[i + 1], this.idx[i + 2]); }
    return [...at.values()].map((l) => { const g = new THREE.BufferGeometry(), box = new THREE.Box3(), v = new THREE.Vector3(); for (const n of ["position", "normal", "uv", "tint"]) g.setAttribute(n, all.getAttribute(n)); g.setIndex(l); for (const i of l) box.expandByPoint(v.fromArray(P, i * 3)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return g; });
  }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute("tint", new THREE.Float32BufferAttribute(this.tint, 4)); g.setIndex(this.idx); return g; }
}
export const shade = (t: V3 | Tint, k: number, a = 0): Tint => [t[0] * k, t[1] * k, t[2] * k, a];

/** Wooden crate that exactly fills its box: boards, corner posts and a diagonal brace. */
export function crate(planks: Geo, f: Frame, s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, seed: number) {
  const k = 1.05 + rnd(seed, 3) * 0.7, w = rnd(seed, 5), t: Tint = [k * (1 + w * 0.1), k * 1.1, k * (1.15 - w * 0.12), 0], r = shade(t, 0.86), b = Math.min(0.11, (y1 - y0) * 0.16), i = 0.028, o = rnd(seed, 9) * 7;
  planks.box(f, s0 + i, s1 - i, y0 + 0.02, y1 - i, d0 + i, d1 - i, t, 0, rnd(seed, 8) > 0.5, o);
  for (const [a0, a1] of [[s0, s0 + b], [s1 - b, s1]]) for (const [e0, e1] of [[d0, d0 + b], [d1 - b, d1]]) planks.box(f, a0, a1, y0, y1, e0, e1, r, 0.008, false, o + a0);
  for (const [h0, h1] of [[y0, y0 + b], [y1 - b, y1]]) { for (const [e0, e1] of [[d0 + 0.004, d0 + b], [d1 - b, d1 - 0.004]]) planks.box(f, s0 + b, s1 - b, h0, h1, e0, e1, r, 0.008, true, o + h0); for (const [a0, a1] of [[s0 + 0.004, s0 + b], [s1 - b, s1 - 0.004]]) planks.box(f, a0, a1, h0, h1, d0 + b, d1 - b, r, 0.008, true, o + h0 + 1); }
  const br = (a: V3, c: V3) => planks.beam(a, c, 0.022, b, shade(t, 0.8), o); // braces
  if (y1 - y0 > 0.7) { br(f.p(s0 + b, y0 + b, d1 - 0.014), f.p(s1 - b, y1 - b, d1 - 0.014)); br(f.p(s1 - b, y0 + b, d0 + 0.014), f.p(s0 + b, y1 - b, d0 + 0.014)); }
}
/** Places the same model many times with one draw call per material. */
export class Stamps {
  private m = new Map<string, THREE.Matrix4[]>();
  add(name: string, x: number, y: number, z: number, ry = 0, s: number | V3 = 1, rx = 0, rz = 0) { const l = this.m.get(name) ?? []; l.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s))); this.m.set(name, l); }
  build(g: THREE.Group, get: (n: string) => THREE.Group, cast = true) {
    for (const [n, l] of this.m) get(n).traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh) return; const i = new THREE.InstancedMesh(me.geometry, me.material, l.length); l.forEach((m, k) => i.setMatrixAt(k, m)); i.castShadow = cast; i.receiveShadow = true; i.userData.shared = true; i.computeBoundingSphere(); g.add(i); });
  }
}
