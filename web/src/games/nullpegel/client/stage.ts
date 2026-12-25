// The place where one looks at a thing: weapon, hands, figure or sprayed picture in the light of any map. Own small renderer, also makes the little pictures for the shelves.
import * as THREE from "three";
import { ready as poseWith } from "./actors";
import { picture, skyEnv, weaponReady } from "./assets";
import { emblemUrl } from "./emblems";
import { LOOKS } from "./looks";
import { character, figureFile, fileOf, fpArms, lookReady, plainWeapon, resonatorModel, weaponModel } from "./models";
import { knifeMove } from "./viewmodel";
import { swatch, tickSkins } from "./skins";
import { stormSky } from "./storm";
import { sprayPicture } from "./textures";
import type { Thing } from "./workshop";
import { packLook, readLook } from "../sim/look";
import type { WeaponId } from "../sim/data";
import type { MapId } from "../sim/map";

export type Show = { k: "weapon"; id: WeaponId; look: number; deco: string } | { k: "res"; deco: string } | { k: "hands"; side: 0 | 1; glove: number; patch: number } | { k: "figure"; side: 0 | 1; v: number; patch: number; id: WeaponId; look: number; deco: string } | { k: "spray"; e: number };
const needs = (s: Show): string[] => (s.k === "weapon" ? [fileOf(s.id, s.look), ...(s.deco && s.deco[0] !== "0" ? ["charms"] : [])] : s.k === "figure" ? [figureFile(s.side, s.v), fileOf(s.id, s.look)] : []);
const loaded = (s: Show) => needs(s).map((n) => ["d0", "d1", "b0", "b1"].includes(n) || weaponReady(n)).every(Boolean);
/** Builds the thing, centred, longest side 1 (figures: height 1.9 m, feet at the bottom). */
function build(s: Show): THREE.Group {
  const out = new THREE.Group(); let m: THREE.Object3D;
  if (s.k === "figure") { const r = character(s.side, s.v, s.patch); poseWith(r, s.id, s.look, s.deco); m = r.root; m.position.y = -0.92; out.add(m); out.scale.setScalar(0.6); out.userData.turn = Math.PI; return out; }
  if (s.k === "spray") { const wall = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.05), new THREE.MeshStandardMaterial({ map: picture("sky") ? wallTex() : null, color: 0xffffff, roughness: 0.95 })), p = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshStandardMaterial({ map: sprayPicture(s.e), transparent: true, roughness: 0.95 })); p.position.z = 0.004; out.add(wall, p); out.userData.own = true; return out; }
  if (s.k === "hands") { const a = fpArms(s.side, s.glove, s.patch); a.left.position.x = -0.1; a.right.position.x = 0.1; m = new THREE.Group(); m.add(a.left, a.right); }
  else if (s.k === "res") m = resonatorModel(s.deco); else m = weaponModel(s.id, s.look, s.deco);
  const box = new THREE.Box3(); m.updateMatrixWorld(true); m.traverse((o) => { let q: THREE.Object3D | null = o; while (q && q.name !== "charm") q = q.parent; if ((o as THREE.Mesh).isMesh && !q) box.expandByObject(o); });
  const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()); m.position.sub(c); const g = new THREE.Group(); g.add(m); g.scale.setScalar((s.k === "hands" ? 0.62 : s.k === "res" ? 0.6 : s.id === "messer" ? 0.74 : 0.9) / Math.max(size.x, size.y, size.z)); if (s.k !== "hands") g.rotation.y = Math.PI / 2; else { g.rotation.set(0.5, Math.PI, 0); }
  if (s.k === "weapon" && s.id === "messer") { const t = new THREE.Group(); t.rotation.z = 1.02; t.add(g); out.add(t); } else out.add(g);
  return out;
}
let wt: THREE.CanvasTexture | null = null;
function wallTex() { if (wt) return wt; const c = document.createElement("canvas"); c.width = 512; c.height = 320; const x = c.getContext("2d")!; x.fillStyle = "#8d877c"; x.fillRect(0, 0, 512, 320); for (let r = 0; r < 16; r++) for (let i = -1; i < 9; i++) { const v = 128 + ((r * 37 + i * 61) % 34); x.fillStyle = `rgb(${v},${v * 0.72},${v * 0.58})`; x.fillRect(i * 64 + (r % 2 ? 32 : 0) + 1.5, r * 20 + 1.5, 61, 17); } for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${i % 2 ? 0 : 255},${i % 2 ? 0 : 240},${i % 2 ? 0 : 220},0.06)`; x.fillRect(Math.random() * 512, Math.random() * 320, 3, 2); } wt = new THREE.CanvasTexture(c); wt.colorSpace = THREE.SRGBColorSpace; return wt; }
const drop = (g: THREE.Object3D) => g.userData.own && g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); const t = m.material as THREE.MeshStandardMaterial; if (t.map && t.map !== wt) t.map.dispose(); t.dispose(); } });

/** Light of a map: its sky, the height and colour of its sun, always from the front left. */
class Light {
  sun = new THREE.DirectionalLight(0xffffff, 4); hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0.5); private rt: THREE.WebGLRenderTarget | null = null;
  constructor(private s: THREE.Scene, private r: THREE.WebGLRenderer) { const rim = new THREE.DirectionalLight(0xdfe8ff, 0.9); rim.position.set(2, 1.4, -2); s.add(this.sun, this.hemi, rim); }
  set(id: MapId, back: boolean) {
    const l = LOOKS[id], len = Math.hypot(...l.sun), up = l.sun[1] / len, flat = Math.sqrt(1 - up * up), dir = new THREE.Vector3(-0.55 * flat, up, 0.835 * flat); this.sun.position.copy(dir.multiplyScalar(5)); this.sun.color.set(l.sunColor); this.sun.intensity = l.sunPower; this.hemi.color.set(l.hemi[0]); this.hemi.groundColor.set(l.hemi[1]); this.hemi.intensity = l.hemi[2];
    this.rt?.dispose(); this.rt = null; const s = this.s; s.environmentIntensity = s.backgroundIntensity = l.ambient;
    if (l.storm) { const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), stormSky(l, true)), room = new THREE.Scene(); room.add(dome); const pm = new THREE.PMREMGenerator(this.r); this.rt = pm.fromScene(room, 0.02); s.environment = this.rt.texture; pm.dispose(); dome.geometry.dispose(); (dome.material as THREE.Material).dispose(); s.environmentRotation.set(0, 0, 0); }
    else { s.environment = skyEnv(l.sky ?? "sky"); const a = ((l.sky === "dusk" ? 0.607 : 0.595) - 0.5) * Math.PI * 2; s.environmentRotation.set(0, a - Math.atan2(dir.z, dir.x), 0); }
    s.background = back ? s.environment : null; s.backgroundBlurriness = 0.3; s.backgroundRotation.copy(s.environmentRotation);
  }
  dispose() { this.rt?.dispose(); }
}
const renderer = (cv: HTMLCanvasElement, keep = false) => { const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: keep }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.85; r.outputColorSpace = THREE.SRGBColorSpace; return r; };

export class Stage {
  private r: THREE.WebGLRenderer; private s = new THREE.Scene(); private c = new THREE.PerspectiveCamera(30, 1, 0.01, 30); private light: Light; private raf = 0; private last = 0;
  private slots = [new THREE.Group(), new THREE.Group()]; private want: (Show | null)[] = [null, null]; private built = ["", ""]; rot = 0.45; private vel = 0; private tilt = 0.06; private zoom = 1; private held = false; private still = 0; private showT = -9;
  constructor(private cv: HTMLCanvasElement) { this.r = renderer(cv); this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.light = new Light(this.s, this.r); this.s.add(...this.slots); this.c.position.z = 1.7; const loop = (t: number) => { this.raf = requestAnimationFrame(loop); this.frame(t / 1000); }; this.raf = requestAnimationFrame(loop); }
  map(id: MapId) { this.light.set(id, true); }
  show(a: Show, b: Show | null) { this.want = [a, b]; }
  /** Is everything to be shown there? */ get waiting() { return this.want.some((w) => w && !loaded(w)); }
  dispose() { cancelAnimationFrame(this.raf); for (const g of this.slots) for (const o of g.children) drop(o); this.light.dispose(); this.r.dispose(); }
  hold(on: boolean) { this.held = on; this.still = this.last; if (on) this.vel = 0; }
  turn(dx: number, dy: number) { this.vel = dx * 0.009; this.rot += this.vel; this.tilt = Math.max(-0.9, Math.min(0.9, this.tilt + dy * 0.006)); this.still = this.last; }
  scale(k: number) { this.zoom = Math.max(0.7, Math.min(3.2, this.zoom * k)); }
  /** Turns the side towards the viewer on which a sticker sits. */
  face(side: 0 | 1) { this.rot = side ? Math.PI : 0; this.tilt = 0; this.vel = 0; this.still = this.last + 60; }
  play() { this.showT = this.last; }
  /** Where on the weapon the pointer is: millimetres along and up, and the side. */
  pick(x: number, y: number): { z: number; y: number; side: 0 | 1 } | null {
    const b = this.cv.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2), this.c); const root = this.slots[0].children[0]; if (!root) return null;
    for (const h of ray.intersectObject(root, true)) { let q: THREE.Object3D | null = h.object; while (q && q.name !== "charm" && q.name !== "count") q = q.parent; const n = h.face?.normal; if (q || !n || Math.abs(n.x) < 0.3) continue; const p = h.object.worldToLocal(h.point.clone()); return { z: Math.round(p.z * 1000), y: Math.round(p.y * 1000), side: n.x > 0 ? 1 : 0 }; }
    return null;
  }
  private frame(t: number) {
    const dt = Math.min(0.05, t - this.last); this.last = t; const cv = this.cv, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || document.hidden) return; const px = this.r.getPixelRatio(); if (cv.width !== Math.floor(w * px) || cv.height !== Math.floor(h * px)) { this.r.setSize(w, h, false); this.c.aspect = w / h; this.c.updateProjectionMatrix(); }
    this.want.forEach((s, i) => { const key = s ? JSON.stringify(s) : ""; if (key === this.built[i] || (s && !loaded(s))) return; const g = this.slots[i]; for (const o of [...g.children]) { drop(o); g.remove(o); } if (s) g.add(build(s)); this.built[i] = key; });
    if (!this.held) { this.vel *= Math.exp(-dt * 4); this.rot += this.vel; if (t - this.still > 2.5) this.rot += dt * 0.22; }
    const two = !!this.want[1], a = this.want[0], fig = a?.k === "figure", flat = a?.k === "spray", fit = Math.min(1.3, Math.max(0.42, 0.92 * this.c.aspect)) * this.zoom;
    this.slots.forEach((g, i) => { g.rotation.set(flat ? 0 : this.tilt, (flat ? Math.sin(this.rot) * 0.5 : this.rot) + (g.children[0]?.userData.turn ?? 0), 0); const side = two && fig; g.position.set(side ? (i ? 0.33 : -0.33) : 0, two && !side ? (i ? -0.24 : 0.2) : 0, 0); g.scale.setScalar(fig ? Math.min(0.74, 0.9 * this.c.aspect * (two ? 0.55 : 1)) * this.zoom : fit * (two ? 0.72 : 1)); this.hang(g); if (a?.k === "weapon" && a.id === "messer") this.knife(g, readLook((this.want[i] as Extract<Show, { k: "weapon" }> | null)?.look ?? 0).form, t); });
    tickSkins(t); this.r.render(this.s, this.c);
  }
  private knife(g: THREE.Group, form: number, t: number) { const m = g.children[0]?.children[0]?.children[0]?.children[0]; if (!m) return; const k = (t - this.showT) / 2.4, on = k >= 0 && k < 1, mv = knifeMove(form, 9, on ? k : -1); m.quaternion.copy(mv.turn); const o = m.getObjectByName("mag"), c = m.getObjectByName("pivot")?.position; if (o && c) { o.rotation.x = mv.fan * Math.PI * 2; o.position.copy(c).sub(c.clone().applyEuler(o.rotation)); } }
  private q = new THREE.Quaternion(); private down = new THREE.Vector3();
  private hang(g: THREE.Group) { const c = g.getObjectByName("charm"); if (!c?.parent) return; g.updateWorldMatrix(true, true); c.parent.getWorldQuaternion(this.q).invert(); this.down.set(-this.vel * 6, -1, Math.sin(this.last * 1.7) * 0.03).normalize().applyQuaternion(this.q); if (this.down.x > 0.05) this.down.x = 0.05; c.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), this.down.normalize()); }
}

// ---------- little pictures ----------
const urls = new Map<string, string>(), queue: { t: Thing; done: ((u: string) => void)[] }[] = []; let busy = false, studio: { r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera; l: Light } | null = null, rest = 0;
/** Picture of a thing, at once if it was made before. */
export const thumbNow = (t: Thing) => urls.get(t.key);
export function thumb(t: Thing): Promise<string> { const u = urls.get(t.key); if (u) return Promise.resolve(u); return new Promise((ok) => { const q = queue.find((x) => x.t.key === t.key); if (q) q.done.push(ok); else queue.push({ t, done: [ok] }); if (!busy) void work(); }); }
/** What is no longer on the screen need not be made. */
export function thumbDrop(t: Thing) { const i = queue.findIndex((x) => x.t.key === t.key); if (i >= 0) queue.splice(i, 1); }
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
async function work() {
  busy = true; window.clearTimeout(rest);
  while (queue.length) { const j = queue[0]; let u = ""; try { u = await make(j.t); } catch (e) { console.warn("Nullpegel:", e); } const i = queue.indexOf(j); if (i >= 0) queue.splice(i, 1); if (u) urls.set(j.t.key, u); for (const d of j.done) d(u); await wait(0); }
  busy = false; rest = window.setTimeout(() => { if (!busy) { studio?.l.dispose(); studio?.r.dispose(); studio = null; } }, 15000);
}
async function make(t: Thing): Promise<string> {
  if (t.kind === "finish") return swatch(t.id); if (t.kind === "motif") return emblemUrl(t.id); if (t.kind === "music") return "";
  const show: Show = t.kind === "knife" ? { k: "weapon", id: "messer", look: packLook({ form: t.id }), deco: "" } : t.kind === "glove" ? { k: "hands", side: 0, glove: t.id, patch: 0 } : t.kind === "figure" ? { k: "figure", side: t.side!, v: t.id % 5, patch: 0, id: t.side ? "brecher" : "lotse", look: 0, deco: "" } : { k: "weapon", id: "lotse", look: 0, deco: `${t.id},-1` };
  for (let i = 0; !loaded(show); i++) { if (i > 80) return ""; await wait(120); }
  if (!studio) { const s = new THREE.Scene(), r = renderer(document.createElement("canvas"), true); r.setSize(176, 132, false); const l = new Light(s, r); l.set("siel", false); studio = { s, r, l, c: new THREE.PerspectiveCamera(26, 4 / 3, 0.01, 20) }; }
  const { s, r, c } = studio; let g: THREE.Object3D;
  if (t.kind === "charm") { const w = plainWeapon("lotse", 0, `${t.id},-1`), ch = w.getObjectByName("charm")!; g = new THREE.Group(); ch.removeFromParent(); ch.position.set(0, 0, 0); g.add(ch); const b = new THREE.Box3().setFromObject(ch), z = b.getSize(new THREE.Vector3()), m = b.getCenter(new THREE.Vector3()); ch.position.sub(m); g.scale.setScalar(0.62 / Math.max(z.x, z.y, z.z)); g.rotation.y = 0.7; c.position.set(0, 0, 1.7); }
  else { g = build(show); g.rotation.y = t.kind === "knife" ? 0.3 : t.kind === "figure" ? Math.PI - 0.45 : 0.3; if (t.kind === "figure") g.position.y = -0.37; c.position.set(0, 0, t.kind === "figure" ? 1.05 : t.kind === "glove" ? 0.95 : 1.75); }
  s.add(g); r.setClearColor(0, 0); r.render(s, c); const u = r.domElement.toDataURL("image/webp", 0.86); s.remove(g); return u;
}
export const ready = (s: Show) => loaded(s) && (s.k !== "weapon" || lookReady(s.id, s.look));
