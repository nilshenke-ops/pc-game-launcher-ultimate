// Draws „Sturmlauf": every arena with the kit of the map it borrows its look from.
import type { Solid } from "../sim/world";
import type { Plot } from "../sim/map";
import type { Geo, Tint } from "./town";
import { F0, Village } from "./village";
import type { Site } from "./village";
import { Coke } from "./coke";
import { Depot } from "./depot";
import { Ferry } from "./ferry";
import { Frost } from "./frost";
import { Island } from "./island";
import { Quarter } from "./quarter";
import { Resort } from "./resort";
import { Yard } from "./yard";

export function buildStorm(c: Site) { new Storm(c).run(); }
const TEAL: Tint = [0.02, 0.22, 0.24, 0.14], RUST: Tint = [0.42, 0.09, 0.04, 0.14], WHITE: Tint = [0.72, 0.72, 0.68, 0.14];
/** What lies on the ground, by arena. */
type Lay = [string, Tint];
const LAY: Lay[] = [["klinker", [1, 0.98, 0.95, 0.1]], ["grass", [1, 1, 1, 0.12]], ["sand", [1, 1, 1, 0]], ["floor", [0.5, 0.52, 0.54, 0.3]], ["klinker", [0.42, 0.4, 0.4, 0.6]], ["floor", [0.72, 0.7, 0.66, 0.4]], ["snow", [1, 1, 1, 0.62]], ["snow", [1, 1, 1, 0.62]], ["klinker", [0.3, 0.3, 0.32, 0.86]], ["sand", [1, 1, 1, 0]], ["klinker", [0.78, 0.62, 0.52, 0.2]], ["floor", [0.2, 0.34, 0.32, 0.25]], ["grass", [1, 1, 1, 0.12]], ["floor", [0.6, 0.57, 0.54, 0.4]], ["klinker", [1.05, 1, 0.92, 0.05]]];
class Storm extends Village {
  protected override ground() {
    const G = this.G as unknown as Record<string, Geo>;
    this.w.m.plots!.forEach((p, i) => { const [k, t] = LAY[i], r = p.rect; for (let z = r.z0; z < r.z1; z += 7) for (let x = r.x0; x < r.x1; x += 5.5) G[k].quad([x, 0, z + 7], [x + 5.5, 0, z + 7], [x + 5.5, 0, z], [x, 0, z], [0, 1, 0], [x, -z - 7, x + 5.5, -z - 7, x + 5.5, -z, x, -z], t); });
    this.drops();
  }
  private kits = { coke: new Coke(this.c), depot: new Depot(this.c), ferry: new Ferry(this.c), frost: new Frost(this.c), island: new Island(this.c), quarter: new Quarter(this.c), resort: new Resort(this.c), yard: new Yard(this.c) } as unknown as Record<Plot["look"], { solid(s: Solid): void }>;
  private plotAt(x: number, z: number) { return this.w.m.plots!.find((p) => x >= p.rect.x0 - 1.01 && x <= p.rect.x1 + 1.01 && z >= p.rect.z0 - 1.01 && z <= p.rect.z1 + 1.01); }
  protected override solid(s: Solid) { const p = this.plotAt((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2); if (p) this.kits[p.look].solid(s); else super.solid(s); }
  protected override drops() { // band around every tower, painted on the floor it stands on
    super.drops(); const S = this.G.steel;
    for (const p of this.w.m.plots!) { const r = p.tower.rect, y = p.tower.y + 0.012, b = 0.12, t = p.keep === 0 ? TEAL : p.keep === 1 ? RUST : WHITE; for (const [x0, z0, x1, z1] of [[r.x0, r.z0, r.x1, r.z0 + b], [r.x0, r.z1 - b, r.x1, r.z1], [r.x0, r.z0, r.x0 + b, r.z1], [r.x1 - b, r.z0, r.x1, r.z1]]) S.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [x0, z1, x1, z1, x1, z0, x0, z0], t); this.mast(p, r.x0 + 0.3, r.z0 + 0.3); }
  }
  /** Flagpole on a corner of the tower: seen from everywhere in the arena. */
  private mast(p: Plot, x: number, z: number) { const y = p.tower.y; this.G.steel.lathe(x, z, [[0.05, y], [0.035, y + 4.2], [0.07, y + 4.25], [0, y + 4.35]], 10, WHITE); const t: Tint = p.keep === 0 ? [0.08, 0.62, 0.66, 0.14] : p.keep === 1 ? [0.95, 0.24, 0.12, 0.14] : [1, 0.78, 0.14, 0.14]; for (let i = 0; i < 6; i++) { const a = x + 0.04 + i * 0.2, w = Math.sin(i * 1.3) * 0.05; this.G.steel.box(F0, a, a + 0.21, y + 3.45, y + 4.15, z + w - 0.012, z + w + 0.012, t, 0); } }
}
