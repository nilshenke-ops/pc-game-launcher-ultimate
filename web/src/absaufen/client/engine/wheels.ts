// Bicycles and cars in the town: the ones at the dealer's, the parked ones, and those under way with turning wheels.
import * as THREE from "three";
import { DEALER, middleOf, WHEEL_KINDS, WHEELS, type Vehicle, type WheelKind } from "../../shared/vehicles";
import { fmt, T } from "../i18n";
import type { Assets } from "./assets";
import { TextSprite } from "./materials";

const SPOTS: Record<WheelKind, readonly (readonly [number, number, number])[]> = { bike: [[0, 0.36, 0.54], [0, 0.36, -0.5]], car: [[0.62, 0.31, 0.86], [-0.62, 0.31, 0.86], [0.62, 0.31, -0.9], [-0.62, 0.31, -0.9]] };
class Machine {
  root = new THREE.Group(); private wheels: THREE.Mesh[]; private pedal: THREE.Mesh | null = null; private last = new THREE.Vector3(1e6, 0, 0); private yaw = 0; private lean = 0;
  constructor(assets: Assets, mat: THREE.Material, readonly kind: WheelKind, n: number) {
    const mesh = (name: string) => { const m = new THREE.Mesh(assets.geometry(name), mat); m.castShadow = true; this.root.add(m); return m; };
    mesh(`v_${kind}${n % 3}`); this.root.rotation.order = "YXZ"; this.wheels = SPOTS[kind].map(([x, y, z]) => { const m = mesh(kind === "bike" ? "v_bikewheel" : "v_wheel"); m.position.set(x, y, z); m.rotation.order = "YXZ"; return m; });
    if (kind === "bike") { this.pedal = mesh("v_pedal"); this.pedal.position.set(0, 0.38, -0.06); }
  }
  /** `yaw` = the way the driver looks */
  set(x: number, y: number, z: number, yaw: number, dt: number, driven: boolean) {
    const p = this.root.position, dx = x - this.last.x, dz = z - this.last.z, run = Math.abs(dx) + Math.abs(dz) < 4 ? -dx * Math.sin(yaw) - dz * Math.cos(yaw) : 0, turn = Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw)), speed = dt > 0 ? run / dt : 0;
    this.last.set(x, y, z); this.yaw = yaw; p.set(x, y, z); this.root.rotation.y = yaw + Math.PI; const r = this.kind === "bike" ? 0.36 : 0.31; for (const w of this.wheels) w.rotation.x += run / r;
    if (this.pedal) this.pedal.rotation.x += run * 1.1; const rate = dt > 0 ? turn / dt : 0, want = driven ? Math.max(-0.3, Math.min(0.3, -rate * Math.min(1, Math.abs(speed) / 6) * (this.kind === "bike" ? 0.14 : -0.025))) : this.kind === "bike" ? 0.1 : 0; this.lean += (want - this.lean) * Math.min(1, dt * 7); this.root.rotation.z = this.lean;
    if (this.kind === "car") for (const w of this.wheels.slice(0, 2)) w.rotation.y += (Math.max(-0.5, Math.min(0.5, rate * 0.35)) - w.rotation.y) * Math.min(1, dt * 8);
  }
}
export class Garage {
  private all = new Map<string, Machine>(); private show: Machine[]; private signs: TextSprite[];
  constructor(private assets: Assets, private mat: THREE.Material, private root: THREE.Object3D) {
    this.show = WHEEL_KINDS.map((k, i) => { const m = new Machine(assets, mat, k, i + 1), d = DEALER[k]; m.set(d.x, 0, d.z, d.yaw, 0, false); root.add(m.root); return m; });
    this.signs = WHEEL_KINDS.map((k) => { const s = new TextSprite({ size: 0.34, back: "#FFF2DC", color: "#17303C", border: "#FF6B57" }), d = DEALER[k]; s.set(fmt(T.wheels.sign, { name: T.wheels.names[k], n: WHEELS[k].price })); s.position.set(d.x, 2.15, d.z); root.add(s); return s; });
  }
  update(list: readonly Vehicle[] | undefined, dt: number, driver: (pid: string) => { x: number; y: number; z: number; yaw: number } | null) {
    const here = new Set((list ?? []).map((v) => v.id)); for (const [id, m] of this.all) if (!here.has(id)) { m.root.removeFromParent(); this.all.delete(id); }
    for (const v of list ?? []) {
      let m = this.all.get(v.id); if (!m) { m = new Machine(this.assets, this.mat, v.kind, v.n); this.all.set(v.id, m); this.root.add(m.root); }
      const d = v.crew[0] ? driver(v.crew[0]) : null; if (d) { const c = middleOf(v.kind, d.x, d.z, d.yaw); m.set(c.x, d.y, c.z, d.yaw, dt, true); } else m.set(v.x, 0, v.z, v.yaw, dt, false);
    }
  }
  dispose() { for (const s of this.signs) s.dispose(); for (const m of [...this.show, ...this.all.values()]) m.root.removeFromParent(); this.all.clear(); }
}
