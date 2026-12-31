// Gulls: a body and two wings with a joint each. They beat a few times, glide, lean into the bend; some sit on the quay and fly up when somebody comes.
import * as THREE from "three";
import type { Assets } from "./assets";

export class Gull {
  root = new THREE.Group(); private wings: THREE.Object3D[] = []; private tips: THREE.Object3D[] = []; private body: THREE.Mesh; private rest: THREE.Mesh | null = null; private spread: THREE.Object3D[] = [];
  constructor(assets: Assets, mat: THREE.Material, size = 0.75, shadow = false) {
    const mesh = (name: string) => { const m = new THREE.Mesh(assets.geometry(name), mat); m.castShadow = shadow; return m; }; this.root.scale.setScalar(size); this.root.rotation.order = "YXZ";
    if (!assets.has("gull_body")) { this.body = mesh("gull"); this.root.add(this.body); return; } // the fine ones are still on their way
    this.body = mesh("gull_body"); this.root.add(this.body);
    for (const s of [1, -1]) { const side = new THREE.Group(), wing = new THREE.Group(), tip = new THREE.Group(); side.scale.x = s; wing.position.set(0.08, 0.05, 0); tip.position.set(0.36, 0.035, 0); wing.add(mesh("gull_wing"), tip); tip.add(mesh("gull_tip")); side.add(wing); this.root.add(side); this.wings.push(wing); this.tips.push(tip); this.spread.push(side); }
    this.rest = mesh("gull_rest"); this.rest.visible = false; this.root.add(this.rest);
  }
  /** beat = 0 glides, 1 beats with all its might */
  fly(t: number, beat: number) {
    if (this.rest) { this.rest.visible = false; this.body.visible = true; for (const s of this.spread) s.visible = true; }
    const p = t * 9.5, up = Math.sin(p) * 0.62 * beat + 0.12 * (1 - beat) + 0.1; this.wings.forEach((w) => (w.rotation.z = up)); this.tips.forEach((w) => (w.rotation.z = Math.sin(p - 0.9) * 0.55 * beat - 0.2)); this.body.position.y = -Math.sin(p) * 0.05 * beat;
  }
  sit(t: number) { if (!this.rest) return this.fly(t, 0); this.rest.visible = true; this.body.visible = false; for (const s of this.spread) s.visible = false; this.rest.rotation.x = Math.max(0, Math.sin(t * 0.9) - 0.86) * 3.2; }
  /** From the last place to this one: looks where it flies and leans into the bend. */
  to(x: number, y: number, z: number, dt: number) {
    const o = this.root.position, dx = x - o.x, dz = z - o.z, flat = Math.hypot(dx, dz); if (flat > 1e-4 && flat < 3) { const yaw = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(yaw - this.root.rotation.y), Math.cos(yaw - this.root.rotation.y)); this.root.rotation.y += turn * Math.min(1, dt * 6); this.root.rotation.z += (Math.max(-0.7, Math.min(0.7, -turn * 1.6 - 0.02)) - this.root.rotation.z) * Math.min(1, dt * 4); this.root.rotation.x += (-Math.max(-0.5, Math.min(0.5, (y - o.y) / flat)) - this.root.rotation.x) * Math.min(1, dt * 4); }
    o.set(x, y, z);
  }
}
/** Beats for a while, then glides. */
export const beatOf = (t: number, n: number) => Math.max(0, Math.min(1, Math.sin(t * 0.7 + n * 2.1) * 3));

const PERCH: readonly (readonly [number, number])[] = [[-6, 19.2], [-20.6, 19.1], [5.2, 19.3], [16.2, 19.2], [-31, 18.8], [36.8, 14.6]];
/** The gulls of the harbour: some circle over the water and the roofs, some sit on the quay. */
export class Flock {
  private high: { g: Gull; x: number; z: number; r: number; y: number; w: number }[]; private low: { g: Gull; x: number; z: number; up: number }[];
  constructor(assets: Assets, mat: THREE.Material, root: THREE.Object3D, rich: boolean) {
    const n = rich ? 8 : 4; this.high = Array.from({ length: n }, (_, i) => { const g = new Gull(assets, mat, 0.8); root.add(g.root); return { g, x: [-22, 8, 26, -6, 30, -30, 0, 12][i], z: [20, 26, 12, -14, -52, -46, -96, -74][i], r: 9 + (i * 5) % 7, y: 11 + (i * 3) % 6, w: (i % 2 ? -1 : 1) * (0.24 + (i % 3) * 0.05) }; });
    this.low = PERCH.map(([x, z], i) => { const g = new Gull(assets, mat, 0.62); g.root.position.set(x, 0.2, z); g.root.rotation.y = i * 1.9; root.add(g.root); return { g, x, z, up: -1 }; });
  }
  update(t: number, dt: number, people: readonly { x: number; z: number }[]) {
    this.high.forEach((b, i) => { const a = t * b.w + i * 1.7; b.g.fly(t + i, beatOf(t, i)); b.g.to(b.x + Math.cos(a) * b.r, b.y + Math.sin(t * 0.35 + i) * 1.6, b.z + Math.sin(a) * b.r * 0.8, dt); });
    this.low.forEach((b, i) => {
      if (b.up < 0) { b.g.sit(t + i * 1.3); if (people.some((p) => Math.hypot(p.x - b.x, p.z - b.z) < 2.6)) b.up = 0; return; }
      b.up += dt; const all = 16, k = b.up / all; if (k >= 1 && !people.some((p) => Math.hypot(p.x - b.x, p.z - b.z) < 4)) { b.up = -1; b.g.root.position.set(b.x, 0.2, b.z); b.g.root.rotation.x = b.g.root.rotation.z = 0; return; }
      const e = Math.min(1, k), a = e * Math.PI * 4 + i, s = Math.sin(Math.min(1, e) * Math.PI), c = Math.cos(i), d = Math.sin(i); b.g.fly(t + i, e < 0.3 ? 1 : beatOf(t, i)); b.g.to(b.x + (Math.cos(a) - c) * 5 * s, 0.2 + s * 7 + (k > 1 ? 1.5 : 0), b.z + (Math.sin(a) - d) * 4 * s + s * 3, dt);
    });
  }
  dispose() { for (const b of [...this.high, ...this.low]) b.g.root.removeFromParent(); }
}
