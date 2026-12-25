import * as THREE from "three";
import { CELL, CN, HALF } from "../world/terrain";
import type { Sim } from "../sim/sim";
import { PARS, U } from "./gl";
const V = /* glsl */ `varying vec3 vP; uniform float uTime, uWind, uSea, uPool; uniform sampler2D uHeight, uNoise; varying float vA;
float gwBreak(float d, vec2 p, float t, float wind) { float n = texture2D(uNoise, p * 0.006).r * 7.0; float s = 0.5 + 0.5 * sin(d * 1.75 + dot(p, vec2(0.17, 0.11)) + t * 1.25 + n); s *= s; s *= s; return s * s * s * smoothstep(0.30, 0.55, texture2D(uNoise, p * 0.011 + 0.3).g) * smoothstep(5.5, 2.6, d) * smoothstep(0.05, 0.9, d) * smoothstep(0.45, 0.95, wind); }
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vA = 1.0; if (uPool > 0.5) { if (uSea > position.y - 0.02) vA = 0.0; } else { w.y = uSea; float dp = uSea - texture2D(uHeight, w.xz / 3000.0 + 0.5).r; if (abs(w.x) > 1498.0 || abs(w.z) > 1498.0) dp = 50.0; float a = clamp(dp * 0.12, 0.0, 1.0) * (0.10 + 0.42 * uWind); float dist = length(w.xz - cameraPosition.xz); a *= smoothstep(700.0, 60.0, dist); w.y += a * (sin(w.x * 0.21 + uTime * 1.1) * 0.5 + sin(w.z * 0.17 - uTime * 0.9 + w.x * 0.06) * 0.5 + sin((w.x + w.z) * 0.43 + uTime * 1.9) * 0.18) + gwBreak(dp, w.xz, uTime, uWind) * 1.35 * smoothstep(160.0, 60.0, dist); } vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const F = /* glsl */ `varying vec3 vP; varying float vA; uniform sampler2D uHeight, uCave; uniform float uPool; uniform float uSpores, uRise; uniform sampler2D uRim; ${PARS}
float gwBreak(float d, vec2 p, float t, float wind) { float n = texture2D(uNoise, p * 0.006).r * 7.0; float s = 0.5 + 0.5 * sin(d * 1.75 + dot(p, vec2(0.17, 0.11)) + t * 1.25 + n); s *= s; s *= s; return s * s * s * smoothstep(0.30, 0.55, texture2D(uNoise, p * 0.011 + 0.3).g) * smoothstep(5.5, 2.6, d) * smoothstep(0.05, 0.9, d) * smoothstep(0.45, 0.95, wind); }
void main() { if (vA < 0.5) discard; vec2 p = vP.xz; if (uPool < 0.5 && abs(p.x) < 1499.0 && abs(p.y) < 1499.0 && uSea < texelFetch(uRim, ivec2((p + ${HALF.toFixed(1)}) / ${CELL.toFixed(1)}), 0).r) discard; float h = texture2D(uHeight, p / 3000.0 + 0.5).r; if (abs(p.x) > 1500.0 || abs(p.y) > 1500.0) h = -58.0; float dp = max(vP.y - h, 0.0); vec3 v = cameraPosition - vP; float dist = length(v); v /= dist;
  float t = uTime; vec2 e = vec2(0.02, 0.0); float det = 1.0 / (1.0 + dist * 0.012); vec2 q1 = p * 0.045 + vec2(t * 0.012, t * 0.008), q2 = p * 0.13 - vec2(t * 0.021, -t * 0.015), q3 = p * 0.41 + vec2(-t * 0.05, t * 0.04);
  vec2 g = vec2(texture2D(uNoise, q1 + e.xy).r - texture2D(uNoise, q1 - e.xy).r, texture2D(uNoise, q1 + e.yx).r - texture2D(uNoise, q1 - e.yx).r) * 1.1 + vec2(texture2D(uNoise, q2 + e.xy).g - texture2D(uNoise, q2 - e.xy).g, texture2D(uNoise, q2 + e.yx).g - texture2D(uNoise, q2 - e.yx).g) * 1.0 * det + vec2(texture2D(uNoise, q3 + e.xy).g - texture2D(uNoise, q3 - e.xy).g, texture2D(uNoise, q3 + e.yx).g - texture2D(uNoise, q3 - e.yx).g) * 0.7 * det * det;
  float calm = uPool > 0.5 ? 0.35 : 0.5 + 0.9 * uWind; vec3 n = normalize(vec3(-g.x * calm, 1.0, -g.y * calm)); 
  if (cameraPosition.y < vP.y) { vec3 d = -v; float up = clamp(d.y, 0.0, 1.0); float w = smoothstep(0.55, 0.75, up + g.x * 0.6); vec3 c = mix(gwDepth(d), gwSky(normalize(vec3(d.x, 0.6, d.z))), w * 0.85); c += uSunCol * pow(max(dot(normalize(d + vec3(g.x, 0.0, g.y) * 0.5), uSun), 0.0), 60.0) * 1.4; gl_FragColor = vec4(gwHaze(c, vP), 0.94);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return; }
  vec3 r = reflect(-v, n); r.y = abs(r.y); vec3 sky = gwSky(normalize(vec3(r.x, max(r.y, 0.03), r.z))); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0); fr = min(fr, 0.85);
  float path = dp / max(v.y, 0.22); float cave = uPool > 0.5 ? texture2D(uCave, p / 3000.0 + 0.5).r : 0.0; sky *= 1.0 - 0.85 * cave; float day = (1.0 - 0.72 * cave) * (0.10 + 0.90 * clamp(dot(uHorizon, vec3(0.4)), 0.0, 1.0)); vec3 shallow = vec3(0.15, 0.44, 0.41), deep = vec3(0.016, 0.17, 0.215); vec3 body = mix(shallow, deep, 1.0 - exp(-dp * 0.22)) * day; body += vec3(0.10, 0.55, 0.42) * uSpores * 0.16 * texture2D(uNoise, p * 0.02 + t * 0.004).r;
  float a = 1.0 - exp(-path * 0.42); a = max(a, fr); vec3 c = mix(body, sky, fr); vec3 hv = normalize(v + uSun); float sp = pow(max(dot(n, hv), 0.0), 420.0) * 5.0 + pow(max(dot(n, hv), 0.0), 60.0) * 0.18; c += (1.0 - cave) * uSunCol * sp * (1.0 - uDark) * (0.35 + 0.65 * (1.0 - uNight));
  float fn = texture2D(uNoise, p * 0.19 + vec2(t * 0.02, -t * 0.013)).b, f2 = texture2D(uNoise, p * 0.55 - t * 0.02).g; float rush = uPool > 0.5 ? 0.0 : uRise; float edge = smoothstep(0.42 + 0.75 * rush, 0.0, dp + (fn - 0.4) * (0.6 + 0.9 * rush)) * 0.85; float lines = smoothstep(0.55, 0.95, sin(dp * 5.5 - t * 1.4 + fn * 4.0)) * smoothstep(2.0, 0.2, dp); float crest = uPool > 0.5 ? 0.0 : smoothstep(0.52, 0.72, texture2D(uNoise, p * 0.021 + t * 0.006).r * (0.6 + 0.6 * uWind)) * smoothstep(0.35, 0.7, f2) * uWind * 0.8; float brk = uPool > 0.5 ? 0.0 : gwBreak(uSea - h, p, t - 0.25, uWind); float foam = clamp(brk * 1.1 * smoothstep(0.32, 0.62, f2 + brk * 0.18) + (edge * 0.85 + lines * (0.45 + 0.4 * rush)) * smoothstep(0.25, 0.6, f2 + edge * 0.3) + crest, 0.0, 1.0) * smoothstep(0.0, 0.05, dp) * (uPool > 0.5 ? 0.3 : 1.0); c = mix(c, vec3(0.94, 0.97, 0.94) * day * (1.0 - 0.35 * uDark), foam * 0.85); a = max(a, foam * 0.85) * smoothstep(0.0, 0.10, dp + 0.04);
  gl_FragColor = vec4(gwHaze(c, vP), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export class Water {
  group = new THREE.Group(); private sea: THREE.Mesh; private mat: THREE.ShaderMaterial; private pmat: THREE.ShaderMaterial; private pools: THREE.Mesh[] = []; private rim = new THREE.DataTexture(new Float32Array(CN * CN).fill(-100), CN, CN, THREE.RedFormat, THREE.FloatType); private version = -1; private stamp = 0;
  constructor() {
    const mk = (pool: number) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { ...U, uPool: { value: pool }, uRim: { value: this.rim } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }); this.mat = mk(0); this.pmat = mk(1);
    const R = 90, A = 128, P: number[] = [0, 0, 0], I: number[] = []; for (let r = 1; r <= R; r++) { const d = 1.6 * r + Math.pow(r / R, 4) * 3800; for (let a = 0; a < A; a++) { const w = (a / A) * Math.PI * 2; P.push(Math.cos(w) * d, 0, Math.sin(w) * d); } } for (let a = 0; a < A; a++) I.push(0, 1 + ((a + 1) % A), 1 + a); for (let r = 0; r < R - 1; r++) for (let a = 0; a < A; a++) { const k = 1 + r * A + a, l = 1 + r * A + ((a + 1) % A); I.push(k, l, k + A, l, l + A, k + A); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.sea = new THREE.Mesh(g, this.mat); this.sea.frustumCulled = false; this.sea.renderOrder = 5; this.group.add(this.sea);
  }
  update(sim: Sim, x: number, z: number, dt: number) {
    this.sea.position.set(Math.round(x / 4) * 4, 0, Math.round(z / 4) * 4); this.stamp += dt; let moving = false; if (this.stamp > 0.5) for (const id of sim.drainCells.keys()) { const e = sim.ents.get(id); if (e && (e.lvl ?? 0) > 0 && (e.lvl ?? 0) < 1) moving = true; }
    if (this.version !== sim.basins.version || moving) { this.version = sim.basins.version; this.stamp = 0; this.build(sim); }
  }
  private build(sim: Sim) {
    for (const m of this.pools) { m.geometry.dispose(); this.group.remove(m); } this.pools = []; const ba = sim.basins, { ground: g, spill: s } = ba, B = 75, lvl = (k: number) => ba.level(k, sim.drained.get(k)?.lvl ?? 0);
    // where the sea has no way in: rim height per cell, read by the sea's shader
    const M = this.rim.image.data as Float32Array; M.fill(-100); for (let k = CN; k < CN * CN - CN; k++) if (ba.enclosed(k)) { M[k] = s[k]; for (const n of [k + 1, k - 1, k + CN, k - CN]) if (!ba.enclosed(n) && g[n] >= s[k] - 0.01) M[n] = Math.max(M[n], s[k]); } this.rim.needsUpdate = true;
    for (let bj = 0; bj < CN; bj += B) for (let bi = 0; bi < CN; bi += B) {
      const P: number[] = []; for (let j = Math.max(1, bj); j < Math.min(CN - 1, bj + B); j++) for (let i = Math.max(1, bi); i < Math.min(CN - 1, bi + B); i++) { const k = j * CN + i; let lv = -999; if (ba.enclosed(k)) lv = lvl(k); else for (const n of [k + 1, k - 1, k + CN, k - CN, k + CN + 1, k - CN - 1, k + CN - 1, k - CN + 1]) if (ba.enclosed(n)) { const q = lvl(n); if (q < g[k] + 0.4) lv = Math.max(lv, q); } if (lv < -900) continue; const x = i * CELL - HALF, z = j * CELL - HALF, e = x + CELL, f = z + CELL; P.push(x, lv, z, x, lv, f, e, lv, z, e, lv, z, x, lv, f, e, lv, f); }
      if (!P.length) continue; const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.computeBoundingSphere(); const m = new THREE.Mesh(q, this.pmat); m.renderOrder = 4; this.pools.push(m); this.group.add(m);
    }
  }
  dispose() { this.rim.dispose(); for (const m of [this.sea, ...this.pools]) m.geometry.dispose(); this.mat.dispose(); this.pmat.dispose(); }
}
