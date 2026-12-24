// Draws a map from its solids: every wall, floor, stair and roof you see is the body that stops people and bullets.
// Trims such as window frames, gutters and roof edges are thin additions on top of it.
import * as THREE from "three";
import type { Opening } from "../sim/build";
import type { Solid, World } from "../sim/world";
import { topOf } from "../sim/world";
import type { Look } from "./looks";
import { plate, spray } from "./textures";
import { crate, frameAt, rnd, shade, wallFrame } from "./town";
import type { Frame, Geo, Stamps, Tint, V3 } from "./town";

export type VillageGeo = Record<"brick" | "brick2" | "thatch" | "concrete" | "klinker" | "grass" | "floor" | "roof" | "planks" | "boards" | "paint" | "beams" | "cloth" | "metal" | "iron" | "glass" | "stone" | "steel" | "glow" | "sand" | "snow", Geo>;
export interface Site { w: World; geo: VillageGeo; look: Look; stamps: Stamps; pictures: THREE.Mesh[]; group: THREE.Group; bulbs: V3[]; /** Called with the time for every picture. */ ticks?: ((t: number) => void)[] }
export const F0 = frameAt(0, 0, 0);
const PAINT: Tint = [0.80, 0.79, 0.74, 0], GREEN: Tint = [0.045, 0.17, 0.10, 0], BLUE: Tint = [0.06, 0.16, 0.30, 0], TAR: Tint = [0.5, 0.42, 0.36, 0], STEEL: Tint = [0.9, 1.0, 1.05, 0];
/** Four house colours: masonry, tint, limewash, colour of the doors. */
const STYLE: { geo: "brick" | "brick2"; tint: Tint; door: Tint }[] = [{ geo: "brick", tint: [1, 0.96, 0.92, 0], door: GREEN }, { geo: "brick2", tint: [1.1, 1, 0.95, 0], door: BLUE }, { geo: "brick", tint: [1.05, 1, 0.95, 0.72], door: GREEN }, { geo: "brick2", tint: [0.92, 0.8, 0.74, 0], door: [0.38, 0.07, 0.045, 0] }];
const WALLS: Record<string, { geo: "brick" | "brick2"; tint: Tint }> = { brickwall: { geo: "brick", tint: [0.98, 0.94, 0.9, 0] }, hall: { geo: "brick", tint: [0.84, 0.74, 0.7, 0] }, lockhouse: { geo: "brick", tint: [1.08, 1, 0.94, 0] }, sluice: { geo: "brick2", tint: [1.02, 0.9, 0.82, 0] }, whitewash: { geo: "brick", tint: [1.1, 1.08, 1.02, 0.9] } };

export function buildVillage(c: Site) { new Village(c).run(); }
export class Village {
  protected G: VillageGeo; protected w: World;
  constructor(protected c: Site) { this.G = c.geo; this.w = c.w; }
  run() {
    this.ground(); const m = this.w.m, homes = m.solids!.filter((s) => s.look?.startsWith("house"));
    for (const s of m.solids!) this.solid(s); for (const o of m.openings ?? []) this.opening(o); for (const h of homes) this.facades(h);
    this.edges(); this.signs(); this.around();
  }
  protected open(x: number, z: number) { const c = this.w.cell(x, z); return c.top < 0.5 && c.ch !== "%" && c.ch !== "b" && !this.w.inside(x, Math.max(c.top, 0) + 1.2, z) && !this.w.inside(x, Math.max(c.top, 0) + 0.3, z); }

  // ---------- ground ----------
  protected ground() {
    const { w, G } = this, W = w.w, D = w.d, used = new Uint8Array(W * D), ch = (x: number, z: number) => w.m.cells[z * W + x].ch;
    const kind = (x: number, z: number) => { const k = ch(x, z); return k === "x" || k === "%" ? "" : k === "A" || k === "B" ? "=" : k; };
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const k = kind(x, z); if (!k || used[z * W + x]) continue; let x1 = x + 1; while (x1 < W && x1 - x < 6 && kind(x1, z) === k && !used[z * W + x1]) x1++; let z1 = z + 1; grow: while (z1 < D && z1 - z < 6) { for (let i = x; i < x1; i++) if (kind(i, z1) !== k || used[z1 * W + i]) break grow; z1++; }
      for (let j = z; j < z1; j++) for (let i = x; i < x1; i++) used[j * W + i] = 1;
      const y = w.m.cells[z * W + x].top, [geo, t]: [Geo, Tint] = k === "=" ? [G.floor, [0.66, 0.62, 0.56, 0.16]] : k === "," || k === "#" ? [G.grass, [1, 1, 1, 0.12]] : k === "~" || k === "b" ? [G.klinker, [0.62, 0.66, 0.58, 0.3]] : [G.klinker, [1, 0.98, 0.95, this.c.look.sand]];
      geo.quad([x, y, z1], [x1, y, z1], [x1, y, z], [x, y, z], [0, 1, 0], [x, -z1, x1, -z1, x1, -z, x, -z], t);
    }
    this.drops();
  }
  /** Look of the side of a drop: high walls and banks. */
  protected bank(top: number): [Geo, Tint] { return top > 1 ? [this.G.brick, [0.98, 0.94, 0.9, 0]] : [this.G.brick2, [0.9, 0.86, 0.8, 0]]; }
  protected drops() {
    const { w } = this, W = w.w, D = w.d, ch = (x: number, z: number) => w.m.cells[z * W + x].ch;
    // drops between cells: quay walls, canal banks, garden walls
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const isX = dx !== 0, dir = dx || dz, A = isX ? W : D, B = isX ? D : W; for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) {
      const drop = (i: number) => { if (i >= B) return ""; const x = isX ? a : i, z = isX ? i : a, X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= W || Z >= D) return ""; const t = ch(x, z) === "%" ? -9 : w.m.cells[z * W + x].top, u = w.m.cells[Z * W + X].top; return t > u + 0.05 ? `${t}/${u}` : ""; };
      const k = drop(b); if (!k) continue; let e = b + 1; while (drop(e) === k) e++; const [t, u] = k.split("/").map(Number), f = wallFrame(isX, dir > 0 ? a + 1 : a, dir), flip = isX ? dir > 0 : dir < 0; const [g, c] = this.bank(t); g.face(f, flip ? -e : b, flip ? -b : e, u, t, 0, c); b = e - 1;
    } }
  }

  // ---------- one solid ----------
  protected solid(s: Solid) {
    const { G } = this, L = s.look ?? "", id = s.x0 * 3.1 + s.z0 * 7.7 + s.y0; if (s.only || L === "none") return;
    const box = (g: Geo, t: Tint, c = 0, turn = false, off = 0) => g.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, t, c, turn, off);
    if (s.rise) return this.slope(s, L);
    if (L.startsWith("house")) { const st = STYLE[Number(L[5]) & 3]; box(G[st.geo], st.tint); const low = Math.max(0, s.y0); if (low === 0) this.ring(s, 0.36, G[st.geo], shade(st.tint, 0.62)); return; }
    if (WALLS[L]) { const q = WALLS[L]; box(G[q.geo], q.tint); return; }
    if (L === "crate") return this.crates(s, id);
    if (L === "cask") { this.c.stamps.add(rnd(id, 3) < 0.6 ? "cask" : "drum", (s.x0 + s.x1) / 2, s.y0, (s.z0 + s.z1) / 2, rnd(s.x0, s.z0) * 6); return; }
    if (L === "rail" || L === "sloperail") return this.rail(s, L);
    if (L === "planks") { const X = s.x1 - s.x0 > s.z1 - s.z0, n = Math.round((X ? s.z1 - s.z0 : s.x1 - s.x0) / 0.25); for (let i = 0; i < n; i++) { const a = i * 0.25, v = 0.72 + rnd(i, id) * 0.3, t: Tint = [v * 1.05, v * 0.96, v * 0.86, 0]; if (X) G.planks.box(F0, s.x0, s.x1, s.y0 + 0.12, s.y1, s.z0 + a + 0.004, Math.min(s.z1, s.z0 + a + 0.25), t, 0, true, i * 1.7); else G.planks.box(frameAt(0, 0, 0, Math.PI / 2), -s.z1, -s.z0, s.y0 + 0.12, s.y1, s.x0 + a + 0.004, Math.min(s.x1, s.x0 + a + 0.25), t, 0, true, i * 1.7); } this.joists(s); return; }
    if (L === "boards") { const X = s.x1 - s.x0 > s.z1 - s.z0; if (X) for (let a = s.x0; a < s.x1 - 0.01; a += 0.22) { const v = 0.8 + rnd(a, id) * 0.4; G.planks.box(F0, a + 0.003, Math.min(s.x1, a + 0.217), s.y0, s.y1, s.z0, s.z1, [v, v * 0.95, v * 0.86, 0], 0.006, false, a * 3); } else box(G.planks, [1, 0.95, 0.86, 0]); return; }
    if (L === "post") { box(G.beams, [0.85, 0.72, 0.58, 0], 0.02); return; }
    if (L === "bench") { for (const z of [0.02, 0.22, 0.42]) G.paint.box(F0, s.x0, s.x1, s.y1 - 0.05, s.y1, s.z0 + z, s.z0 + z + 0.16, PAINT, 0.008, true, z); for (const x of [s.x0 + 0.08, s.x1 - 0.16]) G.iron.box(F0, x, x + 0.08, 0, s.y1 - 0.05, s.z0 + 0.05, s.z1 - 0.05); return; }
    if (L === "trough") { G.concrete.box(F0, s.x0, s.x1, 0, s.y1, s.z0, s.z1, [0.95, 0.95, 0.92, 0], 0.05); G.grass.quad([s.x0 + 0.1, s.y1 + 0.004, s.z1 - 0.1], [s.x1 - 0.1, s.y1 + 0.004, s.z1 - 0.1], [s.x1 - 0.1, s.y1 + 0.004, s.z0 + 0.1], [s.x0 + 0.1, s.y1 + 0.004, s.z0 + 0.1], [0, 1, 0], [0, 0, 2, 0, 2, 1, 0, 1], [0.8, 1, 0.7, 0]); return; }
    if (L === "nets") { G.cloth.tarp(s.x0 + 0.04, s.z0 + 0.04, s.x1 - 0.04, s.z1 - 0.04, s.y1, 0, [0.42, 0.62, 0.42, 0], id); for (let i = 0; i < 7; i++) G.cloth.lathe(s.x0 + 0.2 + rnd(i, id) * (s.x1 - s.x0 - 0.4), s.z0 + 0.3 + i * (s.z1 - s.z0 - 0.6) / 6, [[0, s.y1 - 0.02], [0.1, s.y1 + 0.02], [0.13, s.y1 + 0.1], [0.06, s.y1 + 0.18], [0, s.y1 + 0.19]], 10, [1.9, 0.75, 0.3, 0]); return; }
    if (L === "grate") { box(G.metal, STEEL); const X = s.x1 - s.x0 > s.z1 - s.z0, n = Math.round((X ? s.x1 - s.x0 : s.z1 - s.z0) / 1.5); for (let i = 0; i <= n; i++) { const a = (X ? s.x0 : s.z0) + (X ? s.x1 - s.x0 : s.z1 - s.z0) * i / n; if (X) G.iron.box(F0, a - 0.05, a + 0.05, s.y0 - 0.16, s.y0, s.z0, s.z1); else G.iron.box(F0, s.x0, s.x1, s.y0 - 0.16, s.y0, a - 0.05, a + 0.05); } return; }
    if (L === "pump") return this.pump(s); if (L === "motor") return this.motor(s); if (L === "boat") return this.boat(s);
    if (L === "rooflight") { G.glass.quad([s.x0, s.y0, s.z0], [s.x1, s.y0, s.z0], [s.x1, s.y0, s.z1], [s.x0, s.y0, s.z1], [0, -1, 0], [0, 0, 1, 0, 1, 1, 0, 1]); for (let z = s.z0; z <= s.z1; z += 1.16) G.iron.box(F0, s.x0, s.x1, s.y0 - 0.12, s.y1 + 0.02, z - 0.03, z + 0.03); for (let x = s.x0; x <= s.x1 + 0.01; x += 1.25) G.iron.box(F0, x - 0.03, x + 0.03, s.y0 - 0.08, s.y1 + 0.02, s.z0, s.z1); return; }
    if (L === "klinker") { G.klinker.quad([s.x0, s.y1, s.z1], [s.x1, s.y1, s.z1], [s.x1, s.y1, s.z0], [s.x0, s.y1, s.z0], [0, 1, 0], [s.x0, -s.z1, s.x1, -s.z1, s.x1, -s.z0, s.x0, -s.z0], [1, 0.98, 0.95, this.c.look.sand]); G.concrete.box(F0, s.x0, s.x1, s.y0, s.y1 - 0.02, s.z0, s.z1, [0.8, 0.82, 0.78, 0]); return; }
    box(L === "seawall" || s.mat === "concrete" ? G.concrete : s.mat === "metal" ? G.metal : s.mat === "wood" ? G.planks : G.brick, [1, 1, 0.98, 0], L === "seawall" ? 0.06 : 0);
  }
  /** Plinth around a house. */
  protected ring(s: Solid, h: number, g: Geo, t: Tint) { g.box(F0, s.x0 - 0.05, s.x1 + 0.05, 0, h, s.z0 - 0.05, s.z1 + 0.05, t, 0.02); }
  protected joists(s: Solid) { const X = s.x1 - s.x0 < s.z1 - s.z0, a0 = X ? s.z0 : s.x0, a1 = X ? s.z1 : s.x1, n = Math.max(1, Math.round((a1 - a0) / 1.3)); for (let i = 0; i <= n; i++) { const a = Math.min(a1 - 0.16, a0 + (a1 - a0) * i / n); if (X) this.G.beams.box(F0, s.x0, s.x1, s.y0, s.y0 + 0.13, a, a + 0.16, [0.8, 0.68, 0.54, 0], 0, true, i); else this.G.beams.box(F0, a, a + 0.16, s.y0, s.y0 + 0.13, s.z0, s.z1, [0.8, 0.68, 0.54, 0], 0, false, i); } }

  protected crates(s: Solid, id: number) {
    const { G } = this, W = s.x1 - s.x0, D = s.z1 - s.z0, H = s.y1 - s.y0;
    if (rnd(id) < 0.3 && H < 1.6 && W >= 1.5) { G.planks.box(F0, s.x0 + 0.03, s.x1 - 0.03, s.y0, s.y0 + 0.13, s.z0 + 0.03, s.z1 - 0.03, [0.85, 0.78, 0.68, 0]); G.cloth.tarp(s.x0 + 0.04, s.z0 + 0.04, s.x1 - 0.04, s.z1 - 0.04, s.y1, s.y0 + 0.14, [[0.42, 0.56, 0.42, 0], [0.4, 0.52, 0.62, 0], [0.86, 0.78, 0.6, 0]][Math.floor(rnd(id, 5) * 3)] as Tint, id); return; }
    const layers = H > 1.7 ? 2 : 1, u = H / layers, nx = Math.max(1, Math.round(W / Math.max(1, u))), nz = Math.max(1, Math.round(D / Math.max(1, u))); for (let l = 0; l < layers; l++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) crate(G.planks, F0, s.x0 + i * W / nx + 0.01, s.x0 + (i + 1) * W / nx - 0.01, s.y0 + l * u, s.y0 + (l + 1) * u - 0.004, s.z0 + j * D / nz + 0.01, s.z0 + (j + 1) * D / nz - 0.01, id + i * 3 + j * 11 + l * 5);
  }
  protected rail(s: Solid, L: string) {
    const { G } = this, X = s.x1 - s.x0 > s.z1 - s.z0, a0 = X ? s.x0 : s.z0, a1 = X ? s.x1 : s.z1, c = X ? (s.z0 + s.z1) / 2 : (s.x0 + s.x1) / 2, P = (a: number, y: number): V3 => X ? [a, y, c] : [c, y, a]; let lo = s.y0, hi = s.y0;
    if (L === "sloperail") { const e = 0.02, t = (a: number) => { const p = P(a, 0); let b = s.y0; for (const q of this.w.bodies(Math.floor(X ? p[0] : p[0] - 0.1), Math.floor(X ? p[2] - 0.1 : p[2]))) if (q.rise) b = topOf(q, X ? p[0] : p[0] - 0.1, X ? p[2] - 0.1 : p[2]); for (const q of this.w.bodies(Math.floor(X ? p[0] : p[0] + 0.1), Math.floor(X ? p[2] + 0.1 : p[2]))) if (q.rise) b = topOf(q, X ? p[0] : p[0] + 0.1, X ? p[2] + 0.1 : p[2]); return b; }; lo = t(a0 + e); hi = t(a1 - e); }
    const n = L === "sloperail" ? 1 : Math.max(1, Math.round((a1 - a0) / 1.5)), y = (a: number) => lo + (hi - lo) * (a - a0) / (a1 - a0); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; G.iron.tube([P(a, y(a)), P(a, y(a) + 1.0)], 0.028, 6); } for (const h of [0.4, 0.7, 1.0]) G.iron.tube([P(a0, lo + h), P(a1, hi + h)], h === 1 ? 0.03 : 0.014, 6);
  }

  // ---------- slopes: roofs, stairs, ramps ----------
  protected slope(s: Solid, L: string) {
    const { G } = this, r = s.rise!, X = r.ax === "x", lo = X ? s.x0 : s.z0, hi = X ? s.x1 : s.z1, l0 = X ? s.z0 : s.x0, l1 = X ? s.z1 : s.x1, P = (v: number, y: number, l: number): V3 => X ? [v, y, l] : [l, y, v], len = Math.hypot(hi - lo, r.b - r.a), k = (r.b - r.a) / (hi - lo), nl = Math.hypot(1, k), N: V3 = X ? [-k / nl, 1 / nl, 0] : [0, 1 / nl, -k / nl];
    const top = (g: Geo, t: Tint, lift = 0) => { const a = P(lo, r.a + lift, l0), b = P(hi, r.b + lift, l0), c = P(hi, r.b + lift, l1), d = P(lo, r.a + lift, l1), uv = [l0, 0, l0, len, l1, len, l1, 0]; if (X) g.quad(d, c, b, a, N, [uv[6], uv[7], uv[4], uv[5], uv[2], uv[3], uv[0], uv[1]], t); else g.quad(a, b, c, d, N, uv, t); };
    const tri = (g: Geo, t: Tint, l: number, sg: number, inset = 0) => { const y = s.y0, H = Math.max(r.a, r.b), v1 = r.a > r.b ? lo : hi, v0 = r.a > r.b ? hi : lo, n: V3 = X ? [0, 0, sg] : [sg, 0, 0], ll = l - sg * inset, q: V3[] = [P(v0, y, ll), P(v1, y, ll), P(v1, H, ll)], i = q.map((p) => g.vert(p, n, X ? p[0] : p[2], p[1], t)), e = new THREE.Vector3().subVectors(new THREE.Vector3(...q[1]), new THREE.Vector3(...q[0])).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...q[2]), new THREE.Vector3(...q[0]))); if (e.dot(new THREE.Vector3(...n)) < 0) g.idx.push(i[0], i[2], i[1]); else g.idx.push(...i); };
    if (L === "dike") { top(G.grass, [1, 1, 1, 0]); return; }
    if (L === "klinkerramp") { top(G.klinker, [0.85, 0.85, 0.8, 0.25]); return; }
    if (L.endsWith("stairs")) {
      const n = Math.max(2, Math.round(Math.abs(r.b - r.a) / 0.185)), g = L === "steelstairs" ? G.metal : L === "woodstairs" ? G.planks : G.concrete, t: Tint = L === "steelstairs" ? STEEL : L === "woodstairs" ? [0.95, 0.85, 0.72, 0] : [0.9, 0.9, 0.86, 0], base = L === "stonestairs" ? Math.min(r.a, r.b) - 0.2 : s.y0;
      for (let i = 0; i < n; i++) { const a = lo + (hi - lo) * i / n, b = lo + (hi - lo) * (i + 1) / n, y = r.a + (r.b - r.a) * (i + 0.5) / n, up = r.b > r.a ? -0.03 : 0.03; const x = [X ? a : l0, X ? b : l1, X ? l0 : a, X ? l1 : b]; g.box(F0, x[0], x[1], Math.min(base, y - 0.1), y - 0.04, x[2], x[3], shade(t, 0.72 + rnd(i, s.x0) * 0.08)); g.box(F0, x[0] + (X ? Math.min(0, up) : 0), x[1] + (X ? Math.max(0, up) : 0), y - 0.04, y, x[2] + (X ? 0 : Math.min(0, up)), x[3] + (X ? 0 : Math.max(0, up)), t, 0.006, !X, i); } return;
    }
    // roof: covering, thick eave, boarded underside, gable wall and barge boards
    const straw = L === "thatch", g = straw ? G.thatch : G.roof, t: Tint = straw ? [0.94 + rnd(s.x0, s.z0) * 0.14, 0.92, 0.86, 0] : [0.95, 0.86, 0.8, 0], low = r.a < r.b ? lo : hi, high = r.a < r.b ? hi : lo, yl = Math.min(r.a, r.b), yh = Math.max(r.a, r.b), th = straw ? 0.32 : 0.1, out = r.a < r.b ? -1 : 1;
    top(g, t); const eave = X ? wallFrame(true, low, out) : wallFrame(false, low, out), flip = X ? out > 0 : out < 0, e0 = flip ? -l1 : l0, e1 = flip ? -l0 : l1; g.face(eave, e0, e1, yl - th, yl, 0, shade(t, 0.7)); g.quad(eave.p(e0, yl - th, -0.4), eave.p(e1, yl - th, -0.4), eave.p(e1, yl - th, 0), eave.p(e0, yl - th, 0), [0, -1, 0], [0, 0, 1, 0, 1, 0.4, 0, 0.4], shade(t, 0.5));
    const uy = s.y0; G.boards.quad(P(lo, uy, X ? l0 : l0), X ? P(hi, uy, l0) : P(lo, uy, l1), P(hi, uy, l1), X ? P(lo, uy, l1) : P(hi, uy, l0), [0, -1, 0], X ? [l0, lo, l0, hi, l1, hi, l1, lo] : [lo, l0, lo, l1, hi, l1, hi, l0], [0.8, 0.7, 0.58, 0]);
    const house = this.under(s); const wall = house ? house : { geo: "brick" as const, tint: [1, 0.96, 0.92, 0] as Tint }; for (const [l, sg] of [[l0, -1], [l1, 1]] as const) { tri(G[wall.geo], wall.tint, l, sg, straw ? 0.42 : 0.1); const a = P(low, yl - th * 0.5, l), b = P(high, yh - th * 0.5, l); if (straw) G.thatch.beam(a, b, 0.36, th, shade(t, 0.78)); else G.paint.beam(a, b, 0.05, 0.2, PAINT); }
    if (straw && yh - yl > 1.2) { const d = 0.3; G.beams.beam(P(high + out * d * 0.6, yh + 0.02, l0 - 0.05), P(high + out * d * 0.6, yh + 0.02, l1 + 0.05), d * 1.7, 0.2, [0.55, 0.42, 0.34, 0]); } // heather along the ridge
  }
  /** Masonry of the house a roof sits on. */
  protected under(s: Solid) { const x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2; for (const q of this.w.m.solids!) if (!q.rise && q.look && (q.look.startsWith("house") || WALLS[q.look]) && Math.abs(q.y1 - s.y0) < 0.06 && x > q.x0 - 1 && x < q.x1 + 1 && z > q.z0 - 1 && z < q.z1 + 1) return q.look.startsWith("house") ? STYLE[Number(q.look[5]) & 3] : WALLS[q.look]; return s.look === "thatch" ? WALLS.lockhouse : null; }

  // ---------- windows and doors ----------
  protected frameOf(x: boolean, at: number, dir: number, a: number, b: number): [Frame, number, number] { const flip = x ? dir > 0 : dir < 0; return [wallFrame(x, at, dir), flip ? -b : a, flip ? -a : b]; }
  /** Frame in a real opening. High ones get glazing bars, those people look and shoot through stay clear. */
  protected opening(o: Opening) {
    const { G } = this, h = o.t / 2, door = o.y0 < 0.05 || (o.y1 - o.y0 > 2 && o.y0 > 2.5), wood: Tint = o.look === "hall" ? [0.10, 0.24, 0.17, 0] : PAINT, big = o.to - o.from > 2.6;
    for (const dir of [-1, 1]) {
      const [f, a, b] = this.frameOf(o.x, o.at + dir * h, dir, o.from, o.to), q = WALLS[o.look]; if (!q) { for (const [p, r] of [[a - 0.1, a], [b, b + 0.1]]) G.paint.box(f, p, r, o.y0, o.y1 + 0.1, -0.02, 0.03, shade(wood, 0.8)); G.paint.box(f, a, b, o.y1, o.y1 + 0.1, -0.02, 0.03, shade(wood, 0.8), 0, true); continue; }
      const g = G[q.geo]; for (let i = 0, n = Math.max(3, Math.round((b - a + 0.5) / 0.115)); i < n; i++) { const s = a - 0.25 + (b - a + 0.5) * i / n, k = 0.8 + rnd(i, a, o.at) * 0.35; g.box(f, s + 0.006, s + (b - a + 0.5) / n - 0.006, o.y1, o.y1 + 0.27, -0.03, 0.025, [q.tint[0] * k, q.tint[1] * k, q.tint[2] * k, 0], 0, true, s * 7); } // soldier course over the opening
      if (!door) G.stone.box(f, a - 0.1, b + 0.1, o.y0 - 0.09, o.y0 + 0.004, -0.05, 0.1, [1.1, 1.08, 1.02, 0], 0.012, true);
      for (const [p, r] of [[a, a + 0.07], [b - 0.07, b]]) G.paint.box(f, p, r, o.y0, o.y1, -0.12, -0.03, wood); G.paint.box(f, a, b, o.y1 - 0.08, o.y1, -0.12, -0.03, wood, 0, true); if (!door) G.paint.box(f, a, b, o.y0, o.y0 + 0.05, -0.12, -0.03, wood, 0, true);
    }
    if (o.look === "hall" && o.y0 > 4) { const [f, a, b] = this.frameOf(o.x, o.at, 1, o.from, o.to); for (let i = 1; i < 4; i++) { const s = a + (b - a) * i / 4; G.iron.box(f, s - 0.015, s + 0.015, o.y0, o.y1, -0.015, 0.015); } for (let i = 1; i < 3; i++) { const y = o.y0 + (o.y1 - o.y0) * i / 3; G.iron.box(f, a, b, y - 0.015, y + 0.015, -0.015, 0.015); } }
    if (door && big && o.y0 < 0.05 && o.look !== "lockhouse") for (const e of [o.from, o.to]) { // gate leaves folded back against the wall outside
      const dir = this.w.site(o.x ? o.at + 1 : e, o.x ? e : o.at + 1, 0) || o.look === "hall" ? (o.at > 20 && o.x ? 1 : o.at > 20 ? 1 : -1) : 1, [f, a, b] = this.frameOf(o.x, o.at + dir * h, dir, e === o.from ? o.from - 1.15 : o.to, e === o.from ? o.from : o.to + 1.15); for (let s = a; s < b - 0.02; s += 0.19) G.paint.box(f, s + 0.004, Math.min(b, s + 0.186), 0.06, o.y1 - 0.12, 0.03, 0.09, shade(GREEN, 0.9 + rnd(s, e) * 0.35), 0.006, false, s * 5); for (const y of [0.4, o.y1 - 0.6]) G.iron.box(f, a, b, y, y + 0.07, 0.09, 0.105);
    }
  }
  /** Painted windows and doors on the houses nobody can enter, only where somebody can stand in front of them. */
  protected facades(h: Solid) {
    const { G } = this, st = STYLE[Number(h.look![5]) & 3], y0 = Math.max(0, h.y0); if (h.y1 - y0 < 2.4 && y0 < 1) return;
    for (const [x, at, dir, a, b] of [[true, h.x1, 1, h.z0, h.z1], [true, h.x0, -1, h.z0, h.z1], [false, h.z1, 1, h.x0, h.x1], [false, h.z0, -1, h.x0, h.x1]] as const) {
      const L = b - a, n = Math.floor(L / 2.5); if (n < 1) continue; let door = false; const id = at * 7.3 + a;
      for (let i = 0; i < n; i++) {
        const c = a + (i + 0.5) * L / n, free = (e: number, y = 0) => { const X = x ? at + dir * 0.5 : c + e, Z = x ? c + e : at + dir * 0.5; return y > 1 ? !this.w.inside(X, y, Z) : this.open(X, Z); }, r = rnd(id, i); const [f, s] = (([q, p]) => [q, p] as const)(this.frameOf(x, at, dir, c, c));
        if (y0 > 1) { if (free(0, y0 + 1.5)) this.pane(f, s, y0 + 0.9, 1, 1.25, r, st.door); continue; }
        if (!free(-0.8) || !free(0.8) || !free(0)) continue;
        if (!door && (r < 0.45 || i === n - 1) && L > 4) { door = true; this.klon(f, s, st.door, G[st.geo], st.tint, r); } else this.pane(f, s, 0.95, r < 0.5 ? 1.0 : 1.3, 1.25, r, st.door);
      }
    }
  }
  protected pane(f: Frame, s: number, y: number, w: number, h: number, r: number, shut: Tint) {
    const { G } = this, a = s - w / 2, b = s + w / 2; G.glass.face(f, a, b, y, y + h, 0.012); G.stone.box(f, a - 0.12, b + 0.12, y - 0.1, y, 0, 0.12, [1.1, 1.08, 1.02, 0], 0.012, true, s);
    for (const [p, q] of [[a - 0.06, a + 0.05], [b - 0.05, b + 0.06], [s - 0.035, s + 0.035]]) G.paint.thin(f, p, q, y, y + h, 0, 0.055, PAINT, 0.006); for (const [p, q] of [[0, 0.06], [h * 0.64, h * 0.64 + 0.05], [h - 0.07, h]]) G.paint.thin(f, a, b, y + p, y + q, 0, 0.05, PAINT, 0.006, true); for (const p of [0.25, 0.75]) G.paint.thin(f, a + w * p - 0.012, a + w * p + 0.012, y, y + h, 0, 0.03, PAINT); G.paint.thin(f, a, b, y + h * 0.33 - 0.012, y + h * 0.33 + 0.012, 0, 0.03, PAINT, 0, true);
    if (r > 0.55) for (const q of [-1, 1]) { const x0 = q < 0 ? a - 0.1 - w * 0.5 : b + 0.1, x1 = x0 + w * 0.5; G.paint.thin(f, x0, x1, y, y + h, 0, 0.035, shut); for (const k of [0.12, 0.8]) G.paint.thin(f, x0, x1, y + h * k, y + h * k + 0.09, 0.03, 0.055, shade(shut, 0.85), 0, true); }
  }
  /** „Klöntür": the two-part door of the north, painted, with a fanlight. */
  protected klon(f: Frame, s: number, t: Tint, g: Geo, wall: Tint, r: number) {
    const { G } = this, w = 0.56; for (const [y0, y1] of [[0.06, 0.98], [1.02, 2.0]]) { G.paint.thin(f, s - w, s + w, y0, y1, 0, 0.05, t, 0.008); for (const q of [-1, 1]) G.paint.thin(f, s + (q < 0 ? -w + 0.09 : 0.05), s + (q < 0 ? -0.05 : w - 0.09), y0 + 0.1, y1 - 0.1, 0.045, 0.07, shade(t, 1.25), 0.015); }
    G.glass.face(f, s - w, s + w, 2.05, 2.36, 0.02); for (const q of [-0.28, 0, 0.28]) G.paint.thin(f, s + q - 0.015, s + q + 0.015, 2.05, 2.36, 0, 0.045, PAINT); for (const [p, q] of [[s - w - 0.12, s - w], [s + w, s + w + 0.12]]) G.paint.thin(f, p, q, 0, 2.44, 0, 0.09, PAINT, 0.01); G.paint.thin(f, s - w - 0.16, s + w + 0.16, 2.36, 2.48, 0, 0.12, PAINT, 0.012, true);
    G.stone.box(f, s - 0.8, s + 0.8, 0, 0.07, 0, 0.42, [0.95, 0.93, 0.88, 0], 0.015, true, r * 5); G.iron.tube([f.p(s + 0.42, 1.12, 0.05), f.p(s + 0.42, 1.12, 0.1), f.p(s + 0.3, 1.12, 0.1)], 0.011, 5); void g; void wall;
  }

  // ---------- things ----------
  protected pump(s: Solid) {
    const { G } = this, x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2, r = (s.x1 - s.x0) / 2, t: Tint = [0.62, 1.1, 0.95, 0], H = s.y1; G.concrete.box(F0, s.x0, s.x1, 0, 0.22, s.z0, s.z1, [1, 1, 0.97, 0], 0.03);
    G.metal.lathe(x, z, [[r * 0.96, 0.22], [r * 0.96, 0.34], [r * 0.82, 0.36], [r * 0.82, 1.45], [r * 0.96, 1.47], [r * 0.96, 1.6], [r * 0.62, 1.62], [r * 0.5, 1.9], [r * 0.5, H], [0, H]], 28, t);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; G.iron.lathe(x + Math.cos(a) * r * 0.89, z + Math.sin(a) * r * 0.89, [[0.035, 1.6], [0.035, 1.66], [0, 1.67]], 6); } G.metal.tube([[x, 0.9, z + r * 0.8], [x, 0.9, z + r * 0.99]], 0.3, 16, shade(t, 0.8)); G.iron.tube([[x - r * 0.75, 1.1, z], [x - r * 0.97, 1.1, z]], 0.04, 6);
    const p: V3[] = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283; p.push([x - r * 0.97, 1.1 + Math.sin(a) * 0.24, z + Math.cos(a) * 0.24]); } G.iron.tube(p, 0.022, 6);
  }
  protected motor(s: Solid) { const { G } = this, z = (s.z0 + s.z1) / 2, r = 0.42, drum = (x0: number, x1: number, q: number, t: Tint) => { G.metal.tube([[x0, 0.24 + r, z], [x1, 0.24 + r, z]], q, 20, t); for (const [x, d] of [[x0, -1], [x1, 1]]) { const c = G.metal.vert([x, 0.24 + r, z], [d, 0, 0], 0, 0, t), a = []; for (let i = 0; i <= 20; i++) { const w = i / 20 * Math.PI * 2; a.push(G.metal.vert([x, 0.24 + r + Math.sin(w) * q, z + Math.cos(w) * q], [d, 0, 0], Math.cos(w), Math.sin(w), t)); } for (let i = 0; i < 20; i++) G.metal.idx.push(...(d < 0 ? [c, a[i], a[i + 1]] : [c, a[i + 1], a[i]])); } }; G.concrete.box(F0, s.x0, s.x1, 0, 0.24, s.z0, s.z1, [1, 1, 0.97, 0], 0.03); drum(s.x0 + 0.12, s.x1 - 0.12, r - 0.03, [0.62, 1.1, 0.95, 0]); for (let x = s.x0 + 0.2; x < s.x1 - 0.15; x += 0.1) drum(x, x + 0.03, r, [0.5, 0.9, 0.78, 0]); G.iron.tube([[s.x0 - 0.12, 0.24 + r, z], [s.x1 + 0.12, 0.24 + r, z]], 0.06, 10); G.metal.box(F0, s.x0 + 0.4, s.x0 + 0.8, 0.24 + r * 1.8, s.y1, z - 0.2, z + 0.2, STEEL, 0.02); }
  /** Fishing boat on blocks: hull from cross sections that fill the solid. */
  protected boat(s: Solid) {
    const { G } = this, cx = (s.x0 + s.x1) / 2, W = (s.x1 - s.x0) / 2, L = s.z1 - s.z0, n = 14, base = 0.42, H = s.y1, sec = (t: number): V3[] => { const w = W * Math.min(1, Math.pow(Math.sin(Math.PI * (0.10 + t * 0.86)), 0.55) * 1.04), k = base + Math.pow(Math.abs(t - 0.45) * 2, 3) * 0.55, top = H - 0.42 + Math.pow(Math.abs(t - 0.42) * 1.72, 2) * 0.42, z = s.z0 + L * t; return [[cx, k, z], [cx + w * 0.45, k + 0.12, z], [cx + w * 0.86, k + 0.6, z], [cx + w, (k + top) / 2 + 0.3, z], [cx + w * 0.97, top, z]]; };
    for (const sg of [-1, 1]) for (let i = 0; i < n; i++) { const a = sec(i / n), b = sec((i + 1) / n); for (let j = 0; j < 4; j++) { const q = [a[j], b[j], b[j + 1], a[j + 1]].map(([x, y, z]): V3 => [cx + (x - cx) * sg, y, z]); if (sg > 0) q.reverse(); const u = new THREE.Vector3(...q[1]).sub(new THREE.Vector3(...q[0])), v = new THREE.Vector3(...q[2]).sub(new THREE.Vector3(...q[0])), m = u.cross(v).normalize(), t: Tint = j < 2 ? [0.42, 0.07, 0.05, 0] : j === 3 ? PAINT : BLUE; G.paint.quad(q[0], q[1], q[2], q[3], [m.x, m.y, m.z], [q[0][1], q[0][2], q[1][1], q[1][2], q[2][1], q[2][2], q[3][1], q[3][2]], t); } }
    for (let i = 0; i < n; i++) { const a = sec(i / n)[4], b = sec((i + 1) / n)[4]; G.planks.quad([2 * cx - a[0], a[1] - 0.18, a[2]], [2 * cx - b[0], b[1] - 0.18, b[2]], [b[0], b[1] - 0.18, b[2]], [a[0], a[1] - 0.18, a[2]], [0, 1, 0], [0, a[2], 0, b[2], 2 * W, b[2], 2 * W, a[2]], [1.2, 1.05, 0.85, 0]); for (const sg of [-1, 1]) G.boards.beam([cx + (a[0] - cx) * sg, a[1], a[2]], [cx + (b[0] - cx) * sg, b[1], b[2]], 0.1, 0.06, [0.9, 0.72, 0.5, 0]); }
    for (const z of [s.z0 + L * 0.22, s.z0 + L * 0.5, s.z0 + L * 0.78]) { G.beams.box(F0, cx - 0.75, cx + 0.75, 0, 0.24, z - 0.15, z + 0.15, TAR, 0.02, true, z); G.beams.box(F0, cx - 0.35, cx + 0.35, 0.24, 0.46, z - 0.13, z + 0.13, [0.8, 0.68, 0.54, 0], 0.02, true, z + 2); for (const q of [-1, 1]) G.beams.beam([cx + q * W * 0.95, 0, z], [cx + q * W * 0.72, 1.15, z], 0.14, 0.14, [0.8, 0.68, 0.54, 0], z); }
    G.paint.box(F0, cx - 0.7, cx + 0.7, H - 0.6, H + 0.75, s.z0 + L * 0.58, s.z0 + L * 0.82, PAINT, 0.02); G.paint.box(F0, cx - 0.8, cx + 0.8, H + 0.75, H + 0.83, s.z0 + L * 0.56, s.z0 + L * 0.84, BLUE, 0.01, true); G.glass.face(wallFrame(false, s.z0 + L * 0.58, -1), -cx - 0.55, -cx + 0.55, H + 0.1, H + 0.6, 0.01);
  }

  // ---------- edges, signs, surroundings ----------
  protected edges() { // coping stones where the ground drops, bollards on the quay
    const { w, G } = this, W = w.w, y = (x: number, z: number) => w.cell(x + 0.5, z + 0.5).top; for (let z = 1; z < w.d - 1; z++) for (let x = 1; x < W - 1; x++) { if (y(x, z) !== 0) continue; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (y(x + dx, z + dz) < -1 && !w.inside(x + 0.5, 0.2, z + 0.5) && w.top(x + dx * 0.6 + 0.5, z + dz * 0.6 + 0.5, 0.1) < -0.4) { const a = dx > 0 ? x + 0.66 : x, b = dx < 0 ? x + 0.34 : x + 1, c = dz > 0 ? z + 0.66 : z, d = dz < 0 ? z + 0.34 : z + 1; G.stone.box(F0, a + 0.004, b - 0.004, -0.2, 0.045, c + 0.004, d - 0.004, shade([1.05, 1.03, 0.98, 0], 0.82 + rnd(x, z) * 0.25), 0.02, dx !== 0, rnd(x, z, 1) * 4); } }
    const b = this.c.look.bollards; for (let z = b.z0; z < b.z1; z += b.step) { G.iron.lathe(b.x, z, [[0.2, 0], [0.16, 0.08], [0.13, 0.36], [0.2, 0.46], [0.2, 0.54], [0.12, 0.6], [0, 0.61]], 16); }
    for (const l of w.m.ladders) { const f = frameAt(l.x, l.base ?? 0, l.z, 0), v = w.ladderWall(l), g = v.x < 0 ? frameAt(l.x, l.base ?? 0, l.z + 1, Math.PI / 2) : v.x > 0 ? frameAt(l.x + 1, l.base ?? 0, l.z, -Math.PI / 2) : v.z > 0 ? frameAt(l.x + 1, l.base ?? 0, l.z + 1, Math.PI) : f; for (const s of [0.2, 0.8]) G.iron.box(g, s - 0.025, s + 0.025, 0, l.top + 0.9, 0.04, 0.09); for (let h = 0.3; h < l.top + 0.8; h += 0.3) G.iron.box(g, 0.2, 0.8, h, h + 0.03, 0.05, 0.08); }
  }
  protected lamp(x: number, z: number, ry: number) { this.c.stamps.add("lantern", x + Math.sin(ry) * 0.42, 3.4, z + Math.cos(ry) * 0.42, ry, 0.72); }
  protected signs() {
    const { look, pictures } = this.c, { G } = this;
    for (const [t, x, z, ry, y = 3.06] of look.signs) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.575), new THREE.MeshStandardMaterial({ map: plate(t), roughness: 0.35 })); m.position.set(x + Math.sin(ry) * 0.05, y, z + Math.cos(ry) * 0.05); m.rotation.y = ry; pictures.push(m); G.metal.box(frameAt(x, y, z, ry), -1.17, 1.17, -0.31, 0.31, 0, 0.045, [1.2, 1.1, 1, 0]); }
    // zone the hostages are brought to: broad green line on the ground and a cross
    for (const s of this.w.m.safe ?? []) { const c: Tint = [0.08, 0.62, 0.30, 0], y = 0.014, line = (a: number, b: number, e: number, f: number) => G.paint.quad([a, y, f], [b, y, f], [b, y, e], [a, y, e], [0, 1, 0], [a, -f, b, -f, b, -e, a, -e], c), mx = (s.x0 + s.x1) / 2, mz = (s.z0 + s.z1) / 2; line(s.x0, s.x1, s.z0, s.z0 + 0.22); line(s.x0, s.x1, s.z1 - 0.22, s.z1); line(s.x0, s.x0 + 0.22, s.z0, s.z1); line(s.x1 - 0.22, s.x1, s.z0, s.z1); line(mx - 1.2, mx + 1.2, mz - 0.4, mz + 0.4); line(mx - 0.4, mx + 0.4, mz - 1.2, mz - 0.4); line(mx - 0.4, mx + 0.4, mz + 0.4, mz + 1.2); }
    for (const [x, z, ry] of look.lamps) this.lamp(x, z, ry);
    for (const s of this.w.m.sites) { const mat = new THREE.MeshStandardMaterial({ map: spray(s.id), transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3 }), floor = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), mat); floor.rotation.x = -Math.PI / 2; floor.rotation.z = Math.PI; floor.position.set(s.center.x, (s.y ?? 0) + 0.012, s.center.z); pictures.push(floor); for (const [id, x, z, ry, y = 0] of look.marks ?? []) if (id === s.id) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), mat); m.position.set(x + Math.sin(ry) * 0.02, y + 2.1, z + Math.cos(ry) * 0.02); m.rotation.y = ry; pictures.push(m); } }
  }
  /** Beyond the playground: marsh, more farmhouses, church, mill and lighthouse. */
  protected around() {
    const { G, w } = this, W = w.w, D = w.d, y = -0.32; for (const [x0, z0, x1, z1] of [[-6, -260, W + 260, 1], [W - 1, 1, W + 260, D - 1], [-6, D + 3, W + 260, D + 260]]) for (let x = x0; x < x1; x += 40) for (let z = z0; z < z1; z += 40) { const a = Math.min(x1, x + 40), b = Math.min(z1, z + 40); G.grass.quad([x, y, b], [a, y, b], [a, y, z], [x, y, z], [0, 1, 0], [x, -b, a, -b, a, -z, x, -z], [0.95, 1, 0.9, 0]); }
    const farm = (x: number, z: number, L: number, B: number, along: boolean, i: number) => { const st = STYLE[i & 3], h = 3 + rnd(i) * 0.6, r = B * 0.55, hw = (along ? L : B) / 2, hd = (along ? B : L) / 2; G[st.geo].box(F0, x - hw, x + hw, y, h, z - hd, z + hd, st.tint); const s = { x0: x - hw - 0.5, x1: x + hw + 0.5, z0: z - hd - 0.5, z1: z + hd + 0.5 }, m = along ? z : x; for (const q of [0, 1]) this.slope({ x0: along || !q ? s.x0 : m, x1: along || q ? s.x1 : m, z0: along ? (q ? m : s.z0) : s.z0, z1: along ? (q ? s.z1 : m) : s.z1, y0: h, y1: h + r, mat: "wood", look: i % 4 === 1 ? "tiles" : "thatch", rise: { ax: along ? "z" : "x", a: q ? h + r : h, b: q ? h : h + r } }, i % 4 === 1 ? "tiles" : "thatch"); G.brick.box(F0, x - 0.4, x + 0.4, h + r - 1, h + r + 1, z - 0.4, z + 0.4, st.tint); };
    let i = 0; for (let x = 8; x < W + 20; x += 19 + rnd(i) * 9) farm(x, -11 - rnd(i, 2) * 16, 13 + rnd(i, 3) * 5, 8, rnd(i, 4) < 0.7, i++); for (let z = 6; z < D + 10; z += 20 + rnd(i) * 9) farm(W + 11 + rnd(i, 2) * 15, z, 13 + rnd(i, 3) * 5, 8, rnd(i, 4) < 0.3, i++); for (let x = 16; x < W; x += 21 + rnd(i) * 9) farm(x, D + 17 + rnd(i, 2) * 14, 13 + rnd(i, 3) * 4, 8, true, i++);
    for (const [x, z, h, k] of this.c.look.towers) k === "bell" ? this.church(x, z, h) : this.light(x, z, h);
  }
  protected church(x: number, z: number, h: number) { const { G } = this, a = 2.6, t: Tint = [1.05, 0.96, 0.9, 0]; G.brick.box(F0, x - a, x + a, -0.3, h, z - a, z + a, t); for (let k = 0; k < 4; k++) { const f = frameAt(x + Math.sin(k * Math.PI / 2) * a, 0, z + Math.cos(k * Math.PI / 2) * a, k * Math.PI / 2); for (const s of [-0.8, 0.8]) { G.iron.face(f, s - 0.4, s + 0.4, h - 3.4, h - 1.6, 0.02); G.iron.fan(f, s, h - 1.6, 0.4, 0.02, [1, 1, 1, 0]); } const c = G.roof.vert([x, h + 11, z], f.n(0, 0.2, 0.98), 0, 11, [0.5, 0.62, 0.66, 0]); G.roof.vert(f.p(-a - 0.3, h, 0.3), f.n(0, 0.2, 0.98), -a, 0, [0.5, 0.62, 0.66, 0]); G.roof.vert(f.p(a + 0.3, h, 0.3), f.n(0, 0.2, 0.98), a, 0, [0.5, 0.62, 0.66, 0]); G.roof.idx.push(c, c + 1, c + 2); } G.iron.tube([[x, h + 11, z], [x, h + 12.6, z]], 0.06, 6); }
  protected light(x: number, z: number, h: number) { const { G } = this, r = (k: number) => 2.7 - k * 0.9, n = 6; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; G.concrete.lathe(x, z, [[r(a), h * a], [r(b), h * b]], 28, i % 2 ? [1.55, 1.55, 1.5, 0] : [1.5, 0.3, 0.24, 0]); } G.iron.lathe(x, z, [[r(1), h], [r(1) + 0.7, h + 0.05], [r(1) + 0.7, h + 0.25], [1.2, h + 0.3]], 28); G.glass.lathe(x, z, [[1.2, h + 0.3], [1.2, h + 2.5]], 16); G.metal.lathe(x, z, [[1.55, h + 2.5], [1.3, h + 3.1], [0.5, h + 3.8], [0.1, h + 4.1], [0, h + 4.6]], 20, [1.5, 0.35, 0.28, 0]); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, R = r(1) + 0.62; G.iron.tube([[x + Math.cos(a) * R, h + 0.2, z + Math.sin(a) * R], [x + Math.cos(a) * R, h + 1.2, z + Math.sin(a) * R]], 0.03, 5); } }
}
