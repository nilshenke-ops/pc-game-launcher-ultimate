// All models are built here from code (bevelled boxes, lathes, cylinders) – no downloaded assets.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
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
  /** shared pistol details: rear serrations, notch sight with dots, hammer, trigger guard, screws */
  const pistol = (w: number, top: number, back: number) => {
    for (let i = 0; i < 6; i++) g.add(at(box(w + 0.0012, 0.022, 0.0022, M.rubber, 0.0005), 0, top - 0.017, back - 0.012 - i * 0.0052));
    g.add(at(box(w * 0.62, 0.018, 0.002, M.steelLight, 0.0008), 0, top - 0.02, back)); g.add(at(cyl(0.0035, 0.004, M.brass, 10), 0, top - 0.021, back + 0.001));
    for (const s of [-1, 1]) { g.add(at(box(0.0055, 0.008, 0.007, M.rubber, 0.001), s * 0.0065, top + 0.003, back - 0.008)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.0014, 8, 6), M.glow), s * 0.0065, top + 0.004, back - 0.004)); g.add(at(cyl(0.0028, 0.002, M.steelLight, 8), s * (w / 2 - 0.0005), top - 0.045, -0.02, 0, Math.PI / 2)); }
    g.add(at(box(0.006, 0.012, 0.007, M.steelLight, 0.002), 0, top - 0.003, back + 0.003, -0.5)); g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.0165, 0.0024, 8, 20), M.steel), 0, top - 0.071, -0.028, 0, Math.PI / 2));
    g.add(at(box(0.003, 0.016, 0.004, M.steelLight, 0.001), 0, top - 0.068, -0.026, 0.3)); g.add(at(box(0.0245, 0.012, 0.02, M.rubber, 0.005), 0, top - 0.055, back + 0.002));
  };
  /** shared rifle details: receiver plates, pins, selector, trigger guard, sling loop, butt pad ribs */
  const rifle = (w: number, stock: number) => {
    for (const s of [-1, 1]) { g.add(at(box(0.003, 0.034, 0.12, M.steel, 0.001), s * w / 2, 0.045, -0.03)); for (const [y, z] of [[0.03, 0.06], [0.03, -0.07], [0.066, 0.07]]) g.add(at(cyl(0.004, 0.003, M.steelLight, 10), s * (w / 2 + 0.001), y, z, 0, Math.PI / 2)); g.add(at(box(0.003, 0.005, 0.018, M.brass, 0.001), s * (w / 2 + 0.002), 0.035, 0.04, 0.5)); }
    g.add(at(box(0.004, 0.02, 0.02, M.rubber, 0.001), w / 2 + 0.0015, 0.068, -0.03)); g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.003, 8, 20), M.steel), 0, -0.004, 0.035, 0, Math.PI / 2)); g.add(at(box(0.004, 0.02, 0.005, M.steelLight, 0.001), 0, 0.002, 0.038, 0.3));
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0018, 6, 14), M.steelLight), w / 2, 0.02, stock - 0.06, 0, Math.PI / 2)); for (let i = 0; i < 4; i++) g.add(at(box(0.046, 0.003, 0.004, M.rubber, 0.001), 0, 0.055 - i * 0.02, stock + 0.012));
  };
  switch (id) {
    case "moewe": { // slim pistol, long slide, brass accents
      g.add(at(named(box(0.026, 0.031, 0.2, M.steel, 0.005), "bolt"), 0, 0.055, -0.06));
      g.add(at(box(0.0245, 0.022, 0.17, frameA, 0.005), 0, 0.028, -0.05));
      g.add(at(box(0.025, 0.1, 0.038, M.rubber, 0.008), 0, -0.03, 0.02, -0.25));
      g.add(at(named(box(0.024, 0.07, 0.03, M.steel), "mag"), 0, -0.07, 0.025, -0.25));
      g.add(at(box(0.004, 0.008, 0.012, M.brass, 0.001), 0, 0.074, -0.15));
      g.add(at(cyl(0.007, 0.02, M.steelLight), 0, 0.055, -0.165)); g.add(at(box(0.006, 0.02, 0.03, M.steel), 0, 0.003, -0.02));
      pistol(0.026, 0.0705, 0.04); muzzle(-0.17, 0.055); eject(-0.04, 0.07); break;
    }
    case "krabbe": { // chunky pistol, extended mag, compensator
      g.add(at(named(box(0.029, 0.034, 0.17, M.steel, 0.006), "bolt"), 0, 0.055, -0.05));
      g.add(at(box(0.0285, 0.026, 0.16, frameB, 0.006), 0, 0.026, -0.045));
      g.add(at(box(0.028, 0.1, 0.045, M.rubber, 0.009), 0, -0.03, 0.02, -0.2));
      g.add(at(named(box(0.03, 0.12, 0.034, M.steel), "mag"), 0, -0.095, 0.03, -0.2));
      g.add(at(box(0.031, 0.034, 0.04, M.steelLight, 0.005), 0, 0.055, -0.155)); for (let i = 0; i < 3; i++) g.add(at(box(0.024, 0.004, 0.006, M.rubber, 0.001), 0, 0.0715, -0.145 - i * 0.012));
      pistol(0.029, 0.072, 0.035); muzzle(-0.18, 0.055); eject(-0.03, 0.07); break;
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
      rifle(0.045, 0.29); g.add(at(box(0.01, 0.025, 0.012, M.steel), 0, 0.09, -0.15)); g.add(at(box(0.024, 0.02, 0.02, M.steel), 0, 0.09, 0.04));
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
      // open reflex sight: base, two posts, hood, tinted glass, brightness knob
      g.add(at(box(0.028, 0.012, 0.055, M.steel, 0.003), 0, 0.098, -0.02)); for (const s of [-1, 1]) g.add(at(box(0.0035, 0.034, 0.03, M.steel, 0.001), s * 0.0165, 0.12, -0.028)); g.add(at(box(0.0365, 0.0035, 0.032, M.steel, 0.001), 0, 0.138, -0.028)); g.add(at(box(0.03, 0.032, 0.0015, M.glass, 0.0005), 0, 0.12, -0.036)); g.add(at(cyl(0.006, 0.008, M.brass, 12), 0.018, 0.1, -0.005, 0, Math.PI / 2)); rifle(0.05, 0.35);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(at(box(0.003, 0.014, 0.026, M.rubber, 0.001), s * 0.0275, 0.056, -0.22 - i * 0.042));
      g.add(at(named(box(0.01, 0.014, 0.04, M.brass), "bolt"), 0.03, 0.07, 0.03)); muzzle(-0.68, 0.06); eject(-0.03); break;
    }
    case "brecher": { // attack rifle: wood furniture, curved mag, muzzle brake
      g.add(at(box(0.048, 0.07, 0.32, M.steel), 0, 0.05, -0.05)); g.add(at(box(0.055, 0.055, 0.22, W, 0.012), 0, 0.04, -0.32));
      g.add(at(cyl(0.012, 0.22, M.steel), 0, 0.075, -0.5)); g.add(at(box(0.03, 0.03, 0.08, M.steelLight), 0, 0.075, -0.64)); for (let i = 0; i < 3; i++) g.add(at(box(0.034, 0.006, 0.012, M.rubber), 0, 0.075, -0.62 - i * 0.02));
      const mag = named(new THREE.Group(), "mag"); for (let i = 0; i < 5; i++) mag.add(at(box(0.03, 0.05, 0.05, i % 2 ? M.steel : frameB), 0, -0.04 - i * 0.042, -0.012 * i * i * 0.6, 0.12 * i)); at(mag, 0, -0.01, -0.09); g.add(mag);
      g.add(at(box(0.036, 0.1, 0.045, W), 0, -0.03, 0.08, -0.3)); g.add(at(box(0.045, 0.08, 0.26, W, 0.012), 0, 0.02, 0.27, 0.06));
      rifle(0.048, 0.39); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.add(at(box(0.003, 0.012, 0.03, M.rubber, 0.001), s * 0.0275, 0.045, -0.25 - i * 0.045)); g.add(at(named(box(0.012, 0.02, 0.06, M.steelLight), "bolt"), 0.03, 0.07, -0.02)); g.add(at(box(0.008, 0.03, 0.01, M.steel), 0, 0.1, -0.58)); g.add(at(box(0.02, 0.02, 0.03, M.steel), 0, 0.095, 0.05));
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
/** Merges the direct mesh children of a group (one draw call per material); with `deep` everything below it. */
export function bake<T extends THREE.Group>(g: T, deep = false): T {
  const by = new Map<THREE.Material, THREE.BufferGeometry[]>(), gone: THREE.Mesh[] = [];
  const take = (o: THREE.Object3D, mat: THREE.Matrix4) => { for (const c of o.children) { c.updateMatrix(); const m = mat.clone().multiply(c.matrix), me = c as THREE.Mesh;
    if (me.isMesh && !me.name) { const q = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone(); for (const k of Object.keys(q.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") q.deleteAttribute(k); q.applyMatrix4(m); const l = by.get(me.material as THREE.Material) ?? []; l.push(q); by.set(me.material as THREE.Material, l); gone.push(me); }
    if (deep && c.children.length) take(c, m); } };
  take(g, new THREE.Matrix4()); for (const m of gone) m.removeFromParent();
  for (const [m, l] of by) { const o = new THREE.Mesh(mergeGeometries(l), m); o.castShadow = o.receiveShadow = true; g.add(o); }
  return g;
}

export interface Rig { root: THREE.Group; hips: THREE.Group; torso: THREE.Group; head: THREE.Group; armL: [THREE.Group, THREE.Group]; armR: [THREE.Group, THREE.Group]; legL: [THREE.Group, THREE.Group]; legR: [THREE.Group, THREE.Group]; hand: THREE.Group; mats: THREE.MeshStandardMaterial[] }
const JOINTS = ["hips", "torso", "head", "armL0", "armL1", "armR0", "armR1", "legL0", "legL1", "legR0", "legR1", "hand"] as const;
const rigCache = new Map<string, { root: THREE.Group; mats: THREE.MeshStandardMaterial[] }>();
/** Humanoid with joints the client can animate. faction 0 = Deichwacht, 1 = Brandung. Built once per look, then cloned (shared geometry). */
export function character(faction: 0 | 1, variant = 0): Rig {
  const key = `${faction}${variant}`; let t = rigCache.get(key); if (!t) { t = buildCharacter(faction, variant); rigCache.set(key, t); }
  const root = t.root.clone(true), j = Object.fromEntries(JOINTS.map((n) => [n, root.getObjectByName(n) as THREE.Group])) as Record<(typeof JOINTS)[number], THREE.Group>;
  return { root, hips: j.hips, torso: j.torso, head: j.head, armL: [j.armL0, j.armL1], armR: [j.armR0, j.armR1], legL: [j.legL0, j.legL1], legR: [j.legR0, j.legR1], hand: j.hand, mats: t.mats };
}
function buildCharacter(faction: 0 | 1, variant: number) {
  const dw = faction === 0, std = (color: number, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const coat = std(dw ? (variant ? 0x1a6a73 : 0x115058) : variant ? 0x9c4329 : 0xb04a2c, dw ? 0.38 : 0.85, 0.05);
  const accent = std(dw ? 0xf2c230 : 0xe8d9b0, 0.5); accent.emissive.setHex(dw ? 0x3a2a00 : 0x221a10); accent.emissiveIntensity = 0.6;
  const pants = std(dw ? 0x22323a : 0x75664e, 0.82), vest = std(dw ? 0x182126 : 0x4a3f30, 0.78), pouch = std(dw ? 0x243138 : 0x5d5040, 0.85), skin = std(variant ? 0x8a5a3c : 0xc99474, 0.62), boot = std(0x17191b, 0.7), glove = std(0x24282b, 0.8), shell = std(dw ? 0x0f434b : 0x5a2a1a, 0.32, 0.25);
  const group = (n: string, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = n; g.position.set(x, y, z); return g; };
  /** tapered, slightly flattened limb or torso section between two heights */
  const taper = (r0: number, r1: number, y0: number, y1: number, m: THREE.Material, sx = 1, sz = 1, seg = 18) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 1); g.scale(sx, 1, sz); return at(new THREE.Mesh(g, m), 0, (y0 + y1) / 2, 0); };
  const ball = (r: number, m: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 18, 14); g.scale(sx, sy, sz); return at(new THREE.Mesh(g, m), x, y, z); };
  const lathe = (pts: [number, number][], m: THREE.Material, sx = 1, sz = 1, seg = 24) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(pts.length * 4), seg); g.scale(sx, 1, sz); return new THREE.Mesh(g, m); };
  const root = new THREE.Group(), hips = group("hips", 0, 0.95), torso = group("torso", 0, 0.06), head = group("head", 0, 0.58); root.add(hips); hips.add(torso); torso.add(head);
  // pelvis, belt, holster
  hips.add(lathe([[0.02, -0.14], [0.13, -0.11], [0.165, 0], [0.155, 0.09]], pants, 1.08, 0.78)); hips.add(taper(0.165, 0.165, 0.045, 0.095, boot, 1.08, 0.8)); hips.add(at(box(0.06, 0.045, 0.02, M.brass, 0.008), 0, 0.07, -0.135));
  hips.add(at(box(0.05, 0.15, 0.09, boot, 0.015), 0.195, -0.06, 0)); hips.add(at(box(0.07, 0.09, 0.05, pouch, 0.015), -0.17, 0.03, -0.06)); hips.add(at(box(0.1, 0.09, 0.05, pouch, 0.015), 0.05, 0.03, 0.15));
  // jacket with waist, chest and shoulders
  torso.add(lathe([[0.15, 0], [0.152, 0.08], [0.175, 0.22], [0.198, 0.36], [0.185, 0.45], [0.12, 0.515], [0.062, 0.54]], coat, 1.06, 0.74));
  torso.add(taper(0.07, 0.058, 0.5, 0.6, dw ? coat : accent, 1, 1)); for (const s of [-1, 1]) torso.add(ball(0.082, coat, s * 0.205, 0.445, 0, 1, 0.95, 0.95));
  // plate carrier, pouches, straps
  torso.add(at(box(0.3, 0.33, 0.06, vest, 0.025), 0, 0.29, -0.135)); torso.add(at(box(0.3, 0.36, 0.05, vest, 0.025), 0, 0.29, 0.135)); for (const s of [-1, 1]) { torso.add(at(box(0.055, 0.03, 0.26, vest, 0.012), s * 0.105, 0.475, 0)); torso.add(at(box(0.03, 0.12, 0.24, vest, 0.012), s * 0.185, 0.2, 0)); }
  for (let i = -1; i <= 1; i++) torso.add(at(box(0.08, 0.12, 0.045, pouch, 0.012), i * 0.092, 0.19, -0.18)); torso.add(at(box(0.1, 0.05, 0.03, pouch, 0.01), -0.07, 0.36, -0.172)); torso.add(at(box(0.045, 0.1, 0.035, boot, 0.01), 0.1, 0.38, -0.172)); torso.add(at(cyl(0.005, 0.12, boot, 6), 0.115, 0.48, -0.17, Math.PI / 2));
  if (dw) { for (const y of [0.13, 0.415]) torso.add(taper(y > 0.3 ? 0.202 : 0.17, y > 0.3 ? 0.2 : 0.176, y - 0.018, y + 0.018, accent, 1.06, 0.76)); torso.add(at(box(0.17, 0.045, 0.012, accent, 0.004), 0, 0.41, 0.163)); torso.add(at(box(0.26, 0.24, 0.09, shell, 0.04), 0, 0.24, 0.2)); torso.add(at(cyl(0.012, 0.1, M.steelLight, 8), 0.09, 0.42, 0.2, Math.PI / 2)); }
  else { for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.28, 6, 14), s > 0 ? shell : M.steelLight); torso.add(at(b, s * 0.072, 0.28, 0.215)); torso.add(at(cyl(0.02, 0.05, M.brass, 10), s * 0.072, 0.5, 0.215, Math.PI / 2)); } for (const y of [0.2, 0.36]) torso.add(at(box(0.29, 0.025, 0.14, boot, 0.01), 0, y, 0.2)); torso.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.035, 10, 20), accent), 0, 0.545, -0.005, Math.PI / 2 - 0.15)); }
  // head
  head.add(ball(0.1, skin, 0, 0.125, -0.005, 0.86, 1.14, 1)); head.add(ball(0.06, skin, 0, 0.055, -0.035, 0.95, 0.75, 0.95)); head.add(at(box(0.022, 0.036, 0.03, skin, 0.01), 0, 0.115, -0.105)); for (const s of [-1, 1]) head.add(ball(0.022, skin, s * 0.09, 0.115, 0.005, 0.5, 1.2, 0.8));
  if (dw) { // rescue helmet with visor, lamp and chin strap
    head.add(lathe([[0.128, 0.115], [0.13, 0.15], [0.122, 0.2], [0.09, 0.248], [0.045, 0.268], [0.001, 0.272]], shell, 0.95, 1.1)); head.add(taper(0.146, 0.13, 0.112, 0.126, shell, 0.96, 1.16)); head.add(taper(0.131, 0.131, 0.132, 0.15, accent, 0.955, 1.105));
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.112, 0.07, 20, 1, true, Math.PI * 0.62, Math.PI * 0.76), new THREE.MeshStandardMaterial({ color: 0x14252b, roughness: 0.06, metalness: 0.75, side: THREE.DoubleSide })); head.add(at(v, 0, 0.115, 0));
    head.add(at(box(0.04, 0.03, 0.03, boot, 0.008), 0, 0.2, -0.13)); head.add(at(cyl(0.012, 0.01, M.lens, 12), 0, 0.2, -0.148)); for (const s of [-1, 1]) head.add(at(box(0.008, 0.11, 0.014, boot, 0.003), s * 0.09, 0.065, -0.015, 0.25));
  } else { // hood, goggles and respirator
    head.add(ball(0.13, coat, 0, 0.14, 0.028, 0.93, 1.12, 0.95)); head.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 10, 24), coat), 0, 0.13, -0.062, 0.08));
    head.add(at(box(0.15, 0.052, 0.035, boot, 0.018), 0, 0.142, -0.098)); for (const s of [-1, 1]) { head.add(at(cyl(0.024, 0.014, M.lens, 16), s * 0.036, 0.142, -0.118)); head.add(at(cyl(0.025, 0.04, vest, 14), s * 0.05, 0.05, -0.115, 0, s * -0.5)); head.add(at(cyl(0.02, 0.006, M.steelLight, 14), s * 0.06, 0.05, -0.136, 0, s * -0.5)); }
    head.add(ball(0.052, vest, 0, 0.066, -0.085, 1, 0.9, 0.9));
  }
  // arms: sleeve, elbow pad, glove with fingers
  const arm = (s: 1 | -1, n: string) => {
    const a = group(n + "0", s * 0.235, 0.46), b = group(n + "1", 0, -0.28); torso.add(a); a.add(b);
    a.add(taper(0.05, 0.066, -0.29, 0.01, coat)); a.add(ball(0.052, coat, 0, -0.285, 0)); a.add(at(box(0.075, 0.09, 0.045, vest, 0.02), 0, -0.285, 0.035)); a.add(at(box(0.02, 0.075, 0.075, accent, 0.008), s * 0.055, -0.1, 0));
    b.add(taper(0.036, 0.05, -0.235, 0, coat)); b.add(taper(0.043, 0.043, -0.245, -0.205, dw ? accent : pouch));
    b.add(at(box(0.05, 0.085, 0.075, glove, 0.02), 0, -0.285, 0)); for (let i = 0; i < 4; i++) b.add(at(box(0.017, 0.06, 0.017, glove, 0.007), -s * 0.008, -0.34, -0.028 + i * 0.0185, 0, 0, -s * 0.35)); b.add(at(box(0.018, 0.055, 0.02, glove, 0.008), -s * 0.02, -0.3, -0.045, -0.5));
    return b;
  };
  arm(-1, "armL"); const hand = group("hand", 0, -0.31, -0.02); arm(1, "armR").add(hand);
  // legs: thigh, knee pad, calf, boot
  for (const [s, n] of [[1, "legR"], [-1, "legL"]] as const) {
    const a = group(n + "0", s * 0.098, -0.05), b = group(n + "1", 0, -0.43); hips.add(a); a.add(b);
    a.add(taper(0.062, 0.088, -0.43, 0.02, pants, 1, 1.02)); a.add(ball(0.063, pants, 0, -0.43, 0)); a.add(at(box(0.035, 0.13, 0.1, pouch, 0.014), s * 0.085, -0.2, 0)); a.add(taper(0.083, 0.083, -0.17, -0.145, boot));
    b.add(at(box(0.1, 0.12, 0.04, vest, 0.02), 0, -0.01, -0.058)); b.add(taper(0.045, 0.064, -0.38, 0, pants, 1, 1.05)); b.add(taper(0.056, 0.056, -0.4, -0.27, boot, 1, 1.08)); b.add(at(box(0.098, 0.075, 0.25, boot, 0.03), 0, -0.435, -0.05)); b.add(at(box(0.104, 0.024, 0.262, glove, 0.01), 0, -0.468, -0.05)); if (dw) b.add(taper(0.058, 0.057, -0.26, -0.235, accent, 1, 1.05));
  }
  const all: THREE.Group[] = []; root.traverse((o) => { if ((o as THREE.Group).isGroup) all.push(o as THREE.Group); }); all.forEach((g) => bake(g));
  return { root, mats: [coat, accent, pants] };
}

/** First-person arms with gloves (3 glove variants). Returns left and right forearm groups. */
export function fpArms(faction: 0 | 1, glove = 0) {
  const sleeve = new THREE.MeshStandardMaterial({ color: faction === 0 ? 0x0f4a52 : 0xa8462a, roughness: faction === 0 ? 0.4 : 0.85 });
  const gm = new THREE.MeshStandardMaterial({ color: [0x1b1d1f, 0xc98a2e, 0x2d4f3c][glove] ?? 0x1b1d1f, roughness: glove === 1 ? 0.7 : 0.55, metalness: glove === 2 ? 0.2 : 0 });
  const cuff = new THREE.MeshStandardMaterial({ color: faction === 0 ? 0xf2c230 : 0xe8d9b0, roughness: 0.5 });
  const pad = new THREE.MeshStandardMaterial({ color: 0x2b3135, roughness: 0.6 });
  const arm = (side: number) => {
    const g = new THREE.Group(), hand = new THREE.Group();
    const sl = new THREE.LatheGeometry([[0.03, 0], [0.0335, 0.03], [0.0325, 0.07], [0.036, 0.1], [0.0355, 0.15], [0.041, 0.19], [0.042, 0.26], [0.047, 0.4]].map(([r, y]) => new THREE.Vector2(r, y)), 20); sl.rotateX(Math.PI / 2); g.add(at(new THREE.Mesh(sl, sleeve), 0, 0, 0.03));
    g.add(at(cyl(0.0355, 0.03, cuff, 20), 0, 0, 0.055)); g.add(at(cyl(0.031, 0.045, gm, 18), 0, 0, 0.02)); g.add(at(box(0.04, 0.012, 0.03, pad, 0.004), 0, 0.03, 0.02));
    g.add(hand); hand.add(at(box(0.066, 0.036, 0.084, gm, 0.016), 0, 0, -0.03)); hand.add(at(box(0.05, 0.01, 0.04, pad, 0.004), 0, 0.019, -0.035));
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.0165, l = [0.03, 0.034, 0.032, 0.026][i]; for (const [y, z, r] of [[0.002, -0.082, -0.35], [-0.018, -0.106, -1.2]]) { const c = new THREE.CapsuleGeometry(0.0078, l - 0.008, 5, 10); c.rotateX(Math.PI / 2); hand.add(at(new THREE.Mesh(c, gm), x, y, z, r)); } hand.add(at(box(0.012, 0.007, 0.014, pad, 0.003), x, 0.012, -0.07)); }
    const th = new THREE.CapsuleGeometry(0.0095, 0.036, 5, 10); th.rotateX(Math.PI / 2); hand.add(at(new THREE.Mesh(th, gm), side * -0.036, 0.004, -0.045, -0.1, side * 0.45));
    bake(g, true); g.traverse((o) => { o.castShadow = false; }); return g;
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
