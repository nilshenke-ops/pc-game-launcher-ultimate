// Builds the visible world of a map from the height field: houses with weathered plaster over masonry, tiled roofs, doors,
// windows, paving, cargo and the harbour. Collision stays in the simulation – this is only what you see.
import * as THREE from "three";
import { house } from "../sim/map";
import type { World } from "../sim/map";
import { model, picture } from "./assets";
import { LOOKS } from "./looks";
import type { Look } from "./looks";
import { occlusionTexture, surf } from "./surface";
import { buildVillage } from "./village";
import { advert, plate, spray, waterNormal } from "./textures";
import { Geo, Stamps, WHITE, crate, frameAt, rnd, shade, wallFrame } from "./town";
import type { Frame, Tint, V3 } from "./town";

type Mats = "wall" | "stone" | "ground" | "roof" | "planks" | "beams" | "cloth" | "metal" | "iron" | "glass" | "ashlar" | "water" | "trim" | "tiles" | "boards" | "brick" | "brick2" | "thatch" | "concrete" | "klinker" | "grass" | "floor" | "paint";
interface Style { tint: Tint; stone: boolean; tiled: boolean; wood: Tint; plinth: boolean; band: boolean; id: number }
const EAVE = 0.4, PITCH = 0.42;

/** All of the town that throws a shadow as one mesh: a single draw call into the shadow map, nothing in the picture itself. */
function shadowOnly(parts: Geo[]) {
  const g = new THREE.BufferGeometry(), n = parts.reduce((a, p) => a + p.pos.length, 0), pos = new Float32Array(n), idx = new Uint32Array(parts.reduce((a, p) => a + p.idx.length, 0)); let v = 0, i = 0;
  for (const p of parts) { pos.set(p.pos, v); for (const k of p.idx) idx[i++] = k + v / 3; v += p.pos.length; }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.castShadow = true; m.frustumCulled = false; m.onBeforeShadow = () => g.setDrawRange(0, Infinity); m.onAfterShadow = () => g.setDrawRange(0, 0); return m;
}
export class MapView {
  group = new THREE.Group(); floodMeshes: THREE.Mesh[] = []; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; look: Look; minimap: HTMLCanvasElement;
  private waterNorm: THREE.Texture; private occ: THREE.Texture; private floats: { o: THREE.Object3D; y: number; k: number }[] = []; private geo: Record<Mats, Geo>; private ivy: number[][] = []; private stamps = new Stamps(); private pictures: THREE.Mesh[] = []; private bulbs: V3[] = [];
  constructor(private w: World, private scene: THREE.Scene, quality: number) {
    const g = this.group, look = this.look = LOOKS[w.m.id], cx = w.w / 2, cz = w.d / 2, dim: [number, number] = [w.w, w.d]; scene.add(g);
    const occ = this.occ = occlusionTexture(w), trim = new Geo(2.2), G = this.geo = { trim, tiles: new Geo(4.2), boards: new Geo(1.8), wall: new Geo(3), stone: new Geo(2.2, trim), ground: new Geo(w.m.id === "siel" ? 3 : 3.6), roof: new Geo(4.2), planks: new Geo(1.8), beams: new Geo(1.6), cloth: new Geo(1.1), metal: new Geo(1.4), iron: new Geo(1), glass: new Geo(1), ashlar: new Geo(2.4), water: new Geo(1), brick: new Geo(2.6), brick2: new Geo(1.5), thatch: new Geo(2.6), concrete: new Geo(3), klinker: new Geo(2), grass: new Geo(4), floor: new Geo(3.4), paint: new Geo(1.8) };
    const solids = w.m.style === "solids"; if (solids) buildVillage({ w, geo: G, look, stamps: this.stamps, pictures: this.pictures, group: g, bulbs: this.bulbs }); else { this.houses(); this.ground(); this.cargo(); this.harbour(); this.overhead(); this.skyline(); }
    // water: harbour basin + flood channels (rise during the flood)
    this.waterNorm = waterNormal(); this.waterNorm.repeat.set(6, 6);
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x1d4a4c, roughness: 0.05, metalness: 0.1, normalMap: this.waterNorm, normalScale: new THREE.Vector2(0.4, 0.4), transparent: true, opacity: 0.86, envMapIntensity: 1.5 });
    if (w.m.id === "siel") { const basin = new THREE.Mesh(new THREE.PlaneGeometry(16, 44), waterMat); basin.rotation.x = -Math.PI / 2; basin.position.set(19, -1.15, 62); basin.receiveShadow = true; g.add(basin); const s = model("ship").clone(); s.traverse((o) => { o.castShadow = o.receiveShadow = true; o.userData.shared = true; }); g.add(s); s.position.set(19, -2.5, 61); s.rotation.y = Math.PI / 2; this.floats.push({ o: s, y: -2.5, k: 1 }); }
    for (const r of w.m.flood) { const f = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), waterMat.clone()); f.rotation.x = -Math.PI / 2; f.position.set((r.x0 + r.x1) / 2, -9, (r.z0 + r.z1) / 2); f.visible = false; g.add(f); this.floodMeshes.push(f); }
    const sea = new THREE.Mesh(new THREE.CircleGeometry(420, 48), new THREE.MeshStandardMaterial({ color: 0x2f5f72, roughness: 0.2, metalness: 0.1, normalMap: this.waterNorm, normalScale: new THREE.Vector2(0.3, 0.3) })); sea.rotation.x = -Math.PI / 2; sea.position.set(cx, -2.8, cz); g.add(sea);
    // one mesh per material
    const stone = surf("stone", { occ, dim }), roof = surf("roof", { side: THREE.DoubleSide }), planks = surf("planks");
    const mats: Record<Mats, THREE.Material> = { trim: stone, tiles: roof, boards: planks,
      wall: surf("plaster", { kind: "wall", second: "rubble", occ, dim, bump: 1.15 }), stone, ashlar: surf("ashlar", { occ, dim }), ground: surf(w.m.id === "siel" ? "cobble" : "oldroad", { kind: "ground", second: "gravel", occ, dim }), roof, planks, beams: surf("beams"), cloth: surf("cloth", { side: THREE.DoubleSide, bump: 0.7 }), metal: surf("metal", { metalness: 0.35 }),
      iron: new THREE.MeshStandardMaterial({ color: 0x24211f, roughness: 0.55, metalness: 0.7 }), glass: new THREE.MeshStandardMaterial({ color: 0x17222a, roughness: 0.08, metalness: 0.25, envMapIntensity: 1.1 }), water: waterMat,
      paint: surf("planks", { kind: "paint", bump: 0.6 }), brick: surf("brick", { kind: "brick", occ, dim, bump: 1.2 }), brick2: surf("brick2", { kind: "brick", occ, dim, bump: 1.1 }), thatch: surf("thatch", { bump: 1.4 }), concrete: surf("concrete", { occ, dim }), klinker: surf("klinker", { kind: "ground", second: "gravel", occ, dim }), grass: surf("grass", { kind: "ground", second: "gravel", occ, dim }), floor: surf("concrete", { kind: "ground", second: "gravel", occ, dim }),
    };
    // drawn in blocks, so that only what the camera sees costs anything
    const cast: Geo[] = []; for (const k of Object.keys(G) as Mats[]) if (!G[k].empty) { if (!["ground", "klinker", "floor", "glass", "trim", "tiles", "boards", "paint", "water"].includes(k)) cast.push(G[k]); for (const part of k === "water" ? [G[k].build()] : G[k].chunks(24)) { const m = new THREE.Mesh(part, mats[k]); m.receiveShadow = true; g.add(m); } }
    g.add(shadowOnly(cast));
    this.stamps.build(g, model); this.leaves(); this.lights();
    for (const p of this.pictures) { p.receiveShadow = true; g.add(p); }
    // light: the sun stands where the sky picture shows it
    this.hemi = new THREE.HemisphereLight(...look.hemi); scene.add(this.hemi);
    const L = Math.hypot(...look.sun); this.sun = new THREE.DirectionalLight(look.sunColor, look.sunPower); this.sun.position.set(cx + look.sun[0] / L * 110, look.sun[1] / L * 110, cz + look.sun[2] / L * 110); this.sun.target.position.set(cx, 0, cz); scene.add(this.sun); scene.add(this.sun.target);
    this.sun.castShadow = quality > 0; const sc = this.sun.shadow.camera as THREE.OrthographicCamera; sc.left = -68; sc.right = 68; sc.top = 68; sc.bottom = -68; sc.near = 1; sc.far = 230;
    this.sun.shadow.mapSize.setScalar(quality >= 2 ? 4096 : 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.035;
    this.minimap = this.drawMinimap();
  }
  private ch(x: number, z: number) { return x < 0 || z < 0 || x >= this.w.w || z >= this.w.d ? "#" : this.w.m.cells[z * this.w.w + x].ch; }
  private topAt(x: number, z: number) { return x < 0 || z < 0 || x >= this.w.w || z >= this.w.d ? 99 : this.w.m.cells[z * this.w.w + x].top; }
  /** Where the visible floor of a cell lies. */
  private floor(x: number, z: number) { if (x < 0 || z < 0 || x >= this.w.w || z >= this.w.d) return -0.1; const c = this.ch(x, z); return c === "b" || c === "H" ? -2.4 : c === "~" ? -0.7 : c === "#" ? this.topAt(x, z) : c === "h" ? 0.9 : c === "s" ? 0.4 : -0.1; }
  /** Rectangles of cells with the same key ("" = skip). */
  private rects(key: (x: number, z: number) => string) {
    const { w: W, d: D } = this.w, K: string[] = [], used = new Uint8Array(W * D), out: { x0: number; z0: number; x1: number; z1: number; key: string }[] = []; for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) K.push(key(x, z));
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const k = K[z * W + x]; if (!k || used[z * W + x]) continue; let x1 = x + 1; while (x1 < W && !used[z * W + x1] && K[z * W + x1] === k) x1++; let z1 = z + 1; outer: while (z1 < D) { for (let i = x; i < x1; i++) if (used[z1 * W + i] || K[z1 * W + i] !== k) break outer; z1++; } for (let j = z; j < z1; j++) for (let i = x; i < x1; i++) used[j * W + i] = 1; out.push({ x0: x, z0: z, x1, z1, key: k }); }
    return out;
  }
  private style(id: number): Style { const L = this.look, r = (k: number) => rnd(id, k), p = L.plaster[Math.floor(r(1) * L.plaster.length)], stone = r(2) < L.stone, v = 0.94 + r(3) * 0.12, wd = L.wood[Math.floor(r(4) * L.wood.length)]; return { id, stone, tint: [p[0] * v, p[1] * v, p[2] * v, stone ? 0.75 : (r(5) - 0.5) * 0.16], tiled: r(6) < (this.w.m.id === "siel" ? 0.8 : 0.5), wood: [wd[0] / 0.52, wd[1] / 0.40, wd[2] / 0.30, 0], plinth: r(7) < 0.5, band: r(8) < 0.45 }; }

  // ---------- houses ----------
  private houses() {
    const { w: W, d: D } = this.w, G = this.geo, wall = (x: number, z: number) => this.ch(x, z) === "#";
    for (const r of this.rects((x, z) => wall(x, z) ? `${this.topAt(x, z)}` : "")) { const y = Number(r.key); G.ashlar.quad([r.x0, y, r.z1], [r.x1, y, r.z1], [r.x1, y, r.z0], [r.x0, y, r.z0], [0, 1, 0], [r.x0, -r.z1, r.x1, -r.z1, r.x1, -r.z0, r.x0, -r.z0], [0.8, 0.76, 0.7, 0]); }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const isX = dx !== 0, dir = dx || dz, A = isX ? W : D, B = isX ? D : W, at = (a: number, b: number): [number, number] => isX ? [a, b] : [b, a], front = (a: number, b: number) => at(a + dir, b);
      for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) {
        const edge = (k: number) => { if (k < 0 || k >= B) return ""; const [x, z] = at(a, k); if (!wall(x, z)) return ""; const [fx, fz] = front(a, k), f = this.floor(fx, fz), t = this.topAt(x, z); return f < t - 0.05 ? `${house(x, z).key}/${f}/${wall(fx, fz) ? 1 : 0}` : ""; };
        const k0 = edge(b); if (!k0) continue; let e = b + 1; while (e < B && edge(e) === k0) e++;
        const [x, z] = at(a, b), H = this.topAt(x, z), base = this.floor(...front(a, b)), st = this.style(house(x, z).id), f = wallFrame(isX, dir > 0 ? a + 1 : a, dir), flip = isX ? dir > 0 : dir < 0, s0 = flip ? -e : b, s1 = flip ? -b : e;
        const outside = front(a, b).some((v, i) => v < 0 || v >= (i ? D : W));
        G.wall.face(f, s0, s1, base, H, 0, st.tint);
        if (!outside) { // what continues at both ends decides how the roof is cut
          const end = (k: number) => { if (k < 0 || k >= B) return 0; const [ex, ez] = at(a, k), [fx, fz] = front(a, k); if (!wall(ex, ez)) return 1; if (wall(fx, fz) && this.topAt(fx, fz) >= H - 0.1) return -1; return house(ex, ez).key === house(x, z).key ? 0 : 2; };
          let deep = 1; while (deep < 6) { const [ix, iz] = at(a - dir * deep, b); if (!wall(ix, iz) || house(ix, iz).key !== house(x, z).key) break; deep++; }
          const lo = end(flip ? e : b - 1), hi = end(flip ? b - 1 : e); this.roof(f, s0, s1, H, lo, hi, Math.min(2.3, deep / 2), st);
          if (!wall(...front(a, b))) this.facade(f, s0, s1, base, H, st, lo, hi, isX, (s) => { const k = Math.floor(isX ? -dir * s : dir * s); return this.ch(...front(a, k)); });
        }
        b = e - 1;
      }
    }
  }
  private roof(f: Frame, s0: number, s1: number, H: number, lo: number, hi: number, deep: number, st: Style) {
    const G = this.geo, cut = (k: number, d: number) => k === 1 || k === -1 ? d * k : 0; // outer corner: grows outward, shrinks inward – inner corner the other way round
    if (!st.tiled) { const c = shade(st.tint, 0.95, st.tint[3]); G.wall.box(f, s0 - (lo === 1 ? 0.02 : 0), s1 + (hi === 1 ? 0.02 : 0), H - 0.02, H + 0.5, -0.32, 0.02, c); G.stone.box(f, s0 - (lo === 1 ? 0.08 : 0), s1 + (hi === 1 ? 0.08 : 0), H + 0.5, H + 0.62, -0.38, 0.09, [1.1, 1.08, 1, 0], 0.02, true); G.stone.box(f, s0, s1, H - 0.28, H - 0.14, 0, 0.09, [1.08, 1.04, 0.96, 0], 0.03, true); return; }
    const y0 = H + 0.04 - EAVE * PITCH, y1 = H + 0.04 + deep * PITCH, oa = s0 - cut(lo, EAVE), ob = s1 + cut(hi, EAVE); let ia = s0 + cut(lo, deep), ib = s1 - cut(hi, deep); if (ia > ib) ia = ib = (ia + ib) / 2;
    const L = Math.hypot(EAVE + deep, y1 - y0), n = f.n(0, (EAVE + deep) / L, (y1 - y0) / L), t: Tint = [0.9 + rnd(st.id, 21) * 0.25, 0.9 + rnd(st.id, 22) * 0.2, 0.9, 0];
    G.roof.quad(f.p(oa, y0 + 0.07, EAVE), f.p(ob, y0 + 0.07, EAVE), f.p(ib, y1 + 0.07, -deep), f.p(ia, y1 + 0.07, -deep), n, [oa, 0, ob, 0, ib, L, ia, L], t);
    G.planks.quad(f.p(oa, y0 - 0.02, EAVE), f.p(s0, H + 0.02, 0), f.p(s1, H + 0.02, 0), f.p(ob, y0 - 0.02, EAVE), f.n(0, -1, 0.1), [0, oa, EAVE, s0, EAVE, s1, 0, ob], [0.9, 0.8, 0.7, 0]);
    // round tile ends at the edge, rafters below
    const step = 0.21, cnt = Math.max(1, Math.round((ob - oa) / step)); for (let i = 0; i < cnt; i++) { const c = oa + (i + 0.5) * (ob - oa) / cnt, k = 0.75 + rnd(i, st.id) * 0.5, tt: Tint = [t[0] * k, t[1] * k * 0.95, t[2] * k * 0.9, 0], seg = 3, r = 0.075, back = 0.42, P = (an: number, d: number): V3 => f.p(c - Math.cos(an) * r, y0 + 0.05 + (EAVE - d) * PITCH + Math.sin(an) * r, d); for (let q = 0; q < seg; q++) { const a0 = Math.PI * q / seg, a1 = Math.PI * (q + 1) / seg, am = (a0 + a1) / 2; G.tiles.quad(P(a0, EAVE + 0.05), P(a1, EAVE + 0.05), P(a1, EAVE - back), P(a0, EAVE - back), f.n(-Math.cos(am), Math.sin(am), 0.25), [c, 0, c + 0.05, 0, c + 0.05, 0.4, c, 0.4], tt); } const m = G.tiles.vert(f.p(c, y0 + 0.05, EAVE + 0.045), f.n(0, 0, 1), c, 0, [0.25, 0.2, 0.18, 0]); for (let q = 0; q <= seg; q++) { const p = P(Math.PI * q / seg, EAVE + 0.045); G.tiles.vert(p, f.n(0, 0, 1), c, 0.05, [0.3, 0.24, 0.2, 0]); } for (let q = 0; q < seg; q++) G.tiles.idx.push(m, m + 2 + q, m + 1 + q); }
    for (let s = Math.ceil(s0 / 0.62) * 0.62 + 0.1; s < s1 - 0.1; s += 0.62) G.beams.beam(f.p(s, H - 0.05, 0), f.p(s, y0 - 0.07, EAVE - 0.05), 0.09, 0.11, [0.75, 0.62, 0.5, 0], s);
    for (const [k, o, i, sg] of [[lo, oa, ia, -1], [hi, ob, ib, 1]] as const) if (k === 0 || k === 2) { const c = [f.p(o, y0 + 0.07, EAVE), f.p(o, H, EAVE), f.p(i, H, -deep), f.p(i, y1 + 0.07, -deep)]; if (sg > 0) c.reverse(); G.wall.quad(c[0], c[1], c[2], c[3], f.n(sg, 0, 0), [0, 0, 0, 0.3, 2, 0.3, 2, 1], st.tint); }
  }
  private near(f: Frame, s: number, r: number, list: readonly (readonly [number, number])[]) { const p = f.p(s, 0, 0); return list.some(([x, z]) => Math.hypot(x - p[0], z - p[2]) < r); }
  private facade(f: Frame, s0: number, s1: number, base: number, H: number, st: Style, lo: number, hi: number, isX: boolean, before: (s: number) => string) {
    const G = this.geo, L = s1 - s0, ground = base > -0.2 && base < 0.01, sand: Tint = [1.05, 1.0, 0.92, 0], signs = this.look.signs.map(([, x, z]) => [x, z] as const), lamps = this.look.lamps.map(([x, z]) => [x, z] as const), id = st.id;
    // corner stones, plinth, string course
    for (const [k, s, sg] of [[lo, s0, 1], [hi, s1, -1]] as const) if (k === 1) for (let y = Math.max(base, -0.1), i = 0; y < H - 0.3; y += 0.36, i++) { const w = (i % 2) === (isX ? 0 : 1) ? 0.52 : 0.3, a = s - sg * 0.035, b = s + sg * w; G.stone.box(f, Math.min(a, b), Math.max(a, b), y + 0.006, Math.min(H, y + 0.354), -0.05, 0.035, shade(sand, 0.88 + rnd(i, s, y) * 0.24), 0.018, false, rnd(s, i) * 5); }
    if (ground && st.plinth && L > 0.8) for (let s = s0; s < s1 - 0.01;) { const n = Math.min(s1, s + 0.55 + rnd(s, id) * 0.5), e = s1 - n < 0.3 ? s1 : n; G.stone.box(f, s + 0.006, e - 0.006, -0.1, 0.42 + rnd(id, 30) * 0.2, 0, 0.055, shade(sand, 0.8 + rnd(s, 7) * 0.22), 0.02, false, rnd(s, 3) * 5); s = e; }
    if (st.band && H > 6) G.stone.box(f, s0 - (lo === 1 ? 0.06 : 0), s1 + (hi === 1 ? 0.06 : 0), 3.42, 3.56, 0, 0.07, sand, 0.025, true, s0);
    if (base < -0.2) { for (let s = s0 + 1.5; s < s1 - 0.5; s += 6) { G.iron.tube([f.p(s, -0.28, 0.02), f.p(s, -0.33, 0.1), f.p(s, -0.47, 0.13), f.p(s, -0.33, 0.1)], 0.018, 6); } }
    if (L < 2.4) return;
    const cnt = Math.max(1, Math.round(L / 3.1)), step = L / cnt; let gate = false;
    for (let i = 0; i < cnt; i++) {
      const s = s0 + (i + 0.5) * step, r = (k: number) => rnd(s * 1.7, id, k), sign = this.near(f, s, 2.1, signs), lamp = this.near(f, s, 1.0, lamps), clear = ground && step > 1.9 && ".ABg".includes(before(s)) && ".ABg".includes(before(s - 0.8)) && ".ABg".includes(before(s + 0.8)), low = r(1); let tall = 0;
      if (clear && low < 0.42) { // door
        if (!gate && step > 2.7 && low < 0.1 && H > 3.6 && !sign) { this.stampOn("gate", f, s, 0, 0.13, 1); gate = true; tall = 3.1; }
        else if (low < 0.27 && !sign) { this.archDoor(f, s, 0.62 + r(2) * 0.16, st, sand, r(3)); tall = 3.1; } else { this.metalDoor(f, s, st, sand, r(2)); tall = 2.6; }
        if (r(6) < 0.35) for (const q of [-1, 1]) this.plant(f, s + q * 1.05, 0, 0.24, 1.15);
      } else if (clear && low < 0.62) { this.window(f, s, 1.05, 0.8, 1.15, st, sand, "bars", r(2)); tall = 2.45; }
      else if (clear && low < 0.72 && !sign) { const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(3, step - 0.3), Math.min(3, step - 0.3) * 0.625), new THREE.MeshStandardMaterial({ map: advert(Math.floor(r(4) * 4)), transparent: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 })); this.hang(m, f, s, 1.9, 0.012); tall = 3; }
      // upper floor
      const rows = H > 7 ? [3.75, 5.75] : H > 5.9 ? [3.9] : [3.55]; for (const y of rows) { if (y < tall + 0.4 || y + 1.35 > H - 0.35 || step < 1.9 || (y < 4.6 && (sign || lamp)) || rnd(s, y, id) < 0.16) continue; const w = 0.7 + rnd(id, 11) * 0.25; this.window(f, s, y, w, 1.15 + rnd(id, 12) * 0.2, st, sand, "shutters", rnd(s, y)); if (rnd(s, y, 5) < 0.3) this.plant(f, s + (rnd(s, 2) - 0.5) * 0.3, y, 0.13, 0.55); else if (rnd(s, y, 6) < 0.22 && base > -0.2) this.awning(f, s, y + 1.3, w + 0.7, st); }
      if (r(8) < 0.14 && ground) this.climb(f, s - 0.3, 0, H - 0.4, 0.9 + r(9) * 1.1); else if (r(8) > 0.9) this.climb(f, s, H - 1.7, H, 1.5, true);
    }
    // rain pipe at one end, cables along the wall
    if (ground && hi !== -1 && L > 4 && rnd(id, s0) < 0.6) { const s = s1 - 0.62; if (!this.near(f, s, 1.6, [...signs, ...lamps])) { G.metal.tube([f.p(s, 0.12, 0.2), f.p(s, 0.25, 0.1), f.p(s, H - 0.35, 0.1), f.p(s, H - 0.1, 0.3)], 0.05, 8, [1.5, 1.25, 1.1, 0]); for (let y = 1; y < H - 0.5; y += 1.7) G.iron.box(f, s - 0.07, s + 0.07, y, y + 0.05, 0, 0.16); } }
    if (L > 5 && rnd(id, 40) < 0.7) { const pts: V3[] = [], y = Math.min(H - 0.55, 3.25 + rnd(id, 41) * 0.12); for (let s = s0 + 0.1; s <= s1; s += 0.5) pts.push(f.p(s, y - Math.abs(Math.sin((s - s0) * 1.05)) * 0.06, 0.035)); G.iron.tube(pts, 0.012, 5); }
  }
  /** Hang a flat picture on a wall. */
  private hang(m: THREE.Mesh, f: Frame, s: number, y: number, d: number) { const p = f.p(s, y, d), n = f.n(0, 0, 1); m.position.set(...p); m.rotation.y = Math.atan2(n[0], n[2]); this.pictures.push(m); }
  private stampOn(name: string, f: Frame, s: number, y: number, d: number, k: number | V3) { const p = f.p(s, y, d), n = f.n(0, 0, 1); this.stamps.add(name, p[0], p[1], p[2], Math.atan2(n[0], n[2]), k); }
  private window(f: Frame, s: number, y: number, w: number, h: number, st: Style, t: Tint, kind: "bars" | "shutters", r: number) {
    const G = this.geo, a = s - w / 2, b = s + w / 2, bar: Tint = shade(st.wood, 0.8);
    G.glass.face(f, a, b, y, y + h, 0.012); G.stone.box(f, a - 0.2, b + 0.2, y - 0.13, y, 0, 0.17, t, 0.02, true, s); G.stone.box(f, a - 0.18, b + 0.18, y + h, y + h + 0.2, 0, 0.12, shade(t, 0.96), 0.02, true, s + 3);
    for (const q of [a - 0.14, b]) G.stone.box(f, q, q + 0.14, y, y + h, 0, 0.1, shade(t, 0.92), 0.015, false, q);
    for (const [p, q] of [[a, a + 0.05], [b - 0.05, b], [s - 0.025, s + 0.025]]) G.boards.thin(f, p, q, y, y + h, 0.005, 0.05, bar); for (const k of [0, 0.33, 0.66, 0.96]) G.boards.thin(f, a, b, y + h * k, y + h * k + 0.035, 0.005, 0.042, bar, 0, true);
    if (kind === "bars") { for (let q = a + 0.08; q < b; q += 0.13) G.iron.tube([f.p(q, y - 0.02, 0.09), f.p(q, y + h + 0.02, 0.09)], 0.011, 6); for (const k of [0.25, 0.75]) G.iron.box(f, a - 0.05, b + 0.05, y + h * k, y + h * k + 0.03, 0.08, 0.1); return; }
    if (r < 0.12) return; const sw = w / 2; // shutters: open against the wall, sometimes one is closed
    for (const q of [-1, 1]) { const shut = r > 0.86 && q > 0, x0 = shut ? s : q < 0 ? a - 0.15 - sw : b + 0.15, x1 = x0 + sw, d = shut ? 0.06 : 0.02, W = shade(st.wood, 0.88 + rnd(x0, y) * 0.2); G.boards.thin(f, x0, x1, y, y + h, d, d + 0.028, shade(W, 0.62)); for (const [e0, e1] of [[x0, x0 + 0.06], [x1 - 0.06, x1]]) G.boards.thin(f, e0, e1, y, y + h, d, d + 0.055, W, 0.006); for (const k of [0, 0.5, 1]) G.boards.thin(f, x0 + 0.06, x1 - 0.06, y + (h - 0.07) * k, y + (h - 0.07) * k + 0.07, d, d + 0.052, W, 0.005, true); for (let v = y + 0.1; v < y + h - 0.1; v += 0.062) { const p = [f.p(x0 + 0.06, v, d + 0.05), f.p(x1 - 0.06, v, d + 0.05), f.p(x1 - 0.06, v + 0.055, d + 0.03), f.p(x0 + 0.06, v + 0.055, d + 0.03)]; G.boards.quad(p[0], p[1], p[2], p[3], f.n(0, 0.35, 0.94), [0, v, 0.055, v, 0.055, v + sw, 0, v + sw], W); } G.iron.box(f, q < 0 && !shut ? x1 - 0.02 : x0 - 0.05, q < 0 && !shut ? x1 + 0.05 : x0 + 0.02, y + h * 0.8, y + h * 0.8 + 0.03, d, d + 0.07); }
  }
  private archDoor(f: Frame, s: number, r: number, st: Style, t: Tint, seed: number) {
    const G = this.geo, y = 1.75, dark: Tint = [0.5, 0.42, 0.36, 0]; G.stone.arch(f, s, y, r, 0.27, 0, 0.13, 11, t); G.planks.face(f, s - r, s + r, 0, y, 0.02, st.wood); G.planks.fan(f, s, y, r, 0.02, st.wood);
    for (const q of [-1, 1]) for (let k = 0, h = -0.1; h < y - 0.01; k++) { const n = Math.min(y, h + 0.3 + rnd(s, k, q) * 0.12), e = y - n < 0.12 ? y : n, w = k % 2 ? 0.34 : 0.25, a = q < 0 ? s - r - w : s + r; G.stone.box(f, a, a + w, h + 0.005, e - 0.005, 0, 0.12, shade(t, 0.86 + rnd(k, s) * 0.2), 0.02, false, rnd(k, q, s) * 4); h = e; }
    for (const h of [0.35, 1.45]) { G.iron.box(f, s - r + 0.02, s - 0.04, h, h + 0.055, 0.02, 0.036); G.iron.box(f, s + 0.04, s + r - 0.02, h, h + 0.055, 0.02, 0.036); for (let q = -r + 0.12; q < r; q += 0.16) G.iron.box(f, s + q - 0.012, s + q + 0.012, h + 0.015, h + 0.04, 0.03, 0.048); }
    G.planks.box(f, s - 0.02, s + 0.02, 0, y + r - 0.02, 0.018, 0.045, dark); G.iron.tube([f.p(s + 0.1, 1.02, 0.03), f.p(s + 0.1, 1.0, 0.075), f.p(s + 0.1, 0.92, 0.07)], 0.012, 6); G.stone.box(f, s - r - 0.3, s + r + 0.3, -0.1, 0.05, 0, 0.3, shade(t, 0.85), 0.025, true, seed * 5);
  }
  private metalDoor(f: Frame, s: number, st: Style, t: Tint, r: number) {
    const G = this.geo, w = 0.62, H = 2.15, c: Tint = r < 0.5 ? [1.9, 1.5, 1.35, 0] : [st.wood[0] * 0.62, st.wood[1] * 0.75, st.wood[2] * 0.9, 0]; G.metal.box(f, s - w, s + w, 0, H, 0, 0.04, c);
    for (const q of [-1, 1]) { const a = q < 0 ? s - w - 0.24 : s + w; G.stone.box(f, a, a + 0.24, -0.1, H, 0, 0.15, shade(t, 0.93), 0.025, false, a); for (const [y0, y1] of [[0.12, 0.62], [0.72, 1.3], [1.4, 2.02]]) { const p0 = q < 0 ? s - w + 0.07 : s + 0.06, p1 = p0 + w - 0.13; G.metal.box(f, p0, p1, y0, y1, 0.03, 0.07, shade(c, 1.12), 0.02); G.metal.box(f, p0 + 0.09, p1 - 0.09, y0 + 0.09, y1 - 0.09, 0.06, 0.09, c, 0.025); } }
    G.stone.box(f, s - w - 0.32, s + w + 0.32, H, H + 0.27, 0, 0.19, t, 0.03, true, s); G.iron.box(f, s - 0.012, s + 0.012, 0, H, 0.03, 0.045); G.iron.tube([f.p(s + 0.05, 1.18, 0.06), f.p(s + 0.05, 1.18, 0.11), f.p(s + 0.05, 1.0, 0.11), f.p(s + 0.05, 1.0, 0.06)], 0.012, 6); G.stone.box(f, s - w - 0.24, s + w + 0.24, -0.1, 0.04, 0, 0.24, shade(t, 0.8), 0.02, true, s + 4);
  }
  private awning(f: Frame, s: number, y: number, w: number, st: Style) { const G = this.geo, n = Math.max(4, Math.round(w / 0.22)), c: Tint = [st.wood[0] * 0.75, st.wood[1] * 0.75, st.wood[2] * 0.75, 0], a = s - w / 2; for (let i = 0; i < n; i++) { const p = a + i * w / n, q = p + w / n, t: Tint = i % 2 ? [1.5, 1.5, 1.5, 0] : c; G.cloth.quad(f.p(p, y - 0.42, 0.75), f.p(q, y - 0.42, 0.75), f.p(q, y, 0.04), f.p(p, y, 0.04), f.n(0, 0.85, 0.5), [p, 0, q, 0, q, 0.8, p, 0.8], t); G.cloth.quad(f.p(p, y - 0.56, 0.75), f.p(q, y - 0.56, 0.75), f.p(q, y - 0.42, 0.75), f.p(p, y - 0.42, 0.75), f.n(0, 0, 1), [p, 0, q, 0, q, 0.2, p, 0.2], t); } for (const q of [a + 0.03, a + w - 0.03]) G.iron.tube([f.p(q, y - 0.45, 0.02), f.p(q, y - 0.43, 0.74)], 0.012, 5); }
  /** Flower pot (on the ground or on a window sill) with a bushy plant. */
  private plant(f: Frame, s: number, y: number, d: number, k: number) { const p = f.p(s, y, d); this.stamps.add("pot", p[0], p[1], p[2], s, k * 0.86); const n = Math.round(9 + k * 7); for (let i = 0; i < n; i++) { const a = rnd(i, s) * 6.28, r = rnd(i, s, 2) * 0.17 * k; this.ivy.push([p[0] + Math.cos(a) * r, p[1] + k * (0.3 + rnd(i, s, 3) * 0.3), p[2] + Math.sin(a) * r, a, (rnd(i, 4) - 0.5) * 1.2, k * (0.26 + rnd(i, 5) * 0.14)]); } }
  /** Ivy that climbs from the ground or hangs from the eaves. */
  private climb(f: Frame, s: number, y0: number, y1: number, w: number, hang = false) { const n = Math.round((y1 - y0) * w * 9), N = f.n(0, 0, 1), ry = Math.atan2(N[0], N[2]); for (let i = 0; i < n; i++) { const v = Math.pow(rnd(i, s, 1), hang ? 0.55 : 1.35), e = hang ? v : 1 - v * 0.75, x = s + (rnd(i, s, 2) - 0.5) * w * e + Math.sin(v * 5 + s) * 0.18, p = f.p(x, y0 + (y1 - y0) * v, 0.05 + rnd(i, 3) * 0.08); this.ivy.push([...p, ry + (rnd(i, 4) - 0.5) * 0.9, (rnd(i, 5) - 0.5) * 0.7, 0.34 + rnd(i, 6) * 0.26]); } }

  // ---------- ground, terraces ----------
  private ground() {
    const G = this.geo, look = this.look, t = (a: number): Tint => [...look.ground, a];
    for (const r of this.rects((x, z) => { const c = this.ch(x, z); return c === "~" ? "~" : c === "b" || c === "H" ? "b" : c === "#" || c === "h" || c === "s" || c === "w" ? "" : "."; })) { const y = r.key === "~" ? -0.5 : r.key === "b" ? -1.2 : 0, S = 6; for (let z = r.z0; z < r.z1; z += S) for (let x = r.x0; x < r.x1; x += S) { const x1 = Math.min(r.x1, x + S), z1 = Math.min(r.z1, z + S); G.ground.quad([x, y, z1], [x1, y, z1], [x1, y, z], [x, y, z], [0, 1, 0], [x, -z1, x1, -z1, x1, -z, x, -z], t(r.key === "~" ? 0.42 : look.sand)); } }
    // terraces and steps: masonry with a coping of slabs
    for (const r of this.rects((x, z) => "hs".includes(this.ch(x, z)) ? this.ch(x, z) : "")) { const h = r.key === "h" ? 1 : 0.5, f = frameAt(0, 0, 0), W: Tint = [1.05, 0.96, 0.8, 0.8]; G.wall.box(f, r.x0 + 0.02, r.x1 - 0.02, -0.1, h - 0.12, r.z0 + 0.02, r.z1 - 0.02, W); for (let x = r.x0; x < r.x1; x++) for (let z = r.z0; z < r.z1; z++) G.ashlar.box(f, x + 0.006, x + 0.994, h - 0.12, h, z + 0.006, z + 0.994, shade([1.12, 1.08, 1, 0], 0.86 + rnd(x, z) * 0.22), 0.02, false, rnd(x, z, 2) * 3); }
    for (const s of this.w.m.sites) this.siteMarks(s);
    for (const [t2, x, z, ry] of look.signs) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.575), new THREE.MeshStandardMaterial({ map: plate(t2), roughness: 0.35 })); m.position.set(x + Math.sin(ry) * 0.05, 3.05, z + Math.cos(ry) * 0.05); m.rotation.y = ry; this.pictures.push(m); const b = frameAt(x, 3.05, z, ry); G.metal.box(b, -1.17, 1.17, -0.31, 0.31, 0, 0.045, [1.2, 1.1, 1, 0]); }
    for (const [x, z, ry] of look.lamps) this.stamps.add("lantern", x + Math.sin(ry) * 0.42, 3.55, z + Math.cos(ry) * 0.42, ry, 0.72);
  }
  /** Big sprayed letters on the walls around a site and one on the ground. */
  private siteMarks(s: World["m"]["sites"][number]) {
    const tex = spray(s.id), mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3 }), c = s.center; let n = 0;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), mat); floor.rotation.x = -Math.PI / 2; floor.rotation.z = Math.PI; floor.position.set(c.x, 0.012, c.z); this.pictures.push(floor);
    for (const [dx, dz] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) for (const o of [0, 3, -3, 6, -6]) { let x = Math.floor(c.x + (dz ? o : 0)), z = Math.floor(c.z + (dx ? o : 0)), k = 0; while (k++ < 26 && this.topAt(x, z) < 1.2) { x += dx; z += dz; } if (this.ch(x, z) !== "#" || this.topAt(x - dx, z - dz) > 0.6) continue; const f = wallFrame(dx !== 0, dx ? (dx > 0 ? x : x + 1) : dz > 0 ? z : z + 1, -(dx || dz)), sc = dx ? (dx > 0 ? z + 0.5 : -z - 0.5) : dz > 0 ? -x - 0.5 : x + 0.5; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), mat); this.hang(m, f, sc, 2.15, 0.1); n++; break; }
    void n;
  }

  // ---------- cargo ----------
  private cargo() {
    const G = this.geo, tarps: Tint[] = [[0.42, 0.56, 0.38, 0], [0.86, 0.78, 0.6, 0], [0.4, 0.52, 0.6, 0]];
    for (const r of this.rects((x, z) => "cCoPW".includes(this.ch(x, z)) ? this.ch(x, z) : "")) {
      const W = r.x1 - r.x0, D = r.z1 - r.z0, f = frameAt(r.x0, 0, r.z0), id = r.x0 * 3.1 + r.z0 * 7.7, k = rnd(id);
      if (r.key === "o") { for (let z = r.z0; z < r.z1; z++) for (let x = r.x0; x < r.x1; x++) this.stamps.add(rnd(id, 3) < 0.6 ? "cask" : "drum", x + 0.5, 0, z + 0.5, rnd(x, z) * 6); continue; }
      if (r.key === "P") { this.stamps.add("cask", r.x0 + W / 2, 0, r.z0 + D / 2, k * 6, [W / 0.98, 2 / 1.1, D / 0.98]); continue; }
      if (r.key === "W") { // plank wall between heavy posts
        const alongX = W > D, L = alongX ? W : D, w = alongX ? f : frameAt(r.x0 + 1, 0, r.z0, -Math.PI / 2); for (let s = 0; s < L - 0.01; s += 0.25) { const v = 0.8 + rnd(s, id) * 0.4; G.planks.box(w, s + 0.004, s + 0.246, 0.02, 3.12 + rnd(s, id, 2) * 0.08, 0.36, 0.64, [v * 1.05, v, v * 0.92, 0], 0.01, false, s * 3); } for (let s = 0; s <= L; s += Math.max(1, L / Math.max(1, Math.round(L / 2)))) { const a = Math.min(L - 0.2, Math.max(0, s - 0.1)); G.beams.box(w, a, a + 0.2, 0, 3.2, 0.22, 0.78, [0.95, 0.85, 0.72, 0], 0.015, false, s); } for (const y of [0.5, 1.7, 2.8]) for (const [d0, d1] of [[0.27, 0.37], [0.63, 0.73]]) G.beams.box(w, 0.02, L - 0.02, y, y + 0.16, d0, d1, [0.9, 0.8, 0.68, 0], 0.012, true, y);
        continue; }
      const H = r.key === "C" ? 2.6 : 1;
      if (k < 0.42) { // load under a tarpaulin on a pallet, tied down
        for (let s = 0.02; s < W - 0.05; s += 0.21) G.planks.box(f, s, s + 0.14, 0.1, 0.14, 0.03, D - 0.03, [0.9, 0.85, 0.75, 0], 0, false, s); for (const s of [0.05, W / 2 - 0.05, W - 0.15]) G.planks.box(f, s, s + 0.1, 0, 0.1, 0.03, D - 0.03, [0.8, 0.74, 0.65, 0]);
        const t = tarps[Math.floor(rnd(id, 5) * 3)]; G.cloth.tarp(r.x0 + 0.05, r.z0 + 0.05, r.x1 - 0.05, r.z1 - 0.05, H, 0.16, t, id); const rope: Tint = [1.5, 1.25, 0.9, 0]; for (let s = 0.5; s < W; s += 1) G.cloth.tube([[r.x0 + s, 0.12, r.z0 - 0.045], [r.x0 + s, H * 0.6, r.z0 - 0.015], [r.x0 + s, H + 0.012, r.z0 + 0.06], [r.x0 + s, H + 0.025, r.z0 + D / 2], [r.x0 + s, H + 0.012, r.z1 - 0.06], [r.x0 + s, H * 0.6, r.z1 + 0.015], [r.x0 + s, 0.12, r.z1 + 0.045]], 0.014, 6, rope); for (const y of [H * 0.45]) G.cloth.tube([[r.x0 - 0.05, y, r.z0 - 0.05], [r.x1 + 0.05, y, r.z0 - 0.05], [r.x1 + 0.05, y, r.z1 + 0.05], [r.x0 - 0.05, y, r.z1 + 0.05], [r.x0 - 0.05, y, r.z0 - 0.05]], 0.014, 6, rope);
        continue; }
      // stacked crates: rows of 1 m (low) or two layers of 1.3 m (high)
      const big = r.key === "C", nx = Math.max(1, Math.round(W / (big ? 1.5 : 1))), nz = Math.max(1, Math.round(D / (big ? 1.5 : 1))), layers = big ? 2 : 1, h = H / layers; for (let l = 0; l < layers; l++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = id + i * 3 + j * 11 + l * 29; if (!big && rnd(q) < 0.2) { for (let m = 0; m < 2; m++) this.stamps.add("mil", r.x0 + (i + 0.5) * W / nx, m * 0.5, r.z0 + (j + 0.5) * D / nz, 0, [W / nx / 0.83, 0.5 / 0.3, D / nz / 0.48]); continue; } const e = 0.004 + rnd(q, 2) * 0.012; crate(G.planks, f, i * W / nx + e, (i + 1) * W / nx - e, l * h, (l + 1) * h, j * D / nz + e, (j + 1) * D / nz - e, q); }
      if (big && rnd(id, 7) < 0.5) this.stamps.add("chest", r.x0 + W * 0.4, H, r.z0 + D * 0.5, 0.2 + k, 1); else if (!big && rnd(id, 7) < 0.3) this.stamps.add("bucket", r.x0 + W * 0.7, H, r.z0 + D * 0.4, k * 6, 0.7);
    }
    // loose stones and tufts of grass along the walls
    const stone = new THREE.IcosahedronGeometry(1, 0), n = 900, im = new THREE.InstancedMesh(stone, new THREE.MeshStandardMaterial({ color: 0xa8957a, roughness: 1, flatShading: true }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0; for (let i = 0; i < 9000 && k < n; i++) { const x = rnd(i, 1) * this.w.w, z = rnd(i, 2) * this.w.d; if (!".AB".includes(this.ch(Math.floor(x), Math.floor(z)))) continue; const edge = [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].some(([a, b]) => this.topAt(Math.floor(x + a), Math.floor(z + b)) > 0.4); if (!edge && rnd(i, 3) > 0.06) continue; const s = 0.012 + rnd(i, 4) ** 3 * 0.05; im.setMatrixAt(k++, m.compose(new THREE.Vector3(x, s * 0.3, z), q.setFromEuler(e.set(rnd(i, 5) * 6, rnd(i, 6) * 6, 0)), new THREE.Vector3(s, s * 0.7, s * 1.2))); if (edge && rnd(i, 7) < 0.2) this.ivy.push([x, 0.05, z, rnd(i, 8) * 6, 0, 0.16 + rnd(i, 9) * 0.12]); } im.count = k; im.receiveShadow = true; this.group.add(im);
  }

  // ---------- harbour ----------
  private harbour() {
    const G = this.geo, w = this.w, F = frameAt(0, 0, 0), siel = w.m.id === "siel";
    for (const r of this.rects((x, z) => this.ch(x, z) === "w" ? "w" : "")) { // quay edge: coping, posts and chains
      const X = r.x1 - r.x0 > r.z1 - r.z0, L = X ? r.x1 - r.x0 : r.z1 - r.z0, c = X ? (r.z0 + r.z1) / 2 : (r.x0 + r.x1) / 2, f = X ? frameAt(r.x0, 0, c) : frameAt(c, 0, r.z0, -Math.PI / 2);
      G.wall.box(F, r.x0, r.x1, -2.4, -0.02, r.z0, r.z1, [0.9, 0.86, 0.76, 1]); for (let s = 0; s < L - 0.01; s += 1) G.ashlar.box(f, s + 0.005, Math.min(L, s + 1) - 0.005, -0.12, 0.06, -0.5, 0.5, shade([1.1, 1.06, 0.98, 0], 0.84 + rnd(s, c) * 0.24), 0.025, false, rnd(s, c, 1) * 3);
      const n = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i <= n; i++) { const s = Math.min(L - 0.16, Math.max(0.16, i * L / n)); G.stone.box(f, s - 0.14, s + 0.14, 0, 0.92, -0.14, 0.14, [1.04, 1, 0.92, 0], 0.035, false, i * 1.3); G.stone.box(f, s - 0.17, s + 0.17, 0.92, 1.04, -0.17, 0.17, [1.08, 1.04, 0.96, 0], 0.04, false, i); if (i < n) for (const y of [0.45, 0.82]) { const p: V3[] = [], e = (i + 1) * L / n; for (let q = 0; q <= 10; q++) p.push(f.p(s + (e - s) * q / 10, y - Math.sin(q / 10 * Math.PI) * 0.1, 0)); G.iron.tube(p, 0.02, 6); } }
    }
    for (const l of w.m.ladders) { const f = frameAt(l.x, 0, l.z); for (const s of [0.18, 0.82]) G.beams.box(f, s - 0.04, s + 0.04, 0, l.top + 0.9, 0.02, 0.1, [1, 0.9, 0.75, 0], 0.01); for (let y = 0.3; y < l.top + 0.8; y += 0.3) G.beams.box(f, 0.12, 0.88, y, y + 0.05, 0.03, 0.09, [1, 0.88, 0.7, 0], 0.01, true, y); }
    const b = this.look.bollards; for (let z = b.z0; z < b.z1; z += b.step) { G.iron.lathe(b.x, z, [[0.2, 0], [0.16, 0.08], [0.13, 0.36], [0.2, 0.46], [0.2, 0.54], [0.12, 0.6], [0, 0.61]], 16); const p: V3[] = []; for (let i = 0; i <= 26; i++) { const a = i * 0.9; p.push([b.x + Math.cos(a) * 0.165, 0.16 + i * 0.006, z + Math.sin(a) * 0.165]); } G.cloth.tube(p, 0.022, 5, [1.5, 1.25, 0.9, 0]); }
    // ship: at the quay (Siel) or in the dry dock (Werft)
    const s = model("ship").clone(); s.traverse((o) => { o.castShadow = o.receiveShadow = true; o.userData.shared = true; }); this.group.add(s);
    if (siel) { s.position.set(19, -2.1, 61); s.rotation.y = Math.PI / 2; this.floats.push({ o: s, y: -2.1, k: 1 }); }
    else { s.position.set(23, -1.0, 62.6); s.rotation.y = Math.PI / 2; s.scale.set(0.95, 1.05, 1.3); for (let z = 54; z < 73; z += 2) G.beams.box(F, 22, 24, -1.2, -0.75, z, z + 0.4, [0.9, 0.8, 0.7, 0], 0.03, true, z); for (const x of [16.6, 29.4]) this.scaffold(x, 54, 17, -1.2, 4.4); for (let z = 56; z < 72; z += 4) for (const q of [-1, 1]) G.beams.beam([23 + q * 7.5, -1.2, z], [23 + q * 3.4, 2.2, z], 0.18, 0.18, [0.95, 0.85, 0.7, 0], z); }
    for (const [x, z, y, ry] of this.look.cranes) this.crane(x, y, z, ry);
  }
  private scaffold(x: number, z0: number, len: number, y0: number, y1: number) { const G = this.geo, F = frameAt(x, 0, z0), t: Tint = [1.05, 0.92, 0.74, 0]; for (let z = 0; z <= len + 0.01; z += len / Math.round(len / 2.4)) for (const s of [-0.5, 0.5]) G.beams.beam(F.p(s, y0, z), F.p(s, y1 + 1, z), 0.11, 0.11, t, z); for (let y = y0 + 1.8; y <= y1 + 0.01; y += 1.9) { for (let s = -0.55; s < 0.5; s += 0.28) G.planks.box(F, s, s + 0.26, y, y + 0.05, -0.2, len + 0.2, shade([1.1, 1, 0.85, 0], 0.8 + rnd(s, y) * 0.3), 0, false, s * 5); for (const s of [-0.55, 0.55]) { G.beams.beam(F.p(s, y - 0.06, 0), F.p(s, y - 0.06, len), 0.09, 0.12, t, y); G.beams.beam(F.p(s, y + 0.95, 0), F.p(s, y + 0.95, len), 0.07, 0.07, t, y); } G.beams.beam(F.p(0.56, y - 1.8, 0), F.p(0.56, y, 3.4), 0.07, 0.09, t, y); } }
  /** Wooden treadwheel crane. */
  private crane(x: number, y: number, z: number, ry: number) {
    const G = this.geo, F = frameAt(x, y, z, ry), t: Tint = [1.0, 0.86, 0.68, 0], B = (a: V3, b: V3, w: number, o = 0) => G.beams.beam(F.p(...a), F.p(...b), w, w, t, o); for (const [s, d] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) B([s, 0, d], [s * 0.35, 4.6, d * 0.35], 0.2, s); for (const h of [0.15, 1.6, 3.1]) { const k = 0.8 - h * 0.098; for (const q of [-1, 1]) { B([-k, h, q * k], [k, h, q * k], 0.14); B([q * k, h, -k], [q * k, h, k], 0.14); } }
    B([0, 0, 0], [0, 6.2, 0], 0.32); B([0, 5.2, -1.6], [0, 7.4, 5.4], 0.26); B([0, 2.4, 0], [0, 6.3, 2.2], 0.18); B([0, 6.2, 0], [0, 5.25, -1.5], 0.16); G.iron.tube([F.p(0, 5.2, -1.6), F.p(0, 6.5, 0), F.p(0, 7.35, 5.3)], 0.025, 6); G.iron.tube([F.p(0, 7.3, 5.25), F.p(0, 3.6, 5.25)], 0.022, 6); G.iron.lathe(F.p(0, 0, 5.25)[0], F.p(0, 0, 5.25)[2], [[0, y + 3.2], [0.12, y + 3.3], [0.12, y + 3.6], [0, y + 3.7]], 10); { const c = frameAt(...F.p(0, 0, 5.25), ry); crate(G.planks, c, -0.55, 0.55, 2.1, 3.0, -0.55, 0.55, 5); for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) G.cloth.tube([c.p(a, 3.0, b), c.p(0, 3.35, 0)], 0.016, 5, [1.5, 1.25, 0.9, 0]); }
  }

  // ---------- between the houses ----------
  private overhead() {
    const G = this.geo, { w: W, d: D } = this.w, wall = (x: number, z: number) => this.ch(x, z) === "#", flat = (x: number, z: number) => ".~ABg".includes(this.ch(x, z));
    // look for passages between two walls and span them
    for (const alongX of [true, false]) { const A = alongX ? D : W, B = alongX ? W : D, at = (a: number, b: number): [number, number] => alongX ? [b, a] : [a, b]; let last = -9;
      for (let a = 4; a < A - 4; a++) { if (a - last < 5) continue; for (let b = 1; b < B - 1; b++) { if (!wall(...at(a, b - 1)) || !flat(...at(a, b))) continue; let e = b; while (e < B && flat(...at(a, e))) e++; const L = e - b; if (L < 3 || L > 11 || !wall(...at(a, e)) || ![-1, 1].every((k) => wall(...at(a + k, b - 1)) && wall(...at(a + k, e)) && flat(...at(a + k, b)))) { b = e; continue; }
        const r = rnd(a, b), P = (s: number, y: number, d: number): V3 => alongX ? [b + s, y, a + 0.5 + d] : [a + 0.5 + d, y, b + s], h = Math.min(this.topAt(...at(a, b - 1)), this.topAt(...at(a, e))); last = a;
        if (L <= 6 && r < 0.3) { for (const d of [-0.5, 0.5]) G.beams.beam(P(-0.1, 4.25, d), P(L + 0.1, 4.25, d), 0.2, 0.24, [0.95, 0.82, 0.66, 0], a + d); for (let s = 0.3; s < L; s += 0.5) G.beams.beam(P(s, 4.42, -0.75), P(s, 4.42, 0.75), 0.1, 0.1, [0.9, 0.78, 0.62, 0], s); for (let i = 0; i < L * 16; i++) this.ivy.push([...P(rnd(i, a) * L, 4.35 + rnd(i, a, 2) * 0.35 - (rnd(i, a, 4) > 0.8 ? 0.35 : 0), (rnd(i, a, 3) - 0.5) * 1.6), rnd(i, 5) * 6, (rnd(i, 6) - 0.5) * 2.2, 0.4 + rnd(i, 7) * 0.3]); }
        else if (L <= 5 && r < 0.55) { const F: Frame = alongX ? frameAt(b, 0, a + 0.5) : frameAt(a + 0.5, 0, b, -Math.PI / 2), R = L / 2, y = 3.35, sc = 0.42; const n = 15, tt: Tint = [1.05, 1, 0.92, 0]; for (const q of [1, -1]) { const g: Frame = { p: (s, yy, d) => F.p(L / 2 + q * s, y + (yy) * sc, q * d), n: (s, yy, d) => F.n(q * s, yy / sc, q * d) }; G.stone.arch(g, 0, 0, R, 0.62, -0.35, 0.35, n, tt); } }
        else if (r < 0.86) { const y = Math.min(h - 0.6, 5.2), p: V3[] = []; for (let i = 0; i <= 18; i++) { const u = i / 18, q = P(L * u, y - Math.sin(u * Math.PI) * 0.5, (r - 0.7) * 4 * (u - 0.5)); p.push(q); if (i % 2 && i > 1) this.bulbs.push(q); } G.iron.tube(p, 0.009, 4); }
        else { const y = Math.min(h - 0.5, 4.7), p: V3[] = []; for (let i = 0; i <= 12; i++) p.push(P(L * i / 12, y - Math.sin(i / 12 * Math.PI) * 0.22, 0)); G.cloth.tube(p, 0.008, 4, [1.6, 1.5, 1.3, 0]); for (let s = 0.4; s < L - 0.7; s += 0.75 + rnd(s, a) * 0.3) { const w = 0.42 + rnd(s, a, 1) * 0.25, l = 0.6 + rnd(s, a, 2) * 0.5, y1 = y - Math.sin(s / L * Math.PI) * 0.22, c: Tint = [[1.6, 1.6, 1.55, 0], [1.35, 0.7, 0.55, 0], [0.75, 1.0, 1.35, 0], [1.5, 1.3, 0.85, 0]][Math.floor(rnd(s, a, 3) * 4)] as Tint, z = (alongX ? [0, 0, 1] : [1, 0, 0]) as V3; for (let v = 0; v < 4; v++) { const o = (k: number) => Math.sin(k * 1.4 + s) * 0.04 * k; G.cloth.quad(P(s, y1 - (v + 1) * l / 4, o(v + 1)), P(s + w, y1 - (v + 1) * l / 4, o(v + 1.4)), P(s + w, y1 - v * l / 4, o(v)), P(s, y1 - v * l / 4, o(v)), z, [s, -v, s + w, -v, s + w, 1 - v, s, 1 - v], c); } } }
        b = e; } } }
  }
  private leaves() {
    if (!this.ivy.length) return; const geo = new THREE.PlaneGeometry(1, 1), mat = new THREE.MeshStandardMaterial({ map: picture("ivy"), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, color: 0xe4e4d0 }), im = new THREE.InstancedMesh(geo, mat, this.ivy.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YXZ"), c = new THREE.Color();
    this.ivy.forEach(([x, y, z, ry, rx, s], i) => { im.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, (rnd(i) - 0.5) * 0.6)), new THREE.Vector3(s, s, s))); const k = 0.75 + rnd(i, 2) * 0.5; im.setColorAt(i, c.setRGB(k * (0.9 + rnd(i, 3) * 0.3), k, k * 0.85)); }); im.castShadow = im.receiveShadow = true; this.group.add(im);
  }
  private lights() { if (!this.bulbs.length) return; const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffd08a, emissiveIntensity: 1.1, roughness: 0.2 }), this.bulbs.length), m = new THREE.Matrix4(); this.bulbs.forEach((p, i) => im.setMatrixAt(i, m.makeTranslation(p[0], p[1] - 0.06, p[2]))); this.group.add(im); }

  // ---------- skyline ----------
  private skyline() {
    const G = this.geo, { w: W, d: D } = this.w, homes: [number, number, number, number, number][] = [];
    for (let i = 0, p = 0; p < 2 * (W + D) + 40; i++) for (const row of [0, 1]) { const w = 7 + rnd(i, row, 1) * 5; let q = p + row * 4; const o = 4 + row * 11 + rnd(i, row, 2) * 4, h = 8 + rnd(i, row, 3) * 4 + row * 2; let x: number, z: number; if (q < W + 20) { x = q - 10; z = -o; } else if ((q -= W + 20) < D) { x = W + o; z = q; } else if ((q -= D) < W + 20) { x = W + 10 - q; z = D + o; } else { q -= W + 20; x = -o; z = D - q; } homes.push([x, z, w, 6 + rnd(i, row, 4) * 4, h]); if (row) p += w * 0.92; }
    // taller houses behind the first row, where a block is thick enough
    for (let z = 6; z < D - 6; z += 5) for (let x = 6; x < W - 6; x += 5) { let ok = true; for (let dz = -5; dz <= 5 && ok; dz++) for (let dx = -5; dx <= 5 && ok; dx++) if (this.ch(x + dx, z + dz) !== "#") ok = false; if (ok && rnd(x, z) < 0.75) homes.push([x + 0.5, z + 0.5, 5.4, 5.4, 9 + rnd(x, z, 2) * 3.5]); }
    homes.forEach(([x, z, w, d, h], i) => this.home(x, z, w, d, h, i)); for (const [x, z, h, kind] of this.look.towers) this.tower(x, z, h, kind);
    // hazy hills on the horizon
    const cx = W / 2, cz = D / 2; for (const [R, H, c] of [[250, 17, 0x8fa39a], [330, 34, 0x9fb2bd]] as const) { const pos: number[] = [], idx: number[] = [], n = 96; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, h = H * (0.45 + 0.35 * Math.sin(a * 3 + R) + 0.2 * Math.sin(a * 7 + 1) + 0.1 * Math.sin(a * 17)); pos.push(cx + Math.cos(a) * R, -4, cz + Math.sin(a) * R, cx + Math.cos(a) * R, Math.max(1.5, h), cz + Math.sin(a) * R); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); this.group.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }))); }
    void G;
  }
  private home(x: number, z: number, w: number, d: number, h: number, i: number) {
    const G = this.geo, st = this.style(i * 13 + 5), t: Tint = [st.tint[0], st.tint[1], st.tint[2], st.tint[3] - 0.1], along = rnd(i, 3) < 0.5, b = 0, sand: Tint = [1.05, 1, 0.92, 0];
    const F = [frameAt(x, 0, z + d / 2), frameAt(x + w / 2, 0, z, Math.PI / 2), frameAt(x, 0, z - d / 2, Math.PI), frameAt(x - w / 2, 0, z, -Math.PI / 2)], rise = (along ? d : w) / 2 * PITCH;
    F.forEach((f, k) => { const L = (k % 2 ? d : w) / 2; G.wall.face(f, -L, L, b - 3, h, 0, t); if (k % 2 === (along ? 1 : 0)) { const a = G.wall.vert(f.p(-L, h, 0), f.n(0, 0, 1), -L, h, t); G.wall.vert(f.p(L, h, 0), f.n(0, 0, 1), L, h, t); G.wall.vert(f.p(0, h + rise, 0), f.n(0, 0, 1), 0, h + rise, t); G.wall.idx.push(a, a + 1, a + 2); } for (let s = -L + 1.3; s < L - 0.8; s += 2.3) for (let y = h - 1.9; y > 5; y -= 2.6) { G.glass.face(f, s - 0.38, s + 0.38, y, y + 1.15, 0.02); G.stone.box(f, s - 0.55, s + 0.55, y - 0.12, y, 0, 0.12, sand); G.stone.box(f, s - 0.5, s + 0.5, y + 1.15, y + 1.3, 0, 0.08, sand); for (const q of [-0.8, 0.44]) G.planks.box(f, s + q, s + q + 0.36, y, y + 1.15, 0, 0.05, st.wood); } });
    const c: Tint = [0.9 + rnd(i, 5) * 0.25, 0.92, 0.9, 0], R = along ? w : d, S = (along ? d : w) / 2, len = Math.hypot(S + 0.4, rise + 0.17); for (const k of along ? [0, 2] : [1, 3]) { const f = F[k], D2 = S, L = R / 2 + 0.3; G.roof.quad(f.p(-L, h - 0.12, 0.4), f.p(L, h - 0.12, 0.4), f.p(L, h + rise + 0.05, -D2), f.p(-L, h + rise + 0.05, -D2), f.n(0, 0.92, 0.39), [-L, 0, L, 0, L, len, -L, len], c); }
    if (rnd(i, 7) < 0.5) { const f = frameAt(x + w * 0.2, h, z + d * 0.1); G.wall.box(f, -0.35, 0.35, 0, rise + 1, -0.3, 0.3, t); G.stone.box(f, -0.42, 0.42, rise + 1, rise + 1.12, -0.37, 0.37, sand, 0.02); }
  }
  private tower(x: number, z: number, h: number, kind: "dome" | "bell") {
    const G = this.geo, sand: Tint = [1.08, 1.02, 0.94, 0], white: Tint = [1.2, 1.2, 1.16, -0.25];
    if (kind === "dome") { const r = 2.7; G.wall.lathe(x, z, [[r, 0], [r, h - 5]], 28, white); G.stone.lathe(x, z, [[r, h - 5.1], [r + 0.3, h - 5], [r + 0.3, h - 4.7], [r, h - 4.6]], 28, sand); G.wall.lathe(x, z, [[r * 0.86, h - 4.6], [r * 0.86, h - 2.6]], 28, white); const p: [number, number][] = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; p.push([Math.cos(a) * r * 0.92, h - 2.6 + Math.sin(a) * r * 1.05]); } G.wall.lathe(x, z, p, 28, white); G.iron.tube([[x, h + 0.2, z], [x, h + 1.7, z]], 0.06, 8); G.iron.lathe(x, z, [[0, h + 0.6], [0.2, h + 0.8], [0, h + 1]], 12);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, f = frameAt(x + Math.cos(a) * r * 0.87, 0, z + Math.sin(a) * r * 0.87, Math.PI / 2 - a); G.glass.face(f, -0.26, 0.26, h - 4.4, h - 3.4, 0.03); G.glass.fan(f, 0, h - 3.4, 0.26, 0.03, WHITE); G.stone.arch(f, 0, h - 3.4, 0.26, 0.14, 0, 0.09, 7, sand); } return; }
    const a = 2; const F = [0, 1, 2, 3].map((k) => { const an = k * Math.PI / 2; return frameAt(x + Math.sin(an) * a, 0, z + Math.cos(an) * a, an); }), t: Tint = [1.05, 0.93, 0.74, 0.1];
    for (const f of F) { G.wall.face(f, -a, a, 0, h, 0, t); for (const y of [h - 5.2, h - 0.35]) G.stone.box(f, -a - 0.18, a + 0.18, y, y + 0.35, 0, 0.18, sand, 0.05, true); for (const q of [-1, 1]) for (let y = 4; y < h - 0.4; y += 0.5) { const w = Math.round(y / 0.5) % 2 ? 0.62 : 0.4; G.stone.box(f, q < 0 ? -a - 0.04 : a - w, q < 0 ? -a + w : a + 0.04, y + 0.01, y + 0.49, -0.04, 0.05, sand, 0.02, false, y); } G.glass.face(f, -0.6, 0.6, h - 4.4, h - 2.3, 0.03); G.glass.fan(f, 0, h - 2.3, 0.6, 0.03, WHITE); G.stone.arch(f, 0, h - 2.3, 0.6, 0.28, 0, 0.14, 9, sand); for (const q of [-0.84, 0.6]) G.stone.box(f, q, q + 0.24, h - 4.4, h - 2.3, 0, 0.12, sand, 0.02); G.roof.quad(f.p(-a - 0.35, h, 0.35), f.p(a + 0.35, h, 0.35), f.p(0, h + 2.3, -a), f.p(0, h + 2.3, -a), f.n(0, 0.72, 0.69), [-2, 0, 2, 0, 0, 3, 0, 3], [1, 0.95, 0.9, 0]); }
    G.iron.tube([[x, h + 2.2, z], [x, h + 3.8, z]], 0.05, 6); G.iron.box(frameAt(x, h + 3.2, z), -0.4, 0.4, -0.04, 0.04, -0.03, 0.03);
  }

  /** Remove everything this map added to the scene and free its GPU memory (loaded models and scans stay). */
  dispose() {
    this.scene.remove(this.group, this.hemi, this.sun, this.sun.target); this.sun.shadow.map?.dispose(); this.sun.dispose(); this.occ.dispose(); this.waterNorm.dispose();
    const mats = new Set<THREE.Material>(); this.group.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if ((m as THREE.InstancedMesh).isInstancedMesh) (m as THREE.InstancedMesh).dispose(); if (m.userData.shared) return; m.geometry.dispose(); mats.add(m.material as THREE.Material); });
    for (const k of mats) { const t = (k as THREE.MeshStandardMaterial).map; if (t?.userData.own) t.dispose(); k.dispose(); }
  }
  private drawMinimap() {
    const w = this.w, c = document.createElement("canvas"), S = 3; c.width = w.w * S; c.height = w.d * S; const x = c.getContext("2d")!;
    for (let z = 0; z < w.d; z++) for (let i = 0; i < w.w; i++) { const cell = w.m.cells[z * w.w + i]; x.fillStyle = cell.ch === "#" ? "rgba(0,0,0,0)" : cell.ch === "b" ? "#173840" : cell.ch === "~" ? "#21505a" : cell.ch === "A" || cell.ch === "B" ? "#5c4f22" : cell.top > 1.2 ? "#3b4a50" : cell.top > 0.3 ? "#54666c" : "#7d9096"; x.fillRect(i * S, z * S, S, S); }
    // buildings, floors above and cover come from the solids: walls bright, upper storeys lighter than the ground
    if (w.m.style === "solids") for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
      const X = (i + 0.5) / S, Z = (j + 0.5) / S, cell = w.cell(X, Z), y = Math.min(0, cell.top); let k = ""; if (cell.ch === "x") k = "#22343a";
      for (const s of w.bodies(X | 0, Z | 0)) if (!s.only && X > s.x0 && X < s.x1 && Z > s.z0 && Z < s.z1 && s.look !== "none") { const deep = s.y1 <= y + 0.05; if (deep) continue; if (s.y0 <= y + 0.3 && s.y1 > y + 1.7 && !s.rise) k = s.x1 - s.x0 < 0.5 || s.z1 - s.z0 < 0.5 ? "#dfe6df" : s.mat === "wood" || s.mat === "metal" ? "#4c5a52" : "#22343a"; else if (!k && s.y0 <= y + 0.3 && !s.rise && s.y1 > y + 0.4) k = "#5d6b62"; else if (!k && s.rise && s.y1 <= 3.3 && s.y0 < 1) k = Math.floor((s.rise.ax === "x" ? X : Z) * 1.5) % 2 ? "#a7b4b2" : "#8a999a"; else if (!k && s.y0 > 2.4 && s.y1 < 3.3 && s.look === "grate") k = "#93a2a3"; }
      if (k) { x.fillStyle = k; x.fillRect(i, j, 1, 1); }
    }
    x.fillStyle = "#f2c230"; x.font = "bold 22px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; for (const s of w.m.sites) x.fillText(s.id, s.center.x * S, s.center.z * S); return c;
  }
  update(t: number, flood: number) {
    this.waterNorm.offset.set(t * 0.012, t * 0.02);
    for (const f of this.floats) { f.o.position.y = f.y + Math.sin(t * 0.7) * 0.05; f.o.rotation.x = Math.sin(t * 0.55) * 0.012 * f.k; }
    for (const f of this.floodMeshes) { f.visible = flood > -8; f.position.y = flood; }
  }
}
