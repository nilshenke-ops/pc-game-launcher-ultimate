// A body made of eight points and the sticks between them. It falls, drags its arms along, hangs over rails and slides
// down stairs. The hips are drawn softly to where the server says the person is, so all pages see much the same.
import * as THREE from "three";
import { groundAt } from "../../shared/movement";
import type { Level } from "../../shared/level";

type Joints = Map<string, THREE.Vector3>;
const P = ["hips", "armL", "armR", "head", "handL", "handR", "footL", "footR"] as const, N = P.length, RAD = [0.2, 0.12, 0.12, 0.2, 0.09, 0.09, 0.1, 0.1];
const LINKS: [number, number, number][] = [[0, 1, 1], [0, 2, 1], [1, 2, 1], [1, 3, 1], [2, 3, 1], [0, 3, 1], [1, 4, 1], [2, 5, 1], [0, 6, 1], [0, 7, 1]];
const v = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), m = new THREE.Matrix4(), inv = new THREE.Matrix4(), q = new THREE.Quaternion(), qr = new THREE.Quaternion(), qi = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3();
export type Limb = "hips" | "chest" | "head" | "armL" | "armR" | "legL" | "legR";

export class Ragdoll {
  on = false; private p = P.map(() => new THREE.Vector3()); private old = P.map(() => new THREE.Vector3()); private len: number[] = []; private rest: THREE.Vector3[]; private left: number; private carry = 0; private turned = new THREE.Quaternion();
  constructor(private joints: Joints) {
    this.rest = P.map((n) => (joints.get(n) ?? new THREE.Vector3()).clone()); this.rest[3].y += 0.3; // the point sits high in the helmet
    this.len = LINKS.map(([i, j]) => this.rest[i].distanceTo(this.rest[j])); this.left = Math.sign(this.rest[1].x - this.rest[2].x) || 1;
  }
  start(root: THREE.Object3D, vx: number, vy: number, vz: number, side: number) {
    this.on = true; this.carry = 0; root.updateMatrixWorld();
    for (let i = 0; i < N; i++) {
      this.p[i].copy(this.rest[i]).applyMatrix4(root.matrixWorld);
      // the head goes first, the feet stay behind: that turns the body over
      const lift = (this.rest[i].y - 0.6) * 1.6, dt = 1 / 60; this.old[i].copy(this.p[i]).sub(v.set(vx * (0.8 + lift * 0.35) + side * lift * 0.9 + (Math.random() - 0.5) * 1.2, vy * 0.8 + (Math.random() - 0.5) * 1.2, vz * (0.8 + lift * 0.35) + (Math.random() - 0.5) * 1.2).multiplyScalar(dt));
    }
  }
  step(dt: number, x: number, y: number, z: number, level: Level, water: number) {
    this.carry = Math.min(0.1, this.carry + dt); const h = 1 / 60;
    while (this.carry >= h) {
      this.carry -= h;
      for (let i = 0; i < N; i++) {
        const p = this.p[i], o = this.old[i], wet = p.y < water; v.copy(p).sub(o).multiplyScalar(wet ? 0.93 : 0.985); if (v.length() > 0.6) v.setLength(0.6); o.copy(p); p.add(v); p.y -= (wet ? -2.2 : 15) * h * h;
      }
      // the server knows where the person is; the rest of the body dangles from there
      const hx = x - this.p[0].x, hz = z - this.p[0].z, hy = y + 0.3 - this.p[0].y, far = Math.hypot(hx, hz) > 2.5 || Math.abs(hy) > 2.5, k = far ? 1 : 0.16, ky = far ? 1 : hy > 0.25 || hy < -0.5 ? 0.12 : 0.02;
      for (let i = 0; i < N; i++) { const w = far || i < 4 ? 1 : 0.55; for (const t of [this.p[i], this.old[i]]) { t.x += hx * k * w; t.z += hz * k * w; t.y += hy * ky * w; } }
      for (let n = 0; n < 5; n++) {
        LINKS.forEach(([i, j], l) => { const p = this.p[i], r = this.p[j]; v.copy(r).sub(p); const d = v.length() || 1e-4; v.multiplyScalar(((d - this.len[l]) / d) * 0.5); p.add(v); r.sub(v); });
        for (const [i, j, least] of [[6, 7, 0.24], [3, 6, 0.75], [3, 7, 0.75], [4, 0, 0.26], [5, 0, 0.26]] as const) { const p = this.p[i], r = this.p[j]; v.copy(r).sub(p); const d = v.length() || 1e-4; if (d < least) { v.multiplyScalar(((d - least) / d) * 0.5); p.add(v); r.sub(v); } }
        if (n % 2 === 0) for (let i = 0; i < N; i++) this.hit(i, level, y);
      }
    }
  }
  private hit(i: number, level: Level, y: number) {
    const p = this.p[i], o = this.old[i], r = RAD[i], floor = groundAt(level, p.x, p.z, Math.max(p.y, y) + 0.1);
    if (floor > -50 && p.y < floor + r) { p.y = floor + r; o.x += (p.x - o.x) * 0.22; o.z += (p.z - o.z) * 0.22; if (o.y < p.y) o.y = p.y + (p.y - o.y) * 0.25; }
    for (const w of level.walls) {
      if (w.off || p.y < w.y0 || p.y > w.y1 || p.x < w.x0 - r || p.x > w.x1 + r || p.z < w.z0 - r || p.z > w.z1 + r) continue;
      const l = p.x - w.x0 + r, g = w.x1 + r - p.x, n = p.z - w.z0 + r, f = w.z1 + r - p.z, u = w.y1 - p.y, least = Math.min(l, g, n, f, u);
      if (least > 0.5) continue; // deep inside: the pull to the server gets it out again
      if (least === u) p.y = w.y1; else if (least === l) p.x -= l; else if (least === g) p.x += g; else if (least === n) p.z -= n; else p.z += f;
    }
  }
  /** Bends the bones of a figure to the points. `root` stands upright at the person's place. */
  apply(bones: Record<string, THREE.Bone>, root: THREE.Object3D) {
    const [H, L, R, T] = this.p; Y.copy(L).add(R).multiplyScalar(0.5).sub(H).normalize(); X.copy(L).sub(R).multiplyScalar(this.left); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y);
    q.setFromRotationMatrix(m.makeBasis(X, Y, Z)); root.updateMatrixWorld(); inv.copy(root.matrixWorld).invert(); root.getWorldQuaternion(qr); this.turned.copy(q);
    bones.root.rotation.set(0, 0, 0); bones.root.position.set(0, 0, 0); bones.hips.position.copy(H).applyMatrix4(inv); bones.hips.quaternion.copy(qr.invert()).multiply(q); bones.chest.quaternion.identity(); qi.copy(q).invert();
    const aim = (bone: string, from: THREE.Vector3, to: THREE.Vector3, rest: THREE.Vector3, much: number) => { b.copy(to).sub(from).applyQuaternion(qi).normalize(); q.setFromUnitVectors(rest, b); if (much < 1) q.slerp(qr.identity(), 1 - much); bones[bone].quaternion.copy(q); };
    const J = (n: string) => this.joints.get(n)!, world = (n: string, out: THREE.Vector3) => out.copy(J(n)).sub(this.rest[0]).applyQuaternion(this.turned).add(H);
    aim("head", world("head", a), T, X.set(0, 1, 0), 0.8);
    for (const [arm, hand, i] of [["armL", "handL", 4], ["armR", "handR", 5]] as const) { aim(arm, world(arm, a), this.p[i], X.copy(J(hand)).sub(J(arm)).normalize(), 1); bones[hand].quaternion.identity(); }
    for (const [leg, foot, i] of [["legL", "footL", 6], ["legR", "footR", 7]] as const) { aim(leg, world(leg, a), this.p[i], X.copy(J(foot)).sub(J(leg)).normalize(), 1); bones[foot].quaternion.identity(); }
  }
}
