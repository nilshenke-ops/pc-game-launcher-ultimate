// Draws „Fähre": blue hull, white superstructure, red funnel, cars in rows on the car deck and a warm salon above.
import type { Solid } from "../sim/world";
import { rnd, shade as dim } from "./town";
import type { Geo, Tint, V3 } from "./town";
import { F0 } from "./village";
import type { Site } from "./village";
import { Resort } from "./resort";
import { Yard } from "./yard";

/** Darker, but still fresh lacquer. */
const shade = (t: Tint, k: number): Tint => dim(t, k, t[3] || 0);
const PLATE = 0.6, SHEET = 0.3, WHITE: Tint = [0.78, 0.79, 0.77, 0.14], NAVY: Tint = [0.022, 0.07, 0.16, PLATE], RED: Tint = [0.50, 0.045, 0.03, 0.14], GREEN: Tint = [0.055, 0.13, 0.10, PLATE], YELLOW: Tint = [0.72, 0.42, 0.02, 0], DARK: Tint = [0.03, 0.033, 0.038, 0.14], GREY: Tint = [0.24, 0.26, 0.27, 0], CHROME: Tint = [0.62, 0.64, 0.66, 0.14], ORANGE: Tint = [0.80, 0.22, 0.02, 0.14];
const RUBBER: Tint = [0.025, 0.026, 0.028, 0.14];
const PAINTS: Tint[] = [[0.45, 0.03, 0.03, 0.14], [0.62, 0.63, 0.63, 0.14], [0.03, 0.10, 0.24, 0.14], [0.05, 0.055, 0.06, 0.14], [0.08, 0.22, 0.14, 0.14], [0.55, 0.34, 0.04, 0.14], [0.33, 0.36, 0.38, 0.14], [0.74, 0.74, 0.70, 0.14]];
const SOFT = ["bar", "table", "sofa", "bed", "wardrobe"];
export function buildFerry(c: Site) { new Ferry(c).run(); }
export class Ferry extends Yard {
  private room = new Resort(this.c);
  protected override drops() {
    const S = this.G.steel, C = this.G.concrete; // hull below the car deck, wall of the quay, pontoon
    S.box(F0, 7.85, 46.15, -4, -0.02, 3.85, 56.15, NAVY); S.box(F0, 7.8, 46.2, -4, -1.7, 3.8, 56.2, [0.30, 0.04, 0.03, PLATE]); S.box(F0, 7.78, 46.22, -1.7, -1.55, 3.78, 56.22, WHITE);
    C.box(F0, 2, 50, -6, -0.02, 62, 90, [0.62, 0.64, 0.60, 0]); for (let x = 3; x < 50; x += 4) this.G.beams.box(F0, x, x + 0.3, -4, -0.1, 61.8, 62, [0.4, 0.34, 0.28, 0]); S.box(F0, 2, 7.8, -1.4, -0.02, 24, 62, [0.20, 0.21, 0.21, SHEET]); for (let z = 25; z < 62; z += 4) this.G.metal.lathe(1.95, z, [[0.2, -5], [0.2, 1.2], [0, 1.3]], 12, GREY);
    for (const [x0, x1] of [[18.6, 19], [35, 35.4]]) S.box(F0, x0, x1, -0.4, 0.1, 56, 62, YELLOW);
  }
  protected override paint() {
    const S = this.G.steel, q = (x0: number, z0: number, x1: number, z1: number, t: Tint, y = 0.01) => S.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [x0, z1, x1, z1, x1, z0, x0, z0], t);
    q(8, 4, 46, 56, GREEN, 0.005); q(19, 56, 35, 62, [0.16, 0.17, 0.17, PLATE], 0.005); for (let x = 19.6; x < 35; x += 1.1) q(x, 56, x + 0.5, 56.5, x % 2 < 1.1 ? YELLOW : DARK);
    for (const x of [10.7, 14.2, 19.7, 37.4, 42.6]) for (let z = 15; z < 55; z += 2.4) q(x, z, x + 0.1, z + 1.5, WHITE); // lanes for the cars
    for (const x of [22.4, 27, 31.6]) for (let z = 64; z < 71; z += 2.4) q(x, z, x + 0.14, z + 1.4, WHITE);
  }
  protected override solid(s: Solid) {
    const { G } = this, S = G.steel, L = s.look ?? "", { x0, x1, y0, y1, z0, z1 } = s, X = x1 - x0 > z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, id = x0 * 3.1 + z0 * 5.7, b = (g: Geo, a: number, e: number, l: number, h: number, c: number, d: number, t: Tint, r = 0.01) => g.box(F0, a, e, l, h, c, d, t, r);
    if (SOFT.includes(L)) { if (y0 < 0.1) return this.room.solid(s); const G0 = this.G, up = lifted(G0, y0); (this.room as unknown as { G: unknown }).G = up; this.room.solid({ ...s, y0: 0, y1: y1 - y0 }); (this.room as unknown as { G: unknown }).G = G0; return; }
    const wheels = (r: number, zs: number[]) => { for (const z of zs) for (const sg of [-1, 1]) { const o = sg < 0 ? x0 + 0.01 : x1 - 0.01, k = o - sg * 0.2, N = 18, at = (i: number, q: number): [number, number] => [r + Math.sin(i / N * 6.2832) * q, z + Math.cos(i / N * 6.2832) * q];
      const disc = (q0: number, q1: number, x: number, t: Tint) => { for (let i = 0; i < N; i++) { const a = at(i, q0), c = at(i + 1, q0), d = at(i + 1, q1), e = at(i, q1), v: V3[] = [[x, ...a], [x, ...c], [x, ...d], [x, ...e]]; if (sg < 0) v.reverse(); S.quad(v[0], v[1], v[2], v[3], [sg, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], t); } };
      for (let i = 0; i < N; i++) { const a = at(i, r), c = at(i + 1, r), n = (i + 0.5) / N * 6.2832; S.quad([o, ...a], [k, ...a], [k, ...c], [o, ...c], [0, Math.sin(n), Math.cos(n)], [0, 0, 1, 0, 1, 1, 0, 1], RUBBER); } disc(r * 0.58, r, o, RUBBER); disc(0.05, r * 0.58, o - sg * 0.025, CHROME); disc(0, 0.06, o, RUBBER); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; S.beam([o - sg * 0.02, r, z], [o - sg * 0.02, r + Math.sin(a) * r * 0.55, z + Math.cos(a) * r * 0.55], 0.03, 0.05, [0.4, 0.41, 0.42, 0.14]); } } };
    const paint = PAINTS[Math.floor(rnd(id) * PAINTS.length)], up = rnd(id, 4) < 0.5; // which way it faces
    switch (L) {
      case "shiphull": { b(S, x0, x1, y0, y1, z0, z1, NAVY, 0); const e = 0.012; if (x0 < 9 && !X) b(S, x1 - 0.02, x1 + e, y0, y1, z0, z1, WHITE, 0); else if (x1 > 45 && !X) b(S, x0 - e, x0 + 0.02, y0, y1, z0, z1, WHITE, 0); else if (cz > 50) b(S, x0, x1, y0, y1, z0 - e, z0 + 0.02, WHITE, 0); else b(S, x0 + 0.01, x1 - 0.01, y0, y1, z1 - 0.02, z1 + e, WHITE, 0);
        if (y0 < 0.05 && !X) for (let z = Math.ceil(z0); z < z1; z += 2.5) { const x = x0 < 9 ? x1 : x0; b(S, x - 0.09, x + 0.09, 0, y1, z - 0.05, z + 0.05, shade(WHITE, 0.85), 0); } return; }
      case "bulwark": b(S, x0, x1, y0, y1, z0, z1, NAVY, 0); b(G.planks, x0 - 0.05, x1 + 0.05, y1, y1 + 0.05, z0 - 0.05, z1 + 0.05, [0.8, 0.6, 0.42, 0]); return;
      case "casing": b(S, x0, x1, y0, y1, z0, z1, [0.68, 0.70, 0.68, SHEET], 0); { const h = 0.32; for (let z = z0; z < z1 - 0.05; z += 0.5) b(S, x0 - 0.012, x1 + 0.012, 0.02, h, z, Math.min(z1, z + 0.5), Math.round((z - z0) * 2) % 2 ? DARK : YELLOW, 0); } if (x1 - x0 > 1) for (const z of [27, 34, 40]) for (const sg of [-1, 1]) { const x = sg < 0 ? x0 : x1; b(S, x - 0.03, x + 0.03, 0.05, 2.05, z, z + 0.9, shade(WHITE, 0.8), 0.02); b(G.metal, x - 0.06, x + 0.06, 1, 1.04, z + 0.68, z + 0.82, CHROME); } return;
      case "shipdeck": b(S, x0, x1, y0 + 0.06, y1, z0, z1, GREEN, 0); b(S, x0, x1, y0, y0 + 0.06, z0, z1, WHITE, 0); for (let z = z0 + 1; z < z1; z += 2.5) b(S, x0, x1, y0 - 0.14, y0, z - 0.05, z + 0.05, shade(WHITE, 0.8), 0);
        for (let x = x0 + 3; x < x1 - 1; x += 5.5) for (let z = z0 + 2.2; z < z1 - 1; z += 5) if (!this.w.inside(x, y0 - 0.4, z)) { b(G.glow, x - 0.08, x + 0.08, y0 - 0.1, y0 - 0.04, z - 0.65, z + 0.65, [0.95, 1, 0.98, 0]); b(S, x - 0.13, x + 0.13, y0 - 0.04, y0, z - 0.7, z + 0.7, GREY, 0); }
        this.carpet(s); return;
      case "shipwall": b(S, x0, x1, y0, y1, z0, z1, WHITE, 0); if (y0 < 3.5) { const e = 0.012; b(S, x0 - e, x1 + e, y0, y0 + 0.14, z0 - e, z1 + e, GREY, 0); if (y1 > 6) b(S, x0 - e, x1 + e, 6.02, 6.14, z0 - e, z1 + e, [0.03, 0.13, 0.30, 0], 0); } return;
      case "shiproof": b(S, x0, x1, y0, y1, z0, z1, WHITE, 0); for (let x = x0 + 2.5; x < x1; x += 4.6) for (let z = z0 + 2.4; z < z1; z += 4.4) { G.metal.lathe(x, z, [[0.3, y0 - 0.07], [0.33, y0]], 20, BRASS); G.glow.lathe(x, z, [[0, y0 - 0.09], [0.28, y0 - 0.07]], 20, [1, 0.85, 0.6, 0]); } return;
      case "funnel2": { const t = 1.1; for (const [a, h, c] of [[y0, y1 - 2.6, RED], [y1 - 2.6, y1 - 1.6, WHITE], [y1 - 1.6, y1 - 0.5, RED], [y1 - 0.5, y1, DARK]] as [number, number, Tint][]) S.box(F0, x0, x1, a, h, z0 + 1, z1 - 1, c, 0), S.box(F0, x0 + t, x1 - t, a, h, z0, z1, c, 0), S.box(F0, x0 + 0.5, x1 - 0.5, a, h, z0 + 0.5, z1 - 0.5, c, 0); for (const x of [cx - 1.4, cx, cx + 1.4]) G.metal.lathe(x, cz, [[0.35, y1 - 0.2], [0.35, y1 + 1.2], [0.28, y1 + 1.2], [0.28, y1]], 16, DARK); return; }
      case "wheelhouse": { b(S, x0, x1, y0, y1, z0, z1, WHITE, 0.04); b(G.glass, x0 - 0.03, x1 + 0.03, y0 + 1.1, y0 + 2.1, z0 - 0.03, z1 + 0.03, [1, 1, 1, 0], 0); for (let x = x0; x <= x1; x += 1.6) b(S, x - 0.05, x + 0.05, y0 + 1.05, y0 + 2.15, z0 - 0.05, z1 + 0.05, WHITE, 0); b(S, x0 - 0.4, x1 + 0.4, y1, y1 + 0.14, z0 - 0.4, z1 + 0.4, [0.03, 0.13, 0.30, 0]); G.metal.lathe(cx, cz, [[0.16, y1], [0.08, y1 + 5], [0, y1 + 5.1]], 10, WHITE); b(S, cx - 1.6, cx + 1.6, y1 + 3, y1 + 3.18, cz - 0.1, cz + 0.1, WHITE); b(S, cx - 0.9, cx + 0.9, y1 + 3.6, y1 + 3.9, cz - 0.25, cz - 0.1, DARK); return; }
      case "lifeboat": { b(S, x0 + 0.1, x1 - 0.1, y0 + 0.35, y1 - 0.45, z0, z1, ORANGE, 0.3); b(S, x0 + 0.3, x1 - 0.3, y0 + 0.9, y1, z0 + 0.6, z1 - 0.6, shade(ORANGE, 0.9), 0.25); b(S, x0 + 0.08, x1 - 0.08, y0 + 0.78, y0 + 0.86, z0 + 0.2, z1 - 0.2, WHITE); for (const z of [z0 + 0.9, z1 - 0.9]) { b(S, x0, x1, y0, y0 + 0.4, z - 0.08, z + 0.08, GREY, 0.02); const x = cx < 20 ? x0 : x1, k = cx < 20 ? 1 : -1; S.tube([[x, y0, z], [x, y0 + 2.2, z], [x + k * 0.5, y0 + 2.7, z], [x + k * 1, y0 + 2.6, z]], 0.06, 8, WHITE); } return; }
      case "locker": b(S, x0, x1, y0, y1, z0, z1, [0.03, 0.13, 0.30, 0], 0.02); for (let z = z0 + 0.1; z < z1 - 0.2; z += 0.5) b(S, x0 - 0.01, x1 + 0.01, y0 + 0.1, y1 - 0.1, z, z + 0.44, [0.04, 0.17, 0.38, 0]); return;
      case "winch": { for (const z of [z0 + 0.1, z1 - 0.1]) b(S, x0, x1, 0, 0.3, z - 0.1, z + 0.1, GREY); const ring: V3[] = []; for (let i = 0; i <= 150; i++) { const a = i * 0.5, x = x0 + 0.5 + (x1 - x0 - 1) * i / 150; ring.push([x, 0.68 + Math.sin(a) * 0.4, cz + Math.cos(a) * 0.4]); } G.beams.tube(ring, 0.05, 5, [0.9, 0.78, 0.55, 0]); for (const x of [x0 + 0.25, x1 - 0.25]) b(S, x - 0.08, x + 0.08, 0, y1, z0 + 0.12, z1 - 0.12, ORANGE, 0.1); b(S, x0 + 0.3, x1 - 0.3, 0.42, 0.94, cz - 0.28, cz + 0.28, DARK, 0.1); return; }
      case "carbody": { b(S, x0, x1, 0.26, 0.74, z0 + 0.04, z1 - 0.04, paint, 0.12); b(S, x0 + 0.05, x1 - 0.05, 0.6, y1, z0 + 0.1, z1 - 0.1, paint, 0.1); wheels(0.33, [z0 + 0.8, z1 - 0.8]); const F = up ? z0 : z1, B = up ? z1 : z0, d = up ? 1 : -1; for (const x of [x0 + 0.12, x1 - 0.46]) { b(G.glow, x, x + 0.34, 0.6, 0.74, Math.min(F, F + d * 0.1), Math.max(F, F + d * 0.1), [0.55, 0.56, 0.52, 0], 0.03); b(S, x, x + 0.34, 0.62, 0.76, Math.min(B, B - d * 0.1), Math.max(B, B - d * 0.1), [0.5, 0.02, 0.02, 0], 0.03); }
        for (const z of [z0, z1]) { b(S, x0 + 0.05, x1 - 0.05, 0.28, 0.46, z - 0.01, z + 0.05, DARK, 0.02); b(S, cx - 0.26, cx + 0.26, 0.44, 0.55, z - 0.02, z + 0.06, WHITE, 0); } return; }
      case "carcab": { const base = PAINTS[Math.floor(rnd((x0 - 0.12) * 3.1 + (z0 - 1.1) * 5.7) * PAINTS.length)], g = G.glass, k = 0.16, P = (x: number, y: number, z: number): V3 => [x, y, z], a = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], t = [P(x0 + k, y1 - 0.05, z0 + 0.42), P(x1 - k, y1 - 0.05, z0 + 0.42), P(x1 - k, y1 - 0.05, z1 - 0.42), P(x0 + k, y1 - 0.05, z1 - 0.42)]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n: V3 = i === 0 ? [0, 0.7, -0.7] : i === 1 ? [0.95, 0.3, 0] : i === 2 ? [0, 0.7, 0.7] : [-0.95, 0.3, 0]; g.quad(a[j], a[i], t[i], t[j], n, [0, 0, 1, 0, 1, 1, 0, 1], [1, 1, 1, 0]); S.beam(a[i], t[i], 0.07, 0.07, base); } b(S, x0 + k, x1 - k, y1 - 0.07, y1, z0 + 0.4, z1 - 0.4, base, 0.03); for (const x of [x0 + k * 0.5, x1 - k * 0.5]) S.beam(P(x, y0, cz), P(x, y1 - 0.05, cz), 0.06, 0.08, base); return; }
      case "van": { b(S, x0, x1, 0.3, y1, z0, z1, paint, 0.12); wheels(0.36, [z0 + 0.95, z1 - 0.95]); const F = up ? z0 : z1, d = up ? -1 : 1; b(G.glass, x0 + 0.12, x1 - 0.12, 1.25, 1.9, Math.min(F, F + d * 0.015), Math.max(F, F + d * 0.015), [1, 1, 1, 0], 0); b(G.glass, x0 - 0.012, x1 + 0.012, 1.25, 1.85, up ? z0 + 0.35 : z1 - 1.35, up ? z0 + 1.35 : z1 - 0.35, [1, 1, 1, 0], 0); for (const x of [x0 + 0.12, x1 - 0.44]) b(G.glow, x, x + 0.32, 0.7, 0.92, Math.min(F, F + d * 0.02), Math.max(F, F + d * 0.02), [0.6, 0.6, 0.55, 0], 0.01); for (const z of [z0, z1]) b(S, x0, x1, 0.3, 0.52, z - 0.03, z + 0.03, DARK, 0.02); b(S, x0 - 0.01, x1 + 0.01, 0.95, 1.0, z0 + 0.1, z1 - 0.1, shade(paint, 0.6), 0); return; }
      case "trailer": { b(S, x0, x1, 0.95, y1, z0, z1, [paint[0] * 0.8 + 0.1, paint[1] * 0.8 + 0.1, paint[2] * 0.8 + 0.1, SHEET], 0.02); b(S, x0 + 0.2, x1 - 0.2, 0, 0.95, z0 + 0.1, z1 - 0.1, DARK, 0); wheels(0.46, [z0 + 0.8, z0 + 1.9, z1 - 0.9]); for (const y of [0.95, y1 - 0.08]) b(S, x0 - 0.02, x1 + 0.02, y, y + 0.08, z0 - 0.02, z1 + 0.02, CHROME, 0); for (const x of [cx - 0.02, x0 + 0.3, x1 - 0.34]) b(S, x, x + 0.04, 1.05, y1 - 0.1, z0 - 0.04, z0, CHROME, 0); b(S, x0, x1, 0.5, 0.62, z0 - 0.03, z0 + 0.04, RED, 0); return; }
      case "truckcab": { b(S, x0, x1, 0.45, y1, z0, z1, paint, 0.12); wheels(0.46, [z0 + 0.9]); b(G.glass, x0 + 0.12, x1 - 0.12, 1.45, 2.2, z1 - 0.01, z1 + 0.015, [1, 1, 1, 0], 0); b(G.glass, x0 - 0.012, x1 + 0.012, 1.45, 2.1, z0 + 0.6, z1 - 0.25, [1, 1, 1, 0], 0); b(S, x0 + 0.1, x1 - 0.1, 0.62, 1.2, z1 - 0.01, z1 + 0.03, DARK, 0.02); for (const x of [x0 + 0.12, x1 - 0.46]) b(G.glow, x, x + 0.34, 0.66, 0.84, z1, z1 + 0.05, [0.6, 0.6, 0.55, 0], 0.01); return; }
      case "walkway": b(S, x0, x1, y0, y1, z0, z1, [0.30, 0.32, 0.32, PLATE], 0); for (const x of [x0, x1]) b(S, x - 0.05, x + 0.05, y0 - 0.25, y1 + 0.06, z0, z1, WHITE, 0); return;
    }
    super.solid(s);
  }
  /** Floor of the rooms above: carpet in salon and cabins, wood in the restaurant. */
  private carpet(s: Solid) {
    const { G } = this, y = s.y1 + 0.006, f = (g: Geo, a: number, c: number, e: number, d: number, t: Tint) => { const x0 = Math.max(a, s.x0), x1 = Math.min(e, s.x1), z0 = Math.max(c, s.z0), z1 = Math.min(d, s.z1); if (x1 > x0 && z1 > z0) g.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [z1, x0, z1, x1, z0, x1, z0, x0], t); };
    f(G.cloth, 25.15, 18.15, 41.85, 31.85, [0.09, 0.13, 0.30, 0]); f(G.cloth, 12.15, 18.15, 24.85, 31.85, [0.34, 0.10, 0.08, 0]); f(G.planks, 12.15, 32.15, 41.85, 49.85, [0.95, 0.70, 0.46, 0]);
  }
  protected override around() {
    const { G, w } = this, S = G.steel, W = w.w, D = w.d; for (let x = -160; x < W + 160; x += 40) for (let z = D - 2; z < D + 140; z += 40) G.floor.quad([x, -0.3, z + 40], [x + 40, -0.3, z + 40], [x + 40, -0.3, z], [x, -0.3, z], [0, 1, 0], [x, -z - 40, x + 40, -z - 40, x + 40, -z, x, -z], [0.7, 0.72, 0.7, 0.5]); G.concrete.box(F0, -160, 2, -6, -0.28, D - 2.2, D - 1.8, [0.6, 0.62, 0.58, 0]); G.concrete.box(F0, 50, W + 160, -6, -0.28, D - 2.2, D - 1.8, [0.6, 0.62, 0.58, 0]);
    for (let i = 0; i < 9; i++) { const x = -90 + i * 28, z = D + 22 + rnd(i) * 20, h = 8 + rnd(i, 2) * 6, t = ([[0.11, 0.22, 0.24, SHEET], [0.29, 0.32, 0.32, SHEET], [0.33, 0.10, 0.06, SHEET]] as Tint[])[i % 3]; S.box(F0, x - 11, x + 11, -0.3, h, z - 7, z + 7, t); S.box(F0, x - 11.3, x + 11.3, h, h + 0.3, z - 7.3, z + 7.3, GREY); }
    for (const [x, z, h, r] of this.c.look.cranes) this.jib(x, z, h, r); for (const [x, z, h] of this.c.look.towers) this.stack(x, z, h);
  }
}
const BRASS: Tint = [0.95, 0.66, 0.26, 0];
/** The same builders, everything raised by `y`: furniture is drawn as if it stood on the ground. */
function lifted<T extends Record<string, Geo>>(G: T, y: number): T {
  const one = (g: Geo) => new Proxy(g, { get: (o, k) => { const f = (o as unknown as Record<string | symbol, unknown>)[k]; if (typeof f !== "function") return f;
    if (k === "box") return (F: unknown, a: number, b: number, l: number, h: number, ...r: unknown[]) => { const at = F as { p: (s: number, h: number, d: number) => V3 }; return (o.box as (...q: unknown[]) => void)({ ...at, p: (s: number, v: number, d: number) => { const q = at.p(s, v, d); return [q[0], q[1] + y, q[2]]; } }, a, b, l, h, ...r); };
    if (k === "lathe") return (x: number, z: number, p: [number, number][], ...r: unknown[]) => (o.lathe as (...q: unknown[]) => void)(x, z, p.map(([a, h]) => [a, h + y]), ...r);
    return (f as (...q: unknown[]) => unknown).bind(o); } });
  return new Proxy(G, { get: (o, k) => { const g = o[k as string]; return g ? one(g) : g; } });
}
