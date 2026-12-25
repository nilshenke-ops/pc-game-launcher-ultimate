// Hands out ready-to-use copies of the loaded models: weapons with finishes, buoys, the resonator, characters and first-person arms.
// The models themselves are built by tools/nullpegel (guns.py, people.py) and live in public/nullpegel.
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { WEAPONS } from "../sim/data";
import type { GrenadeId, WeaponId } from "../sim/data";
import { readDeco, readLook } from "../sim/look";
import { model, weaponReady } from "./assets";
import { ATLAS, emblemAtlas } from "./emblems";
import { FINISHES } from "./finishes";
import { pattern, skinMaterial } from "./skins";
import { KNIFE_FILES } from "./workshop";

type Std = THREE.MeshStandardMaterial;
const each = (o: THREE.Object3D, f: (m: THREE.Mesh) => void) => o.traverse((c) => { if ((c as THREE.Mesh).isMesh) f(c as THREE.Mesh); });

/** File of a weapon; the knife has several shapes. */
export const fileOf = (id: WeaponId, look = 0) => (id === "messer" ? KNIFE_FILES[readLook(look).form] ?? "messer" : id);
export const lookReady = (id: WeaponId, look = 0) => weaponReady(fileOf(id, look));
/** The silencer sits in front of this line (metres from the right hand). */
const barrel = (id: WeaponId) => id === "lotse_s" ? 0.440 : 0.145;
const split = new WeakSet<THREE.Object3D>();
/** The model with the silencer as a part „sil“ of its own, cut out of the body once. The pair of pistols gets one slide „bolt“ and „bolt2“ per hand. */
function whole(id: WeaponId, look = 0) {
  const g = model(fileOf(id, look)); const pair = id === "zwilling"; if (!pair && WEAPONS[id].fn !== "silencer" || split.has(g)) return g; split.add(g); g.updateMatrixWorld(true); const v = new THREE.Vector3(), add: [THREE.Object3D, THREE.Mesh][] = [];
  each(g, (m) => {
    if (pair && m.name !== "bolt" && m.parent?.name !== "bolt") return;
    const geo = m.geometry, ix = geo.index, a = geo.attributes.position; if (!ix) return; const rel = new THREE.Matrix4().copy(g.matrixWorld).invert().multiply(m.matrixWorld), front: number[] = [], rest: number[] = [];
    for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; (t.every((k) => { v.fromBufferAttribute(a, k).applyMatrix4(rel); return pair ? v.x < -0.117 : v.z < -barrel(id); }) ? front : rest).push(...t); }
    if (!front.length || !rest.length) return; const mk = (l: number[]) => { const n = new THREE.BufferGeometry(); for (const k in geo.attributes) n.setAttribute(k, geo.attributes[k]); n.setIndex(l); return n; };
    const s = new THREE.Mesh(mk(front), m.material); s.name = pair ? "bolt2" : "sil"; m.geometry = mk(rest); add.push([m, s]);
  });
  for (const [m, s] of add) { if (pair && m.name !== "bolt") { m.parent!.parent!.add(s); s.position.copy(m.position); continue; } s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale); m.parent!.add(s); } return g;
}
/** Weapon with moving parts: nodes „body“, „mag“, „bolt“ and the empty nodes „muzzle“, „eject“, „hold“. Geometry is shared – never dispose it. */
export function weaponModel(id: WeaponId, look = 0, deco = ""): THREE.Group {
  const g = whole(id, look).clone(true), st = onlyStickers(deco); each(g, (m) => { m.castShadow = true; if ((m.material as Std).name === "gun") m.material = skinMaterial(m.material as Std, look, st); }); hang(g, id, look, deco); return g;
}
export const onlyStickers = (deco: string) => { if (!deco) return ""; const p = deco.split(","); return p.length > 2 ? ["0", "-1", ...p.slice(2)].join(",") : ""; };
/** Where a charm hangs and where the counter sits: on the left side of the body, found once per weapon in its own geometry. */
const places = new Map<string, { charm: THREE.Vector3; count: THREE.Vector3 }>();
function place(id: WeaponId, look: number) {
  const file = fileOf(id, look); let p = places.get(file); if (p) return p; const v = new THREE.Vector3(), short = WEAPONS[id].kind === "pistol", pts: THREE.Vector3[] = [], eject = spot(id, "eject");
  each(whole(id, look), (m) => { if (m.name === "mag" || m.parent?.name === "mag" || m.name === "sil") return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) pts.push(v.fromBufferAttribute(a, i).clone()); });
  const side = (z: number, w: number, y0: number, y1: number) => { let b: THREE.Vector3 | null = null; for (const q of pts) if (Math.abs(q.z - z) < w && q.y > y0 && q.y < y1 && (!b || q.x < b.x)) b = q; return b; };
  if (id === "messer") { let low = pts[0]; for (const q of pts) if (q.y < low.y) low = q; p = { charm: new THREE.Vector3(0, low.y, low.z), count: new THREE.Vector3(-0.012, 0, 0) }; }
  else { const y = eject.y || 0.07, z = short ? -0.055 : -0.075, a = side(z, 0.03, y - 0.075, y - 0.012) ?? pts[0], c = side(eject.z + (short ? 0 : 0.03), 0.035, y - 0.05, y + 0.012) ?? a; p = { charm: new THREE.Vector3(a.x - 0.001, a.y, a.z), count: new THREE.Vector3(c.x - 0.0008, c.y, eject.z + (short ? 0 : 0.03)) }; }
  places.set(file, p); return p;
}
const counters = new Map<number, THREE.CanvasTexture>();
/** Amber digits on a small dark screen. */
function digits(n: number) {
  let t = counters.get(n); if (t) return t; if (counters.size > 60) { const [k, o] = counters.entries().next().value!; o.dispose(); counters.delete(k); }
  const c = document.createElement("canvas"); c.width = 160; c.height = 64; const x = c.getContext("2d")!; x.fillStyle = "#100a04"; x.fillRect(0, 0, 160, 64); x.font = "700 44px ui-monospace, Menlo, Consolas, monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "rgba(255,150,40,.13)"; x.fillText("88888", 80, 34, 148); x.fillStyle = "#ffa53a"; x.fillText(String(Math.min(99999, n)).padStart(5, "0"), 80, 34, 148);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; counters.set(n, t); return t;
}
const caseMat = new THREE.MeshStandardMaterial({ color: "#1a1d1f", roughness: 0.45, metalness: 0.7 });
/** Charm and counter as own parts „charm“ and „count“. */
function hang(g: THREE.Group, id: WeaponId, look: number, deco: string) {
  if (!deco) return; const d = readDeco(deco); if (!d.charm && d.count < 0) return; const p = place(id, look);
  if (d.charm && weaponReady("charms")) { const o = model("charms").getObjectByName(`c${d.charm}`)?.clone(true); if (o) { const h = new THREE.Group(); h.name = "charm"; h.position.copy(p.charm); o.position.set(0, 0, 0); h.add(o); g.add(h); } }
  if (d.count >= 0 && id !== "messer") { const h = new THREE.Group(); h.name = "count"; const box = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.017, 0.038), caseMat), t = digits(d.count), face = new THREE.Mesh(new THREE.PlaneGeometry(0.033, 0.0132), new THREE.MeshStandardMaterial({ color: "#000", emissive: "#fff", emissiveMap: t, emissiveIntensity: 1.5, roughness: 0.3 })); face.rotation.y = -Math.PI / 2; face.position.x = -0.0032; h.add(box, face); h.position.copy(p.count); g.add(h); }
}
/** New number on the counter without building the weapon again. */
export function setCount(g: THREE.Object3D | null, n: number) { const f = g?.getObjectByName("count")?.children[1] as THREE.Mesh | undefined; if (f) (f.material as Std).emissiveMap = digits(n); }
/** Where something sits on a weapon (metres from the right hand). */
export const spot = (id: WeaponId, name: "muzzle" | "muzzle2" | "eject" | "hold", bare = false) => { const p = model(id).getObjectByName(name)?.position.clone() ?? new THREE.Vector3(); if (bare && name === "muzzle") p.z = -barrel(id); return p; };
const merged = new Map<string, { g: THREE.BufferGeometry; m: Std }[]>();
/** The same weapon with one mesh per material for other players and the ground. */
export function plainWeapon(id: WeaponId, look = 0, deco = "", bare = false): THREE.Group {
  const file = fileOf(id, look), key = bare ? `${file}-` : file, st = onlyStickers(deco); let l = merged.get(key);
  if (!l) { const by = new Map<Std, THREE.BufferGeometry[]>(); each(whole(id, look), (m) => { if (bare && m.name === "sil") return; const k = m.material as Std; by.set(k, [...(by.get(k) ?? []), m.geometry]); }); l = [...by].map(([m, gs]) => ({ m, g: gs.length > 1 ? mergeGeometries(gs) : gs[0] })); merged.set(key, l); }
  const g = new THREE.Group(); for (const { g: geo, m } of l) { const me = new THREE.Mesh(geo, m.name === "gun" ? skinMaterial(m, look, st) : m); me.castShadow = me.receiveShadow = true; g.add(me); } hang(g, id, look, deco); return g;
}

const pick = (names: string[]) => { const g = new THREE.Group(), src = model("nades"); for (const n of names) { const o = src.getObjectByName(n)?.clone(true); if (o) g.add(o); } each(g, (m) => { m.castShadow = m.receiveShadow = true; }); return g; };
/** Grenades are buoys – every kind has its own body. */
export const nadeModel = (kind: GrenadeId) => pick([kind]);
/** The tool roll of the wardens: rolled canvas with straps, handles of the tools look out. */
let roll: THREE.Group | null = null;
export function kitModel() {
  if (!roll) {
    roll = new THREE.Group(); const cloth = new THREE.MeshStandardMaterial({ color: "#3d5a52", roughness: 0.95 }), strap = new THREE.MeshStandardMaterial({ color: "#5b3d22", roughness: 0.7 }), steel = new THREE.MeshStandardMaterial({ color: "#a9b2b5", roughness: 0.35, metalness: 0.9 }), grip = new THREE.MeshStandardMaterial({ color: "#c8792a", roughness: 0.6 });
    const add = (g: THREE.BufferGeometry, m: Std, x: number, y: number, z: number, turn = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); if (turn) o.rotation.z = Math.PI / 2; o.castShadow = true; roll!.add(o); };
    const pts = [...Array(40)].map((_, i) => { const a = i * 0.42, r = 0.018 + i * 0.00105; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }), shape = new THREE.Shape([...pts, ...pts.map((p) => p.clone().multiplyScalar(0.86)).reverse()]);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false }); const m = new THREE.Mesh(g, cloth); m.rotation.y = Math.PI / 2; m.position.set(-0.15, 0.06, 0); m.castShadow = true; roll.add(m);
    for (const x of [-0.08, 0.08]) { add(new THREE.TorusGeometry(0.062, 0.006, 8, 28), strap, x, 0.06, 0, false); roll.children[roll.children.length - 1].rotation.y = Math.PI / 2; add(new THREE.BoxGeometry(0.018, 0.022, 0.006), steel, x, 0.06, 0.066, false); }
    for (const [y, z, l, mt] of [[0.075, 0.012, 0.05, grip], [0.05, -0.02, 0.07, steel], [0.055, 0.022, 0.04, grip]] as [number, number, number, Std][]) add(new THREE.CylinderGeometry(0.009, 0.007, l, 10), mt, 0.15 + l / 2, y, z);
  }
  return roll.clone();
}
/** The resonator; its child „core“ glows. */
export function resonatorModel(deco = "") { const g = pick(["res", "core"]), st = onlyStickers(deco); if (st) each(g, (m) => { if ((m.material as Std).name === "gun") m.material = skinMaterial(m.material as Std, 0, st); }); const c = g.getObjectByName("core") as THREE.Mesh; c.material = (c.material as Std).clone(); return g; }

// ---------- characters ----------
export interface Rig { root: THREE.Group; hips: THREE.Object3D; torso: THREE.Object3D; head: THREE.Object3D; armL: [THREE.Object3D, THREE.Object3D]; armR: [THREE.Object3D, THREE.Object3D]; legL: [THREE.Object3D, THREE.Object3D]; legR: [THREE.Object3D, THREE.Object3D]; hand: THREE.Object3D; handL: THREE.Object3D }
/** Lengths of the skeleton: upper arm, forearm, hips above the ground. */
export const BODY = { upper: 0.286, fore: 0.271, hips: 0.895 };
/** How many figures a side has; the first two are always loaded, the others when somebody wears them. */
export const FIGURES_PER_SIDE = 5;
export const figureFile = (faction: number, variant: number) => `${faction ? "b" : "d"}${variant % FIGURES_PER_SIDE}`;
/** faction 0 = Deichwacht, 1 = Brandung. Rest pose: standing straight, arms and legs hanging down. */
export function character(faction: 0 | 1, variant = 0, patch = 0): Rig {
  const file = figureFile(faction, variant), root = cloneSkinned(model(weaponReady(file) ? file : `${faction ? "b" : "d"}${variant % 2}`)) as THREE.Group, j = (n: string) => root.getObjectByName(n)!;
  root.updateMatrixWorld(true); const at = j("armL0").getWorldPosition(new THREE.Vector3()), el = j("armL1").getWorldPosition(new THREE.Vector3()); at.set(Math.abs(at.x) - 0.02, at.y * 0.62 + el.y * 0.38, at.z * 0.62 + el.z * 0.38);
  each(root, (m) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (patch && (m.material as Std).name === "body") m.material = patched(m.material as Std, patch, at); });
  return { root, hips: j("hips"), torso: j("torso"), head: j("head"), armL: [j("armL0"), j("armL1")], armR: [j("armR0"), j("armR1")], legL: [j("legL0"), j("legL1")], legR: [j("legR0"), j("legR1")], hand: j("hand"), handL: j("handL") };
}

const civil = new Map<string, Std>();
/** Somebody to be rescued: plain grey clothes, an orange life vest with a pale stripe, nothing of either side. */
export function hostage(variant = 0): Rig {
  const r = character(variant % 2 ? 1 : 0, variant >> 1);
  each(r.root, (m) => { const src = m.material as Std; let n = civil.get(src.uuid); if (!n) {
    n = src.clone(); n.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOp = position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vOp;").replace("#include <map_fragment>", `#include <map_fragment>
{ float l = dot(diffuseColor.rgb, vec3(0.33)); float y = vOp.y, vest = step(0.98, y) * step(y, 1.44) * step(abs(vOp.x), 0.235), stripe = vest * step(1.17, y) * step(y, 1.225);
  vec3 c = mix(vec3(0.34, 0.37, 0.42), vec3(0.95, 0.30, 0.04), vest); c = mix(c, vec3(0.85, 0.86, 0.80), stripe); diffuseColor.rgb = mix(c * (0.45 + l * 2.2), diffuseColor.rgb, step(1.47, y)); }`);
    }; n.customProgramCacheKey = () => "np-civil"; civil.set(src.uuid, n);
  } m.material = n; });
  return r;
}

/** Gloves: tint, roughness, finish that is printed on them (0 = plain). In the order of the list in workshop.ts. */
const nr = (name: string) => FINISHES.find((f) => f.name === name)?.id ?? 0;
const GLOVE: ([number, number, number, number, string?] | null)[] = [null, [0.62, 0.36, 0.17, 0.6], [0.95, 0.66, 0.08, 0.45], [0.72, 0.52, 0.34, 0.9], [0.86, 0.80, 0.68, 1], [0.95, 0.38, 0.06, 0.75], [0.85, 0.08, 0.08, 0.4], [1, 1, 1, 0.55, "Karpfenteich"], [1, 1, 1, 0.8, "Sturmwarnung"], [1, 1, 1, 0.6, "Delfter Kachel"], [1, 0.5, 0.2, 0.7, "Glutbett"], [0.7, 0.9, 1, 0.5, "Polarnacht"]];
const HEAD = "#include <common>\nvarying vec3 vOp; varying vec3 vOn;";
const PATCH = (at: string) => `{ vec2 q = ${at}; if (max(abs(q.x), abs(q.y)) < 0.5) { vec4 p = texture2D(uAtlas, (vec2(mod(uPatch, ${ATLAS}.0), floor(uPatch / ${ATLAS}.0)) + vec2(0.5 + q.x, 0.5 - q.y)) / ${ATLAS}.0); diffuseColor.rgb = mix(diffuseColor.rgb, p.rgb / max(p.a, 0.01) * 0.8, p.a); } }`;
const cloth = new Map<string, Std>();
/** First-person arms: only the part near the hand is dyed, folds and seams of the picture stay; the patch sits on the forearm. */
function dyed(m: Std, glove: number, patch: number, faction: number) {
  const c = GLOVE[glove]; if (!c && !patch) return m; const key = `${m.uuid}:${glove}:${patch}`, have = cloth.get(key); if (have) return have; const pat = c?.[4] ? nr(c[4]) : 0;
  const n = m.clone(); n.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uDye: { value: new THREE.Vector4(...(c ? c.slice(0, 4) as [number, number, number, number] : [1, 1, 1, 1])) }, uPat: { value: pattern(pat || 3) }, uAtlas: { value: emblemAtlas() }, uPatch: { value: patch - 1 }, uMode: { value: new THREE.Vector2(c ? 1 : 0, pat ? 1 : 0) } });
    s.vertexShader = s.vertexShader.replace("#include <common>", HEAD).replace("#include <begin_vertex>", "#include <begin_vertex>\nvOp = position; vOn = normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `${HEAD} uniform vec4 uDye; uniform sampler2D uPat, uAtlas; uniform float uPatch; uniform vec2 uMode; float npG;`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n{ float l = dot(diffuseColor.rgb, vec3(0.33)); vec3 w = abs(vOn), t = uDye.rgb * mix(vec3(1.0), texture2D(uPat, (w.x > w.y ? vOp.zy : vOp.zx) * 5.5).rgb * 1.2, uMode.y); npG = uMode.x * smoothstep(0.115, 0.100, vOp.z); diffuseColor.rgb = mix(diffuseColor.rgb, t * (0.10 + l * 4.2), npG); if (uPatch >= 0.0 && vOn.y > 0.25) ${PATCH(faction ? "vec2(vOp.x, 0.205 - vOp.z) / 0.062" : "vec2(vOp.x, 0.205 - vOp.z) / 0.062")} }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, uDye.w, npG * 0.7);");
  }; n.customProgramCacheKey = () => "np-dye2"; cloth.set(key, n); return n;
}
/** Patch on both upper arms of a figure (rest pose: arms hang down). */
function patched(m: Std, patch: number, at: THREE.Vector3) {
  if (!patch) return m; const key = `${m.uuid}:p${patch}`, have = cloth.get(key); if (have) return have;
  const n = m.clone(); n.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uAtlas: { value: emblemAtlas() }, uPatch: { value: patch - 1 }, uAt: { value: at } }); s.vertexShader = s.vertexShader.replace("#include <common>", HEAD).replace("#include <begin_vertex>", "#include <begin_vertex>\nvOp = position; vOn = normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `${HEAD} uniform sampler2D uAtlas; uniform float uPatch; uniform vec3 uAt;`).replace("#include <map_fragment>", `#include <map_fragment>\nif (abs(vOp.x) > uAt.x && vOn.x * vOp.x > 0.0) ${PATCH("vec2((uAt.z - vOp.z) * sign(vOp.x), vOp.y - uAt.y) / 0.085")}`);
  }; n.customProgramCacheKey = () => "np-patch"; cloth.set(key, n); return n;
}
/** First-person arms: groups whose origin is the middle of the closed hand, fingers toward -z, forearm toward +z. */
export function fpArms(faction: 0 | 1, glove = 0, patch = 0) {
  const src = model(faction ? "arms_b" : "arms_d"), get = (n: string) => { const g = src.getObjectByName(n)!.clone(true) as THREE.Group; g.position.set(0, 0, 0); each(g, (m) => { m.frustumCulled = false; m.material = dyed(m.material as Std, glove, patch, faction); }); return g; };
  return { left: get("left"), right: get("right") };
}
