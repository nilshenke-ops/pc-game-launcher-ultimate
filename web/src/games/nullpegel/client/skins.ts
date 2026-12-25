// Weapon finishes: generated patterns with wear (0..1) and a per-item random offset, so every piece looks slightly different.
import { cleanLoadout } from "../sim/data";
import type { Loadout } from "../sim/data";
import { readDeco, readLook } from "../sim/look";
import type { Deco } from "../sim/look";
import { ATLAS, emblemAtlas } from "./emblems";
import { finish, paint } from "./finishes";
import type { Tier } from "./finishes";
import * as THREE from "three";
import { surface } from "./assets";
import { fbm } from "./textures";

export const TIER_COLOR: Record<Tier, string> = { Einfach: "#9aa7ad", Solide: "#4fa3c7", Selten: "#7b6cf0", Edel: "#d34fd0", Legendär: "#f2c230" };
export const TIER_EN: Record<Tier, string> = { Einfach: "Plain", Solide: "Solid", Selten: "Rare", Edel: "Noble", Legendär: "Legendary" };

/** Look of a finish: roughness, metalness, size of the picture in metres, glow, colour shift with the viewing angle. */
const LOOK: Record<number, [number, number, number, number, number]> = { 1: [0.72, 0, 0.30, 0, 0], 2: [0.42, 0.05, 0.24, 0, 0], 3: [0.5, 0, 0.34, 0, 0], 4: [0.8, 0.25, 0.30, 0, 0], 5: [0.4, 0.1, 0.13, 0, 0], 6: [0.12, 0, 0.13, 0, 0], 7: [0.16, 0.35, 0.22, 0, 0.55], 8: [0.18, 0.9, 0.40, 0, 1], 9: [0.10, 0.1, 0.26, 0.18, 0], 10: [0.30, 0.55, 0.28, 0, 0], 11: [0.25, 0.2, 0.30, 1.2, 0], 12: [0.22, 0.45, 0.42, 0.9, 0.2] };
const TIME = { value: 0 };
/** Call every frame: Nordlicht drifts, Quallenlicht pulses. */
export function tickSkins(t: number) { TIME.value = t; }

const S = 512, texCache = new Map<number, THREE.Texture>();
const mixc = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k), step = (a: number, b: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Seamless picture of a finish. Driftwood uses the scanned planks of the town. */
export function pattern(id: number): THREE.Texture {
  const have = texCache.get(id); if (have) return have;
  if (id === 1) { const t = surface("planks", "c"); texCache.set(id, t); return t; }
  const c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d")!, f = finish(id), own = f && paint(f, S);
  if (own) x.putImageData(new ImageData(own, S, S), 0, 0); else
  if (id === 2) { // code flags side by side
    const F: ((q: number) => void)[] = [(q) => { x.fillStyle = "#e8b822"; x.fillRect(0, 0, q, q); x.fillStyle = "#1c3f86"; x.fillRect(0, q / 3, q, q / 3); }, (q) => { x.fillStyle = "#eee9dc"; x.fillRect(0, 0, q, q); x.fillStyle = "#b02a1e"; x.fillRect(q * 0.36, 0, q * 0.28, q); x.fillRect(0, q * 0.36, q, q * 0.28); }, (q) => { x.fillStyle = "#1c3f86"; x.fillRect(0, 0, q, q); x.fillStyle = "#eee9dc"; x.fillRect(q / 4, q / 4, q / 2, q / 2); }, (q) => { x.fillStyle = "#b02a1e"; x.fillRect(0, 0, q, q); x.fillStyle = "#e8b822"; x.beginPath(); x.moveTo(0, 0); x.lineTo(q, 0); x.lineTo(0, q); x.fill(); }, (q) => { for (let i = 0; i < 16; i++) { x.fillStyle = (i + (i >> 2)) % 2 ? "#eee9dc" : "#1c3f86"; x.fillRect((i % 4) * q / 4, (i >> 2) * q / 4, q / 4, q / 4); } }, (q) => { x.fillStyle = "#e8b822"; x.fillRect(0, 0, q, q); x.fillStyle = "#14171a"; x.beginPath(); x.arc(q / 2, q / 2, q * 0.27, 0, 7); x.fill(); }, (q) => { x.fillStyle = "#eee9dc"; x.fillRect(0, 0, q, q); x.strokeStyle = "#1c3f86"; x.lineWidth = q * 0.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(q, q); x.moveTo(q, 0); x.lineTo(0, q); x.stroke(); }, (q) => { x.fillStyle = "#14171a"; x.fillRect(0, 0, q, q); x.fillStyle = "#e8b822"; x.fillRect(0, 0, q / 2, q / 2); x.fillRect(q / 2, q / 2, q / 2, q / 2); }];
    for (let i = 0; i < 16; i++) { x.save(); x.beginPath(); x.rect((i % 4) * 128, (i >> 2) * 128, 128, 128); x.clip(); x.translate((i % 4) * 128, (i >> 2) * 128); F[(i * 3 + (i >> 2)) % 8](128); x.restore(); }
  } else if (id === 6) { // hand-painted tiles: four motifs in cobalt on glazed white
    for (let i = 0; i < 4; i++) { const X = (i % 2) * 256, Y = (i >> 1) * 256; x.save(); x.translate(X, Y); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); x.fillStyle = "#e9edee"; x.fillRect(0, 0, 256, 256); x.strokeStyle = x.fillStyle = "#1f4796"; x.lineCap = "round"; x.lineWidth = 5; for (const [a, b] of [[0, 0], [256, 0], [0, 256], [256, 256]]) for (const r of [22, 34, 50]) { x.beginPath(); x.arc(a, b, r, 0, 7); r === 34 ? x.fill() : x.stroke(); } x.translate(128, 128); x.lineWidth = 6;
      if (i === 0) { x.beginPath(); x.moveTo(-58, 28); x.quadraticCurveTo(0, 62, 58, 24); x.lineTo(44, 48); x.lineTo(-44, 50); x.closePath(); x.fill(); for (const [a, h] of [[-22, 62], [18, 74]]) { x.beginPath(); x.moveTo(a, 30); x.lineTo(a, -h); x.stroke(); x.beginPath(); x.moveTo(a + 4, -h + 8); x.quadraticCurveTo(a + 42, -h / 2, a + 4, 10); x.fill(); } } else if (i === 3) { for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.fillRect(-3, 0, 6, 66); x.strokeRect(6, 18, 20, 46); } x.beginPath(); x.arc(0, 0, 10, 0, 7); x.fill(); } else for (let k = 0; k < 8; k++) { x.rotate(Math.PI / 4); x.beginPath(); x.ellipse(0, -36, i === 1 ? 11 : 6, 28, 0, 0, 7); k % 2 || i === 1 ? x.fill() : x.stroke(); }
      x.restore(); x.strokeStyle = "#a9b0b0"; x.lineWidth = 3; x.strokeRect(X, Y, 256, 256); }
  } else {
    const n = fbm(S, id === 12 ? 3 : 4, 5, 100 + id * 3), n2 = fbm(S, 8, 4, 300 + id), im = x.createImageData(S, S), cells = id === 7 || id === 9 ? Array.from({ length: 70 }, (_, i) => [(Math.sin(i * 91.7 + id) * 0.5 + 0.5) * S, (Math.sin(i * 47.3 + 2) * 0.5 + 0.5) * S, (i * 0.618) % 1]) : [];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const k = j * S + i, u = i / S, v = j / S, h = n[k], g2 = n2[k]; let c3 = [0, 0, 0];
      if (id === 3) { const d = Math.abs(((h * 16) % 1) - 0.5) * 2, land = step(0.545, 0.55, h); c3 = mixc(mixc([116, 168, 184], [198, 218, 214], step(0.36, 0.52, h)), [226, 208, 158], land); c3 = mixc(c3, land ? [140, 112, 70] : [38, 84, 110], step(0.14, 0.05, d) * 0.75); if (Math.abs(h - 0.547) < 0.004) c3 = [60, 48, 34]; if (i % 128 < 2 || j % 128 < 2) c3 = mixc(c3, [120, 40, 40], 0.6); c3 = c3.map((q) => q * (0.86 + g2 * 0.24)); }
      else if (id === 4) { const r = h * 0.72 + g2 * 0.28, e = step(0.47, 0.52, r), d = step(0.55, 0.66, r); c3 = mixc([74 + g2 * 26, 92 + g2 * 26, 96 + g2 * 24], mixc([196, 98, 34], [92, 38, 20], d), e); const ring = step(0.035, 0, Math.abs(r - 0.485)); c3 = mixc(c3, [226, 142, 60], ring * 0.7).map((q) => q * (0.72 + n2[(k * 7 + 131) % n2.length] * 0.5)); }
      else if (id === 5) { const s = ((u * 4 + v * 4) % 1 + 1) % 1; c3 = s < 0.5 ? [232, 176, 26] : [20, 21, 23]; c3 = c3.map((q) => q * (0.8 + g2 * 0.38)); }
      else if (id === 7) { let a = 1e9, b = 1e9, q = 0; for (const [cx, cy, t] of cells) { const dx = Math.min(Math.abs(i - cx), S - Math.abs(i - cx)), dy = Math.min(Math.abs(j - cy), S - Math.abs(j - cy)), d = dx * dx + dy * dy; if (d < a) { b = a; a = d; q = t; } else if (d < b) b = d; } const e = step(0, 7, Math.sqrt(b) - Math.sqrt(a)), w = Math.sin(h * 40 + q * 20) * 0.5 + 0.5; c3 = mixc([120, 112, 104], mixc([232, 214, 222], [190, 222, 220], (q + w) / 2), 0.35 + e * 0.65); }
      else if (id === 8) c3 = [58 + h * 40, 62 + h * 40, 72 + h * 40];
      else if (id === 9) { let a = 1e9; for (const [cx, cy] of cells) a = Math.min(a, (i - cx) ** 2 + (j - cy) ** 2); const vein = step(0.06, 0, Math.abs(g2 - h)); c3 = mixc(mixc([96, 34, 4], [238, 150, 28], step(0.3, 0.7, h)), [255, 214, 110], vein * 0.55); if (a < 20) c3 = mixc(c3, [255, 230, 150], 0.7); }
      else if (id === 10) { const d = Math.min(Math.abs(h - 0.5), Math.abs(g2 - 0.52) * 1.5); c3 = mixc([17 + g2 * 14, 16 + g2 * 13, 17 + g2 * 13], [226, 168, 52], step(0.012, 0.005, d)); }
      else if (id === 11) { const s = step(0.55, 1, Math.sin(h * 34)), dots = step(0.62, 0.7, g2); c3 = mixc(mixc([8, 14, 44], [30, 60, 130], h), [70, 230, 255], s * 0.8 + dots * 0.35); }
      else { const band = Math.sin(v * 12.566 + h * 9), ray = 0.55 + 0.45 * Math.sin(u * 75.4 + g2 * 9), a = step(0.1, 1, band) * ray, b = step(0.3, 1, -band) * ray; c3 = mixc(mixc([7, 16, 38], [40, 240, 150], a), [150, 60, 220], b * 0.8); if (g2 > 0.735) c3 = [220, 235, 255]; }
      im.data[k * 4] = c3[0]; im.data[k * 4 + 1] = c3[1]; im.data[k * 4 + 2] = c3[2]; im.data[k * 4 + 3] = 255;
    } x.putImageData(im, 0, 0);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; texCache.set(id, t); return t;
}
let grainTex: THREE.Texture | null = null;
/** Fine grain and hair scratches for every weapon – the baked picture alone is too soft up close. */
function grain() {
  if (grainTex) return grainTex; const n = fbm(256, 32, 3, 77), c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!, im = x.createImageData(256, 256);
  for (let i = 0; i < n.length; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 70 + n[i] * 116; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0);
  for (let i = 0; i < 46; i++) { const a = Math.sin(i * 12.9) * 0.5, X = (i * 97) % 256, Y = (i * 151) % 256, l = 12 + (i * 37) % 60; x.strokeStyle = i % 3 ? "rgba(255,255,255,.35)" : "rgba(0,0,0,.35)"; x.lineWidth = 0.7; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }
  grainTex = new THREE.CanvasTexture(c); grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping; grainTex.anisotropy = 8; return grainTex;
}
const looks = (id: number): [number, number, number, number, number] => { const f = finish(id); return f?.fam ? [f.rough!, f.metal!, f.size!, f.glow!, f.iris!] : LOOK[id] ?? [0.5, 0, 0.3, 0, 0]; };
const matCache = new Map<string, THREE.MeshStandardMaterial>();
/** Stickers: seen from the side, five places at most. */
const STICK_HEAD = "uniform vec4 uSt[5], uSi[5]; uniform sampler2D uStick; float npStick;";
const STICK_BODY = `npStick = 0.0; for (int i = 0; i < 5; i++) { if (uSi[i].w < 0.5 || vOn.x * uSi[i].y < 0.3) continue; vec2 d = vec2((uSt[i].x - vOp.z) * uSi[i].y, vOp.y - uSt[i].y); float c = cos(uSt[i].z), s = sin(uSt[i].z); d = vec2(d.x * c + d.y * s, d.y * c - d.x * s) / uSt[i].w; if (max(abs(d.x), abs(d.y)) > 0.5) continue;
    vec2 cell = vec2(mod(uSi[i].x, ${ATLAS}.0), floor(uSi[i].x / ${ATLAS}.0)); vec4 p = texture2D(uStick, (cell + vec2(0.5 + d.x, 0.5 - d.y)) / ${ATLAS}.0); float a = p.a * smoothstep(uSi[i].z * 1.25 - 0.12, uSi[i].z * 1.25 - 0.04, npScr + 0.0001); diffuseColor.rgb = mix(diffuseColor.rgb, p.rgb / max(p.a, 0.01) * (0.92 + npG * 0.2), a); npStick = max(npStick, a); }`;
const stickers = (d: Deco) => ({
  uSt: { value: Array.from({ length: 5 }, (_, i) => { const s = d.st[i]; return s ? new THREE.Vector4(s.z / 1000, s.y / 1000, s.r * Math.PI / 180, 0.034 * s.s / 100) : new THREE.Vector4(); }) },
  uSi: { value: Array.from({ length: 5 }, (_, i) => { const s = d.st[i]; return s ? new THREE.Vector4(s.e, s.side ? 1 : -1, s.off / 100, 1) : new THREE.Vector4(); }) }, uStick: { value: d.st.length ? emblemAtlas() : grain() },
});
/** Paint on top of a weapon material (`look` as in sim/look.ts, 0 = bare weapon, only the fine grain). The alpha of the weapon picture says where paint sticks; with wear the edges go first, then scratches and whole patches. */
export function skinMaterial(base: THREE.MeshStandardMaterial, look: number, deco = ""): THREE.MeshStandardMaterial {
  const key = `${base.uuid}:${look}:${deco}`, have = matCache.get(key); if (have) return have;
  if (matCache.size > 160) for (const [k, m] of matCache) { m.dispose(); matCache.delete(k); if (matCache.size <= 120) break; } // trying out many looks in the workshop does not pile up
  const { id, wear, seed } = readLook(look), L = looks(id), m = base.clone(), dc = readDeco(deco), st = dc.st.length > 0; m.name = "gun";
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uPat: { value: id ? pattern(id) : grain() }, uGrain: { value: grain() }, uLook: { value: new THREE.Vector4(L[0], L[1], L[3], L[4]) }, uPlace: { value: new THREE.Vector4(1 / L[2], (seed * 0.6180339) % 1, (seed * 0.7548777) % 1, 0.1 + wear * 0.72) }, uTime: TIME, uKind: { value: id }, uWear: { value: wear } }, st ? stickers(dc) : {});
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOp; varying vec3 vOn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOp = position; vOn = normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vOp; varying vec3 vOn; uniform sampler2D uPat; uniform vec4 uLook, uPlace; uniform sampler2D uGrain; uniform float uTime, uKind, uWear; float npP, npG, npScr; vec3 npPat; ${st ? STICK_HEAD : ""}`)
      .replace("#include <map_fragment>", `vec4 npT = texture2D(map, vMapUv); vec3 npN = abs(vOn); vec2 npQ = npN.x > max(npN.y, npN.z) ? vOp.zy : npN.y > npN.z ? vOp.zx + vec2(0.0, 0.31) : vOp.xy + 0.57;
        vec2 npQ0 = npQ; npQ = npQ * uPlace.x + uPlace.yz; vec3 npW = pow(npN, vec3(10.0)); npW /= npW.x + npW.y + npW.z; vec2 npS = uPlace.yz + vec2(uKind == 12.0 ? uTime * 0.045 : 0.0, 0.0);
        npPat = texture2D(uPat, vOp.zy * uPlace.x + npS).rgb * npW.x + texture2D(uPat, (vOp.zx + vec2(0.0, 0.31)) * uPlace.x + npS).rgb * npW.y + texture2D(uPat, (vOp.xy + 0.57) * uPlace.x + npS).rgb * npW.z;
        npG = texture2D(uGrain, npQ0 * 16.0).r - 0.5; npScr = clamp((texture2D(uGrain, npQ0 * vec2(3.1, 7.3) + uPlace.yz).r - 0.5) * 1.6 + npG * 0.7 + 0.5, 0.0, 1.0);
        float npOff = max(0.0, uWear - 0.36) * 1.15 * smoothstep(0.62, 0.36, npScr); npP = uKind < 0.5 ? 0.0 : smoothstep(uPlace.w, uPlace.w + 0.28, (npT.a - 0.25) / 0.75 + npG * 0.12 - npOff);
        float npL = 0.62 + 0.38 * smoothstep(0.0, 0.08, dot(npT.rgb, vec3(0.33))); if (uKind == 1.0) npPat = mix(vec3(dot(npPat, vec3(0.33))), npPat, 0.45) * 1.5;
        npPat *= mix(1.06, 0.72, uWear * smoothstep(0.7, 0.2, npScr)); diffuseColor.rgb = mix(npT.rgb, npPat * npL, npP) * (1.0 + npG * 0.42); diffuseColor.a = 1.0; ${st ? STICK_BODY : ""}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, clamp(uLook.x + (roughnessFactor - 0.5) * 0.35 + (uWear - 0.36) * 0.3, 0.06, 1.0), npP); ${st ? "roughnessFactor = mix(roughnessFactor, 0.34, npStick);" : ""} roughnessFactor = clamp(roughnessFactor + npG * 0.45, 0.05, 1.0);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, uLook.y, npP); ${st ? "metalnessFactor *= 1.0 - npStick; npP *= 1.0 - npStick;" : ""}`)
      .replace("#include <lights_physical_fragment>", "{ float c = 1.0 - abs(dot(normalize(vViewPosition), normal)); vec3 ir = 0.5 + 0.5 * cos(6.2832 * (c * 1.1 + npQ.x * 0.35 + npQ.y * 0.22 + npPat.r * 1.6 + vec3(0.0, 0.33, 0.67))); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.35 + ir * ir * 0.62, uLook.w * npP); }\n#include <lights_physical_fragment>")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float pulse = uKind == 11.0 ? 0.55 + 0.45 * sin(uTime * 2.4 + npQ.x * 3.0) : uKind == 12.0 ? 0.8 + 0.2 * sin(uTime * 1.3) : 1.0; vec3 g = npPat * npPat; totalEmissiveRadiance += g * uLook.z * pulse * npP; }");
  };
  m.customProgramCacheKey = () => (st ? "np-skin-st" : "np-skin"); matCache.set(key, m); return m;
}
/** Small picture of a finish for the menus. */
const swatches = new Map<number, string>();
export function swatch(id: number): string {
  let u = swatches.get(id); if (u !== undefined) return u; const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d")!, f = finish(id), own = f && paint(f, 96);
  if (own) x.putImageData(new ImageData(own, 96, 96), 0, 0); else if (id) { const im = pattern(id).image as CanvasImageSource & { width: number; height: number }; x.drawImage(im, 0, 0, im.width / 2, im.height / 2, 0, 0, 96, 96); } else { const g = x.createLinearGradient(0, 0, 96, 96); g.addColorStop(0, "#5b6468"); g.addColorStop(1, "#23292c"); x.fillStyle = g; x.fillRect(0, 0, 96, 96); }
  u = c.toDataURL("image/jpeg", 0.8); swatches.set(id, u); return u;
}

const LOAD_KEY = "nullpegel.loadout.v1";
/** Own selection of weapons for the buy menu, kept on this device. */
export function loadLoadout(): Loadout { try { return cleanLoadout(JSON.parse(localStorage.getItem(LOAD_KEY) ?? "null")); } catch { return cleanLoadout(null); } }
export function saveLoadout(l: Loadout) { try { localStorage.setItem(LOAD_KEY, JSON.stringify(l)); } catch { /* storage blocked */ } }
