// Muräne's grotto, built in code from the numbers the server uses for the walls (GROTTO in shared/level.ts): the cave,
// the safe, the post of the giant scales, the water slide into the splash pool and the lanterns. Own shapes, no text.
import { GROTTO } from "../../shared/level";
import type { Kit } from "./kit";

const ROCK = ["#4A3F5C", "#5B4A66", "#3D3652", "#66536B"], GOLD = "#FFC53A", INK = "#17303C", CORAL = "#FF6B57", WOOD = "#8A5232", LIGHT = "#FFD48A", SEA = "#18A999";

function cave(k: Kit) {
  const h = GROTTO.half;
  k.box(h * 2, 0.2, h * 2, 0, -0.11, 0, "#54465C");
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 8.6 * Math.sqrt((i + 0.5) / 46); k.cyl(0.5 + (i % 4) * 0.14, 0.55 + (i % 4) * 0.14, 0.05, Math.cos(a) * r, -0.012 + (i % 3) * 0.004, Math.sin(a) * r, i % 2 ? "#6A5870" : "#5F4F68", "matte", 7); }
  // walls: two rows of boulders all the way round, then spikes hanging from the roof
  for (let side = 0; side < 4; side++) for (let i = 0; i < 11; i++) {
    const u = -9 + i * 1.8, n = side * 11 + i, c = ROCK[n % 4];
    const put = (y: number, r: number, out: number, col: string) => { const [x, z] = side === 0 ? [u, -h - out] : side === 1 ? [u, h + out] : side === 2 ? [-h - out, u] : [h + out, u]; k.ball(r, x, y, z, col, "matte", 1, 1.25, 1, 7); };
    put(0.9, 1.5 + (n % 3) * 0.2, 0.9, c); put(3.3, 1.3 + ((n + 1) % 3) * 0.2, 0.7, ROCK[(n + 2) % 4]); put(5.6, 1.45, 0.4, ROCK[(n + 1) % 4]);
  }
  k.box(h * 2 + 2, 0.4, h * 2 + 2, 0, 7.2, 0, "#2C2640");
  for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = 9 * Math.sqrt((i + 0.5) / 60), len = 0.6 + ((i * 7) % 5) * 0.28; k.cyl(0.28 + (i % 3) * 0.08, 0.02, len, Math.cos(a) * r, 7.05 - len / 2, Math.sin(a) * r, ROCK[i % 4], "matte", 7); }
  // glowing crystals in the corners
  for (const [x, z] of [[-8.2, -8.2], [8.2, -8.2], [-8.3, 5.5], [8.3, 7.8], [-3.5, -8.6]] as const) for (let i = 0; i < 4; i++) k.cyl(0, 0.13 - i * 0.015, 0.7 - i * 0.11, x + Math.cos(i * 1.9) * 0.22, 0.3 - i * 0.03, z + Math.sin(i * 1.9) * 0.22, i % 2 ? "#7FF6E4" : "#C9A2FF", "glow", 5, Math.sin(i) * 0.35, 0, Math.cos(i * 2) * 0.35);
  // round windows into the sea on three sides, each with a fish passing by
  for (const [x, z, ry, fish] of [[-8.25, -2.6, Math.PI / 2, CORAL], [-8.25, 3.2, Math.PI / 2, GOLD], [8.25, -5, -Math.PI / 2, GOLD], [8.25, 6, -Math.PI / 2, CORAL], [-4.6, 8.25, Math.PI, "#C9A2FF"], [1.2, 8.25, Math.PI, CORAL], [4.6, -8.25, 0, GOLD]] as const) {
    k.to(x, 2.5, z, ry);
    k.cyl(1.25, 1.25, 0.3, 0, 0, -0.1, "#2E2740", "matte", 28, Math.PI / 2).cyl(1.02, 1.02, 0.04, 0, 0, 0.08, "#1D7F9E", "glow", 28, Math.PI / 2).ring(1.1, 0.14, 0, 0, 0.12, "#B7862F", "brass", 0);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.ball(0.07, Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.24, GOLD, "brass"); }
    k.ball(0.22, -0.15, 0.1, 0.11, fish, "glow", 1.5, 0.8, 0.15).cyl(0, 0.16, 0.22, 0.26, 0.1, 0.11, fish, "glow", 3, 0, 0, Math.PI / 2).ball(0.035, -0.34, 0.15, 0.15, INK);
    for (let i = 0; i < 3; i++) k.ball(0.04 + i * 0.015, -0.55 + i * 0.07, 0.3 + i * 0.17, 0.12, "#BFF3FF", "glow", 1, 1, 0.2);
    k.box(0.08, 0.7, 0.02, 0.55, -0.6, 0.12, "#2FAE7A", "glow", 0, 0, 0.18).box(0.08, 0.5, 0.02, 0.72, -0.7, 0.12, "#2FAE7A", "glow", 0, 0, -0.25);
    k.to();
  }
  // shelves of ledgers beside the desk, where she keeps every bill there ever was
  for (const x of [-3.5, 3.5]) for (let row = 0; row < 3; row++) { k.box(2.2, 0.1, 0.5, x, 0.9 + row * 0.75, -7.9, WOOD); for (let i = 0; i < 9; i++) k.box(0.16, 0.42 + ((i + row) % 3) * 0.06, 0.36, x - 0.9 + i * 0.22, 1.18 + row * 0.75, -7.9, [CORAL, SEA, "#FFF2DC", "#3E9BE0"][(i + row * 2) % 4]); }
  // a red runner from the arrival to the scales
  k.box(2.1, 0.02, 9.4, 0, 0.014, 2.2, "#8E2F3E").box(0.1, 0.025, 9.4, -1.02, 0.016, 2.2, GOLD).box(0.1, 0.025, 9.4, 1.02, 0.016, 2.2, GOLD);
  // lanterns on posts
  for (const [x, z] of [[-5.6, -5.6], [5.6, -5.6], [-7, 4.6], [4.2, 7.4]] as const) k.cyl(0.06, 0.09, 2.3, x, 1.15, z, WOOD).ball(0.24, x, 2.5, z, LIGHT, "glow").cyl(0.02, 0.3, 0.2, x, 2.78, z, INK, "matte", 10);
  // the safe: a squat round door with a wheel
  const f = GROTTO.safe;
  k.soft(2, 2.1, 1.5, f.x, 1.05, f.z, "#566A7A", 0.12).cyl(0.72, 0.72, 0.12, f.x, 1.15, f.z + 0.79, "#8EA4B4", "brass", 24, Math.PI / 2).ring(0.36, 0.05, f.x, 1.15, f.z + 0.92, GOLD, "brass", 0);
  for (let i = 0; i < 3; i++) k.box(0.76, 0.06, 0.06, f.x, 1.15, f.z + 0.92, GOLD, "brass", 0, 0, (i * Math.PI) / 3);
  // the post of the scales
  const s = GROTTO.scales;
  k.cyl(0.62, 0.8, 0.3, s.x, 0.15, s.z, "#6B4A2E", "matte", 20).cyl(0.16, 0.24, 3.1, s.x, 1.75, s.z, "#B7862F", "brass", 16).ball(0.28, s.x, 3.45, s.z, GOLD, "brass");
  // the splash pool and the slide that leads into it
  const p = GROTTO.pool;
  k.cyl(p.r, p.r, 0.04, p.x, 0.02, p.z, SEA, "glow", 28).ring(p.r, 0.16, p.x, 0.08, p.z, "#8E8494");
  for (let i = 0; i < 9; i++) { const t = i / 8, x = 8.6 - t * 1.6, z = -3.6 + t * 4.6, y = 2.6 * (1 - t) + 0.2; k.box(1.1, 0.08, 0.72, x, y, z, i % 2 ? CORAL : "#FFF2DC", "matte", 0.42, -0.34); for (const side of [-0.56, 0.56]) k.box(0.08, 0.3, 0.72, x + side * 0.94, y + 0.1 + side * 0.02, z + side * 0.33, INK, "matte", 0.42, -0.34); if (i % 3 === 0) k.cyl(0.06, 0.06, y, x, y / 2, z, WOOD); }
}

export const GROTTO_PROCS: Record<string, (k: Kit) => void> = {
  g_cave: cave,
  /** one pan of the scales with its three chains; the origin is where it hangs from the beam */
  g_pan(k) { k.cyl(1.05, 0.85, 0.14, 0, -1.9, 0, "#C9962F", "brass", 28).ring(1.05, 0.05, 0, -1.82, 0, GOLD, "brass"); for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; k.cyl(0.018, 0.018, 2.1, Math.sin(a) * 0.48, -0.91, Math.cos(a) * 0.48, "#8C6A28", "brass", 6, -Math.cos(a) * 0.49, 0, Math.sin(a) * 0.49); } },
  g_beam(k) { k.box(5.4, 0.14, 0.18, 0, 0, 0, "#B7862F", "brass"); for (const x of [-2.6, 2.6]) k.ball(0.13, x, 0, 0, GOLD, "brass"); k.cyl(0, 0.09, 0.6, 0, 0.36, 0, CORAL); },
  /** the bill as a cast iron weight */
  g_weight(k) { k.cyl(0.55, 0.72, 0.85, 0, 0.43, 0, "#3B3F52", "brass", 18).ring(0.24, 0.07, 0, 0.98, 0, "#3B3F52", "brass", 0).box(0.55, 0.3, 0.04, 0, 0.45, 0.66, "#FFF2DC", "matte", -0.19); },
};
