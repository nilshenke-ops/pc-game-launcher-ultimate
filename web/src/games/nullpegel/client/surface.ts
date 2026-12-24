// World-space surface shading on top of the scanned textures: dirt at the foot of the walls, rain streaks,
// limewash, rust, puddles, sand between the bricks and baked contact shadows.
import * as THREE from "three";
import type { World } from "../sim/map";
import { surface } from "./assets";
import type { Surface } from "./assets";

/** Blurred occupancy of everything taller than knee height – cheap, stable ambient occlusion for ground and walls. */
export function occlusionTexture(w: World) {
  const S = 4, W = w.w * S, H = w.d * S; let a = new Float32Array(W * H), b = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = w.m.cells[Math.floor(y / S) * w.w + Math.floor(x / S)]; a[y * W + x] = w.m.style === "solids" ? (w.inside((x + 0.5) / S, (c.ch === "x" || c.ch === "%" ? 0 : c.top) + 0.45, (y + 0.5) / S) ? 1 : 0) : c.ch === "w" ? 0 : Math.min(1, Math.max(0, c.top / 1.1)); }
  const R = 3;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -R; k <= R; k++) s += a[y * W + Math.min(W - 1, Math.max(0, x + k))]; b[y * W + x] = s / (2 * R + 1); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -R; k <= R; k++) s += b[Math.min(H - 1, Math.max(0, y + k)) * W + x]; a[y * W + x] = s / (2 * R + 1); }
  }
  const d = new Uint8Array(W * H); for (let i = 0; i < d.length; i++) d[i] = a[i] * 255;
  const t = new THREE.DataTexture(d, W, H, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

const COMMON = `
varying vec3 vWp; varying vec3 vWn; varying vec4 vTint; uniform sampler2D uOcc; uniform vec2 uDim; uniform sampler2D uMap2; uniform sampler2D uNor2;
float npH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float npN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(npH(i), npH(i+vec2(1,0)), f.x), mix(npH(i+vec2(0,1)), npH(i+vec2(1,1)), f.x), f.y); }
float npF(vec2 p){ return npN(p)*0.55 + npN(p*2.13+7.1)*0.28 + npN(p*4.4+3.7)*0.17; }
`;
// every fragment block fills npC (colour), npX (normal x,y + roughness) and npOcc (contact shadow)
const PLAIN = `npC *= vTint.rgb * (0.82 + npF(vWp.xz * 0.9 + vWp.y) * 0.36); npOcc = exp(-max(vWp.y, 0.0) * 4.0) * (1.0 - step(0.5, vWn.y)) * 0.6 * step(-0.02, vWp.y);`;
const GROUND = `
{ vec2 q = vWp.xz; npOcc = smoothstep(0.02, 0.62, texture2D(uOcc, q / uDim).r); if (abs(vWn.y) < 0.5) { q = abs(vWn.x) > 0.6 ? vWp.zy : vWp.xy; npOcc = 0.0; }
  float big = npF(q * 0.12), mid = npF(q * 0.55 + 9.0), fine = npF(q * 3.1);
  vec3 sand = texture2D(uMap2, q / 3.4).rgb; sand = mix(sand, texture2D(uMap2, q.yx / 9.7).rgb, 0.4); vec4 sn = texture2D(uNor2, q / 3.4);
  float lum = dot(npC, vec3(0.33)); float s = smoothstep(0.44, 0.62, vTint.a + (big - 0.5) * 0.85 + (mid - 0.5) * 0.45 + npOcc * 0.30 + (0.28 - lum) * 0.55);
  npC = mix(npC * vTint.rgb, sand * vTint.rgb, s); npX = mix(npX, sn.xyz, s);
  npC *= 0.80 + big * 0.36; npC *= 1.0 - smoothstep(0.60, 0.80, npF(q * 0.33 + 31.0)) * 0.26; npC *= 1.0 - npOcc * 0.45; }
`;
const BRICK = `
{ vec3 n = normalize(vWn); float u = abs(n.x) > 0.5 ? vWp.z + n.x * 31.0 : vWp.x + n.z * 57.0, y = vWp.y; vec2 q = vec2(u, y);
  npOcc = smoothstep(0.22, 0.8, texture2D(uOcc, (vWp.xz + n.xz * 0.55) / uDim).r) * exp(-max(y - 0.5, 0.0) * 0.45) * step(0.0, y);
  float big = npF(q * vec2(0.21, 0.33)), mid = npF(q * vec2(0.8, 1.3) + 4.0), fine = npF(q * 5.0); npC *= vTint.rgb * (0.76 + big * 0.5);
  // limewash that has worn off the edges and near the ground
  float lime = smoothstep(0.36, 0.44, vTint.a - smoothstep(0.9, 0.0, y) * 0.35 + (big - 0.5) * 0.35 + (mid - 0.5) * 0.35 + (fine - 0.5) * 0.12 - (1.0 - step(0.01, vTint.a)));
  npC = mix(npC, mix(vec3(0.80, 0.79, 0.74), npC * 1.7, 0.16) * (0.86 + mid * 0.22), lime);
  float salt = smoothstep(0.60, 0.80, mid) * smoothstep(3.4, 0.4, abs(y)) * (1.0 - lime); npC = mix(npC, npC * 0.7 + 0.16, salt * 0.55); // salt that bleeds out of the joints
  float streak = smoothstep(0.55, 0.85, npN(vec2(u * 3.3, y * 0.14))) * smoothstep(1.0, 5.0, y); npC *= 1.0 - streak * 0.28;
  float foot = exp(-max(y, 0.0) * 2.4); npC = mix(npC, vec3(0.16, 0.19, 0.10) * (0.6 + fine), foot * (0.15 + 0.5 * fine));
  if (y < 0.0) { npC *= mix(vec3(1.0), vec3(0.42, 0.52, 0.38), smoothstep(-0.1, -1.7, y)); npX.z *= mix(1.0, 0.55, smoothstep(-0.1, -1.7, y)); }
  npC *= 1.0 - npOcc * 0.30; }
`;
// oil paint on wood: the grain shows through a little, chipped where it is old
const PAINT = `{ float l = dot(npC, vec3(0.33)), f = npF(vWp.xz * 3.0 + vWp.y * 2.3), chip = smoothstep(0.74, 0.80, npF(vWp.xz * 7.0 + vWp.yy * vec2(6.0, 9.0))); npC = mix(vTint.rgb * (0.80 + l * 0.35) * (0.86 + f * 0.22), npC * 0.8, chip * 0.7); npX.z = mix(0.55, npX.z, chip); npX.xy = mix(vec2(0.5), npX.xy, 0.5); npOcc = 0.0; }`;
// painted steel. The fourth tint value picks the kind: 0 smooth, 0.3 profiled sheet, 0.6 riveted ship plates, 0.9 container wall
const STEEL = `
{ vec2 q = vMapUv; vec3 n = normalize(vWn); float a = vTint.a, y = vWp.y, side = 1.0 - step(0.6, abs(n.y)), u = abs(n.x) > 0.5 ? vWp.z + n.x * 31.0 : vWp.x + n.z * 57.0; vec2 p = mix(vWp.xz, vec2(u, y), side);
  npC = texture2D(map, q * 0.42).rgb; npX = texture2D(normalMap, q * 0.42).xyz; float big = npF(p * vec2(0.27, 0.36)), mid = npF(p * vec2(1.3, 0.9) + 4.0), fine = npF(p * 6.0), lum = dot(npC, vec3(0.33));
  npOcc = smoothstep(0.22, 0.8, texture2D(uOcc, (vWp.xz + n.xz * 0.55) / uDim).r) * exp(-max(y - 0.5, 0.0) * 0.45) * step(-0.02, y) * side;
  float edge = 0.0, wave = 0.0, seam = 0.0;
  if ((a > 0.2 && a < 0.45) || a > 0.75) { float per = a > 0.75 ? 0.27 : 0.17, fade = 1.0 - smoothstep(0.12, 0.45, fwidth(q.x) / per), f = q.x / per * 6.2832; wave = cos(f) * fade; edge = (0.5 - 0.5 * sin(f)) * fade; }
  if (a >= 0.45 && a <= 0.75) { vec2 k = vec2(q.x / 2.4 + 0.5 * step(0.5, fract(q.y / 2.6)), q.y / 1.3), c = abs(fract(k) - 0.5), d = (0.5 - c) * vec2(2.4, 1.3); float w = fwidth(q.x) + 0.006; seam = 1.0 - smoothstep(0.0, w + 0.008, min(d.x, d.y)); npX.xy += (vec2(npH(floor(k)), npH(floor(k) + 7.0)) - 0.5) * 0.05; float r = length(vec2(min(d.x, d.y) - 0.05, fract((d.x < d.y ? q.y : q.x) / 0.16) * 0.16 - 0.08)); seam = max(seam, (1.0 - smoothstep(0.010, 0.018, r)) * 0.45 * (1.0 - smoothstep(0.004, 0.02, w))); }
  float foot = exp(-max(y, 0.0) * 2.2) * side, run = smoothstep(0.50, 0.85, npN(vec2(p.x * 4.1, p.y * 0.16))) * side;
  float rust = smoothstep(0.655, 0.80, big * 0.44 + mid * 0.38 + fine * 0.22 + foot * 0.15 + seam * 0.12 + run * 0.13) * (0.55 + 0.45 * fine);
  float lacquer = step(0.08, a) * step(a, 0.2); rust *= 1.0 - lacquer; run *= 1.0 - lacquer; big = mix(big, 0.55, lacquer * 0.7); // fresh lacquer: a tint value of about 0.14
  vec3 paint = vTint.rgb * (0.80 + big * 0.36) * (0.86 + lum * 0.34) * (1.0 - edge * 0.34) * (1.0 - seam * 0.5); paint = mix(paint, vec3(0.16, 0.085, 0.045), run * 0.26 + foot * 0.20);
  vec3 ru = mix(vec3(0.085, 0.040, 0.024), vec3(0.20, 0.090, 0.042), fine) * (0.7 + mid * 0.7) * (1.0 - edge * 0.25);
  npC = mix(paint, ru, rust); npX.xy = mix(vec2(0.5), npX.xy, 0.4 + rust * 0.6); npX.x += wave * 0.34; npX.z = mix(0.42 + fine * 0.12, 0.92, rust); npC *= 1.0 - npOcc * 0.30; }
`;
// yard concrete after rain: slab joints, oil, tyre marks and puddles. The fourth tint value says how wet it is
const WET = `
{ vec2 q = vWp.xz; npOcc = smoothstep(0.02, 0.62, texture2D(uOcc, q / uDim).r); float big = npF(q * 0.16), mid = npF(q * 0.62 + 9.0), fine = npF(q * 3.7);
  npC = mix(npC, texture2D(map, vMapUv * 0.37 + 0.3).rgb, 0.45) * vTint.rgb * (0.72 + big * 0.5);
  vec2 j = abs(fract(q / 4.0) - 0.5); float d = (0.5 - max(j.x, j.y)) * 4.0, w = fwidth(q.x) + fwidth(q.y), joint = 1.0 - smoothstep(0.012, 0.03 + w * 0.6, d); npC *= 1.0 - joint * 0.55 * (1.0 - smoothstep(0.1, 0.5, w));
  npC *= 0.90 + npH(floor(q / 4.0)) * 0.18; npC *= 1.0 - smoothstep(0.60, 0.78, npF(q * 0.41 + 31.0)) * 0.42;
  float damp = smoothstep(0.30, 0.62, big * 0.6 + mid * 0.45) * vTint.a, pud = smoothstep(0.585, 0.615, big * 0.62 + mid * 0.30 + fine * 0.07 + joint * 0.03) * step(0.3, vTint.a);
  npC *= 1.0 - damp * 0.38; npX.z = mix(npX.z, 0.38, damp); npC = mix(npC, npC * 0.42, pud); npX.xy = mix(npX.xy, vec2(0.5), pud); npX.z = mix(npX.z, 0.05, pud); npC *= 1.0 - npOcc * 0.45; }
`;
// dune sand: laid on from three sides, wind ripples, wet and dark near the water. A negative fourth tint value marks the dunes: how much grows there
const DUNE = `
{ vec3 n = normalize(vWn), a = pow(abs(n), vec3(5.0)); a /= a.x + a.y + a.z; vec3 p = vWp / 2.6; bool hill = vTint.a < 0.0;
  npC = texture2D(map, p.xz).rgb * a.y + texture2D(map, p.zy).rgb * a.x + texture2D(map, p.xy).rgb * a.z; npX = texture2D(normalMap, p.xz).xyz * a.y + texture2D(normalMap, p.zy).xyz * a.x + texture2D(normalMap, p.xy).xyz * a.z;
  float big = npF(vWp.xz * 0.11), mid = npF(vWp.xz * 0.6 + 9.0), fine = npF(vWp.xz * 4.0 + vWp.y * 3.0), flat_ = smoothstep(0.75, 0.97, n.y);
  npC = mix(npC, texture2D(map, p.zx * 0.31 + 0.2).rgb, 0.45 * flat_) * vTint.rgb * (0.84 + big * 0.34);
  float w = vWp.x * 0.8 + vWp.z * 0.45 + mid * 2.4, f = w * 21.0, fade = (1.0 - smoothstep(0.5, 2.4, fwidth(f))) * flat_ * smoothstep(0.34, 0.6, npF(vWp.xz * 0.27 + 20.0)); npX.xy += vec2(0.8, -0.45) * cos(f) * 0.12 * fade; npC *= 1.0 - fade * 0.10 * (0.5 - 0.5 * sin(f));
  if (hill) { float g = smoothstep(0.35, 0.75, -vTint.a + (mid - 0.5) * 0.5) * smoothstep(0.55, 0.85, n.y); npC = mix(npC, texture2D(uMap2, vWp.xz / 3.1).rgb * vec3(1.05, 0.92, 0.62), g * 0.62); npC *= mix(0.72 + 0.5 * npN(vec2((vWp.x + vWp.z) * 2.2, vWp.y * 5.0)), 1.0, flat_); npOcc = exp(-max(vWp.y, 0.0) * 2.6) * (1.0 - flat_) * 0.6 * step(-0.02, vWp.y); }
  else npOcc = smoothstep(0.02, 0.62, texture2D(uOcc, vWp.xz / uDim).r) * 0.8;
  float wet = smoothstep(-0.15, -1.3, vWp.y + (mid - 0.5) * 0.35); npC *= mix(vec3(1.0), vec3(0.46, 0.45, 0.45), wet); npX.z = mix(npX.z, 0.30 + fine * 0.35, wet * 0.85); npC *= 1.0 - npOcc * 0.42; }
`;
// snow and ice. The fourth tint value: 0 = untouched, up to 1 = trodden down and grey, 2 = ice with cracks and snow blown over it
const SNOW = `
{ vec3 n = normalize(vWn); vec2 q = vWp.xz, u = abs(n.y) > 0.5 ? q : vec2(q.x + q.y, vWp.y); float top = smoothstep(0.55, 0.95, n.y), big = npF(q * 0.13), mid = npF(q * 0.7 + 9.0), fine = npF(u * 5.0), l = dot(texture2D(map, u / 2.6).rgb, vec3(0.33));
  npX = texture2D(normalMap, u / 1.9).xyz; npOcc = smoothstep(0.02, 0.62, texture2D(uOcc, q / uDim).r) * top;
  vec3 snow = vec3(0.66, 0.705, 0.775) * (0.86 + big * 0.18 + mid * 0.08) * (0.92 + l * 0.2);
  if (vTint.a > 1.5) { float a = abs(npN(q * 0.42 + 3.0) - 0.5), b = abs(npN(q * 1.15 + mid * 0.8) - 0.5), w = fwidth(q.x) + fwidth(q.y), crack = max(1.0 - smoothstep(0.0, 0.006 + w * 0.12, a), 0.6 * (1.0 - smoothstep(0.0, 0.008 + w * 0.25, b))) * (1.0 - smoothstep(0.1, 0.5, w));
    vec3 ice = mix(vec3(0.17, 0.29, 0.35), vec3(0.36, 0.50, 0.56), big * 0.6 + fine * 0.4); ice = mix(ice, vec3(0.62, 0.72, 0.77), crack); float cover = smoothstep(0.50, 0.66, big * 0.55 + mid * 0.42 + fine * 0.10 + npOcc * 0.22) * top; if (vTint.a > 2.5) { cover = top * 0.25; ice = mix(vec3(0.40, 0.60, 0.68), vec3(0.62, 0.77, 0.82), fine); }
    npC = mix(ice, snow, cover); npX.xy = mix(mix(vec2(0.5), npX.xy, 0.22), npX.xy, cover); npX.z = mix(0.13 + fine * 0.2, 0.75, cover); }
  else { float tread = smoothstep(0.40, 0.66, vTint.a * 0.72 + (mid - 0.5) * 0.55 + (big - 0.5) * 0.7 - npOcc * 0.45) * top; vec2 g = vec2(npN(q * 3.4), npN(q * 3.4 + 5.0)) - 0.5; npX.xy = mix(vec2(0.5), npX.xy, 0.55) + g * (0.10 + tread * 0.42);
    npC = mix(snow, vec3(0.385, 0.405, 0.435) * (0.72 + fine * 0.5), tread * 0.66); npX.z = mix(0.8, 0.46 + fine * 0.3, tread); }
  npC *= vTint.rgb; npC *= 1.0 - npOcc * 0.30; }
`;
const FRAG = { snow: SNOW, dune: DUNE, steel: STEEL, wet: WET, paint: PAINT, brick: BRICK, ground: GROUND, plain: PLAIN };
export interface SurfOpts extends THREE.MeshStandardMaterialParameters { kind?: keyof typeof FRAG; second?: Surface; occ?: THREE.Texture | null; dim?: [number, number]; bump?: number }
/** Standard material fed by a scanned surface: colour texture + texture with normal (R,G) and roughness (B). Tint comes from the vertices (vec4: rgb + amount). */
export function surf(name: Surface, o: SurfOpts = {}) {
  const { kind = "plain", second, occ = null, dim = [1, 1], bump = 1, ...rest } = o, m = new THREE.MeshStandardMaterial({ map: surface(name, "c"), normalMap: surface(name, "n"), roughness: 1, metalness: 0, normalScale: new THREE.Vector2(bump, bump), ...rest });
  m.onBeforeCompile = (s) => {
    s.uniforms.uOcc = { value: occ }; s.uniforms.uDim = { value: new THREE.Vector2(...dim) }; s.uniforms.uMap2 = { value: second ? surface(second, "c") : null }; s.uniforms.uNor2 = { value: second ? surface(second, "n") : null };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 tint; varying vec3 vWp; varying vec3 vWn; varying vec4 vTint;").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 npW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nnpW = instanceMatrix * npW;\n#endif\nvWp = (modelMatrix * npW).xyz; vWn = mat3(modelMatrix) * objectNormal; vTint = tint;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + COMMON)
      .replace("#include <map_fragment>", `vec3 npC = texture2D(map, vMapUv).rgb, npX = texture2D(normalMap, vMapUv).xyz; float npOcc = 0.0;\n${FRAG[kind]}\ndiffuseColor.rgb *= npC;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness * npX.z, 0.05, 1.0);")
      .replace("#include <normal_fragment_maps>", "vec3 mapN; mapN.xy = (npX.xy * 2.0 - 1.0) * normalScale; mapN.z = sqrt(max(0.05, 1.0 - dot(mapN.xy, mapN.xy))); normal = normalize(tbn * mapN);")
      .replace("#include <aomap_fragment>", "#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= 1.0 - npOcc * 0.5; reflectedLight.indirectSpecular *= 1.0 - npOcc * 0.8;");
  };
  m.customProgramCacheKey = () => `np-${kind}`; return m;
}

/** 1 while the scene is rendered through the post chain (linear target, tone-mapped at the end), 0 when drawn directly. */
export const POST = { value: 0 };
/** Lets custom shaders write display colours: undoes ACES + sRGB when the post chain will apply them later. */
export const DISPLAY = `
uniform float uPost;
vec3 npDisplay(vec3 c, float cap){ if (uPost < 0.5) return c; vec3 y = min(pow(max(c, 0.0), vec3(2.2)), vec3(cap));
  vec3 a = 1.0 - 0.983729 * y, b = 0.0245786 - 0.4329510 * y, k = -0.000090537 - 0.238081 * y;
  return max((-b + sqrt(max(b * b - 4.0 * a * k, 0.0))) / (2.0 * a), 0.0) * 0.6 / 1.05; }
`;
