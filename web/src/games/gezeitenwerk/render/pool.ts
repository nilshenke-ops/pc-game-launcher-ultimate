// Everything sculpted (machines, vehicles, creatures, goods) is drawn from here: one instanced mesh per model and detail level.
import * as THREE from "three";
import { patch, U } from "./gl";
import type { Kit, Part } from "./kit";
const MAXP = 16;
const V_PARS = /* glsl */ `attribute vec4 aC; attribute vec4 aS; varying vec4 vC2; varying vec4 vS2; varying vec4 vI2; varying vec4 vP2; varying float vH; varying vec3 vO; varying vec3 vON; varying vec2 vE; varying float vRun;
#ifdef USE_INSTANCING
attribute vec4 iPaint; attribute vec4 iState; attribute vec4 iAnim;
#else
uniform vec4 iPaint; uniform vec4 iState; uniform vec4 iAnim;
#endif
uniform vec4 uPA[${MAXP}]; uniform vec4 uPX[${MAXP}]; uniform vec4 uPS[${MAXP}];
vec3 gwRot(vec3 p, vec3 a, float r) { float c = cos(r), s = sin(r); return p * c + cross(a, p) * s + a * dot(a, p) * (1.0 - c); }
void gwPart(inout vec3 p, inout vec3 n) { if (iAnim.y < -0.5) { float e = clamp((iAnim.w - p.y) / 1.8, 0.0, 1.0); p.y += (1.0 - e) * (1.0 - e) * 0.9; return; } int i = int(mod(aC.a + 0.5, 64.0)) - 1; if (i < 0) return; vec4 A = uPA[i], X = uPX[i], S = uPS[i]; int t = int(A.w + 0.5); float ph = iAnim.x * S.x + S.z; vec3 ax = X.xyz;
  if (t == 1) { if (S.y > 0.0) { vec3 d = p - A.xyz; p -= (d - ax * dot(d, ax)) * S.y * iAnim.w; } p = gwRot(p - A.xyz, ax, ph) + A.xyz; n = gwRot(n, ax, ph); }
  else if (t == 2) { p += ax * (S.x == 0.0 ? iAnim.w * 7.5 : sin(ph) * S.y); }
  else if (t == 3) { float r = sin(ph) * S.y * iAnim.y; p = gwRot(p - A.xyz, ax, r) + A.xyz; n = gwRot(n, ax, r); }
  else if (t == 4) { float w = fract(ph * 0.25); p += ax * S.y * (w < 0.3 ? -w / 0.3 : -(1.0 - (w - 0.3) / 0.7)) * (0.15 + 0.85 * iAnim.y); }
  else if (t > 5) { float w = iAnim.w, e = smoothstep(S.x, S.x + S.w, w) * (1.0 - smoothstep(S.z, S.z + X.w, w)); if (t == 6) p += ax * S.y * e; else if (t == 7) { p = gwRot(p - A.xyz, ax, S.y * e) + A.xyz; n = gwRot(n, ax, S.y * e); } else p = A.xyz + (p - A.xyz) * (vec3(1.0) + ax * S.y * e); }
  else if (dot(ax, ax) < 0.1) { float w = clamp(abs(p.y - A.y) * 0.3, 0.0, 1.0) * S.y * (0.25 + uWind), h = uTime * (0.8 + uWind) + iAnim.z + p.y * 0.55; p.x += sin(h + p.z * 0.8) * w; p.z += cos(h * 0.83 + p.x * 0.9) * w * 0.7; }
  else { float d = length(p - A.xyz); float r = sin(uTime * (2.0 + uWind * 5.0) + d * 1.7 + iAnim.z) * S.y * (0.15 + uWind); p = gwRot(p - A.xyz, ax, r) + A.xyz; n = gwRot(n, ax, r); } }`;
/** painted sheet metal, bare steel, concrete, warning stripes: worn, dusty and rained on */
export function sculptMaterial(parts: Part[], key = ""): THREE.MeshStandardMaterial {
  const a = [...Array(MAXP)].map((_, i) => { const p = parts[i]; return p ? new THREE.Vector4(...p.at, p.t) : new THREE.Vector4(); }), x = [...Array(MAXP)].map((_, i) => { const p = parts[i]; return p ? new THREE.Vector4(...p.ax, p.back ?? 0.1) : new THREE.Vector4(0, 1, 0, 0); }), s = [...Array(MAXP)].map((_, i) => { const p = parts[i]; return p ? new THREE.Vector4(p.speed, p.amp ?? 0, p.off ?? 0, p.ease ?? 0.1) : new THREE.Vector4(); });
  if (parts.length > MAXP) throw new Error(`too many parts: ${parts.length}`);
  const m = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, envMapIntensity: 1 });
  return patch(m, {
    noHaze: key === "hand",
    uniforms: { uTideMark: { value: key === "hand" || key === "icon" || key === "me" ? 0 : 1 }, uPA: { value: a }, uPX: { value: x }, uPS: { value: s }, iPaint: { value: new THREE.Vector4(0, 0, 0, 0) }, iState: { value: new THREE.Vector4(0.1, 0.1, 0.1, 0) }, iAnim: { value: new THREE.Vector4() } },
    vPars: V_PARS, vNormal: "vC2 = vec4(aC.rgb / 255.0, 0.0); vS2 = aS; vP2 = iPaint; vI2 = iState; vO = position; vON = normal; vE = vec2(step(63.5, aC.a), iAnim.z); vRun = iAnim.y < -0.5 ? -100.0 + position.y - iAnim.w : iAnim.y; vec3 gwP = position; gwPart(gwP, objectNormal);", vBegin: "transformed = gwP; vH = gwP.y;",
    fPars: `varying vec4 vC2; varying vec4 vS2; varying vec4 vI2; varying vec4 vP2; varying float vH; varying vec3 vO; varying vec3 vON; varying vec2 vE; varying float vRun; uniform float uLamp, uTideMark; float gwMet = 0.0, gwRo = 0.5, gwH = 0.0;
      float gwLine(float d, float w, float f) { return 1.0 - smoothstep(w - f, w + f, d); }
      vec2 gwH2(vec2 p) { vec3 a = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy); }
      /** distance to the border between two cells: fine cracks in glaze */
      float gwCrack(vec2 p) { vec2 i = floor(p), f = p - i; float a = 9.0, b = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 r = g + gwH2(i + g) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }`,
    fColor: `{ vec3 c = vC2.rgb; float sf = floor(vS2.a * 15.0 + 0.5); c = mix(c, vP2.rgb * (0.8 + 0.2 * dot(c, vec3(0.333)) / 0.6), vS2.b * min(vP2.a, 1.0)); c = c * c * (c * 0.305306011 + 0.682171111) + c * 0.012522878; gwMet = vS2.g; gwRo = vS2.r;
      vec3 oa = abs(vON); float flatY = step(max(oa.x, oa.z), oa.y); vec2 q = flatY > 0.5 ? vO.xz : oa.x > oa.z ? vO.zy : vO.xy; vec2 nq = q + vE.y * 1.37; float fw = clamp(length(fwidth(q)) * 0.75, 0.0008, 1.0), near = 1.0 - smoothstep(0.02, 0.11, fw);
      vec4 nz = texture2D(uNoise, nq * 0.11), n2 = texture2D(uNoise, nq * 0.57 + 0.3); float scr = texture2D(uNoise, vec2(nq.x * 0.31 + nq.y * 0.05, nq.y * 2.3)).g;
      if (sf == 6.0) { float row = floor(q.y / 1.1), ox = q.x + mod(row, 2.0) * 0.83; vec2 cs = vec2(1.66, 1.1), cell = floor(vec2(ox, q.y) / cs), f = vec2(ox, q.y) - cell * cs, e = min(f, cs - f); float d = min(e.x, e.y), ln = gwLine(d, 0.010, fw) * near; vec2 rp = vec2(abs(fract((e.x < e.y ? f.y : f.x) / 0.138) - 0.5) * 0.138, d - 0.055); float r = length(vec2(0.069 - rp.x, rp.y)), rv = gwLine(r, 0.017, fw) * near; c *= 0.93 + 0.14 * fract(sin(dot(cell, vec2(12.9, 78.2)) + vE.y) * 43.7); c *= 1.0 - 0.6 * ln; c = mix(c, c * 1.35 + 0.012, rv * 0.7); gwH -= ln * 0.010; gwH += sqrt(max(0.0, 1.0 - r / 0.022)) * 0.012 * near; }
      else if (sf == 4.0) { vec2 g = q * 5.0; float a = abs(fract(g.x + abs(fract(g.y * 0.5) - 0.5) * 1.6) - 0.5), w = clamp(fw * 5.0, 0.02, 0.5), l = smoothstep(0.12 + w, 0.12 - w, a) * near; c *= 1.0 - 0.45 * l; gwH -= l * 0.006; }
      else if (sf == 5.0) { float row = floor(q.y / 0.46); vec2 cs = vec2(1.05, 0.46), p2 = vec2(q.x + mod(row, 2.0) * 0.52 + 0.08 * fract(row * 0.37), q.y), cell = floor(p2 / cs), f = p2 - cell * cs, e = min(f, cs - f); float wob = (n2.r - 0.5) * 0.03, ln = gwLine(min(e.x, e.y) + wob, 0.026, fw) * (1.0 - smoothstep(0.05, 0.3, fw)); c *= 0.80 + 0.34 * fract(sin(dot(cell, vec2(41.3, 17.7))) * 91.7); c *= 0.78 + 0.44 * nz.r; c = mix(c, vec3(0.10, 0.095, 0.08), ln * 0.72); c = mix(c, c * vec3(0.72, 0.78, 0.62), smoothstep(0.50, 0.72, nz.g) * 0.6); gwH -= ln * 0.03; gwH += n2.g * 0.012; gwRo = 0.92; }
      else if (sf == 10.0) { float pool = nz.r * 0.65 + n2.r * 0.35; c *= mix(vec3(0.62, 0.57, 0.48), vec3(0.86, 0.84, 0.80), smoothstep(0.30, 0.62, pool)); float rg = sin(q.y * 24.0 + nz.g * 5.0) * (1.0 - flatY); c *= 1.0 + 0.025 * rg * near; gwH += rg * 0.0011; float kn = 1.0 - smoothstep(0.006, 0.035, fw); if (kn > 0.0) { float k = gwCrack(nq * 5.5 + (n2.rg - 0.5) * 0.9), k2 = gwCrack(nq * 13.0 + n2.gr); float cr = (1.0 - smoothstep(0.0, 0.035 + fw * 5.0, k)) * 0.6 * smoothstep(0.35, 0.6, nz.g) + (1.0 - smoothstep(0.0, 0.05 + fw * 12.0, k2)) * 0.22; c *= 1.0 - cr * kn * 0.55; gwRo += cr * 0.25 * kn; } float sp = smoothstep(0.80, 0.86, texture2D(uNoise, nq * 1.7).g); c = mix(c, vec3(0.20, 0.10, 0.045), sp * 0.6); float chip = vE.x * smoothstep(0.60, 0.70, n2.g * 0.6 + nz.g * 0.5); c = mix(c, vec3(0.33, 0.15, 0.07), chip); gwRo = mix(gwRo, 0.9, max(chip, sp * 0.4)); }
      else if (sf == 11.0) { vec2 g = oa.x > oa.y && oa.x > oa.z ? vO.zy : flatY > 0.5 ? vO.xz : vO.xy; float pl = floor(g.y / 0.24), f = fract(g.y / 0.24), e = min(f, 1.0 - f) * 0.24, id = fract(sin(pl * 78.23 + vE.y) * 437.5); float gr = texture2D(uNoise, vec2(g.x * 0.10 + id * 3.0, g.y * 1.9)).r, g2 = texture2D(uNoise, vec2(g.x * 0.45 + id, g.y * 6.0)).g, ln = gwLine(e, 0.008, fw) * (1.0 - smoothstep(0.03, 0.14, fw)); c *= (0.72 + 0.42 * id) * (0.62 + 0.52 * gr + 0.30 * g2); c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(1.05, 1.02, 0.95), 0.04 + 0.22 * nz.g); c *= 1.22; c *= 1.0 - 0.75 * ln; gwH -= ln * 0.014; gwH += (gr + g2 * 0.5) * 0.004; gwRo = 0.72 + 0.2 * g2; }
      else if (sf == 12.0) { vec2 g = nq * 70.0; float wv = (sin(g.x * 3.14) * sin(g.y * 3.14)) * (1.0 - smoothstep(0.004, 0.02, fw)); c *= 0.94 + 0.08 * wv; float sm = abs(fract(q.x / 1.15) - 0.5) * 1.15; float ln = gwLine(0.575 - sm, 0.012, fw) * near; c *= (1.0 - 0.35 * ln) * (0.80 + 0.36 * nz.r); c = mix(c, c * vec3(0.72, 0.66, 0.54), smoothstep(0.55, 0.8, nz.g) * 0.6); gwH += wv * 0.0012 - ln * 0.006; }
      else if (sf == 13.0) { float s = sin((vO.x + vO.y * 1.3 + vO.z) * 74.0), w = 1.0 - smoothstep(0.008, 0.03, fw); c *= (0.72 + 0.28 * s * w) * (0.85 + 0.3 * n2.r); gwH += s * 0.006 * w; }
      else if (sf == 14.0) { c *= 0.55 + 0.9 * texture2D(uNoise, nq * 0.9 + vec2(0.0, -uTime * 0.11)).r; }
      else if (sf == 15.0) { vec2 cs = vec2(0.31, 0.155); float row = floor(q.y / cs.y); vec2 p2 = vec2(q.x + mod(row, 2.0) * 0.155, q.y), cell = floor(p2 / cs), f = p2 - cell * cs, e = min(f, cs - f); float ln = gwLine(min(e.x, e.y), 0.010, fw) * (1.0 - smoothstep(0.03, 0.12, fw)); c *= 0.76 + 0.42 * fract(sin(dot(cell, vec2(31.7, 57.3))) * 191.7); c *= 0.85 + 0.3 * n2.r; c = mix(c, vec3(0.20, 0.17, 0.13), ln); gwH -= ln * 0.012; gwRo = mix(gwRo, 0.95, ln); }
      else if (sf == 7.0) { vec2 g = vec2(q.x * 7.0, q.y * 2.2), f = abs(fract(g) - 0.5); vec2 w = clamp(fwidth(g), 0.001, 0.6); float hole = (1.0 - smoothstep(0.30 - w.x, 0.30 + w.x, f.x)) * (1.0 - smoothstep(0.40 - w.y, 0.40 + w.y, f.y)); hole = mix(hole, 0.42, smoothstep(0.35, 0.9, w.x)); c *= 1.0 - 0.88 * hole; gwMet *= 1.0 - hole; gwH -= hole * 0.02; }
      else if (sf == 8.0) { float s = q.x * 4.2, w = smoothstep(1.2, 0.3, fwidth(s)); float k = sin(s * 6.2832) * w; c *= 0.82 + 0.20 * k; gwH += k * 0.02; }
      else if (sf == 9.0) { c *= 0.55 + 0.85 * n2.r; c = mix(c, c * 1.9 + 0.03, smoothstep(0.60, 0.72, texture2D(uNoise, nq * 2.1).g)); gwRo = 0.75; }
      bool lit = (sf > 0.5 && sf < 3.5) || sf == 14.0; float metalish = sf > 9.5 || sf == 5.0 ? 0.0 : max(step(0.25, vS2.g), step(5.5, sf) * step(sf, 8.5));
      if (!lit) { float glz = sf == 10.0 ? 1.0 : 0.0, brs = metalish * step(0.7, vS2.g) * step(vS2.r, 0.42) * step(0.02, c.r - c.b); c *= 0.92 + 0.14 * nz.g + 0.10 * (n2.r - 0.5);
        /* brass: green in the hollows, bright where hands and ropes pass */
        float pat = brs * smoothstep(0.50, 0.70, nz.r * 0.6 + n2.g * 0.45); c = mix(c, vec3(0.085, 0.185, 0.150), pat * 0.62); gwMet = mix(gwMet, 0.25, pat * 0.8); gwRo = mix(gwRo, 0.78, pat); c *= 1.0 - 0.25 * brs * (1.0 - smoothstep(0.35, 0.6, n2.r));
        float wear = vE.x * metalish * smoothstep(0.34, 0.56, n2.g * 0.7 + nz.r * 0.45); wear = max(wear, metalish * smoothstep(0.715, 0.76, scr * 0.62 + n2.r * 0.42) * near * 0.6); c = mix(c, mix(vec3(0.34, 0.35, 0.35), vec3(0.62, 0.45, 0.20), brs), wear * 0.75); gwMet = mix(gwMet, 0.9, wear); gwRo = mix(gwRo, 0.30, wear);
        float low = exp(-max(vH, 0.0) * 1.3), run = (1.0 - flatY) * smoothstep(0.52, 0.80, texture2D(uNoise, vec2(nq.x * 0.62, nq.y * 0.035)).g); float dirt = clamp(low * 0.34 + run * mix(0.34, 0.16, glz) + smoothstep(0.62, 0.82, nz.r) * mix(0.26, 0.08, glz), 0.0, 0.75) * (1.0 - vE.x * 0.6); c = mix(c, vec3(0.075, 0.058, 0.040), dirt * 0.66); gwRo = mix(gwRo, 0.92, dirt * 0.7); gwMet *= 1.0 - dirt * 0.7; gwRo = clamp(gwRo + (n2.g - 0.5) * mix(0.24, 0.10, glz), 0.05, 1.0);
        /* what the tide leaves behind: algae and shells below the flood mark, a rim of salt on it */
        float ty = vW.y - uFlood + (nz.g - 0.5) * 1.1, bel = smoothstep(0.05, -0.9, ty) * step(0.5, uTideMark), slt = exp(-pow(ty * 3.2, 2.0)) * step(0.5, uTideMark); float alg = bel * smoothstep(0.38, 0.62, nz.r * 0.6 + n2.r * 0.5); c = mix(c, vec3(0.045, 0.085, 0.040), alg * 0.72); float bar = bel * smoothstep(0.17, 0.09, texture2D(uNoise, nq * 0.55).b) * smoothstep(0.45, 0.6, nz.g); c = mix(c, vec3(0.55, 0.52, 0.45), bar * 0.8); gwH += bar * 0.02; c = mix(c, vec3(0.72, 0.70, 0.66), slt * smoothstep(0.35, 0.65, n2.g) * 0.55); gwRo = mix(gwRo, 0.9, max(alg, max(bar, slt * 0.6))); gwMet *= 1.0 - max(alg, bar); }
      float we = gwWet(vW.y, uSea) * step(vW.y, uFlood + 0.7); c = mix(c, c * vec3(0.66, 0.80, 0.72), we * 0.7); diffuseColor.rgb = c; }`,
    fRough: "roughnessFactor = clamp(gwRo - uWet * 0.28, 0.04, 1.0);",
    fNormal: `{ vec3 sp = -vViewPosition, dx = dFdx(sp), dy = dFdy(sp), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); vec3 gr = sign(det) * (dFdx(gwH) * r1 + dFdy(gwH) * r2); normal = normalize(abs(det) * normal - gr * 1.3); }`,
    fEmissive: `{ if (vRun < -50.0) { float cut = vRun + 100.0; if (cut > 0.0) discard; totalEmissiveRadiance += vec3(0.2, 0.75, 0.55) * smoothstep(-0.45, 0.0, cut) * 1.6; } float g = floor(vS2.a * 15.0 + 0.5); if (g > 0.5 && g < 1.5) { float pu = vI2.a > 1.5 ? 0.35 + 0.65 * step(0.5, fract(uTime * 1.6)) : vI2.a > 0.5 ? 0.7 + 0.3 * sin(uTime * 2.2) : 1.0; diffuseColor.rgb *= 0.2; totalEmissiveRadiance += vI2.rgb * vI2.rgb * vI2.rgb * (1.25 + 1.7 * uNight) * pu; } else if (g > 1.5 && g < 2.5) totalEmissiveRadiance += diffuseColor.rgb * (0.35 + 2.8 * uLamp); else if (g > 2.5 && g < 3.5) totalEmissiveRadiance += diffuseColor.rgb * (0.9 + 1.2 * uNight); else if (vP2.a > 1.5) totalEmissiveRadiance += vP2.rgb * vP2.rgb * 2.6; else if (g == 14.0) { float fl = 0.80 + 0.20 * sin(uTime * 7.0 + vO.y * 5.0) * sin(uTime * 11.3 + vO.x * 4.0); totalEmissiveRadiance += diffuseColor.rgb * (0.10 + 3.6 * max(vRun, 0.0) * fl); diffuseColor.rgb *= 0.25; } }`,
  }, `sculpt${key}`);
}
/** metalness comes with the vertices */
const metal = (m: THREE.MeshStandardMaterial) => { const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.fragmentShader = s.fragmentShader.replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = gwMet;"); }; return m; };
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
/** how much of a thing is drawn: 0 everything, 1 round but without small parts, 2 only the outline */
export type Level = 0 | 1 | 2;
export class Model {
  hi: Lod; mid: Lod | null; lo: Lod | null; radius: number; top: number;
  constructor(group: THREE.Group, hi: Kit, mid: Kit | null, lo: Kit | null, shadow: boolean, skin = "") { const g = hi.build(), m = makeSculpt(hi.parts, skin); this.radius = g.boundingSphere!.center.length() + g.boundingSphere!.radius; this.top = g.boundingBox!.max.y; this.hi = new Lod(group, g, m, shadow); this.mid = mid ? new Lod(group, mid.build(), makeSculpt(mid.parts, skin), shadow) : null; this.lo = lo ? new Lod(group, lo.build(), makeSculpt(lo.parts, skin), shadow) : null; }
  get tris() { return this.hi.geo.index!.count / 3; }
  all(): Lod[] { return [this.hi, this.mid, this.lo].filter((l): l is Lod => !!l); }
  at(low: boolean | Level): Lod { return low === 1 ? this.mid ?? this.hi : low ? this.lo ?? this.hi : this.hi; }
}
export class Pools {
  group = new THREE.Group(); models = new Map<string, Model>();
  /** `make` gets the detail wanted; with three = true there is a step in between */
  get(key: string, make: (hi: boolean, det: boolean) => Kit, lod = true, shadow = true, three = false): Model { let m = this.models.get(key); if (!m) { m = new Model(this.group, make(true, true), three ? make(true, false) : null, lod ? make(false, false) : null, shadow, /* no salt and algae on living things */ key.startsWith("an:") ? "me" : ""); this.models.set(key, m); } return m; }
  begin() { for (const m of this.models.values()) for (const l of m.all()) l.n = 0; }
  end() { for (const m of this.models.values()) for (const l of m.all()) l.flush(); }
  push(m: Model, low: boolean | Level, mat: ArrayLike<number>, paint: ArrayLike<number> | null, st: ArrayLike<number> | null, phase = 0, run = 0, seed = 0, lvl = 0) {
    const l = m.at(low), i = l.slot(), a = i * 16, b = i * 4; for (let k = 0; k < 16; k++) l.m[a + k] = mat[k];
    if (paint) { l.p[b] = paint[0]; l.p[b + 1] = paint[1]; l.p[b + 2] = paint[2]; l.p[b + 3] = 1; } else l.p[b + 3] = 0; if (st) { l.s[b] = st[0]; l.s[b + 1] = st[1]; l.s[b + 2] = st[2]; l.s[b + 3] = st[3]; } else l.s[b] = l.s[b + 1] = l.s[b + 2] = l.s[b + 3] = 0; l.a[b] = phase; l.a[b + 1] = run; l.a[b + 2] = seed; l.a[b + 3] = lvl;
  }
  dispose() { for (const m of this.models.values()) for (const l of m.all()) { l.geo.dispose(); l.mesh.geometry.dispose(); (l.mesh.material as THREE.Material).dispose(); l.mesh.dispose(); } this.models.clear(); }
}
/** the same parts under studio light, for pictures and the machine window: no weather, no haze, cheap */
export function showMaterial(parts: Part[] = []): THREE.ShaderMaterial {
  const v = (f: (p: Part) => THREE.Vector4) => [...Array(MAXP)].map((_, i) => (parts[i] ? f(parts[i]) : new THREE.Vector4()));
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { eye: { value: new THREE.Vector3(0, 0, 1) }, uTime: { value: 0 }, uWind: { value: 0.4 }, uPA: { value: v((p) => new THREE.Vector4(...p.at, p.t)) }, uPX: { value: v((p) => new THREE.Vector4(...p.ax, p.back ?? 0.1)) }, uPS: { value: v((p) => new THREE.Vector4(p.speed, p.amp ?? 0, p.off ?? 0, p.ease ?? 0.1)) }, iPaint: { value: new THREE.Vector4(0, 0, 0, 0) }, iState: { value: new THREE.Vector4(0.48, 0.88, 0.76, 0) }, iAnim: { value: new THREE.Vector4(0, 0.6, 0, 0) } },
    vertexShader: `uniform float uTime, uWind; ${V_PARS} varying vec3 vN; varying vec3 vP; void main() { vec3 p = position, n = normal; gwPart(p, n); vO = position; vON = normal; vN = normalize(mat3(modelMatrix) * n); vec4 w = modelMatrix * vec4(p, 1.0); vP = w.xyz; vC2 = aC / 255.0; vS2 = aS; vRun = iAnim.y; vE = vec2(step(63.5, aC.a), 0.0); vI2 = iState; vP2 = iPaint; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 eye; uniform float uTime; varying vec4 vC2; varying vec4 vS2; varying vec4 vI2; varying vec4 vP2; varying vec3 vO; varying vec3 vON; varying vec2 vE; varying float vRun; varying vec3 vN; varying vec3 vP;
      float ln(float d, float w) { float f = fwidth(d) + 1e-4; return 1.0 - smoothstep(w, w + f * 1.5, d); }
      vec3 env(vec3 r, float ro) { float y = r.y; vec3 s = mix(vec3(0.06, 0.13, 0.14), vec3(0.42, 0.56, 0.60), smoothstep(-0.35 - ro, 0.55 + ro, y)); s += vec3(1.5, 1.3, 1.0) * smoothstep(0.86 - ro * 0.6, 0.97, dot(r, normalize(vec3(0.5, 0.8, 0.6)))) * (1.0 - ro * 0.75); s += vec3(0.5, 0.62, 0.6) * smoothstep(0.20 + ro * 0.3, 0.0, abs(y - 0.12)) * 0.5; return s; }
      void main() { vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); vec3 c = pow(mix(vC2.rgb, vP2.rgb, vS2.b * min(vP2.a, 1.0)), vec3(2.2)); float sf = floor(vS2.a * 15.0 + 0.5), ro = vS2.r, me = vS2.g; vec3 a = abs(vON); vec2 q = a.x > a.y && a.x > a.z ? vO.zy : a.y > a.z ? vO.xz : vO.xy;
        if (sf == 11.0) { float id = fract(sin(floor(q.y / 0.24) * 78.2) * 437.5); c *= 0.85 + 0.45 * id; c *= 1.0 - 0.6 * ln(abs(fract(q.y / 0.24) - 0.5) * -0.24 + 0.12, 0.008); } else if (sf == 15.0 || sf == 5.0) { vec2 s = sf == 5.0 ? vec2(1.05, 0.46) : vec2(0.31, 0.155); float r = floor(q.y / s.y); vec2 f = fract(vec2(q.x / s.x + mod(r, 2.0) * 0.5, q.y / s.y)); vec2 e = min(f, 1.0 - f) * s; c *= 0.85 + 0.3 * fract(sin(r * 31.0 + floor(q.x / s.x + mod(r, 2.0) * 0.5) * 57.0) * 191.0); c *= 1.0 - 0.55 * ln(min(e.x, e.y), sf == 5.0 ? 0.02 : 0.009); } else if (sf == 13.0) c *= 0.75 + 0.25 * sin((vO.x + vO.y * 1.3 + vO.z) * 74.0); else if (sf == 6.0) { vec2 e = abs(fract(vec2(q.x / 1.66, q.y / 1.1)) - 0.5) * vec2(1.66, 1.1); c *= 1.0 - 0.45 * ln(min(0.83 - e.x, 0.55 - e.y), 0.012); }
        c = mix(c, mix(c * 1.7, vec3(0.6), 0.15), vE.x * me * 0.4); vec3 L = normalize(vec3(0.5, 0.8, 0.6)); float d = max(dot(n, L), 0.0), f = 0.04 + 0.96 * pow(1.0 - max(dot(n, eye), 0.0), 5.0); vec3 r = reflect(-eye, n); vec3 sky = mix(vec3(0.16, 0.20, 0.19), vec3(0.50, 0.60, 0.63), n.y * 0.5 + 0.5); vec3 o = c * (1.0 - me) * (sky * 0.85 + vec3(1.55, 1.40, 1.15) * d) + env(r, ro) * mix(vec3(f * (1.0 - ro * 0.8)), c * 1.5, me) * 1.15;
        if (sf == 1.0) { vec3 s = vI2.rgb * vI2.rgb; o = s * (0.7 + 0.5 * max(dot(n, eye), 0.0)); } else if (sf == 14.0) o = c * (0.12 + 2.4 * vRun * (0.85 + 0.15 * sin(uTime * 7.0 + vO.y * 5.0))); else if (sf > 1.5 && sf < 3.5) o = max(o, c * 1.25); if (vP2.a > 1.5) o += vP2.rgb * vP2.rgb * 1.8;
        o = o * 1.05; o = (o * (2.51 * o + 0.03)) / (o * (2.43 * o + 0.59) + 0.14); gl_FragColor = vec4(pow(clamp(o, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0); }` });
}
/** the plan of a building, drawn in glowing chalk: grainy outline, hatching, hardly any filling */
export function ghostMaterial(): THREE.ShaderMaterial { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCol: { value: new THREE.Color("#7be0c3") }, uTime: U.uTime }, vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vO; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vO = position; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec3 vO; uniform vec3 uCol; uniform float uTime;
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.0), f.x), f.y); }
void main() { float d = abs(dot(normalize(vN), normalize(vV))), rim = pow(1.0 - d, 2.4), gr = 0.45 + 0.75 * nz(gl_FragCoord.xy * 0.42); float ha = smoothstep(0.80, 0.95, sin((vO.x + vO.y * 1.3 + vO.z) * 7.0 + nz(vO.xy * 3.0 + vO.z) * 0.8)) * (0.35 + 0.65 * (1.0 - max(vN.y, 0.0))); float a = (0.05 + 0.75 * rim + 0.16 * ha) * gr * (0.9 + 0.1 * sin(uTime * 2.0)); gl_FragColor = vec4(uCol * (0.8 + 0.7 * rim), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }); }
