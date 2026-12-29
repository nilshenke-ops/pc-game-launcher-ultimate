// Footprints in sand, mud and salt: boots, crab feet, three toes. The tide washes them away.
import * as THREE from "three";
import type { Geo } from "../world/geo";
import { PARS, U } from "./gl";
const N = 700, m4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), nv = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
export type Print = "boot" | "crab" | "toes";
export class Prints {
  mesh: THREE.InstancedMesh; private i = 0; private y = new Float32Array(N).fill(-99); private a = new Float32Array(N * 2).fill(-1e6); private wash = 0; count = 0;
  constructor(scene: THREE.Scene) {
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.setAttribute("iA", new THREE.InstancedBufferAttribute(this.a, 2).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...U }, vertexShader: "attribute vec2 iA; varying vec2 vU; varying float vK, vA; varying vec3 vP; uniform float uTime; void main() { vU = uv * 2.0 - 1.0; vK = iA.y; vA = 1.0 - smoothstep(60.0, 150.0, uTime - iA.x); vec4 w = instanceMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; if (vA <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }",
      fragmentShader: `varying vec2 vU; varying float vK, vA; varying vec3 vP; ${PARS} float el(vec2 p, vec2 c, vec2 r) { return smoothstep(1.0, 0.55, length((p - c) / r)); }
        float sh(vec2 p) { if (vK < 0.5) return max(el(p, vec2(0.0, 0.30), vec2(0.72, 0.62)), el(p, vec2(0.0, -0.62), vec2(0.58, 0.34))) * (0.75 + 0.25 * step(0.45, fract(p.y * 4.0))); if (vK < 1.5) p *= 1.25; if (vK < 1.5) return max(max(el(p, vec2(-0.7, 0.4), vec2(0.18)), el(p, vec2(0.7, 0.4), vec2(0.18))), max(el(p, vec2(-0.8, -0.3), vec2(0.18)), el(p, vec2(0.8, -0.3), vec2(0.18)))); float s = el(p, vec2(0.0, -0.3), vec2(0.3)); for (int i = -1; i <= 1; i++) { float a = float(i) * 0.6; vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; s = max(s, el(q, vec2(0.0, 0.35), vec2(0.14, 0.6))); } return s; }
        void main() { float a = sh(vU * 1.1), rim = max(sh(vU * 1.0) - a, 0.0) * 0.4; float d = length(vP - uCam); a = a * 0.52 * vA * smoothstep(48.0, 20.0, d); rim *= vA * smoothstep(25.0, 10.0, d); if (a + rim < 0.01) discard; vec3 c = mix(vec3(0.045, 0.036, 0.026), uHorizon * 0.55, rim / (a + rim)) * mix(1.0, 0.3, uNight); gl_FragColor = vec4(c, max(a, rim));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    this.mesh = new THREE.InstancedMesh(g, m, N); this.mesh.count = N; this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; scene.add(this.mesh);
  }
  add(geo: Geo, kind: Print, x: number, z: number, rot: number, size: number) {
    const t = geo.terrain, e = 0.3, y = t.at(x, z), i = this.i; this.i = (i + 1) % N; this.count++; nv.set(t.at(x - e, z) - t.at(x + e, z), 2 * e, t.at(x, z - e) - t.at(x, z + e)).normalize(); qa.setFromUnitVectors(up, nv); qb.setFromAxisAngle(up, rot + Math.PI); const w = kind === "boot" ? 0.42 : 1; m4.compose(p3.set(x + nv.x * 0.02, y + 0.02, z + nv.z * 0.02), qa.multiply(qb), s3.set(size * w, 1, size)); this.mesh.setMatrixAt(i, m4); this.a[i * 2] = U.uTime.value; this.a[i * 2 + 1] = kind === "boot" ? 0 : kind === "crab" ? 1 : 2; this.y[i] = y; this.dirty();
  }
  private dirty() { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.geometry.getAttribute("iA").needsUpdate = true; }
  update(dt: number, sea: number) { if ((this.wash -= dt) > 0) return; this.wash = 1; let n = false; for (let i = 0; i < N; i++) if (this.y[i] > -98 && this.y[i] < sea) { this.y[i] = -99; this.a[i * 2] = -1e6; n = true; } if (n) this.dirty(); }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}
