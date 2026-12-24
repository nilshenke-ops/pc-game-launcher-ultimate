// Smoke as a body of its own: one or two soft puffs per filled cube, lit by the sun (with its own shade and that of the walls),
// by muzzle flashes, explosions and burning oil. Bullets drill holes, an explosion tears it open; both close softly.
import * as THREE from "three";
import type { Game } from "../sim/game";
import type { World } from "../sim/map";
import { GRENADES } from "../sim/data";
import { DISPLAY, POST } from "./surface";
import { smokeSprite } from "./textures";

const MAX = 1800, LIFE = GRENADES.nebel.duration;
interface Puff { cell: number; x: number; y: number; z: number; size: number; r: number; g: number; b: number; delay: number; h: number; edge: boolean }
export class SmokeView {
  mesh: THREE.Mesh; /** Lamps that colour it: place, colour, strength. */ lamps: THREE.PointLight[] = [];
  private geo = new THREE.InstancedBufferGeometry(); private at = new Float32Array(MAX * 4); private col = new Float32Array(MAX * 4); private spin = new Float32Array(MAX); private known = new Map<number, Puff[]>(); private holes = new Map<number, number>(); private order: { p: Puff; d: number; a: number; s: number }[] = []; private last = 0;
  constructor(private sun: [number, number, number], private sunColor: THREE.Color, private sky: THREE.Color, private fine: boolean) {
    const g = this.geo; g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [n, a, k] of [["iAt", this.at, 4], ["iCol", this.col, 4], ["iSpin", this.spin, 1]] as const) g.setAttribute(n, new THREE.InstancedBufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ uniforms: { uPost: POST, map: { value: smokeSprite() } }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 iAt; attribute vec4 iCol; attribute float iSpin; varying vec2 vUv; varying float vY; varying vec4 vC;
        void main(){ vec4 mv = modelViewMatrix * vec4(iAt.xyz, 1.0); float c = cos(iSpin), s = sin(iSpin); vUv = position.xy * 0.5 + 0.5; vC = iCol; vC.a *= smoothstep(0.05, 0.7, -mv.z); vec2 q = mat2(c, s, -s, c) * position.xy; vY = q.y; mv.xy += q * iAt.w * 0.5; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `${DISPLAY} uniform sampler2D map; varying vec2 vUv; varying float vY; varying vec4 vC; void main(){ vec4 t = texture2D(map, vUv); float a = t.a * vC.a; if (a < 0.008) discard; gl_FragColor = vec4(npDisplay(vC.rgb * (0.96 + 0.2 * vY) * (0.82 + 0.3 * t.a), 0.9), a); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.visible = false;
  }
  /** Worked out once per cloud: how much sun reaches each cube through the smoke and past the walls. */
  private light(w: World, cells: number[], x: number, y: number, z: number): Puff[] {
    const own = new Set(cells), L = Math.hypot(...this.sun), [sx, sy, sz] = this.sun.map((v) => v / L), out: Puff[] = [];
    for (const cell of cells) {
      const [cx, cy, cz] = w.mid(cell), h = (cell * 9301 + 49297) % 233280 / 233280, h2 = (cell * 4096 + 150889) % 714025 / 714025; let deep = 0; for (let s = 0.8; s < 6; s += 0.8) if (own.has(w.vox(cx + sx * s, cy + sy * s, cz + sz * s))) deep += 0.8;
      const lit = w.los(cx, cy, cz, cx + sx * 45, cy + sy * 45, cz + sz * 45, false) ? Math.exp(-deep * 0.42) : 0, up = 0.84 + Math.min(0.2, Math.max(-0.14, (cy - y) * 0.06)), k = 0.86 + h * 0.28; let edge = false; for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]]) if (!own.has(w.vox(cx + a, cy + b, cz + c))) edge = true;
      const mk = (size: number, j: number, e: boolean): Puff => ({ cell, x: cx + (h - 0.5) * j, y: cy + (h2 - 0.5) * j * 0.7, z: cz + (((h * 7) % 1) - 0.5) * j, size, r: (this.sky.r * up + this.sunColor.r * lit * 0.3) * k, g: (this.sky.g * up + this.sunColor.g * lit * 0.3) * k, b: (this.sky.b * up + this.sunColor.b * lit * 0.3) * k, delay: Math.min(0.75, Math.hypot(cx - x, cy - y, cz - z) * 0.12), h: e ? h2 : h, edge: e });
      out.push(mk(2.45, 0.4, false)); if (edge && this.fine) out.push(mk(1.45, 1.1, true));
    }
    return out;
  }
  update(g: Game, t: number, cam: THREE.Vector3) {
    const dt = Math.max(0, Math.min(0.1, t - this.last)); this.last = t; const o = this.order; let n = 0; const live = new Set<number>();
    for (const c of g.smokeHoles.keys()) this.holes.set(c, 1); for (const [c, v] of this.holes) if (!g.smokeHoles.has(c)) { if (v < 0.03) this.holes.delete(c); else this.holes.set(c, v * Math.exp(-dt * 7)); }
    for (const c of g.clouds) if (c.kind === "nebel" && c.cells.length) {
      live.add(c.id); let ps = this.known.get(c.id); if (!ps || ps[0]?.cell !== c.cells[0]) this.known.set(c.id, ps = this.light(g.world, c.cells, c.x, c.y, c.z));
      const age = t - (c.end - LIFE), left = Math.min(1, (c.end - t) / 2.5);
      for (const p of ps) { if (n >= MAX) break; const a = Math.max(0, Math.min(1, (age - p.delay) / 0.45)) * left, hole = this.holes.get(p.cell) ?? 0; if (a <= 0.01) continue; const e = o[n] ??= { p, d: 0, a: 0, s: 0 }; e.p = p; e.a = (p.edge ? 0.75 : 0.95) * Math.min(1, a * 1.4) * (1 - hole * 0.93); e.s = p.size * (0.45 + 0.55 * a) * (0.92 + p.h * 0.2) * (1 - hole * 0.6); e.d = (p.x - cam.x) ** 2 + (p.y - cam.y) ** 2 + (p.z - cam.z) ** 2; n++; }
    }
    for (const id of this.known.keys()) if (!live.has(id)) this.known.delete(id);
    this.mesh.visible = n > 0; this.geo.instanceCount = n; if (!n) return; o.length = n; o.sort((a, b) => b.d - a.d);
    const lamps = this.lamps.filter((l) => l.intensity > 0.5);
    for (let i = 0; i < n; i++) {
      const { p, a, s } = o[i], w = p.h * 6.28; let { r, g: gr, b } = p; for (const l of lamps) { const q = l.intensity * 0.09 / (0.6 + (p.x - l.position.x) ** 2 + (p.y - l.position.y) ** 2 + (p.z - l.position.z) ** 2); if (q < 0.01) continue; r += l.color.r * q; gr += l.color.g * q; b += l.color.b * q; }
      this.at.set([p.x + Math.sin(t * 0.3 + w) * 0.18, p.y + Math.sin(t * 0.4 + w * 2) * 0.1, p.z + Math.cos(t * 0.27 + w) * 0.18, s], i * 4); this.col.set([Math.min(1.6, r), Math.min(1.5, gr), Math.min(1.4, b), a], i * 4); this.spin[i] = w + t * 0.12 * (p.h - 0.5);
    }
    for (const k of ["iAt", "iCol", "iSpin"]) { const q = this.geo.getAttribute(k) as THREE.InstancedBufferAttribute; q.clearUpdateRanges(); q.addUpdateRange(0, n * q.itemSize); q.needsUpdate = true; }
  }
}
