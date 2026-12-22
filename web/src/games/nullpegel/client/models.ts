// All models are built here from code (bevelled boxes, lathes, cylinders) – no downloaded assets.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { GrenadeId, WeaponId } from "../sim/data";
import { wood } from "./textures";
import { skinMaterial } from "./skins";

const M = {
  steel: new THREE.MeshStandardMaterial({ color: 0x2a3238, metalness: 0.85, roughness: 0.38 }),
  steelLight: new THREE.MeshStandardMaterial({ color: 0x6b757c, metalness: 0.9, roughness: 0.3 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc99a3a, metalness: 1, roughness: 0.28 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x151719, metalness: 0, roughness: 0.92 }),
  petrol: new THREE.MeshStandardMaterial({ color: 0x14555c, metalness: 0.25, roughness: 0.55 }),
  rust: new THREE.MeshStandardMaterial({ color: 0x8a3a22, metalness: 0.3, roughness: 0.62 }),
  sand: new THREE.MeshStandardMaterial({ color: 0xb59e72, metalness: 0.1, roughness: 0.8 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x1a2a30, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.55 }),
  lens: new THREE.MeshStandardMaterial({ color: 0x3fb0c0, metalness: 0.5, roughness: 0.05, emissive: 0x0a3036, emissiveIntensity: 0.6 }),
  wood: new THREE.MeshStandardMaterial({ roughness: 0.48, metalness: 0 }),
  glow: new THREE.MeshStandardMaterial({ color: 0xffd36b, emissive: 0xffb02e, emissiveIntensity: 3 }),
};
let woodReady = false;
function woodMat() { if (!woodReady) { const w = wood(true); M.wood.map = w.map; M.wood.normalMap = w.normalMap; M.wood.roughnessMap = w.roughnessMap; M.wood.needsUpdate = true; woodReady = true; } return M.wood; }
export const MATS = M;

const box = (w: number, h: number, d: number, m: THREE.Material, r = 0.006) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m);
const cyl = (r: number, l: number, m: THREE.Material, seg = 16, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, l, seg); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, m); };
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const named = <T extends THREE.Object3D>(o: T, n: string) => { o.name = n; return o; };

/** Weapon model, forward = -z, grip at the origin. Named parts: mag, bolt, muzzle, eject, sight. */
export function weaponModel(id: WeaponId, skin = 0, seed = 1): THREE.Group {
  const g = new THREE.Group(); g.name = id;
  const body = skin ? skinMaterial(skin, seed) : null;
  const frameA = body ?? M.petrol, frameB = body ?? M.rust, W = woodMat();
  const muzzle = (z: number, y = 0.05) => g.add(at(named(new THREE.Object3D(), "muzzle"), 0, y, z));
  const eject = (z: number, y = 0.06) => g.add(at(named(new THREE.Object3D(), "eject"), 0.03, y, z));
  switch (id) {
    case "moewe": { // slim pistol, long slide, brass accents
      g.add(at(named(box(0.032, 0.034, 0.2, M.steel), "bolt"), 0, 0.055, -0.06));
      g.add(at(box(0.03, 0.022, 0.17, frameA), 0, 0.028, -0.05));
      g.add(at(box(0.029, 0.1, 0.038, M.rubber), 0, -0.03, 0.02, -0.25));
      g.add(at(named(box(0.024, 0.07, 0.03, M.steel), "mag"), 0, -0.07, 0.025, -0.25));
      g.add(at(box(0.008, 0.008, 0.012, M.brass), 0, 0.077, -0.15)); g.add(at(box(0.012, 0.009, 0.01, M.brass), 0, 0.077, 0.03));
      g.add(at(cyl(0.007, 0.02, M.steelLight), 0, 0.055, -0.165)); g.add(at(box(0.006, 0.02, 0.03, M.steel), 0, 0.003, -0.02));
      muzzle(-0.17, 0.055); eject(-0.04, 0.07); break;
    }
    case "krabbe": { // chunky pistol, extended mag, compensator
      g.add(at(named(box(0.038, 0.04, 0.17, M.steel), "bolt"), 0, 0.055, -0.05));
      g.add(at(box(0.04, 0.03, 0.16, frameB), 0, 0.025, -0.045));
      g.add(at(box(0.036, 0.1, 0.045, M.rubber), 0, -0.03, 0.02, -0.2));
      g.add(at(named(box(0.03, 0.12, 0.034, M.steel), "mag"), 0, -0.095, 0.03, -0.2));
      g.add(at(box(0.042, 0.038, 0.04, M.steelLight), 0, 0.055, -0.155)); for (let i = 0; i < 3; i++) g.add(at(box(0.044, 0.006, 0.006, M.rubber), 0, 0.072, -0.145 - i * 0.012));
      muzzle(-0.18, 0.055); eject(-0.03, 0.07); break;
    }
    case "anker": { // heavy revolver, anchor-shaped hammer, wood grip
      g.add(at(cyl(0.012, 0.2, M.steel), 0, 0.06, -0.13)); g.add(at(box(0.022, 0.03, 0.2, M.steel), 0, 0.075, -0.13));
      g.add(at(named(cyl(0.032, 0.05, M.steelLight, 7), "mag"), 0, 0.05, -0.01));
      g.add(at(box(0.034, 0.05, 0.09, M.steel), 0, 0.045, 0.01)); g.add(at(box(0.034, 0.11, 0.045, W), 0, -0.03, 0.05, -0.35));
      g.add(at(named(box(0.008, 0.04, 0.012, M.brass), "bolt"), 0, 0.085, 0.045, 0.5)); g.add(at(box(0.02, 0.006, 0.006, M.brass), 0, 0.103, 0.05));
      g.add(at(box(0.006, 0.014, 0.01, M.brass), 0, 0.095, -0.22)); muzzle(-0.235, 0.06); eject(0, 0.06); break;
    }
    case "stint": { // compact SMG, perforated shroud, wire stock
      g.add(at(box(0.045, 0.06, 0.28, frameA), 0, 0.05, -0.05)); g.add(at(named(box(0.012, 0.014, 0.05, M.steelLight), "bolt"), 0.028, 0.065, -0.02));
      const shroud = cyl(0.022, 0.16, M.steel, 12); at(shroud, 0, 0.055, -0.26); g.add(shroud);
      for (let i = 0; i < 5; i++) g.add(at(box(0.046, 0.01, 0.012, M.rubber), 0, 0.075, -0.2 - i * 0.025));
      g.add(at(named(box(0.03, 0.2, 0.04, M.steel), "mag"), 0, -0.08, -0.06, 0.08));
      g.add(at(box(0.036, 0.1, 0.045, M.rubber), 0, -0.03, 0.06, -0.2));
      g.add(at(cyl(0.005, 0.22, M.steelLight), 0.02, 0.05, 0.19)); g.add(at(cyl(0.005, 0.22, M.steelLight), -0.02, 0.05, 0.19)); g.add(at(box(0.05, 0.07, 0.012, M.rubber), 0, 0.03, 0.3));
      g.add(at(box(0.01, 0.025, 0.012, M.steel), 0, 0.09, -0.15)); g.add(at(box(0.024, 0.02, 0.02, M.steel), 0, 0.09, 0.04));
      muzzle(-0.35, 0.055); eject(-0.02); break;
    }
    case "kescher": { // pump shotgun, wood, tube magazine
      g.add(at(box(0.05, 0.07, 0.26, M.steel), 0, 0.05, -0.05)); g.add(at(cyl(0.018, 0.55, M.steel), 0, 0.07, -0.45)); g.add(at(cyl(0.016, 0.45, M.steelLight), 0, 0.035, -0.4));
      g.add(at(named(box(0.06, 0.06, 0.16, W, 0.012), "bolt"), 0, 0.035, -0.33)); for (let i = 0; i < 6; i++) g.add(at(box(0.062, 0.004, 0.004, M.rubber), 0, 0.066, -0.27 - i * 0.022));
      g.add(at(box(0.045, 0.075, 0.33, W, 0.012), 0, 0.02, 0.25, 0.12)); g.add(at(box(0.048, 0.09, 0.02, M.rubber), 0, 0.0, 0.42, 0.12));
      g.add(at(named(box(0.02, 0.02, 0.04, M.brass), "mag"), 0, 0.0, -0.02)); g.add(at(box(0.008, 0.008, 0.008, M.brass), 0, 0.09, -0.71));
      muzzle(-0.73, 0.07); eject(-0.02, 0.07); break;
    }
    case "lotse": { // defence rifle: long handguard, rail, straight mag, adjustable stock
      g.add(at(box(0.05, 0.07, 0.3, frameA), 0, 0.05, -0.05)); g.add(at(box(0.055, 0.06, 0.3, frameA), 0, 0.055, -0.33));
      for (let i = 0; i < 9; i++) g.add(at(box(0.03, 0.008, 0.016, M.steel), 0, 0.094, -0.45 + i * 0.05));
      g.add(at(cyl(0.011, 0.18, M.steel), 0, 0.06, -0.55)); g.add(at(cyl(0.018, 0.05, M.steelLight, 8), 0, 0.06, -0.65));
      g.add(at(named(box(0.03, 0.2, 0.055, M.steel), "mag"), 0, -0.07, -0.08, 0.05));
      g.add(at(box(0.036, 0.1, 0.045, M.rubber), 0, -0.03, 0.08, -0.25)); g.add(at(box(0.04, 0.07, 0.2, frameA), 0, 0.04, 0.24)); g.add(at(box(0.044, 0.1, 0.025, M.rubber), 0, 0.03, 0.35));
      g.add(at(box(0.034, 0.05, 0.07, M.steel), 0, 0.12, -0.02)); g.add(at(box(0.03, 0.03, 0.004, M.lens), 0, 0.125, -0.056)); // reflex sight
      g.add(at(named(box(0.01, 0.014, 0.04, M.brass), "bolt"), 0.03, 0.07, 0.03)); muzzle(-0.68, 0.06); eject(-0.03); break;
    }
    case "brecher": { // attack rifle: wood furniture, curved mag, muzzle brake
      g.add(at(box(0.048, 0.07, 0.32, M.steel), 0, 0.05, -0.05)); g.add(at(box(0.055, 0.055, 0.22, W, 0.012), 0, 0.04, -0.32));
      g.add(at(cyl(0.012, 0.22, M.steel), 0, 0.075, -0.5)); g.add(at(box(0.03, 0.03, 0.08, M.steelLight), 0, 0.075, -0.64)); for (let i = 0; i < 3; i++) g.add(at(box(0.034, 0.006, 0.012, M.rubber), 0, 0.075, -0.62 - i * 0.02));
      const mag = named(new THREE.Group(), "mag"); for (let i = 0; i < 5; i++) mag.add(at(box(0.03, 0.05, 0.05, i % 2 ? M.steel : frameB), 0, -0.04 - i * 0.042, -0.012 * i * i * 0.6, 0.12 * i)); at(mag, 0, -0.01, -0.09); g.add(mag);
      g.add(at(box(0.036, 0.1, 0.045, W), 0, -0.03, 0.08, -0.3)); g.add(at(box(0.045, 0.08, 0.26, W, 0.012), 0, 0.02, 0.27, 0.06));
      g.add(at(named(box(0.012, 0.02, 0.06, M.steelLight), "bolt"), 0.03, 0.07, -0.02)); g.add(at(box(0.008, 0.03, 0.01, M.steel), 0, 0.1, -0.58)); g.add(at(box(0.02, 0.02, 0.03, M.steel), 0, 0.095, 0.05));
      muzzle(-0.69, 0.075); eject(-0.03); break;
    }
    case "dorn": { // light bolt-action, thumbhole wood stock, small scope
      g.add(at(box(0.05, 0.08, 0.7, W, 0.014), 0, 0.03, -0.05)); g.add(at(cyl(0.012, 0.42, M.steel), 0, 0.07, -0.55)); g.add(at(box(0.046, 0.06, 0.28, W, 0.014), 0, 0.0, 0.42, 0.2));
      g.add(at(cyl(0.022, 0.26, M.steel), 0, 0.14, -0.08)); g.add(at(cyl(0.026, 0.04, M.steel), 0, 0.14, -0.22)); g.add(at(cyl(0.022, 0.003, M.lens), 0, 0.14, -0.24)); g.add(at(box(0.01, 0.03, 0.02, M.brass), 0, 0.11, -0.12)); g.add(at(box(0.01, 0.03, 0.02, M.brass), 0, 0.11, 0.02));
      g.add(at(named(box(0.04, 0.012, 0.012, M.steelLight), "bolt"), 0.04, 0.085, 0.08)); g.add(at(named(box(0.03, 0.07, 0.06, M.steel), "mag"), 0, -0.04, -0.02));
      muzzle(-0.77, 0.07); eject(0.0, 0.08); break;
    }
    case "leuchtturm": { // heavy sniper: massive barrel, big brake, scope with brass rings, bipod
      g.add(at(box(0.07, 0.1, 0.5, frameA), 0, 0.04, -0.02)); g.add(at(cyl(0.02, 0.62, M.steel), 0, 0.07, -0.6)); g.add(at(box(0.06, 0.05, 0.12, M.steelLight), 0, 0.07, -0.95)); for (let i = 0; i < 4; i++) g.add(at(box(0.064, 0.04, 0.008, M.rubber), 0, 0.07, -0.91 - i * 0.022));
      g.add(at(cyl(0.032, 0.42, M.steel), 0, 0.17, -0.05)); g.add(at(cyl(0.042, 0.08, M.steel), 0, 0.17, -0.3)); g.add(at(cyl(0.04, 0.004, M.lens), 0, 0.17, -0.342)); g.add(at(cyl(0.036, 0.016, M.brass), 0, 0.17, -0.14)); g.add(at(cyl(0.036, 0.016, M.brass), 0, 0.17, 0.06));
      g.add(at(box(0.06, 0.12, 0.36, frameA), 0, 0.0, 0.42)); g.add(at(box(0.064, 0.14, 0.03, M.rubber), 0, 0.0, 0.61)); g.add(at(box(0.04, 0.12, 0.05, M.rubber), 0, -0.04, 0.15, -0.3));
      g.add(at(named(box(0.05, 0.1, 0.09, M.steel), "mag"), 0, -0.05, -0.03)); g.add(at(named(box(0.05, 0.014, 0.014, M.brass), "bolt"), 0.05, 0.1, 0.12));
      g.add(at(cyl(0.006, 0.22, M.steel), 0.03, -0.02, -0.62, -0.5)); g.add(at(cyl(0.006, 0.22, M.steel), -0.03, -0.02, -0.62, -0.5));
      muzzle(-1.02, 0.07); eject(0.02, 0.1); break;
    }
    case "walross": { // machine gun: box mag, finned barrel, carry handle
      g.add(at(box(0.08, 0.1, 0.42, M.steel), 0, 0.05, -0.02)); g.add(at(cyl(0.02, 0.5, M.steel), 0, 0.07, -0.47));
      for (let i = 0; i < 10; i++) g.add(at(cyl(0.032, 0.012, M.steelLight, 10), 0, 0.07, -0.3 - i * 0.032));
      g.add(at(box(0.04, 0.04, 0.09, M.steelLight), 0, 0.07, -0.76)); g.add(at(box(0.02, 0.06, 0.2, M.steel), 0, 0.15, -0.1)); g.add(at(box(0.02, 0.02, 0.06, M.rubber), 0, 0.18, -0.1));
      g.add(at(named(box(0.1, 0.16, 0.14, frameB, 0.01), "mag"), -0.02, -0.08, -0.06)); g.add(at(box(0.04, 0.11, 0.05, M.rubber), 0, -0.04, 0.1, -0.3)); g.add(at(box(0.06, 0.1, 0.24, frameB), 0, 0.03, 0.32));
      g.add(at(named(box(0.012, 0.024, 0.06, M.brass), "bolt"), 0.045, 0.07, -0.02)); g.add(at(cyl(0.006, 0.26, M.steel), 0.03, -0.05, -0.58, -0.6)); g.add(at(cyl(0.006, 0.26, M.steel), -0.03, -0.05, -0.58, -0.6));
      muzzle(-0.81, 0.07); eject(-0.04, 0.05); break;
    }
    case "messer": { // oyster knife: short wide blade, wood handle, brass guard
      const blade = new THREE.Shape(); blade.moveTo(0, -0.018); blade.lineTo(0.12, -0.012); blade.quadraticCurveTo(0.16, 0, 0.13, 0.016); blade.lineTo(0, 0.02); blade.lineTo(0, -0.018);
      const bg = new THREE.ExtrudeGeometry(blade, { depth: 0.004, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.0015, bevelSegments: 1 }); bg.rotateY(Math.PI / 2); bg.translate(-0.002, 0, 0);
      g.add(at(new THREE.Mesh(bg, body ?? M.steelLight), 0, 0, -0.03)); g.add(at(box(0.03, 0.05, 0.012, M.brass), 0, 0, -0.025)); g.add(at(box(0.026, 0.034, 0.11, W, 0.01), 0, 0, 0.035)); g.add(at(box(0.028, 0.036, 0.012, M.brass), 0, 0, 0.095));
      muzzle(-0.16, 0); break;
    }
  }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; } });
  return g;
}

/** Grenades are buoys (Bojen) – colour coded by type. */
export function nadeModel(kind: GrenadeId): THREE.Group {
  const col = { nebel: 0xd8dde0, blitz: 0xf2c230, spreng: 0xc23a2a, brand: 0xe07820, koeder: 0x2f7fd0 }[kind];
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, metalness: 0.15 }), g = new THREE.Group();
  const pts = [new THREE.Vector2(0, -0.05), new THREE.Vector2(0.035, -0.045), new THREE.Vector2(0.042, -0.01), new THREE.Vector2(0.03, 0.03), new THREE.Vector2(0.012, 0.05), new THREE.Vector2(0, 0.052)];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 14), m)); g.add(at(cyl(0.043, 0.008, M.rubber, 14), 0, -0.012, 0, Math.PI / 2));
  g.add(at(box(0.008, 0.03, 0.008, M.steelLight), 0, 0.065, 0)); g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 12), M.brass), 0.0, 0.085, 0));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return g;
}

/** The resonator: brass frame, glass tube with a glowing core. Child "core" pulses. */
export function resonatorModel(): THREE.Group {
  const g = new THREE.Group();
  g.add(at(box(0.32, 0.05, 0.2, M.brass, 0.015), 0, 0.025, 0)); g.add(at(box(0.32, 0.04, 0.2, M.brass, 0.015), 0, 0.3, 0));
  for (const [x, z] of [[-0.14, -0.08], [0.14, -0.08], [-0.14, 0.08], [0.14, 0.08]]) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), M.brass), x, 0.165, z));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 18, 1, true), M.glass), 0, 0.165, 0));
  const core = named(new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x3fc8ff, emissiveIntensity: 2.5 })), "core"); at(core, 0, 0.165, 0); g.add(core);
  for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.006, 6, 20), M.brass), 0, 0.09 + i * 0.075, 0, Math.PI / 2));
  g.add(at(box(0.06, 0.03, 0.03, M.rubber), 0.12, 0.33, 0)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff4020, emissive: 0xff2010, emissiveIntensity: 3 })), 0.12, 0.35, 0));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return g;
}

// ---------- characters ----------
export interface Rig { root: THREE.Group; hips: THREE.Group; torso: THREE.Group; head: THREE.Group; armL: [THREE.Group, THREE.Group]; armR: [THREE.Group, THREE.Group]; legL: [THREE.Group, THREE.Group]; legR: [THREE.Group, THREE.Group]; hand: THREE.Group; mats: THREE.MeshStandardMaterial[] }
/** Segmented humanoid (parts parented to joints so the client can animate them). faction 0 = Deichwacht, 1 = Brandung. */
export function character(faction: 0 | 1, variant = 0): Rig {
  const coat = new THREE.MeshStandardMaterial({ color: faction === 0 ? (variant ? 0x165a62 : 0x0f4a52) : variant ? 0x9a4228 : 0xa8462a, roughness: faction === 0 ? 0.4 : 0.85, metalness: 0.05 });
  const accent = new THREE.MeshStandardMaterial({ color: faction === 0 ? 0xf2c230 : 0xe8d9b0, roughness: 0.5, emissive: faction === 0 ? 0x3a2a00 : 0x221a10, emissiveIntensity: 0.6 });
  const pants = new THREE.MeshStandardMaterial({ color: faction === 0 ? 0x1d2a30 : 0x6e604a, roughness: 0.8 });
  const skin = new THREE.MeshStandardMaterial({ color: variant ? 0x8a5a3c : 0xc99474, roughness: 0.7 });
  const dark = M.rubber;
  const part = (w: number, h: number, d: number, m: THREE.Material, y: number, r = 0.03) => at(box(w, h, d, m, r), 0, y, 0);
  const root = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group();
  hips.position.y = 0.95; root.add(hips);
  hips.add(part(0.34, 0.16, 0.2, pants, 0));
  torso.position.y = 0.06; hips.add(torso);
  torso.add(part(0.4, 0.5, 0.24, coat, 0.28, 0.06));
  if (faction === 0) { torso.add(at(box(0.41, 0.035, 0.245, accent), 0, 0.2, 0)); torso.add(at(box(0.41, 0.035, 0.245, accent), 0, 0.33, 0)); torso.add(at(box(0.3, 0.32, 0.08, dark, 0.02), 0, 0.3, 0.15)); }
  else { torso.add(at(cyl(0.07, 0.38, M.steelLight, 12), 0.09, 0.32, 0.17, Math.PI / 2)); torso.add(at(cyl(0.07, 0.38, M.steelLight, 12), -0.09, 0.32, 0.17, Math.PI / 2)); torso.add(at(box(0.36, 0.06, 0.26, M.sand), 0, 0.1, 0)); torso.add(at(box(0.42, 0.1, 0.26, accent, 0.03), 0, 0.5, 0.0)); }
  head.position.y = 0.58; torso.add(head);
  head.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), skin), 0, 0.12, -0.01));
  if (faction === 0) { // helmet with visor
    const hel = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0x0f3d44, roughness: 0.35, metalness: 0.3 })); at(hel, 0, 0.14, 0); head.add(hel);
    head.add(at(box(0.2, 0.07, 0.03, M.glass, 0.02), 0, 0.12, -0.11)); head.add(at(box(0.27, 0.02, 0.27, accent, 0.01), 0, 0.15, 0));
  } else { // hood + half mask
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), coat); at(hood, 0, 0.13, 0.015); head.add(hood);
    head.add(at(box(0.18, 0.08, 0.06, dark, 0.03), 0, 0.07, -0.085)); head.add(at(cyl(0.018, 0.02, M.steelLight), 0.04, 0.07, -0.12)); head.add(at(cyl(0.018, 0.02, M.steelLight), -0.04, 0.07, -0.12));
    head.add(at(box(0.16, 0.035, 0.02, M.lens, 0.01), 0, 0.14, -0.105));
  }
  const limb = (parent: THREE.Object3D, x: number, y: number, len: number, w: number, m: THREE.Material, m2: THREE.Material, len2: number, end?: (g: THREE.Group) => void): [THREE.Group, THREE.Group] => {
    const a = new THREE.Group(); a.position.set(x, y, 0); parent.add(a);
    a.add(at(box(w, len, w, m, w * 0.4), 0, -len / 2, 0));
    const b = new THREE.Group(); b.position.y = -len; a.add(b); b.add(at(box(w * 0.9, len2, w * 0.9, m2, w * 0.35), 0, -len2 / 2, 0)); end?.(b);
    return [a, b];
  };
  const hand = new THREE.Group();
  const armR = limb(torso, 0.25, 0.48, 0.28, 0.1, coat, coat, 0.26, (b) => { b.add(at(box(0.08, 0.09, 0.1, dark, 0.03), 0, -0.3, 0)); hand.position.set(0, -0.31, -0.02); b.add(hand); });
  const armL = limb(torso, -0.25, 0.48, 0.28, 0.1, coat, coat, 0.26, (b) => b.add(at(box(0.08, 0.09, 0.1, dark, 0.03), 0, -0.3, 0)));
  if (faction === 0) { armR[0].add(at(box(0.104, 0.03, 0.104, accent), 0, -0.2, 0)); armL[0].add(at(box(0.104, 0.03, 0.104, accent), 0, -0.2, 0)); }
  const legR = limb(hips, 0.1, -0.05, 0.43, 0.13, pants, pants, 0.42, (b) => b.add(at(box(0.12, 0.1, 0.24, dark, 0.03), 0, -0.44, -0.05)));
  const legL = limb(hips, -0.1, -0.05, 0.43, 0.13, pants, pants, 0.42, (b) => b.add(at(box(0.12, 0.1, 0.24, dark, 0.03), 0, -0.44, -0.05)));
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, hips, torso, head, armL, armR, legL, legR, hand, mats: [coat, accent, pants] };
}

/** First-person arms with gloves (3 glove variants). Returns left and right forearm groups. */
export function fpArms(faction: 0 | 1, glove = 0) {
  const sleeve = new THREE.MeshStandardMaterial({ color: faction === 0 ? 0x0f4a52 : 0xa8462a, roughness: faction === 0 ? 0.4 : 0.85 });
  const gm = new THREE.MeshStandardMaterial({ color: [0x1b1d1f, 0xc98a2e, 0x2d4f3c][glove] ?? 0x1b1d1f, roughness: glove === 1 ? 0.7 : 0.55, metalness: glove === 2 ? 0.2 : 0 });
  const cuff = new THREE.MeshStandardMaterial({ color: faction === 0 ? 0xf2c230 : 0xe8d9b0, roughness: 0.5 });
  const arm = (side: number) => {
    const g = new THREE.Group();
    g.add(at(box(0.075, 0.075, 0.34, sleeve, 0.03), 0, 0, 0.2)); g.add(at(box(0.082, 0.082, 0.04, cuff, 0.02), 0, 0, 0.04));
    const hand = new THREE.Group(); g.add(hand);
    hand.add(at(box(0.07, 0.045, 0.09, gm, 0.018), 0, 0, -0.03));
    for (let i = 0; i < 4; i++) hand.add(at(box(0.014, 0.016, 0.055, gm, 0.006), (i - 1.5) * 0.017, -0.01, -0.09, -0.4));
    hand.add(at(box(0.018, 0.018, 0.05, gm, 0.007), side * 0.04, 0.0, -0.04, 0, side * 0.6));
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = false; });
    return g;
  };
  return { left: arm(-1), right: arm(1) };
}

// ---------- props ----------
export function barrel(color: number) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.4 }), g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.05, 20), m), 0, 0.525, 0));
  for (const y of [0.25, 0.8]) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.018, 6, 24), m), 0, y, 0, Math.PI / 2));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10), M.steelLight), 0.2, 1.06, 0));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
export function bollard() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x23282b, roughness: 0.6, metalness: 0.6 }); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 14), m), 0, 0.275, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.1, 14), m), 0, 0.58, 0)); g.traverse((o) => { o.castShadow = true; }); return g; }
export function lamp() {
  const g = new THREE.Group();
  g.add(at(box(0.08, 0.5, 0.08, M.steel), 0, 0, 0.0)); g.add(at(box(0.06, 0.06, 0.5, M.steel), 0, 0.22, -0.25));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x0f4a52, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4 })); at(shade, 0, 0.12, -0.5); g.add(shade);
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M.glow), 0, 0.06, -0.5)); return g;
}
export function pump() {
  const g = new THREE.Group(); const paint = new THREE.MeshStandardMaterial({ color: 0x1d6b73, roughness: 0.45, metalness: 0.5 });
  g.add(at(box(1.9, 0.3, 1.9, M.steel, 0.04), 0, 0.15, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 1.5, 24), paint), 0, 1.0, 0));
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 8, 28), M.brass), 0, 1.6, 0, Math.PI / 2)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16), M.steel), 0, 1.95, 0));
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 24), M.brass); wheel.name = "wheel"; at(wheel, 0.85, 1.2, 0, 0, Math.PI / 2); g.add(wheel);
  g.add(at(cyl(0.18, 1.2, paint), -0.9, 0.7, 0, 0, Math.PI / 2)); g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
export function boat() {
  const g = new THREE.Group(); const hull = new THREE.MeshStandardMaterial({ color: 0x8a3422, roughness: 0.6 }), top = new THREE.MeshStandardMaterial({ color: 0xe4ddc8, roughness: 0.7 });
  const shape = new THREE.Shape(); shape.moveTo(-1.2, 0); shape.lineTo(1.2, 0); shape.lineTo(1.5, 0.7); shape.lineTo(-1.5, 0.7); shape.lineTo(-1.2, 0);
  const hg = new THREE.ExtrudeGeometry(shape, { depth: 5.5, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.3, bevelSegments: 2 }); hg.translate(0, 0, -2.75); g.add(new THREE.Mesh(hg, hull));
  g.add(at(box(1.8, 1.1, 1.6, top, 0.08), 0, 1.25, 0.6)); g.add(at(box(1.6, 0.35, 1.4, M.glass, 0.05), 0, 1.55, 0.6)); g.add(at(cyl(0.05, 2.2, M.steel), 0, 2.2, -0.6, Math.PI / 2));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
/** Harbour crane – the landmark of station B. */
export function crane() {
  const g = new THREE.Group(), y = new THREE.MeshStandardMaterial({ color: 0xd9a21e, roughness: 0.5, metalness: 0.4 });
  for (let i = 0; i < 8; i++) { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(at(box(0.16, 2.1, 0.16, y, 0.02), x, 1.05 + i * 2, z)); g.add(at(box(2.1, 0.1, 0.1, y), 0, i * 2 + 2, -1)); g.add(at(box(2.1, 0.1, 0.1, y), 0, i * 2 + 2, 1)); g.add(at(box(0.1, 0.1, 2.1, y), -1, i * 2 + 2, 0)); g.add(at(box(0.1, 0.1, 2.1, y), 1, i * 2 + 2, 0)); g.add(at(box(0.08, 2.8, 0.08, y), 0, i * 2 + 1, -1, 0, 0, 0.75)); }
  g.add(at(box(2.6, 2, 2.6, new THREE.MeshStandardMaterial({ color: 0x24303a, roughness: 0.5, metalness: 0.5 }), 0.1), 0, 17, 0));
  const jib = new THREE.Group(); jib.name = "jib"; jib.position.set(0, 18.2, 0); g.add(jib);
  jib.add(at(box(0.9, 0.9, 22, y, 0.05), 0, 0, -8)); jib.add(at(box(1.4, 1.6, 4, M.steel, 0.05), 0, -0.2, 4.5)); jib.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 9, 6), M.steel), 0, -4.5, -15));
  jib.add(at(box(0.8, 0.5, 0.5, y), 0, -9, -15));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; } }); return g;
}
export function lighthouse() {
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xa8302a, roughness: 0.6 }), white = new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.6 });
  for (let i = 0; i < 6; i++) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(2.4 - i * 0.22, 2.6 - i * 0.22, 3.4, 24), i % 2 ? white : red), 0, 1.7 + i * 3.4, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.2, 16), M.glass), 0, 21.4, 0)); const beacon = named(new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), M.glow), "beacon"); at(beacon, 0, 21.4, 0); g.add(beacon);
  g.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.6, 16), red), 0, 23.3, 0)); return g;
}
export function windTurbine() {
  const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.5 });
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.6, 60, 14), w), 0, 30, 0)); g.add(at(box(2, 2, 5, w, 0.4), 0, 60, 0.5));
  const rotor = named(new THREE.Group(), "rotor"); rotor.position.set(0, 60, -2.2); g.add(rotor);
  for (let i = 0; i < 3; i++) { const b = at(box(1.2, 26, 0.3, w, 0.15), 0, 13, 0); const p = new THREE.Group(); p.rotation.z = (i * Math.PI * 2) / 3; p.add(b); rotor.add(p); }
  return g;
}
