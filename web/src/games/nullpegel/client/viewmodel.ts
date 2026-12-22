// First-person view model: arms + weapon in their own scene, animated procedurally with springs (anticipation, overshoot).
import * as THREE from "three";
import { WEAPONS } from "../sim/data";
import type { Kind, WeaponId } from "../sim/data";
import type { Game, Player } from "../sim/game";
import { bake, fpArms, nadeModel, resonatorModel, weaponModel } from "./models";
import { softSprite } from "./textures";

const POSE: Record<Kind | "nade" | "res", { pos: [number, number, number]; support: number; supportY: number }> = {
  pistol: { pos: [0.125, -0.135, -0.43], support: 0.0, supportY: -0.06 }, smg: { pos: [0.14, -0.165, -0.38], support: -0.24, supportY: 0.03 },
  rifle: { pos: [0.14, -0.17, -0.4], support: -0.34, supportY: 0.03 }, shotgun: { pos: [0.14, -0.17, -0.41], support: -0.33, supportY: 0.02 },
  sniper: { pos: [0.14, -0.165, -0.38], support: -0.36, supportY: 0.01 }, mg: { pos: [0.16, -0.19, -0.43], support: -0.32, supportY: 0.0 },
  knife: { pos: [0.16, -0.15, -0.3], support: 0, supportY: 0 }, nade: { pos: [0.15, -0.16, -0.3], support: 0, supportY: 0 }, res: { pos: [0.02, -0.2, -0.36], support: 0.1, supportY: 0 },
};
class Spring { v = 0; x = 0; constructor(public k = 120, public d = 14) {} /** fixed sub-steps: stays stable when the frame rate drops */
  step(target: number, dt: number) { const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((target - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; } return this.x; } kickBy(a: number) { this.v += a; } }

export class ViewModel {
  scene = new THREE.Scene(); camera: THREE.PerspectiveCamera; root = new THREE.Group(); holder = new THREE.Group(); model: THREE.Object3D | null = null; key = "";
  armL: THREE.Group; armR: THREE.Group; faction: 0 | 1 = 0; glove = 0; knife = 0;
  flash: THREE.Sprite; flashLight: THREE.PointLight; flashT = 0;
  private sx = new Spring(90, 12); private sy = new Spring(90, 12); private kz = new Spring(260, 18); private kp = new Spring(240, 17); private land = new Spring(150, 13); private drawS = new Spring(70, 11);
  private bobPhase = 0; private throwT = -9; private swingT = -9; private swingHeavy = false; private lastDraw = -9; private magOut = false;
  constructor() {
    this.camera = new THREE.PerspectiveCamera(56, 1, 0.01, 10);
    this.scene.add(new THREE.HemisphereLight(0xbcd0dc, 0x30383c, 1.6)); const key = new THREE.DirectionalLight(0xffc89a, 2.4); key.position.set(-1, 1.2, 0.6); this.scene.add(key); const rim = new THREE.DirectionalLight(0x8fb8ff, 1.0); rim.position.set(1, 0.4, -1); this.scene.add(rim);
    this.scene.add(this.root); this.root.add(this.holder);
    const arms = fpArms(0, 0); this.armL = arms.left; this.armR = arms.right; this.holder.add(this.armL); this.holder.add(this.armR);
    this.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSprite("rgba(255,240,190,1)", "rgba(255,150,40,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); this.flash.visible = false; this.scene.add(this.flash);
    this.flashLight = new THREE.PointLight(0xffb060, 0, 2, 2); this.scene.add(this.flashLight);
  }
  setEnv(env: THREE.Texture | null) { this.scene.environment = env; }
  setLook(faction: 0 | 1, glove: number, knife: number) {
    if (faction === this.faction && glove === this.glove && knife === this.knife && this.armL) return;
    this.faction = faction; this.glove = glove; this.knife = knife; this.holder.remove(this.armL); this.holder.remove(this.armR);
    const a = fpArms(faction, glove); this.armL = a.left; this.armR = a.right; this.holder.add(this.armL); this.holder.add(this.armR); this.key = "";
  }
  /** Portrait screens: widen the view and pull the weapon toward the centre so it stays fully visible. */
  resize(aspect: number) { const n = Math.max(0, 1 - aspect); this.camera.aspect = aspect; this.camera.fov = 56 + n * 30; this.camera.updateProjectionMatrix(); this.root.position.x = -n * 0.11; this.root.position.z = -n * 0.16; }
  onFire(p: Player, w: WeaponId) {
    const d = WEAPONS[w]; this.kz.kickBy(d.kind === "sniper" ? 5 : d.kind === "shotgun" ? 4.5 : d.kind === "pistol" ? 2.6 : 2.2); this.kp.kickBy(d.kind === "sniper" || d.kind === "shotgun" ? 9 : d.kind === "pistol" ? 7 : 3.5 + Math.random());
    this.sx.kickBy((Math.random() - 0.5) * 0.6);
    const m = this.model?.getObjectByName("muzzle");
    if (m && !d.silent) { m.getWorldPosition(this.flash.position); this.flash.scale.setScalar(d.kind === "smg" || d.kind === "pistol" ? 0.12 : 0.2); this.flash.material.rotation = Math.random() * 6; this.flash.visible = true; this.flashLight.position.copy(this.flash.position); this.flashLight.intensity = 3; this.flashT = 0.04; }
    else if (m && d.silent) { m.getWorldPosition(this.flash.position); this.flash.scale.setScalar(0.05); this.flash.visible = true; this.flashT = 0.03; }
    const bolt = this.model?.getObjectByName("bolt"); if (bolt) bolt.userData.kick = 1; void p;
  }
  onThrow() { this.throwT = performance.now() / 1000; }
  onKnife(heavy: boolean) { this.swingT = performance.now() / 1000; this.swingHeavy = heavy; }
  onLand(h: number) { this.land.kickBy(-Math.min(3, h * 0.9)); }
  /** Update the held item and pose. mdx/mdy = mouse movement this frame (for sway). */
  update(p: Player, game: Game, dt: number, mdx: number, mdy: number, bob: number, hidden: boolean) {
    const now = performance.now() / 1000, t = game.time;
    this.root.visible = !hidden && p.alive;
    if (!this.root.visible) return;
    const g = p.slot === 1 ? p.primary : p.slot === 2 ? p.secondary : p.slot === 3 ? { id: "messer" as WeaponId, skin: [0, 10, 12][this.knife] ?? 0 } : null;
    const key = g ? `${g.id}:${g.skin}` : p.slot === 4 ? `nade:${p.nade}` : p.slot === 5 ? "res" : "";
    const kind: Kind | "nade" | "res" = g ? WEAPONS[g.id].kind : p.slot === 4 ? "nade" : "res";
    if (key !== this.key) {
      if (this.model) { this.holder.remove(this.model); this.model.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); } this.key = key; this.model = null;
      if (g) { this.model = bake(weaponModel(g.id, g.skin, p.id * 0.13 + 0.2)); for (const c of this.model.children) if (c.name && c.type === "Group" && c.children.length) bake(c as THREE.Group); } else if (p.slot === 4 && p.nade) { this.model = nadeModel(p.nade); this.model.scale.setScalar(1.3); } else if (p.slot === 5) { this.model = resonatorModel(); this.model.scale.setScalar(0.62); }
      if (this.model) { this.model.traverse((o) => { o.castShadow = false; o.frustumCulled = false; }); this.holder.add(this.model); }
      this.drawS.x = 1; this.drawS.v = 0; this.lastDraw = t;
    }
    const pose = POSE[kind];
    // springs: sway (mouse lag), bob (walking), kick (shots), landing, draw
    const sway = this.sx.step(-mdx * 0.0016, dt), swayY = this.sy.step(mdy * 0.0016, dt);
    const sp = Math.hypot(p.vx, p.vz), moving = p.onGround ? Math.min(1, sp / 5) : 0; this.bobPhase += dt * (6 + sp * 1.4) * (moving > 0.05 ? 1 : 0.2);
    const bx = Math.sin(this.bobPhase) * 0.011 * moving * bob, by = -Math.abs(Math.cos(this.bobPhase)) * 0.012 * moving * bob + Math.sin(now * 1.6) * 0.0015;
    const kz = this.kz.step(0, dt), kp = this.kp.step(0, dt), land = this.land.step(0, dt), draw = this.drawS.step(0, dt);
    let px = pose.pos[0] + bx + sway * 0.6, py = pose.pos[1] + by + swayY * 0.5 + land * 0.02 - draw * 0.22 - p.crouch * 0.008, pz = pose.pos[2] + kz * 0.012;
    let rx = kp * 0.012 + swayY * 1.2 - draw * 0.9 + land * 0.02, ry = sway * 1.5, rz = sway * 0.8 + bx * 2 - draw * 0.3;
    const d = g ? WEAPONS[g.id] : null;
    // reload choreography: tilt in, magazine out, new magazine, bolt if it was empty, settle
    let supportZ = pose.support, supportY = pose.supportY, magDrop = 0;
    if (p.reloading && d && d.mag > 0) {
      if (d.shellReload) { const ph = ((p.reloadAdd - t) / d.reload); rz += 0.35; rx += 0.1; supportZ = -0.05 - Math.max(0, Math.sin(ph * Math.PI)) * 0.08; supportY = -0.06; }
      else {
        const k = 1 - Math.max(0, p.reloadEnd - t) / d.reload, tilt = Math.sin(Math.min(1, k * 1.25) * Math.PI);
        rz += tilt * 0.55; rx += tilt * 0.18; py -= tilt * 0.02;
        if (k > 0.15 && k < d.reloadAt) { magDrop = Math.min(1, (k - 0.15) / 0.15); supportZ = pose.support * 0.3; supportY = -0.12 - magDrop * 0.05; }
        if (k >= d.reloadAt - 0.05) { magDrop = Math.max(0, 1 - (k - d.reloadAt + 0.05) / 0.08); supportZ = pose.support * 0.5; supportY = -0.07; }
        if (k > d.reloadAt + 0.05 && k < d.reloadAt + 0.2) { rx += 0.06; }
        if (k > 0.88) supportZ = pose.support;
        if (!this.magOut && k > 0.15) this.magOut = true; if (k > d.reloadAt) this.magOut = false;
      }
    } else this.magOut = false;
    const mag = this.model?.getObjectByName("mag"); if (mag) { if (mag.userData.y === undefined) mag.userData.y = mag.position.y; mag.position.y = mag.userData.y - magDrop * 0.25; mag.visible = magDrop < 0.95; }
    const bolt = this.model?.getObjectByName("bolt"); if (bolt) { if (bolt.userData.z === undefined) bolt.userData.z = bolt.position.z; bolt.userData.kick = Math.max(0, (bolt.userData.kick ?? 0) - dt * 14); bolt.position.z = bolt.userData.z + bolt.userData.kick * (kind === "shotgun" ? 0.08 : 0.03); }
    // inspect: turn the weapon to show it off
    if (p.inspectEnd > t && g) { const k = 1 - (p.inspectEnd - t) / 2.4, e = Math.sin(k * Math.PI); ry += e * 1.1 * (k < 0.5 ? 1 : 1); rz += e * 0.5 + Math.sin(k * Math.PI * 2) * 0.25; px -= e * 0.06; py += e * 0.03; }
    // knife swings
    if (kind === "knife") { const k = (now - this.swingT) / (this.swingHeavy ? 0.6 : 0.32); if (k < 1) { const e = Math.sin(k * Math.PI); if (this.swingHeavy) { pz -= e * 0.16; rx -= e * 0.4; } else { px -= e * 0.2; ry += e * 1.1; rz -= e * 0.6; } } }
    // grenade: wind up while held, throw arc after release
    if (kind === "nade") { const held = p.input.fire || p.input.alt; if (held) { py += 0.05; pz += 0.06; rx -= 0.5; } const k = (now - this.throwT) / 0.5; if (k < 1) { const e = Math.sin(k * Math.PI); pz -= e * 0.25; py += e * 0.1; rx -= e * 0.9; } }
    if (kind === "res" && (p.planting > 0)) { const k = Math.min(1, (t - p.planting) / 0.4); py -= k * 0.1; pz -= k * 0.06; rx += k * 0.5; }
    if (game.time - this.lastDraw < 0.05) { /* fresh draw – spring already set */ }
    this.holder.position.set(px, py, pz); this.holder.rotation.set(rx, ry, rz);
    if (this.model) { this.model.position.set(0, 0, 0); this.model.rotation.set(0, 0, 0); }
    // arms: right hand on the grip, left hand on the support position
    this.armR.position.set(0.0, -0.02, 0.03); this.armR.rotation.set(0.25, 0.25, 0.1);
    if (kind === "knife" || kind === "nade") { this.armL.position.set(-0.32, -0.12, 0.05); this.armL.rotation.set(0.4, -0.4, -0.2); }
    else if (kind === "pistol") { this.armL.position.set(-0.02, -0.04, 0.05); this.armL.rotation.set(0.3, -0.45, -0.3); }
    else if (kind === "res") { this.armL.position.set(-0.16, -0.0, 0.04); this.armL.rotation.set(0.2, -0.3, -0.1); this.armR.position.set(0.16, -0.0, 0.04); }
    else { this.armL.position.set(-0.03, supportY - 0.01, supportZ + 0.02); this.armL.rotation.set(0.35, -0.55, -0.35); }
    if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) { this.flash.visible = false; this.flashLight.intensity = 0; } }
  }
}
