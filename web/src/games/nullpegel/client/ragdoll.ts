// A body that falls: points at the joints, held together by bones (distance constraints), pushed by the shot, stopped by
// ground, walls and steps. The points then turn the bones of the figure.
import * as THREE from "three";
import type { World } from "../sim/map";
import type { Rig } from "./models";

const enum J { hips, neck, head, sL, sR, eL, eR, wL, wR, hL, hR, kL, kR, fL, fR }
const N = 15, RAD = [0.13, 0.12, 0.1, 0.1, 0.1, 0.05, 0.05, 0.05, 0.05, 0.11, 0.11, 0.07, 0.07, 0.06, 0.06];
const BONES: [J, J][] = [[J.hips, J.neck], [J.neck, J.head], [J.sL, J.sR], [J.neck, J.sL], [J.neck, J.sR], [J.hips, J.hL], [J.hips, J.hR], [J.hL, J.hR], [J.sL, J.hL], [J.sR, J.hR], [J.sL, J.hR], [J.sR, J.hL], [J.head, J.sL], [J.head, J.sR], [J.sL, J.eL], [J.eL, J.wL], [J.sR, J.eR], [J.eR, J.wR], [J.hL, J.kL], [J.kL, J.fL], [J.hR, J.kR], [J.kR, J.fR]];
/** Never closer than this: keeps joints from folding flat. */
const APART: [J, J, number][] = [[J.sL, J.wL, 0.28], [J.sR, J.wR, 0.28], [J.hL, J.fL, 0.42], [J.hR, J.fR, 0.42], [J.kL, J.kR, 0.15], [J.fL, J.fR, 0.16], [J.eL, J.hL, 0.2], [J.eR, J.hR, 0.2], [J.head, J.hips, 0.55], [J.kL, J.neck, 0.45], [J.kR, J.neck, 0.45]];
const A = new THREE.Vector3(), B = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Quaternion(), DOWN = new THREE.Vector3(0, -1, 0);

export class Ragdoll {
  p = new Float64Array(N * 3); private q = new Float64Array(N * 3); private len: number[]; private acc = 0; age = 0; still = 0;
  /** `push`: speed the hit gives to the upper body, m/s. */
  constructor(rig: Rig, private w: World, vel: THREE.Vector3, push: THREE.Vector3, head: boolean) {
    const r = rig; r.root.updateWorldMatrix(true, true); const set = (j: J, o: THREE.Object3D, dy = 0) => { A.set(0, dy, 0).applyMatrix4(o.matrixWorld).toArray(this.p, j * 3); };
    set(J.hips, r.hips); set(J.head, r.head, 0.12); set(J.sL, r.armL[0]); set(J.sR, r.armR[0]); set(J.eL, r.armL[1]); set(J.eR, r.armR[1]); set(J.wL, r.handL); set(J.wR, r.hand); set(J.hL, r.legL[0]); set(J.hR, r.legR[0]); set(J.kL, r.legL[1]); set(J.kR, r.legR[1]); set(J.fL, r.legL[1], -0.42); set(J.fR, r.legR[1], -0.42);
    for (let k = 0; k < 3; k++) this.p[J.neck * 3 + k] = (this.p[J.sL * 3 + k] + this.p[J.sR * 3 + k]) / 2;
    this.len = BONES.map(([a, b]) => this.dist(a, b));
    const dt = 1 / 60, y0 = this.p[J.hips * 3 + 1]; for (let i = 0; i < N; i++) { const up = i === J.head ? (head ? 1.8 : 1) : i === J.neck || i === J.sL || i === J.sR ? 1 : i < J.hL ? 0.7 : 0.15; const v = [vel.x + push.x * up, vel.y + push.y * up, vel.z + push.z * up], s = (this.p[i * 3 + 1] - y0) * 0.6; for (let k = 0; k < 3; k++) this.q[i * 3 + k] = this.p[i * 3 + k] - (v[k] * (1 + (k === 1 ? 0 : s)) + (Math.random() - 0.5) * 0.35) * dt; }
  }
  private dist(a: J, b: J) { const p = this.p; return Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]); }
  private pull(a: J, b: J, len: number, k: number) { const p = this.p, d = this.dist(a, b) || 1e-4, f = (d - len) / d * 0.5 * k; for (let c = 0; c < 3; c++) { const v = (p[b * 3 + c] - p[a * 3 + c]) * f; p[a * 3 + c] += v; p[b * 3 + c] -= v; } }
  private step() {
    const p = this.p, q = this.q, dt = 1 / 60, w = this.w; let move = 0;
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const j = i * 3 + k, v = Math.max(-0.3, Math.min(0.3, (p[j] - q[j]) * 0.985)); q[j] = p[j]; p[j] += v - (k === 1 ? 9.81 * dt * dt : 0); }
    for (let it = 0; it < 8; it++) { BONES.forEach(([a, b], i) => this.pull(a, b, this.len[i], 1)); for (const [a, b, d] of APART) if (this.dist(a, b) < d) this.pull(a, b, d, 0.6); if (it % 2) this.knees(); this.hold(w); }
    for (let i = 0; i < N * 3; i++) move = Math.max(move, Math.abs(p[i] - q[i])); this.still = move < 0.0025 ? this.still + 1 : 0; this.age += dt;
  }
  /** Knees bend backwards only. */
  private knees() {
    const p = this.p; this.basis(J.hL, J.hR, J.hips, J.neck); Z.setFromMatrixColumn(M, 2).negate(); for (const [h, k, f] of [[J.hL, J.kL, J.fL], [J.hR, J.kR, J.fR]] as const) { let d = 0; for (let c = 0; c < 3; c++) d += (p[k * 3 + c] - (p[h * 3 + c] + p[f * 3 + c]) / 2) * Z.getComponent(c); if (d < 0) for (let c = 0; c < 3; c++) { p[k * 3 + c] -= Z.getComponent(c) * d * 0.5; p[f * 3 + c] += Z.getComponent(c) * d * 0.25; } }
  }
  private hold(w: World) {
    const p = this.p, q = this.q;
    for (let i = 0; i < N; i++) {
      const j = i * 3, r = RAD[i]; let top = w.top(p[j], p[j + 2]);
      if (top > p[j + 1] + 0.32) { // a wall: back to where the point came from, axis by axis
        if (w.top(p[j], q[j + 2]) <= p[j + 1] + 0.32) p[j + 2] = q[j + 2]; else if (w.top(q[j], p[j + 2]) <= p[j + 1] + 0.32) p[j] = q[j]; else { p[j] = q[j]; p[j + 2] = q[j + 2]; } top = w.top(p[j], p[j + 2]); if (top > p[j + 1] + 0.32) continue;
      }
      // half a hand's width away from walls, so that arms do not vanish in them
      for (const [k, dx, dz] of [[0, r, 0], [0, -r, 0], [2, 0, r], [2, 0, -r]] as const) { const h = w.top(p[j] + dx, p[j + 2] + dz); if (h > p[j + 1] + 0.32) { const e = p[j + k] + dx + dz, wall = dx + dz > 0 ? Math.floor(e) : Math.ceil(e); p[j + k] = wall - (dx + dz); } }
      if (p[j + 1] < top + r) { p[j + 1] = top + r; q[j] += (p[j] - q[j]) * 0.35; q[j + 2] += (p[j + 2] - q[j + 2]) * 0.35; q[j + 1] = Math.max(q[j + 1], p[j + 1] - 0.004); }
    }
  }
  update(dt: number) { if (this.still > 40 || this.age > 9) return false; this.acc = Math.min(0.1, this.acc + dt); while (this.acc >= 1 / 60) { this.acc -= 1 / 60; this.step(); } return true; }
  private at(j: J, v: THREE.Vector3) { return v.fromArray(this.p, j * 3); }
  /** Axes from left → right and low → high (figure looks along −z). */
  private basis(l: J, r: J, lo: J, hi: J) { this.at(r, X).sub(this.at(l, A)); this.at(hi, Y).sub(this.at(lo, A)).normalize(); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y); return M.makeBasis(X, Y, Z); }
  private world(o: THREE.Object3D, q: THREE.Quaternion) { o.parent!.getWorldQuaternion(P); o.quaternion.copy(P.invert()).multiply(q); o.updateMatrixWorld(true); }
  private aim(o: THREE.Object3D, a: J, b: J) { o.parent!.getWorldQuaternion(P).invert(); this.at(b, B).sub(this.at(a, A)).normalize().applyQuaternion(P); o.quaternion.setFromUnitVectors(DOWN, B); o.updateMatrixWorld(true); }
  apply(r: Rig) {
    r.root.updateWorldMatrix(true, false); r.hips.position.copy(r.hips.parent!.worldToLocal(this.at(J.hips, A)));
    this.world(r.hips, Q.setFromRotationMatrix(this.basis(J.hL, J.hR, J.hips, J.neck))); this.world(r.torso, Q.setFromRotationMatrix(this.basis(J.sL, J.sR, J.hips, J.neck)));
    this.world(r.head, Q.setFromRotationMatrix(this.basis(J.sL, J.sR, J.neck, J.head)));
    this.aim(r.armL[0], J.sL, J.eL); this.aim(r.armL[1], J.eL, J.wL); this.aim(r.armR[0], J.sR, J.eR); this.aim(r.armR[1], J.eR, J.wR);
    this.aim(r.legL[0], J.hL, J.kL); this.aim(r.legL[1], J.kL, J.fL); this.aim(r.legR[0], J.hR, J.kR); this.aim(r.legR[1], J.kR, J.fR); r.hand.quaternion.identity(); r.handL.quaternion.identity();
  }
}
