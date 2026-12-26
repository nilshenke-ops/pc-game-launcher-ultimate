// The pilot: oilskin coat, sea boots, brass collar, lantern. Jointed limbs, every movement worked out from what the body does.
import * as THREE from "three";
import { C, Kit, type O } from "./kit";
import { makeSculpt } from "./pool";
/** colours of the oilskin */
export const COATS = ["#d8c9a6", "#1d5a63", "#5f7a50", "#7d3f3a", "#3b4a6b", "#8b8f8c"];
const H = Math.PI / 2, TAU = Math.PI * 2, THIGH = 0.42, SHIN = 0.475;
const brass: O = { c: C.brass, m: 0.85, r: 0.34 }, boot: O = { c: "#33291f", r: 0.42 }, trousers: O = { c: C.petrol, r: 0.82 }, skin: O = { c: "#b07a58", r: 0.62 }, leather: O = { c: C.woodD, r: 0.7 };
type Make = (k: Kit, coat: O, all?: O) => void;
/** every piece hangs from its joint at the origin */
export const PIECE: Record<string, Make> = {
  thigh: (k, _c, o) => k.turn([[0.075, -THIGH], [0.088, -0.22], [0.108, -0.02], [0.085, 0.06]], 0, 0, 0, o ?? trousers),
  shin: (k, _c, o) => { k.ball(0.078, 0, 0, 0, o ?? trousers); k.turn([[0.07, -0.43], [0.082, -0.36], [0.098, -0.2], [0.106, -0.07], [0.118, -0.06], [0.118, -0.02], [0.098, -0.015]], 0, 0, 0, o ?? boot); k.body(0.15, 0.13, 0.3, 0, -0.455, 0.055, { ...(o ?? boot), cut: 0.055 }); k.box(0.162, 0.03, 0.315, 0, -SHIN, 0.055, { ...(o ?? { c: "#15120f", r: 0.9 }), b: 0.01 }); },
  torso: (k, c, o) => {
    k.turn([[0.185, -0.07], [0.2, 0.05], [0.188, 0.2], [0.216, 0.4], [0.2, 0.5], [0.12, 0.57], [0.08, 0.61]], 0, 0, 0, { ...(o ?? c), sz: 0.76 }); k.turn([[0.292, 0.30], [0.285, 0.38], [0.236, 0.49], [0.12, 0.585]], 0, 0, 0, { ...(o ?? c), sz: 0.82, two: true }); k.ring(0.288, 0.011, 0, 0.302, 0, { ...(o ?? brass), sy: 0.82 });
    k.cyl(0.203, 0.203, 0.05, 0, 0.07, 0, { ...(o ?? leather), sz: 0.77 }); k.box(0.07, 0.065, 0.02, 0, 0.062, 0.157, { ...(o ?? brass), b: 0.008 }); for (const y of [0.17, 0.25, 0.0]) k.ball(0.016, 0.03, y, 0.152, { ...(o ?? brass), seg: 8 }); k.ring(0.105, 0.03, 0, 0.6, 0, o ?? brass); k.ring(0.088, 0.034, 0, 0.635, 0, o ?? { c: C.coral, m: 0, r: 0.92 });
    k.body(0.27, 0.35, 0.15, 0, 0.1, -0.225, { ...(o ?? { c: C.canvas, r: 0.9, g: 12 }), cut: 0.05 }); k.box(0.28, 0.1, 0.17, 0, 0.37, -0.225, { ...(o ?? leather), b: 0.03 }); k.geo(new THREE.CylinderGeometry(0.065, 0.065, 0.36, 12), 0, 0.53, -0.21, { ...(o ?? { c: "#7f8a63", r: 0.95 }), rz: H }); for (const x of [-0.12, 0.12]) k.ring(0.068, 0.009, x, 0.53, -0.21, { ...(o ?? leather), ry: H, rx: 0, m: 0 }); k.cyl(0.032, 0.032, 0.17, 0.165, 0.13, -0.23, o ?? { c: C.copper, m: 0.8, r: 0.35 });
  },
  tailL: (k, c, o) => tail(k, 1, o ?? c), tailR: (k, c, o) => tail(k, -1, o ?? c),
  upper: (k, c, o) => k.turn([[0.056, -0.29], [0.064, -0.15], [0.078, -0.01], [0.055, 0.055]], 0, 0, 0, o ?? c),
  fore: (k, c, o) => { k.ball(0.057, 0, 0, 0, o ?? c); k.turn([[0.07, -0.24], [0.072, -0.17], [0.058, -0.15], [0.057, 0]], 0, 0, 0, o ?? c); k.body(0.075, 0.12, 0.05, 0, -0.35, 0, { ...(o ?? leather), cut: 0.022 }); k.ball(0.022, 0, -0.27, 0.036, { ...(o ?? leather), sy: 1.7, seg: 8 }); },
  head: (k, c, o) => {
    k.cyl(0.055, 0.055, 0.09, 0, 0, 0, o ?? skin); k.ball(0.11, 0, 0.155, 0, { ...(o ?? skin), sy: 1.16, sz: 1.04 }); k.ball(0.021, 0, 0.145, 0.117, { ...(o ?? skin), sy: 1.25, seg: 8 }); for (const x of [-1, 1]) { k.ball(0.0145, 0.041 * x, 0.176, 0.102, { ...(o ?? { c: "#17201f", r: 0.1 }), seg: 8 }); k.box(0.036, 0.009, 0.012, 0.041 * x, 0.2, 0.106, { ...(o ?? { c: "#4a3424", r: 0.9 }), b: 0.003 }); k.ball(0.026, 0.108 * x, 0.15, 0, { ...(o ?? skin), sx: 0.4, seg: 8 }); } k.box(0.042, 0.008, 0.01, 0, 0.103, 0.107, { ...(o ?? { c: "#7c4a3c", r: 0.7 }), b: 0.003 });
    k.at(0, 0.205, -0.006, () => { k.turn([[0.128, -0.01], [0.13, 0.05], [0.105, 0.1], [0.05, 0.128], [0, 0.134]], 0, 0, 0, o ?? c); k.turn([[0.235, -0.062], [0.19, -0.02], [0.126, 0.012]], 0, 0, -0.018, { ...(o ?? c), sz: 1.16, two: true }); k.ring(0.133, 0.011, 0, 0.012, 0, o ?? leather); k.ball(0.02, 0, 0.045, 0.129, { ...(o ?? brass), sz: 0.5, seg: 10 }); }, 0, 1, -0.2);
  },
  helmet: (k, _c, o) => { k.ball(0.185, 0, 0.16, 0, o ?? brass); k.ring(0.15, 0.028, 0, 0.0, 0, o ?? brass); for (const [ry, r] of [[0, 0.088], [H, 0.06], [-H, 0.06]]) k.at(0, 0.165, 0, () => { k.geo(new THREE.CylinderGeometry(r, r, 0.03, 16), 0, 0, 0.176, { ...(o ?? { c: "#24434a", r: 0.05, m: 0.2 }), rx: H }); k.ring(r, 0.014, 0, 0, 0.19, { ...(o ?? brass), rx: 0 }); }, ry); k.cyl(0.03, 0.03, 0.06, 0, 0.33, -0.04, o ?? brass); },
  lantern: (k, _c, o) => { k.lantern(0, 0, 0, 0.42); k.ring(0.035, 0.006, 0, 0.02, 0, { ...(o ?? brass), rx: 0 }); },
};
function tail(k: Kit, s: number, o: O) { k.sheet((u, v) => { const a = u * Math.PI * s, r = 0.195 + v * 0.1 + Math.sin(u * 14) * 0.006 * v; return [Math.sin(a) * r, 0.02 - v * 0.4, Math.cos(a) * r * 0.8]; }, 12, 4, { ...o, two: true }); }
/** standing still in one piece, for statues and people in the distance; without `all` the limbs swing */
export function figure(k: Kit, all?: O, dye = COATS[0]) {
  const coat: O = { c: dye, r: 0.4 }, put = (n: string, x: number, y: number, z = 0) => k.at(x, y, z, () => PIECE[n](k, coat, all)), hip = THIGH + SHIN; for (const x of [-0.1, 0.1]) { const f = () => { put("thigh", x, hip); put("shin", x, hip - THIGH); }; if (all) f(); else k.move({ t: 3, at: [x, hip, 0], ax: [1, 0, 0], speed: 1, amp: 0.55 * Math.sign(x) }, f); } put("tailL", 0, hip); put("tailR", 0, hip); put("torso", 0, hip + 0.04); put("head", 0, hip + 0.64);
  for (const x of [-0.235, 0.235]) { const f = () => { put("upper", x, hip + 0.52); put("fore", x * 1.04, hip + 0.24); }; if (all) f(); else k.move({ t: 3, at: [x, hip + 0.52, 0], ax: [1, 0, 0], speed: 1, amp: -0.45 * Math.sign(x) }, f); }
}
export type PilotPose = "stand" | "swim" | "fly" | "glide" | "climb" | "zip" | "ride" | "tube" | "rope" | "mantle";
export interface Doing { pose: PilotPose; speed: number; /** metres walked */ walk: number; ground: boolean; vy: number; crouched: boolean; slide: number; /** 1 forward, −1 back */ fwd: number; t: number; y: number; /** 0…1 after a landing */ dip: number; lamp: boolean; swing: number }
/** joints: 0 root pitch, 1 lean, 2 twist, 3 head x, 4/5 thigh and knee left, 6/7 right, 8/9/10 arm x, arm z, elbow left, 11/12/13 right */
export function stance(d: Doing): number[] {
  const s = Math.sin, a = [0, 0.03 + s(d.t * 1.6) * 0.012, 0, 0, -0.03, 0.06, 0.03, 0.06, 0.04, 0.13, -0.22, 0.04, 0.13, -0.22];
  switch (d.pose) {
    case "swim": { const go = Math.min(1, d.speed / 2.4), w = d.t * 2.6, k = d.t * 7, pull = 0.5 + 0.5 * s(w); a[0] = 0.18 + 1.2 * go; a[3] = -0.75 * go; a[4] = s(k) * 0.38 - 0.1; a[6] = -s(k) * 0.38 - 0.1; a[5] = 0.25 + Math.max(0, -s(k)) * 0.45; a[7] = 0.25 + Math.max(0, s(k)) * 0.45; a[8] = a[11] = -(1.1 + 1.75 * go * (1 - pull) + 0.2 * s(w * 0.7)); a[9] = a[12] = 0.35 + 0.95 * pull; a[10] = a[13] = -0.25 - 0.7 * pull * go; return a; }
    case "climb": { const w = s(d.y * 2.7); a[1] = 0.12; a[2] = w * 0.12; a[3] = -0.35; a[8] = -2.35 - w * 0.5; a[11] = -2.35 + w * 0.5; a[9] = a[12] = 0.1; a[10] = -0.55 + w * 0.4; a[13] = -0.55 - w * 0.4; a[4] = -0.85 + w * 0.5; a[6] = -0.85 - w * 0.5; a[5] = 1.25 - w * 0.5; a[7] = 1.25 + w * 0.5; return a; }
    case "mantle": a[1] = 0.55; a[8] = a[11] = -1.35; a[9] = a[12] = 0.3; a[10] = a[13] = -0.7; a[4] = -1.5; a[5] = 1.7; a[6] = 0.1; a[7] = 0.5; return a;
    case "glide": case "zip": case "rope": case "tube": { const w = s(d.t * 2.2) * 0.09; a[0] = d.pose === "glide" ? 0.42 : d.pose === "rope" ? 0.3 : 0.08; a[8] = -2.95; a[11] = d.pose === "rope" ? -0.5 : -2.95; a[9] = a[12] = 0.16; a[10] = a[13] = -0.12; a[4] = 0.12 + w; a[6] = -0.28 - w; a[5] = 0.35; a[7] = 0.55; a[3] = -0.3; return a; }
    case "fly": { const g = Math.min(1, d.speed / 18); a[0] = g * 0.55; a[8] = a[11] = 0.35 * g; a[9] = a[12] = 0.45; a[4] = 0.05; a[6] = 0.2; a[5] = 0.3; a[7] = 0.5; a[3] = -0.4 * g; return a; }
  }
  if (d.slide > 0) { a[1] = -0.5; a[3] = 0.4; a[4] = -1.45; a[5] = 0.18; a[6] = -1.25; a[7] = 1.95; a[8] = 0.85; a[11] = -0.35; a[9] = 0.7; a[12] = 0.6; a[10] = a[13] = -0.4; return a; }
  if (!d.ground) { const up = Math.max(-1, Math.min(1, d.vy / 5)); a[1] = 0.12 + 0.1 * up; a[4] = -0.55 - 0.35 * up; a[5] = 0.75 + 0.35 * up; a[6] = -0.12 + 0.3 * up; a[7] = 0.55; a[8] = -0.35 - 0.35 * up; a[11] = 0.25 - 0.25 * up; a[9] = a[12] = 0.55 - 0.3 * up; a[10] = a[13] = -0.6; return a; }
  const go = Math.min(1, d.speed / 1.4), run = Math.max(0, Math.min(1, (d.speed - 5.2) / 2.6)), ph = ((d.walk * d.fwd) / (1.55 + 1.45 * run)) * TAU, A = (0.3 + 0.24 * Math.min(1, d.speed / 5) + 0.38 * run) * go, B = (0.75 + 0.85 * run) * go, w = s(ph), c = Math.cos(ph);
  a[4] = -A * w - 0.12 * run * go; a[6] = A * w - 0.12 * run * go; a[5] = 0.06 + B * Math.max(0, c) + 0.12 * go; a[7] = 0.06 + B * Math.max(0, -c) + 0.12 * go; a[8] = 0.04 + A * 0.95 * w; a[11] = 0.04 - A * 0.95 * w; a[10] = -0.22 - 0.35 * go - 0.85 * run; a[13] = a[10]; a[9] = a[12] = 0.13 + 0.06 * run; a[1] += 0.05 * go * d.fwd + 0.2 * run; a[2] = w * (0.09 + 0.1 * run) * go; if (d.crouched) { a[1] += 0.42; a[3] = -0.35; a[4] -= 0.95; a[6] -= 0.75; a[5] += 1.45; a[7] += 1.45; }
  if (d.dip > 0.01) { a[1] += 0.35 * d.dip; a[4] -= 0.75 * d.dip; a[6] -= 0.75 * d.dip; a[5] += 1.35 * d.dip; a[7] += 1.35 * d.dip; a[9] += 0.4 * d.dip; a[12] += 0.4 * d.dip; }
  if (d.lamp) { a[8] = -0.95 + w * 0.05; a[10] = -0.75; a[9] = 0.22; } if (d.swing > 0) { const q = s(d.swing * Math.PI); a[11] = -1.7 * q + a[11] * (1 - q); a[13] = -0.7; a[2] += 0.3 * q; } return a;
}
/** how far the hip is above the lower sole */
export const hipOf = (a: number[]) => Math.max(THIGH * Math.cos(a[4]) + SHIN * Math.cos(a[4] + a[5]), THIGH * Math.cos(a[6]) + SHIN * Math.cos(a[6] + a[7]));
const wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
export class Pilot {
  root = new THREE.Group(); private g: Record<string, THREE.Object3D> = {}; private mat = makeSculpt([], "me"); private a = stance({ pose: "stand", speed: 0, walk: 0, ground: true, vy: 0, crouched: false, slide: 0, fwd: 1, t: 0, y: 0, dip: 0, lamp: false, swing: 0 }); private meshes: THREE.Mesh[] = []; private t = 0; private yaw = 0; private hip = 0.89; private coat = -1; private fwd = 1;
  constructor(scene: THREE.Scene, coat = 0) {
    const G = (n: string, p: THREE.Object3D, x: number, y: number, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); p.add(o); this.g[n] = o; return o; }; this.root.rotation.order = "YXZ"; const hip = G("hip", this.root, 0, 0.89), t = G("torso", hip, 0, 0.04); G("head", t, 0, 0.6);
    for (const [s, x] of [["L", 1], ["R", -1]] as const) { G(`shin${s}`, G(`thigh${s}`, hip, x * 0.1, 0), 0, -THIGH); G(`tail${s}`, hip, 0, 0.02); const f = G(`fore${s}`, G(`upper${s}`, t, x * 0.235, 0.48), 0, -0.285); G(`hand${s}`, f, 0, -0.33); } G("belt", hip, 0.24, 0.02, 0.05); this.dress(coat); scene.add(this.root); this.root.visible = false;
  }
  /** new colour for the oilskin */
  dress(i: number) { i = i in COATS ? i : 0; if (i === this.coat) return; this.coat = i; for (const m of this.meshes) { m.removeFromParent(); m.geometry.dispose(); } this.meshes = []; const oil: O = { c: COATS[i], r: 0.4 }; for (const [n, p] of [["torso", "torso"], ["tailL", "tailL"], ["tailR", "tailR"], ["head", "head"], ["head", "helmet"], ["thighL", "thigh"], ["thighR", "thigh"], ["shinL", "shin"], ["shinR", "shin"], ["upperL", "upper"], ["upperR", "upper"], ["foreL", "fore"], ["foreR", "fore"], ["belt", "lantern"], ["handL", "lantern"]]) { const k = new Kit(true); PIECE[p](k, oil); const m = new THREE.Mesh(k.build(), this.mat); m.name = p; m.castShadow = m.receiveShadow = true; this.g[n].add(m); this.meshes.push(m); } }
  /** x, y, z: feet; view: where the player looks (0 is −z), pitch up positive */
  update(dt: number, p: { x: number; y: number; z: number }, d: Omit<Doing, "t" | "fwd">, vx: number, vz: number, view: number, pitch: number, helmet: boolean) {
    this.t += dt; const look = view + Math.PI, sp = Math.hypot(vx, vz), moving = sp > 0.7 && d.pose !== "climb"; let want = look; this.fwd = 1; if (moving && d.swing <= 0) { want = Math.atan2(vx, vz); if (Math.abs(wrap(want - look)) > 1.9) { want += Math.PI; this.fwd = -1; } } this.yaw += wrap(want - this.yaw) * Math.min(1, dt * 10);
    const q = stance({ ...d, t: this.t, fwd: this.fwd }), k = 1 - Math.exp(-dt * 16), a = this.a; for (let i = 0; i < a.length; i++) a[i] += (q[i] - a[i]) * k; const G = this.g, stand = d.ground && d.pose === "stand", hip = stand ? hipOf(a) : d.pose === "swim" ? 0.72 : 0.86; this.hip = stand ? hip : this.hip + (hip - this.hip) * k;
    this.root.position.set(p.x, p.y, p.z); this.root.rotation.set(0, this.yaw, 0); G.hip.position.y = this.hip; G.hip.rotation.x = a[0]; G.torso.rotation.set(a[1], a[2], 0); const turn = Math.max(-1.1, Math.min(1.1, wrap(look - this.yaw))); G.head.rotation.set(Math.max(-0.7, Math.min(0.6, a[3] - a[1] * 0.7 - pitch * 0.6)), turn + (sp < 0.2 && d.pose === "stand" ? Math.sin(this.t * 0.42) * 0.16 : 0), 0);
    for (const [s, i, j, z] of [["L", 4, 8, 1], ["R", 6, 11, -1]] as const) { G[`thigh${s}`].rotation.set(a[i], 0, 0.03 * z); G[`shin${s}`].rotation.x = a[i + 1]; G[`tail${s}`].rotation.x = a[i] * 0.55 - Math.min(0.35, sp * 0.03); G[`upper${s}`].rotation.set(a[j], 0, a[j + 1] * z); G[`fore${s}`].rotation.x = a[j + 2]; } G.handL.rotation.x = -(a[8] + a[10] + a[1] + a[0]);
    for (const m of this.meshes) { if (m.name === "head") m.visible = !helmet; else if (m.name === "helmet") m.visible = helmet; else if (m.name === "lantern") m.visible = (m.parent === G.handL) === d.lamp; }
  }
  dispose() { for (const m of this.meshes) m.geometry.dispose(); this.mat.dispose(); this.root.removeFromParent(); }
}
