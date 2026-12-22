// Small side-view pictures of weapons and buoys, rendered once from the real 3D models (buy menu, kill feed, inventory list).
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GRENADES, WEAPONS } from "../sim/data";
import type { GrenadeId, WeaponId } from "../sim/data";
import { nadeModel, weaponModel } from "./models";

let icons: Record<string, string> | null = null;
/** Pictures that are ready; empty until `renderIcons` ran (or when WebGL is unavailable). */
export const icon = (id: string) => icons?.[id];
export function renderIcons() {
  if (icons) return icons;
  icons = {}; const W = 256, H = 96;
  try {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.setPixelRatio(1); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.5; r.setClearColor(0, 0);
    const sc = new THREE.Scene(), pm = new THREE.PMREMGenerator(r), env = pm.fromScene(new RoomEnvironment(), 0.04); sc.environment = env.texture;
    const l = new THREE.DirectionalLight(0xffffff, 2.5); l.position.set(-3, 4, 1); sc.add(l);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
    for (const id of [...Object.keys(WEAPONS), ...Object.keys(GRENADES)]) {
      const m = id in WEAPONS ? weaponModel(id as WeaponId) : nadeModel(id as GrenadeId); sc.add(m);
      const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), hh = Math.max(s.y / 2, s.z / 2 * H / W) * 1.08, hw = hh * W / H;
      cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.position.set(c.x - 5, c.y + 0.5, c.z); cam.lookAt(c); cam.updateProjectionMatrix();
      r.render(sc, cam); icons[id] = r.domElement.toDataURL("image/png"); sc.remove(m);
    }
    env.dispose(); pm.dispose(); r.dispose(); r.forceContextLoss();
  } catch { /* no pictures: the names are enough */ }
  return icons;
}
