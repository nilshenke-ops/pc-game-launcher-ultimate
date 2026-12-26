// The machine in its window: the real model, working along with the simulation. Drag to turn it.
import * as THREE from "three";
import { BUILD, PAINTS } from "../data/buildings";
import { RECIPE } from "../data/recipes";
import { isFluid } from "../data/items";
import type { Game } from "../game";
import type { Kit } from "../render/kit";
import { GOODS, itemModel } from "../render/models";
import { RECIPES } from "../data/recipes";
import { kitOf } from "./icons";
import { showMaterial } from "../render/pool";
import { STATE_COLOR, STROKE, stroke } from "../render/factory";
import type { Ent } from "../sim/types";
export class Showpiece {
  readonly canvas = document.createElement("canvas"); private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(26, 1, 0.1, 400); private body: THREE.Mesh; private mat: THREE.ShaderMaterial; private goods = new Map<string, THREE.Mesh>(); private yaw = 0.62; private pitch = 0.3; private still = 0; private raf = 0; private last = 0; private phase = 0; private run = 0; private w = 0; private c = new THREE.Vector3(); private r = 5; private grip: { x: number; y: number; yaw: number; pitch: number } | null = null;
  /** demo: nothing stands in the world yet, the model shows itself at work */
  constructor(private g: Game, private e: Ent, private demo = false) {
    const k = kitOf(e.def, e.mat ?? 0); [this.body, this.mat] = this.mesh(k); const b = this.body.geometry.boundingBox!; b.getCenter(this.c); const s = b.getSize(new THREE.Vector3()); this.r = Math.hypot(Math.max(s.x, s.z) * 0.62, s.y / 2) * 0.9;
    const c = this.canvas; c.width = 480; c.height = 420; c.className = "gw-show"; c.addEventListener("pointerdown", (v) => { c.setPointerCapture(v.pointerId); this.grip = { x: v.clientX, y: v.clientY, yaw: this.yaw, pitch: this.pitch }; }); c.addEventListener("pointermove", (v) => { const q = this.grip; if (!q) return; this.yaw = q.yaw - (v.clientX - q.x) * 0.01; this.pitch = Math.max(0.02, Math.min(1.2, q.pitch + (v.clientY - q.y) * 0.008)); this.still = 4; }); const up = () => { this.grip = null; }; c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    this.last = performance.now(); this.draw(0); const loop = () => { this.raf = requestAnimationFrame(loop); const n = performance.now(); if (n - this.last < 33) return; const dt = Math.min(0.1, (n - this.last) / 1000); this.last = n; if (c.isConnected) this.draw(dt); }; this.raf = requestAnimationFrame(loop);
  }
  private mesh(k: Kit): [THREE.Mesh, THREE.ShaderMaterial] { const m = showMaterial(k.parts), g = k.build(), q = new THREE.Mesh(g, m); g.computeBoundingBox(); q.frustumCulled = false; this.scene.add(q); return [q, m]; }
  private draw(dt: number) {
    const e = this.e, u = this.mat.uniforms, calm = this.g.root.classList.contains("calm"); this.still -= dt; if (!this.grip && this.still < 0 && !calm) this.yaw += dt * 0.12; const on = e.st === "run" ? 1 : 0; this.run += (on - this.run) * Math.min(1, dt * 2); this.phase += dt * this.run * (e.tempo ?? 1) * 1.6;
    const free = e.def === "windsegel" ? 0 : BUILD[e.def].kind === "generator" || (BUILD[e.def].kind === "extractor" && !STROKE[e.def]) ? (this.phase * 0.16) % 1 : -1; let t = free >= 0 ? free : this.demo ? (this.phase * 0.16) % 1 : stroke(this.g.sim, e); if (t < this.w - 0.35) t += 1; this.w += (t - this.w) * Math.min(1, dt * 14); if (this.w >= 1) this.w -= 1; (u.iAnim.value as THREE.Vector4).set(this.phase, this.run, 0, this.w); u.uTime.value = performance.now() / 1000; const sc = new THREE.Color(STATE_COLOR[e.st]).convertLinearToSRGB(); (u.iState.value as THREE.Vector4).set(sc.r, sc.g, sc.b, 0); if (e.col !== undefined) { const p = new THREE.Color(PAINTS[e.col]).convertLinearToSRGB(); (u.iPaint.value as THREE.Vector4).set(p.r, p.g, p.b, 1); }
    const cp = Math.cos(this.pitch), dir = new THREE.Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp); this.cam.aspect = this.canvas.width / this.canvas.height; this.cam.position.copy(this.c).addScaledVector(dir, this.r / Math.sin((13 * Math.PI) / 180)); this.cam.lookAt(this.c); this.cam.updateProjectionMatrix(); (u.eye.value as THREE.Vector3).copy(dir); for (const m of this.goods.values()) m.visible = false;
    const r = e.rec ? RECIPE[e.rec] : null, ore = e.node !== undefined ? this.g.sim.geo.sites.nodes[e.node]?.item : undefined; for (const s of GOODS[e.def] ?? []) { const id = ore ?? (s.io === "i" ? r?.cin : r?.cout)?.find(([k]) => !isFluid(k))?.[0]; if (!id || isFluid(id) || this.w < s.t0 || this.w > s.t1 || (e.st !== "run" && !e.prog)) continue; let m = this.goods.get(id); if (!m) { m = this.mesh(itemModel(id, true))[0]; this.goods.set(id, m); } m.visible = true; const f = ((this.w - s.t0) / (s.t1 - s.t0)) * (s.p.length - 1), i = Math.min(s.p.length - 2, Math.floor(f)); m.position.set(...s.p[i]).lerp(new THREE.Vector3(...s.p[i + 1]), f - i); m.scale.setScalar(s.s ?? 1); const q = (m.material as THREE.ShaderMaterial).uniforms; (q.eye.value as THREE.Vector3).copy(dir); if (s.hot) (q.iPaint.value as THREE.Vector4).set(1, 0.42, 0.12, 2); }
    this.g.icons.paint(this.canvas, this.scene, this.cam);
  }
  dispose() { cancelAnimationFrame(this.raf); for (const m of [this.body, ...this.goods.values()]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
/** a building from the menu, with the first recipe it knows */
export const sample = (g: Game, def: string, mat: number) => new Showpiece(g, { id: -1, def, x: 0, y: 0, z: 0, rot: 0, on: true, st: "run", prog: 0.5, mat, rec: RECIPES.find((r) => r.machine === BUILD[def].machine)?.id }, true);
export const showable = (e: Ent) => ["machine", "extractor", "garden", "generator"].includes(BUILD[e.def].kind);
