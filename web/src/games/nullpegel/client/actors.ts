// Third-person characters, dropped weapons, grenades in flight and the resonator.
import * as THREE from "three";
import { WEAPONS } from "../sim/data";
import type { GrenadeId, WeaponId } from "../sim/data";
import type { Game, Player } from "../sim/game";
import { character, nadeModel, resonatorModel, weaponModel } from "./models";
import type { Rig } from "./models";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
class Actor {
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
        if (g) a.gun = weaponModel(g.id, g.skin, p.id * 0.13); else if (p.slot === 4 && p.nade) a.gun = nadeModel(p.nade); else if (p.slot === 5) { a.gun = resonatorModel(); a.gun.scale.setScalar(0.7); }
        if (a.gun) { a.gun.rotation.set(-Math.PI / 2, 0, 0); a.gun.position.set(0, -0.02, -0.02); r.hand.add(a.gun); }
      }
      this.animate(a, game, dt, t);
    }
    for (const [id, a] of this.actors) if (!seen.has(id)) { this.scene.remove(a.rig.root); this.actors.delete(id); }
    // dropped weapons and the dropped resonator
    const dseen = new Set<number>();
    for (const d of game.drops) {
      dseen.add(d.id); let o = this.drops.get(d.id);
      if (!o) { o = d.res ? resonatorModel() : weaponModel(d.gun!.id, d.gun!.skin, d.id * 0.31); if (!d.res) { o.rotation.set(0, d.id * 1.7, Math.PI / 2); } this.scene.add(o); this.drops.set(d.id, o); }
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
      if (core) { const m = core.material as THREE.MeshStandardMaterial; m.emissiveIntensity = on ? 1.5 + this.resPulse * 6 : 0.2; core.scale.setScalar(1 + this.resPulse * 0.4); }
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
      r.hips.position.y = lerp(0.95, 0.2, e * 0.2);
      r.armR[0].rotation.set(lerp(r.armR[0].rotation.x, -2.6 * a.fallDir, dt * 6), 0, 0.5); r.armL[0].rotation.set(lerp(r.armL[0].rotation.x, -2.3 * a.fallDir, dt * 6), 0, -0.6);
      r.legL[0].rotation.x = lerp(r.legL[0].rotation.x, 0.25, dt * 5); r.legR[0].rotation.x = lerp(r.legR[0].rotation.x, -0.15, dt * 5); r.legL[1].rotation.x = 0.3; r.legR[1].rotation.x = 0.5;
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
    r.hips.position.y = 0.95 - cr * 0.42 + Math.abs(c) * 0.03 * amp;
    r.hips.rotation.y = side * 0.35;
    const legSwing = 0.62 * amp;
    r.legL[0].rotation.set(-cr * 1.2 + s * legSwing * Math.sign(fwd || 1) * Math.min(1, Math.abs(fwd) + 0.3), 0, s * legSwing * side * 0.6);
    r.legR[0].rotation.set(-cr * 1.2 - s * legSwing * Math.sign(fwd || 1) * Math.min(1, Math.abs(fwd) + 0.3), 0, -s * legSwing * side * 0.6);
    r.legL[1].rotation.x = cr * 2.0 + Math.max(0, -s) * 0.9 * amp; r.legR[1].rotation.x = cr * 2.0 + Math.max(0, s) * 0.9 * amp;
    if (!p.onGround && !p.ladder) { r.legL[0].rotation.x = -0.6; r.legR[0].rotation.x = -0.2; r.legL[1].rotation.x = 1.0; r.legR[1].rotation.x = 0.6; }
    // upper body aims independently of the legs
    const pitch = p.pitch; a.hit = Math.max(0, a.hit - dt);
    r.torso.rotation.set(-pitch * 0.4 + cr * 0.25 - a.hit * 1.2, -side * 0.35, 0);
    r.head.rotation.set(-pitch * 0.5, 0, 0);
    const aim = Math.PI / 2 + pitch * 0.6;
    let rx = aim, lx = aim + 0.1, lz = 0.55, lfore = -0.35;
    if (p.reloading) { const ph = (t * 3) % 1; lx = 0.6 + Math.sin(ph * Math.PI) * 0.5; lz = 0.3; lfore = -1.2; }
    if (p.slot === 4 || p.slot === 5) { lx = 0.5; lz = 0.15; lfore = -0.3; }
    if (p.planting || p.defusing > 0) { rx = 0.7; lx = 0.8; lz = 0.2; lfore = -0.8; }
    if (game.time - p.knifeSwing < 0.3 && p.slot === 3) rx = aim + Math.sin((game.time - p.knifeSwing) / 0.3 * Math.PI) * 0.9;
    const kick = Math.max(0, 1 - (game.time - p.lastFire) / 0.1) * 0.12;
    r.armR[0].rotation.set(rx + kick, 0, 0.12); r.armR[1].rotation.set(0, 0, 0);
    r.armL[0].rotation.set(lx, 0, -lz); r.armL[1].rotation.set(0, lfore, 0);
    if (p.ladder) { r.armR[0].rotation.set(2.6 + Math.sin(t * 8) * 0.3, 0, 0.2); r.armL[0].rotation.set(2.6 - Math.sin(t * 8) * 0.3, 0, -0.2); }
    const w = p.slot === 1 && p.primary ? WEAPONS[p.primary.id] : null; if (a.gun && w?.kind === "sniper" && p.input.alt) a.gun.position.z = -0.04;
  }
}
