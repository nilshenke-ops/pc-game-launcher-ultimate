// Hands out ready-to-use copies of the loaded models: weapons with finishes, buoys, the resonator, characters and first-person arms.
// The models themselves are built by tools/nullpegel (guns.py, people.py) and live in public/nullpegel.
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { WEAPONS } from "../sim/data";
import type { GrenadeId, WeaponId } from "../sim/data";
import { model } from "./assets";
import { skinMaterial } from "./skins";

type Std = THREE.MeshStandardMaterial;
const each = (o: THREE.Object3D, f: (m: THREE.Mesh) => void) => o.traverse((c) => { if ((c as THREE.Mesh).isMesh) f(c as THREE.Mesh); });

/** The silencer sits in front of this line (metres from the right hand). */
const barrel = (id: WeaponId) => id === "lotse_s" ? 0.440 : 0.145;
const split = new WeakSet<THREE.Object3D>();
/** The model with the silencer as a part „sil“ of its own, cut out of the body once. The pair of pistols gets one slide „bolt“ and „bolt2“ per hand. */
function whole(id: WeaponId) {
  const g = model(id); const pair = id === "zwilling"; if (!pair && WEAPONS[id].fn !== "silencer" || split.has(g)) return g; split.add(g); g.updateMatrixWorld(true); const v = new THREE.Vector3(), add: [THREE.Object3D, THREE.Mesh][] = [];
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
export function weaponModel(id: WeaponId, skin = 0, seed = 0.37): THREE.Group {
  const g = whole(id).clone(true); each(g, (m) => { m.castShadow = true; if ((m.material as Std).name === "gun") m.material = skinMaterial(m.material as Std, skin, seed); }); return g;
}
/** Where something sits on a weapon (metres from the right hand). */
export const spot = (id: WeaponId, name: "muzzle" | "muzzle2" | "eject" | "hold", bare = false) => { const p = model(id).getObjectByName(name)?.position.clone() ?? new THREE.Vector3(); if (bare && name === "muzzle") p.z = -barrel(id); return p; };
const merged = new Map<string, { g: THREE.BufferGeometry; m: Std }[]>();
/** The same weapon with one mesh per material for other players and the ground. */
export function plainWeapon(id: WeaponId, skin = 0, seed = 0.37, bare = false): THREE.Group {
  const key = bare ? `${id}-` : id; let l = merged.get(key);
  if (!l) { const by = new Map<Std, THREE.BufferGeometry[]>(); each(whole(id), (m) => { if (bare && m.name === "sil") return; const k = m.material as Std; by.set(k, [...(by.get(k) ?? []), m.geometry]); }); l = [...by].map(([m, gs]) => ({ m, g: gs.length > 1 ? mergeGeometries(gs) : gs[0] })); merged.set(key, l); }
  const g = new THREE.Group(); for (const { g: geo, m } of l) { const me = new THREE.Mesh(geo, m.name === "gun" ? skinMaterial(m, skin, seed) : m); me.castShadow = me.receiveShadow = true; g.add(me); } return g;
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
export function resonatorModel() { const g = pick(["res", "core"]), c = g.getObjectByName("core") as THREE.Mesh; c.material = (c.material as Std).clone(); return g; }

// ---------- characters ----------
export interface Rig { root: THREE.Group; hips: THREE.Object3D; torso: THREE.Object3D; head: THREE.Object3D; armL: [THREE.Object3D, THREE.Object3D]; armR: [THREE.Object3D, THREE.Object3D]; legL: [THREE.Object3D, THREE.Object3D]; legR: [THREE.Object3D, THREE.Object3D]; hand: THREE.Object3D; handL: THREE.Object3D }
/** Lengths of the skeleton: upper arm, forearm, hips above the ground. */
export const BODY = { upper: 0.286, fore: 0.271, hips: 0.895 };
/** faction 0 = Deichwacht, 1 = Brandung; two people each. Rest pose: standing straight, arms and legs hanging down. */
export function character(faction: 0 | 1, variant = 0): Rig {
  const root = cloneSkinned(model(`${faction ? "b" : "d"}${variant % 2}`)) as THREE.Group, j = (n: string) => root.getObjectByName(n)!;
  each(root, (m) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; });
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

const GLOVE = [null, [0.62, 0.36, 0.17], [0.95, 0.66, 0.08]] as const;
const gloveMats = new Map<string, Std>();
/** Gloves of another colour: only the part near the hand is dyed, folds and seams of the picture stay. */
function dyed(m: Std, glove: number) {
  const c = GLOVE[glove]; if (!c) return m; const key = `${m.uuid}:${glove}`, have = gloveMats.get(key); if (have) return have;
  const n = m.clone(); n.onBeforeCompile = (s) => {
    s.uniforms.uDye = { value: new THREE.Color(...c) }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOp = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vOp; uniform vec3 uDye;").replace("#include <map_fragment>", "#include <map_fragment>\n{ float l = dot(diffuseColor.rgb, vec3(0.33)); diffuseColor.rgb = mix(diffuseColor.rgb, uDye * (0.10 + l * 4.2), smoothstep(0.115, 0.100, vOp.z)); }");
  }; n.customProgramCacheKey = () => "np-dye"; gloveMats.set(key, n); return n;
}
/** First-person arms: groups whose origin is the middle of the closed hand, fingers toward -z, forearm toward +z. */
export function fpArms(faction: 0 | 1, glove = 0) {
  const src = model(faction ? "arms_b" : "arms_d"), get = (n: string) => { const g = src.getObjectByName(n)!.clone(true) as THREE.Group; g.position.set(0, 0, 0); each(g, (m) => { m.frustumCulled = false; m.material = dyed(m.material as Std, glove); }); return g; };
  return { left: get("left"), right: get("right") };
}
