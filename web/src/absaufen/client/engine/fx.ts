// Pooled particles in two instanced meshes: round blobs (steam, water, bubbles) and coins.
import * as THREE from "three";
import type { SolidMaterial } from "./materials";
import type { Assets } from "./assets";
import { primitive } from "./assets";

interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; g: number; life: number; max: number; size: number; grow: number; spin: number }
const blank = (): P => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: 0, max: 1, size: 0, grow: 0, spin: 0 });

/** Most blobs there can ever be, and coins for each blob */ const POOL = 420, COINS = 0.46;
class Pool {
  mesh: THREE.InstancedMesh;
  list: P[];
  private next = 0;
  /** how many of them are in use */ cap: number;
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, n: number) {
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.list = Array.from({ length: n }, blank); this.cap = n;
    const c = new THREE.Color("#fff");
    for (let i = 0; i < n; i++) this.mesh.setColorAt(i, c);
  }
  take(color?: THREE.Color): P {
    const i = this.next; this.next = (this.next + 1) % this.cap;
    if (color) { this.mesh.setColorAt(i, color); this.mesh.instanceColor!.needsUpdate = true; }
    return this.list[i];
  }
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), T = new THREE.Vector3(), C = new THREE.Color();
const R = (n: number) => (Math.random() - 0.5) * n;

export class Fx {
  root = new THREE.Group();
  private blobs: Pool; private coinPool: Pool;
  private blobMat = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.85 });
  private blobGeo = new THREE.IcosahedronGeometry(0.5, 1);
  private coinGeo: THREE.BufferGeometry;
  rings: { mesh: THREE.Mesh; life: number }[] = [];
  private ringGeo = new THREE.TorusGeometry(0.4, 0.05, 6, 24);
  constructor(_a: Assets, mat: SolidMaterial) {
    this.coinGeo = primitive(new THREE.CylinderGeometry(0.07, 0.07, 0.022, 10), "#F1C155", "brass");
    this.blobs = new Pool(this.blobGeo, this.blobMat, POOL);
    this.coinPool = new Pool(this.coinGeo, mat, Math.ceil(POOL * COINS));
    this.blobs.mesh.renderOrder = 4;
    this.root.add(this.blobs.mesh, this.coinPool.mesh);
  }
  private density = 1;
  /** More or fewer drops, steam and coins; only for the eye. */
  amount(density: number, pool: number) {
    this.density = density;
    this.blobs.cap = Math.min(POOL, pool); this.coinPool.cap = Math.ceil(this.blobs.cap * COINS);
    for (const p of [this.blobs, this.coinPool]) p.mesh.count = p.cap;
  }
  get inUse() { return this.blobs.cap; }
  private times(n = 1) { const k = n * this.density; return Math.floor(k) + (Math.random() < k % 1 ? 1 : 0); }
  private put(p: P, at: THREE.Vector3, vx: number, vy: number, vz: number, g: number, life: number, size: number, grow: number) {
    p.x = at.x; p.y = at.y; p.z = at.z; p.vx = vx; p.vy = vy; p.vz = vz; p.g = g; p.life = p.max = life; p.size = size; p.grow = grow; p.spin = Math.random() * 6;
  }
  puff(at: THREE.Vector3, size: number, up: number, color: string) { for (let i = this.times(); i > 0; i--) this.put(this.blobs.take(C.set(color)), at, R(0.8), up * (0.6 + Math.random() * 0.5), R(0.8), -0.4, 0.9 + Math.random() * 0.5, size * 0.5, size * 0.9); }
  drop(at: THREE.Vector3, up: number) { for (let i = this.times(); i > 0; i--) this.put(this.blobs.take(C.set(Math.random() < 0.3 ? "#E6F3EA" : "#4FB3AC")), at, R(2.4), up * (0.5 + Math.random() * 0.6), R(2.4), 11, 0.8 + Math.random() * 0.4, 0.09 + Math.random() * 0.07, 0); }
  bubble(at: THREE.Vector3) { for (let i = this.times(); i > 0; i--) this.put(this.blobs.take(C.set("#BFE9E2")), at, R(0.3), 0.8 + Math.random() * 0.5, R(0.3), -0.3, 1.4, 0.04 + Math.random() * 0.06, 0.02); }
  burst(at: THREE.Vector3, n: number, color: string, power: number) { for (let i = this.times(n); i > 0; i--) this.put(this.blobs.take(C.set(color)), at, R(power * 1.6), Math.random() * power, R(power * 1.6), 9, 0.7 + Math.random() * 0.5, 0.07 + Math.random() * 0.06, 0); }
  coins(at: THREE.Vector3, n: number) { for (let i = this.times(n); i > 0; i--) this.put(this.coinPool.take(), at, R(2.6), 2 + Math.random() * 2.6, R(2.6), 10, 1.2 + Math.random() * 0.8, 1, 0); }
  /** Chips from the ceiling, `n` per call. */
  rain(at: THREE.Vector3, n: number, wide = 3.4) { for (let i = this.times(n); i > 0; i--) { this.v.set(at.x + R(wide * 2), at.y + 1.6 + Math.random() * 0.5, at.z + R(wide * 2)); this.put(this.coinPool.take(), this.v, R(0.4), -0.5, R(0.4), 5, 1.1 + Math.random() * 0.4, 1.5, 0); } }
  private v = new THREE.Vector3();
  splash(at: THREE.Vector3, n = 14) { for (let i = 0; i < n; i++) this.drop(at, 3); }
  ring(at: THREE.Vector3, color: string) {
    const mesh = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, toneMapped: false }));
    mesh.position.copy(at); mesh.renderOrder = 9; this.root.add(mesh); this.rings.push({ mesh, life: 4 });
  }
  update(dt: number, cam: THREE.Camera) {
    for (const pool of [this.blobs, this.coinPool]) {
      for (let i = 0; i < pool.cap; i++) {
        const p = pool.list[i];
        let s = 0;
        if (p.life > 0) {
          p.life -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.spin += dt * 9;
          const k = Math.max(0, p.life / p.max);
          s = (p.size + p.grow * (1 - k)) * Math.min(1, k * 3);
        }
        M.compose(T.set(p.x, p.y, p.z), pool === this.coinPool ? Q.setFromEuler(E.set(p.spin, p.spin * 0.7, 0)) : Q.identity(), S.setScalar(s));
        pool.mesh.setMatrixAt(i, M);
      }
      pool.mesh.instanceMatrix.needsUpdate = true;
    }
    for (const r of this.rings.slice()) {
      r.life -= dt; r.mesh.quaternion.copy(cam.quaternion);
      const d = Math.max(1, r.mesh.position.distanceTo(cam.position) * 0.16);
      r.mesh.scale.setScalar(d * (1 + 0.25 * Math.sin(r.life * 8)));
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(1, r.life);
      if (r.life <= 0) { r.mesh.removeFromParent(); (r.mesh.material as THREE.Material).dispose(); this.rings.splice(this.rings.indexOf(r), 1); }
    }
  }
  dispose() {
    this.blobGeo.dispose(); this.coinGeo.dispose(); this.ringGeo.dispose(); this.blobMat.dispose(); this.blobs.mesh.dispose(); this.coinPool.mesh.dispose();
    for (const r of this.rings) (r.mesh.material as THREE.Material).dispose();
    this.root.removeFromParent();
  }
}
