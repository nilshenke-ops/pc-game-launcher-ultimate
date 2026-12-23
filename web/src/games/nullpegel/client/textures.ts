// Small pictures drawn at start-up (canvas): water, sprites, bullet holes, plates, adverts. Walls and ground come from public/nullpegel.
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
/** Animated water: two scrolling normal maps. */
let water: THREE.Texture | null = null;
export function waterNormal() { return water ??= fromCanvas(normalFrom(fbm(256, 8, 4, 61), 256, 5), false); }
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

const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.own = true; return t; };
/** Eats irregular holes into what was painted, so it looks weathered. */
function weather(x: CanvasRenderingContext2D, w: number, h: number, keep: number, seed: number) { const n = fbm(256, 6, 5, seed), im = x.getImageData(0, 0, w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = n[(Math.floor(j * 256 / w) % 256) * 256 + Math.floor(i * 256 / w)], k = Math.min(1, Math.max(0, (v - keep) * 14)); im.data[(j * w + i) * 4 + 3] *= k * (0.72 + v * 0.3); } x.putImageData(im, 0, 0); }
/** Enamel street plate with a chipped rim. */
export const plate = (text: string) => canvasTex(512, 128, (x, w, h) => { x.fillStyle = "#e9dfc6"; x.fillRect(0, 0, w, h); x.strokeStyle = "#1d3f63"; x.lineWidth = 9; x.strokeRect(11, 11, w - 22, h - 22); x.fillStyle = "#1d3f63"; x.textAlign = "center"; x.textBaseline = "middle"; let s = 62; do { x.font = `700 ${s}px Georgia, serif`; s -= 2; } while (x.measureText(text).width > w - 60); x.fillText(text, w / 2, h / 2 + 4); const n = fbm(256, 5, 5, text.length * 7 + 3), im = x.getImageData(0, 0, w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = n[(j * 2 % 256) * 256 + (i >> 1)], e = Math.min(i, j, w - i, h - j), k = (j * w + i) * 4, r = v < 0.34 + (e < 14 ? 0.1 : 0), d = 0.8 + v * 0.35; for (let c = 0; c < 3; c++) im.data[k + c] = r ? [92, 52, 32][c] * (0.6 + v) : im.data[k + c] * d; } x.putImageData(im, 0, 0); });
/** Site letter sprayed on a wall: red paint with drips. */
export const spray = (text: string) => canvasTex(512, 512, (x, w, h) => { x.strokeStyle = x.fillStyle = "#b3201a"; x.lineCap = x.lineJoin = "round"; const line = (p: number[][], lw: number) => { x.lineWidth = lw; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a * w, b * h) : x.moveTo(a * w, b * h)); x.stroke(); };
  const L = text === "A" ? [[[0.24, 0.80], [0.5, 0.18], [0.76, 0.80]], [[0.33, 0.58], [0.68, 0.57]]] : [[[0.3, 0.8], [0.29, 0.2], [0.55, 0.19], [0.68, 0.27], [0.67, 0.4], [0.54, 0.47], [0.31, 0.48]], [[0.54, 0.47], [0.72, 0.56], [0.73, 0.7], [0.6, 0.8], [0.3, 0.8]]];
  x.globalAlpha = 0.16; for (const p of L) for (let k = 5; k > 0; k--) line(p, 46 + k * 9); x.globalAlpha = 1; for (const p of L) line(p, 44); for (let i = 0; i < 700; i++) { const a = Math.random() * 6.28, r = (0.2 + Math.random() * 0.26) * w; x.globalAlpha = Math.random() * 0.4; x.beginPath(); x.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, Math.random() * 2.2, 0, 7); x.fill(); }
  x.globalAlpha = 0.9; for (const a of [0.27, 0.45, 0.62, 0.74]) { x.fillRect(a * w, 0.6 * h, 5, (0.22 + (a * 7 % 1) * 0.14) * h); } x.globalAlpha = 1; weather(x, w, h, 0.3, text.charCodeAt(0)); });
/** Old painted advertisement (made-up shops of the town). */
export const advert = (i: number) => canvasTex(1024, 640, (x, w, h) => { const [bg, fg, a, b, c] = [["#2f5a78", "#efe2bf", "Fischhalle", "JANSSEN", "täglich frischer Fang"], ["#8e2f22", "#f1dfb4", "Tee & Taue", "BRODERSEN", "am alten Siel"], ["#d2a640", "#4a2415", "Limonade", "SONNENDEICH", "eiskalt aus dem Keller"], ["#3f6148", "#f0e6c8", "Segel · Netze", "PETERSEN & CO", "seit Großvaters Zeiten"]][i % 4]; x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 12; x.strokeRect(30, 30, w - 60, h - 60); x.lineWidth = 3; x.strokeRect(52, 52, w - 104, h - 104); x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; const fit = (t: string, y: number, s: number, f: string) => { do { x.font = `${f} ${s}px Georgia, serif`; s -= 3; } while (x.measureText(t).width > w - 170); x.fillText(t, w / 2, y * h); }; fit(a, 0.25, 120, "italic 700"); fit(b, 0.52, 190, "900"); fit(c, 0.79, 74, "italic 400"); weather(x, w, h, 0.36, 40 + i); });
/** Muzzle flash: a hot core with ragged petals. */
export const flashSprite = () => { const c = document.createElement("canvas"), S = c.width = c.height = 256, x = c.getContext("2d")!; x.translate(S / 2, S / 2); x.globalCompositeOperation = "lighter";
  const blob = (r: number, a: string, b: string) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, a); g.addColorStop(0.35, b); g.addColorStop(1, "rgba(255,90,10,0)"); x.fillStyle = g; x.fillRect(-S / 2, -S / 2, S, S); }; blob(118, "rgba(255,190,90,.55)", "rgba(255,120,30,.22)");
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + Math.sin(i * 7.1) * 0.2, l = 48 + Math.abs(Math.sin(i * 12.9)) * 74, w = 7 + Math.abs(Math.sin(i * 4.3)) * 12; x.save(); x.rotate(a); const g = x.createLinearGradient(0, 0, l, 0); g.addColorStop(0, "rgba(255,246,214,.75)"); g.addColorStop(0.4, "rgba(255,186,80,.5)"); g.addColorStop(1, "rgba(255,90,20,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(0, -w * 0.4); x.quadraticCurveTo(l * 0.45, -w, l, 0); x.quadraticCurveTo(l * 0.45, w, 0, w * 0.4); x.fill(); x.restore(); } blob(46, "rgba(255,255,240,1)", "rgba(255,230,160,.7)"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
