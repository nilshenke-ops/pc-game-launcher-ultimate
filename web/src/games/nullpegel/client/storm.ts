// Weather of the storm maps: driving clouds, high sea and rain that stops where a roof or deck begins. Only to look at – sight and hits do not change.
import * as THREE from "three";
import type { World } from "../sim/map";
import type { Look } from "./looks";
import { DISPLAY, POST } from "./surface";

const NOISE = `
float sH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float sN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sH(i), sH(i + vec2(1.0, 0.0)), f.x), mix(sH(i + vec2(0.0, 1.0)), sH(i + 1.0), f.x), f.y); }
float sF(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * sN(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return s; }`;
const WIND = new THREE.Vector2(0.86, 0.5);

/** Clouds on two layers, thicker towards the horizon. `linear` for the light that falls into the scene, otherwise display colours. */
export function stormSky(look: Look, linear: boolean) {
  const s = look.storm!, fog = new THREE.Color(look.fog[0]);
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uPost: POST, uTime: { value: 0 }, uFlash: { value: 0 }, uLight: { value: new THREE.Vector3(...s.light) }, uDark: { value: new THREE.Vector3(...s.dark) }, uFog: { value: new THREE.Vector3(fog.r, fog.g, fog.b) }, uWind: { value: WIND } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); ${linear ? "" : "gl_Position.z = gl_Position.w;"} }`,
    fragmentShader: `${DISPLAY} ${NOISE} uniform float uTime, uFlash; uniform vec3 uLight, uDark, uFog; uniform vec2 uWind; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float up = max(d.y, 0.0); vec2 q = d.xz / (up + 0.16), t = uWind * uTime * 0.012; float a = sF(q * 0.9 - t), b = sF(q * 2.3 - t * 2.4 + a * 1.6), k = smoothstep(0.28, 0.74, a * 0.62 + b * 0.42);
        vec3 c = mix(uLight, uDark, k); c = mix(c, uLight * 1.05, smoothstep(0.62, 0.72, b) * (1.0 - k) * 0.5); c = mix(uFog, c, smoothstep(0.0, 0.26, d.y)); c += uFlash * vec3(0.32, 0.36, 0.44) * (0.35 + 0.65 * b);
        gl_FragColor = vec4(${linear ? "c * 1.5" : "npDisplay(pow(c, vec3(1.0 / 2.2)), 0.93)"}, 1.0); }`,
  });
}

/** Sea with rolling waves; the crests carry foam. */
export function stormSea(look: Look, cx: number, cz: number, normal: THREE.Texture) {
  const u = { uTime: { value: 0 }, uC: { value: new THREE.Vector2(cx, cz) } }, m = new THREE.MeshStandardMaterial({ color: 0x18333a, roughness: 0.16, metalness: 0.05, normalMap: normal, normalScale: new THREE.Vector2(0.55, 0.55), envMapIntensity: 1.1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      uniform float uTime; uniform vec2 uC; varying float vH; varying vec2 vQ;
      vec4 wave(vec2 p, vec2 d, float l, float h, float v){ float k = 6.2832 / l, f = dot(p, d) * k - uTime * v; float s = sin(f), c = cos(f), e = pow(0.5 + 0.5 * s, 1.6); return vec4(e * h, d * k * h * 0.8 * pow(0.5 + 0.5 * s, 0.6) * c, e); }
      vec4 sea(vec2 p){ vec4 a = wave(p, vec2(0.86, 0.5), 41.0, 1.9, 1.15), b = wave(p, vec2(0.53, 0.85), 23.0, 0.9, 1.5), c = wave(p, vec2(0.98, -0.2), 13.0, 0.45, 2.1); return vec4(a.x + b.x + c.x, a.yz + b.yz + c.yz, a.w * 0.6 + b.w * 0.4); }`)
      .replace("#include <beginnormal_vertex>", "vec4 seaV = sea(position.xy * vec2(1.0, -1.0) + uC); float seaK = 1.0 - smoothstep(120.0, 330.0, length(position.xy)); vec3 objectNormal = normalize(vec3(-seaV.y * seaK, seaV.z * seaK, 1.0)); vH = seaV.w * seaK; vQ = position.xy * vec2(1.0, -1.0) + uC;")
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position.xy, seaV.x * seaK);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${NOISE}\nuniform float uTime; varying float vH; varying vec2 vQ;`)
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat foam = smoothstep(0.62, 1.0, vH + sF(vQ * 0.55 - uTime * 0.35) * 0.5 - 0.2) * smoothstep(0.36, 0.62, sF(vQ * 1.7 + uTime * 0.2)); diffuseColor.rgb = mix(diffuseColor.rgb * (0.7 + vH * 0.9), vec3(0.62, 0.69, 0.70), foam * 0.85);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, foam);");
  };
  m.customProgramCacheKey = () => "np-stormsea";
  const g = new THREE.PlaneGeometry(760, 760, 190, 190), o = new THREE.Mesh(g, m); o.rotation.x = -Math.PI / 2; o.position.set(cx, look.storm!.sea, cz); o.frustumCulled = false; return { o, time: u.uTime };
}

/** Burning gas: a sheet that turns towards the viewer, torn by noise and bent by the wind. */
export function flame(at: [number, number, number], time: { value: number }) {
  const g = new THREE.PlaneGeometry(7, 8, 1, 1); g.translate(1.4, 4, 0);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: time, uAt: { value: new THREE.Vector3(...at) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `uniform vec3 uAt; varying vec2 vF; void main(){ vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - uAt)); float s = r.x >= 0.0 ? 1.0 : -1.0; vF = vec2(position.x, position.y); gl_Position = projectionMatrix * viewMatrix * vec4(uAt + r * position.x * s + vec3(0.0, position.y, 0.0), 1.0); }`,
    fragmentShader: `${NOISE} uniform float uTime; varying vec2 vF;
      void main(){ float h = vF.y / 7.4, n = sF(vec2(vF.x * 0.9, vF.y * 0.75 - uTime * 4.2)), m = sF(vec2(vF.x * 2.3 + 9.0, vF.y * 1.5 - uTime * 6.5)); float c = vF.x - h * h * 2.6 - (n - 0.5) * 1.7 * h, w = 0.24 + 0.95 * smoothstep(0.0, 0.28, h) * (1.0 - h);
        float a = smoothstep(1.0, 0.25, abs(c) / w) * smoothstep(1.0, 0.55, h + (m - 0.45) * 0.7); vec3 col = mix(vec3(0.95, 0.26, 0.05), vec3(1.0, 0.86, 0.48), smoothstep(0.25, 0.95, a * (1.15 - h))); if (a < 0.01) discard; gl_FragColor = vec4(col, a * 0.96); }` }));
  o.frustumCulled = false; o.renderOrder = 4; return o;
}

const FLAKE = `attribute vec4 seed; uniform float uTime; uniform vec3 uEye; uniform sampler2D uRoof; uniform vec2 uDim, uWind; varying float vA; varying vec2 vS;
  void main(){ vec3 B = vec3(22.0, 13.0, 22.0); float v = 0.7 + seed.w * 0.7; vec3 p = seed.xyz * B + vec3(uWind.x * 0.55, -v, uWind.y * 0.55) * uTime + vec3(sin(uTime * 0.9 + seed.w * 40.0), 0.0, cos(uTime * 0.7 + seed.x * 40.0)) * 0.28; vec3 lo = uEye - B * 0.5; p = lo + mod(p - lo, B);
    float roof = -12.0; vec2 q = p.xz / uDim; if (q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0) roof = texture2D(uRoof, q).r; float vis = step(roof, p.y), d = distance(p, uEye), r = (0.007 + seed.w * 0.008) + d * 0.0005; vec4 e = viewMatrix * vec4(p, 1.0); e.xy += vec2(position.x, position.y * 2.0 - 1.0) * r;
    vS = vec2(position.x, position.y * 2.0 - 1.0); vA = vis * smoothstep(0.9, 2.6, d) * (1.0 - smoothstep(7.0, 11.0, d)) * 0.62; gl_Position = vis > 0.5 ? projectionMatrix * e : vec4(2.0, 2.0, 2.0, 1.0); }`;

/** Rain: streaks, snow: slow turning flakes, both in a box around the camera. A height picture of the map cuts them off at roofs and decks. */
export class Rain {
  o: THREE.Mesh; private u: Record<string, { value: unknown }>; private tex: THREE.DataTexture;
  constructor(w: World, n: number, snow = false) {
    const S = 2, W = w.w * S, D = w.d * S, h = new Float32Array(W * D).fill(-12); for (let z = 0; z < w.d; z++) for (let x = 0; x < w.w; x++) { const c = w.m.cells[z * w.w + x].top; for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) h[(z * S + j) * W + x * S + i] = c; }
    for (const s of w.m.solids ?? []) if (!s.only && s.mat !== "rail") for (let z = Math.max(0, Math.floor(s.z0 * S)); z < Math.min(D, Math.ceil(s.z1 * S)); z++) for (let x = Math.max(0, Math.floor(s.x0 * S)); x < Math.min(W, Math.ceil(s.x1 * S)); x++) h[z * W + x] = Math.max(h[z * W + x], s.y1);
    // the working platform of the derrick is an open frame
    for (const s of w.m.solids ?? []) if (s.look === "monkeyboard") for (let z = Math.floor(s.z0 * S); z < Math.ceil(s.z1 * S); z++) for (let x = Math.floor(s.x0 * S); x < Math.ceil(s.x1 * S); x++) if (h[z * W + x] === s.y1) h[z * W + x] = (w.m.deck ?? 0) + 0.02;
    this.tex = new THREE.DataTexture(h, W, D, THREE.RedFormat, THREE.FloatType); this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute("seed", new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.u = { uTime: { value: 0 }, uEye: { value: new THREE.Vector3() }, uRoof: { value: this.tex }, uDim: { value: new THREE.Vector2(w.w, w.d) }, uWind: { value: WIND } };
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: snow ? FLAKE : `attribute vec4 seed; uniform float uTime; uniform vec3 uEye; uniform sampler2D uRoof; uniform vec2 uDim, uWind; varying float vA; varying vec2 vS;
        void main(){ vec3 B = vec3(26.0, 18.0, 26.0); float v = 15.0 + seed.w * 5.0; vec3 fall = vec3(uWind.x * 4.5, -v, uWind.y * 4.5), p = seed.xyz * B + fall * uTime; vec3 lo = uEye - B * 0.5; p = lo + mod(p - lo, B); float len = 0.34 + seed.w * 0.3; vec3 dir = normalize(fall);
          float roof = -12.0; vec2 q = p.xz / uDim; if (q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0) roof = texture2D(uRoof, q).r; float vis = step(roof, p.y - len);
          vec3 side = normalize(cross(dir, p - uEye)); float d = distance(p, uEye), w = 0.0035 + d * 0.00055; vec3 P = p + dir * (position.y - 1.0) * -len * -1.0 + side * position.x * w; vS = position.xy; vA = vis * smoothstep(0.7, 2.2, d) * (1.0 - smoothstep(8.0, 13.0, d)) * 0.30; gl_Position = vis > 0.5 ? projectionMatrix * viewMatrix * vec4(P, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: snow ? `${DISPLAY} varying float vA; varying vec2 vS; void main(){ gl_FragColor = vec4(npDisplay(vec3(0.95, 0.97, 1.0), 0.96), vA * smoothstep(1.0, 0.25, length(vS))); }` : `${DISPLAY} varying float vA; varying vec2 vS; void main(){ gl_FragColor = vec4(npDisplay(vec3(0.76, 0.82, 0.86), 0.93), vA * (1.0 - abs(vS.x)) * smoothstep(0.0, 0.3, vS.y)); }` }));
    this.u.uPost = POST; this.o.frustumCulled = false; this.o.renderOrder = 5;
  }
  update(t: number, eye: THREE.Vector3) { this.u.uTime.value = t; (this.u.uEye.value as THREE.Vector3).copy(eye); }
  dispose() { this.tex.dispose(); }
}
