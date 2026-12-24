// Draws „Zeche": a coking plant. Glowing oven doors, winding tower, hopper wagons, blowers with turning wheels and steam over the roofs.
// Everything somebody can touch comes from the solids; towers, steam and glow stand above or behind them and hide nobody.
import * as THREE from "three";
import type { Opening } from "../sim/build";
import { DECK } from "../sim/maps/zeche";
import type { Solid } from "../sim/world";
import { DISPLAY, POST } from "./surface";
import { frameAt, Geo, rnd, shade, wallFrame } from "./town";
import type { Frame, Tint, V3 } from "./town";
import { F0 } from "./village";
import type { Site } from "./village";
import { Yard } from "./yard";

const SHEET = 0.3, PLATE = 0.6, YELLOW: Tint = [0.62, 0.36, 0.02, 0], DARK: Tint = [0.05, 0.05, 0.052, 0], GREY: Tint = [0.21, 0.22, 0.215, 0], RUST: Tint = [0.115, 0.05, 0.03, 0], GREEN: Tint = [0.075, 0.18, 0.14, 0], CREAM: Tint = [0.52, 0.48, 0.38, 0], SOOT: Tint = [0.30, 0.27, 0.255, 0];
const BRICKS: Tint = [0.62, 0.50, 0.46, 0], HALL: Tint = [0.76, 0.58, 0.50, 0], TILE: Tint = [1.12, 1.12, 1.06, 0.95], CONCRETE: Tint = [0.72, 0.71, 0.68, 0], COAL: Tint = [0.075, 0.075, 0.082, 0], ROOF: Tint = [0.12, 0.075, 0.06, SHEET];
const with4 = (t: Tint, a: number): Tint => [t[0], t[1], t[2], a];
/** Middle lines of the two tracks and where they end. */
const TRACKS: [number, number, number][] = [[4, 57.4, 42], [57.9, 80, 42], [4, 26, 45.6], [46, 80, 45.6]];

export function buildCoke(c: Site) { new Coke(c).run(); }
export class Coke extends Yard {
  protected override sheets: Tint[] = [[0.10, 0.11, 0.11, SHEET], [0.13, 0.055, 0.035, SHEET], [0.17, 0.15, 0.115, SHEET]];
  override run() { super.run(); this.headframe(); this.steam([[5, 7.4, 17, 1.0, 0], [5, 7.4, 27, 1.1, 0], [5, 7.4, 36, 0.9, 0], [-14, 15, 40, 2.6, 1], [-34, 30, 6, 3.4, 1], [100, 34, 20, 3.0, 1], [46, 31, -34, 1.6, 0], [88, 24, 66, 1.5, 0]]); }
  // ---------- ground ----------
  protected override ground() {
    const { w, G } = this, W = w.w, D = w.d, used = new Uint8Array(W * D), kind = (x: number, z: number) => { const k = w.m.cells[z * W + x].ch; return k === "x" || k === "%" ? "" : k === "A" || k === "B" ? "=" : k; };
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const k = kind(x, z); if (!k || used[z * W + x]) continue; let x1 = x + 1; while (x1 < W && x1 - x < 6 && kind(x1, z) === k && !used[z * W + x1]) x1++; let z1 = z + 1; grow: while (z1 < D && z1 - z < 6) { for (let i = x; i < x1; i++) if (kind(i, z1) !== k || used[z1 * W + i]) break grow; z1++; }
      for (let j = z; j < z1; j++) for (let i = x; i < x1; i++) used[j * W + i] = 1;
      const [g, t]: [Geo, Tint] = k === "=" ? [G.floor, [0.60, 0.57, 0.54, 0.24]] : k === ":" ? [G.klinker, [0.40, 0.41, 0.44, 1]] : [G.klinker, [0.235, 0.24, 0.26, 0.86]];
      g.quad([x, 0, z1], [x1, 0, z1], [x1, 0, z], [x, 0, z], [0, 1, 0], [x, -z1, x1, -z1, x1, -z, x, -z], t);
    }
    this.paint();
  }
  protected override paint() {
    const { G } = this, q = (x0: number, z0: number, x1: number, z1: number, t: Tint, g: Geo = G.steel, y = 0.008) => g.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [x0, z1, x1, z1, x1, z0, x0, z0], t);
    for (const s of this.w.m.sites) { const { x0, z0, x1, z1 } = s.rect, b = 0.14; for (const r of [[x0, z0, x1, z0 + b], [x0, z1 - b, x1, z1], [x0, z0, x0 + b, z1], [x1 - b, z0, x1, z1]]) q(r[0], r[1], r[2], r[3], YELLOW); }
    const metal: Tint = [0.5, 0.47, 0.45, 0];
    for (const [a, b, c] of TRACKS) { // sleepers and rails, low enough to walk over
      for (let x = a + 0.4; x < b - 0.2; x += 0.72) G.beams.box(F0, x - 0.12, x + 0.12, -0.05, 0.022, c - 1.2, c + 1.2, shade([0.62, 0.52, 0.44, 0], 0.75 + rnd(x, c) * 0.4), 0, true, x * 3);
      for (const r of [-0.72, 0.72]) { G.iron.box(F0, a, b, 0, 0.055, c + r - 0.07, c + r + 0.07); G.metal.box(F0, a, b, 0.055, 0.075, c + r - 0.035, c + r + 0.035, [0.95, 0.92, 0.9, 0]); }
    }
    for (const x of [13.88, 15.32]) for (const e of [0, 0.09]) q(x + e, 14.4, x + e + 0.05, 37.6, metal, G.metal, 0.012); // rails of the quenching car
    for (const [x0, z0, x1, z1] of [[70, 38.6, 74, 40], [51.6, 22, 53.4, 26]]) for (let i = 0; i < 5; i++) if (x1 - x0 > z1 - z0) q(x0 + 0.1 + i * 0.8, z0, x0 + 0.5 + i * 0.8, z1, CREAM); else q(x0, z0 + 0.1 + i * 0.8, x1, z0 + 0.5 + i * 0.8, CREAM);
  }

  // ---------- solids ----------
  protected override solid(s: Solid) {
    const { G } = this, L = s.look ?? "", id = s.x0 * 3.1 + s.z0 * 7.7 + s.y0, S = G.steel; if (s.only) return;
    const W = s.x1 - s.x0, D = s.z1 - s.z0, box = (g: Geo, t: Tint, c = 0) => g.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, t, c);
    switch (L) {
      case "brickwall": case "hall": {
        box(G.brick, L === "hall" ? HALL : BRICKS); if (Math.abs(s.y1 - DECK) < 0.01) G.concrete.box(F0, s.x0 - 0.05, s.x1 + 0.05, s.y1 - 0.1, s.y1 + 0.004, s.z0 - 0.05, s.z1 + 0.05, CONCRETE, 0.01);
        if (s.y0 < 0.1 && s.y1 > 2.4) G.brick.box(F0, s.x0 - 0.04, s.x1 + 0.04, 0, 0.42, s.z0 - 0.04, s.z1 + 0.04, shade(BRICKS, 0.6), 0.01);
        if (L === "hall" && s.y1 > 7 && Math.max(W, D) > 1) S.box(F0, s.x0 - 0.05, s.x1 + 0.05, 6.55, 6.75, s.z0 - 0.05, s.z1 + 0.05, GREY); return; // steel ring beam
      }
      case "tiled": box(G.brick2, TILE); if (s.y0 < 0.1 && s.y1 > 1) S.box(F0, s.x0 - 0.008, s.x1 + 0.008, 0, 1.1, s.z0 - 0.008, s.z1 + 0.008, [0.10, 0.21, 0.17, 0]); return;
      case "slab": case "slabroof": case "upperfloor": box(G.concrete, CONCRETE); if (L !== "slab") { const n = Math.round(W / 3); for (let i = 1; i < n; i++) { const x = s.x0 + W * i / n; S.box(F0, x - 0.09, x + 0.09, s.y0 - 0.2, s.y0, s.z0 + 0.1, s.z1 - 0.1, GREY); } } if (L === "slabroof") S.box(F0, s.x0 - 0.06, s.x1 + 0.06, s.y0 + 0.02, s.y1 + 0.06, s.z0 - 0.06, s.z1 + 0.06, GREY); return;
      case "ovens": return this.ovens(s);
      case "coal": return this.coal(s, id);
      case "wagon": return this.wagon(s, id);
      case "quenchcar": return this.quenchcar(s);
      case "shafthouse": return this.shafthouse(s);
      case "signalbox": return this.signalbox(s);
      case "cabinet": case "lockers": return this.cabinet(s, L === "lockers", id);
      case "flywheel": return this.flywheel(s);
      case "blower": return this.blower(s);
      case "beltfloor": box(G.metal, [0.62, 0.6, 0.58, 0]); for (let z = s.z0 + 1; z < s.z1; z += 2) S.box(F0, s.x0, s.x1, s.y0 - 0.18, s.y0, z - 0.05, z + 0.05, RUST); for (const x of [s.x0 + 0.1, s.x1 - 0.1]) S.box(F0, x - 0.1, x + 0.1, s.y0 - 0.34, s.y0, s.z0, s.z1, RUST); return;
      case "beltwall": { box(S, [0.13, 0.055, 0.034, SHEET]); const out = s.x0 < 23.5 ? s.x1 : s.x0, dir = s.x0 < 23.5 ? 1 : -1, f = wallFrame(true, out, dir), a = dir > 0 ? -s.z1 : s.z0, b = dir > 0 ? -s.z0 : s.z1; S.face(f, a, b, s.y0, s.y1, 0.004, [0.36, 0.38, 0.35, SHEET]); return; }
      case "beltroof": box(S, ROOF); for (let z = s.z0 + 1; z < s.z1; z += 4) G.glow.box(F0, 24.2, 24.5, s.y0 - 0.06, s.y0 - 0.02, z, z + 1.2, [1, 0.94, 0.8, 0]); return;
      case "belt": return this.belt(s);
      case "sieve": return this.sieve(s);
      case "hopper": return this.hopper(s);
      case "column": return this.beam(s, s.z0 < 50 ? RUST : GREY);
      case "partition": box(S, [0.42, 0.40, 0.34, SHEET]); for (let z = s.z0; z <= s.z1; z += 1.6) S.box(F0, s.x0 - 0.03, s.x1 + 0.03, 0, s.y1, z - 0.04, z + 0.04, GREY); return;
      case "bench": for (const o of [0.02, 0.22, 0.42]) G.paint.box(F0, s.x0 + o, s.x0 + o + 0.16, s.y1 - 0.05, s.y1, s.z0, s.z1, [0.7, 0.62, 0.48, 0], 0.008, false, o); for (const z of [s.z0 + 0.12, s.z1 - 0.2]) G.iron.box(F0, s.x0 + 0.05, s.x1 - 0.05, 0, s.y1 - 0.05, z, z + 0.08); return;
      case "barrier": { box(G.concrete, CONCRETE, 0.04); for (const d of [1, -1]) { const f = wallFrame(true, d > 0 ? s.x1 : s.x0, d), a = d > 0 ? -s.z1 : s.z0; for (let n = 0; n < 6; n++) S.face(f, a + n * D / 6, a + (n + 1) * D / 6, 1.0, 1.3, 0.006, n % 2 ? DARK : YELLOW); } const m = s.z0 < 42 ? 42 : 45.6; for (const o of [-0.72, 0.72]) for (const d of [1, -1]) { const e = d > 0 ? s.x1 : s.x0; S.tube([[e, 1.02, m + o], [e + d * 0.16, 1.02, m + o]], 0.17, 14, DARK); this.cap([e + d * 0.16, 1.02, m + o], 0.17, true, d); }; return; } // buffer stop
      case "hallroof": return this.roofing(s);
    }
    super.solid(s);
  }
  /** Sheet roof on steel trusses with a brick gable. */
  private roofing(s: Solid) {
    const { G } = this, S = G.steel, r = s.rise!, X = r.ax === "x", lo = X ? s.x0 : s.z0, hi = X ? s.x1 : s.z1, l0 = X ? s.z0 : s.x0, l1 = X ? s.z1 : s.x1, P = (v: number, y: number, l: number): V3 => X ? [v, y, l] : [l, y, v], up = r.b > r.a, base = up ? lo : hi, top = up ? hi : lo, y0 = Math.min(r.a, r.b), y1 = Math.max(r.a, r.b), len = Math.hypot(hi - lo, y1 - y0), k = (y1 - y0) / (hi - lo) * (up ? -1 : 1), q = Math.hypot(1, k), N = (g: number): V3 => X ? [g * k / q, g / q, 0] : [0, g / q, g * k / q];
    for (const [o, g, t] of [[0.02, 1, ROOF], [-0.12, -1, [0.34, 0.33, 0.30, SHEET]]] as [number, number, Tint][]) { const c = [P(base, y0 + o, l0), P(top, y1 + o, l0), P(top, y1 + o, l1), P(base, y0 + o, l1)], a = [c[1][0] - c[0][0], c[1][1] - c[0][1], c[1][2] - c[0][2]], b = [c[3][0] - c[0][0], c[3][1] - c[0][1], c[3][2] - c[0][2]], ny = a[2] * b[0] - a[0] * b[2]; const uv = [[l0, 0], [l0, len], [l1, len], [l1, 0]]; if (ny * g < 0) { c.reverse(); uv.reverse(); } S.quad(c[0], c[1], c[2], c[3], N(g), uv.flat(), t); }
    const e = P(base, y0, l0), f = P(base, y0, l1); S.beam([e[0], y0 - 0.05, e[2]], [f[0], y0 - 0.05, f[2]], 0.22, 0.2, GREY); // gutter
    for (const [l, sg] of [[l0 + 0.3, -1], [l1 - 0.3, 1]] as const) { const n: V3 = X ? [0, 0, sg] : [sg, 0, 0], v = [P(base, y0 - 0.1, l), P(top, y0 - 0.1, l), P(top, y1 - 0.05, l)], i = v.map((p) => G.brick.vert(p, n, X ? p[0] : p[2], p[1], HALL)); G.brick.idx.push(i[0], i[1], i[2], i[0], i[2], i[1]); const a = P(base, y0, l + sg * 0.3), b = P(top, y1, l + sg * 0.3); S.beam(a, b, 0.08, 0.26, GREY); }
    const n = Math.round((l1 - l0) / 4.4); for (let i = 1; i < n; i++) { const l = l0 + (l1 - l0) * i / n, w = top + (base - top) * 0.97, m = (top + w) / 2, ym = (y0 + y1) / 2; S.beam(P(w, y0 - 0.2, l), P(top, y1 - 0.24, l), 0.12, 0.16, GREY); S.beam(P(w, y0 - 0.2, l), P(top, y0 - 0.2, l), 0.1, 0.12, GREY); S.beam(P(top, y0 - 0.2, l), P(top, y1 - 0.24, l), 0.08, 0.08, GREY); S.beam(P(top, y0 - 0.2, l), P(m, ym - 0.2, l), 0.07, 0.07, GREY); S.beam(P(m, y0 - 0.2, l), P(m, ym - 0.2, l), 0.07, 0.07, GREY); }
    if (up) { const v = top; S.box(F0, X ? v - 0.7 : l0 + 1.5, X ? v + 0.7 : l1 - 1.5, y1 - 0.15, y1 + 0.55, X ? l0 + 1.5 : v - 0.7, X ? l1 - 1.5 : v + 0.7, with4(RUST, SHEET)); } // ridge vent
  }
  /** The coke battery: 20 ovens side by side, some of them glowing through the gaps of their doors. */
  private ovens(s: Solid) {
    const { G } = this, S = G.steel, f = wallFrame(true, s.x1, 1), n = 20, p = (s.z1 - s.z0) / n; G.brick2.box(F0, s.x0, s.x1, 0, s.y1, s.z0, s.z1, [0.44, 0.33, 0.28, 0]);
    G.concrete.box(F0, s.x0 - 0.1, s.x1 + 0.1, s.y1 - 0.34, s.y1 + 0.04, s.z0 - 0.1, s.z1 + 0.1, SOOT, 0.03); S.box(F0, s.x1, s.x1 + 0.08, 0.02, 0.5, s.z0, s.z1, DARK);
    for (let i = 0; i < n; i++) {
      const c = -(s.z0 + (i + 0.5) * p), h = rnd(i, 5), hot = i % 5 === 2 ? 1.5 : h < 0.45 ? 1 : 0.6, g = (k: number): Tint => [1.05 * k, 0.17 * k, 0.012 * k, 0], w = 0.36;
      G.glow.face(f, c - w - 0.06, c + w + 0.06, 0.5, 4.97, 0.012, g(hot)); S.box(f, c - w, c + w, 0.6, 4.86, 0, 0.13, [0.055, 0.045, 0.042, 0], 0.02);
      for (const y of [1.1, 2.1, 3.1, 4.1]) S.box(f, c - w, c + w, y, y + 0.12, 0.13, 0.2, DARK); S.box(f, c - 0.05, c + 0.05, 0.7, 4.7, 0.13, 0.18, DARK); for (const y of [1.55, 3.55]) S.box(f, c - w - 0.1, c + w + 0.1, y, y + 0.13, 0.19, 0.26, RUST, 0.01);
      if (i % 5 === 2) for (let k = 0; k < 3; k++) G.glow.face(f, c - 0.24 + k * 0.17, c - 0.13 + k * 0.17, 4.42, 4.6, 0.135, g(1.2)); // peep holes
      S.box(f, c + p / 2 - 0.1, c + p / 2 + 0.1, 0, s.y1 + 0.5, 0, 0.3, RUST); // buckstays
      const x = 4.2, z = s.z0 + (i + 0.5) * p; S.tube([[x, s.y1, z], [x, s.y1 + 1.5, z], [x - 0.5, s.y1 + 2.0, z], [x - 1.2, s.y1 + 2.0, z]], 0.14, 8, RUST); G.iron.lathe(6.4, z, [[0.24, s.y1 + 0.03], [0.24, s.y1 + 0.09], [0, s.y1 + 0.1]], 10);
    }
    S.tube([[2.6, s.y1 + 1.9, s.z0 + 0.2], [2.6, s.y1 + 1.9, s.z1 - 0.2]], 0.55, 14, [0.13, 0.065, 0.04, 0]); for (let z = s.z0 + 1; z < s.z1; z += 5.5) S.box(F0, 2.4, 2.8, s.y1, s.y1 + 1.4, z - 0.1, z + 0.1, GREY);
    { const a = 25, F = frameAt(5.6, s.y1, a); for (const x of [-1.6, 1.6]) for (const z of [-1.7, 1.7]) S.box(F, x - 0.12, x + 0.12, 0, 2.2, z - 0.12, z + 0.12, YELLOW); S.box(F, -1.9, 1.9, 2.0, 2.3, -2, 2, GREY); for (const z of [-1.1, 0, 1.1]) S.lathe(5.6, a + z, [[0.2, s.y1 + 0.9], [0.55, s.y1 + 2.0], [0.55, s.y1 + 3.6]], 12, [0.42, 0.26, 0.05, 0]); S.box(F, 0.7, 1.9, 2.3, 4.2, -2, -0.7, YELLOW, 0.03); G.glass.face(wallFrame(true, 7.5, 1), -(a - 0.85), -(a - 1.85), s.y1 + 3.1, s.y1 + 3.9, 0.01); } // charging car on the roof
    for (let z = s.z0 + 0.1; z <= s.z1; z += 1.5) G.iron.box(F0, 7.86, 7.9, s.y1, s.y1 + 1.05, z - 0.02, z + 0.02); for (const y of [0.55, 1.05]) G.iron.box(F0, 7.86, 7.9, s.y1 + y - 0.02, s.y1 + y + 0.02, s.z0, s.z1);
    // warm light on the ground in front of the doors
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const c2 = cv.getContext("2d")!, gr = c2.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, "rgba(255,112,34,0.50)"); gr.addColorStop(0.35, "rgba(255,92,24,0.17)"); gr.addColorStop(1, "rgba(255,80,20,0)"); c2.fillStyle = gr; c2.fillRect(0, 0, 64, 128); c2.globalCompositeOperation = "destination-in"; const v = c2.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(0.08, "#000"); v.addColorStop(0.92, "#000"); v.addColorStop(1, "rgba(0,0,0,0)"); c2.fillStyle = v; c2.fillRect(0, 0, 64, 128);
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, s.z1 - s.z0 - 0.4), new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.position.set(s.x1 + 2.3, 0.016, (s.z0 + s.z1) / 2); this.c.pictures.push(m);
  }
  /** Coal in a bin of old sleepers: the boards and the heap fill the solid. */
  private coal(s: Solid, id: number) {
    const { G } = this, h = s.y1, b = h * 0.62, W = s.x1 - s.x0, D = s.z1 - s.z0, n = Math.max(1, Math.round(b / 0.24)), nx = Math.round(W / 0.3), nz = Math.round(D / 0.3);
    for (let i = 0; i < n; i++) { const y0 = i * b / n, y1 = (i + 1) * b / n - 0.012; for (const [x0, x1, z0, z1, t] of [[s.x0, s.x1, s.z0, s.z0 + 0.1, 0], [s.x0, s.x1, s.z1 - 0.1, s.z1, 0], [s.x0, s.x0 + 0.1, s.z0, s.z1, 1], [s.x1 - 0.1, s.x1, s.z0, s.z1, 1]] as const) G.beams.box(F0, x0, x1, y0, y1, z0, z1, shade([0.52, 0.44, 0.38, 0], 0.8 + rnd(i, id, t) * 0.4), 0.01, !t, i * 2.3 + id); }
    for (const x of [s.x0, s.x1 - 0.14]) for (const z of [s.z0, s.z1 - 0.14]) G.iron.box(F0, x - 0.01, x + 0.15, 0, b + 0.05, z - 0.01, z + 0.15);
    const H = (i: number, j: number) => { const e = Math.min(i, nx - i, j, nz - j) * 0.3; return b - 0.08 + (h - b + 0.06) * Math.min(1, e / 0.75) ** 0.8 + (rnd(i, j, id) - 0.6) * 0.09; }, P = (i: number, j: number): V3 => [s.x0 + 0.08 + (W - 0.16) * i / nx, H(i, j), s.z0 + 0.08 + (D - 0.16) * j / nz];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j), e = P(i, j), gx = (d[1] - e[1]) / 0.3, gz = (a[1] - e[1]) / 0.3, l = Math.hypot(gx, 1, gz); G.concrete.quad(a, c, d, e, [-gx / l, 1 / l, -gz / l], [a[0], a[2], c[0], c[2], d[0], d[2], e[0], e[2]], shade(COAL, 0.8 + rnd(i, j, id + 1) * 0.5)); }
    for (let i = 0, N = Math.round(W * D * 11); i < N; i++) { const u = rnd(i, id, 1) * nx, v = rnd(i, id, 2) * nz, p = P(u, v); p[1] = H(Math.floor(u), Math.floor(v)) + 0.01; this.lump(p, 0.05 + rnd(i, id, 3) ** 2 * 0.1, i + id); }
  }
  /** A broken piece of coal. */
  private lump(c: V3, r: number, id: number) {
    const a = rnd(id, 6) * 6.283, e = 0.7 + rnd(id, 7) * 0.5, pts: V3[] = [0, 1, 2, 3].map((i) => [c[0] + Math.cos(a + i * 1.571) * r * (i % 2 ? e : 1.2), c[1] + (rnd(id, i) - 0.5) * r * 0.6, c[2] + Math.sin(a + i * 1.571) * r * (i % 2 ? e : 1.2)]), top: V3 = [c[0] + (rnd(id, 8) - 0.5) * r, c[1] + r * 0.8, c[2] + (rnd(id, 9) - 0.5) * r], g = this.G.stone;
    for (let i = 0; i < 4; i++) { const p = pts[(i + 1) % 4], q = pts[i], u = [p[0] - top[0], p[1] - top[1], p[2] - top[2]], v = [q[0] - top[0], q[1] - top[1], q[2] - top[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, N: V3 = [n[0] / l, n[1] / l, n[2] / l], t = shade(COAL, 0.9 + rnd(id, i, 4) * 0.9), k = [top, p, q].map((o) => g.vert(o, N, o[0], o[2], t)); g.idx.push(k[0], k[1], k[2]); }
  }
  /** Hopper wagon on its track. */
  private wagon(s: Solid, id: number) {
    const { G } = this, S = G.steel, m = (s.z0 + s.z1) / 2, onTrack = s.z0 < 60, t: Tint = [[0.12, 0.048, 0.03, SHEET], [0.065, 0.082, 0.088, SHEET], [0.10, 0.065, 0.045, SHEET]][Math.floor(rnd(id, 2) * 3)] as Tint, e = with4(t, 0), L = s.x1 - s.x0;
    S.box(F0, s.x0 + 0.05, s.x1 - 0.05, 0.98, 2.38, s.z0, s.z1, t); S.box(F0, s.x0, s.x1, 0.74, 1.0, s.z0 + 0.1, s.z1 - 0.1, DARK); S.box(F0, s.x0 + 0.12, s.x1 - 0.12, 0.1, 0.76, m - 0.62, m + 0.62, [0.035, 0.034, 0.033, 0]);
    for (const z of [s.z0 - 0.02, s.z1 - 0.06]) { for (let i = 0, n = Math.round(L / 0.95); i <= n; i++) { const x = s.x0 + 0.06 + (L - 0.12) * i / n; S.box(F0, x - 0.05, x + 0.05, 0.98, 2.4, z, z + 0.08, e); } S.box(F0, s.x0, s.x1, 2.32, 2.46, z - 0.02, z + 0.1, e); S.box(F0, s.x0, s.x1, 0.98, 1.08, z - 0.01, z + 0.09, e); }
    for (const x of [s.x0, s.x1 - 0.09]) { S.box(F0, x, x + 0.09, 2.32, 2.46, s.z0, s.z1, e); S.box(F0, x, x + 0.09, 0.98, 2.4, m - 0.05, m + 0.05, e); }
    for (const z of [m - 0.72, m + 0.72]) for (const k of [0.17, 0.36, 0.64, 0.83]) { const x = s.x0 + L * k, y = onTrack ? 0.45 : 0.38; G.metal.tube([[x, y, z - 0.07], [x, y, z + 0.07]], 0.38, 18, [0.55, 0.5, 0.47, 0]); this.cap([x, y, z + 0.071], 0.38, false, 1); this.cap([x, y, z - 0.071], 0.38, false, -1); const out = z > m ? 1 : -1; S.box(F0, x - 0.17, x + 0.17, y - 0.12, y + 0.3, Math.min(z + out * 0.12, z + out * 0.3), Math.max(z + out * 0.12, z + out * 0.3), DARK, 0.03); }
    for (const [x, d] of [[s.x0, -1], [s.x1, 1]]) for (const o of [-0.72, 0.72]) G.iron.tube([[x, 0.88, m + o], [x + d * 0.14, 0.88, m + o]], 0.13, 12);
    for (let i = 0, nx = Math.round(L / 0.5); i < nx; i++) for (let j = 0; j < 5; j++) { const D = s.z1 - s.z0 - 0.14, H = (a: number, b: number) => 2.36 + Math.sin(Math.min(1, a / nx) * 3.1416) * Math.sin(b / 5 * 3.1416) * 0.14, P = (a: number, b: number): V3 => [s.x0 + 0.08 + (L - 0.16) * a / nx, H(a, b), s.z0 + 0.07 + D * b / 5]; const a = P(i, j + 1), b = P(i + 1, j + 1), c = P(i + 1, j), d = P(i, j); G.concrete.quad(a, b, c, d, [0, 1, 0], [a[0], a[2], b[0], b[2], c[0], c[2], d[0], d[2]], shade(COAL, 0.8 + rnd(i, j, id) * 0.5)); }
    for (let i = 0; i < L * 9; i++) this.lump([s.x0 + 0.25 + rnd(i, id, 1) * (L - 0.5), 2.38 + rnd(i, id, 4) * 0.06, s.z0 + 0.25 + rnd(i, id, 2) * (s.z1 - s.z0 - 0.5)], 0.06 + rnd(i, id, 3) * 0.09, i + id * 3);
    for (const [z, d] of [[s.z1, 1], [s.z0, -1]]) { const f = wallFrame(false, z, d), c = d > 0 ? s.x0 + 0.95 : -(s.x1 - 0.95); S.face(f, c - 0.36, c + 0.36, 1.32, 1.6, 0.0, with4(CREAM, 0)); }
  }
  /** Car that carries the hot coke to the quenching tower. */
  private quenchcar(s: Solid) {
    const { G } = this, S = G.steel, m = (s.x0 + s.x1) / 2, t: Tint = [0.075, 0.05, 0.042, PLATE]; S.box(F0, s.x0 + 0.1, s.x1 - 0.1, 0.12, 0.8, s.z0 + 0.1, s.z1 - 0.1, DARK); S.box(F0, s.x0, s.x1, 0.7, 2.16, s.z0, s.z1, t);
    for (const x of [s.x0 - 0.02, s.x1 - 0.08]) { for (let z = s.z0 + 0.05; z <= s.z1; z += 0.86) S.box(F0, x, x + 0.1, 0.7, 2.3, z - 0.05, z + 0.05, RUST); S.box(F0, x, x + 0.1, 2.16, 2.3, s.z0, s.z1, RUST); } for (const z of [s.z0, s.z1 - 0.1]) S.box(F0, s.x0, s.x1, 2.16, 2.3, z, z + 0.1, RUST);
    for (const x of [m - 0.72, m + 0.72]) for (const z of [s.z0 + 0.9, s.z1 - 0.9]) { G.metal.tube([[x - 0.07, 0.4, z], [x + 0.07, 0.4, z]], 0.38, 18, [0.55, 0.5, 0.47, 0]); this.cap([x + 0.071, 0.4, z], 0.38, true, 1); this.cap([x - 0.071, 0.4, z], 0.38, true, -1); }
    G.glow.quad([s.x0 + 0.1, 2.17, s.z1 - 0.1], [s.x1 - 0.1, 2.17, s.z1 - 0.1], [s.x1 - 0.1, 2.17, s.z0 + 0.1], [s.x0 + 0.1, 2.17, s.z0 + 0.1], [0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1], [1.1, 0.17, 0.012, 0]); for (let i = 0; i < 130; i++) this.lump([s.x0 + 0.2 + rnd(i, 1) * (s.x1 - s.x0 - 0.4), 2.17, s.z0 + 0.2 + rnd(i, 2) * (s.z1 - s.z0 - 0.4)], 0.09 + rnd(i, 3) * 0.08, i + 900);
  }
  private shafthouse(s: Solid) {
    const { G } = this, S = G.steel; G.brick.box(F0, s.x0, s.x1, 0, s.y1, s.z0, s.z1, HALL); G.brick.box(F0, s.x0 - 0.05, s.x1 + 0.05, 0, 0.5, s.z0 - 0.05, s.z1 + 0.05, shade(BRICKS, 0.6), 0.01); G.concrete.box(F0, s.x0 - 0.12, s.x1 + 0.12, s.y1 - 0.25, s.y1 + 0.05, s.z0 - 0.12, s.z1 + 0.12, CONCRETE, 0.02);
    for (const [x, v, d, a, b] of [[true, s.x1, 1, s.z0, s.z1], [true, s.x0, -1, s.z0, s.z1], [false, s.z1, 1, s.x0, s.x1], [false, s.z0, -1, s.x0, s.x1]] as const) {
      const f = wallFrame(x, v, d), flip = x ? d > 0 : d < 0, c = (flip ? -1 : 1) * (a + b) / 2, L = b - a; for (const e of [-1, 1]) S.box(f, c + e * (L / 2) - 0.14, c + e * (L / 2) + 0.14, 0, s.y1 - 0.25, 0, 0.09, GREY);
      if (x) { for (const o of [-2.4, 2.4]) this.lights(f, c + o, 0.95, 1.5, 3.9); this.leaf(f, c, 1.2, 2.7); } else { this.leaf(f, c, 1.35, 2.6); }
    }
  }
  /** Closed steel double door with a warning edge. */
  private leaf(f: Frame, c: number, hw: number, h: number) { const S = this.G.steel; S.box(f, c - hw - 0.12, c + hw + 0.12, 0, h + 0.12, 0, 0.06, GREY); for (const e of [-1, 1]) { const a = e < 0 ? c - hw : c + 0.01, b = e < 0 ? c - 0.01 : c + hw; S.box(f, a, b, 0.04, h, 0.06, 0.09, with4(GREEN, SHEET)); for (const y of [0.3, h - 0.5]) S.box(f, a, b, y, y + 0.1, 0.09, 0.105, shade(GREEN, 0.7)); } for (let i = 0; i < 8; i++) S.face(f, c - hw + i * hw / 4, c - hw + (i + 1) * hw / 4, 0.05, 0.22, 0.093, i % 2 ? DARK : YELLOW); this.G.metal.box(f, c - 0.12, c - 0.07, 1.0, 1.3, 0.09, 0.14, [1, 0.95, 0.9, 0]); }
  private signalbox(s: Solid) {
    const { G } = this, S = G.steel; G.brick.box(F0, s.x0, s.x1, 0, 1.25, s.z0, s.z1, HALL); G.concrete.box(F0, s.x0 - 0.05, s.x1 + 0.05, 1.2, 1.32, s.z0 - 0.05, s.z1 + 0.05, CONCRETE, 0.01); G.glass.box(F0, s.x0 + 0.03, s.x1 - 0.03, 1.3, 2.4, s.z0 + 0.03, s.z1 - 0.03);
    const n = 6; for (let i = 0; i <= n; i++) { const x = s.x0 + (s.x1 - s.x0) * i / n; for (const z of [s.z0, s.z1 - 0.08]) G.paint.box(F0, Math.max(s.x0, x - 0.04), Math.min(s.x1, x + 0.04), 1.3, 2.4, z, z + 0.08, [0.72, 0.68, 0.58, 0]); } for (const x of [s.x0, s.x1 - 0.08]) for (const z of [s.z0 + 0.7, s.z0 + 1.46]) G.paint.box(F0, x, x + 0.08, 1.3, 2.4, z - 0.04, z + 0.04, [0.72, 0.68, 0.58, 0]);
    S.box(F0, s.x0 - 0.22, s.x1 + 0.22, 2.38, 2.6, s.z0 - 0.22, s.z1 + 0.22, with4(RUST, 0), 0.02); G.iron.tube([[s.x0 + 0.8, 2.6, s.z0 + 0.6], [s.x0 + 0.8, 3.7, s.z0 + 0.6]], 0.07, 8);
  }
  private cabinet(s: Solid, lockers: boolean, id: number) {
    const { G } = this, S = G.steel, X = s.x1 - s.x0 >= s.z1 - s.z0, t: Tint = lockers ? [0.13, 0.19, 0.20, 0] : [0.30, 0.34, 0.31, 0], w = lockers ? 0.42 : 0.8; S.box(F0, s.x0, s.x1, s.y0 + 0.08, s.y1, s.z0, s.z1, t, 0.012); G.iron.box(F0, s.x0 + 0.03, s.x1 - 0.03, s.y0, s.y0 + 0.1, s.z0 + 0.03, s.z1 - 0.03);
    for (const d of [1, -1]) { const f = X ? wallFrame(false, d > 0 ? s.z1 : s.z0, d) : wallFrame(true, d > 0 ? s.x1 : s.x0, d), flip = X ? d < 0 : d > 0, a0 = X ? s.x0 : s.z0, a1 = X ? s.x1 : s.z1, a = flip ? -a1 : a0, L = a1 - a0, n = Math.max(1, Math.round(L / w)); for (let i = 0; i < n; i++) {
      const p = a + 0.03 + i * (L - 0.06) / n, q = a + 0.03 + (i + 1) * (L - 0.06) / n; S.box(f, p + 0.012, q - 0.012, 0.14, s.y1 - 0.04, 0, 0.016, shade(t, 0.9 + rnd(i, id) * 0.25), 0.005); for (let k = 0; k < 4; k++) G.iron.box(f, p + 0.08, q - 0.08, s.y1 - 0.24 - k * 0.06, s.y1 - 0.215 - k * 0.06, 0.016, 0.02); G.metal.box(f, q - 0.09, q - 0.06, s.y1 * 0.5, s.y1 * 0.5 + 0.13, 0.016, 0.045, [1, 1, 1, 0]);
      if (!lockers && i % 2 === 0 && s.y1 > 2) { const c = (p + q) / 2, y = s.y1 * 0.62; S.face(f, c - 0.13, c + 0.13, y, y + 0.2, 0.019, YELLOW); S.face(f, c - 0.025, c + 0.025, y + 0.04, y + 0.16, 0.021, DARK); } } }
  }
  /** Big wheel, half of it in the pit, that keeps turning. */
  private flywheel(s: Solid) {
    const { G } = this, S = G.steel, r = (s.z1 - s.z0) / 2, y = s.y1 - r, z = (s.z0 + s.z1) / 2, g = new Geo(1.4), h = 0.24, P = (a: number, q: number, x: number): V3 => [x, Math.sin(a) * q, Math.cos(a) * q], N = 48;
    for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832; for (const [r0, r1, x, d, k] of [[r - 0.32, r, h, 1, 1], [r - 0.32, r, -h, -1, 1], [0.3, r - 0.32, 0.07, 1, 0.5], [0.3, r - 0.32, -0.07, -1, 0.5], [0, 0.34, h + 0.05, 1, 0.9], [0, 0.34, -h - 0.05, -1, 0.9]] as const) { const q = [P(a, r0, x), P(a, r1, x), P(b, r1, x), P(b, r0, x)]; if (d > 0) q.reverse(); g.quad(q[0], q[1], q[2], q[3], [d, 0, 0], [0, r0, 0, r1, 0.2, r1, 0.2, r0], shade(GREEN, k)); }
      const n: V3 = [0, Math.sin((a + b) / 2), Math.cos((a + b) / 2)]; for (const [q, sg] of [[r, 1], [r - 0.32, -1]] as const) { const c = [P(a, q, -h), P(a, q, h), P(b, q, h), P(b, q, -h)]; if (sg > 0) c.reverse(); g.quad(c[0], c[1], c[2], c[3], [0, n[1] * sg, n[2] * sg], [0, 0, h * 2, 0, h * 2, 0.3, 0, 0.3], sg > 0 ? [0.4, 0.39, 0.37, 0] : GREEN); } }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; for (const x of [-0.12, 0.12]) g.beam(P(a, 0.2, x), P(a, r - 0.3, x), 0.17, 0.12, shade(GREEN, 1.35)); }
    const o = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.35, side: THREE.DoubleSide }); mat.onBeforeCompile = (q) => { q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 tint; varying vec3 vT;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = tint.rgb;"); q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vT;").replace("#include <color_fragment>", "diffuseColor.rgb *= vT;"); };
    for (const part of g.chunks(1000)) { const m = new THREE.Mesh(part, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; o.add(m); } o.position.set((s.x0 + s.x1) / 2, y, z); this.c.group.add(o); const v = s.z0 < 21 ? 2.1 : -1.7; this.c.ticks?.push((t) => { o.rotation.x = t * v; });
    for (const x of [s.x0, s.x1 - 0.16]) S.box(F0, x, x + 0.16, 0, 0.9, s.z0, s.z1, GREY, 0.02); for (const e of [s.z0, s.z1 - 0.1]) S.box(F0, s.x0, s.x1, 0, 0.9, e, e + 0.1, GREY, 0.02); for (const x of [s.x0 - 0.003, s.x1 - 0.157]) for (let i = 0; i < 12; i++) { const p = s.z0 + i * (s.z1 - s.z0) / 12; S.box(F0, x, x + 0.16, 0.72, 0.9, p, p + (s.z1 - s.z0) / 12, i % 2 ? DARK : YELLOW); }
    for (const x of [s.x0, s.x1 - 0.05]) { for (const e of [s.z0 + 0.02, s.z1 - 0.07]) G.iron.box(F0, x, x + 0.05, 0.9, 1.3, e, e + 0.05); }
  }
  private blower(s: Solid) {
    const { G } = this, S = G.steel, z = (s.z0 + s.z1) / 2, D = s.z1 - s.z0; G.concrete.box(F0, s.x0, s.x1, 0, 0.36, s.z0, s.z1, CONCRETE, 0.03); S.box(F0, s.x0 + 0.1, s.x1 - 0.1, 0.36, 0.72, s.z0 + 0.12, s.z1 - 0.12, shade(GREEN, 0.75), 0.03);
    for (const o of [-D / 4, D / 4]) { const r = 0.5; S.tube([[s.x0 + 0.2, s.y1 - r, z + o], [s.x1 - 0.2, s.y1 - r, z + o]], r, 22, GREEN); for (const x of [s.x0 + 0.2, s.x1 - 0.2]) this.cap([x, s.y1 - r, z + o], r, true, x < s.x0 + 1 ? -1 : 1); for (const k of [0.14, 0.42, 0.7, 0.9]) { const x = s.x0 + (s.x1 - s.x0) * k; S.tube([[x - 0.05, s.y1 - r, z + o], [x + 0.05, s.y1 - r, z + o]], r + 0.045, 22, shade(GREEN, 0.7)); } }
    S.box(F0, s.x0 + 0.4, s.x1 - 0.4, 0.72, s.y1 - 0.18, z - 0.16, z + 0.16, shade(GREEN, 0.8)); G.metal.tube([[s.x0 - 0.5, s.y1 - 0.5, z], [s.x0 + 0.4, s.y1 - 0.5, z]], 0.11, 12, [1, 0.98, 0.95, 0]); S.tube([[s.x1 - 0.7, s.y1 - 0.1, z], [s.x1 - 0.7, 4.7, z], [s.x1 - 0.7, 5.2, z + 0.3]], 0.2, 12, [0.42, 0.40, 0.35, 0]); S.tube([[s.x1 - 0.7, 5.2, 12.6], [s.x1 - 0.7, 5.2, 37.4]], 0.3, 14, [0.42, 0.40, 0.35, 0]);
    for (let i = 0; i < 3; i++) { const f = wallFrame(false, s.z1 - 0.12, 1), x = s.x0 + 1 + i * 0.32; S.lathe(x, s.z1 - 0.05, [[0, 0.5], [0, 0.5]], 6, CREAM); S.face(f, x - 0.1, x + 0.1, 0.45, 0.65, 0.004, CREAM); }
  }
  private belt(s: Solid) {
    const { G } = this, S = G.steel, m = (s.x0 + s.x1) / 2; for (const x of [s.x0, s.x1 - 0.1]) { S.box(F0, x, x + 0.1, s.y1 - 0.34, s.y1 - 0.02, s.z0, s.z1, GREEN); for (let z = s.z0 + 0.3; z < s.z1; z += 1.8) S.box(F0, x, x + 0.1, s.y0, s.y1 - 0.3, z - 0.05, z + 0.05, GREEN); } G.iron.box(F0, s.x0 + 0.12, s.x1 - 0.12, s.y0 + 0.05, s.y1 - 0.12, s.z0 + 0.05, s.z1 - 0.05);
    S.box(F0, s.x0 + 0.1, s.x1 - 0.1, s.y1 - 0.13, s.y1 - 0.05, s.z0, s.z1, [0.045, 0.045, 0.047, 0]); for (let z = s.z0 + 0.4, i = 0; z < s.z1 - 0.2; z += 0.09, i++) { const w = 0.36; this.lump([m + (rnd(i, 1) - 0.5) * 2 * w, s.y1 - 0.05, z], 0.07 + rnd(i, 2) * 0.07, i + 400); this.lump([m + (rnd(i, 3) - 0.5) * w, s.y1 - 0.03, z + 0.08], 0.07 + rnd(i, 4) * 0.05, i + 4000); }
    for (const z of [s.z0 + 0.12, s.z1 - 0.12]) G.metal.tube([[s.x0 + 0.08, s.y1 - 0.24, z], [s.x1 - 0.08, s.y1 - 0.24, z]], 0.17, 14, [0.7, 0.68, 0.66, 0]);
  }
  private sieve(s: Solid) {
    const { G } = this, S = G.steel, y = s.y0, H = s.y1 - s.y0; for (const x of [s.x0 + 0.1, s.x1 - 0.28]) for (const z of [s.z0 + 0.1, s.z1 - 0.28]) S.box(F0, x, x + 0.18, y, y + 0.7, z, z + 0.18, DARK); S.box(F0, s.x0 + 0.05, s.x1 - 0.05, y + 0.02, y + 0.7, s.z0 + 0.3, s.z1 - 0.3, GREY); S.box(F0, s.x0, s.x1, y + 0.6, s.y1 - 0.2, s.z0, s.z1, [0.42, 0.25, 0.045, PLATE], 0.03); S.box(F0, s.x0 - 0.04, s.x1 + 0.04, s.y1 - 0.24, s.y1, s.z0 - 0.04, s.z1 + 0.04, GREY, 0.02);
    for (let x = s.x0 + 0.5; x < s.x1; x += 1) for (const z of [s.z0 - 0.05, s.z1 - 0.03]) S.box(F0, x - 0.05, x + 0.05, y + 0.6, y + H - 0.2, z, z + 0.08, shade(YELLOW, 0.7)); G.metal.tube([[s.x0 - 0.14, y + 1.2, (s.z0 + s.z1) / 2], [s.x0 + 0.05, y + 1.2, (s.z0 + s.z1) / 2]], 0.42, 20, [0.6, 0.56, 0.52, 0]); this.cap([s.x0 - 0.14, y + 1.2, (s.z0 + s.z1) / 2], 0.42, true, -1); S.tube([[(s.x0 + s.x1) / 2, s.y1, (s.z0 + s.z1) / 2], [(s.x0 + s.x1) / 2, 7.6, (s.z0 + s.z1) / 2]], 0.42, 16, GREY);
  }
  private hopper(s: Solid) {
    const { G } = this, S = G.steel, t: Tint = [0.11, 0.055, 0.035, PLATE]; S.box(F0, s.x0, s.x1, 0.5, s.y1, s.z0, s.z1, t); S.box(F0, s.x0 + 0.1, s.x1 - 0.1, 0, 0.5, s.z0 + 0.1, s.z1 - 0.1, DARK); for (let x = s.x0; x <= s.x1 + 0.01; x += (s.x1 - s.x0) / 3) S.box(F0, x - 0.06, x + 0.06, 0, s.y1, s.z0 - 0.05, s.z1 + 0.05, RUST); for (const y of [0.5, 1.5, 2.6]) S.box(F0, s.x0 - 0.05, s.x1 + 0.05, y, y + 0.12, s.z0 - 0.05, s.z1 + 0.05, RUST);
    for (const [z, d] of [[s.z1, 1], [s.z0, -1]]) { const f = wallFrame(false, z, d), c = d > 0 ? (s.x0 + s.x1) / 2 : -(s.x0 + s.x1) / 2; S.box(f, c - 0.4, c + 0.4, 0.75, 1.35, 0, 0.09, DARK, 0.02); G.metal.box(f, c - 0.04, c + 0.04, 0.9, 1.7, 0.09, 0.14, [0.9, 0.88, 0.85, 0]); }
  }

  // ---------- openings, signs, lamps ----------
  protected override opening(o: Opening) {
    if (o.look === "beltwall") return; if (o.look === "brickwall" && o.y0 < 0.05 && o.y1 >= DECK - 0.01) { for (const e of [o.from, o.to]) { const a = e === o.from ? e - 0.42 : e, b = a + 0.42, p = o.t / 2 + 0.09, y = DECK + 0.3; if (o.x) { this.G.brick.box(F0, o.at - p, o.at + p, 0, y, a, b, shade(BRICKS, 0.9), 0.01); this.G.concrete.box(F0, o.at - p - 0.06, o.at + p + 0.06, y, y + 0.14, a - 0.06, b + 0.06, CONCRETE, 0.02); } else { this.G.brick.box(F0, a, b, 0, y, o.at - p, o.at + p, shade(BRICKS, 0.9), 0.01); this.G.concrete.box(F0, a - 0.06, b + 0.06, y, y + 0.14, o.at - p - 0.06, o.at + p + 0.06, CONCRETE, 0.02); } } return; } // gate piers
    super.opening(o.look === "hall" ? { ...o, look: "steel" } : o);
  }
  /** Miners hang their clothes under the ceiling: baskets on chains, well above everybody's head. */
  private baskets() {
    const { G } = this, y = 3.45; for (let x = 51.6; x < 67.6; x += 1.45) for (let z = 55.2; z < 71.4; z += 1.6) { if (Math.abs(x - 59) < 0.5) continue; const i = x * 7 + z, h = y + (rnd(i, 1) - 0.5) * 0.3, a = x + (rnd(i, 2) - 0.5) * 0.2, b = z + (rnd(i, 3) - 0.5) * 0.2; G.iron.tube([[a, 4.4, b], [a, h + 0.3, b]], 0.012, 4); G.iron.lathe(a, b, [[0.03, h + 0.12], [0.15, h + 0.14], [0.17, h + 0.24]], 10); if (rnd(i, 4) < 0.75) { const t: Tint = [[0.5, 0.55, 0.7, 0], [0.95, 0.9, 0.8, 0], [0.42, 0.42, 0.42, 0], [0.75, 0.42, 0.3, 0]][Math.floor(rnd(i, 5) * 4)] as Tint; G.cloth.lathe(a, b, [[0, h - 0.36 - rnd(i, 6) * 0.22], [0.15, h - 0.4 - rnd(i, 6) * 0.2], [0.19, h - 0.22], [0.14, h - 0.05], [0.2, h + 0.1], [0.12, h + 0.27], [0, h + 0.3]], 7, t); } }
  }

  // ---------- above and beyond ----------
  /** Winding tower over the pithead. The two rope wheels turn, the struts lean over the back road to the engine house. */
  private headframe() {
    const S = this.G.steel, I = this.G.iron, x = 42, z = 23, t: Tint = [0.15, 0.042, 0.027, 0], y0 = 4.6, y1 = 25, k = (y: number) => 1 - (y - y0) / (y1 - y0) * 0.42, P = (a: number, b: number, y: number): V3 => [x + a * 2.3 * k(y), y, z + b * 3.0 * k(y)], N = 6;
    for (const a of [-1, 1]) for (const b of [-1, 1]) S.beam(P(a, b, y0), P(a, b, y1), 0.42, 0.42, t);
    for (let i = 0; i < N; i++) { const p = y0 + (y1 - y0) * i / N, q = y0 + (y1 - y0) * (i + 1) / N; for (const e of [-1, 1]) { S.beam(P(-1, e, q), P(1, e, q), 0.22, 0.22, t); S.beam(P(e, -1, q), P(e, 1, q), 0.22, 0.22, t); S.beam(P(-1, e, p), P(1, e, q), 0.14, 0.14, t); S.beam(P(1, e, p), P(-1, e, q), 0.14, 0.14, t); S.beam(P(e, -1, p), P(e, 1, q), 0.14, 0.14, t); S.beam(P(e, 1, p), P(e, -1, q), 0.14, 0.14, t); } }
    S.box(F0, x - 2.6, x + 2.6, y1, y1 + 0.25, z - 3.4, z + 3.4, GREY); for (const [a, b] of [[-2.6, 0], [2.6, 0]]) for (let i = 0; i < 7; i++) I.box(F0, x + a - 0.03, x + a + 0.03, y1, y1 + 1.2, z + b - 3.3 + i * 1.1, z + b - 3.24 + i * 1.1); for (const e of [-2.6, 2.6]) for (const y of [0.6, 1.2]) I.box(F0, x + e - 0.03, x + e + 0.03, y1 + y - 0.03, y1 + y + 0.03, z - 3.4, z + 3.4);
    for (const a of [-1, 1]) { const g: V3 = [x + a * 4.2, -0.3, -15]; S.beam([x + a * 1.35, y1 + 0.1, z - 1.7], g, 0.6, 0.6, t); } for (const q of [0.25, 0.5, 0.75]) { const y = y1 + 0.1 - (y1 + 0.4) * q, zz = z - 1.7 - (z - 1.7 + 15) * q, h = 1.35 + 2.85 * q; S.beam([x - h, y, zz], [x + h, y, zz], 0.3, 0.3, t); }
    const wheel = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [], add = (g: THREE.BufferGeometry) => { const b = pos.length / 3; pos.push(...(g.attributes.position.array as Float32Array)); for (const i of g.index!.array) idx.push(i + b); g.dispose(); }; add(new THREE.TorusGeometry(2.3, 0.13, 8, 44).rotateY(Math.PI / 2)); add(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 14).rotateZ(Math.PI / 2)); for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.09, 4.6, 0.12).rotateX(i / 5 * Math.PI));
    wheel.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); wheel.setIndex(idx); wheel.computeVertexNormals(); const mat = new THREE.MeshStandardMaterial({ color: 0x4a4744, roughness: 0.5, metalness: 0.5 }), wheels = [-0.95, 0.95].map((o) => { const m = new THREE.Mesh(wheel, mat); m.position.set(x + o, y1 + 2.7, z); m.castShadow = true; this.c.group.add(m); return m; }); this.c.ticks?.push((t) => { wheels[0].rotation.x = t * 1.3; wheels[1].rotation.x = -t * 1.3; });
    for (const o of [-0.95, 0.95]) { for (const e of [-0.4, 0.4]) S.beam([x + o + e, y1, z - 1.2], [x + o + e, y1 + 2.7, z], 0.16, 0.16, t), S.beam([x + o + e, y1, z + 1.2], [x + o + e, y1 + 2.7, z], 0.16, 0.16, t); I.tube([[x + o, y1 + 2.7, z + 2.3], [x + o, y0, z + 1.4]], 0.035, 5); I.tube([[x + o, y1 + 4.9, z - 0.4], [x + o, 6.5, -21]], 0.035, 5); }
    this.baskets();
  }
  protected override around() {
    const { G, w } = this, S = G.steel, W = w.w, D = w.d, y = -0.32; for (const [x0, z0, x1, z1] of [[-170, -170, W + 170, 1], [W - 1, 1, W + 170, D - 1], [-170, 1, 1, D - 1], [-170, D - 1, W + 170, D + 170]]) for (let x = x0; x < x1; x += 40) for (let z = z0; z < z1; z += 40) { const a = Math.min(x1, x + 40), b = Math.min(z1, z + 40); G.concrete.quad([x, y, b], [a, y, b], [a, y, z], [x, y, z], [0, 1, 0], [x, -b, a, -b, a, -z, x, -z], [0.40, 0.375, 0.35, 0]); }
    const house = (x: number, z: number, hw: number, hd: number, h: number, i: number) => { const s = { x0: x - hw, x1: x + hw, y0: y, y1: h, z0: z - hd, z1: z + hd }; G.brick.box(F0, s.x0, s.x1, y, h, s.z0, s.z1, shade(HALL, 0.8 + rnd(i) * 0.3)); S.box(F0, s.x0 - 0.2, s.x1 + 0.2, h, h + 0.4, s.z0 - 0.2, s.z1 + 0.2, GREY); for (const [f, L, c0] of [[wallFrame(false, s.z1, 1), hw, x], [wallFrame(false, s.z0, -1), hw, -x], [wallFrame(true, s.x1, 1), hd, -z], [wallFrame(true, s.x0, -1), hd, z]] as const) { const n = Math.floor(L * 2 / 4); for (let k = 0; k < n; k++) { const c = c0 - L + (k + 0.5) * 2 * L / n; G.glass.face(f, c - 1.1, c + 1.1, 3.4, h - 1.2, 0.02); for (let q = -1; q <= 1; q++) G.iron.box(f, c + q * 1.05 - 0.05, c + q * 1.05 + 0.05, 3.4, h - 1.2, 0, 0.06); } } if (i % 2 === 0) S.box(F0, x - hw * 0.8, x + hw * 0.8, h + 0.4, h + 1.8, z - 0.9, z + 0.9, with4(RUST, SHEET)); };
    house(42, -22, 9, 6, 11, 0); house(14, -17, 12, 6, 9, 1); house(74, -18, 12, 7, 12, 2); house(-12, 66, 6, 14, 10, 3); house(96, 44, 8, 12, 11, 4); house(98, 84, 9, 9, 9, 5); house(18, 108, 13, 7, 10, 6); house(62, 110, 15, 8, 13, 7);
    for (const [x, z, h] of this.c.look.towers) this.stack(x, z, h);
    { // quenching tower with the tarred timber chimney, cooling tower and gas holder
      const F = frameAt(-14, 0, 40); G.brick2.box(F, -4, 4, y, 6, -5, 5, [0.5, 0.42, 0.38, 0]); const q = [[-3.6, -4.6], [3.6, -4.6], [3.6, 4.6], [-3.6, 4.6]].map(([a, b]) => [a, b]); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], m = 0.72, n = [(b[1] - a[1]), -(b[0] - a[0])], l = Math.hypot(n[0], n[1]); G.planks.quad([-14 + b[0], 6, 40 + b[1]], [-14 + a[0], 6, 40 + a[1]], [-14 + a[0] * m, 15, 40 + a[1] * m], [-14 + b[0] * m, 15, 40 + b[1] * m], [n[0] / l, 0.2, n[1] / l], [0, 0, l, 0, l * m, 9, 0, 9], [0.32, 0.26, 0.22, 0]); }
      const pr: [number, number][] = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pr.push([15 - 7.2 * Math.sin(Math.min(1, k * 1.25) * 1.5708) + Math.max(0, k - 0.8) * 5, y + k * 34]); } G.concrete.lathe(100, 20, pr, 40, [0.95, 0.93, 0.88, 0]); G.concrete.lathe(-34, 6, pr.map(([r, h]) => [r * 0.85, h * 0.88]), 36, [0.88, 0.86, 0.82, 0]);
      S.lathe(-24, 92, [[11, y], [11, 17], [9, 19.5], [0, 20.5]], 40, [0.13, 0.07, 0.045, PLATE]); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; S.box(F0, -24 + Math.cos(a) * 11.6 - 0.2, -24 + Math.cos(a) * 11.6 + 0.2, y, 21, 92 + Math.sin(a) * 11.6 - 0.2, 92 + Math.sin(a) * 11.6 + 0.2, RUST); }
      // spoil tips on the horizon
      for (const [cx, cz, r, h] of [[140, 116, 62, 33], [-96, 20, 58, 30], [30, -128, 78, 26], [160, -30, 60, 28], [-40, 168, 80, 30]]) { const n = 26, R = 7, p = (i: number, j: number): V3 => { const a = i / n * 6.2832, k = j / R, e = 1 + (rnd(i % n, j, cx) - 0.5) * 0.16; return [cx + Math.cos(a) * r * k * e, y + h * (1 - k ** 1.5) - rnd(i % n, j, cz) * 1.5 * k, cz + Math.sin(a) * r * k * e]; }; for (let i = 0; i < n; i++) for (let j = 0; j < R; j++) { const a = p(i, j + 1), b = p(i, j), c = p(i + 1, j), d = p(i + 1, j + 1), an = (i + 0.5) / n * 6.2832, nn: V3 = [Math.cos(an) * 0.5, 0.86, Math.sin(an) * 0.5]; G.concrete.quad(a, b, c, d, nn, [a[0], a[2], b[0], b[2], c[0], c[2], d[0], d[2]], shade(j < 3 ? [0.27, 0.25, 0.24, 0] : [0.25, 0.28, 0.19, 0], 0.85 + rnd(i, j) * 0.3)); } }
    }
  }
  /** Steam and smoke: soft sheets that rise, grow and thin out. All sources are above the roofs, so they never cover a player. */
  private steam(src: [number, number, number, number, number][]) {
    const per = 22, n = src.length * per, A = new Float32Array(n * 4), B = new Float32Array(n * 3); src.forEach(([x, y, z, r, big], k) => { for (let i = 0; i < per; i++) { const o = k * per + i; A.set([x, y, z, r], o * 4); B.set([(i + rnd(k, i) * 0.5) / per, rnd(i, k, 2), big], o * 3); } });
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("src", new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute("seed", new THREE.InstancedBufferAttribute(B, 3)); g.instanceCount = n;
    const time = { value: 0 }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: time, uPost: POST }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 src; attribute vec3 seed; uniform float uTime; varying vec2 vP; varying vec3 vK;
        void main(){ float life = mix(9.0, 17.0, seed.z), t = fract(seed.x + uTime / life), h = mix(9.0, 20.0, seed.z) * t; float a = seed.y * 6.283; vec3 c = src.xyz + vec3(cos(a), 0.0, sin(a)) * src.w * 0.45 + vec3(t * t * h * 0.75, h, t * t * h * 0.30); float s = src.w * (0.8 + t * 2.7);
          vec3 z = normalize(cameraPosition - c), x = normalize(cross(vec3(0.0, 1.0, 0.0), z)), y = cross(z, x); float r = a + t * (seed.y - 0.5) * 2.0; vec2 q = mat2(cos(r), sin(r), -sin(r), cos(r)) * position.xy; vP = position.xy; vK = vec3(smoothstep(0.0, 0.08, t) * pow(1.0 - t, 1.5), seed.y * 17.0, q.y * 0.5 + 0.5); gl_Position = projectionMatrix * viewMatrix * vec4(c + (x * q.x + y * q.y) * s, 1.0); }`,
      fragmentShader: `${DISPLAY} varying vec2 vP; varying vec3 vK;
        float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
        void main(){ float r = length(vP), k = n(vP * 1.7 + vK.y) * 0.6 + n(vP * 4.1 + vK.y * 1.7) * 0.4, a = smoothstep(1.0, 0.15, r + (k - 0.5) * 0.9) * vK.x * 0.42; if (a < 0.006) discard; gl_FragColor = vec4(npDisplay(mix(vec3(0.60, 0.60, 0.62), vec3(0.95, 0.92, 0.87), vK.z * 0.7 + k * 0.3), 0.95), a); }` }));
    m.frustumCulled = false; m.renderOrder = 4; this.c.group.add(m); this.c.ticks?.push((t) => { time.value = t; });
  }
}
