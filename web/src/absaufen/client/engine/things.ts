// How loose things look: a model file, a shape put together in code, or somebody's helmet.
import { baseOf, SNACKS, type SnackId } from "../../shared/things";
import * as THREE from "three";
import type { Assets } from "./assets";
import { hasProc, proc } from "./kit";

/** Round things turn about their middle and always touch the floor with their lowest point: radius, or half the edge of a cube. */
const ROLLS = (kind: string) => (kind === "ball" ? 0.33 : kind === "squeaky" ? 0.225 : kind === "die" ? 0.255 : kind.startsWith("helm") ? 0.235 : 0);
const AXIS = new THREE.Vector3(), TURN = new THREE.Quaternion(), MID = new THREE.Vector3(), UP = new THREE.Vector3();
/** Puts a thing on the floor at `floor`, moved by dx, dz since the last picture. Nothing may ever reach below the floor. */
export function layDown(mesh: THREE.Mesh, kind: string, x: number, floor: number, z: number, dx: number, dz: number, dt: number) {
  const r = ROLLS(kind), way = Math.hypot(dx, dz); mesh.geometry.boundingBox ?? mesh.geometry.computeBoundingBox(); const b = mesh.geometry.boundingBox!;
  if (!r) { mesh.position.set(x, floor - Math.min(0, b.min.y) + 0.004, z); return; }
  if (way > 1e-4 && way < 1) mesh.quaternion.premultiply(TURN.setFromAxisAngle(AXIS.set(dz / way, 0, -dx / way), way / r)).normalize();
  let up = r;
  if (kind === "die") { // comes to rest on one of its faces
    const e = AXIS.set(0, 0, 0); let best = -2; for (const [i, s] of FACES) { UP.set(0, 0, 0).setComponent(i, s).applyQuaternion(mesh.quaternion); if (UP.y > best) { best = UP.y; e.copy(UP); } }
    if (way < 0.004) mesh.quaternion.premultiply(TURN.setFromUnitVectors(e, UP.set(0, 1, 0)).slerp(STILL, 1 - Math.min(1, dt * 9))).normalize();
    up = 0; for (let i = 0; i < 3; i++) up += Math.abs(UP.set(0, 0, 0).setComponent(i, 1).applyQuaternion(mesh.quaternion).y) * r;
  }
  MID.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2).applyQuaternion(mesh.quaternion); mesh.position.set(x - MID.x, floor + up + 0.004 - MID.y, z - MID.z);
}
const FACES = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]] as const, STILL = new THREE.Quaternion();
const cache = new Map<string, THREE.BufferGeometry>();
/** Bread, ice cream and fish rolls get shorter with every bite: whatever lies beyond the bite is left out. */
function bitten(A: Assets, base: SnackId, left: number): THREE.BufferGeometry {
  const g = thingGeometry(A, base).clone(), p = g.getAttribute("position"), ix = g.index; g.computeBoundingBox(); const b = g.boundingBox!, tall = base === "cone", lo = tall ? b.min.y : b.min.x, size = (tall ? b.max.y : b.max.x) - lo, end = lo + size * (tall ? 0.35 + (0.65 * left) / SNACKS[base].bites : left / SNACKS[base].bites);
  if (!ix) return g; const keep: number[] = [], at = (i: number) => (tall ? p.getY(i) : p.getX(i) + Math.sin(p.getY(i) * 60) * 0.012);
  for (let i = 0; i < ix.count; i += 3) { const q = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if ((at(q[0]) + at(q[1]) + at(q[2])) / 3 < end) keep.push(...q); } g.setIndex(keep); return g;
}
export function thingGeometry(A: Assets, kind: string): THREE.BufferGeometry {
  const part = hasProc(kind) ? null : baseOf(kind); if (part) { let g = cache.get(kind); if (!g) { g = bitten(A, part.kind, part.left); cache.set(kind, g); } return g; }
  if (!hasProc(kind) && !kind.startsWith("helm_")) return A.geometry(kind);
  let g = cache.get(kind);
  if (!g) {
    if (hasProc(kind)) g = proc(kind, 0);
    else { g = A.geometry(A.has(kind.replace("helm", "helmet")) ? kind.replace("helm", "helmet") : "helmet_0").clone(); g.computeBoundingBox(); const b = g.boundingBox!; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); }
    g.computeBoundingSphere(); cache.set(kind, g);
  }
  return g;
}
