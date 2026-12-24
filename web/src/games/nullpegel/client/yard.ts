// Draws „Werft": steel halls, cranes, containers and the hull in the dry dock, again straight from the solids that stop bullets.
import type { Opening } from "../sim/build";
import type { Solid } from "../sim/world";
import { frameAt, rnd, shade, wallFrame } from "./town";
import type { Frame, Geo, Tint, V3 } from "./town";
import { F0, Village } from "./village";
import type { Site } from "./village";

// kinds of steel: smooth, profiled sheet, ship plates, container wall (see STEEL in surface.ts)
const SHEET = 0.3, PLATE = 0.6, BOX = 0.9, YELLOW: Tint = [0.62, 0.36, 0.02, 0], DARK: Tint = [0.05, 0.055, 0.06, 0], GREY: Tint = [0.20, 0.23, 0.24, 0], RED: Tint = [0.27, 0.05, 0.03, PLATE], NAVY: Tint = [0.028, 0.05, 0.08, PLATE], WHITE: Tint = [0.62, 0.62, 0.57, 0], PRIMER: Tint = [0.30, 0.10, 0.055, PLATE];
const HALL: Tint = [0.10, 0.21, 0.235, SHEET], INNER: Tint = [0.34, 0.37, 0.36, SHEET], CONCRETE: Tint = [0.78, 0.8, 0.78, 0];
const CARGO: Tint[] = [[0.30, 0.055, 0.03, BOX], [0.03, 0.10, 0.22, BOX], [0.035, 0.17, 0.15, BOX], [0.50, 0.24, 0.03, BOX], [0.27, 0.29, 0.29, BOX]];
const at = (t: Tint, a: number): Tint => [t[0], t[1], t[2], a];

export function buildYard(c: Site) { new Yard(c).run(); }
export class Yard extends Village {
  /** Colours of the sheet halls nobody can enter. */
  protected sheets: Tint[] = [[0.11, 0.22, 0.24, SHEET], [0.29, 0.32, 0.32, SHEET], [0.33, 0.10, 0.06, SHEET]];
  // ---------- ground ----------
  protected override ground() {
    const { w, G } = this, W = w.w, D = w.d, used = new Uint8Array(W * D), roofed = w.m.zones.filter((q) => q.inside);
    const kind = (x: number, z: number) => { const c = w.m.cells[z * W + x], k = c.ch; if (k === "x" || k === "%") return ""; const dry = k !== "d" && k !== "~" && roofed.some((q) => x >= q.rect.x0 && x < q.rect.x1 && z >= q.rect.z0 && z < q.rect.z1); return `${c.top}/${dry ? 1 : 0}`; };
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const k = kind(x, z); if (!k || used[z * W + x]) continue; let x1 = x + 1; while (x1 < W && x1 - x < 6 && kind(x1, z) === k && !used[z * W + x1]) x1++; let z1 = z + 1; grow: while (z1 < D && z1 - z < 6) { for (let i = x; i < x1; i++) if (kind(i, z1) !== k || used[z1 * W + i]) break grow; z1++; }
      for (let j = z; j < z1; j++) for (let i = x; i < x1; i++) used[j * W + i] = 1; const y = w.m.cells[z * W + x].top, dry = k.endsWith("1");
      G.floor.quad([x, y, z1], [x1, y, z1], [x1, y, z], [x, y, z], [0, 1, 0], [x, -z1, x1, -z1, x1, -z, x, -z], dry ? [0.60, 0.61, 0.60, 0.12] : y < -1 ? [0.50, 0.53, 0.50, 1] : y < 0 ? [0.55, 0.58, 0.52, 1] : [0.74, 0.76, 0.76, 0.9]);
    }
    this.drops(); this.paint();
  }
  protected override bank(): [Geo, Tint] { return [this.G.concrete, [0.72, 0.75, 0.70, 0]]; }
  /** Lines on the floor: site frames, edge of the dock, crane rails, zebra at the gates. */
  protected paint() {
    const { G } = this, q = (x0: number, z0: number, x1: number, z1: number, t: Tint, g: Geo = G.steel, y = 0.008) => g.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [x0, z1, x1, z1, x1, z0, x0, z0], t);
    for (const s of this.w.m.sites) { const { x0, z0, x1, z1 } = s.rect, b = 0.14; for (const r of [[x0, z0, x1, z0 + b], [x0, z1 - b, x1, z1], [x0, z0, x0 + b, z1], [x1 - b, z0, x1, z1]]) q(r[0], r[1], r[2], r[3], YELLOW); }
    q(12.2, 49, 12.36, 88, YELLOW); q(12.2, 76.4, 34, 76.56, YELLOW); for (const x of [55.9, 78.1]) for (const o of [-0.09, 0.05]) q(x + o, 13, x + o + 0.05, 37.5, [0.4, 0.4, 0.4, 0], G.metal);
    for (const [x0, x1, z] of [[8, 13, 42.3], [71, 76, 42.3], [39, 45, 42.3]]) for (let x = x0; x < x1 - 0.2; x += 1) q(x + 0.1, z, x + 0.6, z + 1.6, WHITE);
    for (const o of [40.6, 43.3]) for (const e of [0, 0.09]) q(o + e, 14, o + e + 0.05, 87, [0.4, 0.4, 0.4, 0], G.metal); // rails of the slipway wagon
  }

  // ---------- solids ----------
  protected override solid(s: Solid) {
    const { G } = this, L = s.look ?? "", id = s.x0 * 3.1 + s.z0 * 7.7 + s.y0, S = G.steel; if (s.only) return;
    const box = (g: Geo, t: Tint, c = 0) => g.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, t, c), W = s.x1 - s.x0, D = s.z1 - s.z0, X = W > D;
    switch (L) {
      case "container": return this.container(s, id);
      case "column": case "girder": return this.beam(s, s.y1 > 8 || s.x0 > 50 ? YELLOW : GREY);
      case "crane": return this.bridge(s); case "gantry": return this.gantry(s);
      case "steelhall": return this.skin(s, HALL, INNER, 17, 25);
      case "partition": box(S, at(INNER, SHEET)); return;
      case "hull": return this.skin(s, NAVY, PRIMER, 23, 64.5);
      case "hullfloor": box(S, RED); S.quad([s.x0 + 0.1, 0.006, s.z1 - 0.1], [s.x1 - 0.1, 0.006, s.z1 - 0.1], [s.x1 - 0.1, 0.006, s.z0], [s.x0 + 0.1, 0.006, s.z0], [0, 1, 0], [s.x0, s.z1, s.x1, s.z1, s.x1, s.z0, s.x0, s.z0], [0.16, 0.15, 0.14, PLATE]); return;
      case "keel": for (let z = s.z0; z < s.z1 - 0.2; z += 1.5) G.beams.box(F0, s.x0, s.x1, s.y0, s.y1 - 0.12, z, z + 0.5, [0.7, 0.6, 0.48, 0], 0.02, true, z); S.box(F0, s.x0 + 1.4, s.x1 - 1.4, s.y0 + 0.3, s.y1, s.z0, s.z1, RED); return;
      case "deck": box(S, [0.09, 0.15, 0.13, PLATE]); return;
      case "bow": if (s.z1 === 57) this.bow(); return;
      case "deckhouse": return this.deckhouse(s);
      case "funnel": { const x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2, r = W / 2; S.lathe(x, z, [[r, s.y0], [r, s.y1 - 0.7]], 24, [0.04, 0.20, 0.21, 0]); S.lathe(x, z, [[r + 0.01, s.y1 - 0.7], [r + 0.01, s.y1 - 0.25]], 24, YELLOW); S.lathe(x, z, [[r, s.y1 - 0.25], [r, s.y1], [r - 0.15, s.y1], [r - 0.15, s.y1 - 0.6]], 24, DARK); return; }
      case "engine": return this.engine(s);
      case "barrier": { G.concrete.box(F0, s.x0, s.x1, 0, s.y1, s.z0, s.z1, CONCRETE, 0.04); const f = [wallFrame(true, s.x1, 1), wallFrame(true, s.x0, -1)]; f.forEach((k, i) => { const a = i ? s.z0 : -s.z1; for (let n = 0; n < 8; n++) S.face(k, a + n * D / 8, a + (n + 1) * D / 8, 1.0, 1.28, 0.006, n % 2 ? DARK : YELLOW); }); return; }
      case "coil": { const n = Math.max(1, Math.round((X ? W : D) / 1.2)); for (let i = 0; i < n; i++) { const l = (X ? W : D) / n, r = Math.min(l / 2, s.y1 / 2), c = (X ? s.x0 : s.z0) + (i + 0.5) * l, a = X ? s.z0 : s.x0, b = X ? s.z1 : s.x1; this.coil(c, r, a, b, X, id + i); } return; }
      case "plates": { for (let y = 0, i = 0; y < s.y1 - 0.05; y += 0.23, i++) { const o = rnd(i, id) * 0.06; S.box(F0, s.x0 + o, s.x1 - rnd(i, id, 2) * 0.06, y + 0.08, Math.min(s.y1, y + 0.22), s.z0 + rnd(i, id, 3) * 0.06, s.z1 - o, i % 2 ? [0.17, 0.15, 0.14, 0] : [0.22, 0.13, 0.09, 0], 0.01, false, i); for (const k of [0.15, 0.5, 0.85]) if (X) G.beams.box(F0, s.x0 + W * k - 0.06, s.x0 + W * k + 0.06, y, y + 0.08, s.z0 + 0.02, s.z1 - 0.02, [0.8, 0.68, 0.54, 0]); else G.beams.box(F0, s.x0 + 0.02, s.x1 - 0.02, y, y + 0.08, s.z0 + D * k - 0.06, s.z0 + D * k + 0.06, [0.8, 0.68, 0.54, 0]); } return; }
      case "pipestack": return this.tubes(s, X, 0.18, id);
      case "pipes": return this.tubes(s, X, 0.2, id);
      case "section": return this.section(s);
      case "cask": this.c.stamps.add("drum", (s.x0 + s.x1) / 2, s.y0, (s.z0 + s.z1) / 2, rnd(s.x0, s.z0) * 6); return;
      case "stonestairs": break;
      case "rooflight": G.glow.quad([s.x0, s.y0, s.z0], [s.x1, s.y0, s.z0], [s.x1, s.y0, s.z1], [s.x0, s.y0, s.z1], [0, -1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); G.glass.quad([s.x0, s.y1, s.z1], [s.x1, s.y1, s.z1], [s.x1, s.y1, s.z0], [s.x0, s.y1, s.z0], [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); for (let x = s.x0; x <= s.x1 + 0.01; x += Math.max(1, W / Math.round(W / 1.2))) G.iron.box(F0, x - 0.04, x + 0.04, s.y0 - 0.12, s.y1 + 0.03, s.z0, s.z1); for (let z = s.z0; z <= s.z1 + 0.01; z += D / Math.max(1, Math.round(D / 1.2))) G.iron.box(F0, s.x0, s.x1, s.y0 - 0.08, s.y1 + 0.03, z - 0.03, z + 0.03); return;
      case "shed": return this.shed(s);
      default: if (L.startsWith("block")) return this.block(s, Number(L[5]), id);
    }
    super.solid(s);
  }
  /** Wall with an outer and an inner paint; the side that faces the middle of the building is the inner one. */
  private skin(s: Solid, out: Tint, inn: Tint, cx: number, cz: number) {
    const S = this.G.steel; S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, out); const isX = s.x1 - s.x0 < s.z1 - s.z0 && s.x1 - s.x0 < 0.5, dir = isX ? Math.sign(cx - s.x0) : Math.sign(cz - s.z0), f = wallFrame(isX, isX ? (dir > 0 ? s.x1 : s.x0) : dir > 0 ? s.z1 : s.z0, dir), a = isX ? s.z0 : s.x0, b = isX ? s.z1 : s.x1, flip = isX ? dir > 0 : dir < 0, p = flip ? -b : a, q = flip ? -a : b;
    S.face(f, p, q, s.y0, s.y1, 0.004, inn); const hull = inn === PRIMER, step = hull ? 1.5 : 3.3, w = hull ? 0.05 : 0.1; if (s.y0 > 0.1 && !hull) return;
    for (let k = Math.ceil((a + 0.12) / step) * step; k < b - 0.1; k += step) { const c = flip ? -k : k; S.box(f, c - w, c + w, s.y0, s.y1, 0, hull ? 0.13 : 0.07, hull ? at(PRIMER, 0) : GREY); }
    if (!hull && s.y1 - s.y0 > 1.5 && s.y0 < 0.1) S.box(f, p, q, 1.05, 1.17, 0, 0.05, YELLOW);
    if (!hull) { const g = wallFrame(isX, isX ? (dir > 0 ? s.x0 : s.x1) : dir > 0 ? s.z0 : s.z1, -dir), i = !flip ? -b : a, j = !flip ? -a : b; if (s.y0 < 0.1) this.G.concrete.box(g, i, j, 0, Math.min(0.5, s.y1), 0, 0.05, CONCRETE); if (s.y1 > 8.9) S.box(g, i, j, s.y1 - 0.3, s.y1 + 0.05, 0, 0.12, at(HALL, 0)); }
  }
  /** Rolled steel section: two flanges and a web. */
  protected beam(s: Solid, t: Tint) {
    const S = this.G.steel, W = s.x1 - s.x0, D = s.z1 - s.z0, H = s.y1 - s.y0, k = 0.05; if (H > W && H > D) { const m = (s.x0 + s.x1) / 2; S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z0 + k, t); S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z1 - k, s.z1, t); S.box(F0, m - k / 2, m + k / 2, s.y0, s.y1, s.z0, s.z1, shade(t, 0.8)); for (const y of [s.y0, s.y1 - 0.06]) S.box(F0, s.x0 - 0.1, s.x1 + 0.1, y, y + 0.06, s.z0 - 0.1, s.z1 + 0.1, t); if (s.y0 < 0.1) for (let i = 0; i < 6; i++) for (const z of [s.z0 - 0.004, s.z1 + 0.004 - 0.012]) S.box(F0, s.x0 - 0.004, s.x1 + 0.004, 0.2 + i * 0.2, 0.4 + i * 0.2, z, z + 0.012, i % 2 ? DARK : YELLOW); return; }
    S.box(F0, s.x0, s.x1, s.y1 - k, s.y1, s.z0, s.z1, t); S.box(F0, s.x0, s.x1, s.y0, s.y0 + k, s.z0, s.z1, t); if (W > D) { const m = (s.z0 + s.z1) / 2; S.box(F0, s.x0, s.x1, s.y0, s.y1, m - 0.03, m + 0.03, shade(t, 0.8)); for (let x = s.x0; x <= s.x1; x += 1.5) S.box(F0, x - 0.015, x + 0.015, s.y0, s.y1, s.z0, s.z1, shade(t, 0.9)); } else { const m = (s.x0 + s.x1) / 2; S.box(F0, m - 0.03, m + 0.03, s.y0, s.y1, s.z0, s.z1, shade(t, 0.8)); for (let z = s.z0; z <= s.z1; z += 1.5) S.box(F0, s.x0, s.x1, s.y0, s.y1, z - 0.015, z + 0.015, shade(t, 0.9)); this.G.metal.box(F0, m - 0.04, m + 0.04, s.y1, s.y1 + 0.08, s.z0, s.z1, [0.8, 0.8, 0.8, 0]); }
  }
  protected container(s: Solid, id: number) {
    const S = this.G.steel, W = s.x1 - s.x0, D = s.z1 - s.z0, X = W > D, t = CARGO[Math.floor(rnd(id, 4) * CARGO.length)], c = at(t, 0), k = 0.09, i = 0.035; S.box(F0, s.x0 + i, s.x1 - i, s.y0 + 0.06, s.y1 - i, s.z0 + i, s.z1 - i, t, 0, false, id);
    for (const x of [s.x0, s.x1 - k]) for (const z of [s.z0, s.z1 - k]) S.box(F0, x, x + k, s.y0, s.y1, z, z + k, c, 0.01); for (const y of [s.y0, s.y1 - k]) { for (const z of [s.z0, s.z1 - k]) S.box(F0, s.x0, s.x1, y, y + k, z, z + k, c, 0.01); for (const x of [s.x0, s.x1 - k]) S.box(F0, x, x + k, y, y + k, s.z0, s.z1, c, 0.01); }
    const door = rnd(id, 7) < 0.5 ? 1 : -1, f = X ? wallFrame(true, door > 0 ? s.x1 : s.x0, door) : wallFrame(false, door > 0 ? s.z1 : s.z0, door), flip = X ? door > 0 : door < 0, a0 = X ? s.z0 : s.x0, a1 = X ? s.z1 : s.x1, a = flip ? -a1 : a0, b = flip ? -a0 : a1, m = (a + b) / 2;
    S.box(f, a + 0.1, b - 0.1, s.y0 + 0.1, s.y1 - 0.1, -0.03, 0, shade(c, 0.92)); this.G.iron.box(f, m - 0.012, m + 0.012, s.y0 + 0.1, s.y1 - 0.1, 0, 0.006); for (const o of [-0.62, -0.25, 0.25, 0.62]) { const p = m + o * (b - a) / 2; this.G.metal.box(f, p - 0.018, p + 0.018, s.y0 + 0.08, s.y1 - 0.08, 0, 0.03, [0.9, 0.9, 0.9, 0]); this.G.metal.box(f, p - 0.02, p + 0.2, s.y0 + 1.0, s.y0 + 1.05, 0.02, 0.04, [0.9, 0.9, 0.9, 0]); }
    S.face(f, m + 0.15, b - 0.3, s.y1 - 0.62, s.y1 - 0.42, 0.004, WHITE);
  }
  private coil(c: number, r: number, a: number, b: number, X: boolean, id: number) {
    const G = this.G, P = (v: number, y: number, l: number): V3 => X ? [c + v, y, l] : [l, y, c + v], t: Tint = rnd(id) < 0.5 ? [0.30, 0.31, 0.32, 0] : [0.26, 0.17, 0.12, 0], n = 26; G.steel.tube([P(0, r, a), P(0, r, b)], r, n, t);
    for (const [l, d] of [[a, -1], [b, 1]] as const) for (const [r0, r1, k] of [[r * 0.32, r * 0.62, 0.9], [r * 0.62, r * 0.98, 1.1]] as const) for (let i = 0; i < n; i++) { const e = i / n * 6.2832, g = (i + 1) / n * 6.2832, q = [[r0, e], [r1, e], [r1, g], [r0, g]].map(([R, w]) => P(Math.cos(w) * R, r + Math.sin(w) * R, l)); G.steel.quad(q[0], q[1], q[2], q[3], X ? [0, 0, d] : [d, 0, 0], [0, r0, 0, r1, 0.1, r1, 0.1, r0], shade(t, k)); }
    for (const l of [a + (b - a) * 0.25, a + (b - a) * 0.75]) { const p: V3[] = []; for (let i = 0; i <= 20; i++) { const e = i / 20 * 6.2832; p.push(P(Math.cos(e) * (r + 0.004), r + Math.sin(e) * (r + 0.004), l)); } G.iron.tube(p, 0.012, 4); }
  }
  protected tubes(s: Solid, X: boolean, r: number, id: number) {
    const G = this.G, a0 = X ? s.z0 : s.x0, a1 = X ? s.z1 : s.x1, H = s.y1 - s.y0, n = Math.max(1, Math.floor((a1 - a0) / (2 * r))), m = Math.max(1, Math.floor(H / (2 * r))), da = (a1 - a0) / n, dy = H / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = a0 + (i + 0.5) * da, y = s.y0 + (j + 0.5) * dy, t: Tint = [[0.24, 0.13, 0.08, 0], [0.09, 0.24, 0.25, 0], [0.34, 0.33, 0.30, 0]][Math.floor(rnd(i, j, id) * 3)] as Tint, R = Math.min(da, dy) / 2 * 0.97, o = rnd(i, j, id + 2) * 0.12, p: V3 = X ? [s.x0 + o, y, a] : [a, y, s.z0 + o], q: V3 = X ? [s.x1 - o, y, a] : [a, y, s.z1 - o]; G.steel.tube([p, q], R, 14, t); G.iron.tube([X ? [p[0] + 0.01, y, a] : [a, y, p[2] + 0.01], X ? [q[0] - 0.01, y, a] : [a, y, q[2] - 0.01]], R * 0.86, 12); for (const e of [p, q]) this.cap(e, R * 0.86, X, e === p ? -1 : 1); }
    if (s.y0 > 2) { const L = X ? s.x1 - s.x0 : s.z1 - s.z0; for (const k of [0.3, 0.7]) { const v = (X ? s.x0 : s.z0) + L * k; if (X) G.iron.box(F0, v - 0.05, v + 0.05, s.y0 - 0.1, s.y1 + 0.02, s.z0, s.z1); else G.iron.box(F0, s.x0, s.x1, s.y0 - 0.1, s.y1 + 0.02, v - 0.05, v + 0.05); } }
  }
  /** Dark round end of a pipe. */
  protected cap(p: V3, r: number, X: boolean, d: number) { const g = this.G.iron, n: V3 = X ? [d, 0, 0] : [0, 0, d], q = (a: number): V3 => X ? [p[0] + d * 0.002, p[1] + Math.sin(a) * r, p[2] + Math.cos(a) * r] : [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2] + d * 0.002], c = g.vert(X ? [p[0] + d * 0.002, p[1], p[2]] : [p[0], p[1], p[2] + d * 0.002], n, 0, 0, [1, 1, 1, 0]), l: number[] = []; for (let i = 0; i <= 12; i++) l.push(g.vert(q(i / 12 * 6.2832), n, 0, 0, [1, 1, 1, 0])); const f = (d > 0) !== X; for (let i = 0; i < 12; i++) g.idx.push(...(f ? [c, l[i], l[i + 1]] : [c, l[i + 1], l[i]])); }

  // ---------- roofs ----------
  /** Saw-tooth roof: sheet on the slope, glazing on the steep side, trusses below. */
  private shed(s: Solid) {
    const { G } = this, S = G.steel, r = s.rise!, X = r.ax === "x", lo = X ? s.x0 : s.z0, hi = X ? s.x1 : s.z1, l0 = X ? s.z0 : s.x0, l1 = X ? s.z1 : s.x1, P = (v: number, y: number, l: number): V3 => X ? [v, y, l] : [l, y, v], k = (r.b - r.a) / (hi - lo), nl = Math.hypot(1, k), N: V3 = X ? [-k / nl, 1 / nl, 0] : [0, 1 / nl, -k / nl], T: Tint = [0.24, 0.27, 0.27, SHEET];
    S.quad(P(lo, r.a, l0), P(hi, r.b, l0), P(hi, r.b, l1), P(lo, r.a, l1), N, [l0, 0, l0, hi - lo, l1, hi - lo, l1, 0], T); S.quad(P(lo, s.y0, l0), P(hi, s.y0, l0), P(hi, s.y0, l1), P(lo, s.y0, l1), [0, -1, 0], [l0, 0, l0, hi - lo, l1, hi - lo, l1, 0], INNER);
    for (const l of [l0, l1]) { const n: V3 = X ? [0, 0, l === l0 ? -1 : 1] : [l === l0 ? -1 : 1, 0, 0], i = [P(lo, s.y0, l), P(hi, s.y0, l), P(lo, r.a, l)].map((p) => S.vert(p, n, X ? p[0] : p[2], p[1], HALL)); S.idx.push(i[0], i[1], i[2]); }
    const f = wallFrame(X, lo, -1), a = X ? l0 : -l1, b = X ? l1 : -l0; G.glass.face(f, a, b, s.y0 + 0.15, r.a - 0.1, 0.01); S.box(f, a, b, r.a - 0.12, r.a + 0.05, -0.1, 0.12, at(HALL, 0)); for (let v = a; v <= b + 0.01; v += (b - a) / Math.round((b - a) / 1.3)) G.iron.box(f, v - 0.03, v + 0.03, s.y0, r.a, 0, 0.05);
    const y = s.y0, h = 0.9; for (const v of [lo + 0.2, (lo + hi) / 2]) { const n = Math.round((l1 - l0) / 1.6), d = (l1 - l0) / n; for (const q of [y - 0.08, y - h]) S.beam(P(v, q, l0 + 0.4), P(v, q, l1 - 0.4), 0.12, 0.12, GREY); for (let i = 0; i < n; i++) { const p = l0 + i * d, up = i % 2; S.beam(P(v, up ? y - 0.08 : y - h, Math.max(l0 + 0.4, p)), P(v, up ? y - h : y - 0.08, Math.min(l1 - 0.4, p + d)), 0.07, 0.07, GREY); } }
    // lamps under the trusses
    for (let l = l0 + 4; l < l1 - 2; l += 7) { const p = P((lo + hi) / 2, y - h - 0.3, l); G.iron.tube([[p[0], y - h, p[2]], p], 0.015, 5); G.steel.lathe(p[0], p[2], [[0.36, p[1] - 0.26], [0.3, p[1] - 0.16], [0.1, p[1]], [0, p[1] + 0.02]], 16, [0.05, 0.16, 0.15, 0]); G.glow.lathe(p[0], p[2], [[0, p[1] - 0.24], [0.3, p[1] - 0.24]].reverse() as [number, number][], 14); }
  }

  // ---------- cranes ----------
  protected hook(x: number, y0: number, y1: number, z: number) { const { G } = this; for (const o of [-0.12, 0.12]) G.iron.tube([[x + o, y0, z], [x + o * 0.5, y1 + 0.5, z]], 0.02, 5); G.steel.box(F0, x - 0.2, x + 0.2, y1 + 0.1, y1 + 0.6, z - 0.12, z + 0.12, YELLOW, 0.03); const p: V3[] = []; for (let i = 0; i <= 14; i++) { const a = -0.6 + i / 14 * 4.6; p.push([x + Math.sin(a) * 0.2, y1 - 0.12 + Math.cos(a) * 0.2, z]); } G.iron.tube(p, 0.045, 8); }
  private bridge(s: Solid) {
    const { G } = this, S = G.steel; for (const z of [s.z0, s.z1 - 0.32]) { S.box(F0, s.x0, s.x1, s.y0 + 0.15, s.y1 - 0.15, z, z + 0.32, YELLOW, 0.02); for (let x = s.x0 + 1; x < s.x1; x += 2) S.box(F0, x - 0.02, x + 0.02, s.y0 + 0.15, s.y1 - 0.15, z - 0.03, z + 0.35, shade(YELLOW, 0.85)); }
    for (const x of [s.x0, s.x1 - 0.5]) S.box(F0, x, x + 0.5, s.y0, s.y0 + 0.4, s.z0 - 0.5, s.z1 + 0.5, DARK, 0.03); const x = 20.5; S.box(F0, x - 0.7, x + 0.7, s.y1 - 0.15, s.y1 + 0.45, s.z0 + 0.1, s.z1 - 0.1, [0.05, 0.16, 0.17, 0], 0.03); this.hook(x, s.y1 - 0.2, 5.2, (s.z0 + s.z1) / 2);
    const f = wallFrame(false, s.z1, 1); for (let i = 0; i < 10; i++) S.face(f, s.x0 + i * 0.4, s.x0 + 0.4 + i * 0.4, s.y0 + 0.2, s.y1 - 0.2, 0.006, i % 2 ? DARK : YELLOW);
  }
  private gantry(s: Solid) {
    const { G } = this, S = G.steel, zs = [s.z0 + 0.15, s.z1 - 0.15], ys = [s.y0 + 0.15, s.y1 - 0.15], n = 12, d = (s.x1 - s.x0) / n; for (const z of zs) { for (const y of ys) S.beam([s.x0, y, z], [s.x1, y, z], 0.28, 0.28, YELLOW); for (let i = 0; i < n; i++) { const x = s.x0 + i * d; S.beam([x, ys[i % 2], z], [x + d, ys[1 - i % 2], z], 0.14, 0.14, YELLOW); S.beam([x + d, ys[0], z], [x + d, ys[1], z], 0.12, 0.12, YELLOW); } } for (let i = 0; i <= n; i++) for (const y of ys) S.beam([s.x0 + i * d, y, zs[0]], [s.x0 + i * d, y, zs[1]], 0.12, 0.12, YELLOW);
    for (const x of [s.x0 + 0.5, s.x1 - 0.5]) for (const [z, q] of [[s.z0, 19.4], [s.z1, 30.2]]) S.beam([x, s.y0, z], [x, 10.6, q], 0.3, 0.3, YELLOW); const x = 69.8, z = (s.z0 + s.z1) / 2; S.box(F0, x - 1, x + 1, s.y0 - 0.7, s.y0, z - 0.8, z + 0.8, [0.05, 0.16, 0.17, 0], 0.04); this.hook(x, s.y0 - 0.7, 5.6, z);
    S.box(F0, 73, 74.8, s.y0 - 2, s.y0, z - 0.8, z + 0.8, WHITE, 0.04); for (const e of [-1, 1]) G.glass.face(wallFrame(false, z + e * 0.8, e), e * 73.9 - 0.75, e * 73.9 + 0.75, s.y0 - 1.6, s.y0 - 0.5, 0.01);
  }

  // ---------- ship ----------
  /** The pointed bow in one piece around the four stepped bodies. */
  private bow() {
    const S = this.G.steel, cx = 23, L: [number, number][] = [[4, 57], [3.62, 56], [2.72, 55], [1.8, 54], [0.8, 53], [0, 52.45]]; let run = 0;
    for (let i = 0; i < L.length - 1; i++) { const [w0, z0] = L[i], [w1, z1] = L[i + 1], len = Math.hypot(w1 - w0, z1 - z0), n: V3 = [(z0 - z1) / len, 0, (w1 - w0) / len]; for (const e of [-1, 1]) for (const [y0, y1, t, o] of [[-2.2, 0, RED, 0], [0, 3.6, NAVY, 0], [3.6, 4.4, NAVY, 0.03], [0, 0.18, WHITE, 0.01]] as const) { const p: V3[] = [[cx + e * (w0 + o), y0, z0], [cx + e * (w1 + o), y0, z1], [cx + e * (w1 + o), y1, z1], [cx + e * (w0 + o), y1, z0]]; if (e < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], [e * n[0], 0, n[2]], e < 0 ? [run, y1, run + len, y1, run + len, y0, run, y0] : [run, y0, run + len, y0, run + len, y1, run, y1], t); } S.quad([cx - w0, 3.6, z0], [cx + w0, 3.6, z0], [cx + w1, 3.6, z1], [cx - w1, 3.6, z1], [0, 1, 0], [cx - w0, z0, cx + w0, z0, cx + w1, z1, cx - w1, z1], [0.09, 0.15, 0.13, PLATE]); run += len; }
    for (const e of [-1, 1]) this.G.iron.tube([[cx + e * 2.95, 2.5, 54.9], [cx + e * 2.9, 1.4, 54.8]], 0.12, 8);
  }
  private deckhouse(s: Solid) {
    const { G } = this, S = G.steel; S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, at(WHITE, PLATE), 0.03); S.box(F0, s.x0 - 0.25, s.x1 + 0.25, s.y1, s.y1 + 0.08, s.z0 - 0.3, s.z1 + 0.3, shade(WHITE, 0.8), 0.01);
    for (const [x, v, d, a, b] of [[true, s.x1, 1, s.z0, s.z1], [true, s.x0, -1, s.z0, s.z1], [false, s.z0, -1, s.x0, s.x1], [false, s.z1, 1, s.x0, s.x1]] as const) { const f = wallFrame(x, v, d), flip = x ? d > 0 : d < 0, p = flip ? -b : a, L = b - a, n = Math.floor(L / 0.95); for (let i = 0; i < n; i++) { const c = p + (i + 0.5) * L / n; G.glass.face(f, c - 0.32, c + 0.32, s.y1 - 1.15, s.y1 - 0.45, 0.012); for (const [q, r] of [[c - 0.38, c - 0.32], [c + 0.32, c + 0.38]]) S.box(f, q, r, s.y1 - 1.21, s.y1 - 0.39, 0, 0.03, shade(WHITE, 0.7)); } }
    G.iron.tube([[23, s.y1 + 2, s.z0 + 0.4], [23, s.y1 + 6, s.z0 + 0.4]], 0.05, 6); G.iron.tube([[21.8, s.y1 + 4.6, s.z0 + 0.4], [24.2, s.y1 + 4.6, s.z0 + 0.4]], 0.03, 5);
  }
  private engine(s: Solid) {
    const { G } = this, S = G.steel, x = (s.x0 + s.x1) / 2, t: Tint = [0.06, 0.19, 0.15, 0]; S.box(F0, s.x0 + 0.15, s.x1 - 0.15, 0, 0.95, s.z0, s.z1, t, 0.05); S.box(F0, s.x0, s.x1, 0, 0.3, s.z0 + 0.1, s.z1 - 0.1, shade(t, 0.7), 0.03);
    for (let i = 0; i < 4; i++) { const z = s.z0 + 0.3 + i * 0.46; S.lathe(x, z, [[0.2, 0.95], [0.2, 1.45], [0.14, 1.5], [0.14, s.y1], [0, s.y1]], 14, [0.33, 0.34, 0.33, 0]); G.iron.tube([[x + 0.18, 1.3, z], [x + 0.7, 1.35, z], [x + 0.85, 1.1, z]], 0.05, 8); } G.iron.tube([[x + 0.85, 1.1, s.z0 + 0.2], [x + 0.85, 1.1, s.z1 - 0.2]], 0.09, 10); for (const k of [-0.9, -0.6]) G.metal.tube([[x + k, 1.05, s.z0 + 0.2], [x + k, 1.05, s.z1 - 0.2]], 0.05, 8, [1.2, 0.7, 0.4, 0]);
  }
  /** A finished slice of hull on trestles: shell outside, frames inside. */
  private section(s: Solid) {
    const { G } = this, S = G.steel, k = 0.08; for (let z = s.z0 + 0.3; z < s.z1; z += 1.35) G.beams.box(F0, s.x0 + 0.05, s.x1 - 0.05, 0, 0.36, z, z + 0.36, [0.75, 0.64, 0.5, 0], 0.02, true, z);
    S.box(F0, s.x0, s.x1, 0.36, 0.36 + k, s.z0, s.z1, RED); for (const x of [s.x0, s.x1 - k]) S.box(F0, x, x + k, 0.36, s.y1, s.z0, s.z1, PRIMER); S.box(F0, s.x0, s.x1, s.y1 - k, s.y1, s.z0, s.z1, PRIMER); S.box(F0, s.x0 + k, s.x1 - k, 0.44, s.y1 - k, s.z0 + 0.35, s.z1 - 0.35, shade(PRIMER, 0.55, PLATE));
    for (const [z, d] of [[s.z0, 1], [s.z1, -1]]) { for (let i = 0; i < 5; i++) { const x = s.x0 + (i + 0.5) * (s.x1 - s.x0) / 5; S.box(F0, x - 0.03, x + 0.03, 0.44, s.y1 - k, Math.min(z, z + d * 0.34), Math.max(z, z + d * 0.34), at(PRIMER, 0)); } S.box(F0, s.x0, s.x1, 1.5, 1.56, Math.min(z, z + d * 0.34), Math.max(z, z + d * 0.34), at(PRIMER, 0)); }
  }

  // ---------- buildings nobody can enter ----------
  protected block(s: Solid, k: number, id: number) {
    const { G } = this, S = G.steel, g = k === 1 ? G.brick : k === 0 ? S : G.concrete, tint: Tint = k === 1 ? [0.86, 0.72, 0.66, 0] : k === 0 ? this.sheets[Math.floor(rnd(id, 3) * 3)] : CONCRETE; g.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, tint);
    if (k === 3) return; S.box(F0, s.x0 - 0.06, s.x1 + 0.06, s.y1 - 0.22, s.y1 + 0.08, s.z0 - 0.06, s.z1 + 0.06, GREY); if (k !== 1) G.concrete.box(F0, s.x0 - 0.04, s.x1 + 0.04, 0, 0.6, s.z0 - 0.04, s.z1 + 0.04, shade(CONCRETE, 0.9));
    for (const [x, v, d, a, b] of [[true, s.x1, 1, s.z0, s.z1], [true, s.x0, -1, s.z0, s.z1], [false, s.z1, 1, s.x0, s.x1], [false, s.z0, -1, s.x0, s.x1]] as const) {
      const f = wallFrame(x, v, d), flip = x ? d > 0 : d < 0, L = b - a, n = Math.floor(L / 3.4); if (!n) continue; for (let i = 0; i < n; i++) {
        const c = a + (i + 0.5) * L / n, X = x ? v + d * 0.5 : c, Z = x ? c : v + d * 0.5, q = flip ? -c : c, r = rnd(id + v, i); if (!this.open(X, Z)) continue; const far = (e: number) => this.open(x ? X : X + e, x ? Z + e : Z);
        if (r < 0.2 && far(-1.2) && far(1.2)) { this.gate(f, q, 1.3, 2.7, r); continue; } if (r < 0.62) this.lights(f, q, 1.15, 2.2, s.y1 - 1.1); else if (r < 0.8) { S.box(f, q - 0.35, q + 0.35, 0.9, 1.8, 0, 0.22, [0.30, 0.32, 0.31, 0], 0.02); S.face(f, q - 0.1, q + 0.1, 1.4, 1.6, 0.226, YELLOW); G.iron.tube([f.p(q, 1.8, 0.1), f.p(q, s.y1 - 0.2, 0.1)], 0.03, 6); }
      }
      if (this.open(x ? v + d * 0.5 : a + 0.4, x ? a + 0.4 : v + d * 0.5)) { const q = flip ? -(a + 0.3) : a + 0.3; S.tube([f.p(q, 0.1, 0.08), f.p(q, s.y1 - 0.2, 0.08)], 0.045, 8, GREY); }
    }
  }
  /** Steel-framed factory window. */
  protected lights(f: Frame, c: number, hw: number, y0: number, y1: number) { const { G } = this; if (y1 - y0 < 0.8) return; G.glass.face(f, c - hw, c + hw, y0, y1, 0.012); const n = 4, m = Math.max(2, Math.round((y1 - y0) / 0.55)); for (let i = 0; i <= n; i++) { const s = c - hw + 2 * hw * i / n; G.iron.thin(f, s - 0.018, s + 0.018, y0, y1, 0, 0.04); } for (let i = 0; i <= m; i++) { const y = y0 + (y1 - y0) * i / m; G.iron.thin(f, c - hw, c + hw, y - 0.018, y + 0.018, 0, 0.04); } G.concrete.box(f, c - hw - 0.1, c + hw + 0.1, y0 - 0.1, y0, 0, 0.1, CONCRETE, 0.01); }
  /** Closed roller gate with hazard edge. */
  private gate(f: Frame, c: number, hw: number, h: number, r: number) { const S = this.G.steel, t: Tint = r < 0.1 ? [0.36, 0.37, 0.35, 0] : [0.05, 0.17, 0.17, 0]; for (let y = 0.05; y < h - 0.01; y += 0.2) S.box(f, c - hw, c + hw, y, y + 0.185, 0, 0.03, shade(t, 0.92 + rnd(y, c) * 0.12)); for (const e of [-1, 1]) for (let i = 0; i < 9; i++) S.box(f, c + e * (hw + 0.08) - 0.08, c + e * (hw + 0.08) + 0.08, i * h / 9, (i + 1) * h / 9, 0, 0.07, i % 2 ? DARK : YELLOW); S.box(f, c - hw - 0.16, c + hw + 0.16, h, h + 0.32, 0, 0.26, GREY, 0.02); }
  /** Enamelled yard lamp on a bent arm. */
  protected override lamp(x: number, z: number, ry: number) { const { G } = this, f = frameAt(x, 0, z, ry), p = f.p(0, 3.45, 0.62); G.steel.box(f, -0.09, 0.09, 3.3, 3.6, 0, 0.05, GREY, 0.01); const a: V3[] = []; for (let i = 0; i <= 10; i++) { const w = i / 10 * Math.PI; a.push(f.p(0, 3.45 + Math.sin(w) * 0.32, 0.31 - Math.cos(w) * 0.31)); } G.iron.tube(a, 0.022, 6); G.steel.lathe(p[0], p[2], [[0.27, 3.2], [0.22, 3.29], [0.08, 3.42], [0.05, 3.5], [0, 3.5]], 18, [0.04, 0.17, 0.16, 0]); G.glow.lathe(p[0], p[2], [[0.23, 3.215], [0, 3.215]], 14); }
  protected override facades() { /* the blocks bring their own fronts */ }

  protected override opening(o: Opening) {
    if (o.look === "brickwall") return super.opening(o); const S = this.G.steel, I = this.G.iron, h = o.t / 2, door = o.y0 < 0.05, big = door && o.to - o.from > 2.6, hull = o.look === "hull", t: Tint = hull ? at(PRIMER, 0) : door ? GREY : at(HALL, 0);
    for (const d of [-1, 1]) { const f = wallFrame(o.x, o.at + d * h, d), flip = o.x ? d > 0 : d < 0, a = flip ? -o.to : o.from, b = flip ? -o.from : o.to, w = 0.12, n = Math.round((o.y1 - o.y0) / 0.3); for (const [p, q] of [[a - w, a], [b, b + w]]) if (big) for (let i = 0; i < n; i++) S.box(f, p, q, o.y0 + i * (o.y1 - o.y0) / n, o.y0 + (i + 1) * (o.y1 - o.y0) / n, -0.03, 0.05, i % 2 ? DARK : YELLOW); else S.box(f, p, q, o.y0, o.y1, -0.03, 0.05, t); S.box(f, a - w, b + w, o.y1, o.y1 + w, -0.03, 0.05, big ? YELLOW : t); if (!door) S.box(f, a - w, b + w, o.y0 - w, o.y0, -0.03, 0.05, t); if (big && d > 0 && !hull) S.box(f, a - 0.2, b + 0.2, o.y1 + w, o.y1 + 0.6, 0, 0.4, GREY, 0.03); }
    if (o.y0 > 4) { const f = wallFrame(o.x, o.at, 1), a = o.x ? -o.to : o.from, b = o.x ? -o.from : o.to, n = Math.round((b - a) / 1); for (let i = 1; i < n; i++) { const s = a + (b - a) * i / n; I.box(f, s - 0.02, s + 0.02, o.y0, o.y1, -0.02, 0.02); } for (let i = 1; i < 3; i++) { const y = o.y0 + (o.y1 - o.y0) * i / 3; I.box(f, a, b, y - 0.02, y + 0.02, -0.02, 0.02); } }
  }

  // ---------- beyond the fence ----------
  protected override around() {
    const { G, w } = this, S = G.steel, W = w.w, D = w.d, y = -0.32; for (const [x0, z0, x1, z1] of [[-3, -150, W + 150, 1], [W - 1, 1, W + 150, D - 1], [-3, D - 1, W + 150, D + 150]]) for (let x = x0; x < x1; x += 40) for (let z = z0; z < z1; z += 40) { const a = Math.min(x1, x + 40), b = Math.min(z1, z + 40); G.concrete.quad([x, y, b], [a, y, b], [a, y, z], [x, y, z], [0, 1, 0], [x, -b, a, -b, a, -z, x, -z], [0.62, 0.65, 0.62, 0]); }
    const hall = (x: number, z: number, hw: number, hd: number, h: number, i: number) => { const t = ([[0.10, 0.21, 0.235, SHEET], [0.29, 0.32, 0.32, SHEET], [0.33, 0.10, 0.06, SHEET], [0.36, 0.30, 0.20, SHEET]] as Tint[])[i & 3]; S.box(F0, x - hw, x + hw, y, h, z - hd, z + hd, t); for (const e of [-1, 1]) { S.quad([x - hw - 0.3, h, z + e * (hd + 0.3)], [x + hw + 0.3, h, z + e * (hd + 0.3)], [x + hw + 0.3, h + hd * 0.4, z], [x - hw - 0.3, h + hd * 0.4, z], [0, 0.93, e * 0.37], [0, 0, 2 * hw, 0, 2 * hw, hd, 0, hd], [0.24, 0.27, 0.27, SHEET]); const v = [[x + e * hw, h, z - hd], [x + e * hw, h, z + hd], [x + e * hw, h + hd * 0.4, z]].map((p) => S.vert(p as V3, [e, 0, 0], p[2], p[1], t)); S.idx.push(v[0], v[1], v[2]); } };
    let i = 0; for (let x = 6; x < W + 20; x += 24 + rnd(i) * 8) hall(x, -16 - rnd(i, 2) * 14, 10 + rnd(i, 3) * 3, 6, 8 + rnd(i, 4) * 5, i++); for (let z = 8; z < D + 8; z += 21 + rnd(i) * 8) hall(W + 17 + rnd(i, 2) * 10, z, 8, 6 + rnd(i, 3) * 3, 8 + rnd(i, 4) * 5, i++); for (let x = 10; x < W; x += 24 + rnd(i) * 8) hall(x, D + 16 + rnd(i, 2) * 12, 10, 6, 8 + rnd(i, 4) * 4, i++);
    for (const [x, z, h, r] of this.c.look.cranes) this.jib(x, z, h, r); for (const [x, z, h, k] of this.c.look.towers) if (k === "bell") this.stack(x, z, h); else this.light(x, z, h);
  }
  /** Tall harbour crane with a luffing jib. */
  protected jib(x: number, z: number, h: number, r: number) {
    const S = this.G.steel, F = frameAt(x, 0, z, r), t: Tint = rnd(x, z) < 0.5 ? YELLOW : [0.07, 0.24, 0.27, 0], B = (a: V3, b: V3, w: number) => S.beam(F.p(...a), F.p(...b), w, w, t); const k = 1.7; for (const [a, b] of [[-k, -k], [k, -k], [-k, k], [k, k]]) B([a * 1.8, -0.3, b * 1.8], [a, h * 0.4, b], 0.5); for (const [a, b] of [[-k, -k], [k, -k], [-k, k], [k, k]]) B([a, h * 0.4, b], [a * 0.8, h * 0.78, b * 0.8], 0.4);
    for (let i = 0; i < 6; i++) { const y0 = h * (0.4 + i * 0.063), y1 = y0 + h * 0.063, e = i % 2 ? 1 : -1, q = k * (1 - i * 0.03); for (const s of [-1, 1]) { B([-q * e, y0, s * q], [q * e, y1, s * q], 0.16); B([s * q, y0, -q * e], [s * q, y1, q * e], 0.16); } } S.box(F, -2.4, 2.4, h * 0.78, h * 0.78 + 2.6, -4.4, 2.2, WHITE, 0.05); this.G.glass.face(F, -1.8, 1.8, h * 0.78 + 1.1, h * 0.78 + 2.2, 2.22); S.box(F, -1.8, 1.8, h * 0.78 - 0.4, h * 0.78 + 1.6, -7, -4.4, DARK, 0.05);
    const y = h * 0.78 + 1, L = h * 0.95; for (const s of [-0.9, 0.9]) { B([s, y, 2], [s * 0.3, y + h * 0.42, L], 0.32); B([s, y + 1.8, 1.4], [s * 0.3, y + h * 0.42 + 0.3, L], 0.24); } for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, p = (u: number, s: number): V3 => [s * 0.9 * (1 - u * 0.66), y + h * 0.42 * u, 2 + (L - 2) * u]; B(p(a, -1), p(b, 1), 0.12); } B([0, y + 1.5, -2], [0, y + h * 0.3, -1], 0.4); this.G.iron.tube([F.p(0, y + h * 0.3, -1), F.p(0, y + h * 0.42, L)], 0.06, 5); this.G.iron.tube([F.p(0, y + h * 0.42, L), F.p(0, h * 0.35, L)], 0.05, 5); S.box(F, -0.4, 0.4, h * 0.35 - 0.9, h * 0.35, L - 0.3, L + 0.3, YELLOW, 0.03);
  }
  /** Brick chimney with white rings. */
  protected stack(x: number, z: number, h: number) { const G = this.G; G.brick.lathe(x, z, [[2, -0.3], [1.2, h]], 24, [0.86, 0.7, 0.62, 0]); for (const k of [0.8, 0.9]) G.concrete.lathe(x, z, [[2 - 0.8 * k + 0.03, h * k], [2 - 0.8 * (k + 0.04) + 0.03, h * (k + 0.04)]], 24, [1.4, 1.4, 1.35, 0]); G.iron.lathe(x, z, [[1.35, h], [1.35, h + 0.3], [0.9, h + 0.3]], 24); }
}
