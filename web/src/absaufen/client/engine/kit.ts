// Models that are put together in code: a small box of building blocks and the things in the halls that no model file has.
import * as THREE from "three";
import { merge, primitive, type Part } from "./assets";
import { FEATURE_PROCS } from "./floorplan";
import { CROWN_PROCS } from "./crowns";
import { GROTTO_PROCS } from "./grotto";
import { CITY_PROCS } from "./city";
import { QUARTER } from "./quarter";

type Kind = "matte" | "brass" | "glow" | "tint" | "glass";
/** So many sides are enough for a ball of this size. */
const round = (r: number) => (r < 0.05 ? 7 : r < 0.1 ? 8 : r < 0.2 ? 11 : r < 0.3 ? 13 : 99);
/** Collects coloured shapes and joins them into one geometry (one draw call). */
export class Kit {
  private parts: Part[] = [];
  private base = new THREE.Matrix4();
  /** coarse = seen from far away: whatever is smaller than a hand span is left out */
  constructor(private coarse = false) {}
  /** seen from far away: the smallest thing that is still drawn */ least = 0.24;
  /** these houses stand with their backs to the edge of the world: nobody ever sees them from behind or from below */ edge = false;
  /** Everything added from here on stands there. */
  at = { x: 0, z: 0 }; turn = 0;
  to(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { this.at = { x, z }; this.turn = ry; this.base.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(s, s, s)); return this; }
  add(geo: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0, kind: Kind = "matte", rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    if (this.coarse) { geo.computeBoundingSphere(); if (geo.boundingSphere!.radius * Math.max(sx, sy, sz) < this.least) { geo.dispose(); return this; } }
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(sx, sy, sz));
    this.parts.push({ geo: primitive(geo, color, kind), matrix: m.premultiply(this.base) }); return this;
  }
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: string, kind: Kind = "matte", rx = 0, ry = 0, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (this.edge && !rx && !ry && !rz) g.setIndex(Array.from(g.index!.array).filter((_, i) => i < 18 || (i >= 24 && i < 30))); return this.add(g, color, x, y, z, kind, rx, ry, rz); }
  /** a box with soft edges */
  soft(w: number, h: number, d: number, x: number, y: number, z: number, color: string, r = 0.03, kind: Kind = "matte", rx = 0, ry = 0, rz = 0) { return this.add(this.coarse ? new THREE.BoxGeometry(w, h, d) : softBox(w, h, d, r), color, x, y, z, kind, rx, ry, rz); }
  cyl(rt: number, rb: number, h: number, x: number, y: number, z: number, color: string, kind: Kind = "matte", n = 14, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, this.coarse ? Math.min(n, 8) : n), color, x, y, z, kind, rx, ry, rz); }
  ball(r: number, x: number, y: number, z: number, color: string, kind: Kind = "matte", sx = 1, sy = 1, sz = 1, n = 14) { n = Math.min(n, round(r * Math.max(sx, sy, sz))); return this.add(new THREE.SphereGeometry(r, this.coarse ? Math.min(n, 7) : n, this.coarse ? 5 : Math.max(6, Math.round(n * 0.7))), color, x, y, z, kind, 0, 0, 0, sx, sy, sz); }
  ring(r: number, t: number, x: number, y: number, z: number, color: string, kind: Kind = "matte", rx = Math.PI / 2, ry = 0, rz = 0, arc = Math.PI * 2) { return this.add(new THREE.TorusGeometry(r, t, this.coarse ? 4 : t < 0.045 ? 5 : 6, this.coarse ? 10 : r < 0.12 ? 12 : r < 0.3 ? 16 : 20, arc), color, x, y, z, kind, rx, ry, rz); }
  /** any model geometry in the common vertex format */
  model(geo: THREE.BufferGeometry, x = 0, y = 0, z = 0, ry = 0, s = 1) { if (geo.index) this.parts.push({ geo, matrix: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, s, s)).premultiply(this.base) }); return this; }
  get empty() { return !this.parts.length; }
  done() { return merge(unfight(this.parts)); }
}
/** Two faces of different colour in the same plane flicker. As in the Blender scripts (common.py), the later part grows by a hair
 *  (1.2 mm a step), so that what was put on last lies on top. */
function unfight(parts: Part[]): Part[] {
  interface Side { f: number[]; lo: THREE.Vector3; hi: THREE.Vector3; col: number }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), one = new THREE.Matrix4();
  // a face is ten numbers: normal, distance, lowest and highest corner
  const sides = parts.map(({ geo, matrix }): Side => {
    const p = geo.getAttribute("position"), ix = geo.index!, m = matrix ?? one, k = m.determinant() < 0 ? -1 : 1, f: number[] = [], lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9), t = geo.getAttribute("aCol")?.array;
    if (ix.count <= 6000) for (let i = 0; i < ix.count; i += 3) {
      a.fromBufferAttribute(p, ix.getX(i)).applyMatrix4(m); b.fromBufferAttribute(p, ix.getX(i + 1)).applyMatrix4(m); c.fromBufferAttribute(p, ix.getX(i + 2)).applyMatrix4(m);
      n.copy(b).sub(a).cross(c.clone().sub(a)); if (n.length() < 1e-6) continue; n.normalize().multiplyScalar(k);
      const box = [Math.min(a.x, b.x, c.x), Math.min(a.y, b.y, c.y), Math.min(a.z, b.z, c.z), Math.max(a.x, b.x, c.x), Math.max(a.y, b.y, c.y), Math.max(a.z, b.z, c.z)];
      f.push(n.x, n.y, n.z, n.dot(a), ...box); lo.min(a).min(b).min(c); hi.max(a).max(b).max(c);
    }
    return { f, lo, hi, col: t ? (t[0] << 16) | (t[1] << 8) | t[2] : 0 };
  });
  const rank: number[] = [], same = (x: number[], y: number[]) => {
    for (let i = 0; i < x.length; i += 10) for (let j = 0; j < y.length; j += 10) {
      if (Math.abs(x[i + 3] - y[j + 3]) > 0.001 || x[i] * y[j] + x[i + 1] * y[j + 1] + x[i + 2] * y[j + 2] < 0.995) continue;
      let wide = 0, out = false; for (let k = 4; k < 7; k++) { const l = Math.min(x[i + k + 3], y[j + k + 3]) - Math.max(x[i + k], y[j + k]); if (l < -0.003) out = true; else if (l > 0.004) wide++; }
      if (!out && wide > 1) return true;
    }
    return false;
  };
  return parts.map((part, i) => {
    const s = sides[i]; let level = 0;
    for (let j = 0; j < i; j++) { const o = sides[j]; if (o.col !== s.col && rank[j] >= level && s.lo.x <= o.hi.x && s.hi.x >= o.lo.x && s.lo.y <= o.hi.y && s.hi.y >= o.lo.y && s.lo.z <= o.hi.z && s.hi.z >= o.lo.z && same(s.f, o.f)) level = rank[j] + 1; }
    rank.push(level); if (!level) return part;
    // every corner moves along all the faces that meet there, so that no gap opens between them
    const geo = part.geo.clone(), p = geo.getAttribute("position"), q = geo.getAttribute("normal"), m = part.matrix ?? one, corners = new Map<string, THREE.Vector3[]>(), key = (k: number) => `${Math.round(p.getX(k) * 2e3)},${Math.round(p.getY(k) * 2e3)},${Math.round(p.getZ(k) * 2e3)}`;
    for (let k = 0; k < p.count; k++) { const l = corners.get(key(k)) ?? []; corners.set(key(k), l); n.fromBufferAttribute(q, k); if (!l.some((x) => x.dot(n) > 0.8)) l.push(n.clone()); }
    const size = new THREE.Vector3().setFromMatrixScale(m), keys = Array.from({ length: p.count }, (_, k) => key(k)), to = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) { n.set(0, 0, 0); for (const x of corners.get(keys[k])!) n.add(x); n.multiplyScalar(0.0012 * level).divide(size); a.fromBufferAttribute(p, k).add(n).toArray(to, k * 3); }
    geo.setAttribute("position", new THREE.BufferAttribute(to, 3)); return { geo, matrix: m };
  });
}
export function softBox(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  const k = Math.min(r, w / 2.01, d / 2.01), s = new THREE.Shape(), x = w / 2 - k, z = d / 2 - k;
  s.absarc(x, z, k, 0, Math.PI / 2, false); s.absarc(-x, z, k, Math.PI / 2, Math.PI, false); s.absarc(-x, -z, k, Math.PI, Math.PI * 1.5, false); s.absarc(x, -z, k, Math.PI * 1.5, Math.PI * 2, false);
  // an edge of a few centimetres looks round with a single slope: 92 triangles instead of 324
  const fine = k > 0.055, b = Math.min(k, h / 2.01), g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b * 0.999, bevelThickness: b, bevelOffset: -b * 0.999, bevelSegments: fine ? 2 : 1, curveSegments: fine ? 3 : 1 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + b, 0); return indexed(g);
}
const indexed = (g: THREE.BufferGeometry) => { if (!g.index) g.setIndex([...Array(g.getAttribute("position").count).keys()]); return g; };

const W = "#FFF8EA", CORAL = "#FF6B57", SEA = "#18A999", GOLD = "#FFC53A", INK = "#17303C";
/** Things without a model file. Same origin rule as the files: middle of the foot, front towards +z. */
/** Striped paper bag. With every bite the popcorn sinks deeper; the empty one shows its dark bottom and is crumpled. */
function popbag(k: Kit, left: number) {
  const low = left ? 1 : 0.8; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.box(0.115, 0.3 * low, 0.02, Math.sin(a) * 0.13, 0.15 * low, Math.cos(a) * 0.13, i % 2 ? W : CORAL, "matte", left ? 0 : (i % 3 - 1) * 0.12, a); }
  k.cyl(0.115, 0.105, 0.012, 0, 0.012, 0, "#C9A877", "matte", 8); if (!left) { for (const [x, z] of [[0.04, 0.02], [-0.05, 0.03]]) k.ball(0.018, x, 0.03, z, "#FFD766", "matte", 1, 0.8, 1, 6); return; }
  const top = 0.05 + left * 0.045; k.cyl(0.112, 0.105, top, 0, top / 2, 0, "#F6E2A2", "matte", 8); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.1 * Math.sqrt(i / 16); k.ball(0.044 + (i % 3) * 0.008, Math.cos(a) * r, top + (left === 5 ? 0.05 + (0.12 - r) * 0.6 : 0), Math.sin(a) * r, i % 4 ? "#FFF3C4" : "#FFD766", "matte", 1, 0.85, 1, 6); }
}
/** Paper cup: a clear window shows how much is left. */
function soda(k: Kit, left: number) {
  k.cyl(0.13, 0.095, 0.3, 0, 0.15, 0, W, "matte", 14).cyl(0.121, 0.11, 0.1, 0, 0.16, 0, left ? SEA : "#B9C4C4", "matte", 14).cyl(0.14, 0.14, 0.025, 0, 0.31, 0, CORAL, "matte", 14).cyl(0.014, 0.014, 0.22, 0.04, 0.4, 0, CORAL, "matte", 8, 0, 0, left ? -0.2 : -0.7);
  if (left) k.cyl(0.014, 0.014, 0.09, 0.09, 0.53, 0, W, "matte", 8, 0, 0, -1.2); for (let i = 0; i < 4; i++) k.box(0.05, 0.04, 0.012, 0, 0.075 + i * 0.052, 0.107 + i * 0.006, i < left ? "#F59E3A" : "#DDE5E5", "matte", -0.12);
}
function glass(k: Kit, left: number) { const h = 0.04 + left * 0.055; k.cyl(0.088, 0.068, 0.012, 0, 0.006, 0, "#BFE8E2", "matte", 12); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; k.box(0.05, 0.22, 0.008, Math.sin(a) * 0.08, 0.11, Math.cos(a) * 0.08, "#CDEFEA", "matte", 0.09 * Math.cos(0), a); } if (left) k.cyl(0.074, 0.062, h, 0, h / 2, 0, "#2FB7A8", "matte", 12).ball(0.045, -0.05, h + 0.02, 0.02, GOLD, "matte", 1, 1, 0.5, 8); k.cyl(0.012, 0.012, 0.26, 0.03, 0.2, 0, CORAL, "matte", 6, 0, 0, -0.25); }
export const PROCS: Record<string, (k: Kit, hall: number) => void> = {
  popbag: (k) => popbag(k, 5), soda: (k) => soda(k, 4), glass: (k) => glass(k, 3),
  pretzel(k) { // a big soft one with coarse salt, standing so that it is seen from the front
    const B = "#B5651D"; for (const x of [-0.085, 0.085]) k.ring(0.095, 0.036, x, 0.13, 0, B, "matte", 0);
    k.cyl(0.033, 0.033, 0.24, 0, 0.2, 0.02, B, "matte", 8, 0, 0, 0.75).cyl(0.033, 0.033, 0.24, 0, 0.2, 0.035, B, "matte", 8, 0, 0, -0.75);
    for (let i = 0; i < 12; i++) { const a = i * 0.9, x = (i % 2 ? -0.085 : 0.085) + Math.cos(a) * 0.095; k.ball(0.011, x, 0.13 + Math.sin(a) * 0.095, 0.037, W, "matte", 1, 1, 1, 6); }
  },
  chair(k) {
    for (const x of [-0.24, 0.24]) for (const z of [-0.22, 0.22]) k.cyl(0.032, 0.026, 0.46, x, 0.23, z, "#7A4528", "matte", 8);
    k.soft(0.6, 0.1, 0.56, 0, 0.47, 0, CORAL, 0.05); for (const x of [-0.24, 0.24]) k.cyl(0.03, 0.03, 0.56, x, 0.78, -0.24, "#7A4528", "matte", 8); k.soft(0.6, 0.26, 0.09, 0, 0.94, -0.24, "#B26A3A", 0.05).ball(0.05, -0.24, 1.09, -0.24, GOLD, "brass", 1, 1, 1, 8).ball(0.05, 0.24, 1.09, -0.24, GOLD, "brass", 1, 1, 1, 8);
  },
  pot(k) { // a bushy plant in a pot
    k.cyl(0.24, 0.17, 0.32, 0, 0.16, 0, "#E0407B").cyl(0.27, 0.27, 0.07, 0, 0.32, 0, "#FFB3CF").cyl(0.2, 0.2, 0.03, 0, 0.345, 0, "#5B3A2A", "matte", 10);
    for (let i = 0; i < 9; i++) { const a = i * 0.7, t = 0.35 + (i % 3) * 0.28; k.add(new THREE.SphereGeometry(0.17, 8, 6), i % 2 ? "#2F9E57" : "#4CC26E", Math.sin(a) * 0.17, 0.56 + (i % 3) * 0.1, Math.cos(a) * 0.17, "matte", t * Math.cos(a), 0, -t * Math.sin(a), 0.42, 1.5, 0.3); }
    k.ball(0.07, 0.02, 0.93, 0.02, GOLD, "matte", 1, 1, 1, 8);
  },
  tray(k) { k.cyl(0.32, 0.29, 0.04, 0, 0.03, 0, GOLD, "brass", 20).ring(0.32, 0.022, 0, 0.05, 0, W); },
  tophat(k) { k.cyl(0.3, 0.3, 0.03, 0, 0.02, 0, INK, "matte", 18).cyl(0.2, 0.17, 0.3, 0, 0.18, 0, INK, "matte", 18).cyl(0.178, 0.176, 0.07, 0, 0.07, 0, CORAL, "matte", 18); },
  die(k) {
    k.soft(0.5, 0.5, 0.5, 0, 0.25, 0, W, 0.09); const dot = (x: number, y: number, z: number) => k.ball(0.052, x, y, z, CORAL, "matte", x > 0.24 || x < -0.24 ? 0.25 : 1, y > 0.49 || y < 0.01 ? 0.25 : 1, z > 0.24 || z < -0.24 ? 0.25 : 1, 8);
    dot(0, 0.5, 0); for (const s of [-1, 1]) { dot(s * 0.12, 0.25 + s * 0.12, 0.25); dot(0.25, 0.25 + s * 0.12, s * 0.12); dot(-0.25, 0.25 + 0.13, s * 0.12); dot(-0.25, 0.25 - 0.13, s * 0.12); for (const t of [-0.13, 0, 0.13]) dot(s * 0.11, 0.25 + t, -0.25); } dot(0, 0.25, 0.25); dot(0.25, 0.25, 0);
  },
  cushion(k) { k.ball(0.33, 0, 0.12, 0, "#7B2D8E", "matte", 1, 0.36, 1, 14).ball(0.04, 0, 0.24, 0, GOLD, "matte", 1, 0.6, 1, 8); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; k.ball(0.05, Math.sin(a) * 0.32, 0.12, Math.cos(a) * 0.32, GOLD, "matte", 1, 1, 1, 6); } },
  squeaky(k) { // a rubber pufferfish, looking surprised
    const B = "#FFC145"; k.ball(0.23, 0, 0.23, 0, B, "matte", 1, 0.96, 1, 18).ball(0.2, 0, 0.17, 0.012, "#FFF3D6", "matte", 1, 0.84, 1.06, 16);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, h = 0.1 + ((i * 7) % 22) / 26, r = Math.sqrt(Math.max(0, 1 - h * h)), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 0.55 && h < 0.75) continue; k.ball(0.026, x * 0.232, 0.23 + h * 0.222, z * 0.232, "#E8862E", "matte", 1, 1, 1, 6); }
    for (const s of [-1, 1]) { k.ball(0.062, s * 0.092, 0.31, 0.178, W, "matte", 1, 1, 0.6, 12).ball(0.03, s * 0.088, 0.312, 0.212, INK, "matte", 1, 1, 0.6, 10).ball(0.085, s * 0.245, 0.21, -0.01, CORAL, "matte", 0.55, 0.75, 0.3, 10); }
    k.ring(0.036, 0.016, 0, 0.215, 0.226, CORAL).ball(0.09, 0, 0.24, -0.245, CORAL, "matte", 0.28, 1, 0.6, 10);
  },
  x_frame(k) { // the climbing tower on the pier: nets, a crow's nest and a rope bridge to the slide
    const P = "#B26A3A", R = "#F2CC8B";
    for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) k.cyl(0.09, 0.11, 5.2, x, 2.6, z, P, "matte", 8).ball(0.15, x, 5.25, z, GOLD, "brass", 1, 1, 1, 10);
    k.soft(2.4, 0.14, 2.4, 0, 3.93, 0, "#E0407B", 0.05); for (const [w, d, x, z] of [[2.2, 0.07, 0, -1.1], [0.07, 2.2, -1.1, 0]] as const) for (const y of [4.45, 4.9]) k.box(w, 0.07, d, x, y, z, GOLD);
    for (let i = 0; i < 7; i++) { const y = 0.45 + i * 0.52; k.cyl(0.026, 0.026, 2.2, 0, y, 1.1, R, "matte", 6, 0, 0, Math.PI / 2).cyl(0.026, 0.026, 2.2, 1.1, y, 0, R, "matte", 6, Math.PI / 2); }
    for (let i = -3; i <= 3; i++) k.cyl(0.026, 0.026, 3.8, i * 0.34, 1.95, 1.1, R, "matte", 6).cyl(0.026, 0.026, 3.8, 1.1, 1.95, i * 0.34, R, "matte", 6);
    k.cyl(0.04, 0.05, 2.2, 0, 5, -1.1, W, "matte", 8).box(0.85, 0.5, 0.03, 0.44, 5.75, -1.1, CORAL).ball(0.14, 0.4, 5.75, -1.08, W, "matte", 1, 1, 0.2, 10);
    for (const [x, c] of [[-0.55, SEA], [0.55, GOLD]] as const) k.ring(0.24, 0.07, x, 0.9, -1.16, c, "matte", 0); // to crawl through and to look at
  },
  x_statue(k, hall) { // the painted figure of a diver who has won too much: easy to climb
    const suit = ["#1F8A80", "#C8662B", "#2E6BC6", "#C9438F"][hall], trim = ["#FF6B57", "#2C5F8E", "#FFC53A", "#12B5B0"][hall], boot = "#22303A", brass = "#E3A93C", skin = "#F0B48A";
    k.soft(1.2, 0.5, 1.2, 0, 0.25, 0, [CORAL, "#2C5F8E", "#7B2D8E", "#0F6A7E"][hall], 0.06).soft(1.0, 0.14, 1.0, 0, 0.56, 0, GOLD, 0.04, "brass");
    for (const x of [-0.17, 0.17]) k.soft(0.3, 0.2, 0.44, x, 0.72, 0.06, boot, 0.06).cyl(0.13, 0.16, 0.42, x, 0.96, 0, suit);
    k.ball(0.38, 0, 1.36, 0, suit, "matte", 1, 1.05, 0.85).cyl(0.35, 0.35, 0.1, 0, 1.2, 0, boot, "matte", 16).box(0.16, 0.14, 0.04, 0, 1.2, 0.34, brass, "brass").box(0.34, 0.26, 0.06, 0, 1.47, 0.31, trim).ring(0.27, 0.08, 0, 1.66, 0, brass, "brass");
    k.ball(0.34, 0, 1.99, 0, brass, "brass").ring(0.2, 0.055, 0, 1.99, 0.27, trim, "matte", 0).ball(0.18, 0, 1.99, 0.2, "#123A44", "brass", 1, 1, 0.7).ball(0.05, 0.07, 2.05, 0.33, "#CFFFF6", "glow").cyl(0.04, 0.04, 0.16, 0, 2.38, 0, trim);
    for (const s of [-1, 1]) k.cyl(0.085, 0.1, 0.6, s * 0.46, 1.7, 0, suit, "matte", 10, 0, 0, s * -0.7).ball(0.15, s * 0.68, 1.95, 0, skin);
    k.cyl(0.24, 0.2, 0.07, 0.68, 2.13, 0, brass, "brass", 16); for (const [dx, dy] of [[-0.09, 0], [0.07, 0.01], [0, 0.07]]) k.cyl(0.09, 0.09, 0.05, 0.68 + dx, 2.19 + dy, 0, "#FFD23F", "brass", 12);
    for (let i = 0; i < 3; i++) k.cyl(0.09, 0.09, 0.05, -0.68, 2.11 + i * 0.055, 0, i % 2 ? trim : "#FFD23F", "brass", 12);
  },
  x_popcorn(k) { // the cart of the fun fair, popcorn spilling over
    k.soft(1.4, 0.62, 0.8, 0, 0.62, 0, CORAL, 0.05); for (const x of [-0.5, 0, 0.5]) k.box(0.22, 0.6, 0.82, x, 0.62, 0, W);
    for (const x of [-0.72, 0.72]) { k.ring(0.3, 0.05, x, 0.32, 0, GOLD, "brass", 0, Math.PI / 2); for (let i = 0; i < 4; i++) k.box(0.03, 0.56, 0.03, x, 0.32, 0, GOLD, "brass", (i * Math.PI) / 4); }
    for (const x of [-0.6, 0.6]) for (const z of [-0.32, 0.32]) k.cyl(0.03, 0.03, 1.1, x, 1.46, z, GOLD, "brass", 8);
    k.add(new THREE.CylinderGeometry(0.02, 1.02, 0.42, 4), CORAL, 0, 2.2, 0, "matte", 0, Math.PI / 4, 0, 1, 1, 0.66).ball(0.1, 0, 2.46, 0, GOLD, "glow");
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 0.52 * Math.sqrt((i % 30) / 30); k.ball(0.07 + (i % 3) * 0.015, Math.cos(a) * r, 1.0 + (1 - r) * 0.42 + (i % 4) * 0.02, Math.sin(a) * r * 0.55, i % 4 ? "#FFF3C4" : "#FFD766", "matte", 1, 1, 1, 6); }
    for (const x of [-0.4, 0, 0.4]) k.cyl(0.09, 0.07, 0.2, x, 1.03, 0.47, x ? W : CORAL, "matte", 8);
  },
  x_cork(k, hall) { // basket chair with a cushion
    const c = "#E3B36B", dark = "#C98F45", arc = Math.PI * 1.26, from = Math.PI * 0.37, shell = (rt: number, rb: number, color: string, inside: boolean) => { const g = new THREE.CylinderGeometry(rt, rb, 0.8, 24, 1, true, from, arc); if (inside) { const ix = g.index!.array, q = g.getAttribute("normal").array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } for (let i = 0; i < q.length; i++) q[i] = -q[i]; } k.add(g, color, 0, 0.7, 0); };
    k.cyl(0.38, 0.32, 0.34, 0, 0.17, 0, c, "matte", 24).cyl(0.4, 0.4, 0.05, 0, 0.36, 0, dark, "matte", 24);
    for (let i = 0; i < 3; i++) k.ring(0.345 + i * 0.016, 0.012, 0, 0.08 + i * 0.09, 0, dark, "matte", Math.PI / 2);
    k.cyl(0.36, 0.37, 0.1, 0, 0.43, 0.02, hall ? SEA : CORAL, "matte", 24).ball(0.36, 0, 0.47, 0.02, hall ? SEA : CORAL, "matte", 1, 0.14, 1, 20);
    shell(0.49, 0.42, c, false); shell(0.44, 0.385, dark, true); // woven walls with an outside and an inside, open towards the front (+z)
    const at = (r: number, y: number, a: number): [number, number, number] => [Math.sin(a) * r, y, Math.cos(a) * r];
    for (let i = 0; i <= 12; i++) { const a = from + (arc * i) / 12, p = at(0.465, 1.1, a), q = at(0.465, 1.1, a + arc / 12); k.ball(0.038, ...p, "#F2CC8B", "matte", 1, 1, 1, 10); if (i < 12) { const [x, y, z] = [(p[0] + q[0]) / 2, 1.1, (p[2] + q[2]) / 2]; k.add(new THREE.CylinderGeometry(0.034, 0.034, Math.hypot(p[0] - q[0], p[2] - q[2]), 8), "#F2CC8B", x, y, z, "matte", Math.PI / 2, Math.atan2(q[0] - p[0], q[2] - p[2])); } }
    for (const a of [from, from + arc]) { const p = at(0.44, 0.72, a); k.cyl(0.034, 0.034, 0.76, ...p, "#F2CC8B", "matte", 8); }
  },
  x_shelf(k) { // bottles behind the bar, all of them fizzy lemonade
    k.box(3.4, 0.08, 0.4, 0, 1.25, 0, "#B26A3A").box(3.4, 0.08, 0.4, 0, 1.85, 0, "#B26A3A").box(3.5, 0.08, 0.42, 0, 2.45, 0, GOLD, "brass"); for (const x of [-1.7, 1.7]) k.box(0.09, 2.5, 0.42, x, 1.25, 0, "#B26A3A");
    for (let i = 0; i < 26; i++) { const c = [CORAL, SEA, GOLD, "#E0407B", "#7FD36B", "#5BA8F0"][(i * 5) % 6], x = -1.5 + (i % 13) * 0.25, y = i < 13 ? 1.29 : 1.89; k.cyl(0.075, 0.075, 0.26, x, y + 0.13, 0.02, c, i % 3 ? "matte" : "glow", 8).cyl(0.025, 0.06, 0.12, x, y + 0.32, 0.02, c, "matte", 8); }
  },
  x_wc(k) { // a door that is always open and a very lonely toilet
    const c = "#6BD0C4"; k.box(2.4, 2.4, 0.1, 0, 1.2, -1.15, c).box(0.1, 2.4, 2.4, -1.15, 1.2, 0, c).box(0.1, 2.4, 2.4, 1.15, 1.2, 0, c).box(0.7, 2.4, 0.1, -0.85, 1.2, 1.15, W).box(0.7, 2.4, 0.1, 0.85, 1.2, 1.15, W).box(1.0, 0.3, 0.1, 0, 2.25, 1.15, W).box(2.5, 0.1, 2.5, 0, 2.45, 0, CORAL);
    k.box(0.96, 2.05, 0.06, 0.92, 1.05, 1.62, "#FF9E7A", "matte", 0, 1.2).ball(0.05, 0.8, 1.05, 2.0, GOLD, "brass");
    k.cyl(0.2, 0.14, 0.4, 0, 0.2, -0.45, "#FFFFFF").cyl(0.27, 0.22, 0.1, 0, 0.44, -0.4, "#FFFFFF").ring(0.2, 0.05, 0, 0.5, -0.4, "#F4A0B8").soft(0.5, 0.5, 0.2, 0, 0.78, -0.75, "#FFFFFF").box(0.04, 0.2, 0.04, 0.2, 1.1, -0.72, GOLD, "brass").cyl(0.08, 0.08, 0.12, -0.9, 0.8, -0.2, "#fff", "matte", 10, 0, 0, Math.PI / 2);
    k.cyl(0.1, 0.1, 0.05, -0.12, 2.25, 1.22, INK, "matte", 12, Math.PI / 2).box(0.16, 0.2, 0.05, -0.12, 2.1, 1.22, INK).cyl(0.1, 0.1, 0.05, 0.14, 2.25, 1.22, CORAL, "matte", 12, Math.PI / 2).box(0.2, 0.2, 0.05, 0.14, 2.1, 1.22, CORAL);
  },
  x_exit(k) { // the emergency exit: behind it there is a brick wall
    k.box(1.5, 2.5, 0.12, 0, 1.25, 0, "#2FAF5A"); for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) k.box(0.27, 0.2, 0.06, -0.44 + x * 0.29 + (y % 2 ? 0.07 : -0.05), 0.14 + y * 0.24, 0.06, y % 3 === x % 3 ? "#C4583A" : "#D96A48");
    k.box(1.18, 2.15, 0.06, 0.98, 1.1, 0.52, W, "matte", 0, 1.0).box(0.5, 0.06, 0.08, 0.86, 1.05, 0.62, CORAL, "matte", 0, 1.0).box(1.1, 0.34, 0.1, 0, 2.72, 0.04, "#37D06A", "glow"); k.box(0.34, 0.06, 0.04, -0.2, 2.72, 0.11, "#fff", "glow").box(0.2, 0.05, 0.04, 0.03, 2.77, 0.11, "#fff", "glow", 0, 0, -0.7).box(0.2, 0.05, 0.04, 0.03, 2.67, 0.11, "#fff", "glow", 0, 0, 0.7);
  },
  x_vent(k) { // a duct along the wall, just big enough to crawl through (drawn for the right wall)
    const c = "#B9C9D3"; k.box(0.08, 1.16, 4, -0.7, 0.58, 0, c).box(1.6, 0.1, 4.1, 0.05, 1.2, 0, "#D5E1E8"); for (const z of [-1.95, -0.65, 0.65, 1.95]) k.box(0.12, 1.3, 0.1, -0.72, 0.65, z, "#8FA4B0").box(1.6, 0.14, 0.12, 0.05, 1.24, z, "#8FA4B0");
    for (let i = 0; i < 5; i++) k.box(0.05, 0.05, 0.9, -0.76, 0.3 + i * 0.14, 0, "#5C7280"); k.box(0.9, 0.9, 0.05, -0.25, 0.46, 2.6, "#8FA4B0", "matte", -0.5, 0.5, 0.2);
  },
  x_pistons(k) { // the engine: the block, the cylinders move on their own
    k.box(19.2, 2.2, 3.3, 0, 1.1, -0.15, "#24507A").box(19.2, 0.3, 3.4, 0, 2.3, -0.12, GOLD, "brass").box(19.2, 0.5, 3.3, 0, 8.4, -0.15, "#24507A"); for (let i = 0; i < 7; i++) { const x = -8.4 + i * 2.8; k.cyl(0.34, 0.34, 6, x, 5.3, -1.1, i % 2 ? "#FF7A2F" : "#D94F2B").box(0.5, 6.2, 0.5, x + 1.3, 5.4, -1.3, "#2C5F8E"); for (const y of [3, 5, 7]) k.ring(0.38, 0.08, x, y, -1.1, GOLD, "brass"); }
    for (let i = 0; i < 4; i++) { const x = -7 + i * 4.67; k.cyl(0.75, 0.75, 0.3, x, 1.15, 1.45, "#3A1410", "matte", 20, Math.PI / 2).cyl(0.62, 0.62, 0.32, x, 1.15, 1.47, "#FF7A2F", "glow", 20, Math.PI / 2); for (let b = -2; b < 3; b++) k.box(0.07, 1.3 - Math.abs(b) * 0.18, 0.08, x + b * 0.24, 1.15, 1.66, "#27323C"); k.ring(0.74, 0.1, x, 1.15, 1.6, GOLD, "brass", 0); }
  },
  x_dancefloor(k) { const c = ["#FF4FA3", "#FFE066", "#5BD0FF", "#B07CFF"]; for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++) k.box(0.86, 0.03, 0.86, (x - 2.5) * 0.9, 0.015, (z - 2) * 0.9, c[(x + z * 3) % 4], "glow"); },
  x_post(k, hall) { // carries the gallery
    const c = ["#FFF8EA", "#D94F2B", "#FFF0D0", "#FFC53A"][hall], b = [CORAL, GOLD, "#A13C9E", "#25D0D0"][hall];
    k.cyl(0.19, 0.22, 3.7, 0, 1.95, 0, c, hall === 3 ? "brass" : "matte", 16).cyl(0.3, 0.32, 0.22, 0, 0.11, 0, b).cyl(0.26, 0.26, 0.1, 0, 0.3, 0, GOLD, "brass").cyl(0.38, 0.22, 0.34, 0, 3.78, 0, b).ring(0.23, 0.04, 0, 3.55, 0, GOLD, "brass"); for (let i = 0; i < 3; i++) k.ring(0.215, 0.025, 0, 1.0 + i * 0.12, 0, b);
  },
};
Object.assign(PROCS, QUARTER, CITY_PROCS, GROTTO_PROCS, FEATURE_PROCS, CROWN_PROCS);
export const hasProc = (name: string) => name in PROCS;
const cache = new Map<string, THREE.BufferGeometry>();
/** as "hall": the shape for the distance */
export const FAR = -1;
export function proc(name: string, hall: number): THREE.BufferGeometry {
  const key = `${name}${hall}`; let g = cache.get(key);
  if (!g) { const k = new Kit(hall === FAR); PROCS[name](k, hall); g = k.done(); cache.set(key, g); }
  return g;
}
for (let n = 0; n < 5; n++) { PROCS[`popbag_${n}`] = (k) => popbag(k, n); if (n < 4) PROCS[`soda_${n}`] = (k) => soda(k, n); if (n < 3) PROCS[`glass_${n}`] = (k) => glass(k, n); }
