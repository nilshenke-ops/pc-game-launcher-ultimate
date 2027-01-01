// Loads the model files and turns every named model into one merged geometry with a small
// per-vertex material code, so a whole room or figure needs a single draw call.
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { gunzipSync } from "three/addons/libs/fflate.module.js";
import SIZES from "./sizes.json";

/** aMat channels: x = shiny brass, y = glowing, z = tinted by the player's colour, w = glass */
const CODE: Record<string, [number, number, number, number]> = { matte: [0, 0, 0, 0], brass: [255, 0, 0, 0], glow: [0, 255, 0, 0], tint: [0, 0, 255, 0], glass: [0, 0, 0, 255] };

export interface Part { geo: THREE.BufferGeometry; matrix?: THREE.Matrix4 }
export const FILES = ["character", "props", "tables", "tables2", "rooms", "harbour", "items", "ship"] as const;

/** The files are gzip inside (absaufen-assets/pack.mjs); a host that already unpacked one on the way is fine too. */
async function fetchModels(base: string, file: string, progress?: (bytes: number) => void): Promise<GLTF> {
  const raw = new Uint8Array((await new THREE.FileLoader().setResponseType("arraybuffer").loadAsync(`${base}absaufen/models/${file}.bin`, (e) => progress?.(e.loaded))) as ArrayBuffer);
  const glb = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw;
  return new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength) as ArrayBuffer, "");
}

export class Assets {
  private nodes = new Map<string, THREE.Object3D>();
  private cache = new Map<string, THREE.BufferGeometry>();
  joints = new Map<string, THREE.Vector3>(); // bind position of every figure joint (world)
  parents = new Map<string, string>();

  private late = new Map<string, Promise<void>>();
  /** Files that are not needed for the start. `then` runs once everything in them can be used. */
  extra(base: string, file: string): Promise<void> {
    let p = this.late.get(file);
    if (!p) {
      p = fetchModels(base, file).then((g) => {
        g.scene.updateMatrixWorld(true);
        g.scene.traverse((o) => { const name = o.userData.name as string | undefined; if (name && !this.nodes.has(name)) this.nodes.set(name, o); });
      });
      p.catch(() => this.late.delete(file)); // tried again the next time
      this.late.set(file, p);
    }
    return p;
  }

  static async load(base: string, progress: (f: number) => void): Promise<Assets> {
    const a = new Assets();
    const loaded = new Map<string, number>(), sum = FILES.reduce((x, f) => x + SIZES[f], 0);
    await Promise.all(FILES.map(async (f) => {
      const g = await fetchModels(base, f, (n) => {
        loaded.set(f, Math.min(n, SIZES[f]));
        progress([...loaded.values()].reduce((x, y) => x + y, 0) / sum);
      });
      g.scene.updateMatrixWorld(true);
      // The loader keeps the model name in userData.name; unnamed meshes are parts of the model above them.
      g.scene.traverse((o) => {
        const name = o.userData.name as string | undefined;
        if (!name || a.nodes.has(name)) return;
        a.nodes.set(name, o);
        if (f === "character" && !(o as THREE.Mesh).isMesh && !o.children.some((c) => (c as THREE.Mesh).isMesh && !c.userData.name)) {
          a.joints.set(name, new THREE.Vector3().setFromMatrixPosition(o.matrixWorld));
          const parent = o.parent?.userData.name as string | undefined;
          if (parent) a.parents.set(name, parent);
        }
      });
    }));
    progress(1);
    return a;
  }

  has(name: string) { return this.nodes.has(name); }

  /** One geometry in the coordinates it was modelled in. `glass` selects only / everything but glass. */
  geometry(name: string, glass: "with" | "only" | "without" = "with"): THREE.BufferGeometry {
    const key = `${name}|${glass}`;
    let g = this.cache.get(key);
    if (g) return g;
    const node = this.nodes.get(name);
    if (!node) throw new Error(`model missing: ${name}`);
    const parts: Part[] = [];
    const meshes = (node as THREE.Mesh).isMesh ? [node as THREE.Mesh] : node.children.filter((c) => (c as THREE.Mesh).isMesh && !c.userData.name) as THREE.Mesh[];
    for (const m of meshes) {
      const kind = (m.material as THREE.Material).name;
      if ((glass === "only") !== (kind === "glass") && glass !== "with") continue;
      parts.push({ geo: convert(m.geometry, kind), matrix: m.matrixWorld });
    }
    g = parts.length ? merge(parts) : new THREE.BufferGeometry();
    for (const p of parts) p.geo.dispose();
    this.cache.set(key, g);
    return g;
  }
  /** A moving part: the same geometry, turning around `pivot`. */
  pivoted(name: string, x: number, y: number, z: number): THREE.BufferGeometry {
    const key = `${name}|pivot`;
    let g = this.cache.get(key);
    if (!g) { g = this.geometry(name).clone().translate(-x, -y, -z); g.computeBoundingSphere(); this.cache.set(key, g); }
    return g;
  }

  /** The same model with its coral parts in another colour. */
  recolored(name: string, color: string): THREE.BufferGeometry {
    const key = `${name}|${color}`;
    let g = this.cache.get(key);
    if (g) return g;
    g = this.geometry(name).clone();
    const a = g.getAttribute("aCol").array as Uint8Array, c = new THREE.Color(color), ref = new THREE.Color("#F2694B").r;
    for (let i = 0; i < a.length; i += 4) {
      const r = (a[i] / 255) ** 2, gr = (a[i + 1] / 255) ** 2;
      if (r < gr * 2.2 || r < 0.05) continue;
      const k = r / ref;
      a[i] = Math.min(255, Math.sqrt(c.r * k) * 255); a[i + 1] = Math.min(255, Math.sqrt(c.g * k) * 255); a[i + 2] = Math.min(255, Math.sqrt(c.b * k) * 255);
    }
    this.cache.set(key, g);
    return g;
  }

  dispose() {
    for (const g of this.cache.values()) g.dispose();
    for (const n of this.nodes.values()) n.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    this.cache.clear(); this.nodes.clear();
  }
}
function convert(src: THREE.BufferGeometry, kind: string): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  const p = src.getAttribute("position"), n = src.getAttribute("normal"), c = src.getAttribute("color");
  const count = p.count;
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Uint8Array(count * 4), mat = new Uint8Array(count * 4);
  const code = CODE[kind] ?? CODE.matte;
  for (let i = 0; i < count; i++) {
    pos[i * 3] = p.getX(i); pos[i * 3 + 1] = p.getY(i); pos[i * 3 + 2] = p.getZ(i);
    nor[i * 3] = n.getX(i); nor[i * 3 + 1] = n.getY(i); nor[i * 3 + 2] = n.getZ(i);
    const cr = c ? c.getX(i) : 1, cg = c ? c.getY(i) : 1, cb = c ? c.getZ(i) : 1;
    // stored as square root: 8 bits are enough for dark tones then (undone in the shader)
    col[i * 4] = Math.sqrt(cr) * 255; col[i * 4 + 1] = Math.sqrt(cg) * 255; col[i * 4 + 2] = Math.sqrt(cb) * 255; col[i * 4 + 3] = 255;
    mat.set(code, i * 4);
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("aCol", new THREE.BufferAttribute(col, 4, true));
  g.setAttribute("aMat", new THREE.BufferAttribute(mat, 4, true));
  g.setIndex(src.index ? src.index.clone() : [...Array(count).keys()]);
  return g;
}

const v = new THREE.Vector3(), nm = new THREE.Matrix3();
/** Joins geometries (optionally moved by a matrix) into one. All inputs come from `convert`. */
export function merge(parts: Part[]): THREE.BufferGeometry {
  let verts = 0, idx = 0;
  for (const p of parts) { verts += p.geo.getAttribute("position").count; idx += p.geo.index!.count; }
  const pos = new Float32Array(verts * 3), nor = new Float32Array(verts * 3), col = new Uint8Array(verts * 4), mat = new Uint8Array(verts * 4);
  const index = verts > 65535 ? new Uint32Array(idx) : new Uint16Array(idx);
  let vo = 0, io = 0;
  for (const { geo, matrix } of parts) {
    const p = geo.getAttribute("position").array, n = geo.getAttribute("normal").array, count = geo.getAttribute("position").count;
    if (matrix) nm.getNormalMatrix(matrix);
    for (let i = 0; i < count; i++) {
      v.fromArray(p, i * 3); if (matrix) v.applyMatrix4(matrix); v.toArray(pos, (vo + i) * 3);
      v.fromArray(n, i * 3); if (matrix) v.applyMatrix3(nm).normalize(); v.toArray(nor, (vo + i) * 3);
    }
    col.set(geo.getAttribute("aCol").array as Uint8Array, vo * 4);
    mat.set(geo.getAttribute("aMat").array as Uint8Array, vo * 4);
    const ix = geo.index!.array, flip = matrix ? matrix.determinant() < 0 : false;
    for (let i = 0; i < ix.length; i += 3) {
      index[io + i] = ix[i] + vo; index[io + i + 1] = ix[flip ? i + 2 : i + 1] + vo; index[io + i + 2] = ix[flip ? i + 1 : i + 2] + vo;
    }
    vo += count; io += ix.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("aCol", new THREE.BufferAttribute(col, 4, true));
  g.setAttribute("aMat", new THREE.BufferAttribute(mat, 4, true));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeBoundingSphere();
  return g;
}
export const at = (x: number, y: number, z: number, rot = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(sx, sy, sz));

/** A coloured primitive in the same vertex format, for small extras built in code. */
export function primitive(geo: THREE.BufferGeometry, color: string, kind: keyof typeof CODE = "matte"): THREE.BufferGeometry {
  const g = convert(geo, kind as string);
  const c = new THREE.Color(color), a = g.getAttribute("aCol").array as Uint8Array;
  for (let i = 0; i < a.length; i += 4) { a[i] = Math.sqrt(c.r) * 255; a[i + 1] = Math.sqrt(c.g) * 255; a[i + 2] = Math.sqrt(c.b) * 255; }
  geo.dispose();
  return g;
}

/** Bakes the light of the room lamps into the vertices (warm islands of light for free). */
export function bakeLamps(geo: THREE.BufferGeometry, lamps: { x: number; y: number; z: number; color: THREE.Color; power: number; range: number }[]) {
  const p = geo.getAttribute("position").array, n = geo.getAttribute("normal").array, count = geo.getAttribute("position").count;
  const out = new Uint8Array(count * 4); geo.computeBoundingBox(); const box = geo.boundingBox!, q = new THREE.Vector3(), near = lamps.filter((l) => box.distanceToPoint(q.set(l.x, l.y, l.z)) < l.range); // only lamps that reach it at all
  const L = new Float32Array(near.length * 8); near.forEach((l, i) => L.set([l.x, l.y, l.z, l.range, l.range * l.range, l.color.r * l.power, l.color.g * l.power, l.color.b * l.power], i * 8));
  for (let i = 0; i < count; i++) {
    let r = 0, g = 0, b = 0;
    const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], nx = n[i * 3], ny = n[i * 3 + 1], nz = n[i * 3 + 2];
    for (let k = 0; k < L.length; k += 8) {
      const dx = L[k] - x, dy = L[k + 1] - y, dz = L[k + 2] - z, dd = dx * dx + dy * dy + dz * dz; if (dd > L[k + 4]) continue;
      const d = Math.sqrt(dd) || 1e-3, f = (0.25 + 0.75 * Math.max(0, (dx * nx + dy * ny + dz * nz) / d)) * (1 - d / L[k + 3]) ** 2; r += L[k + 5] * f; g += L[k + 6] * f; b += L[k + 7] * f;
    }
    out[i * 4] = Math.min(255, r * 128); out[i * 4 + 1] = Math.min(255, g * 128); out[i * 4 + 2] = Math.min(255, b * 128); out[i * 4 + 3] = 255;
  }
  geo.setAttribute("aLamp", new THREE.BufferAttribute(out, 4, true));
}
