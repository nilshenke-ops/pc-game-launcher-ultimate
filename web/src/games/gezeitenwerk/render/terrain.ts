import * as THREE from "three";
import type { Geo } from "../world/geo";
import type { Sim } from "../sim/sim";
import type { World } from "../world/load";
import { LINES, roofAt } from "../world/roof";
import { HALF, N, PATHS, STEP, regionWeights, type Terrain } from "../world/terrain";
import { FARSHADE, patch, U } from "./gl";
const Q = 60, SZ = Q * STEP, C = (N - 1) / Q, STEPS = [1, 2, 4, 12];

function regionTextures(): [THREE.DataTexture, THREE.DataTexture] { const S = 192, a = new Uint8Array(S * S * 4), b = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const w = regionWeights((i + 0.5) / S * 3000 - 1500, (j + 0.5) / S * 3000 - 1500), k = (j * S + i) * 4; for (let q = 0; q < 4; q++) { a[k + q] = w[q] * 255; if (q < 3) b[k + q] = w[q + 4] * 255; } } return [a, b].map((d) => { const t = new THREE.DataTexture(d, S, S); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }) as [THREE.DataTexture, THREE.DataTexture]; }

export function arrayTexture(data: Uint8Array, S: number, srgb: boolean, aniso: number): THREE.DataArrayTexture { const t = new THREE.DataArrayTexture(data as Uint8Array<ArrayBuffer>, S, S, data.length / (S * S * 4)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }

/** ground look, also used for cave roofs and boulders. Neighbours meet along their heights, so no edge is drawn with a ruler */
export function groundMaterial(w: World, aniso: number, opt: { rockOnly?: boolean; high: boolean }): THREE.MeshStandardMaterial {
  if (!shared) { const [ra, rb] = regionTextures(); shared = { tA: { value: arrayTexture(w.albedo, w.size, true, aniso) }, tD: { value: arrayTexture(w.detail, w.size, false, aniso) }, tR0: { value: ra }, tR1: { value: rb } }; }
  const rock = !!opt.rockOnly;
  return patch(new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }), {
    uniforms: { ...shared, uWear: WEAR },
    fPars: `precision highp sampler2DArray; uniform sampler2DArray tA, tD; uniform sampler2D tR0, tR1, uHeight, uCave, uWear; ${FARSHADE} float gwR = 0.95; vec3 gwN; float gwAO = 1.0; float gwShine = 0.0; float gwFar = 0.0;
    void lay(vec2 uv, float l, float w, inout vec4 c, inout vec4 d) { if (w > 0.01) { vec4 t = vec4(0.0), e = vec4(0.0); if (gwFar < 0.99) { t = texture(tA, vec3(uv, l)) * (1.0 - gwFar); e = texture(tD, vec3(uv, l)) * (1.0 - gwFar); } if (gwFar > 0.01) { vec2 u2 = mat2(0.8, 0.6, -0.6, 0.8) * uv * 0.11; t += texture(tA, vec3(u2, l)) * gwFar; e += texture(tD, vec3(u2, l)) * gwFar; } float q = w * mix(0.12, 1.6, t.a * t.a); c += vec4(t.rgb, 1.0) * q; d += e * q; } }
    vec4 band(float L, vec3 p, float w, float n) { float y = p.y + (n - 0.5) * 5.0 + dot(p.xz, vec2(0.05, 0.035)); float a = texture2D(uNoise, vec2(y * 0.071, 0.31 + dot(p.xz, vec2(0.0011)))).r, b = texture2D(uNoise, vec2(y * 0.27, 0.77 + dot(p.xz, vec2(0.0023)))).g; return vec4(a, b, smoothstep(0.50, 0.56, a), smoothstep(0.44, 0.40, b)); }`,
    fColor: `{ vec3 wn = normalize(vWN); vec2 ruv = vW.xz / 3000.0 + 0.5; vec4 a = texture2D(tR0, ruv), b = texture2D(tR1, ruv); float y = vW.y, dist = length(vW - uCam); gwFar = smoothstep(35.0, 130.0, dist);
      vec4 nz = texture2D(uNoise, vW.xz * 0.0063); vec4 nz2 = texture2D(uNoise, vW.xz * 0.047); float j = (nz.r - 0.5) * 5.0 + (nz2.g - 0.5) * 2.4; float yy = y + j;
      vec2 he = vec2(4.5 / 3000.0, 0.0); float h0 = texture2D(uHeight, ruv - he.xy).r, h1 = texture2D(uHeight, ruv + he.xy).r, h2 = texture2D(uHeight, ruv - he.yx).r, h3 = texture2D(uHeight, ruv + he.yx).r; vec3 hn = normalize(vec3(h0 - h1, 9.0, h2 - h3)); float hollow = clamp(((h0 + h1 + h2 + h3) * 0.25 - y) * 0.28, -0.6, 1.0);
      float wy = min(wn.y, mix(wn.y, hn.y, 0.75)), cave = texture2D(uCave, ruv).r; float wear = ${rock ? "0.0" : "texture2D(uWear, ruv).r"};
      ${rock ? "wy = wn.y; cave = 0.0; hollow = 0.0;" : ""}
      float gold = a.r, silver = b.b, dark = clamp(b.r + b.g * 0.75, 0.0, 1.0);
      float steep = smoothstep(0.80, 0.64, wy + (nz2.r - 0.5) * 0.26); float scree = smoothstep(0.97, 0.80, wy + (nz2.g - 0.5) * 0.14) * (1.0 - steep);
      float wet = smoothstep(3.6, 1.0, yy), dry = smoothstep(3.0, 6.0, yy), patchy = smoothstep(0.42, 0.60, nz.g + (nz2.r - 0.5) * 0.45);
      float w0=0.0,w1=0.0,w2=0.0,w3=0.0,w4=0.0,w5=0.0,w6=0.0,w7=0.0;
      ${rock ? "steep = 1.0; scree = 0.0;" : ""}
      float gr = dry * (0.45 + 0.55 * patchy); w2 += a.r * gr; w0 += a.r * (1.0 - gr) * (1.0 - 0.75 * smoothstep(1.5, -3.0, yy)); w1 += a.r * 0.75 * smoothstep(1.5, -3.0, yy);
      w7 += a.g * (0.40 + 0.60 * wet) * (1.0 - 0.6 * dry * patchy); w2 += a.g * (0.60 * (1.0 - wet) + (0.40 + 0.60 * wet) * 0.6 * dry * patchy);
      w4 += a.b * (0.55 + 0.45 * (1.0 - patchy)); w0 += a.b * 0.45 * patchy;
      w5 += a.a * (0.45 + 0.4 * wet); float ga = a.a * (0.55 - 0.4 * wet); w2 += ga * dry * patchy; w0 += ga * (1.0 - dry * patchy);
      w6 += b.r * (0.75 + 0.25 * (1.0 - patchy)); w7 += b.r * 0.25 * patchy;
      w1 += b.g * (0.5 + 0.3 * patchy) ; w6 += b.g * (0.5 - 0.3 * patchy);
      w3 += b.b * (0.62 - 0.40 * patchy); w2 += b.b * 0.40 * patchy; w1 += b.b * 0.38 * nz2.b;
      float s7 = w0 + w1 + w2 + w3 + w4 + w5 + w6 + w7; float sc = scree * (1.0 - a.b * 0.6) * 0.9; w0 *= 1.0 - sc * 0.8; w1 *= 1.0 - sc; w2 *= 1.0 - sc; w4 *= 1.0 - sc; w5 *= 1.0 - sc; w7 *= 1.0 - sc; if (dark > 0.5) w6 += s7 * sc; else w3 += s7 * sc;
      float tr = wear * (1.0 - steep); w2 *= 1.0 - tr; w3 *= 1.0 - 0.6 * tr; w1 += s7 * tr * 0.8;
      w0 *= 1.0 - cave; w1 *= 1.0 - cave; w2 *= 1.0 - cave; w3 *= 1.0 - cave; w4 *= 1.0 - cave; w5 *= 1.0 - cave; w6 = mix(w6, s7 * 0.7, cave); w7 = mix(w7, s7 * 0.3, cave);
      vec4 c = vec4(0.0), d = vec4(0.0); vec2 uv = vW.xz * 0.21; float flatw = 1.0 - steep; vec3 nb = vec3(0.0); vec3 col = vec3(0.0); vec4 det = vec4(0.5, 0.5, 0.9, 1.0);
      if (flatw > 0.01) {
        lay(uv, 0.0, w0, c, d); lay(uv, 1.0, w1, c, d); lay(uv * 0.9, 2.0, w2, c, d); lay(uv * 0.62, 3.0, w3, c, d); lay(uv * 0.5, 4.0, w4, c, d); lay(uv, 5.0, w5, c, d); lay(uv * 0.55, 6.0, w6, c, d); lay(uv, 7.0, w7, c, d); float s = max(c.a, 1e-4); c /= s; det = d / s; col = c.rgb;
        // the grass of each region has its own colour
        float gs = clamp(w2 / max(s7, 1e-3), 0.0, 1.0), lu = dot(col, vec3(0.3, 0.6, 0.1)); col = mix(col, lu * vec3(2.05, 1.52, 0.66), gs * gold * 0.82); col = mix(col, lu * vec3(1.55, 1.62, 1.42), gs * silver * 0.88); col = mix(col, lu * vec3(0.62, 1.15, 0.62), gs * a.g * 0.6);
        col = mix(col, col * vec3(1.30, 0.80, 0.80), a.b * smoothstep(0.52, 0.72, nz.g) * 0.55); // brine
        nb = vec3((det.r - 0.5) * 2.0, 0.0, (det.g - 0.5) * 2.0) * (0.9 + 0.7 * dark);
        // ribs the ebb leaves in the mud flats
        float flatm = smoothstep(0.93, 0.985, wn.y) * smoothstep(3.4, 1.6, y) * (a.r + a.g * 0.7 + a.a * 0.6) * smoothstep(90.0, 30.0, dist); if (flatm > 0.01) { float ph = dot(vW.xz, vec2(3.9, 2.1)) + nz2.r * 19.0 + nz.g * 30.0; float rs = smoothstep(0.35, 0.62, texture2D(uNoise, vW.xz * 0.017).g); nb.xz += vec2(0.88, 0.47) * cos(ph) * 0.42 * flatm * rs; col *= 1.0 + 0.12 * sin(ph) * flatm * rs; }
      }
      if (steep > 0.01) { float L = mix(3.0, 6.0, step(0.5, dark + (nz2.r - 0.5) * 0.3)); vec3 ax = pow(abs(wn), vec3(5.0)); ax /= ax.x + ax.y + ax.z; vec3 q = vW * (L > 4.0 ? 0.12 : 0.135);
        vec4 cx = texture(tA, vec3(q.zy, L)), cy = texture(tA, vec3(q.xz, L)), cz = texture(tA, vec3(q.xy, L)), dx = texture(tD, vec3(q.zy, L)), dy = texture(tD, vec3(q.xz, L)), dz = texture(tD, vec3(q.xy, L)); vec4 rc = cx * ax.x + cy * ax.y + cz * ax.z, rd = dx * ax.x + dy * ax.y + dz * ax.z;
        { float fw = smoothstep(30.0, 140.0, dist); if (fw > 0.01) { vec3 p2 = vW * 0.031 + 0.37; vec4 f = texture(tA, vec3(p2.zy, L)) * ax.x + texture(tA, vec3(p2.xz, L)) * ax.y + texture(tA, vec3(p2.xy, L)) * ax.z; rc = mix(rc, f * (0.75 + 0.5 * rc.a), fw * 0.8); } }
        vec3 rn = vec3(0.0, -(dx.g - 0.5), dx.r - 0.5) * ax.x + vec3(dy.r - 0.5, 0.0, dy.g - 0.5) * ax.y + vec3(dz.r - 0.5, -(dz.g - 0.5), 0.0) * ax.z; rn *= 2.4;
        vec4 B = band(L, vW, 0.0, nz.r); float side = 1.0 - ax.y; B.w *= smoothstep(0.40, 0.58, nz.b * 0.4 + nz2.r * 0.7) * (1.0 - 0.7 * a.b); vec3 warm = dark > 0.5 ? vec3(0.95, 0.97, 1.05) : mix(vec3(1.26, 1.10, 0.90), vec3(0.96, 1.00, 1.00), B.z); vec3 r3 = rc.rgb * mix(vec3(1.0), warm * (0.62 + 0.72 * B.y), side) * mix(1.0, 0.45, B.w * side * 0.85);
        r3 *= mix(vec3(1.0), vec3(1.22, 1.04, 0.86), a.r * 0.5 * (1.0 - dark)) * mix(vec3(1.0), vec3(1.35, 1.30, 1.28), a.b * 0.8) * mix(vec3(1.0), vec3(1.30, 1.06, 0.98), a.a * 0.6);
        rn.y += (B.w * 0.9 - B.z * 0.15) * side; float fl = texture2D(uNoise, vec2((vW.x + vW.z) * 0.033, vW.y * 0.006)).g; r3 *= mix(1.0, 0.72 + 0.5 * fl, side * 0.8); // water marks
        float moss = smoothstep(0.45, 0.80, wn.y + (nz2.r - 0.5) * 0.5 + (nz.r - 0.5) * 0.35) * (1.0 - 0.85 * dark) * (1.0 - 0.9 * silver) * (1.0 - 0.9 * a.b) * (1.0 - cave) * smoothstep(2.0, 6.0, y); r3 = mix(r3, mix(vec3(0.085, 0.135, 0.040), vec3(0.20, 0.16, 0.06), a.r * 0.6) * (0.5 + 1.1 * nz2.g), moss * 0.8);
        float lich = smoothstep(0.66, 0.80, nz2.g) * smoothstep(0.35, 0.7, silver + 0.4 * (1.0 - dark)); r3 = mix(r3, vec3(0.42, 0.40, 0.26), lich * 0.35); float tidal = smoothstep(uFlood + 0.8, uFlood - 0.8, y + (nz2.g - 0.5) * 1.6) * (1.0 - b.g * 0.4); r3 = mix(r3, r3 * vec3(0.42, 0.50, 0.40), tidal * 0.8);
        col = mix(col, r3, steep); det = mix(det, rd, steep); nb = mix(nb, rn, steep); }
      col *= 0.80 + 0.42 * nz.r + 0.1 * (nz2.g - 0.5); col = mix(col, col * vec3(1.05, 1.0, 0.92), nz.g * 0.4); col *= 1.0 - 0.42 * max(hollow, 0.0) + 0.16 * max(-hollow, 0.0);
      float we = gwWet(y, uSea) * (1.0 - 0.6 * steep * (1.0 - uWet)); float pud = ${rock ? "0.0" : "smoothstep(0.60, 0.50, nz2.g + nz.b * 0.25 + (det.g - 0.5) * 0.1) * smoothstep(0.955, 0.99, wn.y) * (1.0 - wear * 0.3)"}; float low = smoothstep(0.35, 0.85, gwMark(y)) * step(uSea, y); pud *= max(low * smoothstep(2.6, 1.2, y + nz.r * 1.2), uWet * 0.85 * smoothstep(0.3, 0.9, uWet));
      float oil = b.r * (1.0 - steep) * smoothstep(0.018, 0.0, abs(texture2D(uNoise, vW.xz * 0.011 + 0.4).r - 0.5)) * smoothstep(0.45, 0.6, nz.b + 0.2); col = mix(col, vec3(0.012, 0.011, 0.014), oil * 0.92);
      col *= 1.0 - 0.45 * we; gwR = mix(det.b, 0.30, we * 0.85); gwR = mix(gwR, 0.05, pud); gwR = mix(gwR, 0.20, oil); col = mix(col, col * 0.55, pud); gwAO = mix(det.a, 1.0, max(pud, oil)); gwShine = max(pud, oil * 0.4); diffuseColor.rgb = col * mix(1.0, gwAO, 0.85); float nk = 1.0 - smoothstep(60.0, 420.0, dist) * 0.55; gwN = normalize(mix(wn + nb * nk * (1.0 - 0.35 * we), vec3(0.0, 1.0, 0.0), gwShine * 0.92)); }`,
    fRough: "roughnessFactor = gwR;", fNormal: "normal = normalize((viewMatrix * vec4(gwN, 0.0)).xyz);", fEnd: "outgoingLight *= 1.0 - 0.6 * gwFarShade(vW, length(vW - uCam));",
  }, `ground${rock ? 1 : 0}`);
}
let shared: Record<string, { value: THREE.Texture }> | null = null;
/** where feet and wheels have pressed the ground: ways that belong to the island and what is added while playing */
const WS = 1024; export const WEAR = { value: null as THREE.DataTexture | null };
export class Wear {
  private d = new Uint8Array(WS * WS); readonly tex: THREE.DataTexture; private dirty = false; private wait = 0;
  constructor(geo: Geo) { this.tex = new THREE.DataTexture(this.d, WS, WS, THREE.RedFormat); this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; this.tex.unpackAlignment = 1; WEAR.value = this.tex;
    const way = (p: number[][], w: number, k: number) => { for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, L = Math.hypot(dx, dz), n = Math.ceil(L / 1.4); for (let q = 0; q <= n; q++) { const t = q / n, s = L * t, o = Math.sin(s * 0.05 + ax) * Math.min(4, L * 0.04) * Math.sin(t * Math.PI); this.press(ax + dx * t - (dz / L) * o, az + dz * t + (dx / L) * o, w, k); } } };
    for (const q of PATHS) way(q.pts, 2.6, 190); const s = geo.sites, home = [s.spawn.x, s.spawn.z]; way([home, [s.towers[0].x - 3, s.towers[0].z + 8]], 1.7, 200); way([home, [s.crash.x, s.crash.z]], 1.9, 180); for (const n of s.nodes.slice(0, 7)) way([home, [n.x, n.z]], 1.5, 150); this.tex.needsUpdate = true; }
  /** round soft print */
  press(x: number, z: number, r: number, k: number) { const u = ((x + HALF) / 3000) * WS - 0.5, v = ((z + HALF) / 3000) * WS - 0.5, R = (r / 3000) * WS + 0.7; for (let b = Math.max(0, Math.ceil(v - R)); b <= Math.min(WS - 1, v + R); b++) for (let a = Math.max(0, Math.ceil(u - R)); a <= Math.min(WS - 1, u + R); a++) { const f = 1 - Math.hypot(a - u, b - v) / R; if (f <= 0) continue; const q = b * WS + a, n = Math.max(this.d[q], Math.min(255, k * Math.min(1, f * 1.8))); if (n !== this.d[q]) { this.d[q] = n; this.dirty = true; } } }
  /** a step more on the same spot */
  tread(x: number, z: number, r: number, add: number) { const u = Math.round(((x + HALF) / 3000) * WS - 0.5), v = Math.round(((z + HALF) / 3000) * WS - 0.5); if (u < 1 || v < 1 || u > WS - 2 || v > WS - 2) return; this.press(x, z, r, Math.min(210, this.d[v * WS + u] + add)); }
  private last = new Map<unknown, [number, number]>();
  private walk(who: unknown, x: number, z: number, y: number, r: number, add: number, gap: number, t: Terrain) { const o = this.last.get(who); if (!o) { this.last.set(who, [x, z]); return; } if (Math.hypot(x - o[0], z - o[1]) < gap) return; o[0] = x; o[1] = z; if (y - t.at(x, z) < 0.5) this.tread(x, z, r, add); }
  update(dt: number, sim: Sim) { const t = sim.geo.terrain, p = sim.g.player; this.walk("me", p.x, p.z, p.y, 1.1, 7, 1.5, t); for (const v of sim.g.vehicles) if (v.kind === "wagen") this.walk(v.id, v.x, v.z, v.y, 2, 22, 1.5, t); this.wait -= dt; if (this.dirty && this.wait <= 0) { this.dirty = false; this.wait = 6; this.tex.needsUpdate = true; } }
  dispose() { this.tex.dispose(); WEAR.value = null; }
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
