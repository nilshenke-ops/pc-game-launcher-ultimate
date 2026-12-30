// The shared look: one opaque material for everything solid (matte, brass, glow and tint live in the
// vertex data), one for clear glass, one for water. Uniforms in `U` are shared by all of them.
import * as THREE from "three";
import { slanted } from "./slant";
import { fancy, type Level } from "../graphics";

export const PAL = { night: "#0E3B43", sea: "#2F7F79", coral: "#F2694B", brass: "#D9A441", cream: "#F6E7C8", ink: "#10202B" };
export const U = {
  uTime: { value: 0 }, uWater: { value: -5 }, uLamp: { value: 1 }, uAlarm: { value: 0 }, uGlow: { value: 1 }, uCaustic: { value: 1 },
  /** Closeness to furniture and walls on the floor (r) and on the gallery (g), and to the outer walls (b): contact shadows, foam, puddles. */
  uNear: { value: null as THREE.Texture | null },
  /** Height of the floor you are on, and of the gallery above it. */
  uFloor: { value: 0 }, uGallery: { value: 4.2 },
  /** How wet the lowest hall is before the water rises, 0 to 1: puddles that grow from the walls. */
  uDamp: { value: 1 },
};
export const NEAR_SIZE = { x: 42, z: 32 };

const HEAD_V = /* glsl */ `
attribute vec4 aCol; attribute vec4 aMat; attribute vec4 aLamp;
varying vec3 vCol; varying vec4 vMat; varying vec3 vLamp; varying vec3 vWP; varying vec3 vOP; varying float vUp;`;
const BODY_V = /* glsl */ `
vCol = aCol.rgb * aCol.rgb; vMat = aMat; vLamp = aLamp.rgb * 2.0 * step(0.5, aLamp.a) * float(LAMPS); vOP = position;
{ vec4 wp4 = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wp4 = instanceMatrix * wp4;
#endif
#ifdef USE_BATCHING
wp4 = batchingMatrix * wp4;
#endif
vWP = (modelMatrix * wp4).xyz; vUp = normalize((modelMatrix * vec4(objectNormal, 0.0)).xyz).y; }`;
const HEAD_F = /* glsl */ `
uniform float uTime, uWater, uLamp, uAlarm, uGlow, uCaustic, uFloor, uGallery; uniform vec3 uTint; uniform float uPattern, uFlash; uniform sampler2D uNear;
varying vec3 vCol; varying vec4 vMat; varying vec3 vLamp; varying vec3 vWP; varying vec3 vOP; varying float vUp;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float caustic(vec2 p, float t) {
#if SAFE == 1
  return 0.0;
#else
  float a = sin(p.x * 1.7 + t) + sin(p.y * 2.1 - t * 1.2) + sin((p.x + p.y) * 1.3 + t * 0.8);
  float b = sin(p.x * 2.3 - t * 0.9 + a) + sin(p.y * 1.9 + t * 1.1 - a);
  return pow(max(0.0, 1.0 - abs(b) * 0.55), 5.0);
#endif
}
/** Deep sea behind the portholes: slow light and passing fish. */
vec3 porthole(vec3 wp) {
#if SAFE == 1
  return vec3(0.03, 0.17, 0.18);
#else
  vec2 p = vec2(wp.x + wp.z, wp.y);
  vec3 c = mix(vec3(0.012, 0.075, 0.09), vec3(0.05, 0.27, 0.28), smoothstep(-0.6, 0.9, (wp.y - uFloor) - 1.9 + 0.12 * sin(p.x * 2.0 + uTime * 0.5)));
  c += 0.06 * caustic(p * 1.4, uTime * 0.5) * vec3(0.5, 1.0, 0.9);
  for (int i = 0; i < 2; i++) {
    float fi = float(i), lane = 1.75 + fi * 0.32;
    float x = p.x * (i == 0 ? 1.0 : -1.0) - uTime * (0.55 + fi * 0.3) + fi * 3.7;
    float cell = floor(x / 5.0); vec2 q = vec2((fract(x / 5.0) - 0.5) * 5.0, (wp.y - uFloor) - lane - 0.18 * sin(cell * 7.0 + uTime));
    float body = length(q * vec2(1.0, 2.3)) - 0.16;
    float tail = max(abs(q.y) - (-(q.x + 0.12)) * 0.75, max(q.x + 0.14, -(q.x + 0.3)));
    c = mix(c, vec3(0.006, 0.035, 0.045), (1.0 - smoothstep(-0.012, 0.012, min(body, tail))) * step(0.35, hash21(vec2(cell, fi))));
  }
  return c;
#endif
}
float pattern(vec3 p, float id) {
  if (id < 0.5) return 0.0;
  if (id < 1.5) return step(0.5, fract(p.y * 9.0));
  if (id < 2.5) { vec2 q = vec2(atan(p.x, p.z) * 1.6, p.y * 7.0); q.x += 0.5 * mod(floor(q.y), 2.0); return 1.0 - step(0.3, length(fract(q) - 0.5)); }
  if (id < 3.5) { vec2 q = vec2(atan(p.x, p.z) * 1.9, p.y * 7.0); return mod(floor(q.x) + floor(q.y), 2.0); }
  if (id < 4.5) return step(0.5, fract(p.y * 7.0 + 0.16 * sin(atan(p.x, p.z) * 6.0)));
  float a = atan(p.x, p.z);
  if (id < 5.5) return step(0.5, fract(a * 1.9099));
  if (id < 6.5) return step(0.5, fract(p.y * 6.0 + a * 0.9549));
  if (id < 7.5) { vec2 q = vec2(a * 1.5915, p.y * 9.0); q.x += 0.5 * mod(floor(q.y), 2.0); float d = length((fract(q) - vec2(0.5, 1.0)) * vec2(1.0, 0.9)); return step(0.36, d) * step(d, 0.56); }
  if (id < 8.5) return step(0.25, sin(a * 5.0 + sin(p.y * 24.0) * 1.7) + sin(p.y * 31.0 + a * 4.0) * 0.8);
  if (id < 9.5) { vec2 q = vec2(a * 1.5915, p.y * 6.0); q.x += 0.5 * mod(floor(q.y), 2.0); q = fract(q) - 0.5; return step(length(q), 0.22 + 0.1 * cos(5.0 * atan(q.x, q.y))); }
  if (id < 10.5) { vec2 q = vec2(a * 1.5915, p.y * 6.0); q.x += 0.5 * mod(floor(q.y), 2.0); q = (fract(q) - 0.5) * 1.25; q.y = q.y + 0.08 - sqrt(abs(q.x)) * 0.62; return step(length(q), 0.34); }
  vec2 q = vec2(a * 1.4324, p.y * 7.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 c = floor(q); q = fract(q) - 0.5 - 0.16 * (vec2(hash21(c), hash21(c + 7.0)) - 0.5);
  float d = length(q * vec2(1.0, 1.25)); return step(0.17, d) * step(d, 0.38) * step(-0.55, sin(atan(q.x, q.y) * 2.0 + hash21(c + 3.0) * 6.28));
}`;

function patch(m: THREE.Material, own: { uTint: { value: THREE.Color }; uPattern: { value: number }; uFlash: { value: number } }, standard: boolean, lamps: boolean, safe: boolean) {
  m.defines = { ...(m.defines ?? {}), LAMPS: lamps ? 1 : 0, SAFE: safe ? 1 : 0 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, own);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${HEAD_V}`).replace("#include <project_vertex>", `#include <project_vertex>\n${BODY_V}`);
    let f = s.fragmentShader.replace("#include <common>", `#include <common>\n${HEAD_F}`)
      .replace("#include <color_fragment>", /* glsl */ `
        float isTint = vMat.z; vec3 base = vCol; float contact = 1.0;
        if (isTint > 0.5) { base *= mix(uTint, mix(uTint * 0.45, vec3(0.93, 0.83, 0.62), 0.55), pattern(vOP, uPattern));
#if SAFE == 0
          // cloth: a fine weave that melts away before it could flicker, seams with stitches, darker where sleeves and trousers go into the suit
          vec2 th = vec2(atan(vOP.x, vOP.z) * 0.25 + vOP.x, vOP.y) * 260.0; float fine = 1.0 - smoothstep(0.25, 1.1, max(fwidth(th.x), fwidth(th.y)));
          base *= 1.0 + fine * 0.13 * sin(th.x) * sin(th.y);
          float seam = abs(vOP.z) - 0.0035, near = 1.0 - smoothstep(0.002, 0.012, fwidth(vOP.y)); if (abs(vOP.x) > 0.05 && vOP.y > 0.24 && vOP.y < 1.04) { base *= 1.0 - 0.34 * near * smoothstep(0.004, 0.0, seam); base *= 1.0 - 0.22 * near * step(0.5, fract(vOP.y * 46.0)) * smoothstep(0.0035, 0.0, abs(abs(vOP.z) - 0.013)); }
          base *= 1.0 - 0.3 * smoothstep(0.42, 0.55, vOP.y) * (1.0 - smoothstep(0.555, 0.6, vOP.y));
          base *= 0.97 + 0.06 * sin(vOP.y * 23.0 + sin(vOP.x * 17.0) * 2.0) * sin(vOP.z * 19.0 + vOP.x * 13.0);
#endif
        }
#if LAMPS == 1
        float level = step(uGallery - 0.3, vWP.y - uFloor), floorY = uFloor + level * uGallery;
        if (vUp > 0.8 && vWP.y - floorY < 0.08) {
          vec4 nearMap = texture2D(uNear, vWP.xz / vec2(42.0, 32.0) + 0.5);
          float nr = mix(nearMap.r, nearMap.g, level);
          contact = 1.0 - 0.62 * smoothstep(0.45, 1.0, nr);
        }
        base *= contact;
#endif
        diffuseColor.rgb = base;`)
      .replace("#include <emissivemap_fragment>", /* glsl */ `
        float isGlow = vMat.y; bool isPort = isGlow > 0.5 && vCol.g > vCol.r * 1.6;
        float alarm = uAlarm * (0.55 + 0.45 * sin(uTime * 5.0));
        vec3 lamp = mix(vLamp, vec3(vLamp.r * 1.5, vLamp.g * 0.35, vLamp.b * 0.3), min(1.0, alarm * 1.2)) * uLamp;
        if (isPort) { diffuseColor.rgb = vec3(0.0); totalEmissiveRadiance = porthole(vWP) * 1.5; }
        else totalEmissiveRadiance += base * (isGlow * (0.35 + 1.5 * uGlow) + lamp) + uFlash * vec3(0.95, 0.35, 0.22);
        if (isTint > 0.5) totalEmissiveRadiance += (base * 0.7 + 0.05) * pow(1.0 - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0.0, 1.0), 3.0) * 0.26; // cloth catches the light at its edge`)
      .replace("#include <opaque_fragment>", /* glsl */ `
        float under = smoothstep(0.03, -0.05, vWP.y - uWater);
        if (under > 0.0 && uWater > -1.0) {
          float depth = clamp((uWater - vWP.y) * 0.5, 0.0, 1.0);
          outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.42, 0.92, 0.9) + vec3(0.0, 0.03, 0.035), under * (0.55 + 0.45 * depth));
          outgoingLight += under * uCaustic * caustic(vWP.xz * 1.25 + vWP.y, uTime) * vec3(0.16, 0.34, 0.28) * (0.35 + base);
          float wet = smoothstep(0.09, 0.0, abs(vWP.y - uWater)); outgoingLight = mix(outgoingLight, vec3(0.75, 0.86, 0.78), wet * 0.35);
        }
        #include <opaque_fragment>`);
    if (standard) f = f
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.3, vMat.x), 0.12, vMat.w);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = 0.82 * vMat.x;");
    else f = f.replace("#include <opaque_fragment>", /* glsl */ `
        { float shine = max(vMat.x, vMat.w); if (shine > 0.5) { vec3 r = reflect(-normalize(vViewPosition), normalize(vNormal)); outgoingLight += base * (pow(max(0.0, r.y * 0.5 + 0.5), 3.0) * 1.1 + pow(max(0.0, r.y), 24.0) * 2.0); } }
        #include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `absaufen-${standard}-${lamps}-${safe}`;
}

export interface SolidMaterial extends THREE.Material { own: { uTint: { value: THREE.Color }; uPattern: { value: number }; uFlash: { value: number } } }
export function solid(quality: Level, lamps = false): SolidMaterial {
  const standard = fancy(quality);
  const m = (standard ? new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0 }) : new THREE.MeshLambertMaterial()) as unknown as SolidMaterial;
  m.own = { uTint: { value: new THREE.Color("#ffffff") }, uPattern: { value: 0 }, uFlash: { value: 0 } };
  patch(m, m.own, standard, lamps, quality === "safe");
  return m;
}
export function glass(): THREE.Material {
  const m = new THREE.MeshBasicMaterial({ color: "#9FD8DA", transparent: true, opacity: 0.22, depthWrite: false });
  return m;
}

/** The sea around the harbour: x and z of the boat, and how fast it goes (0–1). */
export const SEA = { uBoat: { value: new THREE.Vector3() } };
/** The evening sky as a function of the direction, for the sky itself and for what the sea shows of it. */
export const SEA_SKY = /* glsl */ `
  const vec3 SUN = vec3(-0.62, 0.075, 0.78);
  vec3 seaSky(vec3 d) {
    float h = max(d.y, 0.0), s = max(0.0, dot(d, normalize(SUN)));
    vec3 c = mix(vec3(0.98, 0.42, 0.2), vec3(0.62, 0.22, 0.24), smoothstep(0.0, 0.16, h)); c = mix(c, vec3(0.13, 0.09, 0.2), smoothstep(0.12, 0.42, h)); c = mix(c, vec3(0.015, 0.035, 0.085), smoothstep(0.36, 0.95, h));
    c += vec3(1.0, 0.5, 0.18) * pow(s, 14.0) * 0.45; return mix(c, vec3(1.0, 0.82, 0.5), smoothstep(0.9978, 0.9986, s));
  }`;

/** Waves, foam along walls and furniture (from a mask painted out of the level), light on top. */
export function waterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { ...U, ...SEA, uEye: { value: 0 }, uSea: { value: 0 }, uWaves: { value: 1 }, fogColor: { value: new THREE.Color(PAL.night) } },
    vertexShader: /* glsl */ `
      uniform float uTime, uWaves; varying vec3 vP; varying float vH;
      float wave(vec2 p) { return sin(p.x * 0.9 + uTime * 1.3) * 0.035 + sin(p.y * 1.3 - uTime * 1.1) * 0.03 + sin((p.x + p.y) * 2.1 + uTime * 2.0) * 0.014; }
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vH = wave(w.xz) * uWaves; w.y += vH; vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uEye, uSea, uAlarm, uLamp, uDamp, uFloor; uniform sampler2D uNear; uniform vec3 fogColor, uBoat; varying vec3 vP; varying float vH;
      ${SEA_SKY}
      float n(vec2 p) { return sin(p.x * 3.1 + uTime * 0.9 + sin(p.y * 2.3 + uTime * 0.6)) * sin(p.y * 2.7 - uTime * 0.7 + sin(p.x * 1.9)); }
      void main() {
        if (uSea > 0.5 && abs(vP.x) < 13.9 && abs(vP.z) < 9.0) discard; // no sea under the pontoons
        vec2 uv = vP.xz / vec2(42.0, 32.0) + 0.5;
        float dry = 0.0;
        if (uDamp < 1.0 && uSea < 0.5 && uEye < 0.5) { // first puddles along the walls, then one sheet of water
          float wall = texture2D(uNear, uv).b, blob = 0.5 + 0.25 * sin(vP.x * 1.7 + sin(vP.z * 1.3) * 1.6) + 0.25 * sin(vP.z * 2.1 + sin(vP.x * 0.9) * 2.0);
          dry = uDamp * 1.5 - (1.0 - wall) * 0.85 - blob * 0.5; if (dry < 0.0) discard; dry = 1.0 - smoothstep(0.0, 0.06, dry);
        }
        vec3 view = normalize(cameraPosition - vP); float dist = length(cameraPosition - vP);
        if (uSea > 0.5) { // open water: it mirrors the evening sky, and calms down in the distance so that nothing flickers
          vec2 p = vP.xz; float far = smoothstep(10.0, 60.0, dist), t = uTime;
          vec2 g = vec2(cos(p.x * 0.8 + p.y * 0.35 + t * 1.1) + 0.7 * cos(p.x * 1.9 - p.y * 1.2 + t * 1.7), 0.8 * cos(p.y * 1.1 - p.x * 0.3 - t * 1.0) + 0.7 * cos(p.y * 2.3 + p.x * 1.4 - t * 1.6)) * 0.085;
          g += vec2(cos(p.x * 5.1 + p.y * 3.3 + t * 2.6), cos(p.y * 5.7 - p.x * 2.9 - t * 2.4)) * 0.05 * (1.0 - far);
          vec3 m = normalize(vec3(-g.x, 1.0, -g.y)), r = reflect(-view, m); r.y = abs(r.y) + 0.02;
          float f = 0.05 + 0.95 * pow(1.0 - max(0.0, dot(view, m)), 4.0);
          vec3 w = mix(vec3(0.004, 0.075, 0.095), vec3(0.02, 0.2, 0.2), clamp(0.45 + vH * 5.0 + g.x * 1.5, 0.0, 1.0)); w = mix(w, seaSky(normalize(r)), clamp(f, 0.0, 0.8));
          w += vec3(1.0, 0.6, 0.3) * pow(max(0.0, dot(normalize(r), normalize(SUN))), 90.0) * 1.2;
          float crest = smoothstep(0.62, 0.9, n(p * 0.55 + 4.0) * 0.5 + 0.5 + g.y * 1.6) * smoothstep(0.35, 0.75, n(p * 1.7) * 0.5 + 0.5) * (1.0 - smoothstep(8.0, 34.0, dist));
          float edge = max(abs(p.x) - 13.9, abs(p.y) - 9.0), foam = smoothstep(0.55, 0.0, edge + 0.16 * n(p * 1.6)) * 0.55 + crest * 0.4;
          vec2 b = p - uBoat.xy; float back = -b.y - 1.5, wake = uBoat.z * step(-3.6, back) * smoothstep(15.0, 0.0, back) * max(smoothstep(0.5, 0.0, abs(abs(b.x) - 1.2 - max(0.0, back + 3.0) * 0.3)), smoothstep(1.3, 0.2, abs(b.x)) * smoothstep(-0.5, 1.6, back)) * (0.65 + 0.35 * n(p * 2.2));
          float hull = length(max(abs(b) - vec2(0.7, 2.4), 0.0)); foam = max(foam, max(wake, smoothstep(1.25, 0.75, hull + 0.12 * n(p * 2.5)) * 0.5));
          w = mix(w, vec3(0.95, 0.86, 0.78), clamp(foam, 0.0, 0.85));
          w = mix(w, seaSky(vec3(-view.x, 0.0, -view.z)), smoothstep(38.0, 78.0, dist) * 0.9);
          gl_FragColor = vec4(w, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          return;
        }
        // the flood: rippled surface that mirrors the lit hall, clear where it is shallow and dark where it is deep
        vec2 p = vP.xz; float t = uTime, depth = max(0.0, vP.y - uFloor), calm = smoothstep(9.0, 34.0, dist);
        vec2 g = vec2(cos(p.x * 1.7 + p.y * 0.6 + t * 1.5) + 0.7 * cos(p.x * 3.4 - p.y * 2.2 + t * 2.3), 0.8 * cos(p.y * 2.1 - p.x * 0.5 - t * 1.4) + 0.7 * cos(p.y * 4.1 + p.x * 2.6 - t * 2.0)) * 0.06;
        g += vec2(cos(p.x * 8.3 + p.y * 5.1 + t * 3.1), cos(p.y * 9.1 - p.x * 4.4 - t * 2.8)) * 0.035 * (1.0 - calm);
        // water is coming in: drops fall everywhere and draw rings that widen and fade
        float ring = 0.0;
        for (int i = 0; i < 2; i++) {
          float fi = float(i); vec2 q = p * (0.8 + fi * 0.37) + fi * 7.3, cell = floor(q), f = fract(q) - 0.5;
          float h = fract(sin(dot(cell, vec2(127.1, 311.7)) + fi) * 43758.5453), age = fract(t * (0.55 + h * 0.35) + h * 7.0);
          vec2 d = f - (vec2(h, fract(h * 13.7)) - 0.5) * 0.3; float r0 = length(d), w = (r0 - age * 0.34) * 28.0;
          float wave = exp(-w * w * 0.5) * (1.0 - age) * step(0.45, fract(h * 5.3));
          ring += wave; g += d / max(r0, 0.02) * wave * w * 0.16;
        }
        vec3 nor = normalize(vec3(-g.x, 1.0, -g.y));
        float fres = 0.04 + 0.96 * pow(1.0 - max(0.0, abs(dot(view, nor))), 4.0);
        float deep = smoothstep(0.05, 1.6, depth);
        vec3 c = mix(vec3(0.07, 0.36, 0.33), vec3(0.008, 0.085, 0.12), deep);
        vec3 rf = reflect(-view, nor); rf.y = abs(rf.y);
        vec3 room = mix(vec3(0.55, 0.3, 0.2), vec3(0.06, 0.14, 0.24), smoothstep(0.02, 0.55, rf.y));
        float lamps = smoothstep(0.55, 1.0, sin(rf.x * 11.0 + p.x * 0.9) * sin(rf.z * 9.0 + p.y * 0.7)) * smoothstep(0.05, 0.3, rf.y) * (1.0 - smoothstep(0.55, 0.85, rf.y));
        c = mix(c, room + vec3(1.3, 0.85, 0.4) * lamps * uLamp, clamp(fres, 0.0, 0.85));
        // a moving net of light on the ripples, only near the eye
        float net = pow(1.0 - abs(n(p * 1.25 + g * 2.0)), 10.0) * (1.0 - deep * 0.6) * (1.0 - calm);
        c += vec3(0.16, 0.42, 0.36) * net * 0.45 * uLamp;
        c += pow(max(0.0, dot(reflect(-view, nor), normalize(vec3(0.25, 0.9, -0.3)))), 120.0) * vec3(1.2, 0.95, 0.6) * uLamp;
        // foam along walls and furniture: a bubbly rim and a thin second line that breathes
        float r = texture2D(uNear, uv + 0.004 * n(p * 2.0)).r;
        float bubbles = n(p * 7.0) * 0.5 + 0.5;
        float rim = smoothstep(0.78, 0.93, r + 0.1 * n(p * 2.4) + 0.05 * sin(t * 1.5 + r * 30.0)) * (0.65 + 0.45 * smoothstep(0.35, 0.7, bubbles));
        float wash = (smoothstep(0.58, 0.63, r + 0.09 * n(p * 3.0 + t * 0.2)) - smoothstep(0.63, 0.69, r + 0.09 * n(p * 3.0 + t * 0.2))) * 0.5;
        float foam = clamp(rim + wash, 0.0, 1.0);
        c = mix(c, vec3(0.86, 0.95, 0.92), clamp(foam * 0.85 + ring * 0.35 * (1.0 - calm), 0.0, 0.92));
        c = mix(c, c * vec3(1.6, 0.55, 0.5), uAlarm * (0.35 + 0.25 * sin(uTime * 5.0)));
        c = mix(c, vec3(0.75, 0.9, 0.88), dry * 0.45);
        float a = clamp(mix(0.42, 0.93, deep) + fres * 0.5 + foam * 0.4 + ring * 0.2, 0.0, 0.96) * mix(0.7, 1.0, step(1.0, uDamp));
        if (uEye > 0.5) { a = 0.5; c = mix(c, vec3(0.35, 0.75, 0.7), 0.35); }
        c = mix(c, fogColor, smoothstep(26.0, 80.0, dist));
        gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** Soft halo sprite around lamps: the cheap replacement for a bloom pass. */
export function haloTexture(): THREE.Texture {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d")!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,.85)"); r.addColorStop(0.25, "rgba(255,255,255,.32)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Text drawn into a texture, on a sprite that always faces the camera. */
/** The sign over somebody who is speaking: a round speech mark that swells with the voice. */
export class VoiceSign extends THREE.Sprite {
  constructor() {
    const c = document.createElement("canvas"); c.width = c.height = 96;
    const g = c.getContext("2d")!; g.lineCap = "round";
    g.fillStyle = PAL.cream; g.strokeStyle = PAL.ink; g.lineWidth = 7; g.beginPath(); g.arc(48, 44, 36, 0, 7); g.moveTo(30, 72); g.lineTo(26, 92); g.lineTo(50, 78); g.fill(); g.stroke(); g.beginPath(); g.arc(48, 44, 33, 0, 7); g.fill();
    g.lineWidth = 8; for (const [x, h] of [[26, 8], [41, 20], [56, 13], [71, 5]]) { g.beginPath(); g.moveTo(x, 44 - h); g.lineTo(x, 44 + h); g.stroke(); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    super(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false })); this.visible = false;
  }
  dispose() { this.material.map?.dispose(); this.material.dispose(); }
}
export class TextSprite extends THREE.Sprite {
  private canvas: HTMLCanvasElement;
  private last = "";
  private tex: THREE.CanvasTexture;
  constructor(private o: { size: number; color?: string; back?: string; font?: string; border?: string; depthTest?: boolean }) {
    const canvas = document.createElement("canvas");
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace; slanted(tex);
    super(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? true, toneMapped: false, fog: false }));
    this.canvas = canvas; this.tex = tex;
  }
  set(text: string, color = this.o.color ?? PAL.cream) {
    const key = text + color;
    if (key === this.last) return;
    this.last = key;
    this.visible = text !== "";
    if (!text) return;
    const g = this.canvas.getContext("2d")!, px = 56, font = `${this.o.font ? "" : "700 "}${px}px ${this.o.font ?? "AbsaufenText, sans-serif"}`;
    g.font = font;
    const w = Math.ceil(g.measureText(text).width) + 48, h = px + 34;
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; this.tex.dispose(); }
    g.clearRect(0, 0, w, h);
    if (this.o.back) {
      g.fillStyle = this.o.back; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 18); g.fill();
      if (this.o.border) { g.strokeStyle = this.o.border; g.lineWidth = 6; g.stroke(); }
    }
    g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    if (!this.o.back) { g.strokeStyle = PAL.ink; g.lineWidth = 10; g.strokeText(text, w / 2, h / 2 + 3); }
    g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 3);
    this.tex.needsUpdate = true;
    this.scale.set((this.o.size * w) / h, this.o.size, 1);
  }
  dispose() { this.tex.dispose(); this.material.dispose(); }
}
