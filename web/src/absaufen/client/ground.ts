// What the floor under a pair of boots is made of: decides the sound of every step.
import { DECK_X, FINALE_Y, MODULE, type Level } from "../shared/level";
export type Ground = "carpet" | "wood" | "metal" | "tile" | "marble" | "glass" | "sand" | "planks";
export const FLOOR_GROUND: Record<string, Ground> = {
  boiler_bar: "wood", dice_lounge: "carpet", chest_cabin: "wood", palm_court: "tile", crab_dock: "planks", boiler_room: "metal", pump_room: "metal", gear_hall: "metal",
  cannon_stage: "planks", card_salon: "carpet", grand_hall: "marble", mirror_salon: "marble", glass_tunnel: "glass", gold_vault: "marble", reef_garden: "sand", pearl_hall: "tile",
};
export function groundAt(level: Level, place: "lobby" | "harbour" | "run", x: number, y: number, z: number, boat = false): Ground {
  if (place === "lobby") return "tile";
  if (place === "harbour") return boat ? "wood" : "planks";
  if (y > FINALE_Y - 1) return "marble";
  if (Math.abs(z) > 8) return "metal"; // stairs and galleries
  const m = level.modules.find((q) => Math.abs(q.y - y) < 2.4 && Math.abs(x - q.x) <= MODULE / 2) ?? level.modules[Math.max(0, Math.min(2, Math.floor((x + DECK_X) / MODULE)))];
  return FLOOR_GROUND[m?.floor.replace("floor_", "") ?? ""] ?? "wood";
}
/** Walls that swallow a voice: high ones between two heads. Railings and tables do not. */
export function wallBetween(level: Level, a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): boolean {
  if (Math.abs(a.y - b.y) > 2.2) return true; // another deck
  const y = (a.y + b.y) / 2;
  for (const w of level.walls) {
    if (w.off || w.y1 - w.y0 < 2 || y < w.y0 || y > w.y1) continue;
    let t0 = 0, t1 = 1, hit = true;
    for (const [p, q, lo, hi] of [[a.x, b.x, w.x0, w.x1], [a.z, b.z, w.z0, w.z1]]) {
      const d = q - p;
      if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) hit = false; continue; }
      const u = (lo - p) / d, v = (hi - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    }
    if (hit && t0 < t1) return true;
  }
  return false;
}
