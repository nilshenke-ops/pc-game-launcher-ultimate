import { FLOOD } from "../sim/env";
import { CELL, CN, HALF, Terrain, cellHeights, cellOf, spillLevels } from "./terrain";
import { sites, type Sites } from "./sites";
/** Everything that is known about the untouched map. Shared by all saves. */
export class Geo {
  readonly sites: Sites = sites(); readonly ground: Float32Array; readonly spill: Float32Array;
  constructor(readonly terrain: Terrain, ground?: Float32Array, spill?: Float32Array) { this.ground = ground ?? cellHeights(terrain); this.spill = spill ?? spillLevels(this.ground, null); }
}
/** Ground and spill levels of one save: the map plus its dikes. */
export class Basins {
  ground: Float32Array; spill: Float32Array; version = 0;
  constructor(readonly geo: Geo) { this.ground = geo.ground.slice(); this.spill = geo.spill.slice(); }
  /** a closed hollow: the sea gets in only over the rim. Natural craters with a very high rim count as open. */
  enclosed(k: number): boolean { return this.spill[k] - this.ground[k] >= 0.25 && this.geo.spill[k] <= 7.5; }
  /** water level in a closed hollow; dikes trap no more than an ordinary flood. drained: 0 full … 1 dry */
  level(k: number, drained = 0): number { const own = this.geo.spill[k], sp = this.spill[k], rest = sp > own + 0.01 ? Math.max(own, Math.min(sp, FLOOD)) : sp; return rest + (Math.min(rest, this.ground[k] - 1.5) - rest) * drained; }
  /** walls: cells with the height of their crown */
  rebuild(walls: Map<number, number>) {
    this.ground.set(this.geo.ground); this.spill.set(this.geo.spill); this.version++;
    if (!walls.size) return;
    let i0 = CN, j0 = CN, i1 = 0, j1 = 0;
    for (const [k, y] of walls) { const i = k % CN, j = (k - i) / CN; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); if (y > this.ground[k]) this.ground[k] = y; }
    const m = 24; i0 = Math.max(0, i0 - m); j0 = Math.max(0, j0 - m); i1 = Math.min(CN - 1, i1 + m); j1 = Math.min(CN - 1, j1 + m);
    const part = spillLevels(this.ground, this.geo.spill, i0, j0, i1, j1), w = i1 - i0 + 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.spill[j * CN + i] = part[(j - j0) * w + i - i0];
  }
  /** connected cells that share one pool */
  pool(x: number, z: number, limit = 9000): number[] {
    const s = cellOf(x, z), lv = this.spill[s]; if (lv - this.ground[s] < 0.25) return [];
    const seen = new Set([s]), q = [s]; for (let n = 0; n < q.length && q.length < limit; n++) { const k = q[n]; for (const m of [k + 1, k - 1, k + CN, k - CN]) if (!seen.has(m) && m >= 0 && m < CN * CN && Math.abs(this.spill[m] - lv) < 0.06 && this.ground[m] < lv - 0.05) { seen.add(m); q.push(m); } }
    return q;
  }
}
export const cellCenter = (k: number): [number, number] => { const i = k % CN; return [(i + 0.5) * CELL - HALF, ((k - i) / CN + 0.5) * CELL - HALF]; };
