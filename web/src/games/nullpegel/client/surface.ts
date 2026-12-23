// World-space surface shading on top of the scanned textures: plaster that has come off the masonry, dirt at the foot of
// the walls, rain streaks, sand between the cobbles and baked contact shadows.
import * as THREE from "three";
import type { World } from "../sim/map";
import { surface } from "./assets";
import type { Surface } from "./assets";

/** Blurred occupancy of everything taller than knee height – cheap, stable ambient occlusion for ground and walls. */
export function occlusionTexture(w: World) {
  const S = 4, W = w.w * S, H = w.d * S; let a = new Float32Array(W * H), b = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = w.m.cells[Math.floor(y / S) * w.w + Math.floor(x / S)]; a[y * W + x] = w.m.style === "solids" ? (w.inside((x + 0.5) / S, Math.min(0, c.top) + 0.45, (y + 0.5) / S) ? 1 : 0) : c.ch === "w" ? 0 : Math.min(1, Math.max(0, c.top / 1.1)); }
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
const WALL = `
{ vec3 n = normalize(vWn); float u = abs(n.x) > 0.5 ? vWp.z + n.x * 31.0 : vWp.x + n.z * 57.0, y = vWp.y; vec2 q = vec2(u, y);
  npOcc = smoothstep(0.22, 0.8, texture2D(uOcc, (vWp.xz + n.xz * 0.55) / uDim).r) * exp(-max(y - 0.5, 0.0) * 0.45);
  float big = npF(q * vec2(0.23, 0.31)), mid = npF(q * vec2(0.9, 1.1) + 4.0), fine = npF(q * 5.0);
  vec3 ren = mix(npC, texture2D(map, vMapUv * 0.37 + 0.31).rgb, 0.4) * vTint.rgb * (0.80 + big * 0.42);
  // plaster has fallen off: mostly near the ground and in a few large patches
  float gone = vTint.a + smoothstep(1.7, 0.0, y) * 0.34 + (big - 0.5) * 0.9 + (mid - 0.5) * 0.62 + (fine - 0.5) * 0.16;
  float m = smoothstep(0.50, 0.53, gone), rim = smoothstep(0.42, 0.505, gone) * (1.0 - m);
  vec3 st = texture2D(uMap2, vMapUv * 1.25).rgb * mix(vec3(1.0), vTint.rgb, 0.45) * (0.72 + mid * 0.42); vec4 sn = texture2D(uNor2, vMapUv * 1.25);
  st *= 1.0 - smoothstep(0.62, 0.5, gone) * 0.38; ren = mix(ren, ren * vec3(0.80, 0.75, 0.68), rim * 0.8);
  npC = mix(ren, st, m); npX = mix(npX, sn.xyz, m);
  // rain streaks from the eaves, dust and splash dirt at the foot
  float streak = smoothstep(0.52, 0.85, npN(vec2(u * 3.3, y * 0.14))) * smoothstep(1.2, 5.0, y); npC *= 1.0 - streak * 0.30;
  float foot = exp(-max(y, 0.0) * 2.1); npC = mix(npC, vec3(0.30, 0.235, 0.16) * (0.6 + fine * 0.6), foot * (0.30 + 0.45 * fine));
  if (y < 0.0) { npC *= mix(vec3(1.0), vec3(0.42, 0.50, 0.40), smoothstep(-0.05, -0.55, y)); npX.z *= 0.7; }
  npC *= 1.0 - npOcc * 0.30; }
`;
const GROUND = `
{ vec2 q = vWp.xz; npOcc = smoothstep(0.02, 0.62, texture2D(uOcc, q / uDim).r);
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
const FRAG = { paint: PAINT, brick: BRICK, wall: WALL, ground: GROUND, plain: PLAIN };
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
