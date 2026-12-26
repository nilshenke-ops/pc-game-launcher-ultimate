// Life at the repaired lighthouses: ships, people, a trader, lamps and the turning beam. And the rebuilding itself, part by part.
import * as THREE from "three";
import { ITEM_INDEX } from "../data/items";
import { STAGES } from "../data/progress";
import type { Sim } from "../sim/sim";
import { quays } from "../world/harbour";
import { SHAFTS } from "../world/solids";
import { U } from "./gl";
import type { Factory } from "./factory";
import { ship } from "./fleet";
import { Kit } from "./kit";
import type { Particles } from "./particles";
import { COATS, figure } from "./pilot";
import { balloon, hoist, stall } from "./places";
import type { Pools } from "./pool";
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), TAU = Math.PI * 2, LAMP = [1, 0.8, 0.5, 1], PARTS = 34, FLY = 0.13;
/** a tower under repair: i which one, t 0 … 1 */
export interface Rebuild { i: number; t: number }
export const TOP = 33;
/** how high the new masonry has grown */
export const grown = (t: number) => { const u = Math.max(0, Math.min(1, (t - 0.1) / 0.85)); return TOP * u; };
export class Harbour {
  rebuild: Rebuild | null = null; group = new THREE.Group(); private beams: THREE.Mesh[] = []; private bmat: THREE.ShaderMaterial; private lit = 0;
  constructor(private sim: Sim, private fx: Particles) {
    const g = new THREE.CylinderGeometry(9, 0.7, 260, 20, 1, true); g.translate(0, 130, 0); g.rotateZ(-Math.PI / 2);
    this.bmat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uNight: U.uNight, uFogLow: U.uFogLow }, vertexShader: "varying float vL; varying vec3 vN2; varying vec3 vV; void main() { vL = position.x / 260.0; vec4 w = modelMatrix * vec4(position, 1.0); vN2 = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: "uniform float uNight, uFogLow; varying float vL; varying vec3 vN2; varying vec3 vV; void main() { float e = pow(abs(dot(normalize(vN2), normalize(vV))), 1.6), a = e * pow(1.0 - vL, 1.7) * (0.24 + 0.30 * uFogLow) * uNight; gl_FragColor = vec4(vec3(1.0, 0.84, 0.56) * a, a); }" });
    for (let i = 0; i < 5; i++) for (const s of [0, Math.PI]) { const m = new THREE.Mesh(g, this.bmat); m.userData = { i, s }; m.visible = false; m.frustumCulled = true; this.beams.push(m); this.group.add(m); }
  }
  on(i: number) { return !!this.sim.g.prog.towers[i] && this.rebuild?.i !== i; }
  private push(p: Pools, key: string, f: (k: Kit) => void, x: number, y: number, z: number, ry: number, far: boolean, s = 1, phase = 0, run = 1, roll = 0) { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, ry, roll, "YXZ")), S.set(s, s, s)); p.push(p.get(`hb:${key}`, (hi) => { const k = new Kit(hi); f(k); return k; }), far, M.elements, null, LAMP, phase, run, 0, 0); }
  draw(f: Factory, cam: THREE.Vector3, sec: number, dt: number) {
    const sim = this.sim, p = f.pools, sea = sim.tide.level, tw = sim.geo.sites.towers, a = (sec * 0.16) % TAU; let near = -1, nd = 900;
    for (const m of this.beams) { const i = m.userData.i as number, w = tw[i]; m.visible = this.on(i) && U.uNight.value > 0.03 && Math.hypot(w.x - cam.x, w.z - cam.z) < 2400; if (m.visible) { m.position.set(w.x, w.y + SHAFTS[i].y1 + 1.9, w.z); m.rotation.set(0, -(a + (m.userData.s as number)), -0.02); } }
    tw.forEach((w, i) => { const d = Math.hypot(w.x - cam.x, w.z - cam.z); if (!this.on(i)) return; if (d < nd) { nd = d; near = i; } if (d < 1500) this.life(p, i, cam, sec, sea, d); });
    const l = U.uLit.value; this.lit += ((near >= 0 ? 1 : 0) - this.lit) * Math.min(1, dt * 0.8); if (near >= 0) { const w = tw[near]; if (Math.abs(l.x - w.x) > 1 || Math.abs(l.z - w.z) > 1) this.lit = 0; l.set(w.x, w.y + SHAFTS[near].y1 + 1.9, w.z, this.lit); } else l.w = this.lit; U.uBeam.value.set(Math.cos(a), Math.sin(a)); if (this.rebuild) this.work(f, cam, sec, dt);
  }
  private life(p: Pools, i: number, cam: THREE.Vector3, sec: number, sea: number, d: number) {
    const sim = this.sim, q = quays(sim.geo)[i], w = sim.geo.sites.towers[i], busy = (x: number, z: number, r: number) => { for (const e of sim.near(x, z, r)) if (!e.p) return true; return false; };
    q.ships.forEach((s, k) => { const g = sim.groundAt(s.x, s.z), dry = sea - 0.9 < g + 0.4, wv = dry ? 0 : Math.sin(sec * 0.7 + k * 2 + i); this.push(p, "ship", ship, s.x, dry ? g + 0.2 : sea - 0.9 + wv * 0.22, s.z, s.rot + (dry ? 0 : Math.sin(sec * 0.05 + k) * 0.12), Math.hypot(s.x - cam.x, s.z - cam.z) > 160, 0.95 + k * 0.12, sec + k, 1, dry ? 0.16 : wv * 0.035); });
    if (i === 4) for (let k = 0; k < 3; k++) { const b = sec * 0.02 + k * 2.1, r = 34 + k * 15; this.push(p, "balloon", balloon, w.x + Math.cos(b) * r, w.y + 13 + k * 7 + Math.sin(sec * 0.3 + k) * 0.8, w.z + Math.sin(b) * r, -b, d > 140, 1.1, sec + k); }
    if (d > 240) return; const far = d > 70, st = q.stall; if (!busy(st.x, st.z, 2)) { const r = (st.rot * Math.PI) / 180, y = sim.groundAt(st.x, st.z); this.push(p, "stall", stall, st.x, y, st.z, r, far, 1, sec); this.push(p, `crew${(i + 1) % COATS.length}`, (k) => figure(k, undefined, COATS[(i + 1) % COATS.length]), st.x - Math.sin(r) * 0.35, y, st.z - Math.cos(r) * 0.35, r + Math.sin(sec * 0.4) * 0.35, far, 1, sec * 1.3, 0.12); }
    q.folk.forEach((o, k) => { const c = (k + i) % COATS.length, go = k % 3 !== 2, s = Math.sin(sec * 0.09 + k * 1.7), b = o.a + (go ? s * (5 / o.r) : 0), x = w.x + Math.cos(b) * o.r, z = w.z + Math.sin(b) * o.r, y = sim.groundAt(x, z), v = Math.cos(sec * 0.09 + k * 1.7); if (y < w.y - 4 || y > w.y + 4 || sim.waterAt(x, z) > y + 0.4 || busy(x, z, 0.6) || Math.hypot(x - cam.x, z - cam.z) < 0.9) return; const step = go ? Math.min(1, Math.abs(v) * 1.6) : 0.08; this.push(p, `crew${c}`, (n) => figure(n, undefined, COATS[c]), x, y, z, go ? -b + (v > 0 ? 0 : Math.PI) : -b - Math.PI / 2 + (k % 2 ? Math.PI : 0), far, 0.92 + (k % 4) * 0.045, go ? s * 26 : sec + k, step); });
    q.lamps.forEach((o) => { if (!busy(o.x, o.z, 1)) this.push(p, "lamp", lampPost, o.x, sim.groundAt(o.x, o.z), o.z, -o.a, far, 1, sec); });
  }
  /** parts leave the ground, circle upwards and settle on the growing wall */
  private work(f: Factory, cam: THREE.Vector3, sec: number, dt: number) {
    const r = this.rebuild!, w = this.sim.geo.sites.towers[r.i], need = STAGES.find((s) => s.tower?.index === r.i)!.tower!.items, y0 = grown(r.t), p = f.pools; if (r.t > 0.05 && r.t < 0.97) this.push(p, "hoist", hoist, w.x, w.y + Math.min(TOP - 5, y0) + 0.4, w.z, sec * 0.5, false, 1, sec * 2);
    for (let k = 0; k < PARTS; k++) { const go = 0.08 + (k / PARTS) * 0.74, u = (r.t - go) / FLY; if (u >= 1) continue; const a0 = k * 2.4, e = Math.max(0, u), h = grown(go + FLY), sm = e * e * (3 - 2 * e), a = a0 + sm * 2.4, R = 8.5 + (k % 4) * 0.9 + (2.6 - 8.5 - (k % 4) * 0.9) * Math.pow(sm, 2.2), gx = w.x + Math.cos(a) * R, gz = w.z + Math.sin(a) * R, y = (u <= 0 ? this.sim.groundAt(gx, gz) + 0.1 : w.y + 0.1 + h * sm) + Math.sin(e * Math.PI) * 2.2, s = 2.5 * (1 - 0.75 * Math.pow(e, 5)); M.compose(P.set(gx, y, gz), Q.setFromEuler(E.set(e * 5, a, e * 3)), S.set(s, s, s)); p.push(f.itemModel(ITEM_INDEX[need[k % need.length][0]]), false, M.elements, null, null); if (u > 0.93 && Math.random() < dt * 30) this.fx.emit("spark", gx, y, gz, 0, 1.2, 0, 1.2, 8); }
    if (r.t > 0.1 && r.t < 0.95 && Math.random() < dt * 14) { const a = Math.random() * TAU; this.fx.emit("dust", w.x + Math.cos(a) * 3.6, w.y + y0, w.z + Math.sin(a) * 3.6, 0, 0.3, 0, 0.8, 3); } void cam;
  }
  dispose() { this.beams[0].geometry.dispose(); this.bmat.dispose(); this.group.removeFromParent(); U.uLit.value.w = 0; }
}
const lampPost = (k: Kit) => { k.cyl(0.11, 0.08, 3.4, 0, 0, 0, { c: "#4c3828", r: 0.8 }); k.tube([[0, 3.3, 0], [0.1, 3.75, 0], [0.55, 3.8, 0], [0.7, 3.5, 0]], 0.04, { c: "#b08a4a", m: 0.85, r: 0.34 }); k.lantern(0.7, 3.45, 0, 1); k.turn([[0.3, 0], [0.24, 0.2], [0.14, 0.3]], 0, 0, 0, { c: "#a59f92", r: 0.9 }); };
