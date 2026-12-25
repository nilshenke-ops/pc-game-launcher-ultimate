import * as THREE from "three";
import { PARS, U } from "./gl";
const V = /* glsl */ `varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`;
const F = /* glsl */ `varying vec3 vD; uniform vec3 uMoonA, uMoonB, uPlanet; uniform float uPlain; ${PARS}
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 moon(vec3 c, vec3 d, vec3 m, float r, vec3 tint, float s) { float k = dot(d, m); if (k > 1.0 - r * r * 0.5) { vec3 t = normalize(cross(m, vec3(0.0, 1.0, 0.0))), b = cross(t, m); vec2 q = vec2(dot(d, t), dot(d, b)) / r; float z = sqrt(max(0.0, 1.0 - dot(q, q))); vec3 n = normalize(t * q.x + b * q.y - m * z); float cr = texture2D(uNoise, q * 0.16 + s).r * 0.6 + texture2D(uNoise, q * 0.31 + s).b * 0.5; float l = clamp(dot(n, uSun) * 1.4 + 0.18, 0.04, 1.0); vec3 mc = tint * (0.55 + 0.6 * cr) * l; float a = smoothstep(1.0, 0.96, length(q)); return mix(c, max(mc * (0.5 + 0.6 * uNight), c * 0.85), a * (0.55 + 0.45 * uNight)); } return c; }
void main() { vec3 d = normalize(vD); vec3 dd = vec3(d.x, max(d.y, 0.0), d.z); vec3 c = gwSky(dd);
  if (uUnder > 0.5) { float up = max(d.y, 0.0); gl_FragColor = vec4(uDeep * (0.35 + 0.9 * exp(-max(uSea - uCam.y, 0.0) * 0.045)) * (1.0 + 0.7 * up), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return; }
  if (uPlain < 0.5) {
    if (uNight > 0.02 && d.y > 0.0) { vec2 q = d.xz / (0.35 + d.y) * 90.0; vec2 i = floor(q); float r = h21(i); vec2 f = fract(q) - 0.5 - (vec2(h21(i + 3.1), h21(i + 7.7)) - 0.5) * 0.7; float tw = 0.6 + 0.4 * sin(uTime * (1.0 + 3.0 * r) + r * 40.0); c += vec3(0.8 + 0.4 * h21(i + 1.0), 0.9, 1.0) * smoothstep(0.10 * r, 0.0, length(f)) * step(0.72, r) * uNight * tw * smoothstep(0.0, 0.25, d.y); vec3 g = normalize(vec3(0.5, 0.35, 0.8)); float band = exp(-pow(dot(d, g) * 3.4, 2.0)); c += vec3(0.16, 0.24, 0.30) * band * texture2D(uNoise, d.xz * 0.5).r * uNight * 0.55; }
    // the ringed mother planet
    { float k = dot(d, uPlanet); if (k > 0.86) { vec3 t = normalize(cross(uPlanet, vec3(0.25, 1.0, 0.1))), b = cross(t, uPlanet); vec2 q = vec2(dot(d, t), dot(d, b)) / 0.17; float r = length(q), z = sqrt(max(0.0, 1.0 - r * r)); float day = 0.62 + 0.3 * uNight; vec3 n = normalize(t * q.x + b * q.y - uPlanet * z); float l = clamp(dot(n, uSun) * 1.2 + 0.25, 0.05, 1.0); float bands = texture2D(uNoise, vec2(0.05 * q.x, q.y * 0.5)).r * 0.7 + 0.3 * sin(q.y * 16.0 + texture2D(uNoise, q * 0.12).g * 5.0); vec3 pc = mix(vec3(0.86, 0.70, 0.56), vec3(0.50, 0.66, 0.80), bands) * l; if (r < 1.0) c = mix(c, max(pc, c * 0.9), smoothstep(1.0, 0.985, r) * day);
        vec2 e = vec2(q.x, q.y * 3.6 + q.x * 0.35); float rr = length(e); float ring = smoothstep(1.32, 1.36, rr) * smoothstep(2.2, 2.1, rr) * (0.45 + 0.55 * sin(rr * 46.0) * sin(rr * 17.0)); if (!(r < 1.0 && q.y > 0.0)) c = mix(c, vec3(0.96, 0.86, 0.72) * (0.5 + 0.5 * l), max(ring, 0.0) * 0.55 * day); } }
    c = moon(c, d, uMoonA, 0.088, vec3(0.92, 0.94, 0.98), 0.1); c = moon(c, d, uMoonB, 0.03, vec3(0.62, 0.86, 0.9), 0.6);
    float s = dot(d, uSun); c += uSunCol * (smoothstep(0.99955, 0.99975, s) * 14.0 + pow(max(s, 0.0), 900.0) * 1.2) * (1.0 - uDark) * step(-0.05, d.y);
    if (d.y > 0.015) { vec2 p = d.xz / (d.y + 0.12); vec2 w = vec2(uTime * 0.0016, uTime * 0.0007) * (0.4 + uWind); float n = texture2D(uNoise, p * 0.10 + w).r * 0.62 + texture2D(uNoise, p * 0.27 + w * 1.7).g * 0.28 + texture2D(uNoise, p * 0.8 + w * 2.6).r * 0.13 + (texture2D(uNoise, p * 2.1 + w * 4.0).g - 0.5) * 0.07; float cov = smoothstep(0.64 - uClouds * 0.42, 0.76 - uClouds * 0.20, n); float n2 = texture2D(uNoise, (p + uSun.xz * 0.35) * 0.10 + w).r; vec3 lit = mix(uHorizon * 0.72, uSunCol * 0.95 + uHorizon * 0.35, clamp(0.70 + (n - n2) * 3.0, 0.0, 1.0)) * (1.0 - 0.72 * uDark); lit *= mix(1.0, 0.16, uNight); lit += uGlow * pow(max(s, 0.0), 8.0) * 0.5 * (1.0 - uDark); c = mix(c, lit, cov * smoothstep(0.015, 0.16, d.y) * 0.92); }
  }
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const col = (s: string) => new THREE.Color(s);
// time of day: horizon, zenith, glow, sun light, strength
const KEYS: [number, THREE.Color, THREE.Color, THREE.Color, THREE.Color, number][] = [
  [0, col("#1f4258"), col("#0a1a33"), col("#234a58"), col("#9fc4e8"), 0.72], [0.2, col("#294a60"), col("#0a1d36"), col("#5a5560"), col("#a8c4e0"), 0.62], [0.245, col("#e2a68a"), col("#2f5f8e"), col("#ff9a5e"), col("#ffb27a"), 1.3], [0.3, col("#c4d3d2"), col("#2f7ab4"), col("#ffd9a4"), col("#ffe0b8"), 2.9], [0.4, col("#b4d8e6"), col("#2272bc"), col("#fff0d2"), col("#fff4e2"), 3.9],
  [0.6, col("#b0d6e4"), col("#2272bc"), col("#fff0d2"), col("#fff4e2"), 3.9], [0.69, col("#d6d0bc"), col("#2f74ac"), col("#ffcf90"), col("#ffdba8"), 3.0], [0.75, col("#ee8f66"), col("#365a8c"), col("#ff7a4a"), col("#ff9e66"), 1.4], [0.8, col("#46486a"), col("#101f3c"), col("#8a5a60"), col("#a8c4e0"), 0.62], [1, col("#1f4258"), col("#0a1a33"), col("#234a58"), col("#9fc4e8"), 0.72],
];
const grey = new THREE.Color();
const NIGHT = new THREE.Color("#7f9fd0");
export class Sky {
  mesh: THREE.Mesh; mat: THREE.ShaderMaterial; sun = new THREE.DirectionalLight(0xffffff, 3); hemi = new THREE.HemisphereLight(0xffffff, 0x6a5a4a, 0.5); private pm: THREE.PMREMGenerator; private envScene = new THREE.Scene(); private envAt = -9; private env: THREE.WebGLRenderTarget | null = null; dir = new THREE.Vector3(); flash = 0; private dark = 0; private fogv = 0; private clouds = 0.3; private rain = 0; private spores = 0; private hz = 0;
  constructor(private r: THREE.WebGLRenderer, private scene: THREE.Scene, shadow: number) {
    this.mat = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { ...U, uMoonA: { value: new THREE.Vector3(0.4, 0.6, 0.5) }, uMoonB: { value: new THREE.Vector3(-0.6, 0.5, 0.2) }, uPlanet: { value: new THREE.Vector3(-0.62, 0.26, -0.74).normalize() }, uPlain: { value: 0 } }, side: THREE.BackSide, depthWrite: false, fog: false });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; scene.add(this.mesh, this.sun, this.sun.target, this.hemi);
    const s = this.sun.shadow; this.sun.castShadow = shadow > 0; if (shadow > 0) s.mapSize.set(shadow, shadow); s.camera.near = 1; s.camera.far = 420; s.bias = -0.0004; s.normalBias = 0.35; this.range(shadow > 2048 ? 95 : 75);
    this.pm = new THREE.PMREMGenerator(r); const m = new THREE.Mesh(this.mesh.geometry, this.mat); m.frustumCulled = false; this.envScene.add(m);
  }
  range(k: number) { const c = this.sun.shadow.camera; c.left = c.bottom = -k; c.right = c.top = k; c.updateProjectionMatrix(); }
  /** day 0…1, w: weather, dt in seconds, jump: no soft change */
  update(day: number, sec: number, w: { fog: number; rain: number; clouds: number; dark: number; wind: number; id: string }, cam: THREE.Vector3, dt: number, jump = false) {
    const k = jump ? 1 : Math.min(1, dt * 0.25); this.dark += (w.dark - this.dark) * k; this.fogv += (w.fog - this.fogv) * k; this.clouds += (w.clouds - this.clouds) * k; this.rain += (w.rain - this.rain) * k; this.spores += ((w.id === "leuchtschauer" ? 1 : 0) - this.spores) * k; this.hz += ((w.id === "salzwind" ? 1 : 0) - this.hz) * k;
    let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] < day) i++; const a = KEYS[i], b = KEYS[i + 1], f = (day - a[0]) / (b[0] - a[0]); const night = THREE.MathUtils.smoothstep(Math.abs(day - 0.5), 0.245, 0.31); U.uNight.value = night;
    U.uHorizon.value.lerpColors(a[1], b[1], f); U.uZenith.value.lerpColors(a[2], b[2], f); U.uGlow.value.lerpColors(a[3], b[3], f); U.uSunCol.value.lerpColors(a[4], b[4], f); const storm = Math.min(1, Math.max(0, (this.dark - 0.3) / 0.2)); U.uSunCol.value.multiplyScalar(1 - 0.35 * this.dark - 0.4 * storm);
    const g = 0.75 * this.dark + 0.4 * this.fogv; grey.setRGB(0.52, 0.6, 0.62).multiplyScalar((1 - 0.72 * night) * (1 - 0.6 * this.dark - 0.3 * storm)); U.uHorizon.value.lerp(grey, Math.min(1, g)); U.uZenith.value.lerp(grey, Math.min(1, g * 0.9)); if (this.hz > 0.01) U.uHorizon.value.lerp(new THREE.Color("#ecdcc4").multiplyScalar(1 - 0.75 * night), this.hz * 0.6); if (this.spores > 0.01) U.uHorizon.value.lerp(new THREE.Color("#57b9a4").multiplyScalar(1 - 0.5 * night), this.spores * 0.35);
    const ang = (day - 0.25) * Math.PI * 2; this.dir.set(Math.cos(ang), Math.sin(ang) * 0.86, Math.sin(ang) * 0.34 + 0.3).normalize(); const up = this.dir.y > -0.02; if (!up) this.dir.set(-Math.cos(ang) * 0.6, Math.max(0.35, -Math.sin(ang)), 0.45).normalize(); U.uSun.value.copy(up ? this.dir : this.dir); (this.mat.uniforms.uMoonA.value as THREE.Vector3).set(-Math.cos(ang) * 0.6, Math.max(0.35, -Math.sin(ang)), 0.45).normalize(); const an2 = sec * 0.0031; (this.mat.uniforms.uMoonB.value as THREE.Vector3).set(Math.cos(an2) * 0.8, 0.45 + 0.2 * Math.sin(an2 * 0.7), Math.sin(an2) * 0.8).normalize();
    if (!up) U.uGlow.value.multiplyScalar(0.5); const fade = Math.min(1, Math.abs(this.dir.y) * 9); const st = (a[5] + (b[5] - a[5]) * f) * (1 - 0.82 * this.dark) * (1 - 0.45 * this.fogv) * (up ? fade : 1); this.sun.color.copy(U.uSunCol.value); this.sun.intensity = st + this.flash * 5; this.flash = Math.max(0, this.flash - dt * 5);
    this.hemi.color.copy(U.uHorizon.value).lerp(U.uZenith.value, 0.45).lerp(NIGHT, night * 0.55); this.hemi.groundColor.set("#56603c").multiplyScalar(1 - 0.45 * night); this.hemi.intensity = 0.8 - 0.25 * storm * (1 - night) + 1.5 * night + this.flash * 2; this.scene.environmentIntensity = 0.8 + 0.5 * night;
    U.uClouds.value = this.clouds; U.uDark.value = this.dark; U.uWet.value = this.rain; U.uWind.value = w.wind; U.uSpores.value = this.spores; U.uFog.value = 0.00048 + 0.0075 * this.fogv * this.fogv + 0.0006 * this.rain + 0.0011 * this.hz + 0.00012 * night; U.uFogLow.value = 0.35 + 0.65 * this.fogv; U.uLamp.value = Math.max(night, this.dark * 0.8, this.fogv * 0.6);
    const s = this.sun, R = s.shadow.camera.right, tx = (R * 2) / (s.shadow.mapSize.x || 2048); s.target.position.set(Math.round(cam.x / tx / 8) * tx * 8, Math.round(cam.y / 4) * 4, Math.round(cam.z / tx / 8) * tx * 8); s.position.copy(s.target.position).addScaledVector(this.dir, 210); s.target.updateMatrixWorld();
    this.mesh.position.copy(cam); const stamp = day * 70 + this.dark * 6 + this.fogv * 4 + U.uUnder.value * 50; if (jump || Math.abs(stamp - this.envAt) > 0.5) { this.envAt = stamp; const t = this.r.toneMapping, u = U.uUnder.value; this.r.toneMapping = THREE.NoToneMapping; U.uUnder.value = 0; const old = this.env; this.mat.uniforms.uPlain.value = 1; this.env = this.pm.fromScene(this.envScene, 0, 0.1, 10); this.mat.uniforms.uPlain.value = 0; this.scene.environment = this.env.texture; old?.dispose(); this.r.toneMapping = t; U.uUnder.value = u; }
  }
  dispose() { this.env?.dispose(); this.pm.dispose(); this.mat.dispose(); this.mesh.geometry.dispose(); this.sun.dispose(); }
}
