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
  eye: new THREE.MeshStandardMaterial({ color: 0x0b1a22, metalness: 0.9, roughness: 0.08, envMapIntensity: 1.4 }),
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

/** Side profile (z, y) extruded across x with bevelled edges – gives receivers, stocks and grips a real silhouette. */
type P2 = [number, number];
const prof = (pts: P2[], w: number, m: THREE.Material, holes: P2[][] = [], bevel = 0.0035) => {
  const b = Math.min(bevel, w / 3), sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))); for (const h of holes) sh.holes.push(new THREE.Path(h.map(([z, y]) => new THREE.Vector2(z, y))));
  const g = new THREE.ExtrudeGeometry(sh, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -(w - 2 * b) / 2); g.rotateY(-Math.PI / 2);
  const q = g.attributes.position, uv = g.attributes.uv, k = m === M.wood ? 1.1 : 2.4; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getZ(i) * k + 0.31, (q.getY(i) + q.getX(i)) * k + 0.17); return new THREE.Mesh(g, m);
};
/** Rounded slot outline for handguards and stocks. */
const slot = (z0: number, z1: number, y: number, h: number): P2[] => [[z0 + h / 2, y - h / 2], [z1 - h / 2, y - h / 2], [z1, y], [z1 - h / 2, y + h / 2], [z0 + h / 2, y + h / 2], [z0, y]];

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
  /** shared long-gun parts */
  const sides = (f: (k: number) => void) => { for (const k of [-1, 1]) f(k); };
  const rail = (z0: number, z1: number, y: number, w = 0.021) => { g.add(at(box(w * 0.72, 0.006, z1 - z0, M.steel, 0.001), 0, y - 0.004, (z0 + z1) / 2)); for (let z = z0 + 0.006; z < z1 - 0.004; z += 0.0125) g.add(at(box(w, 0.005, 0.0068, M.steel, 0.001), 0, y + 0.0005, z)); };
  const grip = (m: THREE.Material, z = 0) => { g.add(at(prof([[0.03, 0.02], [0.074, 0.02], [0.081, 0.004], [0.088, -0.03], [0.105, -0.088], [0.1, -0.098], [0.068, -0.1], [0.06, -0.09], [0.05, -0.045], [0.042, -0.01]], 0.031, m, [], 0.008), 0, 0, z)); for (let i = 0; i < 5; i++) sides((k) => g.add(at(box(0.002, 0.003, 0.024, M.rubber, 0.0008), k * 0.0155, -0.03 - i * 0.011, z + 0.074 + i * 0.0042, 0.1))); };
  const guard = (z = 0, y = 0.012) => { g.add(at(prof([[-0.035, 0], [-0.03, -0.03], [-0.02, -0.036], [0.03, -0.036], [0.05, -0.02], [0.056, -0.022], [0.034, -0.042], [-0.024, -0.042], [-0.036, -0.033], [-0.042, 0]], 0.012, M.steel, [], 0.0015), 0, y, z)); g.add(at(prof([[0.004, 0], [0.01, 0], [0.008, -0.014], [0.0, -0.025], [-0.002, -0.022], [0.003, -0.012]], 0.007, M.steelLight, [], 0.0012), 0, y, z)); };
  const pins = (w: number, l: P2[]) => sides((k) => { for (const [z, y] of l) { g.add(at(cyl(0.0042, 0.002, M.steelLight, 14), k * (w / 2 + 0.0004), y, z, 0, Math.PI / 2)); g.add(at(box(0.0008, 0.0012, 0.005, M.rubber, 0.0003), k * (w / 2 + 0.0014), y, z, 0.6)); } });
  const port = (w: number, z: number, y: number, l: number, h = 0.02) => { g.add(at(box(0.002, h, l, M.rubber, 0.0008), w / 2 + 0.0002, y, z)); g.add(at(box(0.0026, h * 0.5, l * 0.86, M.steelLight, 0.001), w / 2, y + h * 0.12, z)); };
  const drum = (r: number, r2: number, l: number, y: number, z: number, m: THREE.Material = M.steel) => g.add(at(cyl(r, l, m, 24, r2), 0, y, z));
  /** Scope as one turned tube: objective bell in front, eyepiece behind, turrets, two mounts that reach down to the rail. */
  const scope = (y: number, z0: number, z1: number, r: number, foot: number, mounts: number[]) => {
    const L = z1 - z0, geo = new THREE.LatheGeometry(([[r * 1.12, 0], [r * 1.42, 0.004], [r * 1.42, L * 0.2], [r, L * 0.3], [r, L * 0.72], [r * 1.22, L * 0.8], [r * 1.22, L - 0.004], [r * 1.05, L]] as P2[]).map(([a, h]) => new THREE.Vector2(a, h)), 32); geo.rotateX(Math.PI / 2); g.add(at(new THREE.Mesh(geo, M.steel), 0, y, z0));
    drum(r * 1.25, r * 1.25, 0.003, y, z0 + 0.006, M.lens); drum(r * 1.05, r * 1.05, 0.002, y, z1 - 0.003, M.eye); for (const z of [z1 - 0.012, z1 - 0.018, z1 - 0.024]) drum(r * 1.26, r * 1.26, 0.003, y, z, M.rubber);
    const c = (z0 + z1) / 2; g.add(at(cyl(r * 0.52, 0.016, M.steel, 20), 0, y + r + 0.006, c, Math.PI / 2)); g.add(at(cyl(r * 0.55, 0.004, M.brass, 20), 0, y + r + 0.013, c, Math.PI / 2)); g.add(at(cyl(r * 0.52, 0.016, M.steel, 20), r + 0.006, y, c, 0, Math.PI / 2));
    for (const z of mounts) { drum(r + 0.0035, r + 0.0035, 0.014, y, z, M.brass); g.add(at(box(0.018, y - r - foot + 0.004, 0.014, M.brass, 0.002), 0, (y - r + foot) / 2, z)); g.add(at(box(0.026, 0.008, 0.02, M.steel, 0.002), 0, foot + 0.002, z)); }
  };
  const bipod = (z: number, y: number) => sides((k) => { g.add(at(cyl(0.0055, 0.2, M.steel, 12), k * 0.02, y - 0.012, z + 0.1, 0.08)); g.add(at(cyl(0.007, 0.03, M.rubber, 12), k * 0.02, y - 0.02, z + 0.21, 0.08)); });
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
    case "stint": { // compact SMG: stamped receiver, vented shroud, folding wire stock
      g.add(prof([[-0.19, 0.03], [-0.19, 0.074], [-0.18, 0.08], [0.07, 0.08], [0.085, 0.066], [0.088, 0.03], [0.07, 0.014], [-0.03, 0.014], [-0.034, -0.02], [-0.085, -0.014], [-0.085, 0.022]], 0.036, frameA));
      g.add(prof([[-0.35, 0.034], [-0.35, 0.07], [-0.19, 0.076], [-0.19, 0.03]], 0.031, M.steel, [slot(-0.335, -0.3, 0.054, 0.012), slot(-0.292, -0.257, 0.054, 0.012), slot(-0.249, -0.214, 0.054, 0.012)]));
      drum(0.0085, 0.0085, 0.2, 0.054, -0.28, M.steelLight); drum(0.012, 0.0125, 0.03, 0.054, -0.365);
      g.add(at(named(prof([[-0.02, 0], [0.018, 0], [0.024, -0.165], [-0.012, -0.168]], 0.024, M.steel), "mag"), 0, -0.008, -0.062));
      grip(M.rubber, -0.008); guard(-0.004); port(0.036, -0.06, 0.058, 0.055); pins(0.036, [[0.05, 0.03], [-0.02, 0.026], [0.06, 0.062]]); rail(-0.16, 0.04, 0.0865);
      g.add(at(named(box(0.018, 0.009, 0.012, M.steelLight, 0.003), "bolt"), -0.022, 0.066, -0.11));
      sides((k) => { g.add(at(cyl(0.0042, 0.21, M.steelLight, 12), k * 0.014, 0.05, 0.185)); }); g.add(at(box(0.036, 0.012, 0.012, M.steel, 0.003), 0, 0.05, 0.092)); g.add(prof([[0.284, 0.066], [0.297, 0.068], [0.3, -0.03], [0.288, -0.036]], 0.034, M.rubber));
      g.add(at(box(0.003, 0.016, 0.006, M.steel, 0.001), 0, 0.097, -0.15)); sides((k) => g.add(at(box(0.004, 0.014, 0.01, M.steel, 0.001), k * 0.007, 0.096, 0.025)));
      muzzle(-0.385, 0.054); eject(-0.04, 0.062); break;
    }
    case "kescher": { // pump shotgun: steel receiver, walnut stock and ribbed fore-end, tube magazine
      g.add(prof([[-0.16, 0.022], [-0.16, 0.084], [0.03, 0.086], [0.066, 0.076], [0.078, 0.05], [0.07, 0.018], [-0.02, 0.012]], 0.037, M.steel)); drum(0.0125, 0.0115, 0.56, 0.07, -0.43); drum(0.0115, 0.0115, 0.42, 0.041, -0.36, M.steelLight); drum(0.0145, 0.0145, 0.018, 0.041, -0.575);
      g.add(at(box(0.012, 0.004, 0.52, M.steel, 0.001), 0, 0.084, -0.42)); for (const z of [-0.3, -0.42, -0.54]) g.add(at(box(0.018, 0.045, 0.012, M.steel, 0.004), 0, 0.056, z));
      const pump = named(new THREE.Group(), "bolt"); pump.add(prof([[-0.09, -0.012], [-0.085, 0.016], [0.08, 0.02], [0.088, -0.006], [0.07, -0.024], [-0.075, -0.022]], 0.044, W, [], 0.009)); for (let i = 0; i < 9; i++) pump.add(at(box(0.0455, 0.022, 0.0035, M.rubber, 0.001), 0, -0.002, -0.066 + i * 0.0155)); at(pump, 0, 0.041, -0.33); g.add(pump);
      g.add(prof([[0.06, 0.07], [0.1, 0.062], [0.135, 0.042], [0.2, 0.05], [0.37, 0.05], [0.378, -0.075], [0.33, -0.068], [0.2, -0.026], [0.14, -0.03], [0.1, -0.05], [0.078, -0.044], [0.07, 0.016]], 0.034, W, [], 0.01)); g.add(prof([[0.37, 0.052], [0.388, 0.05], [0.394, -0.076], [0.376, -0.078]], 0.036, M.rubber));
      guard(0.004, 0.014); port(0.037, -0.055, 0.06, 0.07, 0.022); pins(0.037, [[0.03, 0.03], [-0.03, 0.026]]); g.add(at(named(box(0.018, 0.006, 0.05, M.brass, 0.002), "mag"), 0, 0.014, -0.06));
      for (let i = 0; i < 4; i++) { g.add(at(cyl(0.0085, 0.038, frameB, 16), -0.0275, 0.05, -0.1 + i * 0.022, Math.PI / 2)); g.add(at(cyl(0.0088, 0.01, M.brass, 16), -0.0275, 0.028, -0.1 + i * 0.022, Math.PI / 2)); } g.add(at(box(0.006, 0.02, 0.09, M.rubber, 0.002), -0.0205, 0.046, -0.067));
      g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.0035, 12, 8), M.brass), 0, 0.09, -0.69)); muzzle(-0.72, 0.07); eject(-0.03, 0.065); break;
    }
    case "lotse": { // defence rifle: slotted handguard, full rail, straight mag, adjustable stock, reflex sight
      g.add(prof([[-0.19, 0.05], [-0.19, 0.082], [0.07, 0.082], [0.088, 0.072], [0.088, 0.05]], 0.034, frameA)); g.add(prof([[-0.13, 0.052], [0.09, 0.052], [0.094, 0.03], [0.07, 0.014], [-0.03, 0.012], [-0.044, -0.024], [-0.118, -0.016], [-0.12, 0.03]], 0.031, frameA));
      g.add(prof([[-0.5, 0.036], [-0.5, 0.078], [-0.19, 0.082], [-0.19, 0.03], [-0.44, 0.03]], 0.037, frameA, [slot(-0.475, -0.415, 0.057, 0.014), slot(-0.4, -0.34, 0.057, 0.014), slot(-0.325, -0.265, 0.057, 0.014)])); drum(0.0095, 0.0095, 0.46, 0.057, -0.41, M.steelLight); drum(0.0135, 0.0135, 0.055, 0.057, -0.65); for (let i = 0; i < 3; i++) g.add(at(box(0.0285, 0.0055, 0.007, M.rubber, 0.001), 0, 0.06, -0.635 - i * 0.013));
      rail(-0.49, 0.07, 0.0885);
      g.add(at(named(prof([[-0.026, 0], [0.026, 0], [0.012, -0.09], [-0.002, -0.17], [-0.056, -0.162], [-0.04, -0.08]], 0.023, M.steel, [slot(-0.03, 0.004, -0.06, 0.006), slot(-0.034, 0, -0.078, 0.006), slot(-0.04, -0.006, -0.096, 0.006)], 0.002), "mag"), 0, -0.012, -0.08));
      grip(M.rubber, 0.004); guard(0.002, 0.014); port(0.034, -0.065, 0.066, 0.062, 0.017); pins(0.031, [[0.07, 0.034], [-0.022, 0.03], [0.034, 0.034]]); sides((k) => g.add(at(box(0.0025, 0.0045, 0.018, M.brass, 0.001), k * 0.0165, 0.033, 0.05, 0.35)));
      drum(0.0125, 0.0125, 0.14, 0.06, 0.155, M.steelLight); g.add(prof([[0.15, 0.08], [0.33, 0.082], [0.338, 0.07], [0.338, -0.04], [0.318, -0.044], [0.25, 0.026], [0.16, 0.036]], 0.031, frameA, [[[0.225, 0.045], [0.3, 0.028], [0.314, 0.02], [0.314, 0.05], [0.3, 0.056], [0.235, 0.056]]], 0.006)); g.add(prof([[0.336, 0.083], [0.35, 0.08], [0.352, -0.042], [0.336, -0.046]], 0.033, M.rubber));
      // reflex sight: slim base, thin hood, tinted glass, brightness knob
      g.add(at(prof([[-0.03, 0], [0.026, 0], [0.024, 0.01], [-0.004, 0.012], [-0.012, 0.016], [-0.03, 0.016]], 0.026, M.steel, [], 0.002), 0, 0.09, -0.03)); sides((k) => g.add(at(box(0.0022, 0.03, 0.012, M.steel, 0.001), k * 0.0135, 0.12, -0.05))); g.add(at(box(0.029, 0.0022, 0.012, M.steel, 0.001), 0, 0.1355, -0.05)); g.add(at(box(0.026, 0.028, 0.0012, M.glass, 0.0004), 0, 0.12, -0.051)); g.add(at(cyl(0.005, 0.006, M.brass, 16), 0.0145, 0.098, -0.02, 0, Math.PI / 2));
      g.add(at(named(box(0.03, 0.007, 0.014, M.steelLight, 0.002), "bolt"), 0, 0.078, 0.085)); muzzle(-0.69, 0.057); eject(-0.04, 0.068); break;
    }
    case "brecher": { // attack rifle: rounded steel cover, walnut furniture, curved ribbed magazine, slanted brake
      g.add(prof([[-0.2, 0.026], [-0.2, 0.062], [0.085, 0.062], [0.096, 0.05], [0.092, 0.02], [0.07, 0.01], [-0.12, 0.01]], 0.034, M.steel)); g.add(prof([[-0.17, 0.058], [-0.165, 0.082], [-0.14, 0.088], [0.05, 0.088], [0.076, 0.078], [0.086, 0.058]], 0.032, M.steel, [], 0.009)); for (let i = 0; i < 5; i++) g.add(at(box(0.0335, 0.012, 0.004, M.steel, 0.0015), 0, 0.077, -0.02 + i * 0.018));
      g.add(prof([[-0.4, 0.03], [-0.4, 0.056], [-0.2, 0.06], [-0.2, 0.018], [-0.25, 0.012], [-0.37, 0.018]], 0.042, W, [], 0.011)); g.add(prof([[-0.385, 0.062], [-0.38, 0.086], [-0.21, 0.09], [-0.2, 0.064]], 0.034, W, [slot(-0.36, -0.32, 0.075, 0.007), slot(-0.31, -0.27, 0.075, 0.007), slot(-0.26, -0.22, 0.075, 0.007)], 0.008));
      drum(0.0095, 0.0095, 0.3, 0.048, -0.53, M.steelLight); drum(0.0075, 0.0075, 0.16, 0.078, -0.45); g.add(prof([[-0.545, 0.04], [-0.53, 0.088], [-0.515, 0.09], [-0.51, 0.04]], 0.02, M.steel)); drum(0.014, 0.0145, 0.06, 0.048, -0.69); for (let i = 0; i < 2; i++) g.add(at(box(0.031, 0.01, 0.01, M.rubber, 0.001), 0, 0.052, -0.68 - i * 0.02));
      const mag = named(new THREE.Group(), "mag"), curve: P2[] = [], back: P2[] = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * 0.95; curve.push([-0.03 - 0.2 * (1 - Math.cos(a)), -0.2 * Math.sin(a)]); back.push([0.025 - 0.255 * (1 - Math.cos(a)) + 0.008 * i / 10, -0.245 * Math.sin(a)]); } mag.add(prof([...curve, ...back.reverse()], 0.024, frameB)); for (let i = 1; i < 6; i++) { const a = i / 6 * 0.95; sides((k) => mag.add(at(box(0.0025, 0.004, 0.044, M.steel, 0.001), k * 0.012, -0.222 * Math.sin(a), -0.003 - 0.227 * (1 - Math.cos(a)), a))); } at(mag, 0, 0.004, -0.075); g.add(mag);
      grip(W, 0.006); guard(0.002, 0.012); port(0.034, -0.06, 0.068, 0.075, 0.018); pins(0.034, [[0.07, 0.03], [-0.02, 0.026], [0.03, 0.026], [-0.17, 0.04]]); g.add(at(prof([[-0.05, 0], [0.05, -0.006], [0.052, -0.014], [-0.048, -0.006]], 0.003, M.steelLight, [], 0.0008), 0.0185, 0.05, 0.02));
      g.add(prof([[0.09, 0.056], [0.12, 0.052], [0.34, 0.036], [0.345, -0.078], [0.32, -0.074], [0.17, -0.004], [0.092, 0.012]], 0.032, W, [], 0.01)); g.add(prof([[0.337, 0.038], [0.353, 0.035], [0.356, -0.078], [0.34, -0.081]], 0.034, M.steel));
      g.add(at(named(box(0.022, 0.01, 0.012, M.steelLight, 0.003), "bolt"), 0.024, 0.07, -0.035)); g.add(at(box(0.003, 0.026, 0.006, M.steel, 0.001), 0, 0.1, -0.528)); sides((k) => g.add(at(box(0.003, 0.02, 0.012, M.steel, 0.001), k * 0.0075, 0.1, -0.528))); g.add(at(prof([[-0.03, 0], [0.02, 0], [0.022, 0.012], [0.014, 0.012], [-0.03, 0.003]], 0.016, M.steel, [], 0.0015), 0, 0.088, -0.18));
      muzzle(-0.72, 0.048); eject(-0.04, 0.07); break;
    }
    case "dorn": { // light bolt-action: one-piece walnut stock with thumbhole, slim scope on brass mounts
      g.add(prof([[-0.44, 0.03], [-0.43, 0.052], [0.05, 0.056], [0.085, 0.05], [0.105, 0.03], [0.16, 0.05], [0.36, 0.054], [0.366, -0.07], [0.34, -0.066], [0.24, -0.032], [0.17, -0.05], [0.125, -0.1], [0.092, -0.1], [0.07, -0.04], [0.055, 0.01], [-0.12, 0.004], [-0.36, 0.014]], 0.036, W, [[[0.108, 0.006], [0.14, 0.016], [0.17, 0.012], [0.176, -0.008], [0.15, -0.03], [0.124, -0.034], [0.108, -0.016]]], 0.01)); g.add(prof([[0.36, 0.055], [0.376, 0.052], [0.381, -0.072], [0.363, -0.074]], 0.037, M.rubber));
      g.add(prof([[-0.16, 0.05], [-0.16, 0.078], [0.05, 0.078], [0.076, 0.068], [0.08, 0.05]], 0.027, M.steel)); drum(0.0125, 0.0095, 0.6, 0.066, -0.46); drum(0.0125, 0.0125, 0.03, 0.066, -0.75, M.brass); rail(-0.15, 0.05, 0.083, 0.018); scope(0.118, -0.2, 0.055, 0.0135, 0.086, [-0.11, -0.01]);
      const bolt = named(new THREE.Group(), "bolt"); bolt.add(at(cyl(0.0075, 0.06, M.steelLight, 18), 0, 0, 0)); bolt.add(at(cyl(0.004, 0.04, M.steelLight, 12), 0.022, -0.012, 0.018, 0, Math.PI / 2, 0)); bolt.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.0085, 18, 12), M.steelLight), 0.043, -0.012, 0.018)); at(bolt, 0, 0.066, 0.07); g.add(bolt);
      guard(0.02, 0.008); port(0.027, -0.05, 0.068, 0.075, 0.013); g.add(at(named(prof([[-0.035, 0], [0.03, 0], [0.028, -0.045], [-0.032, -0.04]], 0.022, M.steel), "mag"), 0, 0.006, -0.055));
      muzzle(-0.77, 0.066); eject(-0.03, 0.075); break;
    }
    case "leuchtturm": { // heavy sniper: skeleton chassis, fluted barrel with big brake, large scope with brass rings, bipod
      g.add(prof([[-0.25, 0.024], [-0.25, 0.066], [0.06, 0.07], [0.1, 0.056], [0.106, 0.026], [0.07, 0.008], [-0.03, 0.006], [-0.04, -0.012], [-0.13, -0.012], [-0.14, 0.012]], 0.044, frameA)); g.add(prof([[-0.5, 0.028], [-0.5, 0.05], [-0.25, 0.062], [-0.25, 0.018], [-0.46, 0.016]], 0.042, frameA, [slot(-0.47, -0.41, 0.036, 0.012), slot(-0.395, -0.335, 0.037, 0.012), slot(-0.32, -0.26, 0.039, 0.012)]));
      g.add(prof([[-0.22, 0.066], [-0.22, 0.092], [0.06, 0.092], [0.086, 0.08], [0.09, 0.064]], 0.033, M.steel)); drum(0.0165, 0.013, 0.68, 0.078, -0.55); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(at(box(0.004, 0.004, 0.36, M.rubber, 0.0015), Math.cos(a) * 0.014, 0.078 + Math.sin(a) * 0.014, -0.6)); }
      g.add(prof([[-1.01, 0.056], [-1.02, 0.078], [-1.01, 0.1], [-0.89, 0.096], [-0.88, 0.078], [-0.89, 0.06]], 0.036, M.steelLight, [slot(-0.995, -0.96, 0.078, 0.02), slot(-0.945, -0.91, 0.078, 0.02)]));
      rail(-0.21, 0.06, 0.0975); scope(0.146, -0.28, 0.055, 0.0175, 0.101, [-0.16, -0.03]);
      g.add(prof([[0.1, 0.06], [0.35, 0.064], [0.362, 0.054], [0.362, -0.078], [0.334, -0.082], [0.27, -0.03], [0.15, 0.0], [0.1, 0.016]], 0.034, frameA, [[[0.15, 0.036], [0.25, 0.018], [0.325, -0.03], [0.338, -0.024], [0.338, 0.036], [0.33, 0.042]]], 0.006)); g.add(at(box(0.034, 0.016, 0.13, M.rubber, 0.007), 0, 0.074, 0.25)); g.add(prof([[0.36, 0.066], [0.38, 0.062], [0.384, -0.08], [0.36, -0.084]], 0.038, M.rubber));
      grip(M.rubber, 0.01); guard(0.006, 0.01); port(0.033, -0.07, 0.08, 0.09, 0.016); pins(0.044, [[0.075, 0.034], [-0.02, 0.03], [-0.2, 0.04], [-0.12, 0.012]]);
      g.add(at(named(prof([[-0.042, 0], [0.036, 0], [0.032, -0.085], [-0.046, -0.078]], 0.03, M.steel, [slot(-0.032, 0.02, -0.03, 0.006), slot(-0.034, 0.018, -0.048, 0.006)], 0.002), "mag"), 0, -0.008, -0.085));
      const bolt = named(new THREE.Group(), "bolt"); bolt.add(cyl(0.0095, 0.06, M.steelLight, 20)); bolt.add(at(cyl(0.005, 0.045, M.steelLight, 14), 0.026, -0.014, 0.018, 0, Math.PI / 2)); bolt.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.011, 18, 12), M.brass), 0.052, -0.014, 0.018)); at(bolt, 0, 0.078, 0.085); g.add(bolt);
      bipod(-0.47, 0.012); muzzle(-1.03, 0.078); eject(-0.03, 0.085); break;
    }
    case "walross": { // machine gun: riveted receiver, finned barrel, carry handle, box magazine with belt
      g.add(prof([[-0.24, 0.012], [-0.24, 0.07], [0.09, 0.07], [0.104, 0.054], [0.1, 0.012], [0.07, 0.0], [-0.2, 0.0]], 0.05, M.steel)); g.add(prof([[-0.2, 0.066], [-0.19, 0.092], [0.04, 0.096], [0.084, 0.084], [0.094, 0.066]], 0.044, frameB, [], 0.007)); drum(0.013, 0.013, 0.56, 0.056, -0.5);
      for (let i = 0; i < 12; i++) drum(0.0245, 0.0245, 0.0055, 0.056, -0.26 - i * 0.022, M.steelLight); drum(0.022, 0.0165, 0.07, 0.056, -0.79); for (let i = 0; i < 3; i++) g.add(at(box(0.046, 0.008, 0.008, M.rubber, 0.001), 0, 0.06, -0.77 - i * 0.016)); drum(0.0075, 0.0075, 0.3, 0.022, -0.39);
      // carry handle on a slim bracket, folded to the side
      sides((k) => g.add(at(box(0.006, 0.04, 0.008, M.steel, 0.002), 0.012, 0.115, -0.17 + k * 0.045, 0, 0, -0.35))); g.add(at(cyl(0.0095, 0.11, M.rubber, 20), 0.02, 0.137, -0.17));
      const mag = named(new THREE.Group(), "mag"); mag.add(prof([[-0.075, 0.0], [0.055, 0.0], [0.06, -0.02], [0.05, -0.125], [-0.07, -0.125], [-0.08, -0.02]], 0.07, frameB, [], 0.008)); mag.add(at(box(0.072, 0.012, 0.09, M.steel, 0.003), 0, -0.045, -0.01)); mag.add(at(box(0.072, 0.012, 0.09, M.steel, 0.003), 0, -0.085, -0.01)); at(mag, -0.012, 0.0, -0.09); g.add(mag);
      for (let i = 0; i < 6; i++) g.add(at(cyl(0.0048, 0.044, M.brass, 12), -0.03 - Math.sin(i * 0.3) * 0.012, 0.062 - i * 0.0115, -0.075)); g.add(at(box(0.012, 0.006, 0.07, M.steel, 0.002), -0.03, 0.074, -0.075));
      grip(M.rubber, 0.012); guard(0.008, 0.002); pins(0.05, [[0.08, 0.03], [-0.02, 0.012], [-0.21, 0.02], [-0.21, 0.056], [0.04, 0.056], [-0.12, 0.056]]); port(0.05, -0.05, 0.045, 0.07, 0.018);
      g.add(prof([[0.1, 0.062], [0.17, 0.062], [0.33, 0.056], [0.338, -0.066], [0.31, -0.066], [0.22, -0.006], [0.102, 0.014]], 0.036, frameB, [[[0.22, 0.034], [0.3, 0.004], [0.316, 0.01], [0.314, 0.034], [0.3, 0.04]]], 0.009)); g.add(prof([[0.331, 0.058], [0.35, 0.054], [0.354, -0.066], [0.334, -0.07]], 0.04, M.rubber));
      g.add(at(named(box(0.024, 0.012, 0.014, M.brass, 0.003), "bolt"), 0.032, 0.058, -0.02)); g.add(at(box(0.003, 0.02, 0.006, M.steel, 0.001), 0, 0.09, -0.52)); sides((k) => g.add(at(box(0.004, 0.012, 0.01, M.steel, 0.001), k * 0.007, 0.103, 0.03)));
      bipod(-0.52, 0.03); muzzle(-0.83, 0.056); eject(-0.04, 0.045); break;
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
