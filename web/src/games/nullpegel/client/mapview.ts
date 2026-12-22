// Builds the visible world of „Siel" from the height field: merged boxes per material (world-space UVs), props, lights,
// sky, water. Collision stays in the simulation – this is only what you see.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { World } from "../sim/map";
import { concrete, container, grating, signTex, siteDecal, waterNormal, wetGround, wood } from "./textures";
import { enrich, occlusionTexture } from "./surface";
import { bake, barrel, boat, bollard, crane, lamp, lighthouse, pump, windTurbine } from "./models";

/** Axis-aligned box with world-space UVs (1 texture repeat = `tile` metres). */
function boxGeo(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile: number, faces = 0b111111) {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[], n: number[], ua: number[], ub: number[], uc: number[], ud: number[]) => { for (const [p, u] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]] as const) { pos.push(...p); nor.push(...n); uv.push(u[0] / tile, u[1] / tile); } };
  if (faces & 1) quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [x0, z1], [x1, z1], [x1, z0], [x0, z0]); // top
  if (faces & 2) quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [z1, y0], [z0, y0], [z0, y1], [z1, y1]); // +x
  if (faces & 4) quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [z0, y0], [z1, y0], [z1, y1], [z0, y1]); // -x
  if (faces & 8) quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [x0, y0], [x1, y0], [x1, y1], [x0, y1]); // +z
  if (faces & 16) quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [x1, y0], [x0, y0], [x0, y1], [x1, y1]); // -z
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return g;
}
/** Greedy rectangles of equal cells. */
function rects(w: World, pred: (ch: string) => boolean) {
  const W = w.w, D = w.d, used = new Uint8Array(W * D), out: { x0: number; z0: number; x1: number; z1: number; ch: string; top: number }[] = [];
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const i = z * W + x, c = w.m.cells[i]; if (used[i] || !pred(c.ch)) continue;
    let x1 = x + 1; while (x1 < W && !used[z * W + x1] && w.m.cells[z * W + x1].ch === c.ch) x1++;
    let z1 = z + 1; outer: while (z1 < D) { for (let k = x; k < x1; k++) if (used[z1 * W + k] || w.m.cells[z1 * W + k].ch !== c.ch) break outer; z1++; }
    for (let zz = z; zz < z1; zz++) for (let k = x; k < x1; k++) used[zz * W + k] = 1;
    out.push({ x0: x, z0: z, x1, z1, ch: c.ch, top: c.top });
  }
  return out;
}
const pbrMat = (p: { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture }, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ map: p.map, normalMap: p.normalMap, roughnessMap: p.roughnessMap, roughness: 1, metalness: 0, ...extra });

export class MapView {
  group = new THREE.Group(); water: THREE.Mesh[] = []; floodMeshes: THREE.Mesh[] = []; animated: THREE.Object3D[] = []; lamps: THREE.PointLight[] = []; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; boatObj: THREE.Object3D | null = null;
  waterNorm: THREE.Texture; minimap: HTMLCanvasElement;
  constructor(private w: World, scene: THREE.Scene, quality: number) {
    const g = this.group; scene.add(g);
    const solid = (ch: string, tile: number, mat: THREE.Material, y0 = -0.4, top?: number, cast = true) => {
      const geos = rects(w, (c) => c === ch).map((r) => boxGeo(r.x0, y0, r.z0, r.x1, top ?? r.top, r.z1, tile));
      if (!geos.length) return; const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = cast; m.receiveShadow = true; g.add(m);
    };
    const occ = occlusionTexture(w), rich = (m: THREE.MeshStandardMaterial, k: "wall" | "ground" | "prop") => enrich(m, k, occ, w);
    const wall = rich(pbrMat(concrete([150, 154, 152])), "wall"), wallDark = pbrMat(concrete([104, 112, 116]));
    const ground = rich(pbrMat(wetGround()), "ground");
    // walls: tall concrete, with a darker band near the ground (wet)
    solid("#", 4, wall, -0.4, undefined, true);
    for (const ch of [".", "A", "B", "L", "g"]) solid(ch, 6, ground, -0.4, 0, false);
    solid("~", 4, wallDark, -1.2, undefined, false);
    solid("b", 4, wallDark, -2.2, undefined, false);
    solid("c", 2, rich(pbrMat(wood(false)), "prop"));
    solid("W", 2.5, rich(pbrMat(wood(true)), "prop"));
    solid("h", 2, pbrMat(grating(), { metalness: 0.35 }));
    solid("s", 2, pbrMat(grating(), { metalness: 0.35 }));
    // containers in three colours
    const conts = rects(w, (c) => c === "C"), cols: [number, number, number][] = [[150, 52, 36], [20, 92, 100], [196, 160, 70]];
    cols.forEach((col, k) => { const geos = conts.filter((_, i) => i % 3 === k).map((r) => boxGeo(r.x0 + 0.04, 0, r.z0 + 0.04, r.x1 - 0.04, r.top, r.z1 - 0.04, 2.6)); if (geos.length) { const m = new THREE.Mesh(mergeGeometries(geos), rich(pbrMat(container(col), { metalness: 0.4 }), "prop")); m.castShadow = m.receiveShadow = true; g.add(m); } });
    // wall caps (darker coping) for a cleaner silhouette
    const caps = rects(w, (c) => c === "#").map((r) => boxGeo(r.x0 - 0.06, r.top, r.z0 - 0.06, r.x1 + 0.06, r.top + 0.18, r.z1 + 0.06, 2, 0b11111));
    const cap = new THREE.Mesh(mergeGeometries(caps), new THREE.MeshStandardMaterial({ color: 0x3c464c, roughness: 0.6 })); cap.castShadow = true; g.add(cap);
    this.dressWalls(wall);
    // barrels and pumps instead of boxes
    for (const r of rects(w, (c) => c === "o")) for (let z = r.z0; z < r.z1; z++) for (let x = r.x0; x < r.x1; x++) { const b = barrel([0x1f5d66, 0x8a3422, 0xc9a13a][(x + z) % 3]); b.position.set(x + 0.5, 0, z + 0.5); g.add(bake(b)); }
    for (const r of rects(w, (c) => c === "P")) { const p = pump(); p.position.set((r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2); g.add(p); const wh = p.getObjectByName("wheel"); if (wh) this.animated.push(wh); }
    // railings around the harbour basin (movement-only collision)
    const railMat = new THREE.MeshStandardMaterial({ color: 0xd9a21e, roughness: 0.5, metalness: 0.5 }), railGeos: THREE.BufferGeometry[] = [];
    for (const r of rects(w, (c) => c === "w")) {
      const horiz = r.x1 - r.x0 > r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
      const L = horiz ? r.x1 - r.x0 : r.z1 - r.z0;
      for (const y of [0.55, 1.05]) railGeos.push(horiz ? boxGeo(r.x0, y, cz - 0.03, r.x1, y + 0.06, cz + 0.03, 1) : boxGeo(cx - 0.03, y, r.z0, cx + 0.03, y + 0.06, r.z1, 1));
      for (let s = 0; s <= L; s += 2) { const px = horiz ? r.x0 + s : cx, pz = horiz ? cz : r.z0 + s; railGeos.push(boxGeo(px - 0.04, 0, pz - 0.04, px + 0.04, 1.1, pz + 0.04, 1)); }
      const base = horiz ? boxGeo(r.x0, -1.2, r.z0, r.x1, 0, r.z1, 3) : boxGeo(r.x0, -1.2, r.z0, r.x1, 0, r.z1, 3); const bm = new THREE.Mesh(base, ground); bm.receiveShadow = true; g.add(bm);
    }
    if (railGeos.length) { const rm = new THREE.Mesh(mergeGeometries(railGeos), railMat); rm.castShadow = true; g.add(rm); }
    // ladder at B
    for (const l of w.m.ladders) { const lg: THREE.BufferGeometry[] = []; for (const sx of [0.15, 0.85]) lg.push(boxGeo(l.x + sx - 0.03, 0, l.z + 0.02, l.x + sx + 0.03, l.top + 0.9, l.z + 0.08, 1)); for (let y = 0.3; y < l.top + 0.8; y += 0.3) lg.push(boxGeo(l.x + 0.15, y, l.z + 0.03, l.x + 0.85, y + 0.04, l.z + 0.07, 1)); const lm = new THREE.Mesh(mergeGeometries(lg), new THREE.MeshStandardMaterial({ color: 0xd9a21e, metalness: 0.6, roughness: 0.4 })); lm.castShadow = true; g.add(lm); }
    // water: harbour basin + flood channels (rise during the flood)
    this.waterNorm = waterNormal(); this.waterNorm.repeat.set(6, 6);
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x1c3a44, roughness: 0.06, metalness: 0.1, normalMap: this.waterNorm, normalScale: new THREE.Vector2(0.45, 0.45), transparent: true, opacity: 0.88, envMapIntensity: 1.6 });
    const basin = new THREE.Mesh(new THREE.PlaneGeometry(16, 44), waterMat); basin.rotation.x = -Math.PI / 2; basin.position.set(19, -0.75, 62); basin.receiveShadow = true; g.add(basin); this.water.push(basin);
    for (const r of w.m.flood) { const f = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), waterMat.clone()); f.rotation.x = -Math.PI / 2; f.position.set((r.x0 + r.x1) / 2, -9, (r.z0 + r.z1) / 2); f.visible = false; g.add(f); this.floodMeshes.push(f); }
    // flood marks on the channel walls (painted level gauge – the "Pegel")
    const gaugeTex = signTex("PEGEL ▲", "#f2c230", "#14333a");
    for (const [x, z] of [[66.02, 60], [71.98, 74]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshStandardMaterial({ map: gaugeTex })); s.position.set(x, 0.9, z); s.rotation.y = x < 70 ? Math.PI / 2 : -Math.PI / 2; g.add(s); }
    // site markings
    for (const s of w.m.sites) { const d = new THREE.Mesh(new THREE.PlaneGeometry(s.rect.x1 - s.rect.x0, s.rect.z1 - s.rect.z0), new THREE.MeshStandardMaterial({ map: siteDecal(s.id), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })); d.rotation.x = -Math.PI / 2; d.position.set((s.rect.x0 + s.rect.x1) / 2, 0.01, (s.rect.z0 + s.rect.z1) / 2); d.receiveShadow = true; g.add(d); }
    // area signs on walls (landmarks + names)
    const signs: [string, number, number, number][] = [["PUMPENHALLE A", 16, 11.98, 0], ["TROCKENDOCK B", 62, 11.98, 0], ["SCHLEUSENHAUS", 40, 29.98, 0], ["KAIMAUER", 2.02, 60, Math.PI / 2], ["SPÜLKANAL", 65.98, 82, -Math.PI / 2], ["GASSE", 37.98, 76, -Math.PI / 2], ["UNTERFÜHRUNG", 54, 44.02, Math.PI], ["PIER", 20, 35.98, 0]];
    for (const [t, x, z, ry] of signs) { const s = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshStandardMaterial({ map: signTex(t), roughness: 0.5, emissive: 0x111111 })); s.position.set(x, 3.4, z); s.rotation.y = ry === 0 ? 0 : ry; if (ry === 0 && z > 11 && z < 12) s.rotation.y = 0; g.add(s); }
    // lamps (with a light budget by quality)
    const lampSpots: [number, number, number][] = [[16, 12.1, 0], [62, 12.1, 0], [40, 30.1, 0], [2.1, 50, Math.PI / 2], [2.1, 75, Math.PI / 2], [65.9, 60, -Math.PI / 2], [40, 52.1, 0], [28, 3.1, 0], [52, 3.1, 0], [40, 94.1, 0]];
    const maxLights = quality >= 3 ? 10 : quality === 2 ? 7 : quality === 1 ? 4 : 2;
    lampSpots.forEach(([x, z, ry], i) => {
      const l = lamp(); l.position.set(x, 4.2, z); l.rotation.y = ry; g.add(l);
      if (i < maxLights) { const pl = new THREE.PointLight(0xffc37a, 9, 16, 1.6); const fx = x + Math.sin(ry) * 0.5 * (ry ? 1 : 0), fz = z + (ry ? 0 : 0.5); pl.position.set(ry ? x + (ry > 0 ? 0.5 : -0.5) : fx, 4.0, fz); g.add(pl); this.lamps.push(pl); }
    });
    // bollards along the quay
    for (let z = 44; z < 84; z += 8) { const b = bollard(); b.position.set(10.4, 0, z); g.add(b); }
    // landmarks: boat in the basin, crane at B, lighthouse and wind turbines on the horizon
    const bt = boat(); bt.position.set(19, -1.2, 58); bt.rotation.y = 0.05; g.add(bt); this.boatObj = bt;
    const cr = crane(); cr.position.set(74.5, 2.6, 20.5); g.add(cr); const jib = cr.getObjectByName("jib"); if (jib) { jib.rotation.y = 0.9; }
    const lh = lighthouse(); lh.position.set(-24, 0, 70); g.add(lh); const bc = lh.getObjectByName("beacon"); if (bc) this.animated.push(bc);
    for (const [x, z] of [[-60, 20], [-80, 60], [-70, 110], [130, 40], [140, 90]]) { const t = windTurbine(); t.position.set(x, 0, z); g.add(t); const r = t.getObjectByName("rotor"); if (r) this.animated.push(r); }
    // outer dyke so the horizon is not empty
    const dyke = new THREE.Mesh(new THREE.CylinderGeometry(260, 300, 6, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0x3b4a3c, roughness: 1, side: THREE.BackSide })); dyke.position.set(40, 0, 52); g.add(dyke);
    const sea = new THREE.Mesh(new THREE.CircleGeometry(300, 48), new THREE.MeshStandardMaterial({ color: 0x24404a, roughness: 0.15, metalness: 0.2, normalMap: this.waterNorm, normalScale: new THREE.Vector2(0.3, 0.3) })); sea.rotation.x = -Math.PI / 2; sea.position.set(40, -2.5, 52); g.add(sea);
    // light: evening after rain – low warm sun, cool sky
    this.hemi = new THREE.HemisphereLight(0x9db4c4, 0x2b3236, 1.35); scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffb37a, 3.0); this.sun.position.set(-60, 38, 20); this.sun.target.position.set(40, 0, 52); scene.add(this.sun); scene.add(this.sun.target);
    this.sun.castShadow = quality > 0; const sc = this.sun.shadow.camera as THREE.OrthographicCamera; sc.left = -75; sc.right = 75; sc.top = 75; sc.bottom = -75; sc.near = 1; sc.far = 220;
    this.sun.shadow.mapSize.set(quality >= 2 ? 4096 : 2048, quality >= 2 ? 4096 : 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.04;
    this.minimap = this.drawMinimap();
  }
  /** Pilasters, pipes, cable trays and lit windows along the wall faces (visual only, a few merged meshes). */
  private dressWalls(wallMat: THREE.Material) {
    const w = this.w, pil: THREE.BufferGeometry[] = [], pipe: THREE.BufferGeometry[] = [], frame: THREE.BufferGeometry[] = [], glow: THREE.BufferGeometry[] = [], dark: THREE.BufferGeometry[] = [];
    const open = (x: number, z: number) => x >= 0 && z >= 0 && x < w.w && z < w.d && w.m.cells[z * w.w + x].ch !== "#" && w.m.cells[z * w.w + x].top < 0.5;
    const solidAt = (x: number, z: number) => x >= 0 && z >= 0 && x < w.w && z < w.d && w.m.cells[z * w.w + x].ch === "#";
    const signs: [number, number][] = [[16, 12], [62, 12], [40, 30], [2, 60], [66, 82], [38, 76], [54, 44], [20, 36], [2, 50], [2, 75], [66, 60], [40, 52], [28, 3], [52, 3], [40, 94]];
    let n = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const A = dx ? w.w : w.d, B = dx ? w.d : w.w; // A: across the face, B: along it
      for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) {
        const at = (k: number) => dx ? solidAt(a, k) && open(a + dx, k) : solidAt(k, a) && open(k, a + dz);
        if (!at(b)) continue; let e = b; while (e < B && at(e)) e++;
        const L = e - b, dir = dx || dz, f = dir > 0 ? a + 1 : a, H = dx ? w.m.cells[b * w.w + a].top : w.m.cells[a * w.w + b].top; n++;
        // box in face coordinates: along [s0,s1], height [y0,y1], sticking out d metres
        const bx = (s0: number, s1: number, y0: number, y1: number, d: number, o = 0) => { const p0 = Math.min(f + dir * o, f + dir * (o + d)), p1 = Math.max(f + dir * o, f + dir * (o + d)); return dx ? boxGeo(p0, y0, s0, p1, y1, s1, 4) : boxGeo(s0, y0, p0, s1, y1, p1, 4); };
        const nearSign = (s: number, r: number) => signs.some(([sx, sz]) => dx ? Math.abs(sx - f) < 0.6 && Math.abs(sz - s) < r : Math.abs(sz - f) < 0.6 && Math.abs(sx - s) < r);
        if (L >= 4) {
          const cnt = Math.max(1, Math.round(L / 6)), st = L / cnt;
          for (let k = 0; k <= cnt; k++) { const s = Math.min(e - 0.3, Math.max(b + 0.3, b + k * st)); if (!nearSign(s, 2.1)) { pil.push(bx(s - 0.3, s + 0.3, -0.1, H, 0.1)); dark.push(bx(s - 0.36, s + 0.36, H - 0.32, H - 0.1, 0.15)); } }
          for (let k = 0; k < cnt; k++) { const s = b + (k + 0.5) * st; if (st < 3.4 || H < 3.9 || nearSign(s, 2.9)) continue; const kind = (n * 7 + k * 3) % 4;
            if (kind === 0) { const y = H - 1.5; frame.push(bx(s - 0.85, s + 0.85, y, y + 0.75, 0.07)); for (const i of [-1, 0, 1]) (((n + k + i) % 3) ? glow : dark).push(bx(s + i * 0.54 - 0.22, s + i * 0.54 + 0.22, y + 0.1, y + 0.65, 0.02, 0.07)); }
            else if (kind === 1) { const y = 2.1; frame.push(bx(s - 0.5, s + 0.5, y, y + 0.7, 0.08)); for (let i = 0; i < 5; i++) dark.push(bx(s - 0.42, s + 0.42, y + 0.08 + i * 0.12, y + 0.14 + i * 0.12, 0.02, 0.08)); }
            else if (kind === 2) { frame.push(bx(s - 0.28, s + 0.28, 1.5, 2.25, 0.16)); dark.push(bx(s - 0.02, s + 0.02, 2.25, H - 0.3, 0.05)); } }
        }
        if (L >= 8 && n % 2) for (const [y, r] of [[2.72, 0.07], [2.52, 0.045]] as const) { const c = new THREE.CylinderGeometry(r, r, L, 10); if (dx) c.rotateX(Math.PI / 2); else c.rotateZ(Math.PI / 2); const o = f + dir * 0.18; c.translate(dx ? o : b + L / 2, y, dx ? b + L / 2 : o); pipe.push(c.toNonIndexed()); for (let s = b + 1.5; s < e; s += 3) frame.push(bx(s - 0.05, s + 0.05, y - r - 0.03, y + r + 0.03, 0.27)); }
        b = e;
      }
    }
    const add = (geos: THREE.BufferGeometry[], m: THREE.Material, cast = true) => { if (!geos.length) return; const o = new THREE.Mesh(mergeGeometries(geos), m); o.castShadow = cast; o.receiveShadow = true; this.group.add(o); };
    add(pil, wallMat); add(pipe, new THREE.MeshStandardMaterial({ color: 0x9a5a34, roughness: 0.45, metalness: 0.6 })); add(frame, new THREE.MeshStandardMaterial({ color: 0x4d5a60, roughness: 0.5, metalness: 0.5 }), false);
    add(dark, new THREE.MeshStandardMaterial({ color: 0x20282c, roughness: 0.5, metalness: 0.4 }), false); add(glow, new THREE.MeshStandardMaterial({ color: 0xffc36b, emissive: 0xffa53a, emissiveIntensity: 1.5, roughness: 0.4 }), false);
  }
  private drawMinimap() {
    const w = this.w, c = document.createElement("canvas"), S = 3; c.width = w.w * S; c.height = w.d * S; const x = c.getContext("2d")!;
    for (let z = 0; z < w.d; z++) for (let i = 0; i < w.w; i++) {
      const cell = w.m.cells[z * w.w + i];
      x.fillStyle = cell.ch === "#" ? "rgba(0,0,0,0)" : cell.ch === "b" ? "#173840" : cell.ch === "~" ? "#21505a" : cell.ch === "A" || cell.ch === "B" ? "#5c4f22" : cell.top > 1.2 ? "#3b4a50" : cell.top > 0.3 ? "#54666c" : "#7d9096";
      x.fillRect(i * S, z * S, S, S);
    }
    x.fillStyle = "#f2c230"; x.font = "bold 22px Arial"; x.textAlign = "center"; x.textBaseline = "middle";
    for (const s of w.m.sites) x.fillText(s.id, s.center.x * S, s.center.z * S);
    return c;
  }
  update(t: number, flood: number) {
    this.waterNorm.offset.set(t * 0.012, t * 0.02);
    for (const o of this.animated) { if (o.name === "rotor") o.rotation.z = t * 0.6; else if (o.name === "wheel") o.rotation.z = t * 1.4; else if (o.name === "beacon") (o as THREE.Mesh).scale.setScalar(0.85 + 0.25 * Math.max(0, Math.sin(t * 2))); }
    if (this.boatObj) { this.boatObj.position.y = -1.25 + Math.sin(t * 0.9) * 0.06; this.boatObj.rotation.z = Math.sin(t * 0.7) * 0.025; }
    for (const f of this.floodMeshes) { f.visible = flood > -2; f.position.y = flood; }
    for (let i = 0; i < this.lamps.length; i++) this.lamps[i].intensity = 9 * (0.94 + Math.sin(t * 13 + i * 7) * 0.02 + (Math.sin(t * 0.7 + i) > 0.995 ? -0.5 : 0));
  }
}
