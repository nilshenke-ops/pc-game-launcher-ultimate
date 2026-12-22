// Welt-Raten (3.209): you stand somewhere in Google Street View and point at the map where that is.
// Built after the source-available game WorldGuessr – its places and its points formula are used here:
//   Required Notice: Copyright Gautam Anand (https://worldguessr.com)
//   PolyForm Noncommercial 1.0.0, https://polyformproject.org/licenses/noncommercial/1.0.0
// WorldGuessr itself is not embedded (its terms do not allow that), and none of its servers or keys are used.
// OpenGuessr can be opened inside the page, unchanged and only on a click (pages/minigames/WorldSites.tsx).
import { REGION_BOX, type GeoCountry, type GeoRegion } from "./geo";
import { seeded, type Rng } from "./minigames";

/** lat, lng, viewing direction, country */
export type Place = [number, number, number, string];
export type LL = [number, number];
export interface WeltCountry { max: number; places: Place[] }
export type WeltData = Record<string, WeltCountry>;
export const ROUNDS = 5, FULL = 5000, DUEL_ROUNDS = 10, DUEL_HP = 6000;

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

/** South-west and north-east corner of the start view. */
export function areaBounds(data: WeltData, area: Area): [LL, LL] {
  if (area === "all") return [[-56, -165], [74, 178]];
  if (isRegion(area)) { const [x, y, w, h] = REGION_BOX[area]; return [[84 - y - h, x - 180], [84 - y, x - 180 + w]]; }
  const ps = data[area]?.places ?? [], la = ps.map((p) => p[0]), ln = ps.map((p) => p[1]);
  return ps.length ? [[Math.min(...la), Math.min(...ln)], [Math.max(...la), Math.max(...ln)]] : [[-56, -165], [74, 178]];
}

// ---------------------------------------------------------------------------------- daily places, duel, challenge links

/** The same five places for everybody on the same day. */
export function dailyPlaces(data: WeltData, day: string): Place[] {
  let h = 2166136261; for (const c of day) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return pickPlaces(data, Object.keys(data), ROUNDS, seeded(h));
}

/** From the fourth round on every hit counts more, so a duel comes to an end. */
export const duelFactor = (round: number) => 1 + Math.max(0, round - 2) * 0.5;
export interface DuelState { hp: Record<number, number>; hit: Record<number, number>; over: boolean }
/** Everybody starts with 6000 lives. After a round each player loses the distance to the best guess of those still in. `rounds[n][seat]` = points. */
export function duelState(rounds: Record<number, number>[], seats: number[]): DuelState {
  const hp: Record<number, number> = {}; let hit: Record<number, number> = {};
  for (const s of seats) hp[s] = DUEL_HP;
  rounds.forEach((r, n) => {
    const alive = seats.filter((s) => hp[s] > 0); hit = {};
    if (alive.length < 2) return;
    const top = Math.max(...alive.map((s) => r[s] ?? 0));
    for (const s of alive) { hit[s] = Math.min(hp[s], Math.round((top - (r[s] ?? 0)) * duelFactor(n))); hp[s] -= hit[s]; }
  });
  return { hp, hit, over: rounds.length >= DUEL_ROUNDS || seats.filter((s) => hp[s] > 0).length < 2 };
}

export interface Challenge { places: Place[]; cfg: WeltCfg; pts: number; name: string }
const flat = (data: WeltData) => Object.values(data).flatMap((c) => c.places);
/** A short code with the places (as numbers, so that the link gives nothing away), the settings and the points to beat. */
export function challengeCode(data: WeltData, c: Challenge): string {
  const all = flat(data), at = new Map(all.map((p, i) => [placeId(p), i])), ids = c.places.map((p) => (at.get(placeId(p)) ?? 0).toString(36));
  return [all.length.toString(36), c.cfg.area, c.cfg.secs, c.cfg.still ? 1 : 0, c.pts.toString(36), ids.join("-"), c.name.slice(0, 24)].join("_");
}
/** null = broken, or made with another list of places. */
export function readChallenge(data: WeltData, code: string): Challenge | null {
  const [n, area, secs, still, pts, ids, ...name] = code.split("_"), all = flat(data);
  if (parseInt(n, 36) !== all.length || !ids || !(isRegion(area) || data[area])) return null;
  const places = ids.split("-").map((x) => all[parseInt(x, 36)]), s = Number(secs), p = parseInt(pts, 36);
  if (places.length !== ROUNDS || places.some((x) => !x) || !(s >= 0 && s <= 600) || !(p >= 0 && p <= ROUNDS * FULL)) return null;
  return { places, cfg: { area, max: areaMax(data, area), secs: s, still: still === "1" }, pts: p, name: name.join("_").slice(0, 24) };
}

/** Room codes of OpenGuessr: six letters or digits. Accepts "5KX-GY9" and a whole invite link. */
export function openGuessrCode(text: string): string {
  const link = /[?&]join=([^&#\s]+)/i.exec(text);
  return (link ? link[1] : text).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
}
export const openGuessrUrl = (code: string) => `https://openguessr.com/${code.length === 6 ? `?join=${code}` : ""}`;

// ---------------------------------------------------------------------------------- online

export interface WeltCfg { area: string; max: number; secs: number; still: boolean; duel?: boolean }
export type WeltMsg = { a: "start"; places: Place[]; cfg: WeltCfg } | { a: "guess"; r: number; g: LL | null } | { a: "reveal"; r: number } | { a: "next"; r: number };
const num = (x: unknown, lim: number): x is number => typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= lim;
/** Only well-formed messages of the other players are used. */
export function validWelt(d: unknown): d is WeltMsg {
  const m = d as Record<string, any> | null; // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!m || typeof m !== "object") return false;
  const r = Number.isInteger(m.r) && m.r >= 0 && m.r <= DUEL_ROUNDS;
  if (m.a === "reveal" || m.a === "next") return r;
  if (m.a === "guess") return r && (m.g === null || (Array.isArray(m.g) && num(m.g[0], 90) && num(m.g[1], 180)));
  if (m.a !== "start" || !m.cfg || typeof m.cfg.area !== "string" || m.cfg.area.length > 3 || !num(m.cfg.max, 20000) || m.cfg.max < 1 || !num(m.cfg.secs, 600) || typeof m.cfg.still !== "boolean" || !["boolean", "undefined"].includes(typeof m.cfg.duel)) return false;
  return Array.isArray(m.places) && m.places.length === (m.cfg.duel ? DUEL_ROUNDS : ROUNDS) && m.places.every((p: unknown) => Array.isArray(p) && num(p[0], 90) && num(p[1], 180) && num(p[2], 360) && typeof p[3] === "string" && /^[A-Z]{2}$/.test(p[3]));
}
