// World-space surface shading: baked contact shadows, paint bands, brick, grime and puddles on top of the tiling textures.
import * as THREE from "three";
import type { World } from "../sim/map";

/** Blurred occupancy of everything taller than knee height – cheap, stable ambient occlusion for ground and walls. */
export function occlusionTexture(w: World) {
  const S = 4, W = w.w * S, H = w.d * S; let a = new Float32Array(W * H), b = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = w.m.cells[Math.floor(y / S) * w.w + Math.floor(x / S)]; a[y * W + x] = c.ch === "w" ? 0 : Math.min(1, Math.max(0, c.top / 1.1)); }
  const R = 3;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -R; k <= R; k++) s += a[y * W + Math.min(W - 1, Math.max(0, x + k))]; b[y * W + x] = s / (2 * R + 1); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -R; k <= R; k++) s += b[Math.min(H - 1, Math.max(0, y + k)) * W + x]; a[y * W + x] = s / (2 * R + 1); }
  }
  const d = new Uint8Array(W * H); for (let i = 0; i < d.length; i++) d[i] = a[i] * 255;
  const t = new THREE.DataTexture(d, W, H, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

const NOISE = `
varying vec3 vWp; varying vec3 vWn; uniform sampler2D uOcc; uniform vec2 uDim;
float npH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float npN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(npH(i), npH(i+vec2(1,0)), f.x), mix(npH(i+vec2(0,1)), npH(i+vec2(1,1)), f.x), f.y); }
float npF(vec2 p){ return npN(p)*0.55 + npN(p*2.13+7.1)*0.28 + npN(p*4.4+3.7)*0.17; }
`;
const WALL = `
{ vec3 n = normalize(vWn); float side = 1.0 - step(0.5, abs(n.y)); float u = abs(n.x) > 0.5 ? vWp.z : vWp.x, y = vWp.y;
  npOcc = smoothstep(0.22, 0.75, texture2D(uOcc, (vWp.xz + n.xz * 0.55) / uDim).r);
  float big = npF(vec2(u * 0.22 + n.x * 9.0, y * 0.3 + n.z * 5.0)), fine = npF(vec2(u * 2.6, y * 2.6));
  vec3 col = diffuseColor.rgb * (0.78 + big * 0.5);
  // brick for the alley and the lock house
  bool brick = (vWp.x > 36.5 && vWp.x < 46.5 && vWp.z > 48.0 && vWp.z < 88.5) || (vWp.x > 27.5 && vWp.x < 48.5 && vWp.z > 29.5 && vWp.z < 40.5);
  if (brick && side > 0.5) {
    vec2 q = vec2(u / 0.26, y / 0.085); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q); float id = npH(floor(q));
    vec2 aa = fwidth(vec2(u / 0.26, y / 0.085)); float far = clamp(1.0 - max(aa.x, aa.y) * 1.6, 0.0, 1.0);
    float m = smoothstep(0.0, 0.05 + aa.x, f.x) * smoothstep(0.0, 0.13 + aa.y, f.y);
    vec3 br = mix(vec3(0.24, 0.085, 0.055), vec3(0.36, 0.16, 0.10), mix(0.5, id, far)) * (0.7 + big * 0.7);
    col = mix(vec3(0.24, 0.225, 0.20), br, mix(0.82, m, far)) * (0.85 + fine * 0.3); npFlat = 0.75;
  }
  // painted dado in the colour of the area, chipped at the edges
  vec3 paintC = vWp.z < 35.0 ? (vWp.x < 29.0 ? vec3(0.020, 0.125, 0.145) : vWp.x > 49.0 ? vec3(0.27, 0.060, 0.030) : vec3(0.10, 0.13, 0.14)) : vWp.z > 87.0 ? vec3(0.25, 0.085, 0.04) : vWp.x < 28.0 ? vec3(0.05, 0.16, 0.15) : vec3(0.10, 0.12, 0.12);
  float chip = smoothstep(0.30, 0.37, npF(vec2(u * 1.9, y * 2.3)) + smoothstep(0.0, 0.5, y) * 0.12);
  float band = side * chip * step(y, 1.32), line = side * chip * step(1.32, y) * step(y, 1.40);
  if (!brick) { col = mix(col, paintC * (0.75 + big * 0.55 + fine * 0.12), band * 0.92); col = mix(col, vec3(0.62, 0.40, 0.05) * (0.7 + fine * 0.5), line * 0.85); npGloss = band * 0.3; }
  // rain streaks from the top, splash dirt and algae at the foot
  float streak = smoothstep(0.5, 0.8, npN(vec2(u * 3.1, y * 0.16))) * smoothstep(0.8, 3.5, y); col *= 1.0 - side * streak * 0.38;
  float foot = exp(-max(y, 0.0) * 2.6) * side; col = mix(col, vec3(0.045, 0.060, 0.038), foot * (0.35 + 0.5 * fine));
  diffuseColor.rgb = col * (1.0 - npOcc * 0.45); }
`;
const GROUND = `
{ npOcc = smoothstep(0.02, 0.62, texture2D(uOcc, vWp.xz / uDim).r);
  float big = npF(vWp.xz * 0.13), p = npF(vWp.xz * 0.31 + 17.0) + (npN(vWp.xz * 3.0) - 0.5) * 0.05;
  npFlat = smoothstep(0.575, 0.625, p) * step(0.5, vWn.y); float damp = smoothstep(0.47, 0.60, p);
  diffuseColor.rgb *= (0.72 + big * 0.55) * mix(vec3(1.06, 1.0, 0.94), vec3(0.94, 1.0, 1.05), npN(vWp.xz * 0.07));
  diffuseColor.rgb *= 1.0 - damp * 0.38 - npFlat * 0.25; npGloss = damp * 0.35;
  diffuseColor.rgb *= 1.0 - npOcc * 0.62; }
`;
const PROP = `
{ npOcc = exp(-max(vWp.y, 0.0) * 4.0) * (1.0 - step(0.5, vWn.y)) * 0.8; diffuseColor.rgb *= (0.8 + npF(vWp.xz * 0.9 + vWp.y) * 0.4) * (1.0 - npOcc * 0.6); }
`;
/** Adds world-space shading to a standard material. */
export function enrich(m: THREE.MeshStandardMaterial, kind: "wall" | "ground" | "prop", occ: THREE.Texture, w: World) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uOcc = { value: occ }; s.uniforms.uDim = { value: new THREE.Vector2(w.w, w.d) };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vWn;").replace("#include <project_vertex>", "#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = mat3(modelMatrix) * objectNormal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + NOISE)
      .replace("#include <map_fragment>", "#include <map_fragment>\nfloat npOcc = 0.0, npFlat = 0.0, npGloss = 0.0;\n" + (kind === "wall" ? WALL : kind === "ground" ? GROUND : PROP))
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor - npGloss, 0.05, 1.0);" + (kind === "ground" ? " roughnessFactor = mix(roughnessFactor, 0.05, npFlat);" : ""))
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, npFlat));")
      .replace("#include <aomap_fragment>", "#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= 1.0 - npOcc * 0.45; reflectedLight.indirectSpecular *= 1.0 - npOcc * 0.8;");
  };
  m.customProgramCacheKey = () => "np-" + kind; return m;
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
