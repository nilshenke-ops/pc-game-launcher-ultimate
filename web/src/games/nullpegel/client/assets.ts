// Loads the models and scanned surfaces from public/nullpegel once and keeps them for the whole session.
// Sources and licences: docs/nullpegel/README.md (Poly Haven CC0, Microsoft Rocketbox MIT); built by tools/nullpegel.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";

export const SURFACES = ["plaster", "plaster2", "stone", "rubble", "ashlar", "cobble", "gravel", "oldroad", "roof", "planks", "beams", "cloth", "metal"] as const;
export type Surface = (typeof SURFACES)[number];
export const PROPS = ["cask", "drum", "chest", "mil", "gate", "lantern", "pot", "bucket", "ship"] as const;
export type Prop = (typeof PROPS)[number];
export const PEOPLE = ["d0", "d1", "b0", "b1", "arms_d", "arms_b"] as const;
export const GUNS = ["moewe", "krabbe", "anker", "stint", "kescher", "lotse", "brecher", "dorn", "leuchtturm", "walross", "messer", "nades"] as const;

const tex = new Map<string, THREE.Texture>(), glb = new Map<string, THREE.Group>(); let env: THREE.DataTexture | null = null;
export const surface = (n: Surface, k: "c" | "n") => tex.get(`${n}_${k}`)!;
export const picture = (n: "sky" | "ivy") => tex.get(n)!;
export const skyEnv = () => env!;
/** The loaded scene of a model. Shared: clone it before changing anything. */
export const model = (n: string) => { const g = glb.get(n); if (!g) throw new Error(`Nullpegel: Modell „${n}“ fehlt`); return g; };
export const ready = () => job !== null && done;

let job: Promise<void> | null = null, done = false;
const listeners = new Set<(k: number) => void>();
const small = () => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
/** Fetch everything (once); `onProgress` gets 0…1. After an error the next call starts again. */
export function loadAssets(onProgress: (k: number) => void): Promise<void> {
  listeners.add(onProgress); if (done) onProgress(1);
  job ??= run().then(() => { done = true; }).catch((e) => { job = null; throw e; });
  return job.finally(() => listeners.delete(onProgress));
}
async function run() {
  const base = `${import.meta.env.BASE_URL}nullpegel/`, manager = new THREE.LoadingManager(), gl = new GLTFLoader(manager), img = new THREE.ImageBitmapLoader(manager), half = small();
  let n = 0; const total = SURFACES.length * 2 + 3 + PROPS.length + PEOPLE.length + GUNS.length, tick = () => { n++; for (const f of listeners) f(n / total); };
  const picture = async (name: string, srgb: boolean, size: number) => {
    // phones and tablets get half the resolution: a quarter of the graphics memory
    img.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none", ...(half ? { resizeWidth: size / 2, resizeQuality: "high" } : {}) });
    const t = new THREE.Texture(await img.loadAsync(`${base}${name}.webp`)); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = half ? 4 : 8; t.needsUpdate = true; tex.set(name, t); tick();
  };
  await Promise.all([
    ...SURFACES.flatMap((s) => [picture(`${s}_c`, true, 1024), picture(`${s}_n`, false, 1024)]), picture("sky", true, 4096), picture("ivy", true, 512),
    new HDRLoader(manager).loadAsync(`${base}sky_env.hdr`).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; env = t; tick(); }),
    ...[...PROPS, ...PEOPLE, ...GUNS].map(async (m) => { const g = (await gl.loadAsync(`${base}${m}.glb`)).scene; g.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) for (const k of [(me.material as THREE.MeshStandardMaterial).map, (me.material as THREE.MeshStandardMaterial).normalMap]) if (k) k.anisotropy = half ? 2 : 8; }); glb.set(m, g); tick(); }),
  ]);
}
