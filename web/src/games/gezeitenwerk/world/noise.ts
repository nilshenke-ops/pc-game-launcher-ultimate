// Deterministic noise and random numbers. Integer hashing only, so the same map comes out on every device.
export const hash2 = (x: number, y: number, s = 0): number => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
/** value noise with smooth interpolation, -1 … 1 */
export const noise2 = (x: number, y: number, s = 0): number => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
};
export const fbm = (x: number, y: number, oct: number, s = 0): number => {
  let a = 0.5, sum = 0, n = 0;
  for (let i = 0; i < oct; i++) { sum += a * noise2(x, y, s + i); n += a; a *= 0.5; const t = x * 1.6 + y * 1.2; y = y * 1.6 - x * 1.2; x = t; }
  return sum / n;
};
export const ridged = (x: number, y: number, oct: number, s = 0): number => {
  let a = 0.5, sum = 0, n = 0;
  for (let i = 0; i < oct; i++) { const r = 1 - Math.abs(noise2(x, y, s + i)); sum += a * r * r; n += a; a *= 0.5; const t = x * 1.6 + y * 1.2; y = y * 1.6 - x * 1.2; x = t; }
  return sum / n;
};
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** small random generator whose whole state is one number (can be saved) */
export const rngNext = (s: { r: number }): number => { s.r = (s.r + 0x6d2b79f5) | 0; let t = Math.imul(s.r ^ (s.r >>> 15), 1 | s.r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const rng = (seed: number) => { const s = { r: seed | 0 }; return () => rngNext(s); };
