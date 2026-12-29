// Icons are photographs of the 3D models: taken once, kept as small pictures.
import * as THREE from "three";
import { BUILDINGS } from "../data/buildings";
import { BUILD, isBuildLine } from "./shapes";
import { Kit } from "../render/kit";
import { showMaterial } from "../render/pool";
import { lineBody } from "../render/lines";
import { makeTrack } from "../sim/geom";
import { buildingModel, itemModel, tool, vehicleModel } from "../render/models";
import { FLORA } from "../render/flora";
import { item, ITEM_INDEX, ITEMS } from "../data/items";
const S = 96;
/** plain shape in the colour of the thing until its picture is taken */
const drawn = new Map<string, string>();
export function outline(key: string): string {
  const o = drawn.get(key); if (o) return o; const [t, id] = key.split(":"), it = t === "i" ? item(id) : null, d = t === "b" ? BUILD[id] : null, c = it?.color ?? "#efe4cf", a = it?.accent ?? "#b08a4a";
  const path = it ? (it.phase !== "solid" ? "M48 12C62 34 74 46 74 60a26 26 0 0 1-52 0C22 46 34 34 48 12z" : it.kind === "gear" ? "M22 70l34-34 8-18 16 16-18 8-34 34zM60 20" : "M16 36l32-16 32 16v28L48 80 16 64z") : d ? (d.kind === "belt" || d.kind === "pipe" || d.kind === "rail" || d.kind === "lift" ? "M8 62l64-34 16 8-64 34z" : d.w > d.h * 1.6 ? "M8 54l40-18 40 18v10L48 82 8 64z" : "M22 82V40l12-16h28l12 16v42z") : "M48 84C24 60 30 34 48 14c18 20 24 46 0 70z";
  const s = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path d="${path}" fill="${c}" fill-opacity=".55" stroke="${a}" stroke-width="3" stroke-linejoin="round"/></svg>`)}`; drawn.set(key, s); return s;
}
/** the model of a building, or a piece of a line */
export function kitOf(id: string, mat = 0): Kit { if (!isBuildLine(id)) return buildingModel(id, mat, true); const k = new Kit(), lift = BUILD[id].kind === "lift"; lineBody(k, id, lift ? makeTrack([0, 1, -1, 0, 5, 1], 0, 0, true) : makeTrack([-3, 1, -1.5, 3, 1, 1.5], 90, 90, false), () => 0); return k; }
export class Icons {
  private r: THREE.WebGLRenderer | null = null; private scene = new THREE.Scene(); private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400); private mat: THREE.ShaderMaterial; private done = new Map<string, string>(); private wait = new Map<string, HTMLImageElement[]>(); private mesh: THREE.Mesh; failed = false;
  constructor() {
    this.mat = showMaterial(); this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.mesh.frustumCulled = false; this.scene.add(this.mesh);
  }
  /** picture element that fills itself */
  img(key: string, c = "ic"): HTMLImageElement { const i = document.createElement("img"); i.className = c; i.alt = ""; i.draggable = false; const d = this.done.get(key); if (d) i.src = d; else { i.src = outline(key); const w = this.wait.get(key); if (w) w.push(i); else this.wait.set(key, [i]); } return i; }
  item(id: string, c?: string) { return this.img(`i:${id}`, c); } build(id: string, c?: string) { return this.img(`b:${id}`, c); }
  /** everything the menus can show, taken ahead of time so nothing pops in later */
  private ahead = [...BUILDINGS.filter((d) => !d.hidden).map((d) => `b:${d.id}`), ...ITEMS.map((i) => `i:${i.id}`)]; private rest = 0;
  get ready() { return this.ahead.length === 0; }
  /** takes a few pictures; call every frame. calm: nothing moves behind, so there is time to work ahead */
  work(ms = 4, calm = false) {
    if (this.failed) return; const t = performance.now(), take = (k: string, l: HTMLImageElement[]) => { try { const u = this.shoot(k); this.done.set(k, u); for (const i of l) i.src = u; } catch (e) { console.warn("icon", k, e); if (!this.r) this.failed = true; } };
    for (const [k, l] of this.wait) { this.wait.delete(k); take(k, l); if (performance.now() - t > ms) return; }
    if (!this.ahead.length || (!calm && this.rest-- > 0)) return; this.rest = 8; do { const k = this.ahead.shift()!; if (!this.done.has(k)) take(k, []); } while (calm && this.ahead.length && performance.now() - t < ms);
  }
  private open(w: number, h: number): THREE.WebGLRenderer { const r = (this.r ??= (() => { const q = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); q.outputColorSpace = THREE.LinearSRGBColorSpace; q.setClearColor(0, 0); return q; })()); if (r.domElement.width !== w || r.domElement.height !== h) r.setSize(w, h, false); return r; }
  /** draws a scene into a plain canvas, with the renderer the pictures use */
  paint(to: HTMLCanvasElement, scene: THREE.Scene, cam: THREE.Camera): boolean { if (this.failed) return false; try { const r = this.open(to.width, to.height); r.clear(); r.render(scene, cam); const x = to.getContext("2d")!; x.clearRect(0, 0, to.width, to.height); x.drawImage(r.domElement, 0, 0); return true; } catch (e) { console.warn("showpiece", e); this.failed = !this.r; return false; } }
  private shoot(key: string): string {
    this.open(S, S);
    const [t, id] = key.split(":"); let k: Kit; if (t === "i") { const g = item(id); if (g.kind === "gear") { k = new Kit(); tool(k, id); } else k = itemModel(id, true); } else if (t === "v") k = vehicleModel(id, true); else if (t === "p") { k = new Kit(); FLORA[id](k, 0); } else k = kitOf(id);
    const g = k.build(), b = g.boundingBox!, c = b.getCenter(new THREE.Vector3()), gear = t === "i" && item(id).kind === "gear"; const dir = gear ? new THREE.Vector3(1, 0.35, 0.5) : t === "i" ? new THREE.Vector3(0.7, 0.75, 1) : new THREE.Vector3(0.75, 0.55, 1); dir.normalize(); (this.mat.uniforms.eye.value as THREE.Vector3).copy(dir); this.cam.position.copy(c).addScaledVector(dir, 150); this.cam.up.set(0, 1, 0); this.cam.lookAt(c); this.cam.updateMatrixWorld(); const inv = this.cam.matrixWorldInverse, p = g.getAttribute("position"), v = new THREE.Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < p.count; i += 1) { v.fromBufferAttribute(p, i).applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const s = Math.max(x1 - x0, y1 - y0) / 2 * 1.06, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; this.cam.left = mx - s; this.cam.right = mx + s; this.cam.top = my + s; this.cam.bottom = my - s; this.cam.updateProjectionMatrix(); this.mesh.geometry.dispose(); this.mesh.geometry = g; const r = this.open(S, S); r.clear(); r.render(this.scene, this.cam); return r.domElement.toDataURL("image/png");
  }
  dispose() { this.r?.dispose(); this.r?.forceContextLoss(); this.mat.dispose(); this.mesh.geometry.dispose(); }
}
void ITEM_INDEX;
