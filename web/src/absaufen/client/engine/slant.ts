// How sharp pictures stay on surfaces that are seen from the side: one setting for every texture of the game.
import type * as THREE from "three";
import { settings, useSettings } from "../settings";

const all = new Set<WeakRef<THREE.Texture>>();
export function slanted(t: THREE.Texture) { t.anisotropy = settings().slant; all.add(new WeakRef(t)); }
useSettings.subscribe((s, old) => {
  if (s.slant === old.slant) return;
  for (const r of all) { const t = r.deref(); if (!t) { all.delete(r); continue; } t.anisotropy = s.slant; t.needsUpdate = true; }
});
