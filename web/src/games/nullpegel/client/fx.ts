// Pooled visual effects. Everything is allocated once; per frame only buffers are updated.
import * as THREE from "three";
import { DISPLAY, POST } from "./surface";
import { SmokeView } from "./smoke";
import type { Look } from "./looks";
import type { World } from "../sim/map";
import type { Game } from "../sim/game";
import { flashSprite, holeTex, smokeSprite, softSprite, sprayPicture } from "./textures";

const MAT_DUST: Record<string, [number, number, number]> = { concrete: [0.62, 0.62, 0.6], wood: [0.55, 0.4, 0.25], metal: [1, 0.75, 0.35], grate: [1, 0.7, 0.3], water: [0.8, 0.9, 0.95], body: [0.45, 0.06, 0.05], rail: [1, 0.7, 0.3], smoke: [0.8, 0.8, 0.8] };

export class Fx {
  scene: THREE.Scene; world: World;
  // particles (one Points draw call)
  private N = 1400; private pPos: Float32Array; private pVel: Float32Array; private pCol: Float32Array; private pLife: Float32Array; private pMax: Float32Array; private pSize: Float32Array; private pi = 0; private points: THREE.Points;
  private sparks: THREE.Points; private sPos: Float32Array; private sVel: Float32Array; private sLife: Float32Array; private si = 0; private SN = 400;
  // tracers
  private tracers: { m: THREE.Mesh; life: number; o: THREE.Vector3; d: THREE.Vector3; at: number; L: number }[] = []; private ti = 0;
  // decals
  private decals: THREE.Mesh[] = []; private di = 0;
  // shells
  private shells: { m: THREE.Mesh; vx: number; vy: number; vz: number; life: number; bounced: boolean }[] = []; private shi = 0;
  // flashes (muzzle / explosions)
  private flashLight: THREE.PointLight; private flashT = 0; private boomLight: THREE.PointLight; private boomT = 0;
  private muzzleSprites: { s: THREE.Sprite; life: number }[] = []; private mi = 0;
  // smoke / fire
  /** pale dust instead of blood */ noBlood = false;
  private cloud: SmokeView | null = null; private fire: THREE.Points; private fireGeo: THREE.BufferGeometry; fireLights: THREE.PointLight[] = [];
  onShellBounce: (x: number, y: number, z: number) => void = () => {};
  constructor(scene: THREE.Scene, world: World) {
    this.scene = scene; this.world = world;
    const N = this.N; this.pPos = new Float32Array(N * 3); this.pVel = new Float32Array(N * 3); this.pCol = new Float32Array(N * 3); this.pLife = new Float32Array(N); this.pMax = new Float32Array(N); this.pSize = new Float32Array(N);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pPos, 3)); g.setAttribute("color", new THREE.BufferAttribute(this.pCol, 3)); g.setAttribute("size", new THREE.BufferAttribute(this.pSize, 1));
    this.points = new THREE.Points(g, sizedPointsMaterial(smokeSprite(), THREE.NormalBlending, 0.85)); this.points.frustumCulled = false; scene.add(this.points);
    const SN = this.SN; this.sPos = new Float32Array(SN * 3); this.sVel = new Float32Array(SN * 3); this.sLife = new Float32Array(SN);
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(this.sPos, 3));
    this.sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffc070, size: 0.045, map: softSprite(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.sparks.frustumCulled = false; scene.add(this.sparks);
    const tg = new THREE.CylinderGeometry(0.008, 0.008, 1, 5, 1, true); tg.rotateX(Math.PI / 2); tg.translate(0, 0, -0.5);
    const tm = new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 48; i++) { const m = new THREE.Mesh(tg, tm.clone()); m.visible = false; scene.add(m); this.tracers.push({ m, life: 0, o: new THREE.Vector3(), d: new THREE.Vector3(), at: 0, L: 0 }); }
    const dg = new THREE.PlaneGeometry(0.11, 0.11), dm = new THREE.MeshBasicMaterial({ map: holeTex(false), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), dmm = new THREE.MeshBasicMaterial({ map: holeTex(true), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(dg, i % 2 ? dm : dmm); m.visible = false; m.userData.mats = [dm, dmm]; scene.add(m); this.decals.push(m); }
    const shg = new THREE.CylinderGeometry(0.006, 0.006, 0.03, 6), shm = new THREE.MeshStandardMaterial({ color: 0xc99a3a, metalness: 1, roughness: 0.3 });
    for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(shg, shm); m.visible = false; scene.add(m); this.shells.push({ m, vx: 0, vy: 0, vz: 0, life: 0, bounced: false }); }
    this.flashLight = new THREE.PointLight(0xffb060, 0, 9, 2); scene.add(this.flashLight);
    this.boomLight = new THREE.PointLight(0xff9a40, 0, 30, 1.6); scene.add(this.boomLight);
    const ms = new THREE.SpriteMaterial({ map: flashSprite(), color: new THREE.Color(2.4, 2, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(ms); s.visible = false; scene.add(s); this.muzzleSprites.push({ s, life: 0 }); }
    this.fireGeo = new THREE.BufferGeometry(); this.fire = new THREE.Points(this.fireGeo, sizedPointsMaterial(softSprite("rgba(255,200,90,1)", "rgba(255,60,10,0)"), THREE.AdditiveBlending, 1)); this.fire.frustumCulled = false; scene.add(this.fire);
    for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xff7a2a, 0, 10, 1.8); scene.add(l); this.fireLights.push(l); }
  }
  /** The light of the map falls into the smoke. */
  sky(look: Look, scene: THREE.Scene, fine: boolean) { if (this.cloud) { scene.remove(this.cloud.mesh); this.cloud.mesh.geometry.dispose(); (this.cloud.mesh.material as THREE.Material).dispose(); } this.cloud = new SmokeView(look.sun, new THREE.Color(look.sunColor), new THREE.Color(0.56, 0.57, 0.59), fine); this.cloud.lamps = [this.flashLight, this.boomLight, ...this.fireLights]; scene.add(this.cloud.mesh); }
  burst(x: number, y: number, z: number, n: number, mat: string, speed = 1.6, size = 0.35, life = 0.7, up = 0.6) {
    const c = MAT_DUST[mat] ?? MAT_DUST.concrete;
    for (let k = 0; k < n; k++) {
      const i = this.pi = (this.pi + 1) % this.N;
      this.pPos.set([x, y, z], i * 3); this.pVel.set([(Math.random() - 0.5) * speed, Math.random() * speed * up + 0.2, (Math.random() - 0.5) * speed], i * 3);
      const v = 0.85 + Math.random() * 0.3; this.pCol.set([c[0] * v, c[1] * v, c[2] * v], i * 3); this.pLife[i] = this.pMax[i] = life * (0.6 + Math.random() * 0.6); this.pSize[i] = size * (0.6 + Math.random() * 0.8);
    }
  }
  spark(x: number, y: number, z: number, n: number, speed = 4) { for (let k = 0; k < n; k++) { const i = this.si = (this.si + 1) % this.SN; this.sPos.set([x, y, z], i * 3); this.sVel.set([(Math.random() - 0.5) * speed, Math.random() * speed * 0.8, (Math.random() - 0.5) * speed], i * 3); this.sLife[i] = 0.2 + Math.random() * 0.35; } }
  tracer(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
    const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0); if (L < 1.5) return;
    const t = this.tracers[this.ti = (this.ti + 1) % this.tracers.length];
t.o.set(x0, y0, z0); t.d.set((x1 - x0) / L, (y1 - y0) / L, (z1 - z0) / L); t.L = L; t.at = 0; t.life = 1; t.m.position.copy(t.o); t.m.lookAt(x1, y1, z1); t.m.rotateY(Math.PI); t.m.visible = true; this.fly(t, 0.012);
  }
  /** A short streak races along the real path from the barrel to the hit. */
  private fly(t: (typeof this.tracers)[number], dt: number) {
    t.at += dt * 260; const tail = Math.max(0, t.at - 7), head = Math.min(t.L, t.at); if (tail >= t.L) { t.life = 0; t.m.visible = false; return; }
    t.m.position.copy(t.o).addScaledVector(t.d, tail); t.m.scale.set(1, 1, Math.max(0.05, head - tail)); (t.m.material as THREE.MeshBasicMaterial).opacity = 0.8;
  }
  decal(x: number, y: number, z: number, nx: number, ny: number, nz: number, metal: boolean) {
    const m = this.decals[this.di = (this.di + 1) % this.decals.length]; m.material = m.userData.mats[metal ? 1 : 0];
    m.position.set(x + nx * 0.012, y + ny * 0.012, z + nz * 0.012); m.lookAt(x + nx, y + ny, z + nz); m.rotateZ(Math.random() * 6.28); m.scale.setScalar(0.7 + Math.random() * 0.6); m.visible = true;
  }
  /** Pictures on the walls: one per person, the newest replaces the old one. */
  private sprays = new Map<number, THREE.Mesh>();
  spray(who: number, emblem: number, x: number, y: number, z: number, nx: number, ny: number, nz: number) {
    let m = this.sprays.get(who); if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: 0.9 })); m.receiveShadow = true; this.scene.add(m); this.sprays.set(who, m); }
    const mat = m.material as THREE.MeshStandardMaterial; mat.map?.dispose(); mat.map = sprayPicture(emblem); mat.needsUpdate = true; m.position.set(x + nx * 0.008, y + ny * 0.008, z + nz * 0.008); m.up.set(0, 1, 0); m.lookAt(x + nx, y + ny, z + nz);
  }
  clearSprays() { for (const m of this.sprays.values()) { this.scene.remove(m); m.geometry.dispose(); const t = m.material as THREE.MeshStandardMaterial; t.map?.dispose(); t.dispose(); } this.sprays.clear(); }
  impact(x: number, y: number, z: number, nx: number, ny: number, nz: number, mat: string) {
    if (mat === "water") { this.burst(x, y + 0.05, z, 8, "water", 1.2, 0.3, 0.6, 2.2); return; }
    if (mat === "body" && this.noBlood) { this.burst(x, y, z, 5, "concrete", 0.9, 0.18, 0.4, 0.4); return; }
    if (mat === "body") { this.burst(x, y, z, 5, "body", 0.9, 0.18, 0.4, 0.4); return; }
    if (mat === "smoke") return;
    this.burst(x + nx * 0.05, y + ny * 0.05, z + nz * 0.05, mat === "wood" ? 6 : 4, mat, 1.0, 0.22, 0.6, 0.5);
    if (mat === "metal" || mat === "grate" || mat === "rail") this.spark(x, y, z, 8);
    this.decal(x, y, z, nx, ny, nz, mat === "metal" || mat === "grate");
  }
  muzzle(x: number, y: number, z: number, scale = 1) {
    const m = this.muzzleSprites[this.mi = (this.mi + 1) % this.muzzleSprites.length]; m.s.position.set(x, y, z); m.s.scale.setScalar(0.7 * scale * (0.8 + Math.random() * 0.4)); m.s.material.rotation = Math.random() * 6; m.s.visible = true; m.life = 0.045;
    this.flashLight.position.set(x, y, z); this.flashLight.intensity = 6 * scale; this.flashT = 0.05;
  }
  shell(x: number, y: number, z: number, rx: number, rz: number) {
    const s = this.shells[this.shi = (this.shi + 1) % this.shells.length]; s.m.position.set(x, y, z); s.vx = rx * 2 + (Math.random() - 0.5); s.vy = 2 + Math.random(); s.vz = rz * 2 + (Math.random() - 0.5); s.life = 2.5; s.bounced = false; s.m.visible = true;
  }
  boom(x: number, y: number, z: number, big: boolean) {
    this.burst(x, y + 0.4, z, big ? 70 : 34, "concrete", big ? 7 : 4.5, big ? 1.6 : 0.9, big ? 2.4 : 1.3, 0.7); this.spark(x, y + 0.3, z, big ? 80 : 40, big ? 14 : 9);
    this.boomLight.position.set(x, y + 1.5, z); this.boomLight.intensity = big ? 120 : 50; this.boomT = big ? 0.5 : 0.25;
  }
  update(dt: number, game: Game | null, t: number, camPos: THREE.Vector3) {
    for (let i = 0; i < this.N; i++) {
      if (this.pLife[i] <= 0) { this.pSize[i] = 0; continue; }
      this.pLife[i] -= dt; const k = i * 3;
      this.pVel[k + 1] -= dt * (this.pCol[k] > 0.9 && this.pCol[k + 2] > 0.85 ? 6 : 0.4); this.pVel[k] *= 1 - dt * 2; this.pVel[k + 2] *= 1 - dt * 2;
      this.pPos[k] += this.pVel[k] * dt; this.pPos[k + 1] += this.pVel[k + 1] * dt; this.pPos[k + 2] += this.pVel[k + 2] * dt;
      this.pSize[i] += dt * 0.5; if (this.pLife[i] <= 0) this.pSize[i] = 0;
    }
    const g = this.points.geometry; g.attributes.position.needsUpdate = true; g.attributes.size.needsUpdate = true; g.attributes.color.needsUpdate = true;
    for (let i = 0; i < this.SN; i++) { if (this.sLife[i] <= 0) { this.sPos[i * 3 + 1] = -99; continue; } this.sLife[i] -= dt; const k = i * 3; this.sVel[k + 1] -= 9.8 * dt; this.sPos[k] += this.sVel[k] * dt; this.sPos[k + 1] += this.sVel[k + 1] * dt; this.sPos[k + 2] += this.sVel[k + 2] * dt; }
    this.sparks.geometry.attributes.position.needsUpdate = true;
    for (const tr of this.tracers) if (tr.life > 0) this.fly(tr, dt);
    for (const m of this.muzzleSprites) if (m.life > 0) { m.life -= dt; if (m.life <= 0) m.s.visible = false; }
    if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) this.flashLight.intensity = 0; }
    if (this.boomT > 0) { this.boomT -= dt; this.boomLight.intensity *= 0.9; if (this.boomT <= 0) this.boomLight.intensity = 0; }
    for (const s of this.shells) if (s.life > 0) {
      s.life -= dt; s.vy -= 9.8 * dt; const p = s.m.position; p.x += s.vx * dt; p.y += s.vy * dt; p.z += s.vz * dt; s.m.rotation.x += dt * 20; s.m.rotation.z += dt * 13;
      const gr = this.world.top(p.x, p.z, p.y + 0.1) + 0.01; if (p.y < gr) { p.y = gr; s.vy = -s.vy * 0.35; s.vx *= 0.5; s.vz *= 0.5; if (!s.bounced) { s.bounced = true; this.onShellBounce(p.x, p.y, p.z); } }
      if (s.life <= 0) s.m.visible = false;
    }
    // smoke clouds: 2 puffs per cell, fade in/out, holes where bullets tore through
    if (game) this.updateSmoke(game, t, camPos);
  }
  private updateSmoke(game: Game, t: number, cam: THREE.Vector3) {
    const w = this.world; this.cloud?.update(game, t, cam);
    // fire
    const fp: number[] = [], fs: number[] = [], fc: number[] = []; let li = 0;
    for (const c of game.clouds) if (c.kind === "brand" && c.cells.length) {
      for (const cell of c.cells) { const [cx, , cz] = w.mid(cell), base = w.voxFloor(cell); for (let k = 0; k < 2; k++) { const f = Math.sin(t * 17 + cell * 1.3 + k * 2); fp.push(cx + (k - 0.5) * 0.4, base + 0.25 + k * 0.35 + f * 0.05, cz + Math.sin(cell + k) * 0.3); fs.push(0.9 + f * 0.25 - k * 0.2); fc.push(1, 0.75 - k * 0.2, 0.35); } }
      if (li < this.fireLights.length) { const l = this.fireLights[li++]; l.position.set(c.x, c.y + 0.8, c.z); l.intensity = 14 + Math.sin(t * 23) * 4; }
    }
    for (; li < this.fireLights.length; li++) this.fireLights[li].intensity = 0;
    setPts(this.fireGeo, fp, fs, fc);
  }
  /** 0..1 how deep the camera is inside smoke (for a full-screen veil). */
  smokeAt(game: Game, x: number, y: number, z: number) { const w = this.world, i = w.vox(x, y, z); if (i >= 0 && w.smoke[i] > 0 && !game.smokeHoles.has(i)) { const c = game.clouds.find((k) => k.kind === "nebel" && k.cells.includes(i)); if (!c) return 0; return Math.min(1, (game.time - (c.end - 16)) / 1.2) * Math.min(1, (c.end - game.time) / 2.5); } return 0; }
}
/** Refill a cloud of points; the buffers are kept and only grow. */
function setPts(g: THREE.BufferGeometry, pos: number[], size: number[], col: number[]) {
  const n = size.length, have = g.getAttribute("size")?.count ?? 0; if (n > have || !have) { const m = Math.max(64, n * 2); g.dispose(); for (const [k, i] of [["position", 3], ["size", 1], ["color", 3]] as const) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(m * i), i).setUsage(THREE.DynamicDrawUsage)); }
  g.setDrawRange(0, n); if (!n) return; for (const [k, v] of [["position", pos], ["size", size], ["color", col]] as const) { const q = g.getAttribute(k) as THREE.BufferAttribute; (q.array as Float32Array).set(v); q.needsUpdate = true; }
}
/** Half the height of the picture in pixels: points must cover the same part of it on every screen. */
export const SCREEN = { value: 360 };
/** Points with a per-vertex world size (perspective-correct), soft texture and vertex colour. */
function sizedPointsMaterial(map: THREE.Texture, blending: THREE.Blending, opacity: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uPost: POST, map: { value: map }, opacity: { value: opacity }, uH: SCREEN }, transparent: true, depthWrite: false, blending, vertexColors: true,
    vertexShader: `attribute float size; uniform float uH; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * uH * projectionMatrix[1][1] / max(0.3, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${DISPLAY} uniform sampler2D map; uniform float opacity; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(npDisplay(vC * t.rgb, 0.9), t.a * opacity); if (gl_FragColor.a < 0.01) discard; }`,
  });
}
