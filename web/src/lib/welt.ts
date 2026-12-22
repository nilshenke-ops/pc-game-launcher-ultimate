// Welt-Raten (3.209): you stand somewhere in Google Street View and point at the map where that is.
// Built after the source-available game WorldGuessr – its places and its points formula are used here:
//   Required Notice: Copyright Gautam Anand (https://worldguessr.com)
//   PolyForm Noncommercial 1.0.0, https://polyformproject.org/licenses/noncommercial/1.0.0
// The site itself is not embedded (its terms do not allow that), and none of its servers or keys are used.
import { REGION_BOX, type GeoCountry, type GeoRegion } from "./geo";
import type { Rng } from "./minigames";

/** lat, lng, viewing direction, country */
export type Place = [number, number, number, string];
export type LL = [number, number];
export interface WeltCountry { max: number; places: Place[] }
export type WeltData = Record<string, WeltCountry>;
export const ROUNDS = 5, FULL = 5000;

export function decodeWelt(raw: { c: Record<string, { m: number; p: string }> }): WeltData {
  const out: WeltData = {};
  for (const [cc, v] of Object.entries(raw.c)) out[cc] = { max: v.m, places: v.p.split(";").map((s) => { const [a, b, h] = s.split(",").map(Number); return [a, b, h, cc]; }) };
  return out;
}
let cache: Promise<WeltData> | null = null;
export function loadWelt(): Promise<WeltData> {
  cache ??= import("./welt-data.json").then((m) => decodeWelt(m.default)).catch((e) => { cache = null; throw e; });
  return cache;
}

/** An area is a continent ("eu", "all" …) or one country ("DE"). */
export type Area = GeoRegion | (string & {});
const REGION_MAX: Record<GeoRegion, number> = { all: 20000, eu: 6000, as: 10000, af: 9000, na: 9000, sa: 8000, oc: 10000 };
export const isRegion = (a: Area): a is GeoRegion => a in REGION_MAX;
export function areaCountries(data: WeltData, all: GeoCountry[], area: Area): string[] {
  if (area === "all") return Object.keys(data);
  if (!isRegion(area)) return data[area] ? [area] : Object.keys(data);
  return all.filter((c) => c.rg === area && data[c.a]).map((c) => c.a);
}
/** The distance that decides how strict the points are: a small area needs a closer guess. */
export const areaMax = (data: WeltData, area: Area) => (isRegion(area) ? REGION_MAX[area] : data[area]?.max ?? 20000);

export function pickPlaces(data: WeltData, countries: string[], n: number, rng: Rng, seen: ReadonlySet<string> = new Set()): Place[] {
  const all = countries.flatMap((c) => data[c]?.places ?? []);
  const fresh = all.filter((p) => !seen.has(placeId(p))), pool = fresh.length >= n ? fresh : [...all], out: Place[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return out;
}
export const placeId = (p: Place) => `${p[0]},${p[1]}`;

/** Kilometres between two points (not rounded, so that a guess next door counts as next door). */
export function km(a: LL, b: LL): number {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
/** 0–5000 points: 5000 · e^(−10 · distance / size of the area), full points for (almost) spot on. */
export function weltPoints(dist: number, max: number): number {
  const p = FULL * Math.exp((-10 * dist) / max);
  return dist < 0.03 || p > 4997 ? FULL : Math.round(p);
}
/** The map can be dragged around the world: brings a longitude back to −180…180. */
export const wrapLng = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
/** The copy of a longitude that is nearest to another one (so a line over the Pacific does not cross the whole map). */
export const nearLng = (x: number, to: number) => x + Math.round((to - x) / 360) * 360;

/** Google's own "embed this street view" address. It needs no key; `hl` is the language. */
export const panoUrl = (p: Place, hl: string) => `https://www.google.com/maps/embed?origin=mfe&pb=!3m1!1s${hl}!5m1!1s${hl}!6m7!1m6!2m2!1d${p[0]}!2d${p[1]}!3f${p[2]}!4f0!5f1`;
export const mapsLink = (p: Place) => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${p[0]},${p[1]}&heading=${p[2]}`;

/** South-west and north-east corner of the start view. */
export function areaBounds(data: WeltData, area: Area): [LL, LL] {
  if (area === "all") return [[-56, -165], [74, 178]];
  if (isRegion(area)) { const [x, y, w, h] = REGION_BOX[area]; return [[84 - y - h, x - 180], [84 - y, x - 180 + w]]; }
  const ps = data[area]?.places ?? [], la = ps.map((p) => p[0]), ln = ps.map((p) => p[1]);
  return ps.length ? [[Math.min(...la), Math.min(...ln)], [Math.max(...la), Math.max(...ln)]] : [[-56, -165], [74, 178]];
}

// ---------------------------------------------------------------------------------- online

export interface WeltCfg { area: string; max: number; secs: number; still: boolean }
export type WeltMsg = { a: "start"; places: Place[]; cfg: WeltCfg } | { a: "guess"; r: number; g: LL | null } | { a: "reveal"; r: number } | { a: "next"; r: number };
const num = (x: unknown, lim: number): x is number => typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= lim;
/** Only well-formed messages of the other players are used. */
export function validWelt(d: unknown): d is WeltMsg {
  const m = d as Record<string, any> | null; // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!m || typeof m !== "object") return false;
  const r = Number.isInteger(m.r) && m.r >= 0 && m.r <= ROUNDS;
  if (m.a === "reveal" || m.a === "next") return r;
  if (m.a === "guess") return r && (m.g === null || (Array.isArray(m.g) && num(m.g[0], 90) && num(m.g[1], 180)));
  if (m.a !== "start" || !m.cfg || typeof m.cfg.area !== "string" || m.cfg.area.length > 3 || !num(m.cfg.max, 20000) || m.cfg.max < 1 || !num(m.cfg.secs, 600) || typeof m.cfg.still !== "boolean") return false;
  return Array.isArray(m.places) && m.places.length === ROUNDS && m.places.every((p: unknown) => Array.isArray(p) && num(p[0], 90) && num(p[1], 180) && num(p[2], 360) && typeof p[3] === "string" && /^[A-Z]{2}$/.test(p[3]));
}
