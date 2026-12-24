// Draws „Plattform": clad steel modules on two decks, the derrick over the drill floor, a pedestal crane, a flare boom, legs and bracing down into the sea.
import type { Opening } from "../sim/build";
import type { Solid } from "../sim/world";
import { rnd, shade, wallFrame } from "./town";
import type { Geo, Tint, V3 } from "./town";
import { F0 } from "./village";
import type { Site } from "./village";
import { Yard } from "./yard";

const SHEET = 0.3, PLATE = 0.6, BOX = 0.9;
const YELLOW: Tint = [0.62, 0.36, 0.02, 0], ORANGE: Tint = [0.50, 0.17, 0.03, 0], DARK: Tint = [0.05, 0.055, 0.06, 0], GREY: Tint = [0.22, 0.25, 0.26, 0], WHITE: Tint = [0.62, 0.63, 0.59, 0], DECK: Tint = [0.060, 0.082, 0.080, 0], PIPE: Tint = [0.40, 0.42, 0.40, 0], GREEN: Tint = [0.06, 0.20, 0.15, 0];
/** Cladding of the modules: pump and pipe rooms below, drill floor above, living quarters on the south platform. */
const LOWER: Tint = [0.27, 0.31, 0.295, SHEET], UPPER: Tint = [0.41, 0.40, 0.34, SHEET], LIVING: Tint = [0.46, 0.48, 0.45, SHEET], WORK: Tint = [0.22, 0.29, 0.31, SHEET];
const alpha = (t: Tint, a: number): Tint => [t[0], t[1], t[2], a];

export function buildRig(c: Site) { new Rig(c).run(); }
class Rig extends Yard {
  // ---------- decks ----------
  protected override ground() {
    const { w } = this, W = w.w, D = w.d, used = new Uint8Array(W * D), roof = (x: number, z: number) => w.inside(x + 0.5, 3.45, z + 0.5), kind = (x: number, z: number) => { const k = w.m.cells[z * W + x].ch; return k === "x" || k === "b" ? "" : roof(x, z) ? "in" : "out"; };
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const k = kind(x, z); if (!k || used[z * W + x]) continue; let x1 = x + 1; while (x1 < W && x1 - x < 8 && kind(x1, z) === k && !used[z * W + x1]) x1++; let z1 = z + 1; grow: while (z1 < D && z1 - z < 8) { for (let i = x; i < x1; i++) if (kind(i, z1) !== k || used[z1 * W + i]) break grow; z1++; }
      for (let j = z; j < z1; j++) for (let i = x; i < x1; i++) used[j * W + i] = 1; this.plating(x, z, x1, z1, 0, k === "in" ? 0.7 : 1);
    }
    this.drops(); this.paint();
  }
  /** Deck plates with welded seams and a fine tread. */
  private plating(x0: number, z0: number, x1: number, z1: number, y: number, dim = 1) { this.G.steel.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [x0, z1, x1, z1, x1, z0, x0, z0], alpha(shade(DECK, dim), PLATE)); }
  /** Edge of the platform: a deep girder with stiffeners, below it nothing but the sea. */
  protected override drops() {
    const { w, G } = this, W = w.w, D = w.d, wet = (x: number, z: number) => x < 0 || z < 0 || x >= W || z >= D || w.m.cells[z * W + x].ch === "b";
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = dx !== 0, dir = dx || dz, A = X ? W : D, B = X ? D : W, edge = (a: number, b: number) => { if (b >= B) return false; const x = X ? a : b, z = X ? b : a; return !wet(x, z) && wet(x + dx, z + dz); };
      for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { if (!edge(a, b)) continue; let e = b + 1; while (edge(a, e)) e++; const f = wallFrame(X, dir > 0 ? a + 1 : a, dir), flip = X ? dir > 0 : dir < 0, p = flip ? -e : b, q = flip ? -b : e; G.steel.box(f, p, q, -1.5, -0.01, -0.06, 0.02, alpha(ORANGE, PLATE)); G.steel.box(f, p, q, -1.55, -1.45, -0.1, 0.16, ORANGE); G.steel.box(f, p, q, -0.12, 0, -0.1, 0.12, ORANGE); for (let s = Math.ceil(p / 2) * 2; s < q; s += 2) G.steel.box(f, s - 0.03, s + 0.03, -1.5, -0.1, 0, 0.13, ORANGE); b = e - 1; } }
  }
  /** Lines: site frames, walkways, hazard stripes where stairs begin. */
  protected override paint() {
    const { G } = this, q = (x0: number, z0: number, x1: number, z1: number, t: Tint, y: number) => G.steel.quad([x0, y + 0.007, z1], [x1, y + 0.007, z1], [x1, y + 0.007, z0], [x0, y + 0.007, z0], [0, 1, 0], [x0, z1, x1, z1, x1, z0, x0, z0], t);
    for (const s of this.w.m.sites) { const { x0, z0, x1, z1 } = s.rect, b = 0.14, y = s.y ?? 0; for (const r of [[x0, z0, x1, z0 + b], [x0, z1 - b, x1, z1], [x0, z0, x0 + b, z1], [x1 - b, z0, x1, z1]]) q(r[0], r[1], r[2], r[3], YELLOW, y); }
    for (const s of this.w.m.solids!) if (s.look === "gridstairs" && s.rise) { const top = s.rise.a > s.rise.b ? s.z0 : s.z1, low = s.rise.a > s.rise.b ? s.z1 : s.z0, n = Math.round((s.x1 - s.x0) / 0.5), H = Math.max(s.rise.a, s.rise.b); for (const [z, y, o] of [[low, 0, low === s.z1 ? 0.06 : -0.36], [top, H, top === s.z1 ? 0.06 : -0.36]] as const) for (let i = 0; i < n; i++) q(s.x0 + i * 0.5, z + o, s.x0 + i * 0.5 + 0.5, z + o + 0.3, i % 2 ? DARK : YELLOW, y); }
    for (const [x0, x1] of [[10.1, 13.9], [37.1, 42.9]]) for (const x of [x0, x1 - 0.1]) q(x, 36.4, x + 0.1, 43.8, WHITE, 0);
  }

  // ---------- solids ----------
  protected override solid(s: Solid) {
    const { G } = this, L = s.look ?? "", S = G.steel, id = s.x0 * 3.1 + s.z0 * 7.7 + s.y0; if (s.only) return;
    const W = s.x1 - s.x0, D = s.z1 - s.z0, H = s.y1 - s.y0, X = W > D, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, box = (g: Geo, t: Tint, c = 0) => g.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, t, c);
    switch (L) {
      case "module": return this.clad(s, s.z0 > 55 ? (s.x0 < 40 && s.x1 < 33 ? LIVING : WORK) : s.y0 > 3.3 ? UPPER : LOWER);
      case "quarters": return this.quarters(s);
      case "deckplate": case "walkway": return this.slab(s, L === "walkway");
      case "flatroof": box(S, alpha(GREY, PLATE)); this.ceiling(s, 4.5); for (const [x0, z0, x1, z1] of [[s.x0, s.z0, s.x1, s.z0 + 0.12], [s.x0, s.z1 - 0.12, s.x1, s.z1], [s.x0, s.z0, s.x0 + 0.12, s.z1], [s.x1 - 0.12, s.z0, s.x1, s.z1]]) S.box(F0, x0, x1, s.y1, s.y1 + 0.3, z0, z1, ORANGE); this.vents(s); return;
      case "windwall": return this.windwall(s);
      case "leg": S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, alpha(GREY, 0), 0.04); for (let i = 0; i < 6; i++) S.box(F0, s.x0 - 0.01, s.x1 + 0.01, 0.3 + i * 0.2, 0.5 + i * 0.2, s.z0 - 0.01, s.z1 + 0.01, i % 2 ? DARK : YELLOW, 0.04); return;
      case "derrickleg": box(S, ORANGE, 0.05); S.box(F0, s.x0 - 0.12, s.x1 + 0.12, s.y0, s.y0 + 0.1, s.z0 - 0.12, s.z1 + 0.12, GREY, 0.02); return;
      case "monkeyboard": return this.derrick(s);
      case "cranebase": return this.crane(s);
      case "tank": { const r = Math.min(W, D) / 2, t: Tint = [0.50, 0.53, 0.50, 0]; S.lathe(cx, cz, [[r * 0.98, 0], [r * 0.98, H]], 32, t); for (const y of [0.5, 1.6, 2.7]) S.lathe(cx, cz, [[r * 0.985, y], [r, y + 0.02], [r, y + 0.1], [r * 0.985, y + 0.12]], 32, shade(t, 0.8)); S.lathe(cx, cz, [[r, 1.18], [r, 1.36]], 32, GREEN); for (const x of [s.x0, s.x1 - 0.16]) for (const z of [s.z0, s.z1 - 0.16]) S.box(F0, x, x + 0.16, 0, H, z, z + 0.16, GREY); return; }
      case "pumpset": return this.pumpset(s, X); case "manifold": return this.manifold(s, X, id); case "generator": return this.generator(s, X); case "wellhead": return this.wellhead(s);
      case "pipestack": return this.tubes(s, X, 0.16, id);
      case "lifeboat": return this.lifeboat(s);
      case "doghouse": { S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, alpha([0.30, 0.38, 0.40, 0], SHEET), 0.03); S.box(F0, s.x0 - 0.12, s.x1 + 0.12, s.y1, s.y1 + 0.08, s.z0 - 0.12, s.z1 + 0.12, ORANGE); for (const [x, v, d, a, b] of [[true, s.x0, -1, s.z0, s.z1], [false, s.z0, -1, s.x0, s.x1]] as const) { const f = wallFrame(x, v, d), flip = x ? d > 0 : d < 0, p = flip ? -b : a, n = Math.floor((b - a) / 1.05); for (let i = 0; i < n; i++) this.window(f, p + (i + 0.5) * (b - a) / n, s.y0 + 1.25, 0.8, 0.85, i % 3 !== 1); } return; }
      case "counter": S.box(F0, s.x0, s.x1, 0, s.y1 - 0.05, s.z0 + 0.06, s.z1, alpha([0.42, 0.45, 0.44, 0], 0)); G.metal.box(F0, s.x0 - 0.03, s.x1 + 0.03, s.y1 - 0.05, s.y1, s.z0, s.z1, [1.5, 1.55, 1.55, 0], 0.01); for (let x = s.x0 + 0.5; x < s.x1; x += 1) G.iron.box(F0, x - 0.006, x + 0.006, 0.1, s.y1 - 0.1, s.z1 - 0.005, s.z1 + 0.004); return;
      case "table": G.planks.box(F0, s.x0, s.x1, s.y1 - 0.06, s.y1, s.z0, s.z1, [1, 0.88, 0.72, 0], 0.012, X); for (const x of [s.x0 + 0.15, s.x1 - 0.23]) for (const z of [s.z0 + 0.1, s.z1 - 0.18]) S.box(F0, x, x + 0.08, 0, s.y1 - 0.06, z, z + 0.08, GREY); return;
      case "bunk": { for (const x of [s.x0, s.x1 - 0.06]) for (const z of [s.z0, s.z1 - 0.06]) S.box(F0, x, x + 0.06, s.y0, s.y1, z, z + 0.06, GREY); for (const y of [s.y0 + 0.4, s.y1 - 0.25]) { S.box(F0, s.x0, s.x1, y - 0.1, y, s.z0, s.z1, GREY); G.cloth.box(F0, s.x0 + 0.06, s.x1 - 0.06, y, y + 0.16, s.z0 + 0.06, s.z1 - 0.06, y > s.y0 + 1 ? [0.36, 0.44, 0.52, 0] : [0.62, 0.60, 0.52, 0], 0.05); } S.box(F0, s.x0 + 0.03, s.x1 - 0.03, s.y0, s.y0 + 0.3, s.z0 + 0.03, s.z1 - 0.03, WORK); S.box(F0, cx - 0.02, cx + 0.02, s.y0 + 0.5, s.y1, s.z0 + 0.04, s.z1 - 0.04, WORK); return; }
      case "bench2": S.box(F0, s.x0 + 0.05, s.x1 - 0.05, 0, s.y1 - 0.08, s.z0 + 0.1, s.z1 - 0.1, alpha(WORK, 0)); G.planks.box(F0, s.x0, s.x1, s.y1 - 0.08, s.y1, s.z0, s.z1, [0.72, 0.6, 0.46, 0], 0.012, true); for (let x = s.x0 + 0.6; x < s.x1; x += 1.2) for (const z of [s.z0 + 0.1, s.z1 - 0.1]) S.box(F0, x - 0.22, x + 0.22, 0.35, 0.39, z - 0.03, z + 0.03, DARK); return;
      case "lathe": S.box(F0, s.x0, s.x1, 0, 0.7, s.z0 + 0.2, s.z1 - 0.2, GREEN, 0.04); S.box(F0, s.x0, s.x0 + W * 0.33, 0.7, s.y1, s.z0, s.z1, GREEN, 0.05); S.box(F0, s.x1 - W * 0.2, s.x1, 0.7, s.y1 - 0.1, s.z0 + 0.3, s.z1 - 0.3, GREEN, 0.04); S.tube([[s.x0 + W * 0.33, 1, cz], [s.x1 - W * 0.2, 1, cz]], 0.16, 14, [0.5, 0.5, 0.5, 0]); S.box(F0, s.x0 + W * 0.33, s.x1, 0.7, 0.8, s.z0 + 0.45, s.z1 - 0.45, [0.4, 0.4, 0.4, 0]); return;
      case "gridstairs": return this.stairs(s);
    }
    if (L === "cask" && s.y0 > 1) { this.c.stamps.add("drum", cx, s.y0, cz, rnd(s.x0, s.z0) * 6); return; }
    super.solid(s);
  }
  /** Wall of a module: profiled cladding, ribs, a dark foot and a guide stripe on both sides. */
  private clad(s: Solid, t: Tint) {
    const S = this.G.steel, X = s.x1 - s.x0 < s.z1 - s.z0 && s.x1 - s.x0 < 0.5; S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, t);
    const base = s.y0 < 0.1 ? 0 : 3.6, foot = Math.abs(s.y0 - base) < 0.05, tall = s.y1 - s.y0 > 1.5;
    for (const d of [-1, 1]) { const f = X ? wallFrame(true, d > 0 ? s.x1 : s.x0, d) : wallFrame(false, d > 0 ? s.z1 : s.z0, d), flip = X ? d > 0 : d < 0, a = X ? s.z0 : s.x0, b = X ? s.z1 : s.x1, p = flip ? -b : a, q = flip ? -a : b;
      if (foot) S.box(f, p, q, s.y0, s.y0 + 0.16, 0, 0.03, DARK); if (foot && tall) S.box(f, p, q, base + 1.06, base + 1.14, 0, 0.018, t === LIVING ? GREEN : YELLOW); if (!tall) continue;
      for (let k = Math.ceil((a + 0.1) / 2.5) * 2.5; k < b - 0.08; k += 2.5) { const c = flip ? -k : k; S.box(f, c - 0.045, c + 0.045, s.y0, s.y1, 0, 0.05, shade(alpha(t, 0), 0.72)); }
      if (s.y1 > 6) { S.box(f, p, q, s.y1 - 0.14, s.y1, 0, 0.06, ORANGE); if (s.z0 > 55) S.box(f, p, q, 3.42, 3.6, 0, 0.05, ORANGE); } }
  }
  /** Closed block of cabins and plant rooms: rows of lit windows. */
  private quarters(s: Solid) {
    const S = this.G.steel, t = s.y0 > 3 || s.x0 >= 46 ? WORK : LIVING; S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, t); S.box(F0, s.x0 - 0.05, s.x1 + 0.05, s.y1, s.y1 + 0.2, s.z0 - 0.05, s.z1 + 0.05, ORANGE); if (s.y0 > 3) this.ceiling(s, 4.5);
    for (const [x, v, d, a, b] of [[true, s.x1, 1, s.z0, s.z1], [true, s.x0, -1, s.z0, s.z1], [false, s.z0, -1, s.x0, s.x1], [false, s.z1, 1, s.x0, s.x1]] as const) { const f = wallFrame(x, v, d), flip = x ? d > 0 : d < 0, p = flip ? -b : a, L = b - a, n = Math.max(1, Math.floor(L / 2.4)); for (let i = 0; i < n; i++) { const c = p + (i + 0.5) * L / n; for (const y of [1.3, 4.6]) if (y > s.y0 && y + 0.9 < s.y1) this.window(f, c, y, 0.9, 0.8, rnd(c, y, v) < 0.45); } }
  }
  /** Plain ceiling with rows of lamps. */
  private ceiling(s: Solid, step: number) { const y = s.y0 - 0.004, nx = Math.max(1, Math.round((s.x1 - s.x0) / step)), nz = Math.max(1, Math.round((s.z1 - s.z0) / step)); this.G.steel.quad([s.x0, y, s.z0], [s.x1, y, s.z0], [s.x1, y, s.z1], [s.x0, y, s.z1], [0, -1, 0], [s.x0, s.z0, s.x1, s.z0, s.x1, s.z1, s.x0, s.z1], alpha([0.17, 0.20, 0.195, 0], PLATE)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) this.tubeLamp(s.x0 + (i + 0.5) * (s.x1 - s.x0) / nx, y, s.z0 + (j + 0.5) * (s.z1 - s.z0) / nz, (i + j) % 2 === 0); }
  private window(f: ReturnType<typeof wallFrame>, c: number, y: number, w: number, h: number, lit: boolean) { const { G } = this; (lit ? G.glow : G.glass).face(f, c - w / 2, c + w / 2, y, y + h, 0.012, lit ? [1, 0.84, 0.56, 0] : [1, 1, 1, 0]); for (const [p, q, a, b] of [[c - w / 2 - 0.07, c - w / 2, y - 0.07, y + h + 0.07], [c + w / 2, c + w / 2 + 0.07, y - 0.07, y + h + 0.07], [c - w / 2, c + w / 2, y - 0.07, y], [c - w / 2, c + w / 2, y + h, y + h + 0.07]]) G.steel.box(f, p, q, a, b, 0, 0.045, GREY); }
  /** Deck slab: plates on top, girders and pipes below. */
  private slab(s: Solid, bridge: boolean) {
    const S = this.G.steel, W = s.x1 - s.x0, D = s.z1 - s.z0, y = s.y0; if (bridge) this.G.metal.box(F0, s.x0, s.x1, s.y1 - 0.05, s.y1, s.z0, s.z1, [0.42, 0.50, 0.55, 0]); else { this.plating(s.x0, s.z0, s.x1, s.z1, s.y1); S.quad([s.x0, y, s.z0], [s.x1, y, s.z0], [s.x1, y, s.z1], [s.x0, y, s.z1], [0, -1, 0], [s.x0, s.z0, s.x1, s.z0, s.x1, s.z1, s.x0, s.z1], alpha([0.17, 0.20, 0.195, 0], PLATE)); for (const [f, a, b] of [[wallFrame(true, s.x1, 1), -s.z1, -s.z0], [wallFrame(true, s.x0, -1), s.z0, s.z1], [wallFrame(false, s.z1, 1), s.x0, s.x1], [wallFrame(false, s.z0, -1), -s.x1, -s.x0]] as const) S.face(f, a, b, y, s.y1, 0, ORANGE); }
    if (bridge) { for (const x of [s.x0, s.x1 - 0.14]) S.box(F0, x, x + 0.14, y - 0.35, s.y1 - 0.05, s.z0, s.z1, ORANGE); const deep = y < 1 ? 1.7 : 0; for (let z = s.z0; z <= s.z1 + 0.01; z += 2) { S.box(F0, s.x0, s.x1, y - 0.3, y - 0.05, Math.min(z, s.z1 - 0.1), Math.min(z, s.z1 - 0.1) + 0.1, ORANGE); if (deep && z < s.z1 - 1) for (const x of [s.x0 + 0.07, s.x1 - 0.07]) S.beam([x, y - 0.3, z], [x, y - deep, z + 1], 0.09, 0.09, ORANGE), S.beam([x, y - deep, z + 1], [x, y - 0.3, z + 2], 0.09, 0.09, ORANGE); } if (deep) for (const x of [s.x0 + 0.07, s.x1 - 0.07]) S.beam([x, y - deep, s.z0], [x, y - deep, s.z1], 0.14, 0.14, ORANGE); return; }
    // beams along the short side, lamps between them
    if (W < 3 || D < 3) return; const X = W < D, L = X ? D : W; for (let k = Math.ceil((X ? s.z0 : s.x0) / 4) * 4; k < (X ? s.z1 : s.x1); k += 4) if (X) S.box(F0, s.x0, s.x1, y - 0.16, y, k - 0.06, k + 0.06, GREY); else S.box(F0, k - 0.06, k + 0.06, y - 0.16, y, s.z0, s.z1, GREY);
    for (let k = (X ? s.z0 : s.x0) + 2; k < (X ? s.z1 : s.x1); k += 4) { const lo = X ? s.x0 : s.z0, hi = X ? s.x1 : s.z1, n = Math.max(1, Math.round((hi - lo) / 6)); for (let i = 0; i < n; i++) { const c = lo + (i + 0.5) * (hi - lo) / n; this.tubeLamp(X ? c : k, y - 0.03, X ? k : c, !X); } } if (L > 20) for (const o of [0.35, 0.62]) S.tube(X ? [[s.x0 + o, y - 0.3, s.z0 + 0.2], [s.x0 + o, y - 0.3, s.z1 - 0.2]] : [[s.x0 + 0.2, y - 0.3, s.z0 + o], [s.x1 - 0.2, y - 0.3, s.z0 + o]], 0.1, 10, o < 0.5 ? PIPE : GREEN);
  }
  /** Fluorescent lamp under a deck, caged. */
  private tubeLamp(x: number, y: number, z: number, along: boolean) { const { G } = this, a = along ? 0.09 : 0.6, b = along ? 0.6 : 0.09; G.steel.box(F0, x - a, x + a, y - 0.05, y, z - b, z + b, GREY); G.glow.box(F0, x - a * 0.86, x + a * 0.86, y - 0.1, y - 0.05, z - b * 0.86, z + b * 0.86, [1, 0.95, 0.82, 0]); }
  private windwall(s: Solid) { const S = this.G.steel, X = s.x1 - s.x0 < s.z1 - s.z0; S.box(F0, s.x0 + (X ? 0.1 : 0), s.x1 - (X ? 0.1 : 0), s.y0, s.y1, s.z0 + (X ? 0 : 0.1), s.z1 - (X ? 0 : 0.1), alpha([0.43, 0.45, 0.42, 0], BOX)); const a = X ? s.z0 : s.x0, b = X ? s.z1 : s.x1; for (const y of [s.y0, s.y1 - 0.1]) S.box(F0, s.x0 + 0.02, s.x1 - 0.02, y, y + 0.1, s.z0 + 0.02, s.z1 - 0.02, ORANGE); if (s.y1 - s.y0 < 1.5) return; for (let k = a; k <= b + 0.01; k += (b - a) / Math.max(1, Math.round((b - a) / 2.4))) { const c = Math.min(b - 0.05, Math.max(a + 0.05, k)); if (X) S.box(F0, s.x0, s.x1, s.y0, s.y1, c - 0.05, c + 0.05, ORANGE); else S.box(F0, c - 0.05, c + 0.05, s.y0, s.y1, s.z0, s.z1, ORANGE); } }
  /** Open steel stairs: grating treads between two stringers. */
  private stairs(s: Solid) {
    const { G } = this, S = G.steel, r = s.rise!, n = Math.round(Math.abs(r.b - r.a) / 0.19), L = s.z1 - s.z0, at = (z: number) => r.a + (r.b - r.a) * (z - s.z0) / L; for (let i = 0; i < n; i++) { const a = s.z0 + L * i / n, b = s.z0 + L * (i + 1) / n, y = r.a + (r.b - r.a) * (i + 0.5) / n; G.metal.box(F0, s.x0 + 0.06, s.x1 - 0.06, y - 0.05, y, a - 0.02, b + 0.02, [0.8, 0.88, 0.9, 0]); const e = r.b > r.a ? a : b; S.box(F0, s.x0 + 0.06, s.x1 - 0.06, y - 0.012, y + 0.004, e - 0.03, e + 0.03, YELLOW); }
    for (const x of [s.x0 + 0.04, s.x1 - 0.04]) S.beam([x, at(s.z0) - 0.1, s.z0], [x, at(s.z1) - 0.1, s.z1], 0.08, 0.32, ORANGE);
    // the body is solid down to the deck: close it with sheet, so that nobody looks for a way through
    for (const [x, d] of [[s.x0 + 0.02, -1], [s.x1 - 0.02, 1]] as const) { const hi = r.a > r.b ? s.z0 : s.z1, lo = r.a > r.b ? s.z1 : s.z0, H = Math.max(r.a, r.b), i = [[x, 0, lo], [x, 0, hi], [x, H - 0.1, hi]].map((p) => S.vert(p as V3, [d, 0, 0], p[2], p[1], alpha(GREY, SHEET))); S.idx.push(i[0], i[1], i[2], i[0], i[2], i[1]); } const back = r.a > r.b ? wallFrame(false, s.z0, -1) : wallFrame(false, s.z1, 1), H = Math.max(r.a, r.b); S.face(back, r.a > r.b ? -s.x1 : s.x0, r.a > r.b ? -s.x0 : s.x1, 0, H - 0.05, -0.01, alpha(GREY, SHEET));
  }

  // ---------- machines ----------
  private pumpset(s: Solid, X: boolean) {
    const { G } = this, S = G.steel, L = X ? s.x1 - s.x0 : s.z1 - s.z0, c = X ? (s.z0 + s.z1) / 2 : (s.x0 + s.x1) / 2, o = X ? s.x0 : s.z0, P = (a: number, y: number, q = 0): V3 => X ? [o + a, y, c + q] : [c + q, y, o + a]; S.box(F0, s.x0, s.x1, 0, 0.22, s.z0, s.z1, YELLOW, 0.03); const hw = (X ? s.z1 - s.z0 : s.x1 - s.x0) / 2, bx = (a: number, b: number, y0: number, y1: number, h: number, t: Tint) => X ? S.box(F0, o + a, o + b, y0, y1, c - h, c + h, t, 0.04) : S.box(F0, c - h, c + h, y0, y1, o + a, o + b, t, 0.04);
    bx(0.15, L * 0.44, 0.22, s.y1 - 0.12, hw * 0.72, GREEN); S.tube([P(0.18, s.y1 - 0.34), P(L * 0.45, s.y1 - 0.34)], 0.33, 20, GREEN); for (let i = 0; i < 9; i++) { const a = 0.24 + i * (L * 0.42 - 0.2) / 9; S.tube([P(a, s.y1 - 0.36), P(a + 0.04, s.y1 - 0.36)], 0.37, 18, shade(GREEN, 0.8)); }
    S.tube([P(L * 0.44, 0.72), P(L * 0.6, 0.72)], 0.09, 10, [0.45, 0.45, 0.45, 0]); bx(L * 0.6, L - 0.12, 0.22, 0.6, hw * 0.8, [0.20, 0.27, 0.32, 0]); S.tube([P(L * 0.62, 0.72), P(L - 0.14, 0.72)], 0.42, 22, [0.20, 0.27, 0.32, 0]); for (const q of [-hw * 0.6, hw * 0.6]) { S.tube([P(L * 0.8, 0.8, q * 0.4), P(L * 0.8, 1.05, q * 0.6), P(L * 0.8, s.y1 - 0.14, q)], 0.13, 12, PIPE); }
    bx(L * 0.2, L * 0.3, 0.5, 0.75, hw * 0.74, YELLOW);
  }
  private manifold(s: Solid, X: boolean, id: number) {
    const { G } = this, S = G.steel, a0 = X ? s.x0 : s.z0, a1 = X ? s.x1 : s.z1, c0 = X ? s.z0 : s.x0, c1 = X ? s.z1 : s.x1, c = (c0 + c1) / 2, P = (a: number, y: number, q: number): V3 => X ? [a, y, q] : [q, y, a], b = s.y0, H = s.y1 - b;
    S.box(F0, s.x0, s.x1, b, b + 0.12, s.z0, s.z1, GREY, 0.02); for (const [y, r, t] of [[b + 0.36, 0.2, PIPE], [b + H - 0.36, 0.16, [0.44, 0.10, 0.05, 0] as Tint]] as const) { S.tube([P(a0 + 0.05, y, c), P(a1 - 0.05, y, c)], r, 16, t); for (const a of [a0 + 0.08, a1 - 0.16]) S.tube([P(a, y, c), P(a + 0.08, y, c)], r + 0.08, 16, shade(t, 0.75)); }
    const n = Math.max(2, Math.floor((a1 - a0) / 0.75)); for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * (a1 - a0) / n, q = c + (i % 2 ? 1 : -1) * (c1 - c0) * 0.24; S.tube([P(a, b + 0.36, q), P(a, b + H - 0.36, q)], 0.08, 10, PIPE); S.box(F0, ...(X ? [a - 0.12, a + 0.12] as const : [q - 0.12, q + 0.12] as const), b + H * 0.42, b + H * 0.62, ...(X ? [q - 0.12, q + 0.12] as const : [a - 0.12, a + 0.12] as const), GREEN, 0.03); this.wheel(P(a, b + H - 0.03, q), 0.15 + rnd(id, i) * 0.04); S.tube([P(a, b + H * 0.6, q), P(a, b + H - 0.03, q)], 0.02, 6, GREY); }
  }
  private wheel(p: V3, r: number) { const l: V3[] = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * 6.2832; l.push([p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r]); } this.G.steel.tube(l, 0.018, 6, [0.44, 0.06, 0.04, 0]); for (const a of [0, Math.PI / 2]) this.G.steel.tube([[p[0] - Math.cos(a) * r, p[1], p[2] - Math.sin(a) * r], [p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r]], 0.012, 5, [0.44, 0.06, 0.04, 0]); }
  private generator(s: Solid, X: boolean) {
    const { G } = this, S = G.steel, t: Tint = [0.46, 0.33, 0.07, 0]; S.box(F0, s.x0, s.x1, 0, 0.2, s.z0, s.z1, DARK, 0.02); S.box(F0, s.x0 + 0.05, s.x1 - 0.05, 0.2, s.y1 - 0.1, s.z0 + 0.05, s.z1 - 0.05, t, 0.05); S.box(F0, s.x0, s.x1, s.y1 - 0.1, s.y1, s.z0, s.z1, shade(t, 0.8), 0.03);
    for (const [x, v, d, a, b] of [[true, s.x1 - 0.05, 1, s.z0, s.z1], [true, s.x0 + 0.05, -1, s.z0, s.z1], [false, s.z0 + 0.05, -1, s.x0, s.x1], [false, s.z1 - 0.05, 1, s.x0, s.x1]] as const) { const f = wallFrame(x, v, d), flip = x ? d > 0 : d < 0, p = flip ? -b : a, L = b - a, n = Math.max(1, Math.round(L / 1.4)); for (let i = 0; i < n; i++) { const c = p + (i + 0.5) * L / n, w = L / n / 2 - 0.12; S.box(f, c - w, c + w, 0.35, s.y1 - 0.25, 0, 0.03, shade(t, 1.12), 0.01); if (i % 2 === 0 || !X) for (let y = 0.7; y < s.y1 - 0.45; y += 0.1) G.iron.box(f, c - w + 0.12, c + w - 0.12, y, y + 0.045, 0.03, 0.045); else { S.box(f, c - w + 0.15, c + w - 0.15, 0.95, 1.45, 0.03, 0.05, DARK); for (const o of [-0.16, 0, 0.16]) G.glow.box(f, c + o - 0.04, c + o + 0.04, 1.2, 1.28, 0.05, 0.055, [0.3, 1, 0.45, 0]); } } }
    const x = (s.x0 + s.x1) / 2, z = s.z0 + 0.7; S.lathe(x, z, [[0.17, s.y1], [0.17, 3.36]], 14, [0.3, 0.24, 0.2, 0]);
  }
  /** Rotary table with the blowout stack head and the kelly hanging from the top of the derrick. */
  private wellhead(s: Solid) {
    const { G } = this, S = G.steel, b = s.y0, x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2; S.box(F0, s.x0, s.x1, b, b + 0.3, s.z0, s.z1, YELLOW, 0.03); S.lathe(x, z, [[1.05, b + 0.3], [1.05, b + 0.5], [0.8, b + 0.52], [0.7, b + 0.6], [0.7, b + 0.95], [0.85, b + 0.97], [0.85, s.y1 - 0.12], [0.6, s.y1 - 0.1], [0.4, s.y1], [0, s.y1]], 28, GREY); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; G.iron.lathe(x + Math.cos(a) * 0.77, z + Math.sin(a) * 0.77, [[0.04, s.y1 - 0.12], [0.04, s.y1 - 0.05], [0, s.y1 - 0.04]], 6); }
    for (const [dx, dz] of [[1, 0.6], [-1, -0.6], [1, -0.6], [-1, 0.6]]) { S.box(F0, x + dx * 1.2 - 0.22, x + dx * 1.2 + 0.22, b + 0.3, s.y1 - 0.15, z + dz * 1.5 - 0.22, z + dz * 1.5 + 0.22, [0.44, 0.09, 0.05, 0], 0.04); } S.tube([[x, s.y1 - 0.02, z], [x, b + 7.6, z]], 0.09, 10, [0.42, 0.42, 0.41, 0]); S.box(F0, x - 0.45, x + 0.45, b + 5, b + 6.5, z - 0.35, z + 0.35, YELLOW, 0.06); for (const o of [-0.25, 0.25]) G.iron.tube([[x + o, b + 6.5, z], [x + o * 0.6, 33, z]], 0.025, 5);
  }
  private lifeboat(s: Solid) {
    const { G } = this, S = G.steel, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, L = (s.x1 - s.x0) / 2, B = (s.z1 - s.z0) / 2, t: Tint = [0.62, 0.17, 0.02, 0], n = 16, m = 14, H = s.y1, p = (i: number, j: number): V3 => { const u = -1 + 2 * i / n, k = Math.pow(1 - Math.pow(Math.abs(u), 3.2), 0.5), a = j / m * 6.2832, y = Math.sin(a); return [cx + u * L, 0.2 + (H - 0.2) / 2 + y * (H - 0.2) / 2 * (0.35 + 0.65 * k), cz + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.7) * B * k]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1), w = (j + 0.5) / m * 6.2832, l = Math.hypot(Math.cos(w), Math.sin(w)); S.quad(a, d, c, b, [0, Math.sin(w) / l, Math.cos(w) / l], [a[0], a[1], d[0], d[1], c[0], c[1], b[0], b[1]], t); S.quad(a, b, c, d, [0, Math.sin(w) / l, Math.cos(w) / l], [a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1]], t); }
    for (const x of [cx - L * 0.55, cx + L * 0.55]) S.box(F0, x - 0.1, x + 0.1, 0, 0.45, s.z0 + 0.1, s.z1 - 0.1, GREY, 0.02); S.box(F0, s.x0 + 0.4, s.x1 - 0.4, 0.68, 0.78, s.z0 + 0.02, s.z1 - 0.02, WHITE, 0.03);
  }
  private vents(s: Solid) { const { G } = this, S = G.steel; for (let i = 0; i < 4; i++) { const x = s.x0 + 2.5 + i * (s.x1 - s.x0 - 5) / 3, z = s.z0 + 4 + rnd(i, 3) * 10; S.lathe(x, z, [[0.3, s.y1], [0.3, s.y1 + 1], [0.55, s.y1 + 1.02], [0.45, s.y1 + 1.4], [0, s.y1 + 1.55]], 16, GREY); } S.tube([[s.x0 + 1, s.y1, s.z1 - 1], [s.x0 + 1, s.y1 + 7, s.z1 - 1]], 0.06, 6, WHITE); }

  // ---------- landmarks ----------
  /** The derrick: four corner posts running together, crossed bracing, working platform and crown block. */
  private derrick(s: Solid) {
    const { G } = this, S = G.steel, y0 = s.y0, y1 = 35, lo = [s.x0 + 0.35, s.x1 - 0.35, s.z0 + 0.35, s.z1 - 0.35], c = [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2], at = (y: number) => { const k = (y - y0) / (y1 - y0); return [lo[0] + (c[0] - 1.3 - lo[0]) * k, lo[1] + (c[0] + 1.3 - lo[1]) * k, lo[2] + (c[1] - 1.3 - lo[2]) * k, lo[3] + (c[1] + 1.3 - lo[3]) * k]; }, n = 8;
    for (const [z0, z1] of [[s.z0, s.z0 + 0.5], [s.z1 - 0.5, s.z1]]) S.box(F0, s.x0, s.x1, s.y0, s.y1, z0, z1, ORANGE); for (const [x0, x1] of [[s.x0, s.x0 + 0.5], [s.x1 - 0.5, s.x1]]) S.box(F0, x0, x1, s.y0, s.y1, s.z0, s.z1, ORANGE);
    for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n, p = at(a), q = at(b), C = (k: number, v: number[], y: number): V3 => [v[k & 1 ? 1 : 0], y, v[k & 2 ? 3 : 2]]; for (const k of [0, 1, 2, 3]) S.beam(C(k, p, a), C(k, q, b), 0.34, 0.34, i % 2 ? WHITE : ORANGE); for (const [k, l] of [[0, 1], [1, 3], [3, 2], [2, 0]]) { S.beam(C(k, p, a), C(l, q, b), 0.13, 0.13, ORANGE); S.beam(C(l, p, a), C(k, q, b), 0.13, 0.13, ORANGE); S.beam(C(k, q, b), C(l, q, b), 0.18, 0.18, ORANGE); } }
    S.box(F0, c[0] - 1.7, c[0] + 1.7, y1, y1 + 0.3, c[1] - 1.7, c[1] + 1.7, GREY); S.box(F0, c[0] - 0.8, c[0] + 0.8, y1 + 0.3, y1 + 1.5, c[1] - 0.5, c[1] + 0.5, YELLOW, 0.05); G.iron.tube([[c[0], y1 + 1.5, c[1]], [c[0], y1 + 5, c[1]]], 0.06, 6);
    const m = y0 + (y1 - y0) * 3 / n, v = at(m); S.box(F0, v[0], v[1], m, m + 0.15, v[2], v[2] + 1.6, GREY); for (let x = v[0]; x <= v[1]; x += 1.2) G.iron.tube([[x, m, v[2] + 1.6], [x, m + 1.1, v[2] + 1.6]], 0.03, 5); G.iron.tube([[v[0], m + 1.1, v[2] + 1.6], [v[1], m + 1.1, v[2] + 1.6]], 0.03, 5);
    // floodlights on the frame shine down on the drill floor
    for (const [x, z, d] of [[s.x0 + 3, s.z0 + 0.5, 1], [s.x1 - 3, s.z0 + 0.5, 1], [s.x0 + 3, s.z1 - 0.5, -1], [s.x1 - 3, s.z1 - 0.5, -1]]) this.flood(x, s.y0 - 0.1, z, d);
  }
  private flood(x: number, y: number, z: number, d: number) { const { G } = this; G.steel.box(F0, x - 0.35, x + 0.35, y - 0.5, y, z - 0.12, z + 0.12, DARK, 0.03); const f = wallFrame(false, z + d * 0.12, d); G.glow.face(f, d * x - 0.3, d * x + 0.3, y - 0.45, y - 0.05, 0.004, [1, 0.96, 0.86, 0]); }
  /** Pedestal crane on the east deck, its jib laid out over the sea. */
  private crane(s: Solid) {
    const { G } = this, S = G.steel, x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2, r = (s.x1 - s.x0) / 2, h = s.y1; S.box(F0, s.x0, s.x1, s.y0, s.y0 + 2.6, s.z0, s.z1, alpha(WORK, SHEET), 0.03); S.lathe(x, z, [[r * 0.82, s.y0 + 2.6], [r * 0.82, h - 0.6], [r * 1.15, h - 0.4], [r * 1.15, h]], 28, YELLOW); S.box(F0, s.x0 - 0.05, s.x1 + 0.05, s.y0 + 2.5, s.y0 + 2.7, s.z0 - 0.05, s.z1 + 0.05, ORANGE);
    S.box(F0, x - 2.2, x + 2.6, h, h + 2.6, z - 1.6, z + 1.6, YELLOW, 0.06); S.box(F0, x + 1.2, x + 3.2, h + 0.3, h + 2.4, z + 1.6, z + 3, WHITE, 0.05); for (const [f, a, b] of [[wallFrame(true, x + 3.2, 1), -z - 2.9, -z - 1.7], [wallFrame(false, z + 3, 1), x + 1.3, x + 3.1]] as const) G.glass.face(f, a, b, h + 1, h + 2.2, 0.01); S.box(F0, x - 4, x - 2.2, h + 0.2, h + 2, z - 1.3, z + 1.3, DARK, 0.05);
    const A: V3 = [x + 2, h + 1, z], B: V3 = [x + 30, h + 19, z - 13], n = 12, P = (k: number, o: number, u: number): V3 => { const w = (1 - Math.abs(k - 0.35) * 0.9) * 0.8; return [A[0] + (B[0] - A[0]) * k + o * w * 0.42, A[1] + (B[1] - A[1]) * k + u * w, A[2] + (B[2] - A[2]) * k + o * w * 0.9]; }; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const [o, u] of [[-1, -1], [1, -1], [0, 1]]) S.beam(P(a, o, u), P(b, o, u), 0.16, 0.16, YELLOW); S.beam(P(a, -1, -1), P(b, 0, 1), 0.08, 0.08, YELLOW); S.beam(P(a, 1, -1), P(b, 0, 1), 0.08, 0.08, YELLOW); S.beam(P(a, -1, -1), P(b, 1, -1), 0.08, 0.08, YELLOW); }
    S.beam([x - 1.5, h + 2.6, z], [x - 0.5, h + 8, z], 0.3, 0.3, YELLOW); for (const o of [-0.2, 0.2]) { G.iron.tube([[x - 0.5, h + 8, z + o], B], 0.035, 5); G.iron.tube([[x - 0.5, h + 8, z + o], [x - 3.4, h + 2, z + o]], 0.035, 5); } G.iron.tube([B, [B[0], 9, B[2]]], 0.03, 5); S.box(F0, B[0] - 0.3, B[0] + 0.3, 8, 9.1, B[2] - 0.2, B[2] + 0.2, YELLOW, 0.05);
  }

  // ---------- openings ----------
  protected override opening(o: Opening) {
    const S = this.G.steel, h = o.t / 2, low = o.y0 < 0.05 || Math.abs(o.y0 - 3.6) < 0.05, wide = low && o.to - o.from > 2.4, n = Math.round((o.y1 - o.y0) / 0.3), wind = o.look === "windwall";
    for (const d of [-1, 1]) { const f = wallFrame(o.x, o.at + d * h, d), flip = o.x ? d > 0 : d < 0, a = flip ? -o.to : o.from, b = flip ? -o.from : o.to, w = 0.1; for (const [p, q] of [[a - w, a], [b, b + w]]) if (wide) for (let i = 0; i < n; i++) S.box(f, p, q, o.y0 + i * (o.y1 - o.y0) / n, o.y0 + (i + 1) * (o.y1 - o.y0) / n, -0.03, 0.045, i % 2 ? DARK : YELLOW); else S.box(f, p, q, o.y0, o.y1, -0.03, 0.045, GREY); if (!wind || !low) S.box(f, a - w, b + w, o.y1, o.y1 + w, -0.03, 0.045, wide ? YELLOW : GREY); if (!low) S.box(f, a - w, b + w, o.y0 - w, o.y0, -0.03, 0.045, GREY);
      if (low && !wind) { const c = (a + b) / 2, y = o.y1 + 0.34; if (y + 0.16 < (o.y0 < 1 ? 3.35 : 6.6)) { S.box(f, c - 0.22, c + 0.22, y - 0.12, y + 0.14, 0, 0.12, GREY, 0.02); this.G.glow.box(f, c - 0.17, c + 0.17, y - 0.08, y + 0.06, 0.12, 0.16, [1, 0.82, 0.5, 0]); } } }
  }
  protected override edges() { /* no quay here */ }
  // ---------- below and around ----------
  protected override around() {
    const { G } = this, S = G.steel, legs = (x0: number, x1: number, z0: number, z1: number) => { const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; for (const [x, z] of c) { S.lathe(x, z, [[1.5, -20], [1.5, -1.5]], 20, alpha(ORANGE, 0)); S.lathe(x, z, [[1.53, -13], [1.53, -9.5]], 20, [0.10, 0.10, 0.08, 0]); } for (let i = 0; i < 4; i++) { const [a, b] = [c[i], c[(i + 1) % 4]]; for (const [p, q] of [[-2.2, -9.8], [-9.8, -2.2]]) S.beam([a[0], p, a[1]], [b[0], q, b[1]], 0.7, 0.7, ORANGE); S.beam([a[0], -9.8, a[1]], [b[0], -9.8, b[1]], 0.8, 0.8, ORANGE); } };
    legs(13, 67, 8, 39); legs(13, 67, 61, 89); for (let x = 30; x < 48; x += 3.2) S.lathe(x, 25, [[0.35, -20], [0.35, -0.2]], 12, PIPE);
    // helicopter deck above the workshop
    const hx = 55, hz = 73, y = 7.6, R = 10.5; S.lathe(hx, hz, [[R - 0.4, y - 0.4], [R, y - 0.3], [R, y], [0, y]], 8, alpha([0.10, 0.17, 0.16, 0], 0)); S.lathe(hx, hz, [[R + 1.2, y - 0.1], [R, y - 0.25]], 8, GREY); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, b = (i + 1) / 28 * 6.2832, q = (r: number, w: number): V3 => [hx + Math.cos(w) * r, y + 0.01, hz + Math.sin(w) * r]; S.quad(q(5.2, b), q(5.7, b), q(5.7, a), q(5.2, a), [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1], YELLOW); }
    for (const [x0, x1, z0, z1] of [[-1.5, -1, -2, 2], [1, 1.5, -2, 2], [-1, 1, -0.25, 0.25]]) S.box(F0, hx + x0, hx + x1, y, y + 0.012, hz + z0, hz + z1, WHITE); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; G.glow.lathe(hx + Math.cos(a) * (R - 0.3), hz + Math.sin(a) * (R - 0.3), [[0.09, y], [0.09, y + 0.1], [0, y + 0.13]], 8, [0.4, 1, 0.5, 0]); }
    // flare boom
    const A: V3 = [8, 2.5, 40], B: V3 = [-24, 19, 52], n = 9; for (let i = 0; i < n; i++) { const P = (k: number, o: number, u: number): V3 => { const w = 0.9 * (1 - k * 0.6); return [A[0] + (B[0] - A[0]) * k + o * w * 0.35, A[1] + (B[1] - A[1]) * k + u * w, A[2] + (B[2] - A[2]) * k + o * w]; }, a = i / n, b = (i + 1) / n; for (const [o, u] of [[-1, -1], [1, -1], [0, 1]]) S.beam(P(a, o, u), P(b, o, u), 0.16, 0.16, ORANGE); S.beam(P(a, -1, -1), P(b, 0, 1), 0.08, 0.08, ORANGE); S.beam(P(a, 1, -1), P(b, 0, 1), 0.08, 0.08, ORANGE); S.beam(P(a, -1, -1), P(b, 1, -1), 0.08, 0.08, ORANGE); } S.tube([[8, 3, 40], [B[0], B[1] + 0.6, B[2]], [B[0], B[1] + 2.6, B[2]]], 0.18, 10, PIPE);
    // two more rigs far out in the rain
    for (const [x, z, k] of [[-150, -40, 1.1], [215, 130, 0.9], [120, -190, 1]]) { const t: Tint = [0.16, 0.17, 0.17, 0], b = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => S.box(F0, x + x0 * k, x + x1 * k, y0 * k, y1 * k, z + z0 * k, z + z1 * k, t); b(-22, 22, 0, 7, -14, 14); b(-20, -4, 7, 14, -12, 12); b(8, 20, 7, 11, -10, 6); for (const [p, q] of [[-18, -10], [18, -10], [18, 10], [-18, 10]]) b(p - 1.4, p + 1.4, -20, 0, q - 1.4, q + 1.4); for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) S.beam([x + (2 + p * 4) * k, 7 * k, z + q * 4 * k], [x + (2 + p) * k, 40 * k, z + q * k], 0.6, 0.6, t); for (let y = 10; y < 40; y += 5) { const w = 4 - (y - 7) / 11; b(2 - w, 2 + w, y, y + 0.4, -w, w); } G.glow.box(F0, x + 1.4 * k, x + 2.6 * k, 40 * k, 41 * k, z - 0.6 * k, z + 0.6 * k, [1, 0.12, 0.06, 0]); }
  }
}
