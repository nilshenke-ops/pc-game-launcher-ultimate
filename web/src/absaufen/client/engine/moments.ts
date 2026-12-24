// The big moments: light on whoever is to blame, the red last minute, and small films of the best scenes of a round.
import * as THREE from "three";
import { setUi, ui } from "../store";

export type ClipKind = "loss" | "flight" | "win";
export interface Clip { kind: ClipKind; round: number; name: string; n: number; frames: HTMLCanvasElement[] }
type Where = () => { x: number; y: number; z: number } | null;
const W = 256, H = 144, FPS = 7, LONG = 3.2;

/** A cone of light from the ceiling. */
class Spot {
  root = new THREE.Group(); private at: Where | null = null; private until = 0; private from = 0; private cone: THREE.Mesh; private pool: THREE.Mesh;
  constructor() {
    const mat = (o: number) => new THREE.MeshBasicMaterial({ color: "#FFF1B8", transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
    this.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1.15, 7, 24, 1, true).translate(0, 3.5, 0), mat(0.2)); this.pool = new THREE.Mesh(new THREE.CircleGeometry(1.15, 28).rotateX(-Math.PI / 2).translate(0, 0.05, 0), mat(0.4)); this.root.add(this.cone, this.pool); this.root.visible = false;
  }
  on(at: Where, time: number, seconds: number) { this.at = at; this.from = time; this.until = time + seconds; }
  update(time: number) {
    const p = time < this.until ? this.at?.() : null; this.root.visible = !!p; if (!p) return;
    const k = Math.min(1, (time - this.from) * 5, (this.until - time) * 3), wob = (1 - Math.min(1, (time - this.from) * 1.4)) * 1.6; // it has to find the person first
    this.root.position.set(p.x + Math.sin(time * 9) * wob, p.y, p.z + Math.cos(time * 7) * wob); (this.cone.material as THREE.MeshBasicMaterial).opacity = 0.2 * k; (this.pool.material as THREE.MeshBasicMaterial).opacity = 0.4 * k;
  }
  dispose() { this.root.removeFromParent(); for (const m of [this.cone, this.pool]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}

interface Take { kind: ClipKind; name: string; n: number; at: Where; from: THREE.Vector3; angle: number; since: number; next: number; frames: HTMLCanvasElement[] }
export class Moments {
  private spot = new Spot(); private takes: Take[] = []; private cam = new THREE.PerspectiveCamera(56, W / H, 0.1, 90); private size = new THREE.Vector2();
  constructor(private scene: THREE.Scene) { scene.add(this.spot.root); }
  blame(at: Where, time: number, seconds = 3.2) { this.spot.on(at, time, seconds); }
  best(kind: ClipKind) { const c = ui().clips.find((x) => x.kind === kind && x.round === ui().state?.round); return c?.n ?? 0; }
  /** Begins to film, if this could become the best scene of its kind. */
  film(kind: ClipKind, name: string, n: number, at: Where, time: number) {
    const p = at(); if (!p || this.takes.length > 1 || this.takes.some((t) => t.kind === kind) || (kind !== "flight" && n <= this.best(kind))) return;
    this.takes.push({ kind, name, n, at, from: new THREE.Vector3(p.x, p.y, p.z), angle: Math.random() * 6.28, since: time, next: 0, frames: [] });
  }
  update(time: number) { this.spot.update(time); }
  /** Called right before the picture of the frame is drawn: the small picture is drawn first and copied. */
  shoot(gl: THREE.WebGLRenderer, time: number, show: (on: boolean) => void) {
    for (const t of this.takes.slice()) this.one(t, gl, time, show);
  }
  private one(t: Take, gl: THREE.WebGLRenderer, time: number, show: (on: boolean) => void) {
    const p = t.at();
    if (!p || time - t.since > LONG) { this.takes = this.takes.filter((x) => x !== t); if (t.kind === "flight" && t.n <= Math.max(2.5, this.best("flight"))) return; if (t.frames.length > 4) { const { kind, name, n, frames } = t, round = ui().state?.round ?? 0; setUi({ clips: [...ui().clips.filter((c) => c.kind !== kind && c.round === round), { kind, name, n, frames, round }] }); } return; }
    if (t.kind === "flight") t.n = Math.max(t.n, Math.hypot(p.x - t.from.x, p.z - t.from.z));
    if (time < t.next) return; t.next = time + 1 / FPS;
    const c = this.cam, a = t.angle + (time - t.since) * 0.25, r = t.kind === "flight" ? 4.6 : 3.4, look = t.kind === "flight" ? 0.6 : 1.1;
    c.position.set(Math.max(-19, Math.min(19, p.x + Math.sin(a) * r)), p.y + 2.1, Math.max(-14, Math.min(14, p.z + Math.cos(a) * r))); c.lookAt(p.x, p.y + look, p.z);
    gl.getSize(this.size); const ratio = gl.getPixelRatio(), w = Math.min(this.size.x, W / ratio), h = Math.min(this.size.y, H / ratio);
    gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true); show(true); gl.render(this.scene, c); show(false);
    const out = document.createElement("canvas"); out.width = W; out.height = H; const src = gl.domElement; out.getContext("2d")!.drawImage(src, 0, src.height - h * ratio, w * ratio, h * ratio, 0, 0, W, H); t.frames.push(out);
    gl.setScissorTest(false); gl.setViewport(0, 0, this.size.x, this.size.y);
  }
  get filming() { return this.takes.length > 0; }
  reset() { this.takes = []; }
  dispose() { this.takes = []; this.spot.dispose(); }
}
