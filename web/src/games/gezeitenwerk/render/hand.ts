// The tool in the player's hand: never wider than its share of the picture, carried with some weight, taken out, used and put away.
import * as THREE from "three";
import { Kit } from "./kit";
import { glove, tool as toolModel } from "./models";
import { makeSculpt } from "./pool";
/** widest share of the picture the hand may take */
export const HAND_MAX = 0.18;
/** how a tool moves when it is used: pitch, yaw, push forward */
const USE: Record<string, [number, number, number]> = { bauer: [-0.14, 0.05, 0.1], farbspritze: [-0.1, 0, 0.07], handpickel: [-1.05, 0.18, 0.05], harpunenseil: [0.3, 0, -0.12], laterne: [0.16, -0.22, 0.06], echolot: [-0.22, 0.1, 0.08], klangstab: [0.1, 0.55, 0.04] };
const v = new THREE.Vector3(), m = new THREE.Matrix4();
export class Hand {
  g = new THREE.Group(); id = ""; /** share of the picture's width at rest */ width = 0;
  private sway = new THREE.Group(); private pose = new THREE.Group(); private mesh: THREE.Mesh | null = null; private pts = new Float32Array(0); private want = ""; private out = 0; private fit = ""; private lx = 0; private ly = 0; private vx = 0; private vy = 0; private yaw = 0; private pitch = 0;
  constructor(scene: THREE.Scene, private cam: THREE.PerspectiveCamera) { this.g.add(this.sway); this.sway.add(this.pose); scene.add(this.g); }
  private drop() { if (this.mesh) { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose?.(); this.pose.remove(this.mesh); this.mesh = null; } }
  private take(id: string) {
    this.drop(); this.id = id; this.fit = ""; if (!id) return; const k = new Kit(true); toolModel(k, id); if (id !== "schlickschuhe") glove(k); this.mesh = new THREE.Mesh(k.build(), makeSculpt(k.parts, "hand")); this.mesh.rotation.set(-0.5, -0.35, 0.1); this.pose.add(this.mesh);
    const p = this.mesh.geometry.getAttribute("position"), n = Math.ceil(p.count / 900), a: number[] = []; for (let i = 0; i < p.count; i += n) a.push(p.getX(i), p.getY(i), p.getZ(i)); this.pts = new Float32Array(a);
  }
  /** picture box of the hand, cut off at the edges; x and y from -1 to 1 */
  private box(): [number, number, number, number] {
    this.g.updateMatrixWorld(true); this.cam.updateMatrixWorld(); m.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse).multiply(this.mesh!.matrixWorld); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const p = this.pts, e = m.elements;
    for (let i = 0; i < p.length; i += 3) { const w = e[3] * p[i] + e[7] * p[i + 1] + e[11] * p[i + 2] + e[15]; if (w <= 0.02) continue; v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(m); if (Math.abs(v.y) > 1.02) { y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); continue; } x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return [x0, x1, y0, y1];
  }
  /** scales and moves the tool until it sits in its corner */
  private seat(size: number, side: number) {
    const key = `${this.id}|${this.cam.aspect.toFixed(3)}|${size}|${side}`; if (key === this.fit || !this.mesh) return; this.fit = key; this.sway.rotation.set(0, 0, 0); this.sway.position.set(0, 0, 0); this.g.rotation.set(0, 0, 0); this.pose.rotation.set(0.12, 0.12, -0.12); const Z = -0.8, h = Math.tan((this.cam.fov * Math.PI) / 360) * -Z, w = h * this.cam.aspect; let s = 0.45; this.g.position.set(0.3, -0.25, Z);
    for (let i = 0; i < 14; i++) { this.pose.scale.setScalar(s); const [x0, x1, , y1] = this.box(), wide = (x1 - x0) / 2, high = (y1 + 1) / 2, k = Math.min((HAND_MAX * 0.93 * size) / Math.max(0.01, wide), (0.46 * size) / Math.max(0.05, high)); this.g.position.x += (0.94 - x1) * w; if (i < 12) s *= Math.max(0.55, Math.min(1.5, k)); this.pose.scale.setScalar(s); const b = this.box(); this.g.position.y += (-1.06 - b[2]) * h * 0.8; this.g.position.x += (0.94 - b[1]) * w; }
    for (let i = 0; i < 6; i++) { const q = this.box(), wide = (Math.min(1, q[1]) - Math.max(-1, q[0])) / 2; if (wide <= HAND_MAX * size) break; this.pose.scale.setScalar((s *= 0.94)); const r = this.box(); this.g.position.x += (0.94 - r[1]) * w; this.g.position.y += (-1.06 - r[2]) * h * 0.8; } const b = this.box(); this.width = (Math.min(1, b[1]) - Math.max(-1, b[0])) / 2; this.home.copy(this.g.position); if (side) { this.home.x *= -1; } this.g.scale.x = side ? -1 : 1;
  }
  private home = new THREE.Vector3();
  update(want: string, dt: number, o: { swing: number; bob: number; step: number; under: boolean; yaw: number; pitch: number; size: number; side: number; calm: boolean }) {
    if (want !== this.want) this.want = want; if (this.want !== this.id) { this.out = this.id ? Math.max(0, this.out - dt * 6) : 0; if (this.out <= 0) this.take(this.want); } else this.out = Math.min(1, this.out + dt * 4.5); if (!this.mesh) return; this.seat(o.size, o.side);
    // weight: the hand lags behind quick turns and swings back
    let dy = o.yaw - this.yaw; if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2; const dp = o.pitch - this.pitch; this.yaw = o.yaw; this.pitch = o.pitch; const q = Math.min(dt, 0.04), lim = (x: number) => Math.max(-0.16, Math.min(0.16, x)); if (!o.calm) { this.vx += (-this.lx * 130 - this.vx * 17) * q - lim(dy) * 2.6; this.vy += (-this.ly * 130 - this.vy * 17) * q - lim(dp) * 2.6; this.lx = lim(this.lx + this.vx * q); this.ly = lim(this.ly + this.vy * q); } else this.lx = this.ly = this.vx = this.vy = 0;
    const s = Math.sin(o.swing * Math.PI), u = USE[this.id] ?? [-0.5, 0.05, 0.06], e = 1 - (1 - this.out) ** 3, f = o.side ? -1 : 1; this.g.position.set(this.home.x + Math.cos(o.step) * 0.010 * o.bob + this.lx * 0.25, this.home.y + Math.abs(Math.sin(o.step)) * 0.014 * o.bob - (o.under ? 0.02 : 0) - (1 - e) * 0.42 + this.ly * 0.2, this.home.z - s * u[2]); this.g.rotation.set(0, 0, 0); this.sway.rotation.set(s * u[0] - (1 - e) * 0.7 - this.ly * 0.8, s * u[1] + this.lx * 0.9 * f, this.lx * 0.5 * f);
  }
  dispose() { this.drop(); this.g.removeFromParent(); }
}
