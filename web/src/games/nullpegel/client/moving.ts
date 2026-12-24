// The picture of the movable world: door leaves on their hinges, panes that burst, vent covers that fly off, and light things that roll.
// Where everything is comes from the simulation (sim/parts.ts); here it only gets a shape and a swing.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { World } from "../sim/map";
import { LOOSE, doorLines, leaves, middle } from "../sim/parts";
import type { Loose, LooseKind, PartDef } from "../sim/parts";
import { surface } from "./assets";

type RGB = [number, number, number];
const paint = (g: THREE.BufferGeometry, c: RGB) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
/** Box with its picture laid on in metres, so that boards and sheets keep their size. */
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: RGB, m = 1.4) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), uv = g.attributes.uv, X = x1 - x0, Y = y1 - y0, Z = z1 - z0, dim = [[Z, Y], [Z, Y], [X, Z], [X, Z], [X, Y], [X, Y]];
  for (let f = 0; f < 6; f++) for (let i = f * 4; i < f * 4 + 4; i++) uv.setXY(i, uv.getX(i) * dim[f][0] / m + x0 * 0.37, uv.getY(i) * dim[f][1] / m + y0 * 0.41);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return paint(g, c);
};
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), S = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), NONE = new THREE.Matrix4().makeScale(0, 0, 0);
const HALF: Record<LooseKind, RGB> = { bucket: [0.15, 0.15, 0.15], cone: [0.2, 0.24, 0.2], can: [0.036, 0.062, 0.036], carton: [0.21, 0.15, 0.17] };
const SHARDS = 160;

interface Leaf { o: THREE.Object3D; part: number; sign: number; at: number }
interface Cover { o: THREE.Mesh; part: number; home: THREE.Vector3; v: THREE.Vector3; spin: THREE.Vector3; fly: boolean }
export class Moving {
  group = new THREE.Group();
  private leafs: Leaf[] = []; private covers: Cover[] = []; private panes: THREE.InstancedMesh | null = null; private paneOf: number[] = []; private rims = new Map<number, THREE.Mesh>(); private seen: number[];
  private things = new Map<LooseKind, { m: THREE.InstancedMesh; ids: number[] }>(); private pose: { q: THREE.Quaternion; x: number; y: number; z: number; still: number }[] = [];
  /** Where the light things lie in the menu, without a match. */ private lying: Loose[] = [];
  private shards: THREE.InstancedMesh; private bits: { p: THREE.Vector3; v: THREE.Vector3; r: THREE.Euler; w: THREE.Vector3; s: number; life: number }[] = []; private next = 0; private busy = 0;
  private glass = new THREE.MeshStandardMaterial({ color: 0xa9c6cc, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.2, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
  constructor(private w: World, shadows: boolean) {
    const parts = w.m.parts ?? []; this.seen = parts.map(() => 0);
    const wood = new THREE.MeshStandardMaterial({ map: surface("planks", "c"), normalMap: surface("planks", "n"), vertexColors: true, roughness: 0.72 }), steel = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.25, roughness: 0.5 }), add = (o: THREE.Mesh, cast = shadows) => { o.castShadow = cast; o.receiveShadow = true; this.group.add(o); return o; };
    parts.forEach((d, i) => {
      if (d.k === "door") for (const l of leaves(d)) { const o = add(new THREE.Mesh(this.leaf(d, l.w, l.dir), d.mat === "wood" ? wood : steel)), n = doorLines(d).hinge * d.side; o.position.set(d.x ? d.at + n : l.hinge, d.y0, d.x ? l.hinge : d.at + n); this.leafs.push({ o, part: i, sign: (d.x ? 1 : -1) * d.side * l.dir, at: 0 }); }
      else if (d.k === "vent") { const o = add(new THREE.Mesh(this.cover(d), steel)), [x, y, z] = middle(d); o.position.set(x, y, z); this.covers.push({ o, part: i, home: o.position.clone(), v: new THREE.Vector3(), spin: new THREE.Vector3(), fly: false }); }
      else this.paneOf.push(i);
    });
    if (this.paneOf.length) { this.panes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.glass, this.paneOf.length); this.paneOf.forEach((i, k) => this.panes!.setMatrixAt(k, this.paneMatrix(parts[i]))); this.group.add(this.panes); }
    const plain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.15 }), loose = w.m.loose ?? [];
    for (const k of ["bucket", "cone", "can", "carton"] as const) { const ids = loose.flatMap((l, i) => (l.k === k ? [i] : [])); if (!ids.length) continue; const m = new THREE.InstancedMesh(shape(k), plain, ids.length); m.castShadow = shadows; m.receiveShadow = true; m.frustumCulled = false; this.things.set(k, { m, ids }); this.group.add(m); }
    this.lying = loose.map((l) => ({ ...l, y: w.top(l.x, l.z, l.y + 0.3) + LOOSE[l.k].r, vx: 0, vy: 0, vz: 0, moving: false }));
    this.pose = loose.map((l, i) => ({ q: new THREE.Quaternion().setFromAxisAngle(UP, i * 2.4), x: l.x, y: 0, z: l.z, still: 0 }));
    const tri = new THREE.BufferGeometry(); tri.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.4, 0, 0.6, -0.2, 0, 0.05, 0.6, 0], 3)); tri.computeVertexNormals();
    this.shards = new THREE.InstancedMesh(tri, new THREE.MeshStandardMaterial({ color: 0xcfe3e6, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, envMapIntensity: 1.8 }), SHARDS); this.shards.frustumCulled = false; this.shards.visible = false; for (let i = 0; i < SHARDS; i++) { this.bits.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 0, life: 0 }); this.shards.setMatrixAt(i, NONE); } this.group.add(this.shards);
  }
  private paneMatrix(d: PartDef) { const [x, y, z] = middle(d), L = d.to - d.from, H = d.y1 - d.y0; return new THREE.Matrix4().compose(V.set(x, y, z), Q.identity(), new THREE.Vector3(d.x ? 0.012 : L, H, d.x ? L : 0.012)); }
  /** One leaf, hinge at the origin. Boards with a cross brace, or a sheet with a frame; both with a handle on each side. */
  private leaf(d: PartDef, W: number, dir: 1 | -1) {
    const H = d.y1 - d.y0 - 0.02, l = doorLines(d), v = l.shut - l.hinge, out: THREE.BufferGeometry[] = [], wood = d.mat === "wood";
    const put = (u0: number, u1: number, y0: number, y1: number, a: number, b: number, c: RGB) => { const p = [u0 * dir, u1 * dir].sort((m, n) => m - n), q = [(v + a) * d.side, (v + b) * d.side].sort((m, n) => m - n); out.push(d.x ? box(q[0], q[1], y0, y1, p[0], p[1], c) : box(p[0], p[1], y0, y1, q[0], q[1], c)); };
    const base: RGB = wood ? [0.62, 1.25, 1.3] : this.w.m.id === "werft" && d.y1 < 2.5 ? [0.33, 0.085, 0.055] : [0.09, 0.2, 0.22], dark: RGB = [base[0] * 0.72, base[1] * 0.72, base[2] * 0.72], iron: RGB = [0.1, 0.1, 0.1];
    if (wood) { const n = Math.max(4, Math.round(W / 0.17)); for (let i = 0; i < n; i++) { const k = 0.88 + ((i * 37) % 11) / 44; put(0.01 + (W - 0.02) * i / n + 0.002, 0.01 + (W - 0.02) * (i + 1) / n - 0.002, 0.02, H, -0.018, 0.018, [base[0] * k, base[1] * k, base[2] * k]); } for (const y of [0.22, H * 0.52, H - 0.34]) for (const s of [-1, 1]) put(0.05, W - 0.05, y, y + 0.14, s < 0 ? -0.032 : 0.018, s < 0 ? -0.018 : 0.032, dark); }
    else { put(0.01, W - 0.01, 0.02, H, -0.014, 0.014, dark); const n = Math.max(3, Math.round((W - 0.2) / 0.13)); /* folded sheet: broad raised bands */ for (let i = 0; i < n; i++) { const k = 0.94 + ((i * 29) % 7) / 60, u = 0.1 + (W - 0.2) * i / n, w = (W - 0.2) / n; put(u + w * 0.12, u + w * 0.88, 0.2, H - 0.12, -0.021, 0.021, [base[0] * k, base[1] * k, base[2] * k]); } for (const [a, b, y0, y1] of [[0.01, 0.1, 0.02, H], [W - 0.1, W - 0.01, 0.02, H], [0.1, W - 0.1, 0.02, 0.2], [0.1, W - 0.1, H - 0.12, H], [0.1, W - 0.1, H * 0.5, H * 0.5 + 0.09]] as const) put(a, b, y0, y1, -0.03, 0.03, dark); }
    for (const y of [0.3, H - 0.3]) put(-0.02, 0.3, y - 0.03, y + 0.03, -0.036, 0.036, iron); for (const s of [-1, 1]) { const a = s < 0 ? -0.085 : 0.066, b = s < 0 ? -0.066 : 0.085; put(W - 0.17, W - 0.145, 0.92, 1.14, a, b, iron); for (const y of [0.93, 1.11]) put(W - 0.17, W - 0.145, y, y + 0.02, Math.min(0, a), Math.max(0, b), iron); }
    return mergeGeometries(out)!;
  }
  private cover(d: PartDef) {
    const L = d.to - d.from, H = d.y1 - d.y0, out: THREE.BufferGeometry[] = [], c: RGB = [0.24, 0.27, 0.27], k: RGB = [0.15, 0.17, 0.175], put = (u0: number, u1: number, y0: number, y1: number, a: number, b: number, t: RGB, tilt = 0) => { const g = box(u0, u1, y0 - (y0 + y1) / 2, y1 - (y0 + y1) / 2, a, b, t); if (tilt) g.rotateX(tilt); g.translate(0, (y0 + y1) / 2, 0); if (d.x) g.rotateY(Math.PI / 2); out.push(g); };
    for (const s of [-1, 1]) { put(s < 0 ? -L / 2 : L / 2 - 0.06, s < 0 ? -L / 2 + 0.06 : L / 2, -H / 2, H / 2, -0.03, 0.03, c); put(-L / 2, L / 2, s < 0 ? -H / 2 : H / 2 - 0.06, s < 0 ? -H / 2 + 0.06 : H / 2, -0.03, 0.03, c); }
    for (let y = -H / 2 + 0.08; y < H / 2 - 0.05; y += 0.055) put(-L / 2 + 0.04, L / 2 - 0.04, y, y + 0.062, -0.004, 0.004, k, 0.5); return mergeGeometries(out)!;
  }
  /** What is left in the frame: points of glass all around, different in every window. */
  private rim(d: PartDef, i: number) {
    const L = d.to - d.from, H = d.y1 - d.y0, a: number[] = []; let s = i * 91 + 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const side = (len: number, f: (u: number, v: number) => [number, number]) => { for (let u = 0; u < len;) { const w = 0.1 + r() * 0.22, e = Math.min(len, u + w); if (r() < 0.75) a.push(...f(u, 0), 0, ...f(e, 0), 0, ...f(u + (e - u) * r(), 0.04 + r() * r() * 0.3), 0); u = e; } };
    side(L, (u, v) => [u - L / 2, v - H / 2]); side(L, (u, v) => [u - L / 2, H / 2 - v]); side(H, (u, v) => [v - L / 2, u - H / 2]); side(H, (u, v) => [L / 2 - v, u - H / 2]);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, this.glass), [x, y, z] = middle(d); m.position.set(x, y, z); if (d.x) m.rotation.y = Math.PI / 2; return m;
  }
  /** A pane or a cover has just been hit: pieces fly the way of the push. */
  burst(i: number, dx: number, dz: number) {
    const d = this.w.m.parts?.[i]; if (!d) return; const l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    if (d.k === "vent") { const c = this.covers.find((q) => q.part === i); if (c) { c.fly = true; c.v.set(ux * 2.4, 1.4, uz * 2.4); c.spin.set(uz * 5, 1.5, -ux * 5); } return; }
    const L = d.to - d.from, H = d.y1 - d.y0, n = Math.min(60, Math.round(14 + L * H * 12)); this.shards.visible = true; this.busy = 3;
    for (let k = 0; k < n; k++) { const b = this.bits[this.next = (this.next + 1) % SHARDS], u = d.from + Math.random() * L, y = d.y0 + Math.random() * H; b.p.set(d.x ? d.at : u, y, d.x ? u : d.at); const f = 0.6 + Math.random() * 2.6; b.v.set(ux * f + (Math.random() - 0.5) * 1.4, Math.random() * 1.6 - 0.3, uz * f + (Math.random() - 0.5) * 1.4); b.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); b.w.set(Math.random() * 14 - 7, Math.random() * 14 - 7, Math.random() * 14 - 7); b.s = 0.04 + Math.random() * Math.random() * 0.2; b.life = 2 + Math.random(); }
  }
  update(dt: number, w: World, loose: Loose[]) {
    this.w = w; /* the match brings its own copy of the world with its own state */
    if (!loose.length) loose = this.lying;
    const parts = this.w.m.parts ?? [], st = this.w.state;
    for (const l of this.leafs) { const to = st[l.part]; if (l.at === to) continue; l.at = Math.abs(to - l.at) < 0.004 ? to : l.at + (to - l.at) * Math.min(1, dt * 11); l.o.rotation.y = l.at * Math.PI * l.sign; }
    for (let i = 0; i < parts.length; i++) if (this.seen[i] !== st[i]) {
      this.seen[i] = st[i]; if (parts[i].k !== "pane") continue; const k = this.paneOf.indexOf(i), old = this.rims.get(i); this.panes!.setMatrixAt(k, st[i] ? NONE : this.paneMatrix(parts[i])); this.panes!.instanceMatrix.needsUpdate = true;
      if (old) { this.group.remove(old); old.geometry.dispose(); this.rims.delete(i); } if (st[i]) { const m = this.rim(parts[i], i); this.rims.set(i, m); this.group.add(m); }
    }
    for (const c of this.covers) {
      if (!st[c.part]) { if (c.fly || !c.o.visible) { c.fly = false; c.o.visible = true; c.o.position.copy(c.home); c.o.rotation.set(0, 0, 0); } continue; } if (!c.fly) { c.o.visible = c.o.position.distanceToSquared(c.home) > 0.01; continue; } if (!c.v.lengthSq()) continue;
      c.v.y -= 9.81 * dt; const p = c.o.position; if (this.w.inside(p.x + c.v.x * dt * 3, p.y, p.z + c.v.z * dt * 3)) c.v.x = c.v.z = 0; p.addScaledVector(c.v, dt); c.o.rotation.x += c.spin.x * dt; c.o.rotation.y += c.spin.y * dt; c.o.rotation.z += c.spin.z * dt; const g = this.w.top(p.x, p.z, p.y + 0.3); if (p.y < g + 0.05) { p.y = g + 0.04; c.v.set(0, 0, 0); if (parts[c.part].x) c.o.rotation.set(0, 0, Math.PI / 2); else c.o.rotation.set(Math.PI / 2, 0, 0); }
    }
    if (this.busy > 0) { this.busy -= dt; for (let i = 0; i < SHARDS; i++) { const b = this.bits[i]; if (b.life <= 0) continue; b.life -= dt; const g = this.w.top(b.p.x, b.p.z, b.p.y + 0.1) + 0.01; if (b.p.y > g) { b.v.y -= 9.81 * dt; b.p.addScaledVector(b.v, dt); b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; b.r.z += b.w.z * dt; if (b.p.y <= g) { b.p.y = g; b.r.set(-Math.PI / 2, 0, b.r.z); } } const s = b.life <= 0 ? 0 : b.s * Math.min(1, b.life * 2); this.shards.setMatrixAt(i, M.compose(b.p, Q.setFromEuler(b.r), S.setScalar(s))); } S.setScalar(1); this.shards.instanceMatrix.needsUpdate = true; if (this.busy <= 0) this.shards.visible = false; }
    for (const [k, t] of this.things) {
      let any = false; t.ids.forEach((id, n) => {
        const l = loose[id], p = this.pose[id], h = HALF[k]; if (!l) return; const dx = l.x - p.x, dz = l.z - p.z, d = Math.hypot(dx, dz), moved = d > 1e-4 || Math.abs(l.y - p.y) > 1e-4; if (!moved && p.still > 0.5) return; any = true;
        if (d > 2.5) p.q.setFromAxisAngle(UP, id * 2.4); else if (d > 1e-4) p.q.premultiply(Q.setFromAxisAngle(V.set(dz / d, 0, -dx / d), d / LOOSE[k].r)); p.x = l.x; p.y = l.y; p.z = l.z; p.still = moved ? 0 : p.still + dt;
        // at rest it lies on a side or stands: the axis that points up most turns all the way up
        let a = 0, best = 0; for (let c = 0; c < 3; c++) { const y = V.set(c === 0 ? 1 : 0, c === 1 ? 1 : 0, c === 2 ? 1 : 0).applyQuaternion(p.q).y; if (Math.abs(y) > Math.abs(best)) { best = y; a = c; } }
        V.set(a === 0 ? 1 : 0, a === 1 ? 1 : 0, a === 2 ? 1 : 0).applyQuaternion(p.q); if (best < 0) V.negate(); if (p.still) p.q.premultiply(new THREE.Quaternion().slerp(Q.setFromUnitVectors(V, UP), Math.min(1, dt * 12)));
        t.m.setMatrixAt(n, M.compose(V.set(l.x, l.y - LOOSE[k].r + h[a], l.z), p.q, S));
      }); if (any) t.m.instanceMatrix.needsUpdate = true;
    }
  }
}
function shape(k: LooseKind): THREE.BufferGeometry {
  const lathe = (p: [number, number][], c: RGB, n = 20) => paint(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n), c), list: THREE.BufferGeometry[] = [];
  if (k === "bucket") { const c: RGB = [0.2, 0.225, 0.235]; list.push(lathe([[0, -0.14], [0.105, -0.14], [0.15, 0.13], [0.158, 0.14], [0.15, 0.148], [0.143, 0.13], [0.1, -0.13], [0, -0.13]], c)); const h = new THREE.TorusGeometry(0.15, 0.006, 6, 18, Math.PI); h.rotateX(1.25); h.translate(0, 0.12, 0); list.push(paint(h, [0.12, 0.12, 0.12])); }
  else if (k === "cone") { list.push(box(-0.2, 0.2, -0.24, -0.21, -0.2, 0.2, [0.1, 0.1, 0.1])); const at = (y: number) => 0.15 - (y + 0.21) * 0.27; for (const [a, b, c] of [[-0.21, -0.06, 0], [-0.06, 0.05, 1], [0.05, 0.13, 0], [0.13, 0.18, 1], [0.18, 0.25, 0]] as const) list.push(lathe([[at(a), a], [at(b), b]], c ? [0.85, 0.85, 0.82] : [0.86, 0.2, 0.03])); list.push(lathe([[at(0.25), 0.25], [0, 0.25]], [0.4, 0.1, 0.02])); }
  else if (k === "can") { list.push(lathe([[0, -0.062], [0.03, -0.062], [0.036, -0.054], [0.036, 0.05]], [0.5, 0.1, 0.07], 14), lathe([[0.036, 0.05], [0.03, 0.062], [0, 0.058]], [0.6, 0.62, 0.62], 14)); }
  else { const c: RGB = [0.42, 0.28, 0.15], t: RGB = [0.55, 0.42, 0.26]; list.push(box(-0.21, 0.21, -0.15, 0.15, -0.17, 0.17, c), box(-0.212, 0.212, -0.1, 0.152, -0.028, 0.028, t), box(-0.1, 0.1, -0.05, 0.05, 0.17, 0.1712, [0.7, 0.68, 0.6])); }
  return mergeGeometries(list.map((g) => { g.deleteAttribute("uv"); return g; }))!;
}
