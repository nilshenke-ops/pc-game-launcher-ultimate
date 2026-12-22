// The clumsy diver: one skinned mesh with 11 rigid bones per person (one draw call), animated in code.
import * as THREE from "three";
import { COLORS, type EmoteId } from "../../shared/balance";
import type { Look } from "../../shared/protocol";
import { FLAG } from "../../shared/protocol";
import type { Quality } from "../settings";
import { merge, primitive, at, type Assets, type Part } from "./assets";
import { PAL, TextSprite, solid, type SolidMaterial } from "./materials";

const BONES = ["root", "hips", "chest", "head", "armL", "handL", "armR", "handR", "legL", "footL", "legR", "footR"] as const;
type BoneName = (typeof BONES)[number];
const MESH_BONE: [string, BoneName][] = [["torso", "chest"], ["sleeveL", "armL"], ["gloveL", "handL"], ["sleeveR", "armR"], ["gloveR", "handR"], ["thighL", "legL"], ["bootL", "footL"], ["thighR", "legR"], ["bootR", "footR"]];

const eyes = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const parts: Part[] = [];
    for (const s of [-1, 1]) {
      parts.push({ geo: primitive(new THREE.SphereGeometry(0.036, 10, 8), "#FFFDF4"), matrix: at(s * 0.052, 1.345, 0.225, 0, 1, 1.25, 0.45) });
      parts.push({ geo: primitive(new THREE.SphereGeometry(0.017, 8, 6), PAL.ink), matrix: at(s * 0.047, 1.34, 0.243, 0, 1, 1.25, 0.5) });
    }
    return (g = merge(parts));
  };
})();

export interface Pose { speed: number; flags: number; emote: string; pitch: number; vy: number }

export class Avatar {
  root = new THREE.Group();
  mesh: THREE.SkinnedMesh;
  mat: SolidMaterial;
  bones = {} as Record<BoneName, THREE.Bone>;
  label: TextSprite;
  bubble: TextSprite;
  private hatMesh: THREE.Mesh;
  private key = "";
  private phase = Math.random() * 6;
  private t = Math.random() * 10;
  private act = { push: 0, throw: 0, bonk: 0 };
  private tumble = 0;
  private yawTumble = 0;
  hatOn = true;
  private hatFly = 0;

  constructor(private assets: Assets, quality: Quality, look: Look, name: string) {
    this.mat = solid(quality);
    for (const n of BONES) { const b = new THREE.Bone(); b.name = n; this.bones[n] = b; }
    for (const n of BONES) {
      const p = this.parent(n), w = assets.joints.get(n) ?? new THREE.Vector3();
      if (p) { this.bones[p].add(this.bones[n]); this.bones[n].position.copy(w).sub(assets.joints.get(p) ?? new THREE.Vector3()); }
    }
    this.root.add(this.bones.root);
    this.root.updateMatrixWorld(true);
    this.mesh = new THREE.SkinnedMesh(new THREE.BufferGeometry(), this.mat);
    this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.rebuild(look);
    this.mesh.bind(new THREE.Skeleton(BONES.map((n) => this.bones[n])), new THREE.Matrix4());
    this.root.add(this.mesh);
    this.hatMesh = new THREE.Mesh(assets.pivoted("hat", 0, 1.32, 0), this.mat);
    this.hatMesh.castShadow = true;
    this.bones.head.add(this.hatMesh);
    this.label = new TextSprite({ size: 0.2 });
    this.label.position.y = 2.0; this.label.set(name);
    this.bubble = new TextSprite({ size: 0.24, back: PAL.cream, color: PAL.ink });
    this.bubble.position.y = 2.28; this.bubble.visible = false;
    this.root.add(this.label, this.bubble);
  }
  private parent(n: BoneName): BoneName | null {
    const p = this.assets.parents.get(n);
    return p && (BONES as readonly string[]).includes(p) ? (p as BoneName) : null;
  }

  rebuild(look: Look) {
    const key = `${look.color}|${look.helmet}|${look.back}|${look.pattern}`;
    if (key === this.key) return;
    this.key = key;
    this.mat.own.uTint.value.set(COLORS[look.color]);
    this.mat.own.uPattern.value = look.pattern;
    const list: [THREE.BufferGeometry, BoneName][] = [...MESH_BONE.map(([m, b]) => [this.assets.geometry(m), b] as [THREE.BufferGeometry, BoneName]),
      [this.assets.geometry(`helmet_${look.helmet}`), "head"], [this.assets.geometry(`back_${look.back}`), "chest"], [eyes(), "head"]];
    const g = merge(list.map(([geo]) => ({ geo })));
    const n = g.getAttribute("position").count, idx = new Uint8Array(n * 4), w = new Uint8Array(n * 4);
    let o = 0;
    for (const [geo, bone] of list) { const c = geo.getAttribute("position").count, b = BONES.indexOf(bone); for (let i = 0; i < c; i++, o++) { idx[o * 4] = b; w[o * 4] = 255; } }
    g.setAttribute("skinIndex", new THREE.BufferAttribute(idx, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(w, 4, true));
    this.mesh.geometry.dispose();
    this.mesh.geometry = g;
  }

  trigger(a: "push" | "throw" | "bonk") { this.act[a] = 1; }

  update(dt: number, p: Pose) {
    this.t += dt;
    const B = this.bones, t = this.t, f = p.flags;
    const swim = (f & FLAG.swimming) > 0, air = !(f & FLAG.grounded) && !swim, crouch = (f & FLAG.crouching) > 0, carry = (f & FLAG.carrying) > 0;
    const asleep = (f & FLAG.asleep) > 0, float = (f & FLAG.float) > 0, tumbling = (f & FLAG.ragdoll) > 0;
    for (const k of ["push", "throw", "bonk"] as const) this.act[k] = Math.max(0, this.act[k] - dt * 3);
    this.tumble += ((tumbling ? 1 : 0) - this.tumble) * Math.min(1, dt * (tumbling ? 14 : 6));
    if (tumbling) this.yawTumble += dt * 9;
    this.phase += dt * (2.2 + p.speed * 2.1);
    const s = Math.min(1, p.speed / 4), run = Math.min(1, Math.max(0, p.speed - 4) / 2), ph = this.phase;
    // waddle: the whole body rocks from foot to foot
    let hipsY = Math.abs(Math.sin(ph)) * 0.05 * s, roll = Math.sin(ph) * 0.13 * s, lean = 0.1 * s + 0.22 * run;
    let legL = Math.sin(ph) * (0.75 * s), legR = -legL, armLx = Math.sin(ph) * 0.7 * s, armRx = -Math.sin(ph) * 0.7 * s, armLz = 0.16 + 0.12 * run, armRz = -armLz;
    let headX = -p.pitch * 0.5, headZ = Math.sin(ph + 0.6) * 0.06 * s, headY = 0, chestY = Math.sin(ph) * 0.1 * s, whole = 0;
    const idle = 1 - s;
    hipsY += Math.sin(t * 1.9) * 0.012 * idle; armLz += Math.sin(t * 1.9) * 0.03 * idle; armRz -= Math.sin(t * 1.9) * 0.03 * idle;
    headY += Math.sin(t * 0.6) * 0.25 * idle;
    if (crouch) { hipsY -= 0.24; legL = 1.15 + legL * 0.5; legR = 1.15 + legR * 0.5; lean += 0.45; headX -= 0.3; }
    if (air) { legL = 0.7; legR = -0.35; armLz = 1.7 + Math.sin(t * 22) * 0.25; armRz = -1.7 - Math.sin(t * 22) * 0.25; armLx = armRx = 0; }
    if (swim) { // breast stroke with fluttering feet
      const st = Math.sin(t * 5);
      lean = 0.5 + 0.55 * s; legL = Math.sin(t * 9) * 0.5 - lean * 0.3; legR = -Math.sin(t * 9) * 0.5 - lean * 0.3; armLx = -2.2 + st * 0.6; armRx = -2.2 + st * 0.6; armLz = 0.5 + st * 0.5; armRz = -armLz; headX -= lean * 0.8; roll *= 0.4;
    }
    if (carry) { armLx = armRx = -1.35; armLz = -0.12; armRz = 0.12; }
    if (float) { armLz = 1.4 + Math.sin(t * 4) * 0.4; armRz = -armLz; legL = Math.sin(t * 5) * 0.6; legR = -legL; roll = Math.sin(t * 2) * 0.35; }
    if (asleep) { lean = 0.35; headX = 0.55; headY = 0; armLx = armRx = 0.1; hipsY = Math.sin(t * 1.2) * 0.02; }
    if (this.act.push > 0) { const k = Math.sin(this.act.push * Math.PI); armLx = armRx = -1.55 * k; lean += 0.3 * k; }
    if (this.act.throw > 0) { const k = this.act.throw; armRx = -2.9 * k + 0.3; }
    if (this.act.bonk > 0) { headX += Math.sin(t * 40) * 0.2 * this.act.bonk; }
    switch (p.emote as EmoteId | "") {
      case "wave": armRz = -2.5 + Math.sin(t * 11) * 0.35; armRx = 0; headZ = -0.15; break;
      case "cheer": armLz = 2.7 + Math.sin(t * 14) * 0.2; armRz = -armLz; hipsY += Math.abs(Math.sin(t * 8)) * 0.16; armLx = armRx = 0; break;
      case "facepalm": armRx = -2.35; armRz = 0.42; headX = 0.45; headY = Math.sin(t * 4) * 0.15; break;
      case "beg": armLx = armRx = -1.5 + Math.sin(t * 9) * 0.12; armLz = -0.3; armRz = 0.3; hipsY -= 0.26; legL = legR = 1.2; headX = -0.35; break;
      case "dance": { const q = t * 6.6; hipsY += Math.abs(Math.sin(q)) * 0.1; roll = Math.sin(q) * 0.24; armLz = 1.2 + Math.sin(q) * 0.9; armRz = -1.2 + Math.sin(q) * 0.9; legL = Math.max(0, Math.sin(q)) * 0.9; legR = Math.max(0, -Math.sin(q)) * 0.9; whole = Math.sin(q * 0.25) * 0.8; headZ = -roll; break; }
      case "point": armRx = -1.55; armRz = 0; lean += 0.12; break;
      case "cry": armLx = armRx = -2.2; armLz = -0.32; armRz = 0.32; headX = 0.4; hipsY += Math.sin(t * 16) * 0.012; roll = Math.sin(t * 2.4) * 0.08; break;
      case "salute": armRx = -2.2; armRz = -0.5; lean = -0.06; headX = -0.1; break;
    }
    const k = Math.min(1, dt * 14), q = this.tumble;
    const rot = (b: THREE.Bone, x: number, y: number, z: number) => { b.rotation.x += (x - b.rotation.x) * k; b.rotation.y += (y - b.rotation.y) * k; b.rotation.z += (z - b.rotation.z) * k; };
    B.root.rotation.set(q * -1.5, whole + q * Math.sin(this.yawTumble) * 0.8, q * Math.sin(this.yawTumble * 0.7) * 0.5);
    B.root.position.y = q * 0.32;
    B.hips.position.y = 0.55 + hipsY;
    rot(B.hips, lean * 0.35, 0, roll);
    rot(B.chest, lean * 0.65, chestY, -roll * 0.5);
    rot(B.head, headX, headY, headZ);
    rot(B.armL, armLx + q * Math.sin(t * 20) * 1.4, 0, armLz + q); rot(B.armR, armRx - q * Math.sin(t * 20) * 1.4, 0, armRz - q);
    rot(B.legL, -legL + q * Math.sin(t * 18) * 0.7, 0, 0); rot(B.legR, -legR - q * Math.sin(t * 18) * 0.7, 0, 0);
    rot(B.footL, Math.max(0, -legL) * 0.6 + (crouch ? 0.9 : 0), 0, 0); rot(B.footR, Math.max(0, -legR) * 0.6 + (crouch ? 0.9 : 0), 0, 0);
    rot(B.handL, carry ? -0.4 : 0, 0, 0); rot(B.handR, carry ? -0.4 : 0, 0, 0);
    // hats: snatched by gulls, back next round
    if (!this.hatOn && this.hatFly < 3) { this.hatFly += dt * 2; this.hatMesh.position.y = this.hatFly * this.hatFly * 0.6; this.hatMesh.rotation.y += dt * 9; this.hatMesh.visible = this.hatFly < 3; }
    if (this.hatOn && this.hatFly) { this.hatFly = 0; this.hatMesh.position.y = 0; this.hatMesh.rotation.y = 0; this.hatMesh.visible = true; }
  }
  dispose() {
    this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); this.mat.dispose(); this.label.dispose(); this.bubble.dispose();
    this.root.removeFromParent();
  }
}

/** Your own gloves in first person. */
export class Hands {
  root = new THREE.Group();
  mat: SolidMaterial;
  private L = new THREE.Group(); private R = new THREE.Group();
  private t = 0; private phase = 0; private grab = 0; private push = 0; private throwing = 0;
  constructor(assets: Assets, quality: Quality, look: Look) {
    this.mat = solid(quality);
    this.look(look);
    const joint = (n: string) => assets.joints.get(n)!;
    for (const [g, arm, sleeve, glove] of [[this.L, "armL", "sleeveL", "gloveL"], [this.R, "armR", "sleeveR", "gloveR"]] as const) {
      const a = joint(arm);
      for (const n of [sleeve, glove]) { const m = new THREE.Mesh(assets.pivoted(n, a.x, a.y, a.z), this.mat); m.frustumCulled = false; g.add(m); }
      g.rotation.order = "YXZ"; g.scale.setScalar(0.5);
      this.root.add(g);
    }
    this.L.position.set(-0.2, -0.23, -0.13); this.R.position.set(0.2, -0.23, -0.13);
    this.L.rotation.set(1.42, -0.12, 0); this.R.rotation.set(1.42, 0.12, 0);
  }
  look(l: Look) { this.mat.own.uTint.value.set(COLORS[l.color]); this.mat.own.uPattern.value = l.pattern; }
  trigger(a: "grab" | "push" | "throw") { if (a === "grab") this.grab = 1; else if (a === "push") this.push = 1; else this.throwing = 1; }
  update(dt: number, p: { speed: number; swimming: boolean; carrying: boolean; emote: string; calm: boolean; busy: boolean; table: boolean }) {
    this.t += dt; this.phase += dt * (1.6 + p.speed * 2.0);
    this.grab = Math.max(0, this.grab - dt * 3.5); this.push = Math.max(0, this.push - dt * 3.5); this.throwing = Math.max(0, this.throwing - dt * 3);
    const s = p.calm ? 0.25 : 1, m = Math.min(1, p.speed / 4) * s, t = this.t;
    const bobX = Math.sin(this.phase) * 0.018 * m, bobY = -Math.abs(Math.cos(this.phase)) * 0.022 * m + Math.sin(t * 1.7) * 0.004;
    let lx = -0.2 + bobX, ly = -0.23 + bobY, lz = -0.13, rx = 0.2 + bobX, ry = -0.23 + bobY, rz = -0.13;
    let lp = 1.42 + Math.sin(this.phase) * 0.06 * m, rp = 1.42 - Math.sin(this.phase) * 0.06 * m, ly2 = -0.12, ry2 = 0.12, lr = 0, rr = 0;
    if (p.swimming) { const k = Math.sin(t * 4.6); lp = rp = 1.35; ly2 = 0.1 + k * 0.55; ry2 = -ly2; lz = rz = -0.16 - k * 0.05; ly = ry = -0.17; }
    if (p.carrying) { lp = rp = 1.3; lx = -0.17; rx = 0.17; ly2 = -0.12; ry2 = 0.12; ly = ry = -0.15; }
    if (p.table) { ly -= 0.1; ry -= 0.1; lp -= 0.25; rp -= 0.25; }
    if (p.busy) { rp = 1.4 + Math.sin(t * 9) * 0.18; ry2 = 0.1 + Math.cos(t * 9) * 0.22; ry = -0.16; }
    const g = Math.sin(this.grab * Math.PI), u = Math.sin(this.push * Math.PI), th = this.throwing;
    rz -= g * 0.16; ry += g * 0.05; rp += g * 0.12; lz -= u * 0.2; rz -= u * 0.2; ly += u * 0.06; ry += u * 0.06; lp += u * 0.25; rp += u * 0.25; rp += th > 0 ? Math.sin(th * Math.PI) * 1.1 : 0; ry += Math.sin(th * Math.PI) * 0.12;
    switch (p.emote) {
      case "wave": rp = 2.55; rr = Math.sin(t * 11) * 0.4; ry = -0.12; rz = -0.22; break;
      case "cheer": lp = rp = 2.6 + Math.sin(t * 14) * 0.15; ly = ry = -0.13 + Math.abs(Math.sin(t * 8)) * 0.05; lz = rz = -0.22; break;
      case "facepalm": rp = 2.1; rx = 0.05; ry = -0.16; rz = -0.02; break;
      case "beg": lp = rp = 1.75 + Math.sin(t * 9) * 0.08; ly2 = 0.35; ry2 = -0.35; break;
      case "dance": lp = 1.7 + Math.sin(t * 6.6) * 0.5; rp = 1.7 - Math.sin(t * 6.6) * 0.5; break;
      case "point": rp = 1.55; ry2 = 0.02; rz = -0.26; ry = -0.12; break;
      case "cry": lp = rp = 2.1; lx = -0.09; rx = 0.09; lz = rz = 0; break;
      case "salute": rp = 2.35; rr = 0.7; rx = 0.16; ry = -0.1; break;
    }
    const k = Math.min(1, dt * 16);
    this.L.position.x += (lx - this.L.position.x) * k; this.L.position.y += (ly - this.L.position.y) * k; this.L.position.z += (lz - this.L.position.z) * k;
    this.R.position.x += (rx - this.R.position.x) * k; this.R.position.y += (ry - this.R.position.y) * k; this.R.position.z += (rz - this.R.position.z) * k;
    this.L.rotation.x += (lp - this.L.rotation.x) * k; this.R.rotation.x += (rp - this.R.rotation.x) * k;
    this.L.rotation.y += (ly2 - this.L.rotation.y) * k; this.R.rotation.y += (ry2 - this.R.rotation.y) * k;
    this.L.rotation.z += (lr - this.L.rotation.z) * k; this.R.rotation.z += (rr - this.R.rotation.z) * k;
  }
  dispose() { this.mat.dispose(); this.root.removeFromParent(); }
}
