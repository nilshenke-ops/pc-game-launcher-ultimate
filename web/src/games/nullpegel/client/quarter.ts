// Draws „Speicher": tall brick stores with arched windows, green loading hatches and hoists under copper roofs, a canal at low tide.
import type { Opening } from "../sim/build";
import type { Solid } from "../sim/world";
import { frameAt, rnd, shade, wallFrame } from "./town";
import type { Frame, Geo, Tint, V3 } from "./town";
import { F0, Village } from "./village";
import type { Site } from "./village";

const STORE: { geo: "brick" | "brick2"; tint: Tint }[] = [{ geo: "brick", tint: [0.98, 0.80, 0.72, 0] }, { geo: "brick", tint: [0.84, 0.70, 0.66, 0] }, { geo: "brick2", tint: [1.04, 0.82, 0.70, 0] }, { geo: "brick", tint: [0.92, 0.84, 0.78, 0] }];
const HALL = { geo: "brick" as const, tint: [0.92, 0.74, 0.66, 0] as Tint }, INNER: Tint = [0.80, 0.75, 0.66, 0.64], SAND: Tint = [1.12, 1.0, 0.86, 0], GREEN: Tint = [0.055, 0.20, 0.145, 0], COPPER: Tint = [0.20, 0.44, 0.36, 0.3], IRON: Tint = [0.09, 0.105, 0.11, 0], CAST: Tint = [0.10, 0.17, 0.16, 0], RED: Tint = [0.30, 0.055, 0.035, 0.3];
const JUTE: Tint[] = [[1.05, 0.82, 0.55, 0], [0.92, 0.72, 0.48, 0], [1.12, 0.92, 0.66, 0]], CLOTH: Tint[] = [[0.62, 0.30, 0.20, 0], [0.42, 0.50, 0.40, 0], [0.88, 0.76, 0.56, 0]];

export function buildQuarter(c: Site) { new Quarter(c).run(); }
export class Quarter extends Village {
  // ---------- ground ----------
  protected override ground() {
    const { w, G } = this, W = w.w, D = w.d, used = new Uint8Array(W * D), ch = (x: number, z: number) => w.m.cells[z * W + x].ch, water = (x: number, z: number) => ch(x, z) === "~";
    const kind = (x: number, z: number) => { const k = ch(x, z); return k === "x" || k === "%" ? "" : k === "A" ? "=" : k === "B" ? "." : k; };
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const k = kind(x, z); if (!k || used[z * W + x]) continue; let x1 = x + 1; while (x1 < W && x1 - x < 6 && kind(x1, z) === k && !used[z * W + x1]) x1++; let z1 = z + 1; grow: while (z1 < D && z1 - z < 6) { for (let i = x; i < x1; i++) if (kind(i, z1) !== k || used[z1 * W + i]) break grow; z1++; }
      for (let j = z; j < z1; j++) for (let i = x; i < x1; i++) used[j * W + i] = 1; const y = w.m.cells[z * W + x].top, uv = [x, -z1, x1, -z1, x1, -z, x, -z];
      if (k === "=") { for (let i = x; i < x1; i++) for (let j = 0; j < 4; j++) { const a = i + j * 0.25, v = 0.66 + rnd(i, j, z) * 0.26; G.planks.quad([a, y, z1], [a + 0.246, y, z1], [a + 0.246, y, z], [a, y, z], [0, 1, 0], [z1 + i * 3.1, a, z1 + i * 3.1, a + 0.25, z + i * 3.1, a + 0.25, z + i * 3.1, a], [v * 1.02, v * 0.9, v * 0.78, 0]); } G.iron.quad([x, y - 0.004, z1], [x1, y - 0.004, z1], [x1, y - 0.004, z], [x, y - 0.004, z], [0, 1, 0], uv); continue; }
      G.klinker.quad([x, y, z1], [x1, y, z1], [x1, y, z], [x, y, z], [0, 1, 0], uv, k === "~" || k === "b" ? [0.42, 0.46, 0.38, 0.55] : [0.90, 0.86, 0.84, this.c.look.sand]);
    }
    // weed and mud along the foot of the canal walls
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (water(x, z)) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (ch(x + dx, z + dz) !== "~" && rnd(x, z, dx + 2) < 0.7) { const f = dx ? wallFrame(true, dx > 0 ? x + 1 : x, -dx) : wallFrame(false, dz > 0 ? z + 1 : z, -dz), a = dx ? (-dx > 0 ? -(z + 1) : z) : (-dz < 0 ? -(x + 1) : x); G.grass.face(f, a, a + 1, -2.4, -2.4 + 0.25 + rnd(x, z, 9) * 0.5, 0.012, [0.5, 0.62, 0.36, 0]); }
    this.drops();
  }
  protected override bank(top: number): [Geo, Tint] { return top > 1 ? [this.G.brick, [0.92, 0.8, 0.74, 0]] : [this.G.brick2, [0.78, 0.70, 0.64, 0]]; }

  // ---------- solids ----------
  protected override solid(s: Solid) {
    const { G } = this, L = s.look ?? "", id = s.x0 * 3.1 + s.z0 * 7.7 + s.y0, S = G.steel; if (s.only) return; const W = s.x1 - s.x0, D = s.z1 - s.z0, X = W > D, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
    const box = (g: Geo, t: Tint, c = 0) => g.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, t, c);
    switch (L) {
      case "store": return this.skin(s);
      case "store0": case "store1": case "store2": case "store3": return this.house(s, Number(L[5]));
      case "copper": return this.copper(s);
      case "stairtower": return this.turret(s); case "clock": return this.clock(s); case "weigh": return this.weigh(s);
      case "castiron": { const r = W / 2; S.lathe(cx, cz, [[r * 1.5, s.y0], [r * 1.5, s.y0 + 0.12], [r * 0.95, s.y0 + 0.3], [r * 0.8, s.y1 - 0.5], [r * 1.1, s.y1 - 0.42], [r * 1.1, s.y1 - 0.34], [r * 0.9, s.y1 - 0.3], [r * 1.9, s.y1]], 16, CAST); return; }
      case "sacks": return this.sacks(s, id); case "bales": return this.bales(s, id);
      case "bridge": return this.bridge(s);
      case "pier": box(G.brick2, [0.74, 0.66, 0.6, 0]); G.stone.box(F0, s.x0 - 0.08, s.x1 + 0.08, s.y1 - 0.2, s.y1, s.z0 - 0.08, s.z1 + 0.08, SAND, 0.02); return;
      case "lockgate": for (let z = s.z0; z < s.z1 - 0.01; z += 0.25) { const v = 0.5 + rnd(z, id) * 0.25; G.planks.box(F0, s.x0, s.x1, s.y0, s.y1, z + 0.004, z + 0.246, [v, v * 0.94, v * 0.8, 0], 0, false, z * 3); } for (const y of [-2, -1.1, -0.2]) for (const [a, b] of [[s.x0 - 0.12, s.x0], [s.x1, s.x1 + 0.12]]) G.beams.box(F0, a, b, y, y + 0.24, s.z0, s.z1, [0.6, 0.52, 0.42, 0]); G.beams.box(F0, s.x0 - 0.1, s.x1 + 0.1, s.y1, s.y1 + 0.16, s.z0, s.z1, [0.8, 0.68, 0.54, 0], 0.02); return;
      case "landing": box(G.concrete, [0.86, 0.86, 0.82, 0]); return;
      case "barge": return this.barge(s);
      case "platform": box(G.concrete, [0.88, 0.86, 0.82, 0]); G.iron.box(F0, s.x0 - 0.02, s.x0 + 0.05, s.y1 - 0.08, s.y1 + 0.01, s.z0, s.z1); for (let z = s.z0 + 1.2; z < s.z1; z += 2.4) G.beams.box(F0, s.x0 - 0.12, s.x0, 0.25, s.y1 - 0.12, z - 0.12, z + 0.12, [0.6, 0.5, 0.42, 0], 0.02); return;
      case "wagon": return this.wagon(s, id);
      case "cart": { G.planks.box(F0, s.x0, s.x1, 0.62, 0.74, s.z0 + 0.12, s.z1 - 0.12, [0.95, 0.82, 0.66, 0]); this.sacks({ ...s, x0: s.x0 + 0.1, x1: s.x1 - 0.1, z0: s.z0 + 0.15, z1: s.z1 - 0.15, y0: 0.74 }, id); G.planks.box(F0, s.x0 + 0.3, s.x1 - 0.3, 0.1, 0.62, s.z0 + 0.3, s.z1 - 0.3, [0.5, 0.42, 0.34, 0]); for (const x of [s.x0 + 0.5, s.x1 - 0.5]) for (const z of [s.z0 + 0.04, s.z1 - 0.12]) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; G.beams.beam([x, 0.42, z + 0.04], [x + Math.cos(a) * 0.38, 0.42 + Math.sin(a) * 0.38, z + 0.04], 0.04, 0.04, [0.7, 0.55, 0.42, 0]); } const p: V3[] = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283; p.push([x + Math.cos(a) * 0.39, 0.42 + Math.sin(a) * 0.39, z + 0.04]); } G.iron.tube(p, 0.035, 6); } return; }
      case "counter": for (const z of [s.z0, s.z1 - 0.05]) G.paint.box(F0, s.x0, s.x1, 0, s.y1 - 0.06, z, z + 0.05, GREEN); for (const x of [s.x0, s.x1 - 0.05]) G.paint.box(F0, x, x + 0.05, 0, s.y1 - 0.06, s.z0, s.z1, GREEN); G.beams.box(F0, s.x0 - 0.04, s.x1 + 0.04, s.y1 - 0.06, s.y1, s.z0 - 0.04, s.z1 + 0.04, [1.1, 0.8, 0.56, 0], 0.01, X); return;
      case "craneleg": S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, CAST, 0.03); G.concrete.box(F0, s.x0 - 0.12, s.x1 + 0.12, 0, 0.35, s.z0 - 0.12, s.z1 + 0.12, [0.9, 0.88, 0.84, 0], 0.03); return;
      case "cranedeck": return this.crane(s); case "cranehouse": return;
      case "gangway": return this.gangway(s, X);
      case "cask": this.c.stamps.add(rnd(id, 3) < 0.75 ? "cask" : "drum", cx, s.y0, cz, rnd(s.x0, s.z0) * 6); return;
    }
    super.solid(s);
  }
  /** Wall of a store people can enter: raw brick outside, limewashed inside, sandstone band at the first floor. */
  private skin(s: Solid) {
    const { G } = this, isX = s.x1 - s.x0 < 0.4 && s.z1 - s.z0 > 0.4, m = this.w.m.zones.find((q) => q.inside && q.y1 === undefined && q.rect.x0 - 0.3 <= s.x0 && q.rect.x1 + 2.3 >= s.x1 && q.rect.z0 - 0.3 <= s.z0 && q.rect.z1 + 0.3 >= s.z1), mid = m ? (isX ? (m.rect.x0 + m.rect.x1) / 2 : (m.rect.z0 + m.rect.z1) / 2) : 0;
    G[HALL.geo].box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, HALL.tint); const p = isX ? (s.x0 + s.x1) / 2 : (s.z0 + s.z1) / 2, dir = p < mid ? 1 : -1, f = wallFrame(isX, isX ? (dir > 0 ? s.x1 : s.x0) : dir > 0 ? s.z1 : s.z0, dir), a = isX ? s.z0 : s.x0, b = isX ? s.z1 : s.x1, flip = isX ? dir > 0 : dir < 0; G.brick.face(f, flip ? -b : a, flip ? -a : b, s.y0, s.y1, 0.004, INNER);
    const o = wallFrame(isX, isX ? (dir > 0 ? s.x0 : s.x1) : dir > 0 ? s.z0 : s.z1, -dir), c = !flip ? -b : a, e = !flip ? -a : b; if (s.y0 < 0.05) G.stone.box(o, c, e, 0, Math.min(0.55, s.y1), 0, 0.05, shade(SAND, 0.8), 0.015); for (const y of [2.86, 6.1]) if (s.y0 < y && s.y1 > y + 0.16) G.stone.box(o, c, e, y, y + 0.16, 0, 0.06, SAND, 0.01, true); if (s.y1 > 7.9) this.frieze(o, c, e, s.y1);
  }
  /** Rows of stepped bricks under the eaves. */
  private frieze(f: Frame, a: number, b: number, y: number) { const g = this.G.brick, t: Tint = [1.04, 0.84, 0.74, 0]; g.box(f, a, b, y - 0.24, y, 0, 0.14, t); g.box(f, a, b, y - 0.8, y - 0.7, 0, 0.07, t); for (let s = a + 0.14; s < b - 0.1; s += 0.36) g.box(f, s, Math.min(b, s + 0.18), y - 0.6, y - 0.24, 0, 0.1, t); }
  private house(s: Solid, k: number) {
    const { G } = this, st = STORE[k], g = G[st.geo], id = s.x0 * 1.7 + s.z0 * 3.3, low = Math.max(0, s.y0); g.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, st.tint);
    for (const [x, v, d, a, b] of [[true, s.x1, 1, s.z0, s.z1], [true, s.x0, -1, s.z0, s.z1], [false, s.z1, 1, s.x0, s.x1], [false, s.z0, -1, s.x0, s.x1]] as const) {
      const f = wallFrame(x, v, d), flip = x ? d > 0 : d < 0, L = b - a, clear = (c: number, y: number) => [0.06, 0.5].every((e) => !this.w.inside(x ? v + d * e : c, y, x ? c : v + d * e)), inMap = x ? v > 1.5 && v < this.w.w - 1.5 : v > 1.5 && v < this.w.d - 1.5; if (!inMap) continue;
      const n = Math.max(1, Math.round(L / 2.5)), floors = Math.floor((s.y1 - low - 0.9) / 2.9), hatch = n >= 3 ? Math.floor(rnd(id, v) * n) : -1, seen = (c: number, y: number) => clear(c, y) && clear(c - 0.7, y) && clear(c + 0.7, y);
      for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * L / n, q = flip ? -c : c; for (let l = 0; l < floors; l++) { const y = low + 0.35 + l * 2.9; if (!seen(c, y + 1.4)) continue; if (i === hatch) this.hatch(f, q, y, l === 0); else this.window(f, q, y + 0.65, Math.min(1.15, L / n * 0.5), 1.55, st.tint, g, l > 0 && rnd(id + v, i, l) < 0.12); } if (i === hatch && seen(c, s.y1 - 1)) this.hoist(f, q, s.y1 - 0.35); }
      // pilasters, plinth, bands and frieze only where somebody can see the wall
      const step = L / n; for (let i = 0; i <= n; i++) { const c = Math.min(b - 0.22, Math.max(a + 0.22, a + i * step)), q = flip ? -c : c; if (clear(c, 5.5)) g.box(f, q - 0.22, q + 0.22, clear(c, 0.5) ? low : 3.4, s.y1 - 0.24, 0, 0.09, shade(st.tint, 1.06)); }
      for (let i = 0; i < n; i++) { const c0 = a + i * step, c1 = c0 + step, m = (c0 + c1) / 2, q0 = flip ? -c1 : c0, q1 = flip ? -c0 : c1; if (low === 0 && clear(m, 0.4) && clear(c0 + 0.1, 0.4) && clear(c1 - 0.1, 0.4)) G.stone.box(f, q0, q1, 0, 0.5, 0, 0.12, shade(SAND, 0.8), 0.015, true); if (clear(m, 5.6)) for (let l = 1; l < floors; l++) G.stone.box(f, q0, q1, low + l * 2.9 + 0.2, low + l * 2.9 + 0.34, 0, 0.11, SAND, 0.01, true); if (clear(m, s.y1 - 0.4)) this.frieze(f, q0, q1, s.y1); }
    }
  }
  /** Tall window with a segment arch, iron glazing bars and a sandstone sill; some are bricked up. */
  private window(f: Frame, s: number, y: number, w: number, h: number, wall: Tint, g: Geo, blind: boolean) {
    const { G } = this, a = s - w / 2, b = s + w / 2, r = w / 2; if (blind) { g.face(f, a, b, y, y + h, 0.012, shade(wall, 0.72)); } else { G.glass.face(f, a, b, y, y + h, 0.012); for (let i = 0; i <= 3; i++) { const q = a + w * i / 3; G.paint.thin(f, q - 0.022, q + 0.022, y, y + h, 0, 0.045, IRON); } for (let i = 0; i <= 4; i++) { const p = y + h * i / 4; G.paint.thin(f, a, b, p - 0.02, p + 0.02, 0, 0.042, IRON, 0, true); } }
    G.stone.box(f, a - 0.1, b + 0.1, y - 0.13, y, 0, 0.13, SAND, 0.012, true, s); const n = 9; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * 2 - 1, x = s + t * (r + 0.06), lift = (1 - t * t) * 0.16; g.box(f, x - (r + 0.06) / n + 0.006, x + (r + 0.06) / n - 0.006, y + h - 0.02 + lift * 0.4, y + h + 0.2 + lift, 0, 0.055, shade(wall, i === 4 ? 1.5 : 1.12 + rnd(i, s) * 0.16), 0, true, i * 5); }
    for (const [p, q] of [[a - 0.12, a], [b, b + 0.12]]) g.box(f, p, q, y, y + h, 0, 0.045, shade(wall, 1.12));
  }
  /** Green double hatch of a storage floor. */
  private hatch(f: Frame, s: number, y: number, ground: boolean) {
    const { G } = this, w = 0.72, h = 2.05, y0 = ground ? 0 : y + 0.1, y1 = y0 + h; for (let i = 0; i < 8; i++) { const p = s - w + i * w / 4; G.paint.thin(f, p + 0.004, p + w / 4 - 0.004, y0, y1, 0, 0.05, shade(GREEN, 0.88 + rnd(i, s, y) * 0.3), 0, false, i * 3); } for (const q of [y0 + 0.28, y1 - 0.4]) { G.iron.box(f, s - w, s - 0.03, q, q + 0.06, 0.05, 0.065); G.iron.box(f, s + 0.03, s + w, q, q + 0.06, 0.05, 0.065); }
    for (const [p, q] of [[s - w - 0.14, s - w], [s + w, s + w + 0.14]]) G.stone.box(f, p, q, y0, y1 + 0.16, 0, 0.09, SAND, 0.01); G.stone.box(f, s - w - 0.14, s + w + 0.14, y1, y1 + 0.2, 0, 0.1, SAND, 0.01, true); if (!ground) { G.iron.box(f, s - w, s + w, y0 - 0.09, y0, 0, 0.4); G.iron.tube([f.p(s - w - 0.05, y0 + 1, 0.08), f.p(s + w + 0.05, y0 + 1, 0.08)], 0.018, 5); }
  }
  /** Copper-clad hoist house that sticks out over the hatches, with rope and hook. */
  private hoist(f: Frame, s: number, y: number) {
    const { G } = this, w = 0.85, d = 1.25; G.steel.box(f, s - w, s + w, y, y + 1.5, 0, d, COPPER, 0.02); G.steel.box(f, s - w - 0.12, s + w + 0.12, y + 1.5, y + 1.6, 0, d + 0.14, shade(COPPER, 0.85), 0.02); G.glass.face(f, s - 0.4, s + 0.4, y + 0.55, y + 1.2, d + 0.004); for (const q of [-0.4, 0, 0.4]) G.iron.box(f, s + q - 0.02, s + q + 0.02, y + 0.55, y + 1.2, d, d + 0.02); for (const q of [-0.6, 0.6]) G.beams.beam(f.p(s + q, y - 0.9, 0.02), f.p(s + q, y, d * 0.8), 0.12, 0.12, [0.6, 0.5, 0.4, 0]);
    G.iron.tube([f.p(s, y, d * 0.7), f.p(s, y - 1.6, d * 0.7)], 0.014, 5); G.iron.box(f, s - 0.05, s + 0.05, y - 1.85, y - 1.6, d * 0.7 - 0.04, d * 0.7 + 0.04, undefined, 0.01);
  }
  private copper(s: Solid) {
    const S = this.G.steel, r = s.rise!, X = r.ax === "x", lo = X ? s.x0 : s.z0, hi = X ? s.x1 : s.z1, l0 = X ? s.z0 : s.x0, l1 = X ? s.z1 : s.x1, P = (v: number, y: number, l: number): V3 => X ? [v, y, l] : [l, y, v], k = (r.b - r.a) / (hi - lo), nl = Math.hypot(1, k), N: V3 = X ? [-k / nl, 1 / nl, 0] : [0, 1 / nl, -k / nl], len = Math.hypot(hi - lo, r.b - r.a);
    const q = [P(lo, r.a, l0), P(hi, r.b, l0), P(hi, r.b, l1), P(lo, r.a, l1)], uv = [l0 * 0.4, 0, l0 * 0.4, len, l1 * 0.4, len, l1 * 0.4, 0]; if (X) S.quad(q[3], q[2], q[1], q[0], N, [uv[6], uv[7], uv[4], uv[5], uv[2], uv[3], uv[0], uv[1]], COPPER); else S.quad(q[0], q[1], q[2], q[3], N, uv, COPPER);
    { const u = q.map(([x, y, z]): V3 => [x, y - 0.05, z]), m: V3 = [-N[0], -N[1], -N[2]]; if (X) S.quad(u[0], u[1], u[2], u[3], m, uv, IRON); else S.quad(u[3], u[2], u[1], u[0], m, [uv[6], uv[7], uv[4], uv[5], uv[2], uv[3], uv[0], uv[1]], IRON); } // the underside throws the shadow
    const under = this.w.m.solids!.find((o) => !o.rise && /^(store|stair|weigh)/.test(o.look ?? "") && Math.abs(o.y1 - s.y0) < 0.06 && (s.x0 + s.x1) / 2 > o.x0 - 14 && (s.x0 + s.x1) / 2 < o.x1 + 14), t = under?.look && /^store\d/.test(under.look) ? STORE[Number(under.look[5])].tint : HALL.tint, high = r.a > r.b ? lo : hi, low = r.a > r.b ? hi : lo, yh = Math.max(r.a, r.b), yl = s.y0;
    for (const [l, sg] of [[l0, -1], [l1, 1]] as const) { const n: V3 = X ? [0, 0, sg] : [sg, 0, 0], ll = l - sg * 0.28, i = [P(low, yl, ll), P(high, yl, ll), P(high, yh, ll)].map((p) => this.G.brick.vert(p, n, X ? p[0] : p[2], p[1], t)), side = (high > low ? 1 : -1) * sg * (X ? 1 : -1); this.G.brick.idx.push(...(side > 0 ? i : [i[0], i[2], i[1]])); S.beam(P(low, yl - 0.02, l), P(high, yh - 0.02, l), 0.1, 0.22, shade(COPPER, 0.7)); }
    const y = yl; this.G.boards.quad(P(lo, y, l0), X ? P(hi, y, l0) : P(lo, y, l1), P(hi, y, l1), X ? P(lo, y, l1) : P(hi, y, l0), [0, -1, 0], X ? [l0, lo, l0, hi, l1, hi, l1, lo] : [lo, l0, lo, l1, hi, l1, hi, l0], [0.74, 0.62, 0.5, 0]); S.beam(P(low, yl - 0.05, l0), P(low, yl - 0.05, l1), 0.16, 0.14, shade(COPPER, 0.6)); S.beam(P(high, yh + 0.03, l0), P(high, yh + 0.03, l1), 0.3, 0.12, shade(COPPER, 0.8));
    // dormers on the long roofs
    const L = l1 - l0; if (hi - lo > 4 && L > 9) for (let i = 0, n = Math.floor(L / 5); i < n; i++) { const l = l0 + (i + 0.5) * L / n, v = low + (high - low) * 0.38, h = yl + (yh - yl) * 0.38, e = Math.sign(low - high), f = wallFrame(X, v + e * 0.5, e), flip = X ? e > 0 : e < 0, c = flip ? -l : l; S.box(f, c - 0.7, c + 0.7, h - 0.4, h + 1.15, -1.6, 0, shade(COPPER, 0.9), 0.02); this.G.glass.face(f, c - 0.45, c + 0.45, h + 0.2, h + 0.95, 0.006); S.box(f, c - 0.85, c + 0.85, h + 1.15, h + 1.24, -1.7, 0.14, shade(COPPER, 0.75), 0.01); }
  }
  private turret(s: Solid) { const { G } = this; G.brick.box(F0, s.x0, s.x1, 0, s.y1, s.z0, s.z1, [0.98, 0.78, 0.68, 0]); G.stone.box(F0, s.x0 - 0.06, s.x1 + 0.06, 0, 0.5, s.z0 - 0.06, s.z1 + 0.06, shade(SAND, 0.8), 0.02); G.stone.box(F0, s.x0 - 0.05, s.x1 + 0.05, 2.9, 3.05, s.z0 - 0.05, s.z1 + 0.05, SAND, 0.01); for (const [x, v, d, c] of [[true, s.x1, 1, (s.z0 + s.z1) / 2], [true, s.x0, -1, (s.z0 + s.z1) / 2]] as const) { const f = wallFrame(x, v, d); this.window(f, d > 0 ? -c : c, 3.5, 0.8, 1.2, HALL.tint, G.brick, false); this.hatch(f, d > 0 ? -c : c, 0, true); } }
  private weigh(s: Solid) {
    const { G } = this, t: Tint = [1.02, 0.84, 0.74, 0]; G.brick.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, t); G.stone.box(F0, s.x0 - 0.08, s.x1 + 0.08, 0, 0.5, s.z0 - 0.08, s.z1 + 0.08, shade(SAND, 0.85), 0.02); G.stone.box(F0, s.x0 - 0.1, s.x1 + 0.1, s.y1 - 0.2, s.y1, s.z0 - 0.1, s.z1 + 0.1, SAND, 0.02); for (const x of [s.x0, s.x1 - 0.4]) for (const z of [s.z0, s.z1 - 0.4]) for (let y = 0.5, i = 0; y < s.y1 - 0.4; y += 0.36, i++) { const o = i % 2 ? 0.05 : 0; G.stone.box(F0, x - 0.05 + (x > s.x0 ? o : 0), x + 0.45 - (x > s.x0 ? 0 : o), y, y + 0.33, z - 0.05 + (z > s.z0 ? o : 0), z + 0.45 - (z > s.z0 ? 0 : o), SAND, 0.015); }
    for (const [x, v, d, a, b] of [[true, s.x1, 1, s.z0, s.z1], [true, s.x0, -1, s.z0, s.z1], [false, s.z1, 1, s.x0, s.x1], [false, s.z0, -1, s.x0, s.x1]] as const) { const f = wallFrame(x, v, d), flip = x ? d > 0 : d < 0, L = b - a, n = L > 6 ? 3 : 2; for (let i = 0; i < n; i++) { const c = a + 0.4 + (i + 0.5) * (L - 0.8) / n, q = flip ? -c : c; if (n === 3 && i === 1) this.hatch(f, q, 0, true); else this.window(f, q, 1.0, 0.95, 1.5, t, G.brick, false); } }
  }
  /** Landmark: clock tower with four dials and a copper spire. */
  private clock(s: Solid) {
    const { G } = this, S = G.steel, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, t: Tint = [1.0, 0.78, 0.68, 0], H = s.y1, a = (s.x1 - s.x0) / 2, b = (s.z1 - s.z0) / 2; G.brick.box(F0, s.x0, s.x1, s.y0, H, s.z0, s.z1, t); G.stone.box(F0, s.x0, s.x1 + 0.1, 0, 0.6, s.z0, s.z1 + 0.1, shade(SAND, 0.85), 0.02); for (const y of [5.9, 11.6, 16.2]) G.stone.box(F0, s.x0 - 0.14, s.x1 + 0.14, y, y + 0.24, s.z0 - 0.14, s.z1 + 0.14, SAND, 0.03); G.stone.box(F0, s.x0 - 0.35, s.x1 + 0.35, H - 0.3, H, s.z0 - 0.35, s.z1 + 0.35, SAND, 0.04);
    for (let k = 0; k < 4; k++) { const r = k % 2 ? b : a, f = frameAt(cx + Math.sin(k * Math.PI / 2) * a, 0, cz + Math.cos(k * Math.PI / 2) * b, k * Math.PI / 2); for (const q of [-r, r - 0.4]) G.brick.box(f, q, q + 0.4, 0.6, H - 0.3, 0, 0.1, shade(t, 1.07)); for (const y of [7, 9.1]) this.window(f, 0, y, 0.8, 1.6, t, G.brick, false); if (k < 2) this.window(f, 0, 3.4, 0.8, 1.6, t, G.brick, false);
      const y = 14, R = 1.25; this.disc(f, y, R + 0.16, 0.05, [0.5, 0.45, 0.36, 0], S); this.disc(f, y, R, 0.07, [0.78, 0.76, 0.68, 0], S); for (let i = 0; i < 12; i++) { const w = i / 12 * 6.283, p = R * 0.84; G.iron.beam(f.p(Math.sin(w) * p * 0.86, y + Math.cos(w) * p * 0.86, 0.08), f.p(Math.sin(w) * p * 1.08, y + Math.cos(w) * p * 1.08, 0.08), 0.07, 0.02); } for (const [w, l, h] of [[5.05, 0.6, 0.11], [0.95, 0.95, 0.07]]) G.iron.beam(f.p(-Math.sin(w) * 0.15, y - Math.cos(w) * 0.15, 0.1), f.p(Math.sin(w) * l, y + Math.cos(w) * l, 0.1), h, 0.02);
      const n = f.n(0, 0.3, 0.95), i = [f.p(-r - 0.3, H, 0.3), f.p(r + 0.3, H, 0.3), f.p(r * 0.62, H + 2.2, -(k % 2 ? a : b) * 0.38), f.p(-r * 0.62, H + 2.2, -(k % 2 ? a : b) * 0.38)] as V3[]; S.quad(i[0], i[1], i[2], i[3], n, [-r * 0.4, 0, r * 0.4, 0, r * 0.25, 2.2, -r * 0.25, 2.2], COPPER); S.quad(i[3], i[2], [cx, H + 7.6, cz], [cx, H + 7.6, cz], n, [-r * 0.25, 0, r * 0.25, 0, 0, 5.4, 0, 5.4], shade(COPPER, 0.92)); }
    G.iron.tube([[cx, H + 7.5, cz], [cx, H + 9, cz]], 0.05, 6); S.lathe(cx, cz, [[0, H + 8], [0.18, H + 8.15], [0, H + 8.3]], 10, [0.6, 0.42, 0.08, 0]);
  }
  private disc(f: Frame, y: number, r: number, d: number, t: Tint, g: Geo) { const c = g.vert(f.p(0, y, d), f.n(0, 0, 1), 0, y, t), n = 32; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832; g.vert(f.p(Math.cos(a) * r, y + Math.sin(a) * r, d), f.n(0, 0, 1), Math.cos(a) * r, Math.sin(a) * r, t); } for (let i = 0; i < n; i++) g.idx.push(c, c + 1 + i, c + 2 + i); }

  // ---------- goods ----------
  /** Coffee sacks in layers, laid crosswise. */
  private sacks(s: Solid, id: number) {
    const { G } = this, H = s.y1 - s.y0, n = Math.max(1, Math.round(H / 0.24)), h = H / n; if (s.y0 < 0.5) G.planks.box(F0, s.x0 + 0.02, s.x1 - 0.02, s.y0, s.y0 + 0.1, s.z0 + 0.02, s.z1 - 0.02, [0.85, 0.72, 0.58, 0]);
    G.cloth.box(F0, s.x0 + 0.12, s.x1 - 0.12, s.y0 + 0.08, s.y1 - 0.06, s.z0 + 0.12, s.z1 - 0.12, shade(JUTE[1], 0.45));
    for (let l = 0; l < n; l++) { const X = l % 2 === 0, W = X ? s.x1 - s.x0 : s.z1 - s.z0, D = X ? s.z1 - s.z0 : s.x1 - s.x0, a = Math.max(1, Math.round(W / 0.9)), b = Math.max(1, Math.round(D / 0.5)); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { if (l < n - 1 && i > 0 && i < a - 1 && j > 0 && j < b - 1) continue; const u = (i + 0.5) * W / a, v = (j + 0.5) * D / b, r = rnd(id + i, j, l); this.sack(X ? s.x0 + u : s.x0 + v, s.y0 + l * h, X ? s.z0 + v : s.z0 + u, (X ? W / a : D / b) / 2, h * 1.12, (X ? D / b : W / a) / 2, X, JUTE[Math.floor(r * 3)], r); } }
  }
  /** One filled sack: a cushion with drawn-in corners. */
  private sack(x: number, y: number, z: number, a: number, h: number, b: number, X: boolean, t: Tint, r: number) {
    const g = this.G.cloth, n = 6, m = 4, base = g.pos.length / 3, turn = (r - 0.5) * 0.09, L = X ? a : b, B = X ? b : a; for (let i = 0; i <= n; i++) for (let j = 0; j <= m * 2; j++) { const u = i / n * 2 - 1, w = j / (m * 2) * 6.2832, k = Math.pow(1 - Math.pow(Math.abs(u), 4), 0.5), cs = Math.cos(w), sn = Math.sin(w), p = u * L * 0.99, q = Math.sign(cs) * Math.pow(Math.abs(cs), 0.6) * B * (0.72 + 0.28 * k), v = Math.sign(sn) * Math.pow(Math.abs(sn), 0.7) * h / 2 * Math.max(0.12, k), P = p * Math.cos(turn) - q * Math.sin(turn), Q = p * Math.sin(turn) + q * Math.cos(turn); g.vert([x + (X ? P : Q), y + h / 2 + v, z + (X ? Q : P)], this.unit(X ? u * 0.7 * (1 - k) : cs, sn, X ? cs : u * 0.7 * (1 - k)), p + r * 3, w * 0.12, shade(t, 0.8 + 0.25 * Math.max(0, sn))); }
    const row = m * 2 + 1; for (let i = 0; i < n; i++) for (let j = 0; j < m * 2; j++) { const p = base + i * row + j, q = p + row; g.idx.push(...(X ? [p, q + 1, q, p, p + 1, q + 1] : [p, q, q + 1, p, q + 1, p + 1])); }
  }
  private unit(x: number, y: number, z: number): V3 { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }
  /** Pressed bales in cloth with iron bands. */
  private bales(s: Solid, id: number) {
    const { G } = this, H = s.y1 - s.y0, ny = Math.max(1, Math.round(H / 0.75)), X = s.x1 - s.x0 > s.z1 - s.z0, W = s.x1 - s.x0, D = s.z1 - s.z0, nx = Math.max(1, Math.round(W / (X ? 1.05 : 0.85))), nz = Math.max(1, Math.round(D / (X ? 0.85 : 1.05)));
    for (let l = 0; l < ny; l++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const r = rnd(id + i, j, l), x0 = s.x0 + i * W / nx + 0.012, x1 = s.x0 + (i + 1) * W / nx - 0.012, y0 = s.y0 + l * H / ny, y1 = y0 + H / ny - 0.012, z0 = s.z0 + j * D / nz + 0.012, z1 = s.z0 + (j + 1) * D / nz - 0.012; G.cloth.box(F0, x0, x1, y0, y1, z0, z1, shade(CLOTH[Math.floor(r * 3)], 0.85 + r * 0.25), 0.05, false, r * 9); for (const k of [0.25, 0.75]) if (X) { const x = x0 + (x1 - x0) * k; G.iron.box(F0, x - 0.02, x + 0.02, y0 + 0.02, y1 + 0.005, z0 - 0.006, z1 + 0.006); } else { const z = z0 + (z1 - z0) * k; G.iron.box(F0, x0 - 0.006, x1 + 0.006, y0 + 0.02, y1 + 0.005, z - 0.02, z + 0.02); } }
  }

  // ---------- canal ----------
  private bridge(s: Solid) {
    const { G } = this, S = G.steel; G.klinker.quad([s.x0, s.y1, s.z1], [s.x1, s.y1, s.z1], [s.x1, s.y1, s.z0], [s.x0, s.y1, s.z0], [0, 1, 0], [s.x0, -s.z1, s.x1, -s.z1, s.x1, -s.z0, s.x0, -s.z0], [0.92, 0.88, 0.86, 0.05]); G.concrete.box(F0, s.x0, s.x1, s.y0, s.y1 - 0.02, s.z0, s.z1, [0.8, 0.8, 0.76, 0]);
    // iron arches at both sides above the railing
    for (const x of [s.x0 - 0.12, s.x1 + 0.12]) { const n = 12, y = (i: number) => 0.2 + Math.sin(i / n * Math.PI) * 2.3, z = (i: number) => s.z0 + (s.z1 - s.z0) * i / n; S.box(F0, x - 0.1, x + 0.1, -0.42, 0.06, s.z0, s.z1, CAST); for (let i = 0; i < n; i++) { S.beam([x, y(i), z(i)], [x, y(i + 1), z(i + 1)], 0.2, 0.24, CAST); if (i) S.beam([x, 0, z(i)], [x, y(i), z(i)], 0.08, 0.08, CAST); } for (const q of [s.z0, s.z1]) { G.stone.box(F0, x - 0.32, x + 0.32, 0, 1.25, q - 0.3, q + 0.3, SAND, 0.03); G.stone.box(F0, x - 0.38, x + 0.38, 1.25, 1.4, q - 0.36, q + 0.36, shade(SAND, 0.9), 0.03); } }
  }
  /** Flat cargo barge that lies on the mud. */
  private barge(s: Solid) {
    const { G } = this, S = G.steel, cz = (s.z0 + s.z1) / 2, B = (s.z1 - s.z0) / 2, n = 12, half = (x: number) => { const t = Math.min(x - s.x0, s.x1 - x) / 1.4; return B * (t >= 1 ? 1 : 0.72 + 0.28 * Math.sin(t * Math.PI / 2)); };
    for (let i = 0; i < n; i++) { const a = s.x0 + (s.x1 - s.x0) * i / n, b = s.x0 + (s.x1 - s.x0) * (i + 1) / n, p = half(a), q = half(b); for (const e of [-1, 1]) for (const [y0, y1, t, o] of [[s.y0, s.y0 + 0.75, RED, 0], [s.y0 + 0.75, s.y1, [0.035, 0.05, 0.06, 0.6], 0], [s.y1 - 0.14, s.y1, [0.42, 0.40, 0.34, 0], 0.03]] as [number, number, Tint, number][]) { const c: V3[] = [[a, y0, cz + e * (p + o)], [b, y0, cz + e * (q + o)], [b, y1, cz + e * (q + o)], [a, y1, cz + e * (p + o)]]; if (e < 0) c.reverse(); S.quad(c[0], c[1], c[2], c[3], [0, 0, e], e < 0 ? [a, y1, b, y1, b, y0, a, y0] : [a, y0, b, y0, b, y1, a, y1], t); } for (const y of [s.y1]) for (let j = 0; j < 8; j++) { const z0 = j / 8 * 2 - 1, z1 = (j + 1) / 8 * 2 - 1, v = 0.7 + rnd(j, i, s.x0) * 0.25; G.planks.quad([a, y, cz + z1 * p], [b, y, cz + z1 * q], [b, y, cz + z0 * q], [a, y, cz + z0 * p], [0, 1, 0], [a, z1, b, z1, b, z0, a, z0], [v, v * 0.9, v * 0.78, 0]); } }
    for (const [x, d] of [[s.x0, -1], [s.x1, 1]]) S.face(wallFrame(true, x, d), (d > 0 ? -cz : cz) - B * 0.72, (d > 0 ? -cz : cz) + B * 0.72, s.y0, s.y1, 0, [0.05, 0.07, 0.08, 0.6]); for (const x of [s.x0 + 0.5, s.x1 - 0.5]) for (const o of [-0.12, 0.12]) G.iron.lathe(x + o, cz, [[0.06, s.y1], [0.06, s.y1 + 0.3], [0.09, s.y1 + 0.32], [0, s.y1 + 0.34]], 10);
  }

  // ---------- crane, wagon, covered way ----------
  private crane(s: Solid) {
    const { G } = this, S = G.steel, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, h = this.w.m.solids!.find((q) => q.look === "cranehouse")!; S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, CAST, 0.03); for (const z of [s.z0 + 0.3, s.z1 - 0.3]) for (const e of [-1, 1]) S.beam([cx + e * 2.6, 3.4, z], [cx + e * 1.2, s.y0, z], 0.16, 0.16, CAST);
    S.lathe(cx, cz, [[1.5, s.y1], [1.5, s.y1 + 0.25], [1.2, s.y1 + 0.3]], 24, IRON); G.boards.box(F0, h.x0, h.x1, h.y0 + 0.25, h.y1 - 0.5, h.z0, h.z1, [0.62, 0.42, 0.30, 0]); S.box(F0, h.x0 - 0.2, h.x1 + 0.2, h.y1 - 0.5, h.y1 - 0.35, h.z0 - 0.2, h.z1 + 0.2, COPPER, 0.02); S.box(F0, h.x0 + 0.4, h.x1 - 0.4, h.y1 - 0.35, h.y1, h.z0 + 0.4, h.z1 - 0.4, shade(COPPER, 0.9), 0.02);
    for (const [x, v, d, a, b] of [[true, h.x1, 1, h.z0, h.z1], [true, h.x0, -1, h.z0, h.z1], [false, h.z1, 1, h.x0, h.x1], [false, h.z0, -1, h.x0, h.x1]] as const) { const f = wallFrame(x, v, d), c = (x ? d > 0 : d < 0) ? -(a + b) / 2 : (a + b) / 2; G.glass.face(f, c - 1.3, c + 1.3, h.y0 + 1.1, h.y0 + 2.0, 0.01); for (let i = 0; i <= 4; i++) G.paint.thin(f, c - 1.33 + i * 0.65, c - 1.27 + i * 0.65, h.y0 + 1.05, h.y0 + 2.05, 0, 0.04, GREEN); }
    // jib over the square, rope and a sling of sacks
    const tip: V3 = [cx - 6.2, 13.4, cz + 7.2], foot = (e: number): V3 => [cx - 1.2 + e * 0.75, s.y1 + 0.7, cz + 1.4 + e * 0.65]; for (const e of [-1, 1]) S.beam(foot(e), tip, 0.2, 0.2, CAST); for (let i = 1; i < 9; i++) { const t = i / 9, u = (i + 1) / 9, at = (e: number, k: number): V3 => { const p = foot(e); return [p[0] + (tip[0] - p[0]) * k, p[1] + (tip[1] - p[1]) * k, p[2] + (tip[2] - p[2]) * k]; }; S.beam(at(-1, t), at(1, t), 0.07, 0.07, CAST); if (u < 1) S.beam(at(i % 2 ? -1 : 1, t), at(i % 2 ? 1 : -1, u), 0.06, 0.06, CAST); }
    G.iron.tube([[cx + 1, h.y1, cz - 1], tip], 0.025, 5); G.iron.tube([tip, [tip[0], 7.2, tip[2]]], 0.02, 5); for (const [a, b] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) G.iron.tube([[tip[0], 7.2, tip[2]], [tip[0] + a, 6.4, tip[2] + b]], 0.014, 4); this.sacks({ x0: tip[0] - 0.65, x1: tip[0] + 0.65, z0: tip[2] - 0.5, z1: tip[2] + 0.5, y0: 5.7, y1: 6.45, mat: "wood" }, 3);
  }
  private wagon(s: Solid, id: number) {
    const { G } = this, t: Tint = rnd(id) < 0.5 ? [0.36, 0.12, 0.075, 0] : [0.10, 0.20, 0.17, 0]; G.steel.box(F0, s.x0, s.x1, 0.62, 0.84, s.z0, s.z1, IRON, 0.02); for (let x = s.x0; x < s.x1 - 0.02; x += 0.2) for (const [z0, z1] of [[s.z0, s.z0 + 0.06], [s.z1 - 0.06, s.z1]]) G.paint.box(F0, x + 0.004, Math.min(s.x1, x + 0.196), 0.84, s.y1 - 0.1, z0, z1, shade(t, 0.85 + rnd(x, z0) * 0.3)); for (const x of [s.x0, s.x1 - 0.06]) G.paint.box(F0, x, x + 0.06, 0.84, s.y1 - 0.1, s.z0, s.z1, shade(t, 0.9)); G.steel.box(F0, s.x0 - 0.08, s.x1 + 0.08, s.y1 - 0.12, s.y1, s.z0 - 0.08, s.z1 + 0.08, [0.2, 0.21, 0.21, 0], 0.03);
    G.iron.box(F0, s.x0 + 0.3, s.x1 - 0.3, 0.05, 0.62, s.z0 + 0.45, s.z1 - 0.45); for (const x of [s.x0 + 1.1, s.x1 - 1.1]) for (const [z0, z1] of [[s.z0 + 0.12, s.z0 + 0.26], [s.z1 - 0.26, s.z1 - 0.12]]) { G.iron.tube([[x, 0.4, z0], [x, 0.4, z1]], 0.4, 20); for (const [z, d] of [[z0, -1], [z1, 1]]) { const f = wallFrame(false, z, d), c = d > 0 ? x : -x; this.wheel(f, c, 0.4, 0.4); } }
    const m = (s.x0 + s.x1) / 2; for (const [z, d] of [[s.z0, -1], [s.z1, 1]]) { const f = wallFrame(false, z, d), c = d > 0 ? m : -m; G.paint.box(f, c - 0.8, c + 0.8, 0.9, s.y1 - 0.18, 0, 0.05, shade(t, 0.8)); G.iron.beam(f.p(c - 0.76, 1.0, 0.06), f.p(c + 0.76, s.y1 - 0.26, 0.06), 0.07, 0.02); G.iron.box(f, c - 1.8, c + 1.8, s.y1 - 0.2, s.y1 - 0.14, 0, 0.08); for (const e of [-1, 1]) for (const k of [1.0, 2.2]) if (m + e * k > s.x0 + 0.1) G.steel.box(f, c + e * k - 0.04, c + e * k + 0.04, 0.84, s.y1 - 0.12, 0, 0.05, IRON); }
  }
  private wheel(f: Frame, s: number, y: number, r: number) { const g = this.G.steel, c = g.vert(f.p(s, y, 0.004), f.n(0, 0, 1), 0, 0, IRON), n = 20; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832; g.vert(f.p(s + Math.cos(a) * r, y + Math.sin(a) * r, 0.004), f.n(0, 0, 1), Math.cos(a), Math.sin(a), IRON); } for (let i = 0; i < n; i++) g.idx.push(c, c + 1 + i, c + 2 + i); }
  /** Copper-clad covered way from store to store over the lane. */
  private gangway(s: Solid, X: boolean) {
    const { G } = this, S = G.steel; S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, [COPPER[0], COPPER[1], COPPER[2], 0]); S.box(F0, s.x0, s.x1, s.y1, s.y1 + 0.14, s.z0 - 0.2, s.z1 + 0.2, shade(COPPER, 0.75), 0.02); S.box(F0, s.x0, s.x1, s.y0 - 0.2, s.y0, s.z0 - 0.04, s.z1 + 0.04, CAST, 0.02); if (!X) return;
    for (const [z, d] of [[s.z0, -1], [s.z1, 1]]) { const f = wallFrame(false, z, d), n = Math.round((s.x1 - s.x0) / 1.5); for (let i = 0; i < n; i++) { const x = s.x0 + (i + 0.5) * (s.x1 - s.x0) / n, c = d > 0 ? x : -x; G.glass.face(f, c - 0.45, c + 0.45, s.y0 + 1, s.y0 + 2.2, 0.01); for (const q of [-0.45, 0, 0.45]) S.box(f, c + q - 0.03, c + q + 0.03, s.y0 + 0.95, s.y0 + 2.25, 0, 0.05, shade(COPPER, 0.6)); for (const y of [0.95, 1.6, 2.2]) S.box(f, c - 0.48, c + 0.48, s.y0 + y, s.y0 + y + 0.05, 0, 0.05, shade(COPPER, 0.6)); } }
  }

  // ---------- openings and surroundings ----------
  protected override opening(o: Opening) {
    if (o.look !== "store") return super.opening(o); const { G } = this, h = o.t / 2, door = o.y0 < 0.05 || o.y1 - o.y0 > 2.2;
    for (const dir of [-1, 1]) { const [f, a, b] = this.frameOf(o.x, o.at + dir * h, dir, o.from, o.to); G.stone.box(f, a - 0.2, b + 0.2, o.y1, o.y1 + 0.26, -0.02, 0.07, SAND, 0.015, true); for (const [p, q] of [[a - 0.2, a], [b, b + 0.2]]) G.stone.box(f, p, q, o.y0, o.y1, -0.02, 0.06, SAND, 0.015); if (!door) G.stone.box(f, a - 0.2, b + 0.2, o.y0 - 0.12, o.y0 + 0.004, -0.05, 0.1, SAND, 0.015, true); for (const [p, q] of [[a, a + 0.05], [b - 0.05, b]]) G.iron.box(f, p, q, o.y0, o.y1, -0.1, -0.03); }
    if (door && o.y0 < 0.05 && o.to - o.from > 3) for (const e of [o.from, o.to]) { const dir = o.at > 38 || o.x ? 1 : -1, [f, a, b] = this.frameOf(o.x, o.at + dir * h, dir, e === o.from ? o.from - 1.7 : o.to + 0.2, e === o.from ? o.from - 0.2 : o.to + 1.7); if (!this.open(o.x ? o.at + dir * 0.6 : (e === o.from ? o.from - 1 : o.to + 1), o.x ? (e === o.from ? o.from - 1 : o.to + 1) : o.at + dir * 0.6)) continue; for (let s = a; s < b - 0.02; s += 0.19) G.paint.box(f, s + 0.004, Math.min(b, s + 0.186), 0.06, o.y1 - 0.1, 0.05, 0.11, shade(GREEN, 0.9 + rnd(s, e) * 0.35), 0.006, false, s * 5); for (const y of [0.4, o.y1 - 0.6]) G.iron.box(f, a, b, y, y + 0.07, 0.11, 0.125); }
  }
  /** Tie beams and lamps under the roofs of the stores. */
  private rafters(x0: number, z0: number, x1: number, z1: number, y: number) { const { G } = this; for (let z = z0 + 2; z < z1 - 0.5; z += 3.5) { G.beams.box(F0, x0, x1, y - 0.42, y - 0.08, z - 0.13, z + 0.13, [0.62, 0.52, 0.42, 0], 0.02, true, z); for (const [x, d] of [[x0, 1], [x1, -1]]) G.beams.beam([x, y - 1.7, z], [x + d * 1.5, y - 0.4, z], 0.16, 0.16, [0.6, 0.5, 0.4, 0]); } for (let z = z0 + 5.5; z < z1 - 2; z += 7) for (const k of [0.3, 0.7]) this.bulb(x0 + (x1 - x0) * k, y - 0.42, z, 1.5); }
  private bulb(x: number, y: number, z: number, drop: number) { const { G } = this, b = y - drop; G.iron.tube([[x, y, z], [x, b, z]], 0.014, 5); G.steel.lathe(x, z, [[0.34, b - 0.24], [0.28, b - 0.15], [0.09, b], [0, b + 0.02]], 16, GREEN); G.glow.lathe(x, z, [[0.28, b - 0.22], [0, b - 0.22]], 14); }
  /** Beyond the playground: more rows of stores, church spires. */
  protected override around() {
    const { G, w } = this, W = w.w, D = w.d, y = -0.32; for (const [x0, z0, x1, z1] of [[-160, -160, W + 160, 1], [W - 1, 1, W + 160, 38], [W - 1, 52, W + 160, D - 1], [-160, 1, 1, 38], [-160, 52, 1, D - 1], [-160, D - 1, W + 160, D + 160]]) for (let x = x0; x < x1; x += 40) for (let z = z0; z < z1; z += 40) { const a = Math.min(x1, x + 40), b = Math.min(z1, z + 40); G.concrete.quad([x, y, b], [a, y, b], [a, y, z], [x, y, z], [0, 1, 0], [x, -b, a, -b, a, -z, x, -z], [0.7, 0.66, 0.62, 0]); }
    const row = (x0: number, z0: number, x1: number, z1: number, i: number) => { const h = 11 + rnd(i) * 5, st = STORE[i % 4], X = x1 - x0 > z1 - z0, m = X ? (z0 + z1) / 2 : (x0 + x1) / 2, r = (X ? z1 - z0 : x1 - x0) * 0.36; G[st.geo].box(F0, x0, x1, y, h, z0, z1, st.tint); for (const q of [0, 1]) this.copper({ x0: X || !q ? x0 : m, x1: X || q ? x1 : m, z0: X ? (q ? m : z0) : z0, z1: X ? (q ? z1 : m) : z1, y0: h, y1: h + r, mat: "metal", look: "copper", rise: { ax: X ? "z" : "x", a: q ? h + r : h, b: q ? h : h + r } }); for (const [ax, v, d, a, b] of [[true, x1, 1, z0, z1], [true, x0, -1, z0, z1], [false, z1, 1, x0, x1], [false, z0, -1, x0, x1]] as const) { const f = wallFrame(ax, v, d), flip = ax ? d > 0 : d < 0, c0 = flip ? -b : a, L = b - a, n = Math.round(L / 3); if ((ax ? (v < W / 2 ? d < 0 : d > 0) : v < D / 2 ? d < 0 : d > 0)) continue; for (let k = 0; k < n; k++) for (let l = 0; l < 3; l++) G.glass.face(f, c0 + (k + 0.5) * L / n - 0.5, c0 + (k + 0.5) * L / n + 0.5, 1.6 + l * 3.2, 3.4 + l * 3.2, 0.02); } };
    this.rafters(4.15, 12.15, 29.85, 39.85, 9); this.rafters(14.15, 56.15, 33.85, 75.85, 8); for (const [x, z] of [[54.7, 62], [54.7, 70], [64.3, 62], [64.3, 70]]) this.bulb(x, 3.2, z, 0.35);
    let i = 0; for (let x = -10; x < W + 8; x += 22) { row(x, -16 - rnd(i, 2) * 3, x + 19, -3, i++); row(x, D + 3, x + 19, D + 15, i++); } for (const z of [2, 21, 54, 78]) { row(-16, z, -2, z + 16, i++); row(W + 2, z, W + 16, z + 16, i++); }
    for (const [x, z, h, k] of this.c.look.towers) if (k === "bell") this.church(x, z, h);
  }
}
