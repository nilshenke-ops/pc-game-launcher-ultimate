import * as THREE from "three";
import type { Geo } from "../world/geo";
import type { World } from "../world/load";
import { LINES, roofAt } from "../world/roof";
import { HALF, N, STEP, regionWeights, type Terrain } from "../world/terrain";
import { patch, U } from "./gl";
const Q = 60, SZ = Q * STEP, C = (N - 1) / Q, STEPS = [1, 2, 4, 12];

function regionTextures(): [THREE.DataTexture, THREE.DataTexture] { const S = 192, a = new Uint8Array(S * S * 4), b = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const w = regionWeights((i + 0.5) / S * 3000 - 1500, (j + 0.5) / S * 3000 - 1500), k = (j * S + i) * 4; for (let q = 0; q < 4; q++) { a[k + q] = w[q] * 255; if (q < 3) b[k + q] = w[q + 4] * 255; } } return [a, b].map((d) => { const t = new THREE.DataTexture(d, S, S); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }) as [THREE.DataTexture, THREE.DataTexture]; }

export function arrayTexture(data: Uint8Array, S: number, srgb: boolean, aniso: number): THREE.DataArrayTexture { const t = new THREE.DataArrayTexture(data as Uint8Array<ArrayBuffer>, S, S, data.length / (S * S * 4)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }

/** ground look, also used for cave roofs and boulders */
export function groundMaterial(w: World, aniso: number, opt: { rockOnly?: boolean; high: boolean }): THREE.MeshStandardMaterial {
  const [ra, rb] = regionTextures(), al = arrayTexture(w.albedo, w.size, true, aniso), dt = arrayTexture(w.detail, w.size, false, aniso);
  return patch(new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }), {
    uniforms: { tA: { value: al }, tD: { value: dt }, tR0: { value: ra }, tR1: { value: rb } },
    fPars: `precision highp sampler2DArray; uniform sampler2DArray tA, tD; uniform sampler2D tR0, tR1, uHeight, uCave; float gwR = 0.95; vec3 gwN; float gwAO = 1.0;
    void lay(vec2 uv, float l, float w, inout vec4 c, inout vec4 d) { if (w > 0.01) { c += texture(tA, vec3(uv, l)) * w; d += texture(tD, vec3(uv, l)) * w; } }`,
    fColor: `{ vec3 wn = normalize(vWN); vec2 ruv = vW.xz / 3000.0 + 0.5; vec4 a = texture2D(tR0, ruv), b = texture2D(tR1, ruv); float y = vW.y;
      vec4 nz = texture2D(uNoise, vW.xz * 0.0063); vec4 nz2 = texture2D(uNoise, vW.xz * 0.047); float j = (nz.r - 0.5) * 5.0 + (nz2.g - 0.5) * 2.4; float yy = y + j;
      vec2 he = vec2(4.5 / 3000.0, 0.0); vec3 hn = normalize(vec3(texture2D(uHeight, ruv - he.xy).r - texture2D(uHeight, ruv + he.xy).r, 9.0, texture2D(uHeight, ruv - he.yx).r - texture2D(uHeight, ruv + he.yx).r)); float wy = min(wn.y, mix(wn.y, hn.y, 0.75)), cave = texture2D(uCave, ruv).r;
      ${opt.rockOnly ? "wy = wn.y; cave = 0.0;" : ""}
      float steep = smoothstep(0.80, 0.62, wy + (nz2.r - 0.5) * 0.30), mid = smoothstep(0.95, 0.80, wn.y + (nz2.g - 0.5) * 0.12);
      float wet = smoothstep(3.6, 1.0, yy), dry = smoothstep(3.0, 6.0, yy), patchy = smoothstep(0.44, 0.60, nz.g + (nz2.r - 0.5) * 0.4);
      float w0=0.0,w1=0.0,w2=0.0,w4=0.0,w5=0.0,w6=0.0,w7=0.0;
      ${opt.rockOnly ? "steep = max(steep, 0.86 - 0.8 * smoothstep(0.7, 0.95, wn.y)); mid = 0.0;" : ""}
      w2 += a.r * dry * (0.78 + 0.22 * patchy); w0 += a.r * (1.0 - dry * (0.78 + 0.22 * patchy)) * (1.0 - 0.75 * smoothstep(-1.0, -5.0, yy)); w1 += a.r * 0.75 * smoothstep(-1.0, -5.0, yy) * (1.0 - dry);
      w7 += a.g * (0.35 + 0.65 * wet) * (1.0 - 0.6 * dry * patchy); w2 += a.g * (0.65 * (1.0 - wet) + (0.35 + 0.65 * wet) * 0.6 * dry * patchy);
      w4 += a.b * (0.35 + 0.65 * (1.0 - patchy)); w0 += a.b * 0.65 * patchy;
      w5 += a.a * (0.45 + 0.4 * wet); float ga = a.a * (0.55 - 0.4 * wet); w2 += ga * dry * patchy; w0 += ga * (1.0 - dry * patchy);
      w6 += b.r * (0.45 + 0.5 * (1.0 - patchy)); w7 += b.r * (0.55 - 0.5 * (1.0 - patchy));
      w1 += b.g * (0.6 + 0.3 * patchy); w6 += b.g * (0.4 - 0.3 * patchy);
      w2 += b.b * (0.5 + 0.3 * patchy); w6 += b.b * (0.5 - 0.3 * patchy) * 0.4; w7 += b.b * (0.5 - 0.3 * patchy) * 0.6;
      float all7 = w0 + w1 + w2 + w4 + w5 + w6 + w7; w0 *= 1.0 - cave; w1 *= 1.0 - cave; w2 *= 1.0 - cave; w4 *= 1.0 - cave; w5 *= 1.0 - cave; w6 = mix(w6, all7 * 0.7, cave); w7 = mix(w7, all7 * 0.3, cave);
      float dark = b.r + b.g * 0.7; vec4 c = vec4(0.0), d = vec4(0.0); vec2 uv = vW.xz * 0.21; float flatw = 1.0 - steep;
      if (flatw > 0.02) { float s = max(w0+w1+w2+w4+w5+w6+w7, 0.01); float k = flatw / s; w0*=k; w1*=k; w2*=k; w4*=k; w5*=k; w6*=k; w7*=k; lay(uv, 0.0, w0, c, d); lay(uv, 1.0, w1, c, d); lay(uv * 0.9, 2.0, w2, c, d); lay(uv * 0.8, 4.0, w4, c, d); lay(uv, 5.0, w5, c, d); lay(uv * 0.7, 6.0, w6, c, d); lay(uv, 7.0, w7, c, d); }
      vec3 nb = vec3((d.r - 0.5 * flatw) * 2.0, 0.0, (d.g - 0.5 * flatw) * 2.0);
      if (steep > 0.02) { float L = mix(3.0, 6.0, step(0.5, dark)); vec2 ax = abs(wn.xz); float k = ax.x / (ax.x + ax.y + 1e-4); k = smoothstep(0.35, 0.65, k); vec4 c1 = vec4(0.0), d1 = vec4(0.0), d2 = vec4(0.0); vec2 u1 = vW.zy * 0.115, u2 = vW.xy * 0.115; c1 = texture(tA, vec3(u1, L)) * k + texture(tA, vec3(u2, L)) * (1.0 - k); d1 = texture(tD, vec3(u1, L)) * k; d2 = texture(tD, vec3(u2, L)) * (1.0 - k);
        vec4 far = texture(tA, vec3((vW.x + vW.z) * 0.019, vW.y * 0.023, L)); c1.rgb *= 0.42 + 1.05 * far.a; float st1 = texture2D(uNoise, vec2((vW.x + vW.z) * 0.021 + vW.y * 0.012, vW.y * 0.030 + (nz.r - 0.5) * 0.5)).r; c1.rgb *= mix(vec3(0.66, 0.70, 0.74), vec3(1.08), smoothstep(0.36, 0.60, st1)); float moss = smoothstep(0.34, 0.72, wn.y + (nz2.r - 0.5) * 0.5 + (nz.r - 0.5) * 0.4) * (1.0 - 0.75 * dark) * dry * (1.0 - cave); c1.rgb = mix(c1.rgb, vec3(0.085, 0.150, 0.040) * (0.55 + 0.9 * d1.b * 0.0 + 0.9 * nz2.g), moss * 0.85); c += c1 * steep; d += (d1 + d2) * steep; nb += steep * vec3((d2.r - 0.5 * (1.0 - k)) * 2.0, -(d1.g + d2.g - 0.5) * 2.0, (d1.r - 0.5 * k) * 2.0) * 1.3; }
      c.rgb *= 0.80 + 0.42 * nz.r + 0.1 * (nz2.g - 0.5); c.rgb = mix(c.rgb, c.rgb * vec3(1.05, 1.0, 0.92), nz.g * 0.4);
      float we = gwWet(y, uSea) * (1.0 - 0.6 * steep); c.rgb *= 1.0 - 0.38 * we; gwR = mix(d.b, 0.28, we * 0.8); gwAO = d.a; diffuseColor.rgb = c.rgb * mix(1.0, d.a, 0.8); gwN = normalize(wn + nb * 0.75 * (1.0 - 0.4 * we)); }`,
    fRough: "roughnessFactor = gwR;", fNormal: "normal = normalize((viewMatrix * vec4(gwN, 0.0)).xyz);",
  }, `ground${opt.rockOnly ? 1 : 0}`);
}

const index = new Map<number, THREE.BufferAttribute>();
function indexFor(s: number): THREE.BufferAttribute { let b = index.get(s); if (b) return b; const n = Q / s, w = n + 1, a: number[] = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * w + i; a.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
  const sk = w * w, edge = (q: number, k0: number, k1: number, flip: boolean) => { const a0 = sk + q, a1 = sk + q + 1; if (flip) a.push(k0, k1, a0, k1, a1, a0); else a.push(k0, a0, k1, k1, a0, a1); }; for (let i = 0; i < n; i++) { edge(i, i, i + 1, true); edge(w + i, n * w + i, n * w + i + 1, false); edge(2 * w + i, i * w, (i + 1) * w, false); edge(3 * w + i, i * w + n, (i + 1) * w + n, true); }
  b = new THREE.BufferAttribute(new Uint16Array(a), 1); index.set(s, b); return b; }

export class TerrainView {
  group = new THREE.Group(); private meshes: THREE.Mesh[] = []; private cache = new Map<number, THREE.BufferGeometry>(); private lod: number[] = [];
  constructor(private t: Terrain, readonly mat: THREE.Material, private far: number) {
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { const m = new THREE.Mesh(undefined, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; this.meshes.push(m); this.lod.push(-1); this.group.add(m); }
  }
  private geo(c: number, l: number): THREE.BufferGeometry {
    const key = c * 4 + l, old = this.cache.get(key); if (old) return old; const s = STEPS[l], n = Q / s, w = n + 1, ci = (c % C) * Q, cj = Math.floor(c / C) * Q, h = this.t.h, P = new Float32Array((w * w + 4 * w) * 3), M = new Int8Array((w * w + 4 * w) * 4); let lo = 1e9, hi = -1e9;
    const put = (k: number, i: number, j: number, drop: number) => { const gi = ci + i * s, gj = cj + j * s, q = gj * N + gi, y = h[q]; P[k * 3] = gi * STEP - HALF; P[k * 3 + 1] = y - drop; P[k * 3 + 2] = gj * STEP - HALF; const a = h[q - (gi > 0 ? 1 : 0)] - h[q + (gi < N - 1 ? 1 : 0)], b = h[q - (gj > 0 ? N : 0)] - h[q + (gj < N - 1 ? N : 0)], L = Math.hypot(a, 2 * STEP, b); M[k * 4] = (a / L) * 127; M[k * 4 + 1] = ((2 * STEP) / L) * 127; M[k * 4 + 2] = (b / L) * 127; lo = Math.min(lo, y - drop); hi = Math.max(hi, y); };
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(j * w + i, i, j, 0); const d = 1 + s * 1.6; for (let i = 0; i < w; i++) { put(w * w + i, i, 0, d); put(w * w + w + i, i, n, d); put(w * w + 2 * w + i, 0, i, d); put(w * w + 3 * w + i, n, i, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(M, 4, true)); g.setIndex(indexFor(s)); const cx = (ci + Q / 2) * STEP - HALF, cz = (cj + Q / 2) * STEP - HALF; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, (lo + hi) / 2, cz), Math.hypot(SZ * 0.71, (hi - lo) / 2)); this.cache.set(key, g); return g;
  }
  update(x: number, z: number, budget = 6) {
    for (let c = 0; c < this.meshes.length; c++) { const cx = (c % C + 0.5) * SZ - HALF, cz = (Math.floor(c / C) + 0.5) * SZ - HALF, d = Math.max(0, Math.hypot(cx - x, cz - z) - SZ * 0.7), m = this.meshes[c]; if (d > this.far) { m.visible = false; continue; } const k = this.far / 2200, want = d < 90 * k + 30 ? 0 : d < 280 * k ? 1 : d < 700 * k ? 2 : 3;
      m.visible = true; if (this.lod[c] !== want) { if (!this.cache.has(c * 4 + want)) { if (budget <= 0 && this.lod[c] >= 0) continue; budget--; } m.geometry = this.geo(c, want); this.lod[c] = want; m.castShadow = want <= 1; } }
    if (this.cache.size > 1100) for (const [k, g] of this.cache) { const c = k >> 2; if (this.lod[c] !== (k & 3)) { g.dispose(); this.cache.delete(k); if (this.cache.size < 900) break; } }
  }
  dispose() { for (const g of this.cache.values()) g.dispose(); this.mat.dispose(); }
}
/** 1 under the stone roofs: there grows no grass and little daylight comes in */
export function caveTexture(geo: Geo): THREE.DataTexture {
  const S = 1024, d = new Uint8Array(S * S), px = (v: number) => Math.floor(((v + HALF) / 3000) * S);
  for (const l of LINES) { const xs = l.c.pts.map((p) => p[0]), zs = l.c.pts.map((p) => p[1]); for (let j = px(Math.min(...zs) - 24); j <= px(Math.max(...zs) + 24); j++) for (let i = px(Math.min(...xs) - 24); i <= px(Math.max(...xs) + 24); i++) { const x = ((i + 0.5) / S) * 3000 - HALF, z = ((j + 0.5) / S) * 3000 - HALF, r = roofAt(geo, x, z); if (r && geo.terrain.at(x, z) < r[0] + 0.5) d[j * S + i] = 255; } }
  const t = new THREE.DataTexture(d, S, S, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; U.uCave.value = t; return t;
}
export const heightTexture = (t: Terrain) => { const S = 1024, d = new Uint16Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) d[j * S + i] = THREE.DataUtils.toHalfFloat(t.at(((i + 0.5) / S) * 3000 - HALF, ((j + 0.5) / S) * 3000 - HALF)); const x = new THREE.DataTexture(d, S, S, THREE.RedFormat, THREE.HalfFloatType); x.minFilter = x.magFilter = THREE.LinearFilter; x.needsUpdate = true; U.uHeight.value = x; return x; };
