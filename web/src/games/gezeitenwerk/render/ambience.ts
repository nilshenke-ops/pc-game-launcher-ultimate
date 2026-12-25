// What lives between the big things: shoals, flotsam on the flood, plankton, steam from the vents, a sea of clouds, lightning.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Sim } from "../sim/sim";
import { hash2 } from "../world/noise";
import { landmarks, type Mark } from "../world/landmarks";
import { CENTER, regionWeights } from "../world/terrain";
import { PARS, U, patch } from "./gl";
import type { Particles } from "./particles";
import type { Sky } from "./sky";
const TAU = Math.PI * 2, FISH = 96, SCHOOLS = 4, DRIFT = 90, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), col = new THREE.Color();
const fishShape = () => { const b = new THREE.SphereGeometry(1, 10, 7); b.scale(0.055, 0.1, 0.24); const flat = (l: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(l, 3)); g.setIndex(l.length === 9 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((l.length / 3) * 2).fill(0), 2)); return g; }; return mergeGeometries([b, flat([0, 0, -0.2, 0, 0.13, -0.37, 0, 0, -0.31, 0, -0.13, -0.37]), flat([0, 0.08, 0.08, 0, 0.17, -0.04, 0, 0.07, -0.1])])!; };
const flotsam = (i: number) => { if (i) { const l: THREE.BufferGeometry[] = []; for (let k = 0; k < 7; k++) { const g = new THREE.PlaneGeometry(0.16, 1.1, 1, 4), p = g.getAttribute("position"); for (let v = 0; v < p.count; v++) p.setX(v, p.getX(v) + Math.sin(p.getY(v) * 6 + k) * 0.09); g.rotateX(-Math.PI / 2); g.translate(0, 0.02 + k * 0.006, 0.4); g.rotateY((k / 7) * TAU); l.push(g); } return mergeGeometries(l)!; } const a = new THREE.BoxGeometry(1.5, 0.07, 0.2), b = new THREE.CylinderGeometry(0.05, 0.075, 1.2, 6); b.rotateZ(1.5); b.rotateY(0.7); b.translate(0.2, 0.04, 0.22); return mergeGeometries([a, b])!; };
interface School { x: number; y: number; z: number; r: number; v: number; a: number }
export class Ambience {
  group = new THREE.Group(); private fish: THREE.InstancedMesh; private drift: THREE.InstancedMesh[]; private clouds: THREE.Mesh; private schools: School[] = []; private vents: Mark[]; private slot = 0; private pieces: { x: number; z: number; r: number; s: number; w: number }[][] = [[], []]; private last = 0; private rise = 0;
  /** quieter flashes for people who asked for less movement */ calm = false; /** thunder arrives */ boom?: (vol: number) => void; private wait = 4; private roll: { t: number; v: number }[] = []; private flick: number[] = [];
  constructor(sim: { geo: Sim["geo"] }, private fx: Particles, readonly q: number) {
    const fm = patch(new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.35, side: THREE.DoubleSide }), { vBegin: "{ float ph = float(gl_InstanceID) * 1.7; transformed.x += sin(uTime * 9.0 + ph + position.z * 9.0) * 0.05 * smoothstep(0.15, -0.35, position.z); }" }, "fish"); this.fish = new THREE.InstancedMesh(fishShape(), fm, FISH); for (let i = 0; i < FISH; i++) this.fish.setColorAt(i, col.set([["#9fd0d8", "#7fb4c4"], ["#e0a45e", "#f0c98a"], ["#b9a6d8", "#8f7fc0"], ["#c9d6b4", "#94b08a"]][Math.floor(i / (FISH / SCHOOLS))][i % 2]));
    this.drift = [0, 1].map((i) => new THREE.InstancedMesh(flotsam(i), patch(new THREE.MeshStandardMaterial({ color: i ? "#5d6a35" : "#8d7a62", roughness: i ? 0.5 : 0.9, side: THREE.DoubleSide }), {}, `drift${i}`), DRIFT));
    const cm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uShow: { value: 0 } }, vertexShader: "varying vec3 vP; uniform float uTime; uniform sampler2D uNoise; void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; float n = texture2D(uNoise, vP.xz * 0.0011 + uTime * vec2(0.0009, 0.0004)).r; vP.y += (n - 0.5) * 34.0; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
      fragmentShader: `varying vec3 vP; uniform float uShow; ${PARS} void main() { vec2 w = uTime * vec2(0.0009, 0.0004); float a = texture2D(uNoise, vP.xz * 0.0011 + w).r, b = texture2D(uNoise, vP.xz * 0.0047 + w * 2.3).g, c = texture2D(uNoise, vP.xz * 0.019 + w * 5.0).r; float n = a * 0.62 + b * 0.28 + c * 0.12; float al = smoothstep(0.30, 0.50, n) * smoothstep(1500.0, 900.0, length(vP.xz - vec2(${CENTER[6][0].toFixed(1)}, ${CENTER[6][1].toFixed(1)}))) * smoothstep(8.0, 60.0, length(vP - uCam)) * uShow; vec3 col = mix(uHorizon * 0.62, uHorizon * 0.55 + uSunCol * 0.62 * (1.0 - 0.8 * uDark) * mix(1.0, 0.22, uNight), smoothstep(0.42, 0.72, n + (b - 0.5) * 0.3)); gl_FragColor = vec4(gwHaze(col, vP), al * 0.94);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    const cg = new THREE.PlaneGeometry(3000, 3000, 90, 90); cg.rotateX(-Math.PI / 2); this.clouds = new THREE.Mesh(cg, cm); this.clouds.position.set(CENTER[6][0], 112, CENTER[6][1]); this.clouds.renderOrder = 6;
    for (const m of [this.fish, ...this.drift, this.clouds]) { m.frustumCulled = false; m.visible = false; this.group.add(m); } this.vents = landmarks(sim.geo).filter((m) => m.kind === "vent");
  }
  update(sim: Sim, cam: THREE.Vector3, dt: number, id: string, sky: Sky) {
    const w = regionWeights(cam.x, cam.z), under = U.uUnder.value > 0.5, sea = sim.tide.level, t = U.uTime.value; const want = dt > 0 ? Math.max(0, Math.min(1, ((sea - this.last) / dt) * 9)) : this.rise; if (dt > 0) { this.rise += (want - this.rise) * Math.min(1, dt); this.last = sea; } U.uRise.value = this.rise;
    // clouds below the high plateau
    const show = Math.max(0, Math.min(1, (cam.y - 122) / 16)); (this.clouds.material as THREE.ShaderMaterial).uniforms.uShow.value = show; this.clouds.visible = show > 0.01;
    this.shoals(sim, cam, dt, under, sea); this.flotsam(sim, cam, dt, sea, t); if (dt <= 0) return;
    const r = (k: number) => (Math.random() - 0.5) * 2 * k, fx = this.fx, wind = U.uWind.value;
    if (under) { fx.emit("plankton", cam.x + r(9), cam.y + r(5), cam.z + r(9), r(0.1), 0, r(0.1), 0.1, dt * 34); if (w[5] > 0.4) fx.emit("spore", cam.x + r(16), cam.y + r(9), cam.z + r(16), 0, 0.25, 0, 0.1, dt * 7); }
    else if (id === "salzwind") { fx.emit("salt", cam.x + r(20) - 8, sim.groundAt(cam.x, cam.z) + Math.random() * 2.4, cam.z + r(20) - 3, 9 + wind * 7, 0.2, 3 + wind * 3, 0.8, dt * 46); }
    else if (id === "leuchtschauer") fx.emit("ember", cam.x + r(22), cam.y + 4 + Math.random() * 12, cam.z + r(22), wind * 1.6, -1.7, wind, 0.3, dt * 60);
    else if (id === "sturm") { fx.emit("leaf", cam.x - 10 + r(14), cam.y + r(4), cam.z + r(14), 13, 1.5, 5, 2, dt * 7); }
    if (!under && wind > 0.75) for (let i = 0; i < 2; i++) { const x = cam.x + r(38), z = cam.z + r(38), d = sea - sim.groundAt(x, z); if (d > 0.1 && d < 1.2) fx.emit("spray", x, sea + 0.5, z, wind * 4, 2.6 + Math.random() * 3, wind * 2, 1.1, dt * 60); }
    if (w[4] > 0.05) for (const v of this.vents) { const d = Math.hypot(v.x - cam.x, v.z - cam.z); if (d < 150 && Math.sin(t * 0.5 + v.x) > -0.45) fx.emit("steam", v.x, v.y + 1.7 * v.s, v.z, 0, 2.4 + v.s, 0, 0.25, dt * (d < 60 ? 9 : 5)); }
    this.storm(dt, id === "sturm" && !under, sky);
  }
  private storm(dt: number, on: boolean, sky: Sky) {
    if (on && (this.wait -= dt) < 0) { this.wait = 4 + Math.random() * 11; const d = 250 + Math.random() ** 1.6 * 2600, a = Math.random() * TAU; U.uBolt.value.set(Math.sin(a), Math.cos(a), Math.random() * 40, 0); this.flick = [0, 0.09 + Math.random() * 0.06, 0.24 + Math.random() * 0.12]; this.roll.push({ t: d / 340, v: Math.max(0.16, 0.85 - d / 3600) }); }
    U.uBolt.value.w = Math.max(0, U.uBolt.value.w - dt * 4.5); for (let i = this.flick.length - 1; i >= 0; i--) if ((this.flick[i] -= dt) < 0) { this.flick.splice(i, 1); const k = this.calm ? 0.15 : 1; U.uBolt.value.w = k; sky.flash = Math.max(sky.flash, 0.75 * k); }
    for (let i = this.roll.length - 1; i >= 0; i--) if ((this.roll[i].t -= dt) < 0) { this.boom?.(this.roll[i].v); this.roll.splice(i, 1); }
  }
  private shoals(sim: Sim, cam: THREE.Vector3, dt: number, under: boolean, sea: number) {
    this.fish.visible = under && this.q > 0; if (!this.fish.visible) return; const n = FISH / SCHOOLS;
    for (let k = 0; k < SCHOOLS; k++) { let s = this.schools[k]; if (!s || Math.hypot(s.x - cam.x, s.z - cam.z) > 42) { s = this.schools[k] ??= { x: 1e9, y: 0, z: 0, r: 3, v: 1, a: 0 }; for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, d = 9 + Math.random() * 20, x = cam.x + Math.cos(a) * d, z = cam.z + Math.sin(a) * d, g = sim.groundAt(x, z); if (sea - g < 3) continue; const lo = g + 1.2, hi = sea - 1; s.x = x; s.z = z; s.y = Math.max(lo, Math.min(hi, cam.y + (Math.random() - 0.4) * 5)); s.r = 2.4 + Math.random() * 4; s.v = (0.5 + Math.random() * 0.4) * (k % 2 ? 1 : -1); break; } } s.a += (dt * s.v * 1.6) / s.r;
      for (let i = 0; i < n; i++) { const f = i / n, h = hash2(i, k, 501), a = s.a - f * 1.9 * Math.sign(s.v) + (h - 0.5) * 0.35, r = s.r + (hash2(i, k, 502) - 0.5) * 1.9, y = s.y + (hash2(i, k, 503) - 0.5) * 1.6 + Math.sin(s.a * 2 + f * 5) * 0.4, z = 0.7 + h * 0.7; m4.compose(p3.set(s.x + Math.sin(a) * r, y, s.z + Math.cos(a) * r), q4.setFromEuler(e4.set(0, a + (s.v > 0 ? Math.PI / 2 : -Math.PI / 2), 0)), s3.setScalar(s.x > 1e8 ? 0 : z)); this.fish.setMatrixAt(k * n + i, m4); } }
    this.fish.instanceMatrix.needsUpdate = true;
  }
  /** wood and weed that the sea carries over the flats */
  private flotsam(sim: Sim, cam: THREE.Vector3, dt: number, sea: number, t: number) {
    if ((this.slot -= dt) < 0 || dt <= 0) { this.slot = 0.4; this.pieces = [[], []]; const C = 7, ci = Math.floor(cam.x / C), cj = Math.floor(cam.z / C); for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const a = ci + i, b = cj + j, h = hash2(a, b, 511), x = (a + hash2(a, b, 512)) * C, z = (b + hash2(a, b, 513)) * C, d = sea - sim.groundAt(x, z), k = h < 0.5 ? 0 : 1; if (d < 0.06 || d > 2.6 || h * 2 - k > (d < 0.9 ? 0.75 : 0.25) || this.pieces[k].length >= DRIFT || sim.waterAt(x, z) > sea + 0.1) continue; this.pieces[k].push({ x, z, r: h * 90, s: 0.6 + hash2(a, b, 514) * 0.8, w: h * 30 }); } }
    this.drift.forEach((m, k) => { const l = this.pieces[k]; m.count = l.length; m.visible = l.length > 0; l.forEach((o, i) => { m4.compose(p3.set(o.x + Math.sin(t * 0.11 + o.w) * 1.4, sea + 0.02 + Math.sin(t * 1.3 + o.w) * (0.03 + 0.12 * U.uWind.value), o.z + Math.cos(t * 0.09 + o.w) * 1.4), q4.setFromEuler(e4.set(Math.sin(t + o.w) * 0.05, o.r + Math.sin(t * 0.07 + o.w) * 0.8, Math.cos(t * 1.1 + o.w) * 0.05)), s3.setScalar(o.s)); m.setMatrixAt(i, m4); }); m.instanceMatrix.needsUpdate = true; });
  }
  dispose() { for (const m of [this.fish, ...this.drift, this.clouds]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); if (m instanceof THREE.InstancedMesh) m.dispose(); } }
}
