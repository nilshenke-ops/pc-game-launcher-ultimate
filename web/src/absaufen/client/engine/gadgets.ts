// Every item does something you can see: it is drunk, thrown, wound up, put down … in front of everybody.
// Only pictures. What an item is worth is decided by the server alone.
import * as THREE from "three";
import { ITEMS, type ItemId, type PartId } from "../../shared/balance";
import type { Assets } from "./assets";
import type { Fx } from "./fx";
import { TextSprite, type SolidMaterial } from "./materials";
import { clamp01, ease } from "./tableview";

/** Where somebody stands and looks. `cam` only for your own eyes. */
export interface Stand { x: number; y: number; z: number; yaw: number; eye: number; cam?: THREE.Camera }
export type Who = () => Stand | null;
type V3 = THREE.Vector3;
export interface UseHow { /** the target */ to?: () => { x: number; y: number; z: number } | null; /** middle of the table */ table?: V3 | null; /** 1, or more with the amplifier */ amp?: number; /** a hand goes along with it */ hold?: (at: V3) => void }

const V = new THREE.Vector3(), Q = new THREE.Quaternion(), PI = Math.PI, sin = Math.sin;
const hop = (k: number) => sin(clamp01(k) * PI); // 0 → 1 → 0

class Act {
  root = new THREE.Group(); turn = new THREE.Group(); t = 0; private done = new Set<number>(); extra: THREE.Mesh[] = []; f!: Stand; start!: Stand; ground = 0;
  /** how long it lasts */ d = 0; private k = 1; private view = 1; held = false;
  constructor(public item: ItemId, geo: THREE.BufferGeometry, mat: THREE.Material, private size: number, public who: Who, public how: UseHow, public fx: Fx, public world: Gadgets) {
    if (!geo.boundingSphere) geo.computeBoundingSphere(); const c = geo.boundingSphere!, m = new THREE.Mesh(geo, mat); m.position.copy(c.center).negate(); m.castShadow = true;
    this.turn.add(m); this.turn.rotation.order = "YXZ"; this.root.add(this.turn);
  }
  scale(k: number) { this.k = k; }
  /** Your own things are close to the eye and therefore smaller. */
  settle() { const c = (this.turn.children[0] as THREE.Mesh).geometry.boundingSphere!; this.turn.scale.setScalar(Math.max(0.001, (this.size * this.k * this.view) / c.radius)); }
  /** In front of the face: right, up, forward. For your own eyes it follows the view. */
  face(r: number, u: number, f: number, rx = 0, ry = 0, rz = 0) {
    const s = this.f; this.held = true; this.view = s.cam ? 0.46 : 1;
    if (s.cam) { this.root.position.set(r, u, -f).applyQuaternion(s.cam.quaternion).add(s.cam.position); this.root.quaternion.copy(s.cam.quaternion); }
    else { const a = Math.sin(s.yaw), b = Math.cos(s.yaw); this.root.position.set(s.x - a * f + b * r, s.eye + u, s.z - b * f - a * r); this.root.rotation.set(0, s.yaw, 0); }
    this.turn.rotation.set(rx, ry + PI, rz); return this;
  }
  /** On or above the floor, where the person stood when it began. */
  floor(r: number, u: number, f: number, rx = 0, ry = 0, rz = 0) {
    this.view = 1; this.held = false;
    const s = this.start, a = Math.sin(s.yaw), b = Math.cos(s.yaw); this.root.position.set(s.x - a * f + b * r, s.y + u, s.z - b * f - a * r); this.root.rotation.set(0, s.yaw, 0); this.turn.rotation.set(rx, ry + PI, rz); return this;
  }
  at(x: number, y: number, z: number) { this.root.position.set(x, y, z); return this; }
  spin(rx: number, ry: number, rz: number) { this.turn.rotation.set(rx, ry, rz); }
  once(at: number, f: () => void) { if (this.t >= at && !this.done.has(at)) { this.done.add(at); f(); } }
  get p() { return this.root.position.clone(); }
  add(geo: THREE.BufferGeometry, color: string, opacity: number, glow = true) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); this.extra.push(m); this.world.root.add(m); return m; }
  dispose() { this.root.removeFromParent(); for (const m of this.extra) { m.removeFromParent(); m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
type Show = { size: number; dur: number; run: (a: Act, t: number, dt: number) => void };

const GOLD = "#FFD23F", MINT = "#7FE3D8";
/** to the mouth and away again: k = 0 hand, 1 mouth */
const mouth = (a: Act, k: number, tip: number) => a.face(0.2 - 0.2 * k, -0.3 + 0.12 * k, 0.55 - 0.2 * k, tip * k, 0, 0);

const SHOWS: Record<ItemId, Show> = {
  // a golden fish bone: rubbed, and the lost chips jump back out of the floor
  grate: { size: 0.34, dur: 2.2, run: (a, t) => { a.face(0.06 + sin(t * 22) * 0.07, -0.12 + 0.1 * ease(t), 0.62, 0.3, t * 5, sin(t * 22) * 0.4); a.scale(1 - ease(clamp01((t - 1.8) * 2.5))); if (t < 1.2 && Math.random() < 0.4) a.fx.burst(a.p, 1, GOLD, 1.4); a.once(1.1, () => a.fx.coins(a.p, 26)); a.once(1.4, () => a.fx.coins(a.p, 14)); } },
  // stands on the floor and drives a fountain up to the ceiling
  pump: { size: 0.62, dur: 4.2, run: (a, t) => { const k = clamp01(t * 3), beat = Math.abs(sin(t * 9)); a.floor(0, 0.55 * k + (1 - k) * 1.2 + beat * 0.07, 1.5, 0, 0.5, sin(t * 18) * 0.04); if (t > 0.4 && t < 3.6) for (let i = 0; i < 2; i++) a.fx.drop(V.copy(a.root.position).setY(a.root.position.y + 0.7).clone(), 8.5); a.once(0.45, () => a.fx.splash(a.p, 24)); a.scale(1 - ease(clamp01((t - 3.8) * 3))); } },
  // the insurance paper unrolls and a seal thumps onto it
  police: { size: 0.36, dur: 1.9, run: (a, t) => { a.face(0, -0.05 - hop((t - 0.6) * 5) * 0.05, 0.75, 0.15, 0, 0); a.scale(0.4 + 0.6 * ease(clamp01(t * 3)) - ease(clamp01((t - 1.5) * 3))); a.once(0.66, () => { a.fx.burst(a.p, 14, "#FF6B57", 2); a.world.halo(a.p, "#FF6B57"); }); } },
  // the double hook whirls over the head and catches a golden light
  hook: { size: 0.36, dur: 2, run: (a, t) => { const k = ease(clamp01(t * 2)); a.face(Math.cos(t * 12) * 0.32 * k, 0.12 * k + sin(t * 12) * 0.08, 0.9, 0, 0, t * 12); if (Math.random() < 0.5) a.fx.burst(a.p, 1, GOLD, 1); a.once(1.6, () => a.world.halo(a.p, GOLD)); a.scale(1 - ease(clamp01((t - 1.7) * 4))); } },
  // a padlock as big as a wardrobe drops from the ceiling and snaps shut
  lock: { size: 1.25, dur: 3, run: (a, t) => { const fall = clamp01(t * 1.9), y = 6 - 4.4 * fall * fall + hop((t - 0.53) * 4) * 0.3; a.floor(0, y, 4.2, 0, 0, sin(Math.max(0, t - 0.5) * 24) * 0.12 * Math.max(0, 1 - (t - 0.5))); a.once(0.53, () => { a.world.thud = 0.6; a.fx.burst(a.p, 24, GOLD, 4); a.world.halo(a.p, GOLD); }); a.scale(1 - ease(clamp01((t - 2.6) * 3))); } },
  whistle: { size: 0.13, dur: 1.5, run: (a, t) => { mouth(a, ease(clamp01(t * 4)) - ease(clamp01((t - 1.2) * 4)), 0.1); for (const x of [0.3, 0.55, 0.8]) a.once(x, () => a.world.halo(a.p.setY(a.f.eye), "#FFFFFF")); if (t > 0.3 && t < 1.1 && Math.random() < 0.5) a.fx.burst(a.p, 1, "#FFFFFF", 2.6); } },
  // stays at the mouth as long as it works; sound rings run away from it
  megaphone: { size: 0.3, dur: ITEMS.megaphoneSeconds, run: (a, t) => { const k = ease(clamp01(t * 3)) - ease(clamp01((t - a.d + 0.4) * 3)); a.face(0.16 - (a.f.cam ? 0 : 0.14) * k, -0.24 + 0.08 * k, 0.5, 0, 0, 0); if (Math.floor(t * 1.4) !== Math.floor((t - 0.02) * 1.4)) a.fx.burst(a.p, 3, "#FFF1B8", 2.2); } },
  // the suction glove shoots out on its spring, grabs and comes back
  glove: { size: 0.34, dur: 1, run: (a, t) => {
    const to = a.how.to?.(), k = hop(t); a.face(0.15, -0.2, 0.5); const from = a.p; if (to) V.set(to.x, to.y + 1, to.z); else V.set(-Math.sin(a.f.yaw), 0.1, -Math.cos(a.f.yaw)).multiplyScalar(ITEMS.gloveRange * 0.7).add(from);
    const line = a.extra[0] ?? a.add(new THREE.CylinderGeometry(0.035, 0.035, 1, 8).translate(0, 0.5, 0), "#FF9A8A", 0.95, false), end = from.clone().lerp(V, k), d = end.clone().sub(from), n = d.length() || 1; a.root.position.copy(end); line.position.copy(from); line.scale.set(1, n, 1); line.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / n)); a.once(0.48, () => a.fx.burst(a.p, 12, "#FF9A8A", 2)); } },
  // lead boots stamp on the floor
  boots: { size: 0.36, dur: 1.6, run: (a, t) => { const s = Math.abs(sin(t * 7)); a.floor(0.02, 0.28 + s * 0.35 * (1 - t / 1.6), 0.75, 0, 0, sin(t * 7) * 0.12); for (const x of [0.45, 0.9, 1.35]) a.once(x, () => { a.world.thud = 0.22; a.fx.puff(a.p.setY(a.start.y + 0.1), 0.7, 0.6, "#D9CDB4"); }); a.scale(1 - ease(clamp01((t - 1.35) * 5))); } },
  // the diving bell sinks over the table and keeps a dome of air around it
  bell: { size: 0.85, dur: ITEMS.bellSeconds, run: (a, t) => { const at = a.how.table; if (!at) { a.floor(0, 1, 1.4); return; } const k = ease(clamp01(t * 1.2)); a.at(at.x, at.y + 5.2 - 2.4 * k + sin(t * 1.4) * 0.05, at.z); const dome = a.extra[0] ?? a.add(new THREE.SphereGeometry(1, 28, 14), "#BFF7FF", 0.17); dome.position.set(at.x, at.y - 1, at.z); dome.scale.set(2.7 * k, 3 * k, 2.4 * k); if (Math.random() < 0.12) a.fx.bubble(V.set(at.x + (Math.random() - 0.5) * 4, at.y - 0.6, at.z + (Math.random() - 0.5) * 3).clone()); const end = clamp01((t - a.d + 0.6) * 2); dome.scale.multiplyScalar(1 - end); a.scale(1 - end); } },
  // the bubble leaves the ring, swells and swallows the friend
  bubble: { size: 0.3, dur: ITEMS.bubbleSeconds, run: (a, t) => { a.face(0.18, -0.24, 0.5, 0, 0, sin(t * 6) * 0.2); a.scale(1 - ease(clamp01((t - 1) * 3))); const from = a.p, to = a.how.to?.(), ball = a.extra[0] ?? a.add(new THREE.SphereGeometry(1, 24, 16), "#CFF3FF", 0.2, false), k = ease(clamp01(t * 1.6)); if (to) ball.position.lerpVectors(from, V.set(to.x, to.y + 0.95, to.z), k); ball.scale.setScalar((0.1 + 1.15 * k) * (1 + sin(t * 5) * 0.03) * (t > a.d - 0.12 ? 0 : 1)); a.once(a.d - 0.12, () => a.fx.burst(ball.position.clone(), 26, "#D7F6FF", 3)); } },
  // hat on, chest out, everybody salutes
  hat: { size: 0.34, dur: 2.4, run: (a, t) => { const k = ease(clamp01(t * 2.4)), tip = hop((t - 1) * 1.2); a.face(0.2 * (1 - k), a.f.cam ? -0.3 + 0.62 * k : -0.2 + 0.72 * k + tip * 0.12, a.f.cam ? 0.75 : 0.5 * (1 - k), tip * 0.3, 0, 0); a.once(0.5, () => a.fx.burst(a.p, 16, GOLD, 2.4)); a.scale(1 - ease(clamp01((t - 2.1) * 4))); } },
  // flipped like a coin; the result follows from the server's fanfare or groan
  tooth: { size: 0.3, dur: 1.5, run: (a, t) => { const k = clamp01(t / 1.1); a.floor(0, 1.25 + hop(k) * 2.1, 1.3, t * 17, 0, 0); if (Math.random() < 0.4) a.fx.burst(a.p, 1, "#FFFFFF", 1); a.once(1.1, () => a.fx.burst(a.p, 18, "#FFFFFF", 2.4)); a.scale(1 - ease(clamp01((t - 1.2) * 4))); } },
  // opens and throws a beam of gold out
  oyster: { size: 0.34, dur: 2.2, run: (a, t) => { a.face(0, -0.16, 0.75, -0.25, sin(t * 2) * 0.2, 0); const b = a.extra[0] ?? a.add(new THREE.ConeGeometry(0.9, 3.2, 20, 1, true).rotateX(PI).translate(0, 1.6, 0), "#FFE27A", 0.35), k = hop((t - 0.3) / 1.8); b.position.copy(a.root.position); b.scale.set(k, k, k); b.rotation.y = t * 2; if (t > 0.4 && Math.random() < 0.6) a.fx.burst(a.p, 1, GOLD, 2.4); a.scale(1 - ease(clamp01((t - 1.9) * 4))); } },
  crate: { size: 0.4, dur: 0.7, run: (a, t) => { a.face(0, -0.2, 0.8, 0, 0, sin(t * 40) * 0.2); a.once(0.5, () => { a.fx.burst(a.p, 26, "#B98148", 3.4); a.fx.puff(a.p, 0.8, 0.8, "#E8D7B4"); }); a.scale(t > 0.5 ? 0 : 1); } },
  // held against the console: sparks jump over and the limit shoots up
  eel: { size: 0.42, dur: 1.7, run: (a, t) => { const at = a.how.table; a.face(0.1, -0.2, 0.55, 0, sin(t * 40) * 0.2, 0.2); const from = a.p; if (at) { a.root.position.lerpVectors(from, V.set(at.x, at.y + 0.2, at.z + 0.6), hop(t / 1.7) * 0.8); if (t > 0.35 && t < 1.3) for (let i = 0; i < 2; i++) a.fx.burst(V.set(at.x + (Math.random() - 0.5) * 1.6, at.y + Math.random() * 0.7, at.z + 0.4).clone(), 2, Math.random() < 0.5 ? "#FFF38A" : "#8FE9FF", 3.6); } a.scale(1 - ease(clamp01((t - 1.45) * 5))); } },
  // drunk to the last drop; then hiccups that let bubbles out of the helmet
  fizz: { size: 0.22, dur: ITEMS.fizzSeconds, run: (a, t) => { const k = ease(clamp01(t * 3)) - ease(clamp01((t - 1.7) * 3)); mouth(a, k, -1.9); if (t > 2) a.scale(0); a.once(2, () => a.fx.burst(a.p, 10, "#FF9CC4", 2)); const n = Math.floor(t / 3.7); if (n > 0 && t - n * 3.7 < 0.25) { a.world.hiccup = Math.max(a.world.hiccup, a.f.cam ? 0.25 - (t - n * 3.7) : 0); for (let i = 0; i < 2; i++) a.fx.bubble(V.set(a.f.x - Math.sin(a.f.yaw) * 0.4, a.f.eye - 0.05, a.f.z - Math.cos(a.f.yaw) * 0.4).clone()); } } },
  // the line flies to the friend; the piece of the suit follows as its own picture
  harpoon: { size: 0.5, dur: 1.2, run: (a, t) => { a.face(0.12, -0.24, 0.6, 0, PI / 2, 0); const from = a.p, to = a.how.to?.(), line = a.extra[0] ?? a.add(new THREE.CylinderGeometry(0.02, 0.02, 1, 6).translate(0, 0.5, 0), "#F6E7C8", 1, false); if (to) { const d = V.set(to.x, to.y + 1, to.z).sub(from), n = d.length() || 1; line.position.copy(from); line.scale.set(1, n * hop(t / 1.1), 1); line.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / n)); } else line.visible = false; a.once(0.5, () => { if (to) a.fx.burst(new THREE.Vector3(to.x, to.y + 1, to.z), 14, "#F6E7C8", 2.4); }); } },
  // up to the eye; the finder frame around the view is drawn by the display
  camera: { size: 0.2, dur: ITEMS.cameraSeconds, run: (a, t) => { const k = ease(clamp01(t * 3)) - ease(clamp01((t - a.d + 0.4) * 3)); if (a.f.cam) { a.face(0.18, -0.28, 0.5); a.scale(1 - k); } else a.face(0.2 * (1 - k), -0.25 + 0.25 * k, 0.34); } },
  mic: { size: 0.16, dur: 1, run: (a, t) => { mouth(a, ease(clamp01(t * 3)), 0.4); a.once(0.4, () => a.world.halo(a.p, "#FFD98A")); a.scale(1 - ease(clamp01((t - 0.8) * 5))); } },
  // turned over, bigger than a person; meanwhile the whole hall runs backwards
  hourglass: { size: 1.15, dur: 3.2, run: (a, t) => { a.floor(0, 1.5, 3.4, 0, 0, PI * ease(clamp01((t - 0.4) / 1.1))); a.scale(ease(clamp01(t * 3)) - ease(clamp01((t - 2.8) * 3))); a.once(0.4, () => a.world.halo(a.p, MINT)); if (t > 0.5 && t < 2.6 && Math.random() < 0.7) a.fx.burst(a.p, 1, "#FFE9A8", 2); a.world.shift = -26 * hop((t - 0.4) / 2.5) ** 2; a.once(2.95, () => { a.world.shift = 0; }); } },
  // put down on the floor, where she stands and sings
  figure: { size: 0.62, dur: ITEMS.figureSeconds, run: (a, t) => { const fall = clamp01(t * 3); a.floor(0, 0.62 + (1 - fall * fall) * 1.6 + Math.abs(sin(t * 5.2)) * 0.05, 1.6, 0, PI + sin(t * 2.6) * 0.2, sin(t * 5.2) * 0.06); a.once(0.33, () => { a.world.thud = 0.3; a.world.halo(a.p, MINT); a.fx.puff(a.p.setY(a.start.y + 0.1), 0.9, 0.5, "#D9CDB4"); }); if (Math.random() < 0.12) a.fx.burst(a.p.setY(a.start.y + 1.6), 1, MINT, 1.6); a.scale(1 - ease(clamp01((t - a.d + 0.5) * 2.4))); } },
  // a full swing from the shoulder, with stars where it lands
  paddle: { size: 0.66, dur: 0.6, run: (a, t) => { const k = t / 0.6, wind = hop(k * 2.4) * (k < 0.42 ? 1 : 0), hit = ease(clamp01((k - 0.36) * 3)); a.face(0.5 + wind * 0.25 - hit * 0.95, -0.12 + wind * 0.22 - hop(hit) * 0.05, 0.62, -0.3, 0, -0.5 - wind * 0.9 + hit * 2.3); a.once(0.32, () => a.fx.burst(a.p, 5, "#FFFFFF", 2)); } },
  jelly: { size: 0.3, dur: 1.4, run: (a, t) => { a.face(0.1, -0.2 + t * 0.35, 0.7, 0, t * 4, 0); if (Math.random() < 0.4) a.fx.bubble(a.p); a.scale(1 - ease(clamp01((t - 1.1) * 4))); } },
  rat: { size: 0.24, dur: 1.2, run: (a, t) => { a.floor(0.2, 1.2 - 1.05 * clamp01(t * 2) ** 2 + Math.abs(sin(t * 14)) * 0.1, 0.8 - 0.5 * t, 0, 0, 0); a.once(0.5, () => a.fx.puff(a.p, 0.4, 0.4, "#D9CDB4")); a.scale(1 - ease(clamp01((t - 1) * 5))); } },
};
const LONG: ItemId[] = ["megaphone", "bell", "bubble", "fizz", "camera", "figure"];
const UP = new THREE.Vector3(0, 1, 0);

export class Gadgets {
  root = new THREE.Group(); private acts: Act[] = [];
  /** seconds by which the guests see another time (the hourglass) */ shift = 0;
  /** shaking for this frame */ thud = 0; hiccup = 0;
  private flying: { m: THREE.Object3D; v: V3; spin: V3; until: number }[] = []; private glass = new THREE.MeshStandardMaterial({ color: "#FFC53A", metalness: 0.4, roughness: 0.4 });
  constructor(scene: THREE.Scene, private assets: Assets, private mat: SolidMaterial, private fx: Fx) { scene.add(this.root); }
  use(item: ItemId, who: Who, how: UseHow) {
    const s = SHOWS[item], f = who(); if (!s || !f || !this.assets.has(`i_${item}`)) return;
    const a = new Act(item, this.assets.geometry(`i_${item}`), this.mat, s.size, who, how, this.fx, this); a.f = f; a.start = { ...f }; a.d = s.dur * (LONG.includes(item) ? how.amp ?? 1 : 1); s.run(a, 0, 0); a.settle(); this.root.add(a.root); this.acts.push(a); if (this.acts.length > 12) this.acts.shift()!.dispose();
  }
  private halos: { m: THREE.Mesh; t: number; size: number }[] = []; private haloGeo = new THREE.TorusGeometry(1, 0.05, 6, 40);
  /** A thin ring of light runs outwards. */
  halo(at: V3, color: string, size = 0.7) { const m = new THREE.Mesh(this.haloGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, fog: false })); m.position.copy(at); this.root.add(m); this.halos.push({ m, t: 0, size }); }
  private words: { t: TextSprite; until: number }[] = [];
  /** A short word rises above a place. */
  word(text: string, at: V3, time: number, color = "#FFE27A") { const t = new TextSprite({ size: 0.42, color }); t.set(text); t.position.copy(at); this.root.add(t); this.words.push({ t, until: time + 2.2 }); }
  /** A piece of a suit that was pawned flies away in an arc. */
  part(part: PartId, x: number, y: number, z: number, time: number) {
    const geo = part === "legs" ? this.assets.geometry("i_boots") : part === "eye" ? new THREE.TorusGeometry(0.2, 0.06, 8, 20) : new THREE.CapsuleGeometry(0.09, 0.22, 4, 10).rotateZ(PI / 2), m = new THREE.Mesh(geo, part === "legs" ? this.mat : this.glass); if (part === "legs") { geo.computeBoundingSphere(); m.scale.setScalar(0.4 / geo.boundingSphere!.radius); } else m.userData.own = true;
    m.position.set(x, y + (part === "legs" ? 0.5 : 1.45), z); this.root.add(m); this.flying.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 5, 6.5, (Math.random() - 0.5) * 5), spin: new THREE.Vector3(7, 4, 9), until: time + 2.2 });
  }
  /** The photo falls out of the camera. */
  photo(who: Who, time: number, color: string) {
    const f = who(); if (!f) return; const m = new THREE.Group(), a = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.01), new THREE.MeshBasicMaterial({ color: "#FFF8E6" })), b = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.26), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); a.userData.own = b.userData.own = true; b.position.set(0, 0.04, 0.008); m.add(a, b);
    m.position.set(f.x - Math.sin(f.yaw) * 0.7, f.eye - 0.1, f.z - Math.cos(f.yaw) * 0.7); this.root.add(m); this.flying.push({ m, v: new THREE.Vector3(-Math.sin(f.yaw) * 0.8, 1.4, -Math.cos(f.yaw) * 0.8), spin: new THREE.Vector3(1.6, 2.4, 1), until: time + 2.6 });
  }
  busy(item: ItemId, own: boolean) { return this.acts.some((a) => a.item === item && !!a.f.cam === own); }
  update(time: number, dt: number, cam: THREE.Camera) {
    this.hiccup = 0;
    for (const h of this.halos.slice()) { h.t += dt * 1.8; h.m.quaternion.copy(cam.quaternion); const near = Math.min(1, h.m.position.distanceTo(cam.position) / 2.5); h.m.scale.setScalar(Math.max(0.01, h.size * near * ease(clamp01(h.t)))); (h.m.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - h.t); if (h.t >= 1) { h.m.removeFromParent(); (h.m.material as THREE.Material).dispose(); this.halos.splice(this.halos.indexOf(h), 1); } }
    for (const a of this.acts.slice()) {
      const f = a.who(), s = SHOWS[a.item]; a.t += dt; if (f) a.f = f;
      if (!f || a.t > a.d) { if (a.item === "hourglass") this.shift = 0; a.dispose(); this.acts.splice(this.acts.indexOf(a), 1); continue; }
      s.run(a, a.t, dt); a.settle(); if (a.held && a.turn.scale.x > 0.01) a.how.hold?.(a.root.position);
    }
    for (const w of this.words.slice()) { const left = w.until - time; w.t.position.y += dt * 0.5; w.t.material.opacity = Math.min(1, left * 2); if (left <= 0) { w.t.removeFromParent(); w.t.dispose(); this.words.splice(this.words.indexOf(w), 1); } }
    for (const p of this.flying.slice()) {
      const light = p.m instanceof THREE.Group; p.v.y -= dt * (light ? 2.2 : 11); if (light && p.v.y < -0.5) { p.v.y = -0.5; p.v.x = Math.sin(time * 5) * 0.7; } p.m.position.addScaledVector(p.v, dt); Q.setFromEuler(new THREE.Euler(p.spin.x * dt, p.spin.y * dt, p.spin.z * dt)); p.m.quaternion.multiply(Q);
      if (time > p.until) { this.drop(p.m); this.flying.splice(this.flying.indexOf(p), 1); this.fx.burst(p.m.position.clone(), 6, "#FFF8E6", 1.6); }
    }
  }
  private drop(o: THREE.Object3D) { o.removeFromParent(); o.traverse((c) => { if (c.userData.own) { const m = c as THREE.Mesh; m.geometry.dispose(); if (m.material !== this.glass) (m.material as THREE.Material).dispose(); } }); }
  clear() { for (const a of this.acts) a.dispose(); this.acts = []; for (const p of this.flying) this.drop(p.m); this.flying = []; for (const w of this.words) { w.t.removeFromParent(); w.t.dispose(); } this.words = []; for (const h of this.halos) { h.m.removeFromParent(); (h.m.material as THREE.Material).dispose(); } this.halos = []; this.shift = this.thud = this.hiccup = 0; }
  dispose() { this.clear(); this.glass.dispose(); this.haloGeo.dispose(); this.root.removeFromParent(); }
}
