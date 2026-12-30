// Draws one hall: its painted surfaces, everything that stands in it, and the parts that move by themselves. Only the hall
// you are in exists as a picture; the next one is put together while the lift is on its way.
import * as THREE from "three";
import { slanted } from "./slant";
import { useAlbum } from "../album";
import { FINALE_Y, GALLERY, HALL_X, HALL_Z, hallOf, hallY, LEAN, leanBy, type Level, type Ramp, PIT, TABLE_SOLID } from "../../shared/level";
import type { GameState } from "../../shared/protocol";
import { money, T } from "../i18n";
import { at, bakeLamps, merge, type Assets, type Part } from "./assets";
import { drawBlock, drawPush } from "./floorplan";
import { hasProc, Kit, proc } from "./kit";
import { carpet, heaven, LOOKS_OF, neon, runner, wallpaper } from "./paint";
import type { SolidMaterial } from "./materials";

export interface Lamp { x: number; y: number; z: number; color: THREE.Color; power: number; range: number; halo: number; deck: number }
const LAMPS: Record<string, [number, string, number, number, number]> = { // lamp height, colour, power, range, halo size
  coral_lamp: [1.15, "#FF8FA8", 0.75, 4.6, 0.9], glow_jelly: [1.75, "#8FE6FF", 0.7, 4.4, 1.1], chandelier: [2.75, "#FFDCA0", 1.6, 10, 2.6],
};
/** Where the lights of a hall hang: x, y, z, colour, power, range, halo. */
const HANGING: [number, number, number, string, number, number, number][][] = [
  [[-9, 6.4, 6, "#FFD9A0", 0.7, 10, 1.6], [9, 6.4, 6, "#FFD9A0", 0.7, 10, 1.6], [-9, 6.4, -4, "#FFD9A0", 0.7, 10, 1.6], [9, 6.4, -4, "#FFD9A0", 0.7, 10, 1.6]],
  [[-8, 7, 7, "#FFE2B0", 0.85, 11, 1.7], [8, 7, 7, "#FFE2B0", 0.85, 11, 1.7], [-8, 7, -3, "#FFE2B0", 0.85, 11, 1.7], [8, 7, -3, "#FFE2B0", 0.85, 11, 1.7], [0, 2, -10.6, "#FF7A2F", 0.8, 9, 0]],
  [[0, 6.9, 1.4, "#FFE2A0", 1.1, 17, 0], [-9.3, 4.6, -12.4, "#FF9BD0", 0.9, 8, 0], [-10, 7, -4, "#FFD9F0", 0.6, 10, 1.4], [10, 7, -4, "#FFD9F0", 0.6, 10, 1.4]],
  [[-8, 6.6, 6, "#9FF6FF", 0.8, 11, 1.9], [8, 6.2, 6, "#FFA8D8", 0.8, 11, 1.9], [-7, 6.8, -4, "#FFA8D8", 0.8, 11, 1.9], [7, 6.4, -4, "#9FF6FF", 0.8, 11, 1.9]],
];
/** Screens: x, y, z, turn, width. The name of the hall: x, y, z, height. */
const SCREENS: [number, number, number, number, number][][] = [
  [[-9.4, 7.6, -14.85, 0, 5.4], [9.4, 7.6, -14.85, 0, 5.4], [19.85, 7.6, 3, -Math.PI / 2, 5.4]], [[-19.85, 7.4, 1, Math.PI / 2, 5.4], [19.85, 7.4, 1, -Math.PI / 2, 5.4], [0, 6, -11.45, 0, 5]],
  [[9.4, 7.8, -14.85, 0, 5.4], [-19.85, 7.6, 2, Math.PI / 2, 5.4], [19.85, 7.6, 2, -Math.PI / 2, 5.4]], [[-19.85, 7.6, 4, Math.PI / 2, 5.4], [19.85, 7.6, 2, -Math.PI / 2, 5.4], [-9.4, 8, 14.85, Math.PI, 5]],
];
const NAME: [number, number, number, number][] = [[-9.4, 10.6, -14.7, 1.8], [0, 9.4, -11.3, 1.9], [-9, 10.2, -14.7, 1.8], [-7.4, 3.55, 1.45, 0.85]];
const ICON = ["palm", "gear", "star", "shell"] as const;

const OUT = new THREE.Vector3();
export const HALL_U = { uTime: { value: 0 }, uWin: { value: 0 }, uAlarm: { value: 0 } };
/** Little bulbs that run along the edges; they race when somebody wins. */
function bulbMaterial() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, HALL_U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aN; varying float vN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvN = aN;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uTime, uWin, uAlarm; varying float vN;").replace("#include <color_fragment>", "#include <color_fragment>\nfloat on = 0.5 + 0.5 * sin(6.2832 * (vN / 4.0 - uTime * (0.12 + uWin * 2.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.16, 0.12), uAlarm) * (0.85 + 0.25 * on);"); };
  return m;
}
/** The sea behind glass: light from above, swarms, and now and then a whale. */
function seaMaterial() {
  return new THREE.ShaderMaterial({ uniforms: HALL_U, vertexShader: "varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: /* glsl */ `
    uniform float uTime; varying vec2 vP;
    float h(float n) { return fract(sin(n * 91.7) * 47453.3); }
    float el(vec2 p, vec2 r) { return (length(p / r) - 1.0) * min(r.x, r.y); }
    float whale(vec2 p) { p.y += 0.12 * sin(uTime * 0.9 + p.x * 0.5); float d = el(p, vec2(4.2, 1.35)); d = min(d, el(p - vec2(-1.8, 0.1), vec2(2.6, 1.5))); vec2 t = p - vec2(4.4, 0.25 + 0.3 * sin(uTime * 0.9 + 2.0)); d = min(d, el(p - vec2(3.6, 0.15), vec2(1.6, 0.42))); d = min(d, el(mat2(0.8, -0.6, 0.6, 0.8) * (t - vec2(0.7, 0.5)), vec2(1.0, 0.32))); d = min(d, el(mat2(0.8, 0.6, -0.6, 0.8) * (t - vec2(0.7, -0.4)), vec2(1.0, 0.32))); return min(d, el(mat2(0.8, 0.6, -0.6, 0.8) * (p - vec2(-0.9, -1.4)), vec2(1.2, 0.35))); }
    void main() {
      vec2 p = vP; float up = (p.y + 5.5) / 11.0;
      vec3 c = mix(vec3(0.02, 0.2, 0.36), vec3(0.16, 0.72, 0.8), smoothstep(0.0, 1.0, up));
      float ray = 0.0; for (int i = 0; i < 5; i++) { float f = float(i); ray += smoothstep(0.75, 0.0, abs(p.x + (5.5 - p.y) * 0.32 - (f * 8.0 - 16.0) - 1.2 * sin(uTime * 0.17 + f * 2.0))) * 0.16; } c += ray * up * vec3(0.6, 1.0, 0.95);
      float far = mod(uTime * 0.55, 66.0) - 33.0; vec2 q = (p - vec2(-far, 1.4 + sin(uTime * 0.13))) ; float w = whale(q);
      vec3 skin = mix(vec3(0.75, 0.9, 0.95), vec3(0.1, 0.3, 0.48), smoothstep(-0.9, -0.1, q.y + 0.18 * sin(q.x * 3.0))); c = mix(c, skin, smoothstep(0.05, -0.05, w)); vec2 eye = q - vec2(-3.1, -0.05); c = mix(c, vec3(1.0), smoothstep(0.02, -0.02, length(eye) - 0.24)); c = mix(c, vec3(0.03, 0.07, 0.1), smoothstep(0.02, -0.02, length(eye - vec2(-0.05, 0.0)) - 0.13));
      for (int i = 0; i < 14; i++) { float f = float(i), dir = h(f) > 0.5 ? 1.0 : -1.0; vec2 o = vec2(mod(h(f + 3.0) * 44.0 + uTime * dir * (0.7 + h(f + 5.0)), 44.0) - 22.0, h(f + 9.0) * 8.5 - 4.4 + 0.25 * sin(uTime + f)); vec2 k = (p - o) * vec2(dir, 1.0); float s = 0.35 + 0.35 * h(f + 1.0); float b = min(el(k, vec2(s, s * 0.55)), max(abs(k.y) - (-(k.x + s * 0.6)) * 0.8, -(k.x + s * 1.7)));
        vec3 col = mix(vec3(1.0, 0.45, 0.35), mix(vec3(1.0, 0.8, 0.25), vec3(1.0, 0.5, 0.75), step(0.6, h(f + 2.0))), step(0.35, h(f + 2.0))); c = mix(c, col, smoothstep(0.03, -0.03, b) * step(-s * 1.7, k.x)); c = mix(c, vec3(1.0), smoothstep(0.02, -0.01, length(k - vec2(s * 0.5, s * 0.1)) - s * 0.17)); c = mix(c, vec3(0.05), smoothstep(0.02, -0.01, length(k - vec2(s * 0.55, s * 0.1)) - s * 0.09)); }
      for (int i = 0; i < 10; i++) { float f = float(i); vec2 b = vec2(h(f + 20.0) * 40.0 - 20.0 + 0.3 * sin(uTime * 2.0 + f), mod(h(f + 30.0) * 11.0 + uTime * (0.6 + h(f)), 11.0) - 5.5); float r = 0.08 + 0.1 * h(f + 40.0); c += 0.5 * smoothstep(0.05, 0.0, abs(length(p - b) - r)); }
      float weed = smoothstep(0.12, 0.0, abs(fract(p.x * 0.7 + 0.16 * sin(p.y * 1.4 + uTime * 0.8)) - 0.5) - 0.12 + (p.y + 5.5) * 0.045) * step(p.y, -2.4 + 1.2 * sin(p.x * 1.7)); c = mix(c, vec3(0.1, 0.5, 0.38), weed * 0.8);
      gl_FragColor = vec4(c, 1.0); #include <colorspace_fragment>
    }`.replace("gl_FragColor = vec4(c, 1.0); #include", "gl_FragColor = vec4(c * c * 1.2, 1.0);\n#include") });
}

export class Hall {
  root = new THREE.Group();
  lamps: Lamp[] = [];
  incomplete = false;
  private geos: { dispose(): void }[] = [];
  private movers: ((t: number, dt: number) => void)[] = [];
  private screens: Screen[] = [];

  constructor(private assets: Assets, private level: Level, readonly deck: number, private mat: SolidMaterial, glass: THREE.Material, private rich: boolean) {
    const y = hallY(deck);
    this.root.position.set(0, 0, 0);
    this.collectLamps(y); this.surfaces(y); this.things(y, glass); this.moving(y); this.features(y, glass);
    for (const [i, [x, h, z, r, w]] of SCREENS[deck].entries()) { const s = new Screen(i, w); s.mesh.position.set(x, y + h, z); s.mesh.rotation.y = r; this.root.add(s.mesh); this.screens.push(s); }
  }
  private frames = new Map<string, THREE.Mesh>();
  /** Your own photos hang beside the first screen. They never leave this device. */
  photos(list: string[]) {
    const [x, h, z, r, w] = SCREENS[this.deck][0], show = list.slice(0, 3);
    for (const [src, m] of this.frames) if (!show.includes(src)) { m.removeFromParent(); this.frames.delete(src); }
    show.forEach((src, i) => {
      let m = this.frames.get(src);
      if (!m) {
        const tex = this.own(new THREE.TextureLoader().load(src)); tex.colorSpace = THREE.SRGBColorSpace;
        m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(2.3, 1.3)), this.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false })));
        const back = new THREE.Mesh(this.own(new THREE.BoxGeometry(2.56, 1.56, 0.08)), this.own(new THREE.MeshBasicMaterial({ color: ["#FFF8E6", "#FF7FB0", "#7FE8C8"][i], fog: false }))); back.position.z = -0.05; m.add(back); this.frames.set(src, m); this.root.add(m);
      }
      const side = (i - 1) * 2.75, down = w * 0.29 + 1.05; m.position.set(x + Math.cos(r) * side, hallY(this.deck) + h - down, z - Math.sin(r) * side).add(OUT.set(Math.sin(r) * 0.06, 0, Math.cos(r) * 0.06)); m.rotation.set(0, r, [0.05, -0.03, 0.04][i]);
    });
  }
  private own<X extends { dispose(): void }>(x: X): X { this.geos.push(x); return x; }

  private collectLamps(y: number) {
    const add = (x: number, h: number, z: number, color: string, power: number, range: number, halo: number) => this.lamps.push({ x, y: h, z, color: new THREE.Color(color), power, range, halo, deck: this.deck });
    for (const [x, h, z, c, p, r, halo] of HANGING[this.deck]) add(x, y + h, z, c, p, r, halo);
    for (const d of this.level.decor) { const l = LAMPS[d.model]; if (l && hallOf(d.y) === this.deck) add(d.x, d.y + l[0], d.z, l[1], l[2], l[3], l[4]); }
    for (const t of this.level.tables) if (t.deck === this.deck) add(t.x, t.y + 3.3, t.z + 1, "#FFE6BE", 1.15, 5, 0); // every table is an island of light
  }

  // ───────────── painted surfaces ─────────────
  private plane(w: number, h: number, mat: THREE.Material, u0: number, v0: number, u1 = u0 + w, v1 = v0 + h) {
    const g = this.own(new THREE.PlaneGeometry(w, h)), uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.root.add(m); return m;
  }
  private lit(map: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) {
    this.own(map); return this.own(this.rich ? new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0, ...o }) : new THREE.MeshLambertMaterial({ map }));
  }
  private surfaces(y: number) {
    const d = this.deck, X = HALL_X, Z = HALL_Z;
    const gloss = d === 2 && this.rich, floor = this.lit(carpet(d), gloss ? { roughness: 0.16, metalness: 0.1, envMapIntensity: 1.3 } : d === 3 ? { roughness: 0.35 } : {});
    const lay = (x0: number, x1: number, z0: number, z1: number, at: number, mat: THREE.Material = floor) => { const m = this.plane(x1 - x0, z1 - z0, mat, x0, -z1); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, at, (z0 + z1) / 2); };
    const pit = this.level.pits?.find((p) => Math.abs(p.y - y) < 0.01);
    if (!pit) lay(-X, X, -Z, Z, y);
    else { // a plaza two steps down, with brass along the edges
      const { x, z0, z1 } = pit, i = PIT.inset, low = y - PIT.drop * 2, mid = y - PIT.drop;
      lay(-X, -x, -Z, Z, y); lay(x, X, -Z, Z, y); lay(-x, x, -Z, z0, y); lay(-x, x, z1, Z, y);
      lay(-x, -x + i, z0, z1, mid); lay(x - i, x, z0, z1, mid); lay(-x + i, x - i, z0, z0 + i, mid); lay(-x + i, x - i, z1 - i, z1, mid);
      lay(-x + i, x - i, z0 + i, z1 - i, low, this.lit(carpet(d, true)));
      const k = new Kit();
      for (const [w, a, b, top] of [[x, z0, z1, y], [x - i, z0 + i, z1 - i, mid]] as const) {
        const h = PIT.drop, cz = (a + b) / 2, l = b - a;
        for (const s of [-1, 1]) k.box(0.06, h, l, s * w, top - h / 2, cz, "#B23A48").box(0.26, 0.06, l, s * w, top - 0.01, cz, "#FFF07A", "glow");
        for (const e of [a, b]) k.box(w * 2, h, 0.06, 0, top - h / 2, e, "#B23A48").box(w * 2, 0.06, 0.26, 0, top - 0.01, e, "#FFF07A", "glow");
      }
      const g = this.own(k.done()); bakeLamps(g, []); this.root.add(new THREE.Mesh(g, this.mat));
    }
    const front = pit ? pit.z1 : -5, run = this.plane(4, 12.4 - front, this.lit(runner(d)), 0, 0, 1, 12.4 - front); run.rotation.x = -Math.PI / 2; run.position.set(0, y + 0.012, (12.4 + front) / 2); if (d === 2) run.visible = false;
    const up = this.lit(carpet(d, true));
    for (const p of this.level.platforms) if (Math.abs(p.y - y - GALLERY) < 0.01) { const m = this.plane(p.x1 - p.x0, p.z1 - p.z0, up, p.x0, -p.z1); m.rotation.x = -Math.PI / 2; m.position.set((p.x0 + p.x1) / 2, p.y + 0.004, (p.z0 + p.z1) / 2); }
    const wall = this.lit(wallpaper(d)), high = d === 1 || d === 2 ? 12.6 : 13;
    for (const [x, z, r, w] of [[-X, 0, Math.PI / 2, Z * 2], [X, 0, -Math.PI / 2, Z * 2], [0, Z, Math.PI, X * 2], [0, -Z, 0, X * 2]]) {
      if (d === 3 && z < 0) { // the wall of glass
        const m = this.plane(X * 2, 11, this.own(seaMaterial()), 0, 0); m.position.set(0, y + 5.5, -Z); continue;
      }
      const m = this.plane(w, high, wall, -w / 2, 0); m.position.set(x, y + high / 2, z); m.rotation.y = r;
    }
    // the vault: half an ellipse from side to side
    const seg = 28, foot = d === 1 ? 9 : 8.2, rise = [4.4, 2.4, 3.6, 3.2][d], g = this.own(new THREE.PlaneGeometry(1, 1, seg, 1)), pos = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i <= seg; i++) { const a = Math.PI * (1 - i / seg); for (const k of [0, 1]) pos.setXYZ(i + k * (seg + 1), Math.cos(a) * X, y + foot + Math.sin(a) * rise, k ? Z : -Z); }
    g.computeVertexNormals(); g.computeBoundingSphere();
    this.root.add(new THREE.Mesh(g, this.own(new THREE.MeshBasicMaterial({ map: this.own(heaven(d)), side: THREE.DoubleSide, fog: false, toneMapped: false }))));
    const sign = neon(T.sections[d][0], d, ICON[d]), h = NAME[d][3], m = new THREE.Mesh(this.own(new THREE.PlaneGeometry(h * sign.ratio, h)), this.own(new THREE.MeshBasicMaterial({ map: this.own(sign.tex), transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide })));
    m.position.set(NAME[d][0], y + NAME[d][1], NAME[d][2]); m.renderOrder = 4; this.root.add(m);
  }

  // ───────────── everything solid that stands still ─────────────
  private things(y: number, glass: THREE.Material) {
    const d = this.deck, L = LOOKS_OF[d], chunks = new Map<string, Part[]>(), clear: Part[] = [];
    const put = (x: number, z: number, part: Part) => { const k = `${x < 0 ? 0 : 1}${z < -2 ? 0 : 1}`; (chunks.get(k) ?? chunks.set(k, []).get(k)!).push(part); };
    const model = (name: string, m: THREE.Matrix4, x: number, z: number) => {
      if (hasProc(name)) return put(x, z, { geo: proc(name, d), matrix: m });
      if (!this.assets.has(name)) { this.incomplete = true; return; }
      const g = this.assets.geometry(name, "without"), c = this.assets.geometry(name, "only");
      if (g.index) put(x, z, { geo: g, matrix: m });
      if (c.index) clear.push({ geo: c, matrix: m });
    };
    for (const o of this.level.decor) if (hallOf(o.y) === d) model(o.model, at(o.x, o.y, o.z, o.rot, o.model === "x_vent" && o.x < 0 ? -1 : 1), o.x, o.z);
    const tipped = new Map<string, THREE.BufferGeometry>(); // the flat tables stand with their top toward the player
    for (const t of this.level.tables) if (t.deck === d) {
      const name = `table_${t.game}`, m = at(t.x, t.y, t.z);
      if (t.game === "blackjack" && this.assets.has(name)) { // the printed cloth takes the place of the old water basin in the middle
        for (const half of ["without", "only"] as const) { let g = tipped.get(name + half); const src = this.assets.geometry(name, half); if (!src.index) continue;
          if (!g) { g = this.own(src.clone()); const v = src.getAttribute("position"), ix = src.index.array, keep: number[] = []; for (let i = 0; i < ix.length; i += 3) { const q = [ix[i], ix[i + 1], ix[i + 2]]; if (!q.every((j) => v.getY(j) > 0.955 && Math.abs(v.getX(j)) < 0.85 && Math.abs(v.getZ(j)) < 0.75 && v.getY(j) < 1.6)) keep.push(...q); } g.setIndex(keep); tipped.set(name + half, g); }
          if (!g.index!.count) continue; if (half === "only") clear.push({ geo: g, matrix: m }); else put(t.x, t.z, { geo: g, matrix: m }); }
        continue;
      }
      if (!LEAN[t.game] || !this.assets.has(name)) { model(name, m, t.x, t.z); continue; }
      for (const half of ["without", "only"] as const) {
        let g = tipped.get(name + half);
        if (!g && !this.assets.geometry(name, half).index) continue;
        if (!g) { g = this.own(this.assets.geometry(name, half).clone()); const v = g.getAttribute("position"); for (let i = 0; i < v.count; i++) v.setY(i, v.getY(i) + leanBy(t.game, v.getY(i), v.getZ(i))); tipped.set(name + half, g); }
        if (half === "only") clear.push({ geo: g, matrix: m }); else put(t.x, t.z, { geo: g, matrix: m });
      }
    }
    const kit = (x: number, z: number, f: (k: Kit) => void) => { const k = new Kit(); f(k); if (!k.empty) put(x, z, { geo: this.own(k.done()) }); };

    const bulbs: [number, number, number][] = [];
    // the gallery: a slab with a painted edge and a row of bulbs
    for (const p of this.level.platforms) if (Math.abs(p.y - y - GALLERY) < 0.01) {
      const w = p.x1 - p.x0, l = p.z1 - p.z0, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2;
      kit(cx, cz, (k) => { k.box(w, 0.26, l, cx, p.y - 0.13, cz, L.carpet[3]); k.box(w + 0.08, 0.12, l + 0.08, cx, p.y - 0.06, cz, L.trim); k.box(w + 0.05, 0.07, l + 0.05, cx, p.y - 0.25, cz, L.rail, "brass"); });
      if (Math.min(w, l) < 2) continue;
      const edge = w > l ? [p.z1 < HALL_Z ? p.z1 + 0.06 : 0, p.z0 > -HALL_Z ? p.z0 - 0.06 : 0].filter(Boolean).flatMap((z) => Array.from({ length: Math.floor(w / 0.45) }, (_, i): [number, number, number] => [p.x0 + 0.2 + i * 0.45, p.y - 0.16, z])) : Array.from({ length: Math.floor(l / 0.45) }, (_, i): [number, number, number] => [cx < 0 ? p.x1 + 0.06 : p.x0 - 0.06, p.y - 0.16, p.z0 + 0.2 + i * 0.45]);
      bulbs.push(...edge);
    }
    for (const r of this.level.rails ?? []) if (hallOf(r.y0) === d) this.railing(kit, r, L.rail, L.post);
    for (const r of this.level.ramps) if (r.deck === d) this.stair(kit, r, L);
    for (const b of this.level.bounce ?? []) if (!b.push && hallOf(b.y0 + 1) === d) this.pad(kit, (b.x0 + b.x1) / 2, b.y0 + 0.1, (b.z0 + b.z1) / 2, (b.x1 - b.x0) / 2);
    // floors between the ground and the gallery: the stage, the mountain of gold
    for (const p of this.level.platforms) if (hallOf(p.y) === d) {
      const h = p.y - y, w = p.x1 - p.x0, l = p.z1 - p.z0, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2;
      if (d === 3 && h > 0.3 && h < 4.1 && w > 5) kit(cx, cz, (k) => { k.box(w, h, l, cx, y + h / 2, cz, "#F7B52C", "brass"); for (let i = 0; i < 16; i++) { const x = p.x0 + ((i * 0.37 + h) % 1) * w, z = p.z0 + ((i * 0.61 + h * 2) % 1) * l; if (i % 3) k.cyl(0.13, 0.13, 0.05, x, p.y + 0.02, z, "#FFD768", "brass", 10, (i % 5) * 0.25, 0, (i % 3) * 0.2); else k.box(0.42, 0.14, 0.2, x, p.y + 0.06, z, "#FFE08A", "brass", 0, i); } });
      if (d === 2 && Math.abs(h - 0.8) < 0.01) { kit(cx, cz, (k) => { k.box(w, h, l, cx, y + h / 2, cz, "#A13C9E"); k.box(w + 0.1, 0.1, l + 0.1, cx, p.y - 0.05, cz, "#FFCB52", "brass"); for (let i = 0; i < 9; i++) k.box(w / 9 - 0.08, 0.5, 0.05, p.x0 + (i + 0.5) * (w / 9), y + 0.38, p.z1 + 0.02, i % 2 ? "#E0407B" : "#FFCB52"); k.box(w + 0.6, 0.9, 0.3, cx, y + 6.4, p.z1 - 0.1, "#E0407B"); for (let i = 0; i < 10; i++) k.ball(0.45, p.x0 + (i + 0.5) * (w / 10), y + 5.9, p.z1, i % 2 ? "#E0407B" : "#FFCB52", "matte", 1, 0.8, 0.4, 8); for (const x of [p.x0 - 0.1, p.x1 + 0.1]) k.cyl(0.55, 0.35, 5.2, x, y + 3.4, p.z1 - 0.2, "#C2356B", "matte", 9); k.box(w + 0.4, 5.6, 0.1, cx, y + 3.4, p.z0 + 0.1, "#5B2A86"); for (let i = 0; i < 12; i++) k.ball(0.09, p.x0 + 0.4 + ((i * 0.83) % 1) * (w - 0.8), y + 2.4 + ((i * 0.57) % 1) * 3, p.z0 + 0.18, "#FFE9A8", "glow", 1, 1, 0.4, 6); }); for (let i = 0; i < 18; i++) bulbs.push([p.x0 + 0.25 + i * (w / 18), p.y + 0.06, p.z1 + 0.05]); }
    }
    for (const b of this.level.blocks ?? []) if (hallOf(b.y0 + 1) === d && b.look !== "round") {
      const k = new Kit(), see = new Kit(); drawBlock(k, see, b);
      if (!k.empty) put((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, { geo: this.own(k.done()), matrix: at(0, 0, 0) });
      if (!see.empty) clear.push({ geo: this.own(see.done()), matrix: at(0, 0, 0) });
    }
    this.garlands(kit, y, bulbs); this.coffers(kit, y); this.islands(kit, y);
    for (const parts of chunks.values()) { const geo = this.own(merge(parts)); bakeLamps(geo, this.lamps); const m = new THREE.Mesh(geo, this.mat); m.receiveShadow = true; this.root.add(m); }
    if (clear.length) { const m = new THREE.Mesh(this.own(merge(clear)), glass); m.renderOrder = 3; this.root.add(m); }
    if (bulbs.length) this.bulbs(bulbs);
  }
  private railing(kit: (x: number, z: number, f: (k: Kit) => void) => void, r: { x0: number; x1: number; z0: number; z1: number; y0: number }, bar: string, post: string) {
    const x = r.x1 - r.x0 > r.z1 - r.z0, l = x ? r.x1 - r.x0 : r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, d = this.deck;
    kit(cx, cz, (k) => {
      k.to(cx, r.y0, cz, x ? 0 : Math.PI / 2);
      k.soft(l + 0.08, 0.09, 0.13, 0, 0.98, 0, bar, 0.04, d === 1 ? "matte" : "brass"); k.box(l, 0.05, 0.05, 0, 0.12, 0, bar, d === 1 ? "matte" : "brass");
      const n = Math.max(1, Math.round(l / (d === 2 || d === 0 ? 0.3 : 0.9)));
      for (let i = 0; i <= n; i++) { const p = -l / 2 + (i / n) * l; if (d === 0 || d === 2) k.cyl(0.028, 0.045, 0.86, p, 0.54, 0, post, "matte", 6); else k.box(0.07, 0.96, 0.07, p, 0.48, 0, post); }
      if (d === 1) k.box(l, 0.05, 0.05, 0, 0.55, 0, bar);
      if (d === 3) k.box(l, 0.7, 0.02, 0, 0.5, 0, "#7FE8E0", "glow");
    });
  }
  private stair(kit: (x: number, z: number, f: (k: Kit) => void) => void, r: Ramp, L: (typeof LOOKS_OF)[number]) {
    const z = r.axis === "z", run = z ? r.z1 - r.z0 : r.x1 - r.x0, wide = z ? r.x1 - r.x0 : r.z1 - r.z0, low = Math.min(r.y0, r.y1), rise = Math.abs(r.y1 - r.y0), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    // built along +x going up, then turned
    const turn = z ? (r.y1 > r.y0 ? -Math.PI / 2 : Math.PI / 2) : r.y1 > r.y0 ? 0 : Math.PI;
    kit(cx, cz, (k) => {
      k.to(cx, low, cz, turn);
      const a = Math.atan2(rise, run), len = Math.hypot(rise, run);
      if (wide < 1.4) { // a slide or a conveyor belt
        k.box(len, 0.1, wide, 0, rise / 2 - 0.06, 0, r.slide ? [L.trim, "", "", "#FFC53A"][this.deck] || L.trim : "#27323C", "matte", 0, 0, a);
        for (const s of [-1, 1]) k.soft(len + 0.1, 0.3, 0.1, 0, rise / 2 + 0.08, (s * wide) / 2, r.slide ? L.carpet[3] : "#FF7A2F", 0.04, "matte", 0, 0, a);
        for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9 - 0.5; k.box(r.slide ? 0.3 : 0.14, 0.03, wide - 0.12, t * run, rise / 2 + t * rise, 0, r.slide ? L.carpet[2] : "#FFD23F", "matte", 0, 0, a); }
        for (const t of [-0.1, 0.25, 0.45]) k.cyl(0.07, 0.07, rise * (t + 0.5), t * run, (rise * (t + 0.5)) / 2 - 0.06, 0, L.post, "matte", 8);
        return;
      }
      const n = 21; for (let i = 0; i < n; i++) { const x = -run / 2 + ((i + 0.5) / n) * run, h = ((i + 1) / n) * rise; k.box(run / n + 0.02, 0.24, wide, x, h - 0.13, 0, L.carpet[3]); k.box(run / n + 0.05, 0.05, wide - 0.5, x, h, 0, i % 2 ? L.carpet[1] : L.carpet[0]); k.box(0.03, 0.04, wide, x - run / n / 2, h - 0.01, 0, L.rail, "brass"); }
      for (const s of [-1, 1]) { k.box(len, 0.34, 0.1, 0, rise / 2 - 0.12, (s * wide) / 2, L.trim, "matte", 0, 0, a); if (z || s * (turn ? -1 : 1) < 0) { k.soft(len, 0.08, 0.1, 0, rise / 2 + 0.95, (s * wide) / 2, L.rail, 0.03, "brass", 0, 0, a); for (let i = 0; i <= 14; i++) { const t = i / 14 - 0.5; k.cyl(0.03, 0.03, 0.95, t * run, rise * (t + 0.5) + 0.46, (s * wide) / 2, L.post, "matte", 6); } } }
    });
  }
  private pad(kit: (x: number, z: number, f: (k: Kit) => void) => void, x: number, y: number, z: number, r: number) {
    kit(x, z, (k) => { k.to(x, y, z);
      const [a, b, c] = [["#FF6B57", "#FFF3DC", "#0E8C8C"], ["#FFD23F", "#27323C", "#FF7A2F"], ["#E0407B", "#FFCB52", "#F9E7FF"], ["#25D0D0", "#CFFFF6", "#FF7FA5"]][this.deck];
      k.ring(r, 0.13, 0, 0.12, 0, a); k.cyl(r - 0.05, r - 0.05, 0.08, 0, 0.1, 0, b, "matte", 24); k.cyl(r * 0.62, r * 0.62, 0.09, 0, 0.105, 0, c, "matte", 20); k.cyl(r * 0.3, r * 0.3, 0.1, 0, 0.11, 0, a, this.deck === 1 ? "glow" : "matte", 16);
      for (let i = 0; i < 3; i++) { const t = (i / 3) * Math.PI * 2; k.box(0.34, 0.03, 0.12, Math.sin(t) * r * 0.8, 0.15, Math.cos(t) * r * 0.8, "#fff", "glow", 0, t); }
    });
  }
  /** Whoever walks below a gallery looks at a panelled ceiling with a lamp in every second field, not at a bare slab. */
  private coffers(kit: (x: number, z: number, f: (k: Kit) => void) => void, y: number) {
    const L = LOOKS_OF[this.deck];
    for (const p of this.level.platforms) if (Math.abs(p.y - y - GALLERY) < 0.01) {
      const w = p.x1 - p.x0, l = p.z1 - p.z0, low = p.y - 0.285; if (Math.min(w, l) < 1.6) continue; const nx = Math.max(1, Math.round(w / 2.3)), nz = Math.max(1, Math.round(l / 2.3)), a = w / nx, b = l / nz, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2;
      kit(cx, cz, (k) => {
        for (let i = 0; i <= nx; i++) k.box(0.2, 0.16, l, p.x0 + i * a, low - 0.06, cz, L.post); for (let j = 0; j <= nz; j++) k.box(w, 0.13, 0.2, cx, low - 0.05, p.z0 + j * b, L.post);
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = p.x0 + (i + 0.5) * a, z = p.z0 + (j + 0.5) * b; k.box(a - 0.5, 0.03, b - 0.5, x, low - 0.01, z, L.carpet[(i + j) % 2 ? 2 : 1]).box(a - 0.72, 0.03, b - 0.72, x, low - 0.025, z, L.carpet[0]); if ((i + j) % 2 === 0) k.cyl(0.26, 0.2, 0.09, x, low - 0.07, z, "#FFCB52", "brass", 14).cyl(0.18, 0.18, 0.06, x, low - 0.1, z, "#FFF1C4", "glow", 14); }
      });
    }
  }
  /** Every table is an island: a round carpet, a lamp above the place where one plays, and its light on the floor. */
  private islands(kit: (x: number, z: number, f: (k: Kit) => void) => void, y: number) {
    const L = LOOKS_OF[this.deck], c = L.carpet, spots: [number, number, number, number][] = [];
    for (const t of this.level.tables) if (t.deck === this.deck) {
      const [hx, hz, dz] = TABLE_SOLID[t.game], r = Math.max(hx, hz) + 1.05, z = t.z + dz, roof = this.level.platforms.some((p) => p.y - t.y > 2 && p.y - t.y < 6 && t.x > p.x0 && t.x < p.x1 && z - hz - 0.45 > p.z0 && z - hz - 0.45 < p.z1), top = roof ? GALLERY - 0.35 : 7.4;
      kit(t.x, t.z, (k) => {
        const flat = (from: number, to: number, color: string) => k.add(new THREE.RingGeometry(from, to, 40), color, t.x, t.y + 0.016, z, "matte", -Math.PI / 2); // side by side, not on top of each other: nobody sinks in
        flat(0, r - 0.5, c[0]); flat(r - 0.5, r - 0.42, c[3]); flat(r - 0.42, r - 0.12, c[this.deck === 1 ? 0 : 1]); flat(r - 0.12, r, c[2]);
        for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.box(0.17, 0.012, 0.17, t.x + Math.sin(a) * (r - 0.27), t.y + 0.013, z + Math.cos(a) * (r - 0.27), c[2], "matte", 0, a + Math.PI / 4); }
        const h = 3.3; k.to(t.x, t.y, z - hz - 0.45); /* behind the display, so that it never hides what one can win */ k.cyl(0.018, 0.018, top - h - 0.2, 0, (top + h + 0.2) / 2, 0, "#27323C", "matte", 5).cyl(0.1, 0.5, 0.32, 0, h + 0.14, 0, L.trim, "matte", 20).ring(0.5, 0.03, 0, h - 0.02, 0, "#FFCB52", "brass").cyl(0.42, 0.42, 0.03, 0, h - 0.01, 0, "#FFF1C4", "glow", 18).ball(0.09, 0, h + 0.34, 0, "#FFCB52", "brass"); k.to();
      });
      spots.push([t.x, t.y, z + 0.35, r * 2.1]);
    }
    if (!spots.length) return;
    const can = document.createElement("canvas"); can.width = can.height = 128; const g = can.getContext("2d")!, q = g.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.55, "rgba(255,255,255,.42)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    const tex = this.own(new THREE.CanvasTexture(can)), light = (color: string, opacity: number) => this.own(new THREE.MeshBasicMaterial({ map: tex, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
    const pool = new THREE.InstancedMesh(this.own(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), light("#FFC27A", 0.34), spots.length), m = new THREE.Matrix4(); spots.forEach(([x, h, z, s], i) => pool.setMatrixAt(i, m.makeScale(s, 1, s).setPosition(x, h + 0.05, z))); pool.renderOrder = 2; pool.frustumCulled = false; this.own(pool); this.root.add(pool);
    if (!this.rich) return;
    // two searchlights wander over the floor; they are faster when somebody wins
    const beam = this.own(new THREE.CylinderGeometry(0.12, 1.5, 9, 20, 1, true).translate(0, -4.5, 0)), rows = beam.getAttribute("position") as THREE.BufferAttribute, fade = new Float32Array(rows.count * 3); for (let i = 0; i < rows.count; i++) fade.fill(rows.getY(i) > -1 ? 0.55 : 0, i * 3, i * 3 + 3); beam.setAttribute("color", new THREE.BufferAttribute(fade, 3));
    for (const s of [-1, 1]) { const b = new THREE.Mesh(beam, this.own(new THREE.MeshBasicMaterial({ color: s < 0 ? L.neon : L.neon2, vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false }))); b.position.set(s * 7, y + 8.6, 1); b.renderOrder = 6; this.root.add(b); let way = s * 2; this.movers.push((_t, dt) => { way += dt * (0.35 + HALL_U.uWin.value * 2.5); b.rotation.set(Math.sin(way) * 0.42, 0, Math.cos(way * 0.8) * 0.42); }); }
  }
  /** What hangs across the hall: lanterns, flags, chains of light. High enough to be in nobody's way. */
  private garlands(kit: (x: number, z: number, f: (k: Kit) => void) => void, y: number, bulbs: [number, number, number][]) {
    const d = this.deck, c = LOOKS_OF[d].carpet;
    if (d === 0 || d === 1) for (const z of [-5]) { const n = 26; kit(0, z, (k) => { for (let i = 0; i <= n; i++) { const t = i / n, x = -HALL_X + t * 2 * HALL_X, h = y + 8 - Math.sin(t * Math.PI) * 1.1; if (d === 0) k.add(new THREE.ConeGeometry(0.34, 0.6, 3), c[1 + (i % 3)], x, h - 0.3, z, "matte", Math.PI, 0, 0, 1, 1, 0.12); else bulbs.push([x, h, z]); if (i < n) k.box((2 * HALL_X) / n, 0.03, 0.03, x + HALL_X / n, h, z, "#FFF8EA"); } }); }
    if (d === 0 || d === 1) for (const [x, h, z] of HANGING[d].filter((l) => l[6])) kit(x, z, (k) => { k.to(x, y + h, z); k.cyl(0.02, 0.02, 3, 0, 1.8, 0, "#FFF8EA", "matte", 5); if (d === 0) { for (let i = 0; i < 5; i++) k.cyl(0.2 + Math.sin(((i + 0.5) / 5) * Math.PI) * 0.4, 0.2 + Math.sin(((i + 0.5) / 5) * Math.PI) * 0.4, 0.18, 0, 0.36 - i * 0.18, 0, i % 2 ? "#FFE9B8" : "#FF9A6A", "glow", 14); k.cyl(0.2, 0.2, 0.08, 0, 0.5, 0, "#FFC53A", "brass"); } else { k.add(new THREE.CylinderGeometry(0.18, 0.75, 0.5, 18, 1, true), "#FF7A2F", 0, 0.3, 0).cyl(0.4, 0.4, 0.06, 0, 0.1, 0, "#FFE9B0", "glow"); } });
    if (d === 3) for (const [x, h, z, col] of HANGING[3]) kit(x, z, (k) => { k.to(x, y + h, z); k.add(new THREE.SphereGeometry(0.85, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), col, 0, 0, 0, "glow").add(new THREE.TorusGeometry(0.8, 0.12, 6, 18), "#FFFFFF", 0, 0, 0, "glow", Math.PI / 2); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; k.cyl(0.05, 0.02, 1.5 + (i % 3) * 0.4, Math.sin(a) * 0.5, -0.8 - (i % 3) * 0.2, Math.cos(a) * 0.5, col, "glow", 5, 0.1 * Math.cos(a), 0, -0.1 * Math.sin(a)); } for (const s of [-1, 1]) k.ball(0.17, s * 0.28, 0.25, 0.72, "#fff").ball(0.09, s * 0.28, 0.25, 0.86, "#10202B"); });
  }
  private bulbs(list: [number, number, number][]) {
    const one = new THREE.OctahedronGeometry(0.075), n = one.getAttribute("position").count, pos = new Float32Array(list.length * n * 3), nr = new Float32Array(list.length * n), col = new Float32Array(list.length * n * 3), src = one.getAttribute("position").array, c = new THREE.Color();
    list.forEach(([x, y, z], i) => { c.set(["#FFE27A", "#FFF7D6", LOOKS_OF[this.deck].neon, "#FFF7D6"][i % 4]); for (let v = 0; v < n; v++) { const k = (i * n + v) * 3; pos[k] = src[v * 3] + x; pos[k + 1] = src[v * 3 + 1] + y; pos[k + 2] = src[v * 3 + 2] + z; nr[i * n + v] = i; c.toArray(col, k); } });
    one.dispose(); const g = this.own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aN", new THREE.BufferAttribute(nr, 1)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeBoundingSphere();
    this.root.add(new THREE.Mesh(g, this.own(bulbMaterial())));
  }

  // ───────────── what moves ─────────────
  private moving(y: number) {
    const add = (f: (k: Kit) => void) => { const k = new Kit(); f(k); const g = this.own(k.done()); bakeLamps(g, []); const m = new THREE.Mesh(g, this.mat); this.root.add(m); return m; };
    if (this.deck === 1) {
      for (let i = 0; i < 6; i++) { const m = add((k) => k.cyl(0.62, 0.62, 2.6, 0, 0, 0, "#CFE4FF", "matte", 20).cyl(0.72, 0.72, 0.4, 0, 1.2, 0, "#FF7A2F", "matte", 20).cyl(0.16, 0.16, 3, 0, 2.6, 0, "#FFD23F", "brass").ball(0.17, -0.22, 0.4, 0.58, "#fff").ball(0.17, 0.22, 0.4, 0.58, "#fff").ball(0.09, -0.2, 0.4, 0.73, "#10202B").ball(0.09, 0.24, 0.4, 0.73, "#10202B").ring(0.2, 0.04, 0, 0.1, 0.6, "#10202B", "matte", 0, 0, Math.PI, Math.PI)); this.movers.push((t) => { const s = Math.abs(Math.sin(t * 1.9 + i * 1.05)); m.position.set(-7 + i * 2.8, y + 3.8 + s * 1.9, -12.3); m.scale.set(1 + (1 - s) * 0.08, 1 - (1 - s) ** 4 * 0.16, 1); }); }
      for (const [x, h, z, r, s, c] of [[-15.6, 7.6, -14.7, 1.7, 1, "#FFD23F"], [-13, 6.2, -14.6, 1.15, -1.5, "#FF7A2F"], [15.6, 7.6, -14.7, 1.7, -1, "#FF7A2F"], [13, 6.2, -14.6, 1.15, 1.5, "#FFD23F"], [19.7, 7.6, 9.5, 1.5, 1, "#FFD23F"], [-19.7, 7.6, 9.5, 1.5, -1, "#FF7A2F"]] as [number, number, number, number, number, string][]) {
        const m = add((k) => { k.cyl(r * 0.82, r * 0.82, 0.24, 0, 0, 0, c, "matte", 24, Math.PI / 2); for (let i = 0; i < 12; i++) k.box(r * 0.26, r * 0.3, 0.24, Math.sin((i / 12) * Math.PI * 2) * r * 0.9, Math.cos((i / 12) * Math.PI * 2) * r * 0.9, 0, c, "matte", 0, 0, (-i / 12) * Math.PI * 2); for (const e of [-1, 1]) k.ball(r * 0.17, e * r * 0.26, r * 0.14, 0.13, "#fff").ball(r * 0.09, e * r * 0.26, r * 0.12, 0.13 + r * 0.13, "#10202B"); k.ring(r * 0.3, 0.05, 0, -r * 0.1, 0.13, "#10202B", "matte", 0, 0, Math.PI, Math.PI); });
        m.position.set(x, y + h, z); if (Math.abs(x) > 19) m.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; this.movers.push((t) => { m.rotation.z = Math.sin(t * 1.6 * Math.abs(s)) * 0.5 * Math.sign(s) + Math.floor((t * 1.6 * Math.abs(s)) / (Math.PI * 2)) * 0; m.position.y = y + h + Math.abs(Math.sin(t * 3.2 * Math.abs(s))) * 0.12; }); // they dance
      }
    }
    if (this.deck === 0) for (let i = 0; i < 3; i++) { const m = add((k) => k.ball(0.22, 0, 0, 0, "#FFFFFF", "matte", 0.8, 0.7, 1.5).ball(0.14, 0, 0.12, 0.34, "#FFFFFF").add(new THREE.ConeGeometry(0.05, 0.2, 6), "#FF9A2F", 0, 0.1, 0.52, "matte", Math.PI / 2).box(1.1, 0.03, 0.26, 0, 0.06, 0, "#E8EEF2").box(0.3, 0.035, 0.24, 0.62, 0.06, 0, "#5C7280").box(0.3, 0.035, 0.24, -0.62, 0.06, 0, "#5C7280").ball(0.05, 0.08, 0.18, 0.42, "#10202B", "matte", 1, 1, 1, 6).ball(0.05, -0.08, 0.18, 0.42, "#10202B", "matte", 1, 1, 1, 6)); this.movers.push((t) => { const a = t * (0.24 + i * 0.05) + i * 2.1; m.position.set(Math.cos(a) * (11 + i * 2), y + 9.4 + Math.sin(t * 0.7 + i) * 0.5, Math.sin(a) * 8); m.rotation.set(0, -a, Math.sin(t * 1.4 + i) * 0.3); }); } // gulls under the dome
  }

  /** The one big thing at the far end that only this hall has, to be seen from where one arrives. */
  private landmark(y: number, make: (f: (k: Kit) => void, mat?: THREE.Material) => THREE.Mesh) {
    const d = this.deck, G0 = "#FFC53A", turn = (m: THREE.Mesh, x: number, h: number, z: number) => { m.position.set(x, y + h, z); return m; };
    if (d === 0) { // a big wheel with lit cabins, hung in front of the back gallery
      const R = 3.3, z = -10.1, wheel = turn(make((k) => {
        k.ring(R, 0.28, 0, 0, 0, "#D81B60", "matte", 0).ring(R * 0.8, 0.12, 0, 0, 0.1, "#FFE066", "glow", 0).cyl(0.6, 0.6, 0.4, 0, 0, 0.15, G0, "brass", 20, Math.PI / 2);
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.box(0.16, R, 0.1, (Math.sin(a) * R) / 2, (Math.cos(a) * R) / 2, 0, "#0F6A7E", "matte", 0, 0, -a).ball(0.52, Math.sin(a) * R, Math.cos(a) * R, 0.35, ["#FF6B57", "#18A999", "#FFC53A", "#5BD0FF"][i % 4], "glow", 1, 0.85, 0.7); }
      }), 0, 8.1, z);
      make((k) => { for (const s of [-1, 1]) k.box(0.3, 4.6, 0.25, s * 1.3, y + 6.2, z - 0.35, "#0F6A7E", "matte", 0, 0, s * 0.55); });
      this.movers.push((t) => { wheel.rotation.z = t * 0.12; });
    } else if (d === 1) { // the great flywheel and the small wheel it drives
      const z = -11.35, cog = (r: number, color: string, n: number) => (k: Kit) => {
        k.ring(r, r * 0.11, 0, 0, 0, color, "brass", 0).cyl(r * 0.22, r * 0.22, 0.3, 0, 0, 0.05, "#FF7A2F", "matte", 18, Math.PI / 2);
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.box(r * 0.14, r * 0.18, 0.2, Math.sin(a) * r * 1.14, Math.cos(a) * r * 1.14, 0, color, "brass", 0, 0, -a); if (i % 3 === 0) k.box(r * 0.11, r, 0.14, (Math.sin(a) * r) / 2, (Math.cos(a) * r) / 2, 0, color, "brass", 0, 0, -a); }
      };
      const big = turn(make(cog(3.1, G0, 24)), 0, 5.6, z), small = turn(make(cog(1.3, "#E8864A", 12)), 4.4, 7.4, z + 0.05);
      make((k) => k.cyl(0.6, 0.6, 0.3, 0, y + 5.6, z + 0.2, "#FF4A2A", "glow", 18, Math.PI / 2));
      this.movers.push((t) => { big.rotation.z = t * 0.35; small.rotation.z = -t * 0.7; });
    } else if (d === 2) { // an organ whose pipes light up one after the other
      const z = -HALL_Z + 0.35;
      const organ = make((k) => { for (let i = -7; i <= 7; i++) { const h = 5.4 - Math.abs(i) * 0.42 + (i % 2 ? 0.5 : 0), x = i * 0.5; k.cyl(0.2, 0.2, h, x, y + 4.2 + h / 2, z, G0, "brass", 14).cyl(0.22, 0.22, 0.12, x, y + 4.2 + h, z, "#FFF2DC", "matte", 14).box(0.2, 0.07, 0.05, x, y + 4.9, z + 0.2, "#4A1530"); } k.box(8, 0.5, 0.8, 0, y + 4, z, "#7B2D8E").box(8.1, 0.12, 0.9, 0, y + 4.3, z, G0, "brass"); });
      organ.scale.set(1.35, 1.35, 1); organ.position.y = -(y + 4) * 0.35; // grows upward from its own foot
      for (let i = 0; i < 5; i++) { const lamp = turn(make((k) => k.ball(0.3, 0, 0, 0, ["#FF4FA3", "#FFE066", "#5BD0FF"][i % 3], "glow")), (i - 2) * 1.5, 3.7, z + 0.55); this.movers.push((t) => { lamp.scale.setScalar(0.6 + 0.6 * Math.max(0, Math.sin(t * 2.2 - i))); }); }
    } else { // a giant kraken looks in from the deep
      const z = -HALL_Z + 0.7, C = "#D9486A";
      const head = turn(make((k) => {
        k.ball(2.2, 0, 0, 0, C, "matte", 1, 1.15, 0.45, 24);
        for (const s of [-1, 1]) k.ball(0.6, s * 0.85, -0.2, 0.95, "#FFF2DC", "glow", 1, 1.1, 0.35).ball(0.26, s * 0.8, -0.28, 1.2, "#10202B", "matte", 1, 1.3, 0.4);
        for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, j = i % 4; for (let n = 1; n <= 7; n++) k.ball(0.55 - n * 0.055, s * (0.6 + n * (0.32 + j * 0.1)), -1.5 - j * 0.25 - Math.sin(n * 0.8 + i) * 0.45 + (j > 1 ? n * 0.22 : -n * 0.1), 0, C, "matte", 1, 1, 0.6, 10); }
      }), 0, 6.2, z);
      head.scale.setScalar(1.45);
      this.movers.push((t) => { head.position.y = y + 6.2 + Math.sin(t * 0.8) * 0.18; head.rotation.z = Math.sin(t * 0.5) * 0.03; });
    }
  }

  // ───────────── the floor plan of this hall ─────────────
  private features(y: number, glass: THREE.Material) {
    const d = this.deck, mine = (h: number) => hallOf(h) === d;
    const make = (f: (k: Kit) => void, mat: THREE.Material = this.mat) => { const k = new Kit(); f(k); const g = this.own(k.done()); bakeLamps(g, []); const m = new THREE.Mesh(g, mat); this.root.add(m); return m; };
    this.landmark(y, make);
    if (d === 1) {
      for (const c of this.level.climb ?? []) if (mine(c.y0 + 1) && c.x1 - c.x0 < 1) { // a ladder
        const x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2, h = c.y1 - c.y0 + 1;
        make((k) => { k.to(x, c.y0, z); for (const s of [-1, 1]) k.cyl(0.05, 0.05, h, s * 0.34, h / 2, 0, "#FFD23F", "brass", 8); for (let i = 1; i * 0.34 < h - 0.1; i++) k.box(0.68, 0.05, 0.07, 0, i * 0.34, 0, "#FFD23F", "brass"); });
      }
      for (const p of this.level.platforms) if (Math.abs(p.y - y - GALLERY - 3) < 0.01 && p.x1 - p.x0 > 3) // the crane stand, the third level
        make((k) => { const w = p.x1 - p.x0, l = p.z1 - p.z0, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2; k.box(w, 0.18, l, cx, p.y - 0.09, cz, "#3C5566").box(w + 0.1, 0.08, l + 0.1, cx, p.y - 0.04, cz, "#FF7A2F"); for (const x of [p.x0 + 0.15, p.x1 - 0.15]) k.cyl(0.1, 0.1, 3, x, p.y - 1.6, p.z0 + 0.15, "#27323C", "matte", 8); for (const x of [p.x0, p.x1]) k.box(0.08, 0.08, l, x, p.y + 0.9, cz, "#FFD23F", "brass").box(0.08, 0.9, 0.08, x, p.y + 0.45, p.z1 - 0.04, "#FFD23F", "brass").box(0.08, 0.9, 0.08, x, p.y + 0.45, p.z0 + 0.04, "#FFD23F", "brass"); k.box(w, 0.08, 0.08, cx, p.y + 0.9, p.z0, "#FFD23F", "brass"); k.cyl(0.28, 0.28, 0.1, cx, p.y + 0.5, p.z0 + 0.1, "#FFF8EA", "matte", 16, Math.PI / 2).ring(0.28, 0.05, cx, p.y + 0.5, p.z0 + 0.1, "#FFC53A", "brass", 0); });
    }
    for (const c of this.level.curves ?? []) if (mine(c.y + 1)) { // the curved wall that makes the hall round
      const from = c.sz > 0 ? (c.sx > 0 ? 0 : 3) : c.sx > 0 ? 1 : 2, tex = wallpaper(d), g = this.own(new THREE.CylinderGeometry(c.r, c.r, 12.6, 20, 1, true, (from * Math.PI) / 2, Math.PI / 2));
      const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * c.r * Math.PI) / 2, uv.getY(i) * 12.6);
      const m = new THREE.Mesh(g, this.lit(tex, { side: THREE.DoubleSide })); (m.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; m.position.set(c.x, c.y + 6.3, c.z); this.root.add(m);
      make((k) => { for (const h of [0.15, 1.2, 8.6]) k.ring(c.r - 0.06, 0.07, c.x, c.y + h, c.z, "#FFCB52", "brass", Math.PI / 2, 0, (Math.PI / 2) * ((c.sz > 0 ? (c.sx > 0 ? 0 : 1) : c.sx > 0 ? 3 : 2)), Math.PI / 2); });
    }
    for (const p of this.level.push ?? []) if (mine(p.y + 1)) {
      const x = (p.x0 + p.x1) / 2, z = (p.z0 + p.z1) / 2;
      if (!p.spin) make((k) => { k.to(x, p.y, z); k.box(p.x1 - p.x0, 0.05, p.z1 - p.z0, 0, 0.03, 0, "#27323C"); for (const s of [-1, 1]) if (p.vx) k.box(p.x1 - p.x0 + 0.1, 0.09, 0.1, 0, 0.06, (s * (p.z1 - p.z0)) / 2, "#FF7A2F"); else k.box(0.1, 0.09, p.z1 - p.z0 + 0.1, (s * (p.x1 - p.x0)) / 2, 0.06, 0, "#FF7A2F"); });
      const m = make((k) => drawPush(k, p)); m.position.set(x, p.y, z);
      this.movers.push(p.spin ? (t) => { m.rotation.y = -p.spin! * t; } : (t) => { m.position.x = x + ((p.vx * t) % 0.8); m.position.z = z + ((p.vz * t) % 0.8); });
    }
    for (const b of this.level.bounce ?? []) if (b.push && mine(b.y0 + 1)) { // a steam nozzle: grate, arrow and puffs
      const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, way = Math.atan2(b.push[0], b.push[1]);
      make((k) => { k.to(x, b.y0 + 0.1, z); k.cyl(0.6, 0.66, 0.1, 0, 0.05, 0, "#27323C", "matte", 20).ring(0.6, 0.06, 0, 0.11, 0, "#FF7A2F"); for (let i = -2; i <= 2; i++) k.box(0.07, 0.03, 1 - Math.abs(i) * 0.14, i * 0.2, 0.12, 0, "#8FA3AD"); k.add(new THREE.ConeGeometry(0.22, 0.45, 3), "#FFD23F", Math.sin(way) * 0.95, 0.06, Math.cos(way) * 0.95, "glow", Math.PI / 2, way, 0, 1, 1, 0.2); });
      for (let i = 0; i < 5; i++) { const m = make((k) => k.ball(0.17, 0, 0, 0, "#F4FBFF", "matte", 1, 0.9, 1, 8)); this.movers.push((t) => { const u = (t * 0.9 + i / 5) % 1; m.position.set(x + Math.sin(way) * u * 0.9 + Math.sin(i * 2.4) * 0.2, b.y0 + 0.3 + u * 1.7, z + Math.cos(way) * u * 0.9 + Math.cos(i * 2.4) * 0.2); m.scale.setScalar(0.4 + Math.sin(u * Math.PI) * 0.9); }); }
    }
    for (const o of this.level.decor) if (mine(o.y + 1)) {
      if (o.model === "x_fountain") for (let i = 0; i < 24; i++) { const m = make((k) => k.ball(0.07, 0, 0, 0, "#BFF4FF", "glow", 1, 1.5, 1, 6)), a = (i / 8) * Math.PI * 2; this.movers.push((t) => { const u = (t * 0.8 + i / 24 + (i % 3) * 0.11) % 1, r = 0.08 + u * 1.05; m.position.set(o.x + Math.sin(a) * r, o.y + 2.35 + u * 1.1 - u * u * 2.9, o.z + Math.cos(a) * r); }); }
      if (o.model === "x_dome") {
        const shell = new THREE.Mesh(this.own(new THREE.SphereGeometry(1.84, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2)), glass); shell.position.set(o.x, o.y + 0.72, o.z); shell.renderOrder = 3; this.root.add(shell);
        const whale = make((k) => { k.ball(0.36, 0, 0, 0, "#4E86B8", "matte", 1, 0.8, 1.9).ball(0.28, 0, -0.1, 0.06, "#DCEEF6", "matte", 0.95, 0.6, 1.9).box(0.7, 0.05, 0.22, 0, 0.02, -0.82, "#4E86B8"); for (const s of [-1, 1]) k.ball(0.07, s * 0.3, 0.06, 0.45, "#fff").ball(0.04, s * 0.35, 0.06, 0.47, "#10202B").ball(0.1, s * 0.36, -0.16, 0.1, "#4E86B8", "matte", 1.6, 0.3, 0.8); });
        this.movers.push((t) => { const a = t * 0.45; whale.position.set(o.x + Math.cos(a) * 0.95, o.y + 1.45 + Math.sin(t * 0.9) * 0.22, o.z + Math.sin(a) * 0.95); whale.rotation.set(Math.sin(t * 1.8) * 0.08, -a, 0); });
      }
    }
    if (d === 2) { // the great chandelier sways on its chain
      const m = make((k) => { k.to(0, -4.4, 0); k.cyl(0.05, 0.05, 5, 0, 3, 0, "#FFCB52", "brass", 6); for (const [r, h, n] of [[2.3, 0, 16], [1.6, 0.9, 12], [0.9, 1.7, 8]]) { k.ring(r, 0.09, 0, h, 0, "#FFCB52", "brass"); k.ring(r - 0.14, 0.04, 0, h - 0.1, 0, "#C9438F", "matte"); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r, jewel = ["#3FD6E8", "#FF5FA8", "#8E6BFF"][i % 3]; k.cyl(0.11, 0.07, 0.08, x, h + 0.08, z, "#FFCB52", "brass", 8).cyl(0.045, 0.045, 0.26, x, h + 0.24, z, "#7B2D8E", "matte", 6).ball(0.08, x, h + 0.45, z, "#FF9A2F", "glow", 0.8, 1.6, 0.8, 6).cyl(0.012, 0.012, 0.2, x, h - 0.16, z, "#FFCB52", "brass", 4).ball(0.11, x, h - 0.36, z, jewel, "brass", 0.8, 1.6, 0.8, 4); } } k.ball(0.42, 0, -0.35, 0, "#FFCB52", "brass", 1, 1.15, 1).ring(0.43, 0.06, 0, -0.35, 0, "#C9438F", "matte").ball(0.16, 0, -0.95, 0, "#3FD6E8", "brass", 0.8, 1.5, 0.8, 4);  }); m.position.set(0, y + 11, 1.4);
      this.movers.push((t) => { m.rotation.set(Math.sin(t * 0.63) * 0.025, 0, Math.sin(t * 0.9) * 0.07); });
    }
  }

  private album: unknown = null;
  update(time: number, dt: number, s: GameState | null) {
    const list = useAlbum.getState().list; if (list !== this.album) { this.album = list; this.photos(list.map((p) => p.src)); }
    HALL_U.uTime.value = time; HALL_U.uWin.value = Math.max(0, HALL_U.uWin.value - dt * 0.5);
    for (const f of this.movers) f(time, dt);
    for (const x of this.screens) x.update(time, s);
  }
  relabel() { for (const s of this.screens) s.redraw(); }
  dispose() { this.root.removeFromParent(); for (const g of this.geos) g.dispose(); for (const s of this.screens) s.dispose(); }
}
export const finaleHall = (y: number) => y >= FINALE_Y - 2;

/** Pictures of the crew for the screens: filled by the world when somebody wins or loses big. */
export const NEWS: { win?: { name: string; amount: number; color: string }; loss?: { name: string; amount: number; color: string }; call: boolean } = { call: false };

/** A screen on the wall. It turns through the till, the biggest win, the biggest loss and advertising for nonsense. */
class Screen {
  mesh: THREE.Mesh;
  private g: CanvasRenderingContext2D; private tex: THREE.CanvasTexture; private key = "";
  constructor(private nr: number, width: number) {
    const c = document.createElement("canvas"); c.width = 768; c.height = 432; this.g = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; slanted(this.tex);
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width * 0.5625), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false, fog: false }));
    const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, width * 0.5625 + 0.3, 0.12), new THREE.MeshBasicMaterial({ color: "#FFC53A", toneMapped: false, fog: false })); frame.position.z = -0.08; this.mesh.add(frame);
  }
  redraw() { this.key = ""; }
  update(time: number, s: GameState | null) {
    const page = NEWS.call ? 9 : (Math.floor(time / 6) + this.nr) % 4, ad = (Math.floor(time / 24) + this.nr * 2) % T.ads.length, k = [page, s?.money, s?.bill, ad, NEWS.win?.amount, NEWS.loss?.amount, page === 9 ? Math.floor(time * 6) : 0].join();
    if (k === this.key) return; this.key = k;
    const g = this.g, w = 768, h = 432, text = (t: string, x: number, y: number, px: number, col: string, max = w - 60) => { g.font = `700 ${px}px AbsaufenText, sans-serif`; g.fillStyle = col; g.fillText(t, x, y, max); };
    const back = (a: string, b: string) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalAlpha = 0.12; g.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, 600, (i / 9) * 6.283, (i / 9 + 0.055) * 6.283); g.fill(); } g.globalAlpha = 1; };
    g.textAlign = "center"; g.textBaseline = "middle";
    if (page === 9) { back("#35145A", "#0B4F6C"); face(g, w / 2, 190, 130, "#6BAF7B", Math.sin(time * 12) * 0.5 + 0.5, true); text(T.moray, w / 2, 385, 58, "#FFE27A"); }
    else if (page === 0 && s) { back("#0B4F6C", "#18A999"); const f = Math.min(1, s.money / Math.max(1, s.bill)); text(T.hud.box, w / 2, 60, 42, "#CFFFF6"); text(money(s.money), w / 2, 150, 118, f >= 1 ? "#9CFF8F" : "#FFFFFF"); g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(70, 235, w - 140, 56, 28); g.fill(); g.fillStyle = f >= 1 ? "#7BE36B" : "#FFC53A"; g.beginPath(); g.roundRect(76, 241, Math.max(44, (w - 152) * f), 44, 22); g.fill(); text(`${T.hud.bill} ${money(s.bill)}`, w / 2, 358, 60, "#FFB3A0"); }
    else if (page === 1 && NEWS.win) { back("#FF8A1F", "#FFD23F"); face(g, 190, 220, 120, NEWS.win.color, 1); text(NEWS.win.name, 520, 130, 62, "#4A1E00", 440); text(`+${money(NEWS.win.amount)}`, 520, 240, 96, "#0B6B2E", 440); text(T.bigWin, 520, 340, 46, "#4A1E00", 440); }
    else if (page === 2 && NEWS.loss) { back("#7A1F3D", "#E0407B"); face(g, 190, 220, 120, NEWS.loss.color, 0); text(NEWS.loss.name, 520, 130, 62, "#FFFFFF", 440); text(`−${money(NEWS.loss.amount)}`, 520, 240, 96, "#FFE27A", 440); text(T.bigLoss, 520, 340, 46, "#FFFFFF", 440); }
    else { const [a, b, c1, c2] = [...T.ads[ad], ...[["#FF6B57", "#FFC94D"], ["#6A2C91", "#E0407B"], ["#0E8C8C", "#7FE8C8"], ["#1F4E79", "#5BD0FF"]][ad % 4]]; back(c1, c2); text(a, w / 2, 160, 82, "#FFFFFF"); text(b, w / 2, 290, 44, "#FFF8EA"); }
    this.tex.needsUpdate = true;
  }
  dispose() { this.tex.dispose(); this.mesh.traverse((o) => { const m = o as THREE.Mesh; m.geometry.dispose(); (m.material as THREE.Material).dispose(); }); }
}
/** A diver's helmet with big eyes; `mood` 0 = in tears, 1 = beaming. As Frau Muräne it gets a long green neck instead. */
export function face(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, mood: number, moray = false) {
  g.save(); g.translate(x, y);
  if (moray) { g.fillStyle = color; g.beginPath(); g.ellipse(0, 20, r * 0.8, r * 1.1, 0, 0, 7); g.fill(); g.fillStyle = "#4E8E5E"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(-r * 0.5 + i * r * 0.17, -r * 0.6 + (i % 2) * 20, 9, 0, 7); g.fill(); } g.fillStyle = "#E0407B"; g.beginPath(); g.ellipse(0, -r * 1.05, r * 0.95, r * 0.2, 0, 0, 7); g.fill(); g.fillRect(-r * 0.4, -r * 1.55, r * 0.8, r * 0.5); }
  else { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = "#FFC53A"; g.lineWidth = r * 0.16; g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.stroke(); g.fillStyle = "#EAFBFF"; g.beginPath(); g.arc(0, 0, r * 0.7, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { g.fillStyle = "#fff"; g.strokeStyle = "#17303C"; g.lineWidth = 5; g.beginPath(); g.ellipse(s * r * 0.28, -r * 0.14, r * 0.23, r * 0.3, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#17303C"; g.beginPath(); g.arc(s * r * 0.26, -r * (moray ? 0.1 : 0.12 - 0.08 * mood), r * 0.12, 0, 7); g.fill(); }
  g.strokeStyle = "#17303C"; g.fillStyle = "#8E2F3E"; g.lineWidth = r * 0.07; g.beginPath(); if (moray) { g.ellipse(0, r * 0.45, r * 0.42, r * (0.06 + 0.2 * mood), 0, 0, 7); g.fill(); g.fillStyle = "#fff"; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-r * 0.36 + i * r * 0.17, r * 0.4 - r * 0.16 * mood); g.lineTo(-r * 0.3 + i * r * 0.17, r * 0.56 - r * 0.1 * mood); g.lineTo(-r * 0.24 + i * r * 0.17, r * 0.4 - r * 0.16 * mood); g.fill(); } } else if (mood > 0.5) { g.arc(0, r * 0.18, r * 0.32, 0.1, Math.PI - 0.1); g.closePath(); g.fill(); g.stroke(); } else { g.arc(0, r * 0.52, r * 0.26, Math.PI + 0.2, -0.2); g.stroke(); g.fillStyle = "#5BD0FF"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * 0.36, r * 0.3, r * 0.08, r * 0.2, 0, 0, 7); g.fill(); } }
  g.restore();
}
