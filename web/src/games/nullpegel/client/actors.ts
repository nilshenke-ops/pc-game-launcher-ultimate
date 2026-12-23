// Third-person characters, dropped weapons, grenades in flight and the resonator.
import * as THREE from "three";
import { WEAPONS } from "../sim/data";
import type { GrenadeId, WeaponId } from "../sim/data";
import type { Game, Player } from "../sim/game";
import { BODY, character, nadeModel, plainWeapon, resonatorModel, spot } from "./models";
import type { Rig } from "./models";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const DOWN = new THREE.Vector3(0, -1, 0), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), POLE = new THREE.Vector3();
/** Two-bone IK in torso space: puts the hand of an arm  on `to`, elbow toward `pole`. */
function reach(arm: [THREE.Object3D, THREE.Object3D], to: THREE.Vector3, pole: THREE.Vector3) {
  const A = BODY.upper, B = BODY.fore, sh = arm[0].position, d = Math.min(A + B - 0.004, Math.max(0.12, V1.subVectors(to, sh).length())); V1.normalize();
  const cos = (A * A + d * d - B * B) / (2 * A * d), sin = Math.sqrt(Math.max(0, 1 - cos * cos));
  V2.copy(pole).addScaledVector(V1, -pole.dot(V1)).normalize(); V2.multiplyScalar(A * sin).addScaledVector(V1, A * cos); // elbow relative to the shoulder
  V3.copy(V1).multiplyScalar(d).sub(V2).normalize(); V2.normalize();
  arm[0].quaternion.setFromUnitVectors(DOWN, V2); arm[1].quaternion.setFromUnitVectors(DOWN, V3.applyQuaternion(Q1.copy(arm[0].quaternion).invert()));
}
/** Turn of the left hand around the barrel / around the pistol grip, relative to the weapon. */
const LEFT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45, -0.45, -1.25)), LEFT_P = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, -0.5, -0.25));
class Actor {
  hr = new THREE.Vector3(0.12, 0.3, -0.3); hl = new THREE.Vector3(-0.05, 0.3, -0.4);
  rig: Rig; faction: 0 | 1; gunId: string = ""; gun: THREE.Object3D | null = null; phase = 0; hit = 0; deadT = -1; fallDir = 1; fallSide = 0;
  lastPos = new THREE.Vector3(); vel = new THREE.Vector3(); outline: THREE.Mesh | null = null;
  constructor(public p: Player, faction: 0 | 1, scene: THREE.Scene) { this.faction = faction; this.rig = character(faction, p.id % 2); scene.add(this.rig.root); }
}

export class Actors {
  actors = new Map<number, Actor>(); drops = new Map<number, THREE.Object3D>(); nades = new Map<number, THREE.Object3D>(); res: THREE.Group; resLight: THREE.PointLight; resPulse = 0;
  colorblind = false;
  constructor(private scene: THREE.Scene) { this.res = resonatorModel(); this.res.visible = false; scene.add(this.res); this.resLight = new THREE.PointLight(0x5fd6ff, 0, 6, 2); scene.add(this.resLight); }
  clear() { for (const a of this.actors.values()) this.scene.remove(a.rig.root); this.actors.clear(); for (const d of this.drops.values()) this.scene.remove(d); this.drops.clear(); for (const n of this.nades.values()) this.scene.remove(n); this.nades.clear(); this.res.visible = false; }
  onHit(id: number) { const a = this.actors.get(id); if (a) a.hit = 0.18; }
  onKill(id: number, fromX: number, fromZ: number) { const a = this.actors.get(id); if (!a) return; a.deadT = 0; const dx = a.p.x - fromX, dz = a.p.z - fromZ; const rel = Math.atan2(-dx, -dz) - a.p.yaw; a.fallDir = Math.cos(rel) >= 0 ? -1 : 1; a.fallSide = Math.sin(rel) * 0.6; }
  beep() { this.resPulse = 1; }
  update(game: Game, alpha: number, dt: number, hideId: number, t: number) {
    const seen = new Set<number>();
    for (const p of game.players) {
      if (p.dummy && !p.alive && game.time - p.deadAt > 1.4) continue;
      const faction = game.side(p);
      let a = this.actors.get(p.id);
      if (!a || a.faction !== faction) { if (a) this.scene.remove(a.rig.root); a = new Actor(p, faction, this.scene); this.actors.set(p.id, a); }
      seen.add(p.id);
      const r = a.rig; r.root.visible = p.id !== hideId && (p.alive || game.phase !== "buy");
      if (!r.root.visible) continue;
      const x = lerp(p.px, p.x, alpha), y = lerp(p.py, p.y, alpha), z = lerp(p.pz, p.z, alpha);
      r.root.position.set(x, y, z);
      if (p.alive) { a.deadT = -1; r.root.rotation.set(0, p.yaw, 0); }
      // weapon in hand
      const g = p.slot === 1 ? p.primary : p.slot === 2 ? p.secondary : p.slot === 3 ? { id: "messer" as WeaponId, skin: 0 } : null;
      const key = g ? `${g.id}:${g.skin}` : p.slot === 4 ? `nade:${p.nade}` : p.slot === 5 ? "res" : "";
      if (key !== a.gunId) {
        if (a.gun) r.hand.remove(a.gun); a.gun = null; a.gunId = key;
        if (g) a.gun = plainWeapon(g.id, g.skin, p.id * 0.13); else if (p.slot === 4 && p.nade) a.gun = nadeModel(p.nade); else if (p.slot === 5) { a.gun = resonatorModel(); a.gun.scale.setScalar(0.7); }
        if (a.gun) { a.gun.position.set(-0.03, 0, -0.085); r.hand.add(a.gun); }
      }
      this.animate(a, game, dt, t);
    }
    for (const [id, a] of this.actors) if (!seen.has(id)) { this.scene.remove(a.rig.root); this.actors.delete(id); }
    // dropped weapons and the dropped resonator
    const dseen = new Set<number>();
    for (const d of game.drops) {
      dseen.add(d.id); let o = this.drops.get(d.id);
      if (!o) { o = d.res ? resonatorModel() : plainWeapon(d.gun!.id, d.gun!.skin, d.id * 0.31); if (!d.res) { o.rotation.set(0, d.id * 1.7, Math.PI / 2); } this.scene.add(o); this.drops.set(d.id, o); }
      o.position.set(d.x, d.y + (d.res ? 0 : 0.04), d.z); if (!d.res) o.rotation.y += dt * 0.0;
    }
    for (const [id, o] of this.drops) if (!dseen.has(id)) { this.scene.remove(o); this.drops.delete(id); }
    const nseen = new Set<number>();
    for (const n of game.nades) { nseen.add(n.id); let o = this.nades.get(n.id); if (!o) { o = nadeModel(n.kind as GrenadeId); o.scale.setScalar(1.6); this.scene.add(o); this.nades.set(n.id, o); } o.position.set(n.x, n.y + 0.06, n.z); if (!n.rest) { o.rotation.x += dt * 9; o.rotation.z += dt * 5; } }
    for (const [id, o] of this.nades) if (!nseen.has(id)) { this.scene.remove(o); this.nades.delete(id); }
    // resonator on the ground (planted); carried ones are shown on the back
    const rs = game.res; this.resPulse = Math.max(0, this.resPulse - dt * 4);
    this.res.visible = rs.state === "planted" || rs.state === "defused" || rs.state === "exploded" && false;
    if (rs.state === "planted" || rs.state === "defused") {
      this.res.position.set(rs.x, rs.y, rs.z);
      const core = this.res.getObjectByName("core") as THREE.Mesh | undefined; const on = rs.state === "planted";
      if (core) { const m = core.material as THREE.MeshStandardMaterial; m.emissiveIntensity = on ? 1.5 + this.resPulse * 6 : 0.2; }
      this.resLight.position.set(rs.x, rs.y + 0.4, rs.z); this.resLight.intensity = on ? 1.5 + this.resPulse * 10 : 0;
    } else this.resLight.intensity = 0;
  }
  private animate(a: Actor, game: Game, dt: number, t: number) {
    const p = a.p, r = a.rig;
    if (!p.alive) { // ragdoll-like fall: pivot over the feet, limbs go limp, settle with a small bounce
      if (a.deadT < 0) { a.deadT = 0; a.fallDir = Math.random() < 0.5 ? -1 : 1; }
      a.deadT += dt; const k = Math.min(1, a.deadT / 0.55), e = 1 - Math.pow(1 - k, 3), bounce = k >= 1 ? 0 : Math.sin(k * Math.PI) * 0.05;
      r.root.rotation.set(a.fallDir * e * 1.52, p.yaw, a.fallSide * e);
      r.root.position.y += bounce;
      r.hips.position.y = lerp(BODY.hips, 0.2, e * 0.2);
      r.armR[0].rotation.set(lerp(r.armR[0].rotation.x, -2.6 * a.fallDir, dt * 6), 0, 0.5); r.armL[0].rotation.set(lerp(r.armL[0].rotation.x, -2.3 * a.fallDir, dt * 6), 0, -0.6);
      r.legL[0].rotation.x = lerp(r.legL[0].rotation.x, 0.25, dt * 5); r.legR[0].rotation.x = lerp(r.legR[0].rotation.x, -0.15, dt * 5); r.legL[1].rotation.x = -0.3; r.legR[1].rotation.x = -0.5;
      r.torso.rotation.x = lerp(r.torso.rotation.x, 0, dt * 5); r.head.rotation.x = lerp(r.head.rotation.x, -0.4 * a.fallDir, dt * 4);
      if (a.gun) a.gun.visible = false;
      return;
    }
    if (a.gun) a.gun.visible = true;
    const sp = Math.hypot(p.vx, p.vz), max = Math.max(1, p.maxSpeed());
    // movement relative to facing (8 directions)
    const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), fwd = (p.vx * fx + p.vz * fz) / max, side = (p.vx * Math.cos(p.yaw) - p.vz * Math.sin(p.yaw)) / max;
    a.phase += dt * (sp * 2.1 + 0.001);
    const amp = Math.min(1, sp / 4.5) * (p.onGround ? 1 : 0.3), s = Math.sin(a.phase), c = Math.cos(a.phase), cr = p.crouch;
    r.hips.position.y = BODY.hips - cr * 0.4 + Math.abs(c) * 0.03 * amp;
    r.hips.rotation.y = side * 0.35;
    const legSwing = 0.62 * amp;
    const dir = Math.sign(fwd || 1), str = legSwing * dir * Math.min(1, Math.abs(fwd) + 0.3);
    r.legL[0].rotation.set(cr * 1.25 + s * str + 0.04, 0, s * legSwing * side * 0.6 - 0.03);
    r.legR[0].rotation.set(cr * 1.05 - s * str + 0.04, 0, -s * legSwing * side * 0.6 + 0.03);
    // the knee bends while the leg swings through
    r.legL[1].rotation.x = -cr * 1.95 - 0.06 - Math.max(0, c * dir) * 0.95 * amp; r.legR[1].rotation.x = -cr * 1.75 - 0.06 - Math.max(0, -c * dir) * 0.95 * amp;
    if (!p.onGround && !p.ladder) { r.legL[0].rotation.x = 0.75; r.legR[0].rotation.x = 0.25; r.legL[1].rotation.x = -1.1; r.legR[1].rotation.x = -0.7; }
    // upper body aims independently of the legs
    const pitch = p.pitch, lean = -cr * 0.28 - 0.05 - amp * 0.06; a.hit = Math.max(0, a.hit - dt);
    r.torso.rotation.set(pitch * 0.35 + lean - a.hit * 1.2, -side * 0.35, 0);
    r.head.rotation.set(pitch * 0.5 - lean, 0, 0);
    // hand targets in torso space; both arms are solved with IK so they really hold the weapon
    const kind = p.slot === 1 && p.primary ? WEAPONS[p.primary.id].kind : p.slot === 2 ? "pistol" : p.slot === 3 ? "knife" : p.slot === 4 ? "nade" : "res", kick = Math.max(0, 1 - (game.time - p.lastFire) / 0.1);
    let hr: [number, number, number] = [0.10, 0.37, -0.25], hl: [number, number, number] = [0.07, 0.41, -0.5];
    if (kind === "pistol") { hr = [0.03, 0.43, -0.5]; hl = [-0.02, 0.4, -0.49]; }
    else if (kind === "knife") { const k = (game.time - p.knifeSwing) / 0.3, e = k < 1 && k >= 0 ? Math.sin(k * Math.PI) : 0; hr = [0.16 - e * 0.22, 0.34 + e * 0.08, -0.36 - e * 0.2]; hl = [-0.17, 0.3, -0.33]; }
    else if (kind === "nade") { hr = p.input.fire || p.input.alt ? [0.3, 0.62, 0.08] : [0.13, 0.38, -0.4]; hl = [-0.12, 0.4, -0.42]; }
    else if (kind === "res") { hr = [0.12, 0.16, -0.34]; hl = [-0.12, 0.16, -0.34]; }
    // long weapons and pistols: the left hand closes around the real grip point of the weapon and slides back until the arm reaches it
    const gun = p.slot === 1 ? p.primary : p.slot === 2 ? p.secondary : null, two = !!gun && !p.reloading && !p.planting && p.defusing <= 0 && !p.ladder;
    if (two) {
      const o = r.armL[0].position, far = BODY.upper + BODY.fore - 0.012; let h = V3.set(-0.004, 0, 0).add(spot(gun!.id, "hold")); if (kind === "pistol") h = V3.set(-0.026, -0.022, 0);
      V2.set(0.03, 0, -0.085).applyQuaternion(kind === "pistol" ? LEFT_P : LEFT); hl = [hr[0] - 0.03 + h.x - V2.x, hr[1] + h.y - V2.y, hr[2] - 0.085 + h.z - V2.z];
      const dx = hl[0] - o.x, dy = hl[1] - o.y, zz = Math.sqrt(Math.max(0, far * far - dx * dx - dy * dy)); hl[2] = Math.max(hl[2], o.z - zz);
    }
    if (p.reloading) { const e = Math.sin(((t * 1.6) % 1) * Math.PI); hl = [-0.06 + e * 0.08, 0.12 + e * 0.2, -0.24 - e * 0.1]; }
    if (p.planting || p.defusing > 0) { hr = [0.1, 0.08 + Math.sin(t * 9) * 0.02, -0.42]; hl = [-0.1, 0.08 - Math.sin(t * 9) * 0.02, -0.42]; }
    const free = pitch * 0.65 - lean, sn = Math.sin(free), cs = Math.cos(free), turn = (v: [number, number, number]) => { const y = v[1] - 0.4, z = v[2] + kick * 0.03; return V1.set(v[0], 0.4 + y * cs - z * sn, y * sn + z * cs); };
    if (p.ladder) { const e = Math.sin(t * 8) * 0.12; hr = [0.17, 0.78 + e, -0.3]; hl = [-0.17, 0.78 - e, -0.3]; a.hr.set(...hr); a.hl.set(...hl); }
    else { const q = Math.min(1, dt * 16); a.hr.lerp(turn(hr), q); a.hl.lerp(turn(hl), q); }
    reach(r.armR, a.hr, POLE.set(0.55, -1, 0.15)); reach(r.armL, a.hl, POLE.set(-0.5, -1, 0.1));
    // the weapon points where the player looks, whatever the forearm does
    r.hand.quaternion.copy(r.armR[0].quaternion).multiply(r.armR[1].quaternion).invert().multiply(Q1.setFromAxisAngle(V2.set(1, 0, 0), free + kick * 0.05));
    r.handL.quaternion.copy(r.armL[0].quaternion).multiply(r.armL[1].quaternion).invert().multiply(Q1).multiply(kind === "pistol" ? LEFT_P : LEFT);
  }
}

/** Standing figure for the menu: weapon held low across the body with both hands. */
export function ready(r: Rig, id: WeaponId, skin = 0) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0.62, 0, "YXZ")), hr = new THREE.Vector3(0.15, 0.25, -0.24), gun = plainWeapon(id, skin, 0.4); gun.position.set(-0.03, 0, -0.085); r.hand.add(gun);
  const grip = new THREE.Vector3(-0.034, 0, -0.085).add(spot(id, "hold")).sub(new THREE.Vector3(0.03, 0, -0.085).applyQuaternion(LEFT)), hl = grip.clone().applyQuaternion(q).add(hr);
  const o = r.armL[0].position, dir = grip.clone().normalize().applyQuaternion(q); for (let i = 0; i < 40 && hl.distanceTo(o) > BODY.upper + BODY.fore - 0.012; i++) hl.addScaledVector(dir, -0.01); // slides back until the arm reaches it
  reach(r.armR, hr, POLE.set(0.55, -1, 0.15)); reach(r.armL, hl, POLE.set(-0.5, -1, 0.1));
  r.hand.quaternion.copy(r.armR[0].quaternion).multiply(r.armR[1].quaternion).invert().multiply(q); r.handL.quaternion.copy(r.armL[0].quaternion).multiply(r.armL[1].quaternion).invert().multiply(q).multiply(LEFT);
}
