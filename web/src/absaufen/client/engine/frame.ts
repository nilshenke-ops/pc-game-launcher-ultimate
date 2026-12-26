// The view after your stake: the eyes step back in front of the device so that the device and its result are in the
// picture. Whoever moves the mouse, a finger or their feet keeps the control.
import * as THREE from "three";
import type { GameId } from "../../shared/balance";
import { deskAt, TABLE_SOLID } from "../../shared/level";
import { PANEL } from "../../shared/spots";

/** What of a table has to be seen, from its middle: half width, lower and upper edge, front edge; `down` looks onto flat tables from above. */
export const SIGHT: Record<GameId, { w: number; y0: number; y1: number; z: number; down: number }> = {
  allin: { w: 1.1, y0: 0.9, y1: 2.6, z: 0.6, down: 0.12 }, helm: { w: 1.15, y0: 0.8, y1: 2.85, z: 0.2, down: 0.05 },
  blackjack: { w: 1.55, y0: 0.9, y1: 1.9, z: 0.9, down: 0.55 }, roulette: { w: 1.7, y0: 0.95, y1: 1.5, z: 0.7, down: 0.65 },
  crabs: { w: 1.75, y0: 0.9, y1: 1.6, z: 0.7, down: 0.6 }, craps: { w: 1.6, y0: 0.9, y1: 1.6, z: 0.7, down: 0.6 },
  baccarat: { w: 1.45, y0: 0.9, y1: 1.7, z: 0.6, down: 0.55 }, mines: { w: 0.85, y0: 0.9, y1: 1.6, z: 0.7, down: 0.65 },
  chests: { w: 1.6, y0: 0.9, y1: 1.8, z: 0.4, down: 0.4 }, poker: { w: 0.95, y0: 0.9, y1: 1.7, z: 0.4, down: 0.3 },
  dice: { w: 1.1, y0: 0.9, y1: 1.9, z: 0.9, down: 0.4 }, slots: { w: 1.3, y0: 0.9, y1: 2.45, z: 0.4, down: 0.1 },
  boiler: { w: 1.2, y0: 0.9, y1: 2.85, z: 0.6, down: 0.05 }, cannon: { w: 1.4, y0: 0.5, y1: 2.85, z: 0.8, down: 0.1 },
  depth: { w: 1.25, y0: 0.9, y1: 2.85, z: 0.5, down: 0.05 }, crossing: { w: 1.75, y0: 0.9, y1: 1.7, z: 0.7, down: 0.55 },
  plinko: { w: 1.2, y0: 0.9, y1: 2.95, z: 0.4, down: 0.05 }, keno: { w: 1.4, y0: 1, y1: 2.55, z: -0.2, down: 0.05 },
  tower: { w: 0.9, y0: 0.4, y1: 2.95, z: 0.4, down: 0.08 },
};

const at = new THREE.Vector3(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
/** Where the eyes stand and look for a table at `root`. The upper edge stays under the till, the lower above the hands. */
export function sightOf(game: GameId, root: THREE.Vector3, camera: THREE.PerspectiveCamera, pos: THREE.Vector3, quat: THREE.Quaternion, /** upper edge of the display with the result, above the floor of the table */ top = 0): void {
  const s = SIGHT[game], tan = Math.tan((camera.fov * Math.PI) / 360), y1 = Math.max(s.y1, top), cy = (s.y0 + y1) / 2;
  // the picture also holds the console beside the device and the brass plate with the rules on the other side
  const left = Math.min(-s.w, -(TABLE_SOLID[game][0] + 0.8)), right = Math.max(s.w, deskAt(game)[0] + PANEL.w + 0.04), cx = (left + right) / 2;
  const high = (y1 - s.y0) / 2 + 0.12, wide = (right - left) / 2;
  // console and plate stand further forward than the device: what is closer to the eyes needs more distance
  const fore = Math.max(0, deskAt(game)[1] - s.z);
  const far = Math.min(5.6, Math.max(1.7, wide / (tan * camera.aspect * 0.95) + fore, high / (tan * 0.7)));
  at.set(root.x + cx, root.y + cy + far * tan * 0.16, root.z);
  pos.set(root.x + cx, at.y + far * s.down, root.z + s.z + far);
  quat.setFromRotationMatrix(M.lookAt(pos, at, UP));
}
