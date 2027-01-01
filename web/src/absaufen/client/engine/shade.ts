// Shadows that cost almost nothing: long soft evening shadows of the whole town in one picture on the ground, and a dark spot under everybody's feet.
import * as THREE from "three";
import { MOAT } from "../../shared/lands";
import { CITY, CITY_HOUSES, TREES } from "../../shared/city";
import { HOUSES, type Level } from "../../shared/level";

/** The sun stands low over the sea: shadows fall to the north-east, across the streets. */
const SUN = { x: 0.62, z: -0.78, long: 0.85, most: 7.5 };
/** One picture for the whole town. It never changes, so it cannot flicker. */
export class TownShade {
  mesh: THREE.Mesh; private mat: THREE.MeshBasicMaterial; private tex: THREE.CanvasTexture;
  constructor(level: Level, rich: boolean, area: { x0: number; x1: number; z0: number; z1: number; sharp?: number } = { x0: -CITY.x, x1: CITY.x, z0: CITY.north, z1: CITY.south }, trees: readonly (readonly number[])[] = TREES) {
    const k = area.sharp ?? (rich ? 12 : 7), wide = area.x1 - area.x0, deep = area.z1 - area.z0, all = document.createElement("canvas"), one = document.createElement("canvas"); all.width = one.width = wide * k; all.height = one.height = deep * k;
    const g = all.getContext("2d")!, o = one.getContext("2d")!, X = (x: number) => (x - area.x0) * k, Z = (z: number) => (z - area.z0) * k; o.fillStyle = "#000";
    const boxes = level.walls.filter((w) => w.y0 < 0.3 && w.y1 > 0.25 && w.z1 <= area.z1 && w.x0 > area.x0 && w.x1 < area.x1 && w.z0 > area.z0 && !MOAT.some((m) => m[0] === w.x0 && m[2] === w.z0));
    const tall = new Map(boxes.map((w) => { const h = [...HOUSES, ...CITY_HOUSES].find((q) => w.x0 >= q.x0 - 0.01 && w.x1 <= q.x1 + 0.01 && w.z0 >= q.z0 - 0.01 && w.z1 <= q.z1 + 0.01); return [w, h ? ("top" in h ? h.top : h.h) : w.y1]; }));
    /** the ground a box covers, together with what lies `far` metres behind it */
    const drop = (x0: number, x1: number, z0: number, z1: number, far: number) => { const dx = SUN.x * far, dz = SUN.z * far; o.beginPath(); for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x1 + dx, z0 + dz], [x0 + dx, z0 + dz], [x0, z0]]) o.lineTo(X(x), Z(z)); o.closePath(); o.fill(); if (dx) { o.beginPath(); for (const [x, z] of [[x1, z1], [x1 + dx, z1 + dz], [x1 + dx, z0 + dz], [x1, z0]]) o.lineTo(X(x), Z(z)); o.closePath(); o.fill(); } };
    const layer = (alpha: number, draw: () => void) => { o.clearRect(0, 0, one.width, one.height); draw(); g.globalAlpha = alpha; g.drawImage(one, 0, 0); };
    const whole = [...HOUSES, ...CITY_HOUSES];
    for (let i = 0; i < 6; i++) layer(0.125, () => { const f = 0.76 + i * 0.07, out = (i - 3) * 0.045; for (const h of whole) drop(h.x0 - out, h.x1 + out, h.z0 - out, h.z1 + out, Math.min(SUN.most, ("top" in h ? h.top : h.h) * SUN.long) * f); for (const w of boxes) drop(w.x0 - out, w.x1 + out, w.z0 - out, w.z1 + out, Math.min(SUN.most, tall.get(w)! * SUN.long) * f); for (const [x, z] of trees) for (const [far, r] of [[2.6, 1.35], [3.4, 1.15]]) { o.beginPath(); o.ellipse(X(x + SUN.x * far), Z(z + SUN.z * far), (r + out * 3) * k, (r * 0.85 + out * 3) * k, 0, 0, 7); o.fill(); } });
    for (const [out, a] of [[0.5, 0.1], [0.32, 0.12], [0.18, 0.14], [0.08, 0.15]]) layer(a, () => { for (const w of [...whole, ...boxes]) o.fillRect(X(w.x0 - out), Z(w.z0 - out), (w.x1 - w.x0 + out * 2) * k, (w.z1 - w.z0 + out * 2) * k); }); // where things touch the ground
    for (const h of whole) g.clearRect(X(h.x0 + 0.25), Z(h.z0 + 0.25), (h.x1 - h.x0 - 0.5) * k, (h.z1 - h.z0 - 0.35) * k); // inside there is light
    this.tex = new THREE.CanvasTexture(all); this.tex.anisotropy = 4; this.mat = new THREE.MeshBasicMaterial({ map: this.tex, color: "#1B0F2E", transparent: true, depthWrite: false, fog: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2), this.mat); this.mesh.position.set((area.x0 + area.x1) / 2, 0.05 + (area.sharp ? 0.03 : 0), (area.z0 + area.z1) / 2); this.mesh.renderOrder = 2.5;
  }
  /** In the morning the light comes from everywhere. */
  update(dawn: number) { this.mat.opacity = 1 - dawn * 0.45; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose(); }
}

const MAX = 48;
/** A soft dark spot on the ground below everybody: nobody floats, and whoever jumps sees where the feet will land. */
export class Feet {
  mesh: THREE.InstancedMesh; private n = 0; private m = new THREE.Matrix4(); private tex: THREE.CanvasTexture;
  constructor() {
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!, r = g.createRadialGradient(32, 32, 3, 32, 32, 31); r.addColorStop(0, "rgba(0,0,0,.72)"); r.addColorStop(0.45, "rgba(0,0,0,.42)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); this.tex = new THREE.CanvasTexture(c);
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.tex, color: "#150C22", transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), MAX); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2.6;
  }
  start() { this.n = 0; }
  /** `ground`: height of the floor below; `y`: height of the feet. The higher somebody is, the smaller and paler the spot. */
  add(x: number, ground: number, y: number, z: number, size = 1.05, long = size) { const up = y - ground; if (this.n >= MAX || up < -0.4 || up > 4 || ground < -20) return; const k = 1 - Math.min(0.55, Math.max(0, up) * 0.2); this.mesh.setMatrixAt(this.n++, this.m.makeScale(size * k, 1, long * k).setPosition(x, ground + 0.062, z)); }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.tex.dispose(); this.mesh.dispose(); }
}
