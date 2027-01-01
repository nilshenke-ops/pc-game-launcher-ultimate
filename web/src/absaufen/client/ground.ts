// What the floor under a pair of boots is made of: decides the sound of every step.
import { FINALE_Y, GALLERY, hallOf, hallY, type Level } from "../shared/level";
export type Ground = "carpet" | "wood" | "metal" | "tile" | "marble" | "glass" | "sand" | "planks";
/** Floor and gallery of the four halls. */
export const HALL_GROUND: [Ground, Ground][] = [["carpet", "tile"], ["metal", "metal"], ["marble", "carpet"], ["glass", "marble"]];
export function groundAt(place: "lobby" | "harbour" | "run", x: number, y: number, boat = false, z = 0): Ground {
  if (place === "lobby") return "tile";
  if (place === "harbour") return boat ? "wood" : x > 50 && z > -58 && y < 0.3 ? "sand" : Math.abs(x) > 50 && y < 0.3 && !(x > -110 && x < -74 && z > -54 && z < -22) ? "carpet" /* soft grass */ : "planks";
  if (y > FINALE_Y - 1) return "marble";
  const hall = hallOf(y), h = y - hallY(hall);
  if (hall === 2 && h > 0.6 && h < 1.2) return "wood"; // the stage
  if (hall === 3 && h > 0.3 && h < GALLERY - 0.3 && Math.abs(x) > 13) return "sand"; // up the mountain of coins
  return HALL_GROUND[hall][h > GALLERY / 2 ? 1 : 0];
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
