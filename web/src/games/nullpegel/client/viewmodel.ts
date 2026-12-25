// First-person view model: arms + weapon in their own scene, animated procedurally with springs (anticipation, overshoot).
import * as THREE from "three";
import { FN, WEAPONS } from "../sim/data";
import type { Kind, WeaponId } from "../sim/data";
import type { Gun, Game, Player } from "../sim/game";
import { weaponReady } from "./assets";
import { fpArms, lookReady, nadeModel, onlyStickers, resonatorModel, setCount, weaponModel } from "./models";
import { readDeco, readLook } from "../sim/look";
import { flashSprite, smokeSprite } from "./textures";

const POSE: Record<Exclude<Kind, "shock"> | "nade" | "res", { pos: [number, number, number]; support: number; supportY: number }> = {
  pistol: { pos: [0.105, -0.145, -0.47], support: 0.0, supportY: -0.06 }, smg: { pos: [0.12, -0.165, -0.32], support: -0.24, supportY: 0.03 },
  rifle: { pos: [0.12, -0.172, -0.29], support: -0.34, supportY: 0.03 }, shotgun: { pos: [0.12, -0.165, -0.29], support: -0.33, supportY: 0.02 },
  sniper: { pos: [0.12, -0.17, -0.28], support: -0.36, supportY: 0.01 }, mg: { pos: [0.13, -0.18, -0.30], support: -0.32, supportY: 0.0 },
  knife: { pos: [0.16, -0.15, -0.3], support: 0, supportY: 0 }, nade: { pos: [0.15, -0.16, -0.3], support: 0, supportY: 0 }, res: { pos: [0.02, -0.2, -0.36], support: 0.1, supportY: 0 },
};
/** Turns of the arms (radians): on the grip, under the barrel, second hand of a pistol. */
const ARM_R: [number, number, number] = [0.52, 0.08, 0], ARM_L: [number, number, number] = [0.80, -0.34, -1.25], ARM_P: [number, number, number] = [0.6, -0.4, -0.25];
class Spring { v = 0; x = 0; constructor(public k = 120, public d = 14) {} /** fixed sub-steps: stays stable when the frame rate drops */
  step(target: number, dt: number) { const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((target - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; } return this.x; } kickBy(a: number) { this.v += a; } }

const D1 = new THREE.Vector3(), D2 = new THREE.Vector3(), D3 = new THREE.Vector3(), D4 = new THREE.Vector3(0, -1, 0), kn = new THREE.Quaternion(), kE = new THREE.Euler();
const ease = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); }, hump = (k: number) => Math.sin(Math.max(0, Math.min(1, k)) * Math.PI);
/** Own movement per knife shape (order of KNIVES): `since` = seconds after drawing, `k` = 0…1 while being shown, -1 else. Turn around the fist, shift in metres, opening of the fan (turns). */
export function knifeMove(form: number, since: number, k: number): { turn: THREE.Quaternion; at: [number, number, number]; fan: number } {
  const TAU = Math.PI * 2, d = (len: number) => 1 - ease(since / len); let x = 0, y = 0, z = 0, fan = 0; const at: [number, number, number] = [0, 0, 0], show = k >= 0, e = hump(k);
  switch (form) {
    case 1: x = -0.9 * d(0.45); if (show) { y = e * 1.5; z = Math.sin(k * TAU * 2) * 0.12; } break; // slides out of the sheath, the thin blade springs
    case 2: x = TAU * d(0.42); if (show) { x = -TAU * 2 * ease((k - 0.12) / 0.6); at[1] = e * 0.02; } break; // spins around the finger ring
    case 3: x = -2.6 * d(0.3); z = 0.5 * d(0.3); if (show) { x = -2.4 * hump((k - 0.1) / 0.3) - 2.4 * hump((k - 0.55) / 0.3); } break; // snaps open with the wrist
    case 4: fan = d(0.55) * 2; x = -0.8 * d(0.5); if (show) { fan = ease((k - 0.08) / 0.38) + ease((k - 0.52) / 0.36) * 2; z = Math.sin(k * TAU) * 0.5; x = Math.sin(k * TAU * 2) * 0.35; } break; // handles whirl
    case 5: y = 1.2 * d(0.5); if (show) { z = Math.sin(k * TAU) * 0.9; y = e * 0.6; } break; // calm turn to look at both sides
    case 6: y = TAU * d(0.4); if (show) { y = TAU * 2 * ease((k - 0.1) / 0.7); x = -e * 0.25; } break; // rolls between the fingers
    case 7: x = -1.5 * d(0.5); z = 0.8 * d(0.5); if (show) { z = -Math.sin(k * TAU) * 1.1; x = -e * 0.5; at[0] = -Math.sin(k * TAU) * 0.05; } break; // sabre salute
    case 8: x = TAU * d(0.5) * 0.5; if (show) { const up = hump((k - 0.18) / 0.5); at[1] = up * 0.13; x = -TAU * ease((k - 0.18) / 0.5); } break; // thrown up once and caught
    case 9: z = -1.3 * d(0.4); if (show) { x = Math.sin(k * TAU * 3) * 0.22; y = e * 2.6; } break; // tests the edge and turns it over
    default: if (show) y = e * 0.4;
  }
  return { turn: new THREE.Quaternion().setFromEuler(kE.set(x, y, z, "YXZ")), at, fan };
}
export class ViewModel {
  scene = new THREE.Scene(); camera: THREE.PerspectiveCamera; root = new THREE.Group(); holder = new THREE.Group(); model: THREE.Object3D | null = null; key = "";
  armL: THREE.Group; armR: THREE.Group; faction: 0 | 1 = 0; glove = 0; patch = 0; /** look of the own knife; what sits on a weapon (its first owner decides) */ knife = 0; decoOf: (w: WeaponId | "res", by?: number) => string = () => ""; private kills = -1;
  private hemi = new THREE.HemisphereLight(0xcfe0f2, 0x9a8060, 0.7); private sun = new THREE.DirectionalLight(0xfff0d8, 3); private lit = 1; private puffs: { s: THREE.Sprite; t: number; v: THREE.Vector3 }[] = []; private pi = 0; private heat = 0;
  flash: THREE.Sprite; flashLight: THREE.PointLight; flashT = 0;
  private sx = new Spring(90, 12); private sy = new Spring(90, 12); private kz = new Spring(260, 18); private kp = new Spring(240, 17); private land = new Spring(150, 13); private drawS = new Spring(70, 11);
  private bobPhase = 0; private throwT = -9; private swingT = -9; private swingHeavy = false; private lastDraw = -9; private magOut = false;
  constructor() {
    this.camera = new THREE.PerspectiveCamera(56, 1, 0.01, 10);
    this.scene.add(this.hemi, this.sun);
    this.scene.add(this.root); this.root.add(this.holder);
    const arms = fpArms(0, 0); this.armL = arms.left; this.armR = arms.right; this.holder.add(this.armL); this.holder.add(this.armR);
    this.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashSprite(), color: new THREE.Color(2.2, 1.9, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); this.flash.visible = false; this.scene.add(this.flash);
    this.flashLight = new THREE.PointLight(0xffb060, 0, 2, 2); this.scene.add(this.flashLight);
    const sm = smokeSprite(); for (let i = 0; i < 14; i++) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: sm, transparent: true, depthWrite: false, opacity: 0, color: 0xd8d2c8 })); p.visible = false; this.scene.add(p); this.puffs.push({ s: p, t: 9, v: new THREE.Vector3() }); }
  }
  private inv = new THREE.Quaternion();
  /** Light the weapon like the place the player stands in: sun direction, shade and sky turn with the view. */
  light(view: THREE.Quaternion, sun: THREE.Vector3, color: THREE.Color, power: number, sunny: boolean, dt: number) {
    this.inv.copy(view).invert(); this.sun.position.copy(sun).applyQuaternion(this.inv); this.sun.color.copy(color); this.lit += ((sunny ? 1 : 0) - this.lit) * Math.min(1, dt * 7); this.sun.intensity = power * 0.8 * this.lit; this.hemi.intensity = 0.5 + this.lit * 0.35; this.scene.environmentRotation.setFromQuaternion(this.inv); this.scene.environmentIntensity = 0.75 + this.lit * 0.35;
  }
  private puff(at: THREE.Vector3, k: number) { const p = this.puffs[this.pi = (this.pi + 1) % this.puffs.length]; p.s.position.copy(at); p.s.scale.setScalar(0.04); p.s.material.rotation = Math.random() * 6; p.t = 0; p.v.set((Math.random() - 0.5) * 0.1, 0.10 + Math.random() * 0.1, -0.35 * k); p.s.visible = true; }
  setEnv(env: THREE.Texture | null) { this.scene.environment = env; }
  setLook(faction: 0 | 1, glove: number, knife: number, patch = 0) {
    if (faction === this.faction && glove === this.glove && knife === this.knife && patch === this.patch && this.armL) return;
    this.faction = faction; this.glove = glove; this.knife = knife; this.patch = patch; this.holder.remove(this.armL); this.holder.remove(this.armR);
    const a = fpArms(faction, glove, patch); this.armL = a.left; this.armR = a.right; this.holder.add(this.armL); this.holder.add(this.armR); this.key = "";
  }
  /** Portrait screens: widen the view and pull the weapon toward the centre so it stays fully visible. */
  resize(aspect: number) {
    const n = Math.max(0, 1 - aspect), v = this.view; this.camera.aspect = aspect; this.camera.fov = v.fov + n * 30; this.camera.updateProjectionMatrix();
    this.root.scale.x = v.left ? -1 : 1; this.root.position.set((0.03 + v.side * 0.01 - n * 0.14) * this.root.scale.x, v.height * 0.01 - 0.058, -0.215 - v.dist * 0.01 - n * 0.3);
  }
  private view = { fov: 54, dist: 0, height: 0, side: 0, left: false };
  setView(v: { fov: number; dist: number; height: number; side: number; left: boolean }) { this.view = v; this.resize(this.camera.aspect); }
  /** Muzzle flash: small, and never reaching the middle of the picture where the crosshair is. */
  private flashAt(m: THREE.Object3D, size: number) {
    const f = this.flash; m.getWorldPosition(f.position); this.inv3.copy(f.position).project(this.camera); const free = Math.hypot(this.inv3.x * this.camera.aspect, this.inv3.y) * Math.tan((this.camera.fov * Math.PI) / 360) * -f.position.z;
    f.scale.setScalar(Math.min(size * (0.8 + Math.random() * 0.4), Math.max(0.03, free * 1.5))); f.material.rotation = Math.random() * 6; f.visible = true;
  }
  private form = -1; private shownAt = -9;
  /** The two handles of the fan knife. */
  private fan(k: number) { const o = this.model?.getObjectByName("mag"), c = this.model?.getObjectByName("pivot")?.position; if (o && c) { o.rotation.x = k * Math.PI * 2; o.position.copy(c).sub(c.clone().applyEuler(o.rotation)); } }
  /** The charm is a pendulum in the picture: gravity, the turning of the view, steps and recoil pull at it. */
  private swing = new THREE.Vector3(0, -1, 0); private swingV = new THREE.Vector3(); private hung = new THREE.Vector3(); private grav = new THREE.Quaternion();
  private dangle(dt: number, mdx: number, mdy: number, p: Player) {
    const c = this.model?.getObjectByName("charm"); if (!c) return; this.holder.updateWorldMatrix(true, true); const at = c.getWorldPosition(D1), h = Math.min(0.05, dt), s = this.swing, v = this.swingV; if (h <= 0) return;
    const down = D2.set(0, -Math.cos(p.pitch), Math.sin(p.pitch)); D3.copy(at).sub(this.hung).divideScalar(h * 60); this.hung.copy(at); if (D3.length() > 0.05) D3.set(0, 0, 0);
    for (let i = 0; i < 2; i++) { const q = h / 2; v.addScaledVector(down, 150 * q); v.x += (-mdx * 0.05 - D3.x * 900) * q * 6; v.y += (mdy * 0.05 - D3.y * 900) * q * 6; v.z -= D3.z * 900 * q * 6; v.addScaledVector(s, -v.dot(s)); v.multiplyScalar(Math.exp(-2.6 * q)); const L = v.length(); if (L > 22) v.multiplyScalar(22 / L); s.addScaledVector(v, q).normalize(); }
    c.parent!.getWorldQuaternion(this.grav).invert(); D2.copy(s).applyQuaternion(this.grav); if (D2.x > 0.05) D2.x = 0.05; D2.normalize(); c.quaternion.setFromUnitVectors(D4, D2);
  }
  private inv3 = new THREE.Vector3();
  /** Where the barrel ends in the picture, as a point of the world: tracers start exactly there. Through the telescope: just below the view. */
  muzzle(cam: THREE.PerspectiveCamera, scoped: boolean): THREE.Vector3 {
    const m = scoped ? null : this.end(); if (!m) return new THREE.Vector3(0, -0.12, -0.6).applyEuler(cam.rotation).add(cam.position);
    this.camera.updateMatrixWorld(); const v = m.getWorldPosition(new THREE.Vector3()).project(this.camera), t = Math.tan((cam.fov * Math.PI) / 360) * 0.75; return new THREE.Vector3(v.x * t * cam.aspect, v.y * t, -0.75).applyEuler(cam.rotation).add(cam.position);
  }
  /** The barrel the shot comes from; the pair of pistols takes turns. */
  private end() { return (this.left ? this.model?.getObjectByName("muzzle2") : null) ?? this.model?.getObjectByName("muzzle") ?? null; }
  private left = false; private drum = 0; private drumAt = 0;
  /** Turns a part around its own middle (all parts share the origin in the right hand). */
  private spin(o: THREE.Object3D, axis: "x" | "z", a: number) {
    if (!o.userData.mid) { const b = new THREE.Box3(); o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(); o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox!.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); } }); o.userData.mid = b.getCenter(new THREE.Vector3()); if (axis === "x") (o.userData.mid as THREE.Vector3).y = b.min.y; o.userData.p0 = o.position.clone(); }
    const c = o.userData.mid as THREE.Vector3; o.rotation[axis] = a; o.position.copy(o.userData.p0 as THREE.Vector3).add(c).sub(c.clone().applyEuler(o.rotation));
  }
  onFire(p: Player, w: WeaponId, silent = false) {
    const d = WEAPONS[w]; this.kz.kickBy(d.kind === "sniper" ? 5 : d.kind === "shotgun" ? 4.5 : d.kind === "pistol" ? 2.6 : 2.2); this.kp.kickBy(d.kind === "sniper" || d.kind === "shotgun" ? 9 : d.kind === "pistol" ? 7 : 3.5 + Math.random());
    this.sx.kickBy((Math.random() - 0.5) * 0.6);
    if (w === "zwilling") this.left = (p.secondary?.ammo ?? 0) % 2 === 1; else this.left = false; if (w === "poller") this.drum++;
    const m = this.end();
    if (m && d.kind === "shock") { this.flashAt(m, 0.1); this.flashT = 0.06; }
    else if (m && !silent) { this.flashAt(m, d.kind === "smg" || d.kind === "pistol" ? 0.12 : d.kind === "rifle" || d.kind === "mg" ? 0.17 : 0.24); this.puff(this.flash.position, 1); if (d.kind !== "smg" && d.kind !== "pistol") this.puff(this.flash.position, 1.8); this.heat = 1; this.flashLight.position.copy(this.flash.position); this.flashLight.intensity = 5; this.flashT = 0.045; }
    else if (m) { this.flashAt(m, 0.05); this.puff(this.flash.position, 0.6); this.flashT = 0.03; }
    const bolt = this.model?.getObjectByName(this.left ? "bolt2" : "bolt"); if (bolt) bolt.userData.kick = 1;
  }
  onThrow() { this.throwT = performance.now() / 1000; }
  onKnife(heavy: boolean) { this.swingT = performance.now() / 1000; this.swingHeavy = heavy; }
  onLand(h: number) { this.land.kickBy(-Math.min(3, h * 0.9)); }
  /** Update the held item and pose. mdx/mdy = mouse movement this frame (for sway). */
  update(p: Player, game: Game, dt: number, mdx: number, mdy: number, bob: number, hidden: boolean) {
    const now = performance.now() / 1000, t = game.time;
    for (const q of this.puffs) if (q.t < 0.7) { q.t += dt; const k = q.t / 0.7; q.s.position.addScaledVector(q.v, dt); q.v.multiplyScalar(1 - dt * 3); q.s.scale.setScalar(0.05 + k * 0.32); q.s.material.opacity = Math.max(0, (1 - k) * 0.24); if (k >= 1) q.s.visible = false; }
    this.root.visible = !hidden && p.alive; this.heat = Math.max(0, this.heat - dt * 0.8);
    if (!this.root.visible) return;
    const g = p.slot === 1 ? p.primary : p.slot === 2 ? p.secondary : p.slot === 3 ? { id: "messer" as WeaponId, skin: this.knife, by: p.id } : p.slot === 6 ? p.shock : null;
    const deco = g ? this.decoOf(g.id, (g as Gun).by) : p.slot === 5 ? this.decoOf("res", p.id) : "", things = deco ? readDeco(deco) : null;
    const have = !g || (lookReady(g.id, g.skin) && (!things?.charm || weaponReady("charms"))), key = !have ? "wait" : g ? `${g.id}:${g.skin}:${onlyStickers(deco)}:${things?.charm ?? 0}` : p.slot === 4 ? `nade:${p.nade}` : p.slot === 5 ? "res" : "";
    const own = g ? WEAPONS[g.id].kind : null, kind: Exclude<Kind, "shock"> | "nade" | "res" = own === "shock" ? "pistol" : own ? own : p.slot === 4 ? "nade" : "res";
    if (key !== this.key) {
      if (this.model) { this.holder.remove(this.model); } this.key = key; this.model = null;
      this.left = false; this.drum = this.drumAt = 0;
      if (!have) this.model = null; else if (g) { this.model = weaponModel(g.id, g.skin, deco); this.kills = things?.count ?? -1; this.swing.set(0, -1, 0); this.swingV.set(0, 0, 0); this.form = g.id === "messer" ? readLook(g.skin).form : -1; } else if (p.slot === 4 && p.nade) { this.model = nadeModel(p.nade); } else if (p.slot === 5) { this.model = resonatorModel(deco); this.model.scale.setScalar(0.62); }
      if (this.model) { this.model.traverse((o) => { o.castShadow = false; o.frustumCulled = false; }); this.holder.add(this.model); }
      this.drawS.x = 1; this.drawS.v = 0; this.lastDraw = this.shownAt = t;
    }
    if (!have) { this.root.visible = false; return; } // being unpacked: a moment later it is drawn as usual
    if (things && things.count !== this.kills) { this.kills = things.count; setCount(this.model, things.count); }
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
      if (d.shellReload) { const ph = 1 - p.rel; rz += 0.35; rx += 0.1; supportZ = -0.05 - Math.max(0, Math.sin(ph * Math.PI)) * 0.08; supportY = -0.06; }
      else {
        const k = p.rel, tilt = Math.sin(Math.min(1, k * 1.25) * Math.PI);
        rz += tilt * 0.55; rx += tilt * 0.18; py -= tilt * 0.02;
        if (k > 0.15 && k < d.reloadAt) { magDrop = Math.min(1, (k - 0.15) / 0.15); supportZ = pose.support * 0.3; supportY = -0.12 - magDrop * 0.05; }
        if (k >= d.reloadAt - 0.05) { magDrop = Math.max(0, 1 - (k - d.reloadAt + 0.05) / 0.08); supportZ = pose.support * 0.5; supportY = -0.07; }
        if (k > d.reloadAt + 0.05 && k < d.reloadAt + 0.2) { rx += 0.06; }
        if (k > 0.88) supportZ = pose.support;
        if (!this.magOut && k > 0.15) this.magOut = true; if (k > d.reloadAt) this.magOut = false;
      }
    } else this.magOut = false;
    const mag = this.model?.getObjectByName("mag"); if (mag) { if (mag.userData.y === undefined) mag.userData.y = mag.position.y; const swing = g?.id === "poller"; mag.position.y = mag.userData.y - magDrop * (swing ? 0.018 : 0.25); if (swing) mag.position.x = -magDrop * 0.042; mag.visible = swing || magDrop < 0.95; } // the drum swings out to the left
    const pump = kind === "shotgun" && g?.id !== "brandungsbrecher", revolver = g?.id === "poller";
    for (const nm of ["bolt", "bolt2"]) { const bolt = this.model?.getObjectByName(nm); if (!bolt || revolver) continue; if (bolt.userData.z === undefined) bolt.userData.z = bolt.position.z; bolt.userData.kick = Math.max(0, (bolt.userData.kick ?? 0) - dt * 14); bolt.position.z = bolt.userData.z + bolt.userData.kick * (pump ? 0.08 : 0.03); }
    // revolver: hammer back, drum one chamber on
    if (revolver && this.model) { const h = this.model.getObjectByName("bolt"), k = p.cockT ? Math.min(1, (t - p.cockT) / (d?.cock ?? 0.2)) : 0; if (h) this.spin(h, "x", k * 0.75); this.drumAt += (this.drum + k * 0.6 - this.drumAt) * Math.min(1, dt * 22); if (mag && !magDrop) this.spin(mag, "z", this.drumAt * Math.PI / 4); }
    // silencer: the left hand takes hold of it, turns it and it goes on or off
    const sil = this.model?.getObjectByName("sil");
    if (sil && g) {
      const off = !!(g as Gun).fn, busy = p.fnEnd > t, k = busy ? 1 - (p.fnEnd - t) / FN.silencer.time : 1, e = Math.sin(Math.min(1, k * 1.15) * Math.PI); if (sil.userData.z === undefined) { sil.userData.z = sil.position.z; sil.userData.y = sil.position.y; }
      const away = busy ? Math.min(1, Math.max(0, off ? 1 - (k - 0.15) / 0.3 : (k - 0.55) / 0.35)) : off ? 1 : 0; // 1 = gone
      sil.visible = away < 0.98; sil.position.z = sil.userData.z - away * 0.09; sil.position.y = sil.userData.y - away * away * 0.16; const m = this.model!.getObjectByName("muzzle"); if (m) { m.userData.z ??= m.position.z; m.position.z = off && !busy ? (g.id === "lotse_s" ? -0.44 : -0.145) : m.userData.z; }
      if (busy) { rz += e * 0.35; ry += e * 0.5; pz += e * 0.05; px -= e * 0.03; supportZ = g.id === "lotse_s" ? pose.support - 0.12 - away * 0.06 : -0.2 - away * 0.08; supportY = 0.03 - away * 0.1; }
    }
    // inspect: turn the weapon to show it off
    if (p.inspectEnd > t && g) { const k = 1 - (p.inspectEnd - t) / 2.4, e = Math.sin(k * Math.PI); ry += e * 1.1 * (k < 0.5 ? 1 : 1); rz += e * 0.5 + Math.sin(k * Math.PI * 2) * 0.25; px -= e * 0.06; py += e * 0.03; }
    // knives: every shape has its own way of being drawn and shown
    if (this.form >= 0 && kind === "knife") { const since = t - this.shownAt, k = p.inspectEnd > t ? 1 - (p.inspectEnd - t) / 2.4 : -1; const m = knifeMove(this.form, since, k); kn.copy(m.turn); px += m.at[0]; py += m.at[1]; pz += m.at[2]; this.fan(m.fan); } else kn.identity();
    // knife swings
    if (kind === "knife") { px -= 0.03; rx -= 0.62; rz += 0.42; const k = (now - this.swingT) / (this.swingHeavy ? 0.6 : 0.32); if (k < 1) { const e = Math.sin(k * Math.PI); if (this.swingHeavy) { pz -= e * 0.16; rx -= e * 0.4; } else { px -= e * 0.2; ry += e * 1.1; rz -= e * 0.6; } } }
    // grenade: wind up while held, throw arc after release
    if (kind === "nade") { const held = p.input.fire || p.input.alt; if (held) { py += 0.05; pz += 0.06; rx -= 0.5; } const k = (now - this.throwT) / 0.5; if (k < 1) { const e = Math.sin(k * Math.PI); pz -= e * 0.25; py += e * 0.1; rx -= e * 0.9; } }
    if (kind === "res" && (p.planting > 0)) { const k = Math.min(1, (t - p.planting) / 0.4); py -= k * 0.1; pz -= k * 0.06; rx += k * 0.5; }
    if (game.time - this.lastDraw < 0.05) { /* fresh draw – spring already set */ }
    this.holder.position.set(px, py, pz); this.holder.rotation.set(rx, ry, rz);
    if (this.model) { this.model.position.set(0, 0, 0); this.model.quaternion.copy(kn); this.dangle(dt, mdx, mdy, p); }
    // arms: right hand on the grip, left hand where the weapon wants it („hold“)
    const hold = this.model?.getObjectByName("hold")?.position; this.armR.position.set(0, 0, 0); this.armR.rotation.set(...ARM_R);
    if (kind === "knife" || kind === "nade") { this.armL.position.set(-0.32, -0.16, 0.05); this.armL.rotation.set(0.4, -0.4, -0.2); }
    else if (kind === "res") { this.armL.position.set(-0.13, 0.06, 0.02); this.armL.rotation.set(0.35, -0.3, 0); this.armR.position.set(0.13, 0.06, 0.02); }
    else if (g?.id === "zwilling" && hold) { this.armL.position.copy(hold); this.armL.rotation.set(ARM_R[0], -ARM_R[1], 0); }
    else if (kind === "pistol") { this.armL.position.set(-0.026, -0.022, 0.0); this.armL.rotation.set(...ARM_P); }
    else { const b = this.model?.getObjectByName("bolt"), slideBy = pump && b ? b.position.z : 0, off = Math.min(1, Math.hypot(supportZ - pose.support, supportY - pose.supportY) * 6); this.armL.position.set(-0.004, (hold?.y ?? 0.04) + supportY - pose.supportY, (hold?.z ?? -0.3) + supportZ - pose.support + slideBy); this.armL.rotation.set(ARM_L[0], ARM_L[1], ARM_L[2] * (1 - off * 0.5)); }
    if (this.heat > 0.15 && t - p.lastFire > 0.12 && Math.random() < dt * 9) { const m = this.end(); if (m) this.puff(m.getWorldPosition(new THREE.Vector3()), 0.05); } // barrel still smokes after a burst
    if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) { this.flash.visible = false; this.flashLight.intensity = 0; } else this.end()?.getWorldPosition(this.flash.position); } // stays at the muzzle while the gun kicks
  }
}
