// Third-person characters, dropped weapons, grenades in flight and the resonator.
import * as THREE from "three";
import { TIMES, WEAPONS } from "../sim/data";
import type { GrenadeId, WeaponId } from "../sim/data";
import type { Game, Player } from "../sim/game";
import { aimed, angles, stanceOf } from "../sim/skeleton";
import { weaponReady } from "./assets";
import { BODY, FIGURES_PER_SIDE, character, figureFile, hostage, kitModel, lookReady, nadeModel, onlyStickers, plainWeapon, resonatorModel, setCount, spot } from "./models";
import { lookFor, readDeco } from "../sim/look";
import type { Rig } from "./models";
import { Ragdoll } from "./ragdoll";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const DOWN = new THREE.Vector3(0, -1, 0), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), POLE = new THREE.Vector3(), V3X = new THREE.Vector3();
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
/** What sits on a weapon: whoever bought it first decides, also in other hands. */
export const decoOf = (g: Game, w: WeaponId | "res", by?: number) => { const p = by === undefined || by < 0 ? null : g.byId(by); return p ? lookFor(p.wear.deco, g.side(p), w as WeaponId) ?? "" : ""; };
/** Figure and patch of somebody, as a key: a change of clothes builds the figure again. */
const dressOf = (p: Player, f: 0 | 1) => { const v = p.wear.figure[f], n = v >= 0 && v < FIGURES_PER_SIDE ? v : p.bot || p.seat < 0 ? p.id % 2 : 0; return { v: n > 1 && !weaponReady(figureFile(f, n)) ? n % 2 : n, patch: p.wear.patch }; };
const ghostMat = (c: number) => new THREE.MeshBasicMaterial({ color: c, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false, toneMapped: false }), GHOST = [ghostMat(0x2fb9c6), ghostMat(0xf07040)];
class Actor {
  hr = new THREE.Vector3(0.12, 0.3, -0.3); hl = new THREE.Vector3(-0.05, 0.3, -0.4);
  rig: Rig; faction: 0 | 1; gunId: string = ""; gun: THREE.Object3D | null = null; hit = 0; doll: Ragdoll | null = null; from: [number, number, number] | null = null; headShot = false; rest = new THREE.Vector3();
  lastPos = new THREE.Vector3(); vel = new THREE.Vector3(); outline: THREE.Mesh | null = null;
  dress = ""; kills = -1; ghosts: THREE.Mesh[] = [];
  /** Bright shape of the body behind walls, only for people who watch. */
  ghost(on: boolean) {
    if (on && !this.ghosts.length) { const l: THREE.Mesh[] = []; this.rig.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !this.rig.hand.getObjectById(m.id)) l.push(m); }); for (const m of l) { const s = m as THREE.SkinnedMesh, g = s.isSkinnedMesh ? new THREE.SkinnedMesh(m.geometry, GHOST[this.faction]) : new THREE.Mesh(m.geometry, GHOST[this.faction]); if (s.isSkinnedMesh) (g as unknown as THREE.SkinnedMesh).bind(s.skeleton, s.bindMatrix); g.position.copy(m.position); g.quaternion.copy(m.quaternion); g.scale.copy(m.scale); g.renderOrder = 1; m.renderOrder = 2; g.frustumCulled = false; m.parent!.add(g); this.ghosts.push(g); } }
    for (const g of this.ghosts) g.visible = on;
  }
  constructor(public p: Player, faction: 0 | 1, scene: THREE.Scene) { this.faction = faction; const d = dressOf(p, faction); this.dress = `${d.v}:${d.patch}`; this.rig = character(faction, d.v, d.patch); scene.add(this.rig.root); this.rest.copy(this.rig.hips.position); }
}

export class Actors {
  actors = new Map<number, Actor>(); drops = new Map<number, THREE.Object3D>(); nades = new Map<number, THREE.Object3D>(); res: THREE.Group; resLight: THREE.PointLight; resPulse = 0;
  private resDeco = ""; colorblind = false; /** figures shine through walls */ xray = false; private held: Rig[] = [];
  constructor(private scene: THREE.Scene) { this.res = resonatorModel(); this.res.visible = false; scene.add(this.res); this.resLight = new THREE.PointLight(0x5fd6ff, 0, 6, 2); scene.add(this.resLight); }
  clear() { for (const a of this.actors.values()) this.scene.remove(a.rig.root); this.actors.clear(); for (const d of this.drops.values()) this.scene.remove(d); this.drops.clear(); for (const n of this.nades.values()) this.scene.remove(n); this.nades.clear(); this.res.visible = false; for (const r of this.held) this.scene.remove(r.root); this.held = []; }
  onHit(id: number) { const a = this.actors.get(id); if (a) a.hit = 0.18; }
  /** `push`: how hard the hit throws the body, m/s. */
  onKill(id: number, fromX: number, fromZ: number, push = 1.8, head = false) { const a = this.actors.get(id); if (a) { a.from = [fromX, fromZ, push]; a.headShot = head; } }
  /** End of the barrel of somebody else, in the world. */
  muzzle(p: Player): THREE.Vector3 {
    const a = this.actors.get(p.id), g = p.gun(); if (a?.gun && g && weaponReady(g.id) && a.rig.root.visible) { a.gun.updateWorldMatrix(true, false); return a.gun.localToWorld(spot(g.id, g.id === "zwilling" && g.ammo % 2 ? "muzzle2" : "muzzle", !!g.fn && WEAPONS[g.id].fn === "silencer")); }
    return new THREE.Vector3(p.x - Math.sin(p.yaw) * 0.75 + Math.cos(p.yaw) * 0.18, p.eye - 0.18, p.z - Math.cos(p.yaw) * 0.75 - Math.sin(p.yaw) * 0.18);
  }
  beep() { this.resPulse = 1; }
  update(game: Game, alpha: number, dt: number, hideId: number) {
    const seen = new Set<number>();
    for (const p of game.players) {
      if (p.dummy && !p.alive && game.time - p.deadAt > 1.4) continue;
      const faction = game.side(p);
      let a = this.actors.get(p.id);
      const dr = dressOf(p, faction); if (!a || a.faction !== faction || (p.alive && !a.doll && a.dress !== `${dr.v}:${dr.patch}`)) { if (a) this.scene.remove(a.rig.root); a = new Actor(p, faction, this.scene); this.actors.set(p.id, a); }
      seen.add(p.id);
      const r = a.rig; r.root.visible = p.id !== hideId && (p.alive || game.phase !== "buy");
      if (!r.root.visible) continue; if (this.xray || a.ghosts.length) a.ghost(this.xray && p.alive);
      const x = lerp(p.px, p.x, alpha), y = lerp(p.py, p.y, alpha), z = lerp(p.pz, p.z, alpha);
      r.root.position.set(x, y, z);
      if (p.alive || !a.doll) r.root.rotation.set(0, p.yaw, 0);
      // weapon in hand
      const g = p.slot === 1 ? p.primary : p.slot === 2 ? p.secondary : p.slot === 3 ? { id: "messer" as WeaponId, skin: lookFor(p.wear.skins, faction, "messer") ?? 0, fn: 0, by: p.id } : p.slot === 6 ? p.shock : null, bare = !!g?.fn && WEAPONS[g.id].fn === "silencer";
      const deco = g ? decoOf(game, g.id, g.by) : p.slot === 5 ? decoOf(game, "res", p.id) : "", things = deco ? readDeco(deco) : null;
      const have = !g || (lookReady(g.id, g.skin) && (!things?.charm || weaponReady("charms"))), key = !have ? "wait" : g ? `${g.id}:${g.skin}:${bare}:${onlyStickers(deco)}:${things?.charm ?? 0}` : p.slot === 4 ? `nade:${p.nade}` : p.slot === 5 ? `res:${deco}` : "";
      if (key !== a.gunId) {
        if (a.gun) r.hand.remove(a.gun); a.gun = null; a.gunId = key;
        if (!have) a.gun = null; else if (g) { a.gun = plainWeapon(g.id, g.skin, deco, bare); a.kills = things?.count ?? -1; } else if (p.slot === 4 && p.nade) a.gun = nadeModel(p.nade); else if (p.slot === 5) { a.gun = resonatorModel(deco); a.gun.scale.setScalar(0.7); }
        if (a.gun) { a.gun.position.set(-0.03, 0, -0.085); r.hand.add(a.gun); }
      }
      if (things && things.count !== a.kills) { a.kills = things.count; setCount(a.gun, things.count); }
      this.animate(a, game, dt, alpha);
    }
    for (const [id, a] of this.actors) if (!seen.has(id)) { this.scene.remove(a.rig.root); this.actors.delete(id); }
    this.hostages(game, hideId);
    // dropped weapons and the dropped resonator
    const dseen = new Set<number>();
    for (const d of game.drops) {
      dseen.add(d.id); let o = this.drops.get(d.id);
      if (!o && d.gun && !lookReady(d.gun.id, d.gun.skin)) continue;
      if (!o) { o = d.res ? resonatorModel() : d.nade ? nadeModel(d.nade) : d.kit ? kitModel() : plainWeapon(d.gun!.id, d.gun!.skin, decoOf(game, d.gun!.id, d.gun!.by), !!d.gun!.fn && WEAPONS[d.gun!.id].fn === "silencer"); if (d.gun || d.nade) { o.rotation.set(0, d.id * 1.7, Math.PI / 2); } else if (d.kit) o.rotation.y = d.id * 1.7; this.scene.add(o); this.drops.set(d.id, o); }
      o.position.set(d.x, d.y + (d.res ? 0 : 0.04), d.z); if (!d.res) o.rotation.y += dt * 0.0;
    }
    for (const [id, o] of this.drops) if (!dseen.has(id)) { this.scene.remove(o); this.drops.delete(id); }
    const nseen = new Set<number>();
    for (const n of game.nades) { nseen.add(n.id); let o = this.nades.get(n.id); if (!o) { o = nadeModel(n.kind as GrenadeId); o.scale.setScalar(1.6); this.scene.add(o); this.nades.set(n.id, o); } o.position.set(n.x, n.y + 0.06, n.z); if (!n.rest) { o.rotation.x += dt * 9; o.rotation.z += dt * 5; } }
    for (const [id, o] of this.nades) if (!nseen.has(id)) { this.scene.remove(o); this.nades.delete(id); }
    // resonator on the ground (planted); carried ones are shown on the back
    const rs = game.res; this.resPulse = Math.max(0, this.resPulse - dt * 4);
    { const d = onlyStickers(rs.plantedBy >= 0 ? decoOf(game, "res", rs.plantedBy) : ""); if (d !== this.resDeco) { this.resDeco = d; this.scene.remove(this.res); this.res = resonatorModel(d); this.scene.add(this.res); } }
    this.res.visible = rs.state === "planted" || rs.state === "defused" || rs.state === "exploded" && false;
    if (rs.state === "planted" || rs.state === "defused") {
      this.res.position.set(rs.x, rs.y, rs.z);
      const core = this.res.getObjectByName("core") as THREE.Mesh | undefined; const on = rs.state === "planted";
      if (core) { const m = core.material as THREE.MeshStandardMaterial; m.emissiveIntensity = on ? 1.5 + this.resPulse * 6 : 0.2; }
      this.resLight.position.set(rs.x, rs.y + 0.4, rs.z); this.resLight.intensity = on ? 1.5 + this.resPulse * 10 : 0;
    } else this.resLight.intensity = 0;
  }
  /** Hostages: kneeling with the hands behind the back, bent over where they were dropped, or across the shoulder of the carrier. */
  private hostages(game: Game, hideId: number) {
    while (this.held.length > game.captives.length) this.scene.remove(this.held.pop()!.root);
    for (const [i, c] of game.captives.entries()) {
      let r = this.held[i]; if (!r) { r = hostage(i + (game.world.w % 2) * 2); this.held[i] = r; this.scene.add(r.root); }
      const by = c.state === "carried" ? this.actors.get(c.carrier) : undefined; r.root.visible = c.state !== "home" && !(c.state === "carried" && (c.carrier === hideId || !by)); if (!r.root.visible) continue;
      const breath = Math.sin(game.time * 1.7 + i * 2) * 0.012, up = !!by, low = c.state === "dropped";
      if (by) { const b = by.rig.root, cr = by.p.crouch, sn = Math.sin(by.p.yaw), cs = Math.cos(by.p.yaw), sway = Math.sin(by.p.gait * 2) * 0.02 * Math.min(1, by.p.speed() / 4); r.root.position.set(b.position.x + cs * 0.2 - sn * 0.02, b.position.y + sway - cr * 0.42, b.position.z - sn * 0.2 - cs * 0.02); r.root.rotation.set(0, by.p.yaw + Math.PI, 0); }
      else { r.root.position.set(c.x, c.y, c.z); r.root.rotation.set(0, c.yaw, 0); }
      r.hips.position.y = up ? 1.55 : 0.5; r.hips.rotation.set(up ? -1.0 : 0, 0, 0); r.torso.rotation.set(up ? -1.0 : low ? -0.62 + breath : -0.12 + breath, 0, 0); r.head.rotation.set(up ? -0.2 : low ? -0.4 : -0.3 + breath * 2, 0, 0);
      for (const [l, s] of [[r.legL, -1], [r.legR, 1]] as const) { l[0].rotation.set(up ? 1.15 + s * 0.08 : low ? 0.5 : 0.1, 0, up ? 0 : s * 0.1); l[1].rotation.x = up ? -0.55 : low ? -2.0 : -1.62; }
      const h = up ? 0.72 : 0.02, z = up ? -0.2 : 0.17; reach(r.armR, V3X.set(up ? 0.2 : 0.05, h, z), POLE.set(0.8, -0.3, 0.7)); reach(r.armL, V3X.set(up ? -0.2 : -0.05, h, z), POLE.set(-0.8, -0.3, 0.7));
    }
  }
  private animate(a: Actor, game: Game, dt: number, alpha: number) {
    const p = a.p, r = a.rig;
    if (!p.alive) {
      if (!a.doll) { const dir = a.from ? V1.set(p.x - a.from[0], 0, p.z - a.from[1]).normalize() : V1.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize(), k = a.from?.[2] ?? 1.2; a.doll = new Ragdoll(r, game.world, V2.set(p.vx, Math.max(-3, Math.min(2, p.vy)), p.vz).multiplyScalar(0.7), dir.multiplyScalar(k).setY(k > 4 ? 3.2 : 0.4), a.headShot); }
      if (a.doll.update(dt)) a.doll.apply(r);
      if (a.gun) a.gun.visible = false;
      return;
    }
    if (a.doll) { a.doll = null; a.from = null; r.hips.position.copy(a.rest); for (const o of [r.hips, r.torso, r.head, ...r.armL, ...r.armR, ...r.legL, ...r.legR]) o.rotation.set(0, 0, 0); }
    if (a.gun) a.gun.visible = true;
    // the posture comes from the same numbers as the hit zones
    const st = stanceOf(p, game.time); st.gait += (alpha - 1) * TIMES.tick * p.speed() * 2.1; const q = angles(st), kind = st.hold; a.hit = Math.max(0, a.hit - dt);
    r.hips.position.y = q.hipsY; r.hips.rotation.y = q.hipsYaw;
    r.legL[0].rotation.set(q.legL[0], 0, q.legL[1]); r.legR[0].rotation.set(q.legR[0], 0, q.legR[1]); r.legL[1].rotation.x = q.kneeL; r.legR[1].rotation.x = q.kneeR;
    r.torso.rotation.set(q.torso[0] - a.hit * 0.5, q.torso[1], 0); r.head.rotation.set(q.head, 0, 0);
    // hand targets in torso space; both arms are solved with IK so they really hold the weapon
    const { hr } = q; let hl: [number, number, number] = q.hl;
    // blinded people hold the free hand in front of their eyes (picture only: the arm does not shield the head from hits)
    const dazed = game.time < p.flashEnd - 0.5 && p.flashPower > 0.25 && !st.work && !p.ladder; if (dazed) hl = [0.02, 0.675, -0.23];
    // long weapons and pistols: the left hand closes around the real grip point of the weapon and slides back until the arm reaches it
    const gun = p.slot === 1 ? p.primary : p.slot === 2 ? p.secondary : p.slot === 6 ? p.shock : null, pair = gun?.id === "zwilling", two = !!gun && !!a.gun && gun.id !== "messer" && !p.reloading && !st.work && !p.ladder && !dazed;
    if (two) {
      const o = r.armL[0].position, far = BODY.upper + BODY.fore - 0.012; let h = V3.set(-0.004, 0, 0).add(spot(gun!.id, "hold")); if (kind === "pistol" && !pair) h = V3.set(-0.026, -0.022, 0);
      V2.set(0.03, 0, -0.085); if (!pair) V2.applyQuaternion(kind === "pistol" ? LEFT_P : LEFT); hl = [hr[0] - 0.03 + h.x - V2.x, hr[1] + h.y - V2.y, hr[2] - 0.085 + h.z - V2.z];
      const dx = hl[0] - o.x, dy = hl[1] - o.y, zz = Math.sqrt(Math.max(0, far * far - dx * dx - dy * dy)); hl[2] = Math.max(hl[2], o.z - zz);
    }
    { const k = Math.min(1, dt * 24); a.hr.lerp(V1.set(...aimed(hr, q.free, st.kick, p.ladder)), k); a.hl.lerp(V1.set(...aimed(hl, q.free, st.kick, p.ladder)), k); }
    reach(r.armR, a.hr, POLE.set(0.55, -1, 0.15)); reach(r.armL, a.hl, POLE.set(-0.5, -1, 0.1));
    // the weapon points where the player looks, whatever the forearm does
    r.hand.quaternion.copy(r.armR[0].quaternion).multiply(r.armR[1].quaternion).invert().multiply(Q1.setFromAxisAngle(V2.set(1, 0, 0), q.free + st.kick * 0.05));
    r.handL.quaternion.copy(r.armL[0].quaternion).multiply(r.armL[1].quaternion).invert().multiply(Q1); if (!pair) r.handL.quaternion.multiply(kind === "pistol" ? LEFT_P : LEFT);
  }
}

/** Standing figure for the menu: weapon held low across the body with both hands. */
export function ready(r: Rig, id: WeaponId, skin = 0, deco = "") {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0.62, 0, "YXZ")), hr = new THREE.Vector3(0.15, 0.25, -0.24), gun = plainWeapon(id, skin, deco); gun.position.set(-0.03, 0, -0.085); r.hand.add(gun);
  const grip = new THREE.Vector3(-0.034, 0, -0.085).add(spot(id, "hold")).sub(new THREE.Vector3(0.03, 0, -0.085).applyQuaternion(LEFT)), hl = grip.clone().applyQuaternion(q).add(hr);
  const o = r.armL[0].position, dir = grip.clone().normalize().applyQuaternion(q); for (let i = 0; i < 40 && hl.distanceTo(o) > BODY.upper + BODY.fore - 0.012; i++) hl.addScaledVector(dir, -0.01); // slides back until the arm reaches it
  reach(r.armR, hr, POLE.set(0.55, -1, 0.15)); reach(r.armL, hl, POLE.set(-0.5, -1, 0.1));
  r.hand.quaternion.copy(r.armR[0].quaternion).multiply(r.armR[1].quaternion).invert().multiply(q); r.handL.quaternion.copy(r.armL[0].quaternion).multiply(r.armL[1].quaternion).invert().multiply(q).multiply(LEFT);
}
