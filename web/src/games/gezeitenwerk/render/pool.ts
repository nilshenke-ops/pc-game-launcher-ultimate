// Everything sculpted (machines, vehicles, creatures, goods) is drawn from here: one instanced mesh per model and detail level.
import * as THREE from "three";
import { patch, U } from "./gl";
import type { Kit, Part } from "./kit";
const MAXP = 16;
const V_PARS = /* glsl */ `attribute vec4 aC; attribute vec4 aS; varying vec4 vC2; varying vec4 vS2; varying vec4 vI2; varying vec4 vP2; varying float vH;
#ifdef USE_INSTANCING
attribute vec4 iPaint; attribute vec4 iState; attribute vec4 iAnim;
#else
uniform vec4 iPaint; uniform vec4 iState; uniform vec4 iAnim;
#endif
uniform vec4 uPA[${MAXP}]; uniform vec4 uPX[${MAXP}]; uniform vec4 uPS[${MAXP}];
vec3 gwRot(vec3 p, vec3 a, float r) { float c = cos(r), s = sin(r); return p * c + cross(a, p) * s + a * dot(a, p) * (1.0 - c); }
void gwPart(inout vec3 p, inout vec3 n) { int i = int(aC.a + 0.5) - 1; if (i < 0) return; vec4 A = uPA[i], X = uPX[i], S = uPS[i]; int t = int(A.w + 0.5); float ph = iAnim.x * S.x + S.z; vec3 ax = X.xyz;
  if (t == 1) { p = gwRot(p - A.xyz, ax, ph) + A.xyz; n = gwRot(n, ax, ph); }
  else if (t == 2) { p += ax * (S.x == 0.0 ? iAnim.w * 7.5 : sin(ph) * S.y); }
  else if (t == 3) { float r = sin(ph) * S.y * iAnim.y; p = gwRot(p - A.xyz, ax, r) + A.xyz; n = gwRot(n, ax, r); }
  else if (t == 4) { float w = fract(ph * 0.25); p += ax * S.y * (w < 0.3 ? -w / 0.3 : -(1.0 - (w - 0.3) / 0.7)) * (0.15 + 0.85 * iAnim.y); }
  else { float d = length(p - A.xyz); float r = sin(uTime * (2.0 + uWind * 5.0) + d * 1.7 + iAnim.z) * S.y * (0.15 + uWind); p = gwRot(p - A.xyz, ax, r) + A.xyz; n = gwRot(n, ax, r); } }`;
/** the painted ceramic, brass and wood look */
export function sculptMaterial(parts: Part[], key = ""): THREE.MeshStandardMaterial {
  const a = [...Array(MAXP)].map((_, i) => { const p = parts[i]; return p ? new THREE.Vector4(...p.at, p.t) : new THREE.Vector4(); }), x = [...Array(MAXP)].map((_, i) => { const p = parts[i]; return p ? new THREE.Vector4(...p.ax, 0) : new THREE.Vector4(0, 1, 0, 0); }), s = [...Array(MAXP)].map((_, i) => { const p = parts[i]; return p ? new THREE.Vector4(p.speed, p.amp ?? 0, p.off ?? 0, 0) : new THREE.Vector4(); });
  if (parts.length > MAXP) throw new Error(`too many parts: ${parts.length}`);
  const m = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, envMapIntensity: 1 });
  return patch(m, {
    noHaze: key === "hand",
    uniforms: { uPA: { value: a }, uPX: { value: x }, uPS: { value: s }, iPaint: { value: new THREE.Vector4(0, 0, 0, 0) }, iState: { value: new THREE.Vector4(0.1, 0.1, 0.1, 0) }, iAnim: { value: new THREE.Vector4() } },
    vPars: V_PARS, vNormal: "vC2 = vec4(aC.rgb / 255.0, 0.0); vS2 = aS; vP2 = iPaint; vI2 = iState; vec3 gwP = position; gwPart(gwP, objectNormal);", vBegin: "transformed = gwP; vH = gwP.y;",
    fPars: "varying vec4 vC2; varying vec4 vS2; varying vec4 vI2; varying vec4 vP2; varying float vH; uniform float uLamp;",
    fColor: `{ vec3 c = vC2.rgb; c = mix(c, vP2.rgb * (0.75 + 0.25 * dot(c, vec3(0.333)) / 0.7), vS2.b * vP2.a); c = c * c * (c * 0.305306011 + 0.682171111) + c * 0.012522878;
      vec3 w3 = abs(vWN); vec2 q = w3.y > 0.6 ? vW.xz : vec2(vW.x * w3.z + vW.z * w3.x, vW.y); vec4 nz = texture2D(uNoise, q * 0.19), n2 = texture2D(uNoise, q * 0.9); float br = 0.90 + 0.20 * nz.g + 0.10 * (n2.r - 0.5); c *= br;
      float low = exp(-max(vH, 0.0) * 1.4); c *= 1.0 - 0.32 * low; c = mix(c, vec3(0.20, 0.17, 0.12), smoothstep(0.62, 0.8, nz.r + low * 0.16) * 0.30 * (1.0 - step(0.9, vS2.a))); float we = gwWet(vW.y, uSea) * step(vW.y, uFlood + 0.7); c = mix(c, c * vec3(0.66, 0.80, 0.72), we * 0.7); diffuseColor.rgb = c; }`,
    fRough: "roughnessFactor = clamp(vS2.r + (texture2D(uNoise, vW.xz * 0.5 + vW.y * 0.37).g - 0.5) * 0.22 - uWet * 0.25, 0.04, 1.0);",
    fEmissive: `{ float g = floor(vS2.a * 3.0 + 0.5); if (g > 0.5 && g < 1.5) { float pu = vI2.a > 1.5 ? 0.35 + 0.65 * step(0.5, fract(uTime * 1.6)) : vI2.a > 0.5 ? 0.7 + 0.3 * sin(uTime * 2.2) : 1.0; diffuseColor.rgb *= 0.35; totalEmissiveRadiance += vI2.rgb * vI2.rgb * (1.5 + 1.4 * uNight) * pu; } else if (g > 1.5 && g < 2.5) totalEmissiveRadiance += diffuseColor.rgb * (0.12 + 2.6 * uLamp); else if (g > 2.5) totalEmissiveRadiance += diffuseColor.rgb * (0.35 + 1.0 * uNight); }`,
  }, `sculpt${key}`);
}
/** metalness comes with the vertices */
const metal = (m: THREE.MeshStandardMaterial) => { const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.fragmentShader = s.fragmentShader.replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = vS2.g;"); }; return m; };
export const makeSculpt = (parts: Part[], key = "") => metal(sculptMaterial(parts, key));

class Lod {
  mesh: THREE.InstancedMesh; cap = 0; n = 0; m!: Float32Array; p!: Float32Array; s!: Float32Array; a!: Float32Array;
  constructor(private group: THREE.Group, readonly geo: THREE.BufferGeometry, private mat: THREE.Material, private shadow: boolean) { this.mesh = this.make(8); }
  private make(cap: number): THREE.InstancedMesh {
    const g = new THREE.BufferGeometry(); g.index = this.geo.index; for (const k of ["position", "normal", "aC", "aS"]) g.setAttribute(k, this.geo.getAttribute(k)); const old = [this.p, this.s, this.a];
    [this.p, this.s, this.a] = ["iPaint", "iState", "iAnim"].map((k, i) => { const d = new Float32Array(cap * 4); if (old[i]) d.set(old[i]); const b = new THREE.InstancedBufferAttribute(d, 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return d; });
    const q = new THREE.InstancedMesh(g, this.mat, cap); q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (this.m) (q.instanceMatrix.array as Float32Array).set(this.m); this.m = q.instanceMatrix.array as Float32Array; q.frustumCulled = false; q.castShadow = this.shadow; q.receiveShadow = true; q.count = 0; q.visible = false; this.cap = cap; this.group.add(q); return q;
  }
  slot(): number { if (this.n >= this.cap) { const o = this.mesh; this.mesh = this.make(this.cap * 2); this.group.remove(o); o.dispose(); } return this.n++; }
  flush() { const q = this.mesh; q.count = this.n; q.visible = this.n > 0; if (!this.n) return; for (const [b, k] of [[q.instanceMatrix, 16], [q.geometry.getAttribute("iPaint"), 4], [q.geometry.getAttribute("iState"), 4], [q.geometry.getAttribute("iAnim"), 4]] as [THREE.InstancedBufferAttribute, number][]) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * k); b.needsUpdate = true; } }
}
export class Model { hi: Lod; lo: Lod | null; radius: number; top: number; constructor(group: THREE.Group, hi: Kit, lo: Kit | null, shadow: boolean) { const g = hi.build(), m = makeSculpt(hi.parts); this.radius = g.boundingSphere!.center.length() + g.boundingSphere!.radius; this.top = g.boundingBox!.max.y; this.hi = new Lod(group, g, m, shadow); this.lo = lo ? new Lod(group, lo.build(), makeSculpt(lo.parts), shadow) : null; } get tris() { return this.hi.geo.index!.count / 3; } }
export class Pools {
  group = new THREE.Group(); models = new Map<string, Model>();
  get(key: string, make: (hi: boolean) => Kit, lod = true, shadow = true): Model { let m = this.models.get(key); if (!m) { m = new Model(this.group, make(true), lod ? make(false) : null, shadow); this.models.set(key, m); } return m; }
  begin() { for (const m of this.models.values()) { m.hi.n = 0; if (m.lo) m.lo.n = 0; } }
  end() { for (const m of this.models.values()) { m.hi.flush(); m.lo?.flush(); } }
  push(m: Model, low: boolean, mat: ArrayLike<number>, paint: ArrayLike<number> | null, st: ArrayLike<number> | null, phase = 0, run = 0, seed = 0, lvl = 0) {
    const l = low && m.lo ? m.lo : m.hi, i = l.slot(), a = i * 16, b = i * 4; for (let k = 0; k < 16; k++) l.m[a + k] = mat[k];
    if (paint) { l.p[b] = paint[0]; l.p[b + 1] = paint[1]; l.p[b + 2] = paint[2]; l.p[b + 3] = 1; } else l.p[b + 3] = 0; if (st) { l.s[b] = st[0]; l.s[b + 1] = st[1]; l.s[b + 2] = st[2]; l.s[b + 3] = st[3]; } else l.s[b] = l.s[b + 1] = l.s[b + 2] = l.s[b + 3] = 0; l.a[b] = phase; l.a[b + 1] = run; l.a[b + 2] = seed; l.a[b + 3] = lvl;
  }
  dispose() { for (const m of this.models.values()) for (const l of [m.hi, m.lo]) if (l) { l.geo.dispose(); l.mesh.geometry.dispose(); (l.mesh.material as THREE.Material).dispose(); l.mesh.dispose(); } this.models.clear(); }
}
/** see-through preview, green when it fits, red when not */
export function ghostMaterial(): THREE.ShaderMaterial { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCol: { value: new THREE.Color("#7be0c3") }, uTime: U.uTime }, vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vWp; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec3 vWp; uniform vec3 uCol; uniform float uTime; void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6); float l = 0.5 + 0.5 * sin(vWp.y * 14.0 - uTime * 4.0); float sh = 0.55 + 0.45 * max(dot(normalize(vN), vec3(0.3, 0.9, 0.3)), 0.0); gl_FragColor = vec4(uCol * (sh + f * 0.9), 0.36 + 0.5 * f + 0.10 * l);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }); }
