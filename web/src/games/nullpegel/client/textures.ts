// Procedural textures (canvas): albedo + roughness + normal maps, generated once at start-up. No image files.
import * as THREE from "three";

let seed = 1234;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function noiseGrid(n: number) { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = rnd(); return g; }
/** tileable value noise with octaves → Float32 array size×size in 0..1 */
export function fbm(size: number, base = 4, oct = 5, s = 7) {
  seed = s * 7919 + 13; const out = new Float32Array(size * size); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const n = base << o, g = noiseGrid(n);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = (x / size) * n, fy = (y / size) * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = g[(y0 % n) * n + (x0 % n)], b = g[(y0 % n) * n + ((x0 + 1) % n)], c = g[((y0 + 1) % n) * n + (x0 % n)], d = g[((y0 + 1) % n) * n + ((x0 + 1) % n)];
      out[y * size + x] += ((a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy) * amp;
    }
    tot += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
const canvas = (w: number, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };
function fromCanvas(c: HTMLCanvasElement, srgb: boolean, rep = 1) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; }
/** height field (0..1) → tangent-space normal map */
function normalFrom(h: Float32Array, size: number, strength: number) {
  const [c, x] = canvas(size); const img = x.createImageData(size, size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const l = h[j * size + ((i - 1 + size) % size)], r = h[j * size + ((i + 1) % size)], u = h[((j - 1 + size) % size) * size + i], d = h[((j + 1) % size) * size + i];
    let nx = (l - r) * strength, ny = (u - d) * strength, nz = 1; const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
    const k = (j * size + i) * 4; img.data[k] = (nx * 0.5 + 0.5) * 255; img.data[k + 1] = (ny * 0.5 + 0.5) * 255; img.data[k + 2] = (nz * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0); return c;
}
function paint(size: number, f: (i: number, j: number, n: number) => [number, number, number], h: Float32Array) {
  const [c, x] = canvas(size); const img = x.createImageData(size, size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const k = j * size + i, [r, g, b] = f(i, j, h[k]); img.data[k * 4] = r; img.data[k * 4 + 1] = g; img.data[k * 4 + 2] = b; img.data[k * 4 + 3] = 255; }
  x.putImageData(img, 0, 0); return c;
}
function gray(size: number, f: (i: number, j: number) => number) { return paint(size, (i, j) => { const v = Math.max(0, Math.min(255, f(i, j) * 255)); return [v, v, v]; }, new Float32Array(size * size)); }

export interface PBR { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture }
const cache = new Map<string, PBR>();

/** Weathered concrete: panels, formwork lines, water stains running down. */
export function concrete(tint = [150, 154, 156]): PBR {
  const key = "concrete" + tint.join(); if (cache.has(key)) return cache.get(key)!;
  const S = 256, n = fbm(S, 4, 5, 3), fine = fbm(S, 32, 2, 9), stain = fbm(S, 2, 4, 21);
  const h = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, seam = i % 128 < 2 || j % 64 < 2 ? -0.5 : 0, hole = (i % 64 - 32) ** 2 + (j % 64 - 32) ** 2 < 6 ? -0.4 : 0; h[k] = n[k] * 0.4 + fine[k] * 0.5 + seam + hole; }
  const map = paint(S, (i, j) => { const k = j * S + i, streak = stain[(Math.floor(j / 4) * 4) * 0 + k] * (0.6 + 0.4 * (j / S)), v = 0.78 + n[k] * 0.3 + fine[k] * 0.12 - streak * 0.28 - (h[k] < -0.2 ? 0.18 : 0); return [tint[0] * v, tint[1] * v, tint[2] * v]; }, n);
  const rough = gray(S, (i, j) => 0.72 + fine[j * S + i] * 0.25 - stain[j * S + i] * 0.2);
  const r = { map: fromCanvas(map, true), normalMap: fromCanvas(normalFrom(h, S, 2.2), false), roughnessMap: fromCanvas(rough, false) }; cache.set(key, r); return r;
}
/** Wet ground: concrete slabs with puddles (low roughness) and moss in the gaps. */
export function wetGround(): PBR {
  if (cache.has("wet")) return cache.get("wet")!;
  const S = 512, n = fbm(S, 4, 5, 5), fine = fbm(S, 64, 2, 11), pud = fbm(S, 3, 4, 33);
  const h = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, seam = i % 128 < 3 || j % 128 < 3 ? -0.6 : 0; h[k] = fine[k] * 0.6 + n[k] * 0.3 + seam; }
  const map = paint(S, (i, j) => { const k = j * S + i, wet = pud[k] > 0.6 ? 1 : pud[k] > 0.55 ? 0.5 : 0, seam = h[k] < -0.2, v = 0.42 + n[k] * 0.25 + fine[k] * 0.1 - wet * 0.22; return seam ? [44, 52, 46] : [88 * v * 1.4, 96 * v * 1.4, 102 * v * 1.4]; }, n);
  const rough = gray(S, (i, j) => { const k = j * S + i; return pud[k] > 0.6 ? 0.14 : pud[k] > 0.55 ? 0.38 : 0.8 - fine[k] * 0.15; });
  const r = { map: fromCanvas(map, true), normalMap: fromCanvas(normalFrom(h, S, 1.6), false), roughnessMap: fromCanvas(rough, false) }; cache.set("wet", r); return r;
}
/** Planks for crates and the wooden partition. */
export function wood(dark = false): PBR {
  const key = "wood" + dark; if (cache.has(key)) return cache.get(key)!;
  const S = 256, grain = fbm(S, 2, 5, 17), n = fbm(S, 8, 3, 19);
  const h = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, gap = j % 64 < 3 ? -0.8 : 0; h[k] = Math.sin((i / S) * 40 + grain[k] * 12) * 0.15 + gap + n[k] * 0.1; }
  const base = dark ? [92, 66, 46] : [150, 112, 72];
  const map = paint(S, (i, j) => { const k = j * S + i, v = 0.75 + Math.sin((i / S) * 40 + grain[k] * 12) * 0.12 + n[k] * 0.15 + (Math.floor(j / 64) % 2) * 0.06 - (j % 64 < 3 ? 0.5 : 0); return [base[0] * v, base[1] * v, base[2] * v]; }, n);
  const rough = gray(S, (i, j) => 0.66 + n[j * S + i] * 0.2);
  const r = { map: fromCanvas(map, true), normalMap: fromCanvas(normalFrom(h, S, 2), false), roughnessMap: fromCanvas(rough, false) }; cache.set(key, r); return r;
}
/** Corrugated, painted container metal with rust streaks and worn edges. */
export function container(color: [number, number, number]): PBR {
  const key = "cont" + color.join(); if (cache.has(key)) return cache.get(key)!;
  const S = 256, rust = fbm(S, 4, 5, 41), n = fbm(S, 16, 3, 43);
  const h = new Float32Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) h[j * S + i] = Math.abs(Math.sin((i / S) * Math.PI * 16)) * 0.6 + n[j * S + i] * 0.08;
  const map = paint(S, (i, j) => { const k = j * S + i, r = rust[k] * (0.5 + j / S * 0.7), rusty = r > 0.55, v = 0.8 + h[k] * 0.25; return rusty ? [120 * v + 30, 62 * v, 34 * v] : [color[0] * v, color[1] * v, color[2] * v]; }, n);
  const rough = gray(S, (i, j) => (rust[j * S + i] > 0.55 ? 0.85 : 0.45));
  const r = { map: fromCanvas(map, true), normalMap: fromCanvas(normalFrom(h, S, 3), false), roughnessMap: fromCanvas(rough, false) }; cache.set(key, r); return r;
}
/** Steel grating for catwalks. */
export function grating(): PBR {
  if (cache.has("grate")) return cache.get("grate")!;
  const S = 128; const h = new Float32Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) h[j * S + i] = i % 16 < 3 || j % 32 < 4 ? 1 : 0;
  const map = paint(S, (i, j) => (h[j * S + i] ? [156, 160, 162] : [58, 64, 68]), h);
  const rough = gray(S, (i, j) => (h[j * S + i] ? 0.4 : 0.9));
  const r = { map: fromCanvas(map, true), normalMap: fromCanvas(normalFrom(h, S, 3), false), roughnessMap: fromCanvas(rough, false) }; cache.set("grate", r); return r;
}
/** Animated water: two scrolling normal maps. */
export function waterNormal() {
  if (cache.has("water")) return cache.get("water")!.normalMap;
  const S = 256, a = fbm(S, 8, 4, 61); const c = normalFrom(a, S, 5);
  const t = fromCanvas(c, false); cache.set("water", { map: t, normalMap: t, roughnessMap: t }); return t;
}
/** Painted site marking (big letter, hatching) as a transparent decal. */
export function siteDecal(letter: string) {
  const [c, x] = canvas(512); x.clearRect(0, 0, 512, 512);
  x.strokeStyle = "rgba(242,194,48,0.85)"; x.lineWidth = 18; x.strokeRect(20, 20, 472, 472);
  x.save(); x.beginPath(); x.rect(20, 20, 472, 472); x.clip(); x.lineWidth = 10; for (let i = -512; i < 1024; i += 56) { x.beginPath(); x.moveTo(i, 20); x.lineTo(i + 120, 120); x.stroke(); }
  x.restore(); x.fillStyle = "rgba(242,194,48,0.92)"; x.font = "bold 300px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(letter, 256, 300);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Painted sign texture with text (area names). */
export function signTex(text: string, bg = "#123f45", fg = "#f2c230") {
  const [c, x] = canvas(512, 128); x.fillStyle = bg; x.fillRect(0, 0, 512, 128); x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(8, 8, 496, 112);
  x.fillStyle = fg; x.font = "bold 54px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Soft round sprite (smoke, sparks, glow). */
export function softSprite(inner = "rgba(255,255,255,1)", outer = "rgba(255,255,255,0)") {
  const [c, x] = canvas(128); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Smoke puff with noise. */
export function smokeSprite() {
  const S = 128, n = fbm(S, 4, 4, 71); const [c, x] = canvas(S); const img = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const d = Math.hypot(i - 64, j - 64) / 64, a = Math.max(0, 1 - d) ** 1.4 * (0.55 + n[j * S + i] * 0.6); const k = (j * S + i) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 225; img.data[k + 3] = Math.min(255, a * 255); }
  x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Bullet hole decal per material. */
export function holeTex(metal: boolean) {
  const [c, x] = canvas(64); const g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
  if (metal) { g.addColorStop(0, "rgba(20,20,22,1)"); g.addColorStop(0.25, "rgba(160,160,165,0.9)"); g.addColorStop(0.5, "rgba(60,60,64,0.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); }
  else { g.addColorStop(0, "rgba(10,10,10,1)"); g.addColorStop(0.2, "rgba(30,28,26,0.95)"); g.addColorStop(0.55, "rgba(60,58,55,0.45)"); g.addColorStop(1, "rgba(0,0,0,0)"); }
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
