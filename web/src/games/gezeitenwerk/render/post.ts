// Bloom, soft depth blur, colour filters: small and self-written.
import * as THREE from "three";
import { U } from "./gl";
const VS = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const mk = (f: string, u: Record<string, { value: unknown }>) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
export class Post {
  private rt: THREE.WebGLRenderTarget; private b: THREE.WebGLRenderTarget[] = []; private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); private scene = new THREE.Scene(); private down: THREE.ShaderMaterial; private upm: THREE.ShaderMaterial; readonly out: THREE.ShaderMaterial; bloom = true; dof = 0; focus = 12;
  constructor(private r: THREE.WebGLRenderer, samples: number) {
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples }); this.rt.depthTexture = new THREE.DepthTexture(4, 4); for (let i = 0; i < 5; i++) this.b.push(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })); this.quad.frustumCulled = false; this.scene.add(this.quad);
    this.down = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first; void main() { vec3 c = texture2D(t, vUv).rgb * 4.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1.0 : 1.0, mod(float(i), 2.0) < 0.5 ? -1.0 : 1.0); c += texture2D(t, vUv + o * px).rgb; } c /= 8.0; if (first > 0.5) { c = min(c, vec3(12.0)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.85, 2.2, l); } gl_FragColor = vec4(c, 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.upm = mk(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main() { vec3 c = vec3(0.0); for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; c += texture2D(t, vUv + vec2(cos(a), sin(a)) * px * 1.4).rgb; } gl_FragColor = vec4(c / 8.0 * 0.9, 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() } }); this.upm.blending = THREE.AdditiveBlending; this.upm.transparent = true;
    this.out = mk(`varying vec2 vUv; uniform sampler2D t, g, d, uNoise; uniform float amt, dof, focus, near, far, filt, vig, uUnder, uTime, cb, ex, hurt; uniform vec2 px;
      float lin(float z) { float n = z * 2.0 - 1.0; return 2.0 * near * far / (far + near - n * (far - near)); }
      vec3 aces(vec3 x) { x *= 1.22 * ex; const mat3 a = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777); const mat3 b = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602); vec3 v = a * x; vec3 n = v * (v + 0.0245786) - 0.000090537; vec3 q = v * (0.983729 * v + 0.4329510) + 0.238081; return clamp(b * (n / q), 0.0, 1.0); }
      void main() { vec2 uv = vUv; if (uUnder > 0.5) uv += vec2(sin(vUv.y * 22.0 + uTime * 1.6), cos(vUv.x * 18.0 + uTime * 1.3)) * 0.0016; vec3 c = texture2D(t, uv).rgb;
        if (dof > 0.01) { float z = lin(texture2D(d, uv).r); float k = clamp(abs(z - focus) / max(z, 0.5) * 1.3, 0.0, 1.0) * dof; vec3 s = c; float w = 1.0; for (int i = 0; i < 28; i++) { float a = float(i) * 2.39996, r = sqrt(float(i) + 0.5) / 5.3; vec2 q = uv + vec2(cos(a), sin(a)) * r * k * px * 15.0; vec3 e = texture2D(t, q).rgb; float ez = lin(texture2D(d, q).r); float ww = ez > z - 0.6 ? 1.0 : clamp(abs(ez - focus) / max(ez, 0.5), 0.0, 1.0); s += e * ww; w += ww; } c = s / w; }
        c += texture2D(g, uv).rgb * amt; c = aces(c); c = mix(c, c * c * (3.0 - 2.0 * c), 0.18); float L = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(L), c, 1.12);
        if (filt > 0.5 && filt < 1.5) c = mix(c, vec3(L) * vec3(1.12, 0.96, 0.74), 0.85); else if (filt > 1.5 && filt < 2.5) c = vec3(smoothstep(0.02, 0.95, L)); else if (filt > 2.5 && filt < 3.5) { c = mix(c, c * vec3(1.18, 1.0, 0.80), 0.8); } else if (filt > 3.5 && filt < 4.5) c = mix(c, c * vec3(0.80, 1.0, 1.16), 0.8); else if (filt > 4.5) { c = floor(c * 6.0 + texture2D(uNoise, vUv * 3.0).a) / 6.0; }
        if (cb > 0.5) { vec3 e; if (cb < 1.5) e = vec3(c.r, 0.7 * c.r + 0.3 * c.g, c.b); else if (cb < 2.5) e = vec3(0.625 * c.r + 0.375 * c.g, 0.7 * c.r + 0.3 * c.g, 0.3 * c.g + 0.7 * c.b); else e = vec3(0.95 * c.r + 0.05 * c.g, 0.433 * c.g + 0.567 * c.b, 0.475 * c.g + 0.525 * c.b); vec3 q = c - e; c += cb < 2.5 ? vec3(0.0, 0.7 * q.r + q.g, 0.7 * q.r + q.b) : vec3(q.r + 0.7 * q.b, q.g + 0.7 * q.b, 0.0); c = clamp(c, 0.0, 1.0); }
        float v = length((vUv - 0.5) * vec2(1.05, 1.0)); c *= 1.0 - vig * smoothstep(0.35, 0.85, v); c = mix(c, vec3(0.62, 0.12, 0.10), hurt * smoothstep(0.25, 0.8, v)); gl_FragColor = vec4(c, 1.0); 
        gl_FragColor = sRGBTransferOETF(gl_FragColor); gl_FragColor.rgb += (texture2D(uNoise, gl_FragCoord.xy / 256.0).a - 0.5) / 255.0; }`, { t: { value: null }, g: { value: null }, d: { value: null }, uNoise: U.uNoise, amt: { value: 0.5 }, dof: { value: 0 }, focus: { value: 10 }, near: { value: 0.1 }, far: { value: 4000 }, filt: { value: 0 }, vig: { value: 0.28 }, uUnder: U.uUnder, uTime: U.uTime, cb: { value: 0 }, ex: { value: 1 }, hurt: { value: 0 }, px: { value: new THREE.Vector2() } });
  }
  private set(k: string, v: number) { this.out.uniforms[k].value = v; }
  /** colour vision aid 0–3 */ set cb(v: number) { this.set("cb", v); }
  /** brightness */ set ex(v: number) { this.set("ex", v); }
  /** photo filter 0–5 */ set filt(v: number) { this.set("filt", v); }
  get hurt() { return this.out.uniforms.hurt.value as number; } set hurt(v: number) { this.set("hurt", v); }
  size(w: number, h: number) { this.rt.setSize(w, h); this.b.forEach((b, i) => b.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); this.out.uniforms.px.value.set(1 / w, 1 / h); }
  private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, over?: () => void) {
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); over?.(); const ac = r.autoClear; r.autoClear = false; const u = this.out.uniforms;
    if (this.bloom) { let src = this.rt.texture, w = this.rt.width, h = this.rt.height; this.b.forEach((b, i) => { this.down.uniforms.t.value = src; this.down.uniforms.px.value.set(1 / w, 1 / h); this.down.uniforms.first.value = i ? 0 : 1; this.pass(this.down, b); src = b.texture; w = b.width; h = b.height; }); for (let i = 4; i > 0; i--) { this.upm.uniforms.t.value = this.b[i].texture; this.upm.uniforms.px.value.set(1 / this.b[i].width, 1 / this.b[i].height); this.pass(this.upm, this.b[i - 1]); } }
    u.t.value = this.rt.texture; u.g.value = this.b[0].texture; u.d.value = this.rt.depthTexture; u.amt.value = this.bloom ? 0.42 : 0; u.dof.value = this.dof; u.focus.value = this.focus; u.near.value = cam.near; u.far.value = cam.far; this.pass(this.out, null); r.autoClear = ac;
  }
  dispose() { this.rt.dispose(); this.rt.depthTexture?.dispose(); for (const b of this.b) b.dispose(); this.down.dispose(); this.upm.dispose(); this.out.dispose(); this.quad.geometry.dispose(); }
}
