// Loads the models and scanned surfaces from public/nullpegel once and keeps them for the whole session.
// Sources and licences: ../README.md (Poly Haven CC0, Microsoft Rocketbox MIT); built by tools/nullpegel.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";

export const SURFACES = ["stone", "gravel", "roof", "planks", "beams", "cloth", "metal", "brick", "brick2", "thatch", "concrete", "klinker", "grass", "sand"] as const;
export type Surface = (typeof SURFACES)[number];
export const PROPS = ["cask", "drum", "lantern", "ship"] as const;
export type Prop = (typeof PROPS)[number];
export const PEOPLE = ["d0", "d1", "b0", "b1", "arms_d", "arms_b"] as const;
export const GUNS = ["moewe", "krabbe", "anker", "stint", "kescher", "lotse", "brecher", "dorn", "leuchtturm", "walross", "messer", "nades"] as const;
/** Weapons that come later: the files are fetched quietly once the game runs, and unpacked when somebody really holds one. */
export const LATER = ["sprotte", "zwilling", "lachs", "aal", "flunder", "hering", "poller", "zitterrochen", "seeschwalbe", "barsch", "nebelkraehe", "dorsch", "qualle", "schwarm", "brandungsbrecher", "stummel", "schott", "kutter", "barkasse", "lotse_s", "harpune", "sextant", "sturmflut", "deichgraf", "nebelhorn"] as const;
/** Shapes of the knife and the charms: fetched only when somebody wears one. */
export const EXTRA = ["filet", "klaue", "klapp", "faecher", "jagd", "dolch", "enter", "taucher", "kapp", "charms", "d2", "d3", "d4", "b2", "b3", "b4"] as const;

const tex = new Map<string, THREE.Texture>(), glb = new Map<string, THREE.Group>(); const env = new Map<string, THREE.DataTexture>();
/** Skies: midday and evening. */ export type Sky = "sky" | "dusk"; const SKIES: Sky[] = ["sky", "dusk"];
export const surface = (n: Surface, k: "c" | "n") => tex.get(`${n}_${k}`)!;
export const picture = (n: Sky) => tex.get(n)!;
export const skyEnv = (n: Sky) => env.get(n)!;
/** The loaded scene of a model. Shared: clone it before changing anything. */
export const model = (n: string) => { const g = glb.get(n); if (!g) throw new Error(`Nullpegel: Modell „${n}“ fehlt`); return g; };
export const ready = () => job !== null && done;

let job: Promise<void> | null = null, done = false;
const listeners = new Set<(k: number) => void>();
const small = () => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
/** Fetch everything (once); `onProgress` gets 0…1. After an error the next call starts again. */
export function loadAssets(onProgress: (k: number) => void): Promise<void> {
  listeners.add(onProgress); if (done) onProgress(1);
  job ??= run().then(() => { done = true; setTimeout(() => void fetchLater(), 3000); }).catch((e) => { job = null; throw e; });
  return job.finally(() => listeners.delete(onProgress));
}
/** The files store normals and UVs as small integers. The game merges and dyes raw geometry, so everything becomes plain floats once. */
function plain(g: THREE.BufferGeometry) {
  for (const [n, a] of Object.entries(g.attributes)) {
    if (n === "skinIndex" || (a.array instanceof Float32Array && !(a as unknown as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute)) continue;
    const o = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) o[i * a.itemSize + k] = a.getComponent(i, k);
    g.setAttribute(n, new THREE.BufferAttribute(o, a.itemSize));
  }
}
const files = new Map<string, Promise<ArrayBuffer>>(), opening = new Set<string>();
const file = (n: string) => { let f = files.get(n); if (!f) { f = fetch(`${import.meta.env.BASE_URL}nullpegel/${small() ? "s/" : ""}${n}.glb`).then((r) => { if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.arrayBuffer(); }); files.set(n, f); f.catch(() => files.delete(n)); } return f; };
/** Is this weapon ready to be shown? If not, it is being unpacked now: ask again a moment later. */
export function weaponReady(n: string): boolean {
  if (glb.has(n)) return true; if (opening.has(n)) return false; opening.add(n);
  void file(n).then((b) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b, "")).then((g) => { tidy(g.scene, small()); glb.set(n, g.scene); files.delete(n); opening.delete(n); }).catch((e) => { console.warn("Nullpegel:", e); setTimeout(() => opening.delete(n), 4000); }); // no connection: try again soon
  return false;
}
const tidy = (g: THREE.Group, phone: boolean) => g.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) { plain(me.geometry); for (const k of [(me.material as THREE.MeshStandardMaterial).map, (me.material as THREE.MeshStandardMaterial).normalMap]) if (k) k.anisotropy = phone ? 2 : 8; } });
/** One file after the other, so that nothing else has to wait. */
async function fetchLater() { for (const n of LATER) if (!glb.has(n)) await file(n).catch(() => undefined); }
async function run() {
  // phones and tablets have their own files with half the picture size: a quarter of the graphics memory and less than half the download
  const phone = small(), base = `${import.meta.env.BASE_URL}nullpegel/${phone ? "s/" : ""}`, manager = new THREE.LoadingManager(), gl = new GLTFLoader(manager), img = new THREE.ImageBitmapLoader(manager);
  gl.setMeshoptDecoder(MeshoptDecoder);
  let n = 0; const total = SURFACES.length * 2 + SKIES.length * 2 + PROPS.length + PEOPLE.length + GUNS.length, tick = () => { n++; for (const f of listeners) f(n / total); };
  const picture = async (name: string, srgb: boolean) => {
    img.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
    const t = new THREE.Texture(await img.loadAsync(`${base}${name}.webp`)); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = phone ? 4 : 8; t.needsUpdate = true; tex.set(name, t); tick();
  };
  await Promise.all([
    ...SURFACES.flatMap((s) => [picture(`${s}_c`, true), picture(`${s}_n`, false)]), ...SKIES.map((n) => picture(n, true)),
    ...SKIES.map((n) => new HDRLoader(manager).loadAsync(`${base}${n}_env.hdr`).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; env.set(n, t); tick(); })),
    ...[...PROPS, ...PEOPLE, ...GUNS].map(async (m) => { const g = (await gl.loadAsync(`${base}${m}.glb`)).scene; tidy(g, phone); glb.set(m, g); tick(); }),
  ]);
}
