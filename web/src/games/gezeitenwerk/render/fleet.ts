// The fleet: during the finale it comes in from the sea; afterwards ships, lanterns and people stay at the start.
import * as THREE from "three";
import type { Sim } from "../sim/sim";
import { figure } from "./pilot";
import { C, Kit } from "./kit";
import type { Pools } from "./pool";
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), TAU = Math.PI * 2;
export const ship = (k: Kit) => { k.turn([[0.2, -9], [2.6, -7], [3.4, -1], [3, 5], [1.2, 9], [0.1, 10]], 0, 1.2, 0, { c: C.petrol, r: 0.5, rx: Math.PI / 2, sz: 0.62 }); k.box(5.4, 0.4, 13, 0, 2.6, -0.5, { c: C.wood, r: 0.8 }); k.box(3.4, 2.6, 4.4, 0, 3, -4, { c: C.ivory }); k.dome(1.9, 0, 5.6, -4, { c: C.coral, r: 0.5, sy: 0.7 }); for (const z of [-5, -3]) for (const x of [-1.75, 1.75]) k.port(0.42, x, 4.2, z, { ry: Math.sign(x) * Math.PI / 2 }); k.cyl(0.2, 0.12, 13, 0, 2.8, 1.5, { c: C.woodD }); k.move({ t: 5, at: [0, 9, 1.5], ax: [1, 0, 0], speed: 1, amp: 0.12 }, () => k.plate([[-4.2, 0], [4.2, 0], [3.2, 7.5], [-3.2, 7.5]], 0.1, 0, 5.6, 1.7, { c: C.canvas, r: 0.95 })); k.lantern(0, 16.6, 1.5, 1.6); k.lantern(0, 5.4, 6.8, 1.1); k.lantern(2.4, 4.6, -7, 0.9); k.lantern(-2.4, 4.6, -7, 0.9); for (let i = 0; i < 7; i++) k.lantern(-2.7, 3.9, -5 + i * 1.7, 0.4); for (let i = 0; i < 7; i++) k.lantern(2.7, 3.9, -5 + i * 1.7, 0.4); };
const party = (k: Kit) => { for (const x of [-7, 7]) k.cyl(0.14, 0.1, 5, x, 0, 0, { c: C.woodD }); for (let i = 0; i <= 8; i++) { const f = i / 8, x = -7 + 14 * f; k.lantern(x, 4.9 - Math.sin(f * Math.PI) * 1.3, 0, 0.55, [C.lamp, C.coral, C.algae][i % 3]); } };
export class Fleet {
  /** seconds since the finale began, −1: not there */ t = -1;
  constructor(private sim: Sim) {}
  private push(p: Pools, key: string, f: (k: Kit) => void, x: number, y: number, z: number, ry: number, s = 1, phase = 0, run = 1, roll = 0) { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, ry, roll, "YXZ")), S.set(s, s, s)); p.push(p.get(`fl:${key}`, (hi) => { const k = new Kit(hi); f(k); return k; }), false, M.elements, null, [1, 0.8, 0.5, 1], phase, run, 0, 0); }
  draw(p: Pools, cam: THREE.Vector3, sec: number) {
    if (this.t < 0 && !this.sim.g.prog.finale) return; const sea = Math.max(this.sim.tide.level, -2), n = 14, done = this.t < 0; for (let i = 0; i < n; i++) { const lane = (i % 5) - 2, row = Math.floor(i / 5), far = done ? 0 : Math.max(0, 1 - Math.max(0, this.t - i * 0.8) / 42), x = lane * 42 + Math.sin(i * 7) * 9 + 20, z = 1010 + row * 46 + far * 620, w = Math.sin(sec * 0.7 + i * 2); if (Math.hypot(x - cam.x, z - cam.z) > 2200) continue; if (this.sim.groundAt(x, z) > sea - 0.4 && done) continue; this.push(p, "ship", ship, x, sea - 0.8 + w * 0.25, z, Math.PI + Math.sin(i) * 0.2, 1.15 + (i % 3) * 0.2, sec + i, 1, w * 0.03); }
    if (!done || Math.hypot(cam.x - 12, cam.z - 680) > 260) return; for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.4, r = 26 + (i % 3) * 7, walk = i % 2 === 0, w = a + (walk ? Math.sin(sec * 0.06 + i) * 0.7 : 0), x = 12 + Math.cos(w) * r, z = 680 + Math.sin(w) * r; this.push(p, "crew", (k) => figure(k), x, this.sim.groundAt(x, z), z, walk ? -w + (Math.cos(sec * 0.06 + i) > 0 ? 0 : Math.PI) : -w - Math.PI / 2, 0.94 + (i % 4) * 0.04, sec * 4 + i, walk ? 0.6 : 0); } for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3, x = 12 + Math.cos(a) * 21, z = 680 + Math.sin(a) * 21; this.push(p, "party", party, x, this.sim.groundAt(x, z), z, -a + Math.PI / 2); }
  }
}
