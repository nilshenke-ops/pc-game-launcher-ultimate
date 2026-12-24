// How loose things look: a model file, a shape put together in code, or somebody's helmet.
import * as THREE from "three";
import type { Assets } from "./assets";
import { hasProc, proc } from "./kit";

const cache = new Map<string, THREE.BufferGeometry>();
export function thingGeometry(A: Assets, kind: string): THREE.BufferGeometry {
  if (!hasProc(kind) && !kind.startsWith("helm_")) return A.geometry(kind);
  let g = cache.get(kind);
  if (!g) {
    if (hasProc(kind)) g = proc(kind, 0);
    else { g = A.geometry(A.has(kind.replace("helm", "helmet")) ? kind.replace("helm", "helmet") : "helmet_0").clone(); g.computeBoundingBox(); const b = g.boundingBox!; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); }
    g.computeBoundingSphere(); cache.set(kind, g);
  }
  return g;
}
