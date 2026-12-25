// Puts the visible world of a map together: the drawn solids (village.ts, yard.ts), water, materials, light and the radar picture.
// Collision stays in the simulation – this is only what you see.
import * as THREE from "three";
import type { World } from "../sim/map";
import { model } from "./assets";
import { LOOKS } from "./looks";
import type { Look } from "./looks";
import { occlusionTexture, surf } from "./surface";
import { Moving } from "./moving";
import { buildVillage } from "./village";
import { buildQuarter } from "./quarter";
import { buildYard } from "./yard";
import { buildCoke } from "./coke";
import { buildFrost } from "./frost";
import { buildDepot } from "./depot";
import { buildFerry } from "./ferry";
import { buildStorm } from "./arenas";
import { buildResort } from "./resort";
import { buildIsland } from "./island";
import { buildRig } from "./rig";
import { Rain, flame, stormSea } from "./storm";
import { waterNormal } from "./textures";
import { Geo, Stamps } from "./town";
import type { V3 } from "./town";

type Mats = "stone" | "roof" | "planks" | "beams" | "cloth" | "metal" | "iron" | "glass" | "trim" | "tiles" | "boards" | "brick" | "brick2" | "thatch" | "concrete" | "klinker" | "grass" | "floor" | "paint" | "steel" | "glow" | "sand" | "snow";

/** All of the town that throws a shadow as one mesh: a single draw call into the shadow map, nothing in the picture itself. */
function shadowOnly(parts: Geo[]) {
  const g = new THREE.BufferGeometry(), n = parts.reduce((a, p) => a + p.pos.length, 0), pos = new Float32Array(n), idx = new Uint32Array(parts.reduce((a, p) => a + p.idx.length, 0)); let v = 0, i = 0;
  for (const p of parts) { pos.set(p.pos, v); for (const k of p.idx) idx[i++] = k + v / 3; v += p.pos.length; }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.castShadow = true; m.frustumCulled = false; m.onBeforeShadow = () => g.setDrawRange(0, Infinity); m.onAfterShadow = () => g.setDrawRange(0, 0); return m;
}
export class MapView {
  group = new THREE.Group(); floodMeshes: THREE.Mesh[] = []; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; look: Look; minimap: HTMLCanvasElement; /** The same for the upper deck. */ minimapUp: HTMLCanvasElement | null = null;
  private rain: Rain | null = null; private seaTime: { value: number } | null = null; private hemi0 = 1;
  /** Doors, panes and light things. */ moving: Moving;
  private waterNorm: THREE.Texture; private occ: THREE.Texture; private floats: { o: THREE.Object3D; y: number; k: number }[] = []; private stamps = new Stamps(); private ticks: ((t: number) => void)[] = []; private pictures: THREE.Mesh[] = []; private bulbs: V3[] = [];
  constructor(private w: World, private scene: THREE.Scene, quality: number) {
    const g = this.group, look = this.look = LOOKS[w.m.id], cx = w.w / 2, cz = w.d / 2, dim: [number, number] = [w.w, w.d]; scene.add(g);
    const occ = this.occ = occlusionTexture(w), trim = new Geo(2.2), G: Record<Mats, Geo> = { trim, tiles: new Geo(4.2), boards: new Geo(1.8), stone: new Geo(2.2, trim), roof: new Geo(4.2), planks: new Geo(1.8), beams: new Geo(1.6), cloth: new Geo(1.1), metal: new Geo(1.4), iron: new Geo(1), glass: new Geo(1), brick: new Geo(2.6), brick2: new Geo(1.5), thatch: new Geo(2.6), concrete: new Geo(3), klinker: new Geo(2), grass: new Geo(4), floor: new Geo(3.4), paint: new Geo(1.8), steel: new Geo(1), glow: new Geo(1), sand: new Geo(3), snow: new Geo(2.6) };
    ({ siel: buildVillage, kurhaus: buildResort, sturm: buildStorm, faehre: buildFerry, werft: buildYard, speicher: buildQuarter, plattform: buildRig, leuchtfeuer: buildIsland, zeche: buildCoke, winterhafen: buildFrost, seilerhof: buildVillage, containerhof: buildDepot, eismarkt: buildFrost, maschinenraum: buildDepot, uebungsplatz: buildDepot })[w.m.id]({ w, geo: G, look, stamps: this.stamps, pictures: this.pictures, group: g, bulbs: this.bulbs, ticks: this.ticks });
    // water: harbour basin + flood channels (rise during the flood)
    this.waterNorm = waterNormal(); this.waterNorm.repeat.set(6, 6);
    const waterMat = new THREE.MeshStandardMaterial({ color: look.water ?? 0x1d4a4c, roughness: 0.05, metalness: 0.1, normalMap: this.waterNorm, normalScale: new THREE.Vector2(0.4, 0.4), transparent: true, opacity: look.water ? 0.8 : 0.86, envMapIntensity: look.water ? 0.8 : 1.5 });
    for (const r of w.m.pools ?? []) { const X = r.x1 - r.x0, Z = r.z1 - r.z0, p = new THREE.Mesh(new THREE.PlaneGeometry(X, Z), waterMat), uv = p.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * X / 24, uv.getY(i) * Z / 24); p.rotation.x = -Math.PI / 2; p.position.set((r.x0 + r.x1) / 2, r.y, (r.z0 + r.z1) / 2); p.receiveShadow = true; g.add(p); }
    if (w.m.id === "siel") { const s = model("ship").clone(); s.traverse((o) => { o.castShadow = o.receiveShadow = true; o.userData.shared = true; }); g.add(s); s.position.set(19, -2.5, 61); s.rotation.y = Math.PI / 2; this.floats.push({ o: s, y: -2.5, k: 1 }); }
    for (const r of w.m.flood) { const f = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), waterMat.clone()); f.rotation.x = -Math.PI / 2; f.position.set((r.x0 + r.x1) / 2, -9, (r.z0 + r.z1) / 2); f.visible = false; g.add(f); this.floodMeshes.push(f); }
    if (look.storm) { const s = stormSea(look, cx, cz, this.waterNorm); this.waterNorm.repeat.set(40, 40); this.seaTime = s.time; g.add(s.o); if (look.storm.flame) g.add(flame(look.storm.flame, s.time)); if (quality > 0) { this.rain = new Rain(w, quality >= 2 ? 2600 : 1200); g.add(this.rain.o); } }
    else { const dry = look.dry; let shape: THREE.BufferGeometry = new THREE.CircleGeometry(420, 48); if (dry) { const s = new THREE.Shape(new THREE.Path().absarc(0, 0, 420, 0, Math.PI * 2).getPoints(48)); const [x0, z0, x1, z1] = [dry[0] - cx, cz - dry[1], dry[2] - cx, cz - dry[3]]; s.holes.push(new THREE.Path([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([a, b]) => new THREE.Vector2(a, b)))); shape = new THREE.ShapeGeometry(s); const u = shape.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 60, u.getY(i) / 60); }
      const sea = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color: look.seaColor ?? 0x2f5f72, roughness: 0.2, metalness: 0.1, normalMap: this.waterNorm, normalScale: new THREE.Vector2(0.3, 0.3) })); sea.rotation.x = -Math.PI / 2; sea.position.set(cx, look.seaLevel ?? -3.2, cz); g.add(sea); }
    if (look.snowing && quality > 0) { this.rain = new Rain(w, quality >= 2 ? 1800 : 900, true); g.add(this.rain.o); }
    // one mesh per material
    const stone = surf("stone", { occ, dim }), roof = surf("roof", { side: THREE.DoubleSide }), planks = surf("planks");
    const mats: Record<Mats, THREE.Material> = { trim: stone, tiles: roof, boards: planks,
      stone, roof, planks, beams: surf("beams"), cloth: surf("cloth", { side: THREE.DoubleSide, bump: 0.7 }), metal: surf("metal", { metalness: 0.35 }),
      iron: new THREE.MeshStandardMaterial({ color: 0x24211f, roughness: 0.55, metalness: 0.7 }), glass: new THREE.MeshStandardMaterial({ color: 0x17222a, roughness: 0.08, metalness: 0.25, envMapIntensity: 1.1 }),
      paint: surf("planks", { kind: "paint", bump: 0.6 }), brick: surf("brick", { kind: "brick", occ, dim, bump: 1.2 }), brick2: surf("brick2", { kind: "brick", occ, dim, bump: 1.1 }), thatch: surf("thatch", { bump: 1.4 }), concrete: surf("concrete", { occ, dim }), klinker: surf("klinker", { kind: "ground", second: "gravel", occ, dim }), sand: surf("sand", { kind: "dune", second: "grass", occ, dim }), snow: surf("sand", { kind: "snow", occ, dim }), grass: surf("grass", { kind: "ground", second: "gravel", occ, dim }), floor: surf("concrete", w.m.id === "werft" || w.m.id === "containerhof" || w.m.id === "maschinenraum" ? { kind: "wet", occ, dim } : { kind: "ground", second: "gravel", occ, dim }),
      steel: surf("metal", { kind: "steel", occ, dim, metalness: 0.18, side: THREE.DoubleSide }), glow: new THREE.MeshStandardMaterial({ color: 0x9fb2ba, emissive: 0xdcebf2, emissiveIntensity: 0.85, roughness: 0.4 }),
    };
    (mats.glow as THREE.MeshStandardMaterial).onBeforeCompile = (s) => { // lamps in the colour of their tint
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 tint; varying vec3 vLamp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLamp = tint.rgb;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLamp;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= vLamp; diffuseColor.rgb *= vLamp;"); };
    // drawn in blocks, so that only what the camera sees costs anything
    const cast: Geo[] = []; for (const k of Object.keys(G) as Mats[]) if (!G[k].empty) { if (!["klinker", "floor", "glass", "trim", "tiles", "boards", "paint", "glow", "sand"].includes(k)) cast.push(G[k]); for (const part of G[k].chunks(24)) { const m = new THREE.Mesh(part, mats[k]); m.receiveShadow = true; g.add(m); } }
    g.add(shadowOnly(cast));
    this.stamps.build(g, model); this.lights(); this.moving = new Moving(w, quality > 0); g.add(this.moving.group);
    for (const p of this.pictures) { p.receiveShadow = true; g.add(p); }
    // light: the sun stands where the sky picture shows it
    this.hemi = new THREE.HemisphereLight(...look.hemi); scene.add(this.hemi);
    const L = Math.hypot(...look.sun); this.sun = new THREE.DirectionalLight(look.sunColor, look.sunPower); this.sun.position.set(cx + look.sun[0] / L * 110, look.sun[1] / L * 110, cz + look.sun[2] / L * 110); this.sun.target.position.set(cx, 0, cz); scene.add(this.sun); scene.add(this.sun.target);
    this.sun.castShadow = quality > 0; const sc = this.sun.shadow.camera as THREE.OrthographicCamera; const half = w.m.plots ? 84 : 68; sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 1; sc.far = 230;
    this.sun.shadow.mapSize.setScalar(quality >= 2 ? 4096 : 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.035;
    this.hemi0 = this.hemi.intensity; this.minimap = this.drawMinimap(0); if (w.m.deck) this.minimapUp = this.drawMinimap(w.m.deck);
  }
  private lights() { if (!this.bulbs.length) return; const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffd08a, emissiveIntensity: 1.1, roughness: 0.2 }), this.bulbs.length), m = new THREE.Matrix4(); this.bulbs.forEach((p, i) => im.setMatrixAt(i, m.makeTranslation(p[0], p[1] - 0.06, p[2]))); this.group.add(im); }
  /** Remove everything this map added to the scene and free its GPU memory (loaded models and scans stay). */
  dispose() {
    this.scene.remove(this.group, this.hemi, this.sun, this.sun.target); this.sun.shadow.map?.dispose(); this.sun.dispose(); this.occ.dispose(); this.rain?.dispose(); this.waterNorm.dispose();
    const mats = new Set<THREE.Material>(); this.group.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if ((m as THREE.InstancedMesh).isInstancedMesh) (m as THREE.InstancedMesh).dispose(); if (m.userData.shared) return; m.geometry.dispose(); mats.add(m.material as THREE.Material); });
    for (const k of mats) { const t = (k as THREE.MeshStandardMaterial).map; if (t?.userData.own) t.dispose(); k.dispose(); }
  }
  private drawMinimap(up: number) {
    const w = this.w, c = document.createElement("canvas"), S = 3; c.width = w.w * S; c.height = w.d * S; const x = c.getContext("2d")!;
    for (let z = 0; z < w.d; z++) for (let i = 0; i < w.w; i++) { const cell = w.m.cells[z * w.w + i]; x.fillStyle = up ? (cell.ch === "b" ? "#173840" : "#2c3f46") : cell.ch === "#" ? "rgba(0,0,0,0)" : cell.ch === "b" ? "#173840" : cell.ch === "~" ? "#21505a" : cell.ch === "A" || cell.ch === "B" ? "#5c4f22" : cell.top > 1.2 ? "#3b4a50" : cell.top > 0.3 ? "#54666c" : "#7d9096"; x.fillRect(i * S, z * S, S, S); }
    // buildings, floors above and cover come from the solids: walls bright, upper storeys lighter than the ground
    if (w.m.style === "solids") for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
      const X = (i + 0.5) / S, Z = (j + 0.5) / S, cell = w.cell(X, Z), y = Math.min(0, cell.top); let k = ""; if (cell.ch === "x" && !up) k = "#22343a"; if (up) { k = this.storey(X, Z, up); if (k) { x.fillStyle = k; x.fillRect(i, j, 1, 1); } continue; }
      for (const s of w.bodies(X | 0, Z | 0)) if (!s.only && X > s.x0 && X < s.x1 && Z > s.z0 && Z < s.z1 && s.look !== "none") { const deep = s.y1 <= y + 0.05; if (deep) continue; if (s.y0 <= y + 0.3 && s.y1 > y + 1.7 && !s.rise) k = s.x1 - s.x0 < 0.5 || s.z1 - s.z0 < 0.5 ? "#dfe6df" : s.mat === "wood" || s.mat === "metal" ? "#4c5a52" : "#22343a"; else if (!k && s.y0 <= y + 0.3 && !s.rise && s.y1 > y + 0.4) k = "#5d6b62"; else if (!k && s.rise && s.y1 <= (w.m.deck ? 4 : 3.3) && s.y0 < 1) k = Math.floor((s.rise.ax === "x" ? X : Z) * 1.5) % 2 ? "#a7b4b2" : "#8a999a"; else if (!k && s.y0 > 2.4 && s.y1 < 3.3 && s.look === "grate") k = "#93a2a3"; }
      if (k) { x.fillStyle = k; x.fillRect(i, j, 1, 1); }
    }
    x.fillStyle = "#f2c230"; x.font = "bold 22px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; for (const s of w.m.sites) { x.globalAlpha = !w.m.deck || (s.y ?? 0) === up ? 1 : 0.35; x.fillText(s.id, s.center.x * S, s.center.z * S); } x.globalAlpha = 1; return c;
  }
  /** Colour of a spot on the upper deck: floor, stairs, cover, wall – or nothing. */
  private storey(X: number, Z: number, up: number) {
    let k = ""; for (const s of this.w.bodies(X | 0, Z | 0)) { if (s.only || s.look === "none" || X <= s.x0 || X >= s.x1 || Z <= s.z0 || Z >= s.z1) continue; const thin = s.x1 - s.x0 < 0.5 || s.z1 - s.z0 < 0.5;
      if (s.y0 <= up + 0.3 && s.y1 > up + 1.7) return thin ? "#dfe6df" : s.look === "container" ? "#4c5a52" : "#22343a"; if (s.rise && s.y1 > up - 0.1) k = Math.floor((s.rise.ax === "x" ? X : Z) * 1.5) % 2 ? "#a7b4b2" : "#8a999a"; else if (!s.rise && Math.abs(s.y1 - up) < 0.05) k ||= s.look === "walkway" ? "#93a2a3" : "#7d9096"; else if (s.y0 >= up - 0.05 && s.y1 > up + 0.4) k = "#5d6b62"; }
    return k;
  }
  update(t: number, flood: number, eye?: THREE.Vector3, flash = 0) {
    for (const f of this.ticks) f(t);
    if (this.seaTime) { this.seaTime.value = t; this.hemi.intensity = this.hemi0 * (1 + flash * 0.55); } if (this.rain && eye) this.rain.update(t, eye);
    this.waterNorm.offset.set(t * 0.012, t * 0.02);
    for (const f of this.floats) { f.o.position.y = f.y + Math.sin(t * 0.7) * 0.05; f.o.rotation.x = Math.sin(t * 0.55) * 0.012 * f.k; }
    for (const f of this.floodMeshes) { f.visible = flood > -8; f.position.y = flood; }
  }
}
