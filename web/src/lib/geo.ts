// Geografie (3.88): country outlines, capitals, population and the scoring of hand-drawn outlines.
// Data: Natural Earth 50m (public domain) and mledoze/countries (ODbL) – see scripts/make-geo-data.py.
import type { Rng } from "./minigames";

export type GeoRegion = "all" | "eu" | "as" | "af" | "na" | "sa" | "oc";
export type Pt = [number, number];
export interface GeoPoly { main: boolean; pts: Pt[] }
export interface GeoCountry { a: string; d: string; e: string; cap: string; pop: number; ar: number; rg: Exclude<GeoRegion, "all">; ll: Pt; polys: GeoPoly[] }
interface Raw { step: number; countries: { a: string; d: string; e: string; cap: string; pop: number; ar: number; rg: GeoCountry["rg"]; ll: Pt; p: [number, number | string][] }[] }

export function decodeRing(s: string, step: number): Pt[] {
  const out: Pt[] = []; let x = 0, y = 0;
  for (const part of s.split(";")) {
    const [a, b] = part.split(",").map(Number);
    x += a; y += b; out.push([x / step, y / step]);
  }
  return out;
}

export function decodeGeo(raw: Raw): GeoCountry[] {
  return raw.countries.map((c) => ({ a: c.a, d: c.d, e: c.e, cap: c.cap, pop: c.pop, ar: c.ar, rg: c.rg, ll: c.ll, polys: c.p.map(([m, s]) => ({ main: m === 1, pts: decodeRing(String(s), raw.step) })) }));
}

let cache: Promise<GeoCountry[]> | null = null;
/** Loads the outline data once (a separate file, only fetched when a Geografie mode is opened). */
export function loadGeo(): Promise<GeoCountry[]> {
  cache ??= import("./geo-data.json").then((m) => decodeGeo(m.default as unknown as Raw));
  return cache;
}

export const GEO_REGIONS: { id: GeoRegion; label: string }[] = [
  { id: "all", label: "Welt" }, { id: "eu", label: "Europa" }, { id: "as", label: "Asien" }, { id: "af", label: "Afrika" }, { id: "na", label: "Nordamerika" }, { id: "sa", label: "Südamerika" }, { id: "oc", label: "Ozeanien" },
];
export const geoPool = (all: GeoCountry[], region: GeoRegion) => (region === "all" ? all : all.filter((c) => c.rg === region));

/** Country name in the page language (the browser knows them all); falls back to the stored German name. */
export function countryName(c: GeoCountry, names: Intl.DisplayNames | null, lang: "de" | "en"): string {
  try { const n = names?.of(c.a); if (n && n !== c.a) return n; } catch { /* unknown code */ }
  return lang === "de" ? c.d : c.e;
}

// ---------- drawing outlines ----------

export interface Shape { rings: Pt[][]; w: number; h: number }
/** Flat projection of a country's main land masses, scaled so that the longer side is 100 and the y axis points down. */
export function outlineShape(c: GeoCountry, onlyMain = true): Shape {
  const polys = c.polys.filter((p) => !onlyMain || p.main);
  const use = polys.length ? polys : c.polys;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of use) for (const [x, y] of p.pts) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  const kx = Math.cos((((minY + maxY) / 2) * Math.PI) / 180);
  const wx = (maxX - minX) * kx, hy = maxY - minY, s = 100 / Math.max(wx, hy, 1e-6);
  return { rings: use.map((p) => p.pts.map(([x, y]) => [(x - minX) * kx * s, (maxY - y) * s] as Pt)), w: wx * s, h: hy * s };
}

export const ringPath = (r: Pt[], f: (p: Pt) => Pt = (p) => p) => r.map((p, i) => { const [x, y] = f(p); return `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`; }).join("") + "Z";
export const shapePath = (s: Shape) => s.rings.map((r) => ringPath(r)).join("");

/** World map in plate carrée: x = lng + 180, y = 84 − lat, so the viewBox is 0 0 360 142. */
export const WORLD_BOX = { w: 360, h: 142 };
export const worldPath = (c: GeoCountry) => c.polys.map((p) => ringPath(p.pts, ([x, y]) => [x + 180, 84 - y])).join("");
/** Region frames (x, y, w, h) in world map units, used for the start view of the map modes. */
export const REGION_BOX: Record<GeoRegion, [number, number, number, number]> = {
  all: [0, 0, 360, 142], eu: [150, 6, 70, 40], as: [210, 8, 150, 90], af: [150, 38, 80, 80], na: [20, 6, 110, 80], sa: [90, 70, 80, 70], oc: [270, 70, 90, 60],
};

function inside(rings: Pt[][], x: number, y: number): boolean {
  let hit = false;
  for (const r of rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
}
/** The country at a point (lat, lng), or null at sea and in places without an outline. */
export const countryAt = (all: GeoCountry[], lat: number, lng: number) => all.find((c) => inside(c.polys.map((p) => p.pts), lng, lat)) ?? null;

/** Even-odd fill of several rings on an n × n grid (rings in 0..1 coordinates). */
export function rasterize(rings: Pt[][], n = 56): Uint8Array {
  const g = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g[j * n + i] = inside(rings, (i + 0.5) / n, (j + 0.5) / n) ? 1 : 0;
  return g;
}
/** Every ring is filled on its own, so overlapping or separate islands never cancel each other out. */
export function rasterizeUnion(rings: Pt[][], n = 56): Uint8Array {
  const g = new Uint8Array(n * n);
  for (const r of rings) { const one = rasterize([r], n); for (let i = 0; i < g.length; i++) g[i] |= one[i]; }
  return g;
}
export function fitUnit(rings: Pt[][], pad = 0.06): Pt[][] {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const r of rings) for (const [x, y] of r) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  const s = (1 - 2 * pad) / Math.max(maxX - minX, maxY - minY, 1e-6), ox = 0.5 - ((maxX + minX) / 2) * s, oy = 0.5 - ((maxY + minY) / 2) * s;
  return rings.map((r) => r.map(([x, y]) => [x * s + ox, y * s + oy] as Pt));
}
export function iou(a: Uint8Array, b: Uint8Array): number {
  let i = 0, u = 0;
  for (let k = 0; k < a.length; k++) { if (a[k] && b[k]) i++; if (a[k] || b[k]) u++; }
  return u ? i / u : 0;
}
/** Compares a hand-drawn outline with the real one. Both are scaled to the same frame first, so only the shape counts,
 *  not where or how big it was drawn. Returns the overlap (0–1) and points (0–100). */
export function drawScore(truth: Shape, strokes: Pt[][]): { overlap: number; points: number; stars: 0 | 1 | 2 | 3 } {
  const usable = strokes.filter((s) => s.length >= 3);
  if (!usable.length) return { overlap: 0, points: 0, stars: 0 };
  // the drawing and the truth use one common frame: scale both by their own bounding box, keep the aspect ratio of each
  const t = fitUnit(truth.rings), d = fitUnit(usable);
  const overlap = iou(rasterizeUnion(t), rasterizeUnion(d));
  const points = Math.round(100 * Math.max(0, Math.min(1, (overlap - 0.3) / 0.55)));
  return { overlap, points, stars: overlap >= 0.82 ? 3 : overlap >= 0.68 ? 2 : overlap >= 0.5 ? 1 : 0 };
}

// ---------- questions ----------

function pickDistinct<T>(list: T[], n: number, rng: Rng, skip: (x: T) => boolean): T[] {
  const idx = list.map((_, i) => i), out: T[] = [];
  while (out.length < n && idx.length) { const k = Math.floor(rng() * idx.length), v = list[idx.splice(k, 1)[0]]; if (!skip(v)) out.push(v); }
  return out;
}
/** `n` answer options with the right one in a random place. Wrong ones come from the same continent first, so it is not just "guess the continent". */
export function geoOptions(all: GeoCountry[], answer: GeoCountry, rng: Rng, n = 4): GeoCountry[] {
  const near = pickDistinct(all, n - 1, rng, (c) => c.a === answer.a || c.rg !== answer.rg);
  const rest = near.length < n - 1 ? pickDistinct(all, n - 1 - near.length, rng, (c) => c.a === answer.a || near.some((x) => x.a === c.a)) : [];
  const opts = [...near, ...rest, answer];
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return opts;
}
/** The next country to ask about: never one of the last few. */
export function nextCountry(pool: GeoCountry[], rng: Rng, recent: string[]): GeoCountry {
  const avoid = recent.slice(-Math.min(20, Math.max(0, pool.length - 5)));
  const ok = pool.filter((c) => !avoid.includes(c.a));
  return (ok.length ? ok : pool)[Math.floor(rng() * (ok.length ? ok.length : pool.length))];
}

export type Stat = "pop" | "ar";
export function higherLowerPair(pool: GeoCountry[], stat: Stat, rng: Rng, keep?: GeoCountry): [GeoCountry, GeoCountry] {
  const a = keep ?? pool[Math.floor(rng() * pool.length)];
  for (let tries = 0; tries < 200; tries++) {
    const b = pool[Math.floor(rng() * pool.length)];
    const x = a[stat], y = b[stat];
    if (b.a !== a.a && x > 0 && y > 0 && Math.abs(x - y) / Math.max(x, y) >= 0.12) return [a, b];
  }
  const b = pool.find((c) => c.a !== a.a && c[stat] !== a[stat]) ?? pool[0];
  return [a, b];
}

/** Distance between two points on Earth in km (for the "how far off" display on the map). */
export function kmBetween(a: Pt, b: Pt): number {
  const r = Math.PI / 180, dLat = (b[1] - a[1]) * r, dLng = (b[0] - a[0]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLng / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.min(1, Math.sqrt(h))));
}
export const fmtBig = (n: number, lang: "de" | "en") => (n >= 1e9 ? `${(n / 1e9).toFixed(2)} ${lang === "de" ? "Mrd." : "bn"}` : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 1 : 2)} ${lang === "de" ? "Mio." : "m"}` : new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB").format(n));
export const geoPoints = (ms: number, streak: number) => Math.round((100 + Math.max(0, 60 - Math.floor(ms / 250))) * (1 + Math.min(streak, 10) * 0.1));
