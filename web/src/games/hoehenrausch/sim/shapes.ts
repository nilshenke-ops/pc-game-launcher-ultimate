// Collision shapes made in Blender (tools/hoehenrausch) and the queries the climber needs. Pieces only turn around the upright axis.
export interface RawCol { v: number[]; i: number[] }
export class Shape {
  t: Float32Array; n: Float32Array; count: number;
  min = [1e9, 1e9, 1e9]; max = [-1e9, -1e9, -1e9]; r = 0;
  private cells: Uint16Array[] = []; private nx = 1; private nz = 1; private cs = 1;
  private sup: Float32Array | null = null;
  private seen: Uint32Array; private stamp = 0;
  constructor(public name: string, full: RawCol) {
    // triangles without an area have no direction and would break the contact maths
    const i: number[] = []; for (let k = 0; k < full.i.length; k += 3) { const [a, b, c] = [full.i[k] * 3, full.i[k + 1] * 3, full.i[k + 2] * 3], v = full.v, ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2]; if (Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) > 1e-5) i.push(full.i[k], full.i[k + 1], full.i[k + 2]); }
    const raw = { v: full.v, i };
    const m = (this.count = raw.i.length / 3), t = (this.t = new Float32Array(m * 9)), n = (this.n = new Float32Array(m * 3));
    this.seen = new Uint32Array(m);
    for (let k = 0; k < m; k++) {
      for (let c = 0; c < 3; c++) for (let a = 0; a < 3; a++) { const x = raw.v[raw.i[k * 3 + c] * 3 + a]; t[k * 9 + c * 3 + a] = x; if (x < this.min[a]) this.min[a] = x; if (x > this.max[a]) this.max[a] = x; }
      const o = k * 9, ax = t[o + 3] - t[o], ay = t[o + 4] - t[o + 1], az = t[o + 5] - t[o + 2], bx = t[o + 6] - t[o], by = t[o + 7] - t[o + 1], bz = t[o + 8] - t[o + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1; n[k * 3] = x / l; n[k * 3 + 1] = y / l; n[k * 3 + 2] = z / l;
    }
    this.r = Math.max(Math.hypot(this.min[0], this.min[2]), Math.hypot(this.max[0], this.max[2]), Math.hypot(this.min[0], this.max[2]), Math.hypot(this.max[0], this.min[2]));
    const w = this.max[0] - this.min[0], d = this.max[2] - this.min[2], cs = (this.cs = Math.max(w, d) / Math.min(24, Math.max(1, Math.ceil(Math.sqrt(m / 3)))));
    this.nx = Math.floor(w / cs) + 1; this.nz = Math.floor(d / cs) + 1; const L: number[][] = Array.from({ length: this.nx * this.nz }, () => []);
    for (let k = 0; k < m; k++) {
      const o = k * 9, x0 = Math.min(t[o], t[o + 3], t[o + 6]), x1 = Math.max(t[o], t[o + 3], t[o + 6]), z0 = Math.min(t[o + 2], t[o + 5], t[o + 8]), z1 = Math.max(t[o + 2], t[o + 5], t[o + 8]);
      for (let i = this.cx(x0); i <= this.cx(x1); i++) for (let j = this.cz(z0); j <= this.cz(z1); j++) L[i * this.nz + j].push(k);
    }
    this.cells = L.map((l) => Uint16Array.from(l));
  }
  private cx(x: number) { return Math.max(0, Math.min(this.nx - 1, Math.floor((x - this.min[0]) / this.cs))); }
  private cz(z: number) { return Math.max(0, Math.min(this.nz - 1, Math.floor((z - this.min[2]) / this.cs))); }
  /** every triangle near the column (x,z) ± r, once */
  near(x: number, z: number, r: number, f: (k: number) => void) {
    const a = this.cx(x - r), b = this.cx(x + r), c = this.cz(z - r), d = this.cz(z + r), s = ++this.stamp;
    for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) for (const k of this.cells[i * this.nz + j]) if (this.seen[k] !== s) { this.seen[k] = s; f(k); }
  }
  /** highest surface under (x,z) between y1 and y0; returns -Infinity if none. `ny` receives how level it is */
  down(x: number, z: number, y1: number, y0: number, out?: { ny: number }): number {
    let best = -Infinity; const t = this.t, n = this.n;
    if (x < this.min[0] || x > this.max[0] || z < this.min[2] || z > this.max[2]) return best;
    this.near(x, z, 0, (k) => {
      const ny = n[k * 3 + 1]; if (ny < 0.05) return; const o = k * 9, x0 = t[o], z0 = t[o + 2], ax = t[o + 3] - x0, az = t[o + 5] - z0, bx = t[o + 6] - x0, bz = t[o + 8] - z0, det = ax * bz - az * bx;
      if (Math.abs(det) < 1e-9) return; const px = x - x0, pz = z - z0, u = (px * bz - pz * bx) / det, v = (ax * pz - az * px) / det; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) return;
      const y = t[o + 1] + u * (t[o + 4] - t[o + 1]) + v * (t[o + 7] - t[o + 1]); if (y <= y1 && y >= y0 && y > best) { best = y; if (out) out.ny = ny; }
    });
    return best;
  }
  /** how far one can walk from the middle in local direction a (32 steps, metres at scale 1) */
  reach(a: number): number {
    if (!this.sup) {
      this.sup = new Float32Array(32);
      for (let k = 0; k < 32; k++) {
        const c = Math.cos(k * Math.PI / 16), s = Math.sin(k * Math.PI / 16); let d = 0;
        for (let q = 0.1; q < 24; q += 0.08) { const y = this.down(c * q, s * q, 0.6, -0.42); if (y > -9) d = q; else if (q - d > (this.name.startsWith("donut") ? 1 : 0.3)) break; }
        this.sup[k] = d;
      }
    }
    const q = ((a / (Math.PI / 16)) % 32 + 32) % 32, i = Math.floor(q), f = q - i; return this.sup[i] * (1 - f) + this.sup[(i + 1) % 32] * f;
  }
}
export type Shapes = Record<string, Shape>;
export const makeShapes = (raw: Record<string, RawCol>): Shapes => Object.fromEntries(Object.entries(raw).map(([k, r]) => [k, new Shape(k, r)]));
