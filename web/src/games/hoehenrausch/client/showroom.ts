// The picture behind the menu: the own figure at a rest fire, real light and weather. Also the mirror of the skin editor.
import * as THREE from "three";
import { World } from "../sim/world";
import { Stage } from "./stage";
import { Figure } from "./figure";
import type { Assets } from "./game";
import type { Skin } from "./skin";
import type { GfxSet } from "./stage";
export class Showroom {
  private st: Stage; private w: World; private fig = new Figure(); private raf = 0; private last = 0; private at = new THREE.Vector3(); private turn = .5; private near = 0; view: "home" | "figure" = "home"; emote = ""; private dead = false; private a0 = 0; private cam = new THREE.Vector3(); private zoom = 0; private aimZoom = 0; private fire = new THREE.Vector3();
  constructor(private canvas: HTMLCanvasElement, a: Assets, skin: Skin, gfx: GfxSet, world: number) {
    this.st = new Stage(canvas, a.models, a.shapes, a.level, { ...gfx, ao: false, quality: gfx.quality === "ultra" ? "high" : gfx.quality }); this.w = World.of(a.level, a.shapes); this.w.time = 20; const h = a.level.hubs[Math.min(world * 4 + (world ? 0 : 0), a.level.hubs.length - 3)], p = a.level.pieces[h]; this.fire.copy(this.st.fires[p.hub!] ?? new THREE.Vector3(p.x, p.y, p.z)); this.a0 = Math.atan2(p.z, p.x); // the figure stands on the outer side, the landmark behind it
    const x = this.fire.x + Math.cos(this.a0 + .9) * 1.7, z = this.fire.z + Math.sin(this.a0 + .9) * 1.7; this.at.set(x, this.w.down(x, z, p.y + 1, p.y - 1.5), z); this.fig.root.position.copy(this.at); this.st.scene.add(this.fig.root); this.st.fill.intensity = 1; void this.wear(skin); this.size(); this.last = performance.now(); this.raf = requestAnimationFrame(this.loop);
  }
  wear(s: Skin) { return this.fig.wear(s).catch(() => {}); } rotate(dx: number) { this.turn += dx; } wheel(d: number) { this.aimZoom = Math.max(-.5, Math.min(1.55, this.aimZoom + d)); }
  /** close to the face, for the page where figure, hair and skin are chosen */
  portrait(on: boolean) { this.aimZoom = on ? 1.35 : 0; }
  size() { const r = this.canvas.getBoundingClientRect(); if (r.width > 4) this.st.size(r.width, r.height); }
  private loop = (n: number) => {
    if (this.dead) return; this.raf = requestAnimationFrame(this.loop); const dt = Math.min(.1, (n - this.last) / 1000); this.last = n; if (document.hidden) return; this.w.time += dt; const f = this.view === "figure"; this.near += ((f ? 1 : 0) - this.near) * Math.min(1, 4 * dt); this.zoom += ((f ? this.aimZoom : Math.min(this.aimZoom, 1)) - this.zoom) * Math.min(1, 5 * dt); if (!f) this.turn += (.45 - this.turn) * dt;
    const k = this.near, narrow = this.canvas.clientWidth < 760, d = 4.7 - k * .8 + (narrow ? 1.8 : 0) - this.zoom * 1.78, a = this.a0 + .35 - k * .25 + Math.sin(n / 9000) * .05, c = this.st.cam; this.cam.set(this.at.x + Math.cos(a) * d, this.at.y + 1.25 + k * .15 + this.zoom * .25 + Math.sin(n / 5200) * .05, this.at.z + Math.sin(a) * d); c.position.copy(this.cam); const cl = Math.max(0, this.zoom), side = narrow ? 0 : (.75 + k * .1) * (1 - Math.min(1, cl / 1.35) * .46); c.fov = 40; c.lookAt(this.at.x - Math.sin(a) * side, this.at.y + 1.12 + this.zoom * .38 - (narrow ? .75 : 0), this.at.z + Math.cos(a) * side); c.updateProjectionMatrix();
    { const want = Math.atan2(c.position.x - this.at.x, c.position.z - this.at.z), y = Math.atan2(Math.cos(a), Math.sin(a)) - this.turn, d = Math.atan2(Math.sin(want - y), Math.cos(want - y)); this.fig.gaze = Math.abs(d) < 1.5 ? { yaw: d, pitch: -Math.atan2(c.position.y - this.at.y - 1.62, 3) } : null; }
    this.fig.update({ mode: "ground", speed: 0, vy: 0, climb: 0, high: 0, airT: 0, glide: false, emote: this.emote, yaw: Math.atan2(Math.cos(a), Math.sin(a)) - this.turn, fallT: 0 }, dt); this.st.frame(this.w, this.at, dt);
  };
  dispose() { if (this.dead) return; this.dead = true; cancelAnimationFrame(this.raf); this.fig.dispose(); this.st.dispose(); }
}
