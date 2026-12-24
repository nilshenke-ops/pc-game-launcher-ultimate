// The shape of Nereth: one fixed map of 3 x 3 km as a height field. Pure functions, no rendering.
import { clamp, fbm, mix, noise2, ridged, smooth } from "./noise";

export const SIZE = 3000, HALF = 1500, STEP = 2, N = SIZE / STEP + 1;
export const REGIONS = ["bank", "rippen", "salz", "korallen", "hang", "graben", "krone"] as const;
export type Region = (typeof REGIONS)[number];
/** centres of the regions; north is -z */
export const CENTER: [number, number][] = [[0, 640], [-900, 430], [900, 380], [40, -190], [930, -560], [-840, -560], [140, -1130]];

export interface Pad { x: number; z: number; r: number; /** blend width */ b: number; y: number }
export interface Path { pts: [number, number, number][]; w: number; b: number }
export interface Cave { pts: [number, number][]; y: number; w: number; id: number }
/** hand-placed table rocks: they give the cliffs their silhouette */
export const MESAS: [number, number, number, number][] = [
  [-150, 780, 75, 30], [175, 800, 90, 38], [250, 560, 55, 24], [-270, 560, 70, 27], [-60, 470, 34, 19], [360, 760, 60, 33], [-390, 760, 85, 42],
  [-700, 250, 70, 30], [-1080, 620, 95, 44], [-1010, 240, 60, 26], [-760, 640, 50, 25], [620, 560, 70, 30], [1130, 560, 90, 40], [1010, 160, 55, 24],
  [-220, -60, 60, 26], [260, -300, 70, 31], [210, 40, 45, 22], [-130, -360, 55, 28], [420, -120, 60, 30], [-420, 160, 60, 28], [470, 250, 60, 30],
  [640, -420, 60, 36], [1150, -330, 80, 40], [-470, -420, 75, 34], [-1190, -380, 90, 46], [-1000, -900, 90, 40],
];
/** ways up and down that every player can walk */
export const PATHS: Path[] = [
  { w: 7, b: 60, pts: [[330, -430, 9], [430, -560, 26], [390, -700, 52], [230, -720, 74], [90, -690, 92], [-40, -760, 112], [-20, -880, 134], [80, -960, 150], [150, -1040, 160]] },
  { w: 8, b: 46, pts: [[-430, -560, 9], [-560, -520, -4], [-680, -430, -20], [-760, -480, -38], [-740, -600, -56], [-820, -680, -70]] },
  { w: 7, b: 42, pts: [[560, -330, 8], [700, -520, 22], [880, -430, 38], [1040, -560, 56], [940, -720, 70], [1100, -800, 86]] },
];
export const CAVES: Cave[] = [
  { id: 0, y: 6, w: 6, pts: [[-230, 800], [-185, 775], [-140, 790], [-100, 760], [-62, 770]] },
  { id: 1, y: 5, w: 7, pts: [[-470, 790], [-425, 760], [-380, 775], [-335, 745], [-290, 760]] },
  { id: 2, y: 5, w: 6, pts: [[-1190, 640], [-1130, 610], [-1070, 630], [-1010, 600], [-960, 610]] },
  { id: 3, y: 3, w: 6, pts: [[185, -330], [225, -300], [265, -310], [310, -285], [345, -290]] },
  { id: 4, y: -6, w: 7, pts: [[-1290, -400], [-1235, -370], [-1180, -385], [-1130, -360], [-1080, -370]] },
];

const polyDist = (pts: number[][], x: number, z: number): [number, number] => {
  let best = 1e9, val = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
    const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
    if (d < best) { best = d; val = i + t; }
  }
  return [best, val];
};
export const caveDist = (c: Cave, x: number, z: number) => polyDist(c.pts, x, z)[0];

const W = new Float64Array(7);
/** share of every region at a place; the result array is reused */
export function regionWeights(x: number, z: number): Float64Array {
  const wx = x + 90 * fbm(x / 260, z / 260, 3, 11), wz = z + 90 * fbm(x / 260, z / 260, 3, 12);
  let min = 1e9;
  for (let i = 0; i < 7; i++) { W[i] = Math.hypot(wx - CENTER[i][0], wz - CENTER[i][1]); if (W[i] < min) min = W[i]; }
  let sum = 0;
  for (let i = 0; i < 7; i++) { W[i] = Math.exp(-(W[i] - min) / 34); if (W[i] < 0.004) W[i] = 0; sum += W[i]; }
  for (let i = 0; i < 7; i++) W[i] /= sum;
  return W;
}
export function regionAt(x: number, z: number): number { const w = regionWeights(x, z); let b = 0; for (let i = 1; i < 7; i++) if (w[i] > w[b]) b = i; return b; }

const terrace = (v: number, step: number, edge: number) => { const k = Math.floor(v / step), f = v / step - k; return (k + smooth(1 - edge, 1, f)) * step; };
const SHAPE: ((x: number, z: number) => number)[] = [
  (x, z) => -7.5 + 15 * smooth(-0.32, 0.3, fbm(x / 230, z / 230, 3, 21)) + 1.1 * fbm(x / 32, z / 32, 3, 22),
  (x, z) => -4 + 15 * smooth(-0.35, 0.4, fbm(x / 150, z / 150, 4, 31)) + 1.6 * fbm(x / 24, z / 24, 3, 32) - 5 * smooth(0.78, 0.95, ridged(x / 200, z / 200, 2, 33)),
  (x, z) => { const v = 2 + 30 * smooth(-0.6, 0.6, fbm(x / 330, z / 330, 3, 41)); return terrace(v, 4, 0.42) + 0.25 * fbm(x / 20, z / 20, 2, 42); },
  (x, z) => -5 + 13 * smooth(-0.35, 0.3, fbm(x / 180, z / 180, 4, 51)) + 2.4 * ridged(x / 46, z / 46, 3, 52),
  (x, z) => 4 + 74 * smooth(560, 1380, x + 60 * fbm(x / 200, z / 200, 2, 61)) + 20 * (ridged(x / 130, z / 130, 4, 62) - 0.45) + 1.5 * fbm(x / 18, z / 18, 2, 63),
  (x, z) => { const [d] = polyDist([[-1420, -760], [-1120, -640], [-900, -640], [-780, -700], [-640, -860], [-600, -1100]], x + 40 * fbm(x / 120, z / 120, 3, 71), z + 40 * fbm(x / 120, z / 120, 3, 72)); return mix(-74, -9 + 12 * fbm(x / 170, z / 170, 3, 73), smooth(70, 230, d)) + 4 * (ridged(x / 60, z / 60, 3, 74) - 0.5); },
  (x, z) => 158 + 34 * fbm(x / 260, z / 260, 3, 81) + 16 * smooth(0.5, 0.9, ridged(x / 170, z / 170, 3, 82)),
];

/** height without the flattened building sites */
export function rawHeight(x: number, z: number): number {
  const w = regionWeights(x, z); let h = 0;
  const ws = [w[0], w[1], w[2], w[3], w[4], w[5], w[6]];
  for (let i = 0; i < 7; i++) if (ws[i] > 0) h += ws[i] * SHAPE[i](x, z);
  // table rocks with stepped walls
  for (const [mx, mz, r, up] of MESAS) {
    const dx = x - mx, dz = z - mz; if (Math.abs(dx) > r * 1.7 || Math.abs(dz) > r * 1.7) continue;
    const a = r * (1 + 0.42 * fbm(x / 38, z / 38, 3, 91) + 0.12 * noise2(x / 9, z / 9, 92)), d = Math.hypot(dx, dz);
    const t = smooth(a * 1.08, a * 0.93, d) * 0.62 + smooth(a * 0.86, a * 0.72, d) * 0.38;
    h += t * up * (1 + 0.12 * noise2(x / 30, z / 30, 93));
  }
  const ax = Math.abs(x), az = Math.abs(z), e = ax < 1100 && az < 1100 ? 0 : Math.pow(ax ** 5 + az ** 5, 0.2) + 70 * fbm(x / 170, z / 170, 3, 94); if (e > 1330) h = mix(h, -58 + 6 * noise2(x / 60, z / 60, 95), smooth(1330, 1470, e));
  for (const p of PATHS) { const [d, v] = polyDist(p.pts, x + 14 * noise2(x / 45, z / 45, 97), z + 14 * noise2(x / 45, z / 45, 98)); if (d < p.w + p.b) { const i = Math.min(p.pts.length - 2, Math.floor(v)), y = mix(p.pts[i][2], p.pts[i + 1][2], v - i); h = mix(y, h, smooth(p.w, p.w + p.b, d)); } }
  for (const c of CAVES) { const d = caveDist(c, x, z); if (d < c.w + 2.5) h = Math.min(h, mix(c.y + 0.3 * noise2(x / 5, z / 5, 96), h, smooth(c.w - 1, c.w + 2.5, d))); }
  return h;
}

/** Height field with bilinear lookup; the same numbers drive simulation, collisions and picture. */
export class Terrain {
  constructor(readonly h: Float32Array) {}
  static generate(pads: Pad[], from = 0, to = N): Float32Array {
    const out = new Float32Array((to - from) * N), cell = 200, grid = new Map<number, Pad[]>();
    const key = (a: number, b: number) => a * 100 + b;
    for (const p of pads) for (let a = Math.floor((p.x - p.r - p.b + HALF) / cell); a <= Math.floor((p.x + p.r + p.b + HALF) / cell); a++) for (let b = Math.floor((p.z - p.r - p.b + HALF) / cell); b <= Math.floor((p.z + p.r + p.b + HALF) / cell); b++) { const k = key(a, b); (grid.get(k) ?? grid.set(k, []).get(k)!).push(p); }
    for (let j = from; j < to; j++) for (let i = 0; i < N; i++) {
      const x = i * STEP - HALF, z = j * STEP - HALF; let y = rawHeight(x, z);
      const near = grid.get(key(Math.floor((x + HALF) / cell), Math.floor((z + HALF) / cell)));
      if (near) for (const p of near) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + p.b) y = mix(p.y, y, smooth(p.r, p.r + p.b, d)); }
      out[(j - from) * N + i] = y;
    }
    return out;
  }
  at(x: number, z: number): number {
    const u = clamp((x + HALF) / STEP, 0, N - 1.001), v = clamp((z + HALF) / STEP, 0, N - 1.001), i = u | 0, j = v | 0, fx = u - i, fz = v - j, k = j * N + i, h = this.h;
    // the same diagonal as the drawn triangles, so nothing floats or sinks in
    const a = h[k], b = h[k + 1], c = h[k + N], d = h[k + N + 1];
    return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
  }
  /** steepness: metres of height per metre */
  slope(x: number, z: number, e = 1.5): number { return Math.hypot(this.at(x + e, z) - this.at(x - e, z), this.at(x, z + e) - this.at(x, z - e)) / (2 * e); }
  normal(x: number, z: number, e = 1): [number, number, number] { const a = this.at(x - e, z) - this.at(x + e, z), b = this.at(x, z - e) - this.at(x, z + e), l = Math.hypot(a, 2 * e, b); return [a / l, (2 * e) / l, b / l]; }
}

/** For every 4 m cell: the height the water has to climb over to get in from the open sea ("spill level"). Lower ground than that is a basin. */
export const CELL = 4, CN = SIZE / CELL;
export const cellOf = (x: number, z: number) => clamp(Math.floor((z + HALF) / CELL), 0, CN - 1) * CN + clamp(Math.floor((x + HALF) / CELL), 0, CN - 1);
export function cellHeights(t: Terrain): Float32Array { const o = new Float32Array(CN * CN); for (let j = 0; j < CN; j++) for (let i = 0; i < CN; i++) o[j * CN + i] = t.at((i + 0.5) * CELL - HALF, (j + 0.5) * CELL - HALF); return o; }

/** minimax flood from the border of a window; outside cells keep their known level */
export function spillLevels(ground: Float32Array, known: Float32Array | null, i0 = 0, j0 = 0, i1 = CN - 1, j1 = CN - 1): Float32Array {
  const w = i1 - i0 + 1, hh = j1 - j0 + 1, out = new Float32Array(w * hh).fill(1e9);
  // bucket queue: levels in steps of 5 cm, far quicker than a heap
  const lo = -90, buckets: number[][] = [], put = (k: number, v: number) => { const b = Math.max(0, Math.ceil((v - lo) * 20)); (buckets[b] ??= []).push(k); };
  const g = (a: number, b: number) => ground[(b + j0) * CN + a + i0];
  for (let b = 0; b < hh; b++) for (let a = 0; a < w; a++) if (a === 0 || b === 0 || a === w - 1 || b === hh - 1) { const v = known ? Math.max(known[(b + j0) * CN + a + i0], g(a, b)) : g(a, b); out[b * w + a] = v; put(b * w + a, v); }
  for (let q = 0; q < buckets.length; q++) { const list = buckets[q]; if (!list) continue; for (let n = 0; n < list.length; n++) {
    const k = list[n], a = k % w, b = (k - a) / w, v = out[k]; if (Math.max(0, Math.ceil((v - lo) * 20)) < q) continue;
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = a + da, d = b + db; if (c < 0 || d < 0 || c >= w || d >= hh) continue; const m = d * w + c, nv = Math.max(v, g(c, d)); if (nv < out[m] - 1e-6) { out[m] = nv; put(m, nv); } }
  } }
  return out;
}
