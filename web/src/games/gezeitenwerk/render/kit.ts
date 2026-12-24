// A small modelling kit: rounded boxes, turned bodies, tubes – all poured into one geometry with colour, surface and moving parts per vertex.
import * as THREE from "three";
export const C = { petrol: "#0e3b43", teal: "#22647a", coral: "#f2745f", ivory: "#f3e9d7", cream: "#e2d3b8", brass: "#b98b45", gold: "#e0b45e", copper: "#c67a45", patina: "#5fae96", algae: "#7be0c3", wood: "#8a6242", woodD: "#5a3f2e", iron: "#4a5358", dark: "#23292d", stone: "#a99d8a", stoneD: "#7a7468", canvas: "#ead9b6", glass: "#bfe6e4", lamp: "#ffcf7a", red: "#c2553f", rope: "#c9ab78", white: "#ffffff" };
export interface O { c?: string; r?: number; m?: number; /** takes the paint colour */ p?: number; /** 1 state light, 2 lamp at night, 3 always */ g?: 0 | 1 | 2 | 3; rx?: number; ry?: number; rz?: number; part?: number; sx?: number; sy?: number; sz?: number; s?: number; seg?: number }
/** t: 1 turn, 2 bob, 3 swing, 4 stamp, 5 cloth in the wind */
export interface Part { t: 1 | 2 | 3 | 4 | 5; at: [number, number, number]; ax: [number, number, number]; speed: number; amp?: number; off?: number }
const M = new THREE.Matrix4(), E = new THREE.Euler(), QU = new THREE.Quaternion(), T = new THREE.Vector3(), SC = new THREE.Vector3(), col = new THREE.Color(), NM = new THREE.Matrix3(), v = new THREE.Vector3();
export class Kit {
  P: number[] = []; Nn: number[] = []; Cc: number[] = []; S: number[] = []; A: number[] = []; I: number[] = []; parts: Part[] = []; private stack: THREE.Matrix4[] = [new THREE.Matrix4()]; cur = 0; def: O = {};
  constructor(readonly hi = true) {}
  private seg(n: number) { return this.hi ? n : Math.max(5, Math.round(n * 0.45)); }
  /** moves everything built inside */
  at(x: number, y: number, z: number, f: () => void, ry = 0, s = 1, rx = 0, rz = 0) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s)); this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m)); f(); this.stack.pop(); }
  /** everything built inside moves as one part */
  move(p: Part, f: () => void) { this.parts.push(p); const old = this.cur; this.cur = this.parts.length; f(); this.cur = old; }
  fine(f: () => void) { if (this.hi) f(); }
  geo(g: THREE.BufferGeometry, x: number, y: number, z: number, o: O = {}) {
    o = { ...this.def, ...o }; const s = o.s ?? 1; M.compose(T.set(x, y, z), QU.setFromEuler(E.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), SC.set((o.sx ?? 1) * s, (o.sy ?? 1) * s, (o.sz ?? 1) * s)).premultiply(this.stack[this.stack.length - 1]); NM.getNormalMatrix(M);
    const p = g.getAttribute("position"), n = g.getAttribute("normal"), base = this.P.length / 3; col.set(o.c ?? C.ivory).convertLinearToSRGB(); const srf = [o.r ?? 0.7, o.m ?? 0, o.p ?? 0, (o.g ?? 0) / 3], part = o.part ?? this.cur;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); this.P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(NM).normalize(); this.Nn.push(v.x, v.y, v.z); this.Cc.push(col.r, col.g, col.b); this.S.push(...srf); this.A.push(part); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.I.push(g.index.getX(i) + base); else for (let i = 0; i < p.count; i++) this.I.push(i + base); g.dispose();
  }
  /** box standing on y */
  box(w: number, h: number, d: number, x: number, y: number, z: number, o: O & { b?: number } = {}) { this.geo(this.hi ? bevel(w, h, d, Math.min(o.b ?? 0.08, w / 2.5, h / 2.5, d / 2.5)) : new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, o); }
  cyl(r0: number, r1: number, h: number, x: number, y: number, z: number, o: O = {}) { this.geo(new THREE.CylinderGeometry(r1, r0, h, this.seg(o.seg ?? 20)), x, y + h / 2, z, o); }
  /** turned body from [radius, height] pairs */
  turn(p: [number, number][], x: number, y: number, z: number, o: O = {}) { this.geo(new THREE.LatheGeometry(p.map(([r, h]) => new THREE.Vector2(Math.max(0.001, r), h)), this.seg(o.seg ?? 24)), x, y, z, o); }
  ring(R: number, r: number, x: number, y: number, z: number, o: O = {}) { this.geo(new THREE.TorusGeometry(R, r, this.hi ? 8 : 4, this.seg(o.seg ?? 24)), x, y, z, { c: C.brass, m: 0.85, r: 0.35, rx: Math.PI / 2, ...o }); }
  ball(r: number, x: number, y: number, z: number, o: O = {}) { this.geo(new THREE.SphereGeometry(r, this.seg(o.seg ?? 20), this.seg(12)), x, y, z, o); }
  dome(r: number, x: number, y: number, z: number, o: O = {}) { this.geo(new THREE.SphereGeometry(r, this.seg(o.seg ?? 22), this.seg(10), 0, Math.PI * 2, 0, Math.PI / 2), x, y, z, o); }
  tube(p: number[][], r: number, o: O = {}) { const c = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(q[0], q[1], q[2])), false, "catmullrom", 0.3); this.geo(new THREE.TubeGeometry(c, this.seg(p.length * 6), r, this.hi ? 10 : 5), 0, 0, 0, { c: C.copper, m: 0.8, r: 0.35, ...o }); }
  bar(a: number[], b: number[], r: number, o: O = {}) { const A0 = new THREE.Vector3(...(a as [number, number, number])), B0 = new THREE.Vector3(...(b as [number, number, number])), d = B0.clone().sub(A0), g = new THREE.CylinderGeometry(r, r, d.length(), this.hi ? 8 : 4); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = A0.add(B0).multiplyScalar(0.5); this.geo(g, m.x, m.y, m.z, o); }
  /** flat outline with thickness; [x, y] points */
  plate(p: [number, number][], t: number, x: number, y: number, z: number, o: O = {}) { const s = new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a, b))); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -t / 2); this.geo(g, x, y, z, o); }
  gear(R: number, t: number, n: number, x: number, y: number, z: number, o: O = {}) { const p: [number, number][] = []; for (let i = 0; i < n; i++) for (const [f, r] of [[0, 0.82], [0.22, 0.82], [0.32, 1], [0.62, 1], [0.72, 0.82]]) { const a = ((i + f) / n) * Math.PI * 2; p.push([Math.cos(a) * R * r, Math.sin(a) * R * r]); } this.plate(p, t, x, y, z, { c: C.brass, m: 0.85, r: 0.38, ...o }); this.geo(new THREE.CylinderGeometry(R * 0.25, R * 0.25, t * 1.7, this.seg(12)), x, y, z, { c: C.iron, m: 0.7, r: 0.4, ...o, rx: (o.rx ?? 0) + Math.PI / 2 }); }
  /** round window with brass frame, facing +z */
  port(r: number, x: number, y: number, z: number, o: O = {}) { this.at(x, y, z, () => { this.geo(new THREE.CylinderGeometry(r, r, 0.12, this.seg(18)), 0, 0, 0, { c: C.lamp, r: 0.2, g: 2, rx: Math.PI / 2, ...o, ry: 0 }); this.ring(r * 1.08, r * 0.17, 0, 0, 0.06, { rx: 0 }); this.fine(() => { for (let i = 0; i < 6; i++) this.ball(r * 0.09, Math.cos(i * 1.047) * r * 1.08, Math.sin(i * 1.047) * r * 1.08, 0.06 + r * 0.15, { c: C.gold, m: 0.9, r: 0.3, seg: 6 }); }); }, o.ry ?? 0); }
  /** lantern whose glass shows the state of the machine */
  state(x: number, y: number, z: number, s = 1) { this.at(x, y, z, () => { this.cyl(0.1, 0.1, 0.5, 0, 0, 0, { c: C.brass, m: 0.8, r: 0.35, seg: 8 }); this.turn([[0.3, 0.5], [0.34, 0.58], [0.12, 0.62]], 0, 0, 0, { c: C.brass, m: 0.8, r: 0.35, seg: 12 }); this.turn([[0.14, 0.6], [0.3, 0.72], [0.34, 0.95], [0.26, 1.18], [0.1, 1.26]], 0, 0, 0, { c: C.white, r: 0.2, g: 1, seg: 12 }); this.turn([[0.34, 1.2], [0.3, 1.3], [0.06, 1.5], [0.05, 1.62], [0, 1.64]], 0, 0, 0, { c: C.brass, m: 0.8, r: 0.35, seg: 12 }); }, 0, s); }
  lantern(x: number, y: number, z: number, s = 1, c = C.lamp) { this.at(x, y, z, () => { this.turn([[0.05, 0], [0.26, -0.08], [0.32, -0.34], [0.24, -0.6], [0.06, -0.68]], 0, 0, 0, { c, r: 0.5, g: 2, seg: 10 }); this.turn([[0.02, 0.14], [0.12, 0], [0.2, -0.06]], 0, 0, 0, { c: C.brass, m: 0.8, r: 0.35, seg: 8 }); }, 0, s); }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), n = this.P.length / 3; g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); const N = new Int8Array(n * 4), Cl = new Uint8Array(n * 4), S = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { N[i * 4 + k] = Math.round(this.Nn[i * 3 + k] * 127); Cl[i * 4 + k] = Math.round(Math.min(1, this.Cc[i * 3 + k]) * 255); } Cl[i * 4 + 3] = this.A[i]; for (let k = 0; k < 4; k++) S[i * 4 + k] = Math.round(this.S[i * 4 + k] * 255); }
    g.setAttribute("normal", new THREE.BufferAttribute(N, 4, true)); g.setAttribute("aC", new THREE.BufferAttribute(Cl, 4)); g.setAttribute("aS", new THREE.BufferAttribute(S, 4, true)); g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(this.I, 1) : new THREE.Uint16BufferAttribute(this.I, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
/** box with cut edges: soft highlights for few triangles */
function bevel(w: number, h: number, d: number, b: number): THREE.BufferGeometry {
  const X = w / 2, Y = h / 2, Z = d / 2, P: number[] = [], N: number[] = [], I: number[] = []; const q = 1 / Math.SQRT2, t = 1 / Math.sqrt(3);
  const quad = (a: number[][], n: number[]) => { const k = P.length / 3; for (const p of a) { P.push(...p); N.push(...n); } const ux = a[1][0] - a[0][0], uy = a[1][1] - a[0][1], uz = a[1][2] - a[0][2], vx = a[2][0] - a[0][0], vy = a[2][1] - a[0][1], vz = a[2][2] - a[0][2]; const f = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] > 0; for (let i = 1; i < a.length - 1; i++) f ? I.push(k, k + i, k + i + 1) : I.push(k, k + i + 1, k + i); };
  for (const s of [-1, 1]) { quad([[s * X, -Y + b, -Z + b], [s * X, Y - b, -Z + b], [s * X, Y - b, Z - b], [s * X, -Y + b, Z - b]], [s, 0, 0]); quad([[-X + b, s * Y, -Z + b], [X - b, s * Y, -Z + b], [X - b, s * Y, Z - b], [-X + b, s * Y, Z - b]], [0, s, 0]); quad([[-X + b, -Y + b, s * Z], [X - b, -Y + b, s * Z], [X - b, Y - b, s * Z], [-X + b, Y - b, s * Z]], [0, 0, s]);
    for (const r of [-1, 1]) { quad([[s * X, r * (Y - b), -Z + b], [s * (X - b), r * Y, -Z + b], [s * (X - b), r * Y, Z - b], [s * X, r * (Y - b), Z - b]], [s * q, r * q, 0]); quad([[s * X, -Y + b, r * (Z - b)], [s * (X - b), -Y + b, r * Z], [s * (X - b), Y - b, r * Z], [s * X, Y - b, r * (Z - b)]], [s * q, 0, r * q]); quad([[-X + b, s * Y, r * (Z - b)], [-X + b, s * (Y - b), r * Z], [X - b, s * (Y - b), r * Z], [X - b, s * Y, r * (Z - b)]], [0, s * q, r * q]); for (const e of [-1, 1]) quad([[s * X, r * (Y - b), e * (Z - b)], [s * (X - b), r * Y, e * (Z - b)], [s * (X - b), r * (Y - b), e * Z]], [s * t, r * t, e * t]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
