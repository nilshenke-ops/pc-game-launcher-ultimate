// Shared shader pieces: sky colour, haze, water light. Own materials are patched one by one; three's global chunks stay untouched.
import * as THREE from "three";
export const U = {
  uTime: { value: 0 }, uSea: { value: 0 }, uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uSunCol: { value: new THREE.Color(1, 0.95, 0.85) }, uZenith: { value: new THREE.Color("#3d86a8") }, uHorizon: { value: new THREE.Color("#d8e6dc") }, uGlow: { value: new THREE.Color("#ffd9a0") },
  uNight: { value: 0 }, uFog: { value: 0.0009 }, uFogLow: { value: 0.4 }, uUnder: { value: 0 }, uDeep: { value: new THREE.Color("#0d4a55") }, uClouds: { value: 0.3 }, uDark: { value: 0 }, uWet: { value: 0 }, uWind: { value: 0.5 }, uNoise: { value: null as THREE.Texture | null }, uFlood: { value: 2 }, uMark: { value: -20 }, uCam: { value: new THREE.Vector3() }, uSpores: { value: 0 }, uLamp: { value: 0 }, uRise: { value: 0 }, uBolt: { value: new THREE.Vector4(0, 1, 0, 0) },
  /** nearest burning lighthouse: place and strength; direction of its beam */ uLit: { value: new THREE.Vector4(0, 0, 0, 0) }, uBeam: { value: new THREE.Vector2(1, 0) },
  uHeight: { value: null as THREE.Texture | null }, uCave: { value: null as THREE.Texture | null }, uPlayer: { value: new THREE.Vector3() },
};
export const PARS = /* glsl */ `
uniform float uTime, uSea, uNight, uFog, uFogLow, uUnder, uWet, uWind, uFlood, uDark, uClouds, uMark; uniform vec4 uLit; uniform vec2 uBeam; uniform vec3 uSun, uSunCol, uZenith, uHorizon, uGlow, uDeep, uCam; uniform sampler2D uNoise;
vec3 gwSky(vec3 d) { float h = max(d.y, 0.0), s = max(dot(d, uSun), 0.0); vec3 c = mix(uHorizon, uZenith, 1.0 - pow(1.0 - h, 3.2)); c += uGlow * (pow(s, 6.0) * 0.28 + pow(s, 40.0) * 0.35) * (1.0 - h * 0.6) * (1.0 - uDark * 0.8); return c; }
/** colour of open water in a direction: bright and green above, blue below, never black */
vec3 gwDepth(vec3 dir) { float dep = max(uSea - uCam.y, 0.0), day = (0.16 + 0.84 * clamp(dot(uHorizon, vec3(0.42)), 0.0, 1.0)) * (1.0 - 0.45 * uDark); vec3 c = mix(vec3(0.030, 0.135, 0.185), vec3(0.075, 0.36, 0.38), exp(-dep * 0.055)); c = mix(c * vec3(0.55, 0.68, 0.80), c * vec3(1.35, 1.55, 1.40), smoothstep(-0.7, 0.8, dir.y)); return c * day + uSunCol * 0.10 * pow(max(dot(dir, normalize(uSun + vec3(0.0, 0.6, 0.0))), 0.0), 5.0) * exp(-dep * 0.05) * (1.0 - uDark); }
vec3 gwHaze(vec3 col, vec3 wp) {
  vec3 v = wp - uCam; float d = length(v); vec3 dir = v / max(d, 1e-3);
  if (uUnder > 0.5) { float below = max(uSea - wp.y, 0.0); float f = 1.0 - exp(-d * 0.015 - below * 0.004); vec3 w = gwDepth(dir); col *= mix(vec3(1.0), vec3(0.32, 0.78, 0.86), 1.0 - exp(-d * 0.05)); return mix(col, w, f); }
  float h = max(uCam.y, wp.y), low = exp(-max(min(uCam.y, wp.y) - uSea, 0.0) * 0.03) * uFogLow;
  float f = 1.0 - exp(-pow(d * uFog * (1.0 + 2.5 * low), 1.25)); vec3 fog = gwSky(normalize(vec3(dir.x, 0.03 + abs(dir.y) * 0.3, dir.z))); return mix(col, fog, clamp(f, 0.0, 1.0));
}
float gwCaustic(vec2 p) { float a = texture2D(uNoise, p * 0.11 + uTime * 0.013).b, b = texture2D(uNoise, p * 0.13 - uTime * vec2(0.011, 0.016) + 0.37).b; return pow(1.0 - min(1.0, abs(a - b) * 4.0), 6.0); }
/** what a burning lighthouse does to its land at night: a warm court around it and two sweeping rays */
vec3 gwLamp(vec3 wp, vec3 n) { if (uLit.w < 0.01 || uNight < 0.02) return vec3(0.0); vec3 v = uLit.xyz - wp; float d = length(v.xz), f = 0.35 + 0.65 * max(dot(n, normalize(v)), 0.0), c = dot(v.xz, uBeam) / max(d, 1.0); float ray = pow(c * c, 700.0) * smoothstep(12.0, 60.0, d) * exp(-d * 0.0028); return vec3(1.0, 0.78, 0.48) * (2.6 * exp(-d * d / 5200.0) + 0.7 * exp(-d * 0.007) + 6.0 * ray) * f * uLit.w * uNight; }
/** darker and shinier where the sea has just been, light nets under water */
vec3 gwWater(vec3 col, vec3 wp, vec3 n, float sea) { float under = smoothstep(0.02, 0.5, sea - wp.y); float c = gwCaustic(wp.xz + wp.y * 0.4) * under * exp(-(sea - wp.y) * 0.12) * max(uSun.y, 0.0) * (1.0 - uDark * 0.7); col += col * c * 2.2 * clamp(n.y + 0.3, 0.0, 1.0); col += col * gwLamp(wp, n); return col; }
/** 1 where the sea has just gone, 0 where the ground is dry again */
float gwMark(float y) { return clamp((uMark - y) / max(uMark - uSea, 0.4), 0.0, 1.0); }
float gwWet(float y, float sea) { return clamp(max(smoothstep(0.7, 0.0, y - sea), pow(gwMark(y), 0.6) * 0.9) + uWet * 0.75, 0.0, 1.0); }
`;
export type Shader = Parameters<THREE.Material["onBeforeCompile"]>[0];
export interface Patch { uniforms?: Record<string, { value: unknown }>; vPars?: string; vBegin?: string; vNormal?: string; fPars?: string; fColor?: string; fRough?: string; fEmissive?: string; fNormal?: string; fEnd?: string; noHaze?: boolean }
/** connects a standard material to the world: haze, wetness, light nets, plus own pieces */
export function patch<T extends THREE.Material>(m: T, p: Patch, key: string): T {
  m.onBeforeCompile = (s: Shader) => {
    Object.assign(s.uniforms, U, p.uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vW; varying vec3 vWN; uniform float uTime, uWind, uSea; uniform vec3 uPlayer;\n${p.vPars ?? ""}`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${p.vNormal ?? ""}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${p.vBegin ?? ""}`)
      .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 gw = vec4(transformed, 1.0); vec3 gn = objectNormal;\n#ifdef USE_INSTANCING\ngw = instanceMatrix * gw; gn = mat3(instanceMatrix) * gn;\n#endif\nvW = (modelMatrix * gw).xyz; vWN = normalize(mat3(modelMatrix) * gn); }");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vW; varying vec3 vWN;\n${PARS}\n${p.fPars ?? ""}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${p.fColor ?? ""}`).replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${p.fRough ?? ""}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${p.fNormal ?? ""}`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${p.fEmissive ?? ""}`)
      .replace("#include <opaque_fragment>", `${p.fEnd ?? ""}\n#include <opaque_fragment>\n${p.noHaze ? "" : "gl_FragColor.rgb = gwHaze(gwWater(gl_FragColor.rgb, vW, vWN, uSea), vW);"}`);
  };
  m.customProgramCacheKey = () => `gw-${key}`; return m;
}

/** shade of hills further away than the shadow map reaches: a walk through the height map towards the sun. Needs uHeight */
export const FARSHADE = /* glsl */ `float gwFarShade(vec3 p, float dist) { float k = smoothstep(58.0, 84.0, dist); if (k < 0.01 || uSun.y < 0.02) return 0.0; vec2 dir = uSun.xz; float s = 0.0, t = 9.0; for (int i = 0; i < 9; i++) { vec2 q = (p.xz + dir * t) / 3000.0 + 0.5; float h = texture2D(uHeight, q).r, y = p.y + uSun.y * t + 1.5; s = max(s, smoothstep(0.0, 0.08 * t + 1.0, h - y)); t *= 1.62; } return s * k * (1.0 - uDark); }`;
