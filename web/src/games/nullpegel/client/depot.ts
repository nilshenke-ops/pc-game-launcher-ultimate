// Draws „Containerhof" and „Maschinenraum": the parts of the shipyard kit under a colder sky, with painted lanes instead of rails and a sheet-metal customs shed.
import type { Solid } from "../sim/world";
import type { Geo, Tint } from "./town";
import { F0 } from "./village";
import type { Site } from "./village";
import { Yard } from "./yard";

const YELLOW: Tint = [0.62, 0.36, 0.02, 0], WHITE: Tint = [0.6, 0.6, 0.56, 0], SHELL: Tint = [0.30, 0.10, 0.055, 0.3], GREY: Tint = [0.20, 0.23, 0.24, 0];
export function buildDepot(c: Site) { new Depot(c).run(); }
export class Depot extends Yard {
  protected override paint() {
    if (this.w.m.id !== "containerhof") return;
    const { G } = this, q = (x0: number, z0: number, x1: number, z1: number, t: Tint, g: Geo = G.steel, y = 0.008) => g.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [x0, z1, x1, z1, x1, z0, x0, z0], t);
    for (const s of this.w.m.sites) { const { x0, z0, x1, z1 } = s.rect, b = 0.14; for (const r of [[x0, z0, x1, z0 + b], [x0, z1 - b, x1, z1], [x0, z0, x0 + b, z1], [x1 - b, z0, x1, z1]]) q(r[0], r[1], r[2], r[3], YELLOW); }
    for (let z = 31; z < 57; z += 3) q(38.4, z, 38.54, z + 1.6, WHITE); // middle line of the truck lane
    for (const x of [7.9, 9.34]) q(x, 24, x + 0.07, 64, [0.4, 0.4, 0.4, 0], G.metal); // sunken track
    for (let x = 31; x < 41; x += 1) q(x, 58.2, x + 0.5, 59.8, WHITE);
  }
  protected override solid(s: Solid) {
    const S = this.G.steel;
    if (s.look === "depotwall") { S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, SHELL); if (s.y0 < 0.05) this.G.concrete.box(F0, s.x0 - 0.03, s.x1 + 0.03, 0, Math.min(0.45, s.y1), s.z0 - 0.03, s.z1 + 0.03, [0.8, 0.8, 0.78, 0]); return; }
    if (s.look === "depotroof") { S.box(F0, s.x0, s.x1, s.y0, s.y1, s.z0, s.z1, GREY); for (let z = s.z0 + 2; z < s.z1; z += 3.6) S.box(F0, s.x0 + 0.3, s.x1 - 0.3, s.y0 - 0.26, s.y0, z - 0.07, z + 0.07, YELLOW); for (let z = s.z0 + 3.8; z < s.z1 - 2; z += 7.2) for (const x of [s.x0 + (s.x1 - s.x0) * 0.28, s.x0 + (s.x1 - s.x0) * 0.72]) this.G.glow.box(F0, x - 0.7, x + 0.7, s.y0 - 0.1, s.y0 - 0.04, z - 0.1, z + 0.1, [1, 0.94, 0.8, 0]); return; }
    super.solid(s);
  }
}
