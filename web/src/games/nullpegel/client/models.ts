// Hands out ready-to-use copies of the loaded models: weapons with finishes, buoys, the resonator, characters and first-person arms.
// The models themselves are built by tools/nullpegel (guns.py, people.py) and live in public/nullpegel.
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { GrenadeId, WeaponId } from "../sim/data";
import { model } from "./assets";
import { skinMaterial } from "./skins";

type Std = THREE.MeshStandardMaterial;
const each = (o: THREE.Object3D, f: (m: THREE.Mesh) => void) => o.traverse((c) => { if ((c as THREE.Mesh).isMesh) f(c as THREE.Mesh); });

/** Weapon with moving parts: nodes „body“, „mag“, „bolt“ and the empty nodes „muzzle“, „eject“, „hold“. Geometry is shared – never dispose it. */
export function weaponModel(id: WeaponId, skin = 0, seed = 0.37): THREE.Group {
  const g = model(id).clone(true); each(g, (m) => { m.castShadow = true; if ((m.material as Std).name === "gun") m.material = skinMaterial(m.material as Std, skin, seed); }); return g;
}
/** Where something sits on a weapon (metres from the right hand). */
export const spot = (id: WeaponId, name: "muzzle" | "eject" | "hold") => model(id).getObjectByName(name)?.position ?? new THREE.Vector3();
const merged = new Map<string, { g: THREE.BufferGeometry; m: Std }[]>();
/** The same weapon with one mesh per material for other players and the ground. */
export function plainWeapon(id: WeaponId, skin = 0, seed = 0.37): THREE.Group {
  let l = merged.get(id);
  if (!l) { const by = new Map<Std, THREE.BufferGeometry[]>(); each(model(id), (m) => { const k = m.material as Std; by.set(k, [...(by.get(k) ?? []), m.geometry]); }); l = [...by].map(([m, gs]) => ({ m, g: gs.length > 1 ? mergeGeometries(gs) : gs[0] })); merged.set(id, l); }
  const g = new THREE.Group(); for (const { g: geo, m } of l) { const me = new THREE.Mesh(geo, m.name === "gun" ? skinMaterial(m, skin, seed) : m); me.castShadow = me.receiveShadow = true; g.add(me); } return g;
}

const pick = (names: string[]) => { const g = new THREE.Group(), src = model("nades"); for (const n of names) { const o = src.getObjectByName(n)?.clone(true); if (o) g.add(o); } each(g, (m) => { m.castShadow = m.receiveShadow = true; }); return g; };
/** Grenades are buoys – every kind has its own body. */
export const nadeModel = (kind: GrenadeId) => pick([kind]);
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
