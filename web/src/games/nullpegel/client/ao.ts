// Soft shadows in corners and where things touch, computed from the depth of the finished picture (quality "extra high").
// Half resolution, then smoothed along surfaces; the sky, far houses and glass are left alone.
import * as THREE from "three";
import { FullScreenQuad, Pass } from "three/examples/jsm/postprocessing/Pass.js";

const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const DEPTH = `uniform sampler2D tDepth; uniform vec2 uClip; uniform vec2 uProj;
float zAt(vec2 uv){ float d = textureLod(tDepth, uv, 0.0).r; return uClip.x * uClip.y / (uClip.y - d * (uClip.y - uClip.x)); }
vec3 pAt(vec2 uv){ float z = zAt(uv); return vec3((uv * 2.0 - 1.0) * uProj * z, -z); }`;
export class AoPass extends Pass {
  private rt = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); private a: THREE.ShaderMaterial; private b: THREE.ShaderMaterial; private quad = new FullScreenQuad();
  constructor(private cam: THREE.PerspectiveCamera) {
    super(); const u = () => ({ tDepth: { value: null as THREE.Texture | null }, uClip: { value: new THREE.Vector2() }, uProj: { value: new THREE.Vector2() }, uPx: { value: new THREE.Vector2() } });
    this.a = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: u(), vertexShader: VERT, fragmentShader: `${DEPTH} uniform vec2 uPx; varying vec2 vUv;
      void main(){ vec3 p = pAt(vUv); float z = -p.z; if (z > 60.0) { gl_FragColor = vec4(1.0); return; }
        // surface direction from the nearer neighbour on each axis, so edges stay sharp
        vec3 r = pAt(vUv + vec2(uPx.x, 0.0)) - p, l = p - pAt(vUv - vec2(uPx.x, 0.0)), t = pAt(vUv + vec2(0.0, uPx.y)) - p, d = p - pAt(vUv - vec2(0.0, uPx.y));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(d.z) ? t : d));
        vec2 g = floor(gl_FragCoord.xy); float turn = fract(52.9829189 * fract(dot(g, vec2(0.06711056, 0.00583715)))) * 6.2831853, o = 0.0; const float R = 0.75;
        vec2 k = R / (uProj * z) * 0.5; k *= min(1.0, 0.16 / max(k.x, k.y));
        for (int i = 0; i < 12; i++) { float f = (float(i) + 0.5) / 12.0, w = turn + float(i) * 2.3999632; vec2 q = vUv + vec2(cos(w), sin(w)) * k * sqrt(f); vec3 v = pAt(clamp(q, vec2(0.0), vec2(1.0))) - p; float m = dot(v, v);
          o += max(0.0, dot(v, n) - 0.012 - z * 0.0012) / (m + 0.02) * smoothstep(R * R, 0.0, m) * step(0.0, 60.0 - z); }
        gl_FragColor = vec4(vec3(mix(1.0, 0.42 + 0.58 * exp(-o * 0.1), smoothstep(60.0, 30.0, z))), 1.0); }` });
    this.b = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { ...u(), tColor: { value: null }, tAo: { value: null }, uShow: { value: 0 } }, vertexShader: VERT, fragmentShader: `${DEPTH} uniform sampler2D tColor; uniform sampler2D tAo; uniform vec2 uPx; uniform float uShow; varying vec2 vUv;
      void main(){ float z = zAt(vUv), s = 0.0, w = 0.0; for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 q = vUv + (vec2(x, y) - 0.5) * uPx; float k = 1.0 / (0.02 + abs(zAt(q) - z) / z * 8.0); s += texture2D(tAo, q).r * k; w += k; }
        float ao = s / w; vec4 c = texture2D(tColor, vUv); gl_FragColor = uShow > 0.5 ? vec4(vec3(ao), 1.0) : vec4(c.rgb * mix(ao, 1.0, smoothstep(0.9, 2.5, max(c.r, c.g)) * 0.7), c.a); }` });
  }
  /** Debug view: only the shadows. */ set show(v: boolean) { this.b.uniforms.uShow.value = v ? 1 : 0; }
  override setSize(w: number, h: number) { this.rt.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); }
  override render(r: THREE.WebGLRenderer, out: THREE.WebGLRenderTarget, inp: THREE.WebGLRenderTarget) {
    const t = Math.tan(this.cam.fov * Math.PI / 360), auto = r.autoClear; r.autoClear = false;
    for (const m of [this.a, this.b]) { m.uniforms.tDepth.value = inp.depthTexture; m.uniforms.uClip.value.set(this.cam.near, this.cam.far); m.uniforms.uProj.value.set(t * this.cam.aspect, t); m.uniforms.uPx.value.set(1 / this.rt.width, 1 / this.rt.height); }
    this.quad.material = this.a; r.setRenderTarget(this.rt); this.quad.render(r);
    this.b.uniforms.tColor.value = inp.texture; this.b.uniforms.tAo.value = this.rt.texture; this.quad.material = this.b; r.setRenderTarget(this.renderToScreen ? null : out); this.quad.render(r); r.autoClear = auto;
  }
  override dispose() { this.rt.dispose(); this.a.dispose(); this.b.dispose(); this.quad.dispose(); }
}
