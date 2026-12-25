// How a thing looks: travels with the weapon through the match (also online) and never changes a single value of play.
import type { WeaponId } from "./data";

/** Finish, wear 0…1 (0.36 = as delivered), number of the pattern 0…999, form (only the knife has several). */
export interface Look { id: number; wear: number; seed: number; form: number }
export const LOOK_MAX = { id: 999, form: 20 };
const int = (v: unknown, lo: number, hi: number, d = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : d; };
/** One whole number, so that it fits everywhere a finish number did before; a bare number still means that finish as delivered. */
export const packLook = (l: Partial<Look>) => int(l.id, 0, LOOK_MAX.id) + (l.wear === undefined ? 0 : int(l.wear * 100, 0, 100) + 1) * 1e3 + (l.seed === undefined ? 0 : int(l.seed, 0, 999) + 1) * 2e5 + int(l.form, 0, LOOK_MAX.form) * 3e8;
export function readLook(n: number): Look {
  const v = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0, form = Math.min(LOOK_MAX.form, Math.floor(v / 3e8)), r = v % 3e8, s = Math.floor(r / 2e5), w = Math.floor((r % 2e5) / 1e3);
  return { id: r % 1e3, wear: w ? Math.min(1, (w - 1) / 100) : 0.36, seed: s ? Math.min(999, s - 1) : 370, form };
}

/** A sticker on a weapon: which one, where (millimetres along and up), turned (degrees), size (percent), side (0 left, 1 right), scraped off 0…100. */
export interface Sticker { e: number; z: number; y: number; r: number; s: number; side: 0 | 1; off: number }
/** Everything that sits on a weapon: up to five stickers, one charm (0 = none), the counter (kills, -1 = none). */
export interface Deco { st: Sticker[]; charm: number; count: number }
export const STICKERS_MAX = 5;
const cleanSticker = (v: unknown): Sticker | null => { if (!v || typeof v !== "object") return null; const x = v as Sticker, e = int(x.e, 0, 99, -1); return e < 0 ? null : { e, z: int(x.z, -1200, 600), y: int(x.y, -400, 400), r: int(x.r, -180, 180), s: int(x.s, 40, 200, 100), side: x.side ? 1 : 0, off: int(x.off, 0, 100) }; };
export function cleanDeco(v: unknown): Deco { const x = (v && typeof v === "object" ? v : {}) as Partial<Deco>; return { st: (Array.isArray(x.st) ? x.st : []).map(cleanSticker).filter((s): s is Sticker => !!s).slice(0, STICKERS_MAX), charm: int(x.charm, 0, 99), count: int(x.count, -1, 999999, -1) }; }
/** Short text for the way over the net; empty = nothing on it. */
export const packDeco = (d: Deco) => (d.st.length || d.charm || d.count >= 0 ? [d.charm, d.count, ...d.st.flatMap((s) => [s.e, s.z, s.y, s.r, s.s, s.side, s.off])].join(",") : "");
export function readDeco(t: unknown): Deco {
  if (typeof t !== "string" || !t || t.length > 260) return { st: [], charm: 0, count: -1 };
  const n = t.split(",").map(Number); return cleanDeco({ charm: n[0], count: n[1], st: Array.from({ length: Math.floor((n.length - 2) / 7) }, (_, i) => { const [e, z, y, r, s, side, off] = n.slice(2 + i * 7); return { e, z, y, r, s, side, off }; }) });
}
/** What a person wears and carries: finishes per weapon (key "lotse" for both sides, "0:lotse" only for the wardens), things on them, gloves, figure per side, patch, spray picture. */
export interface Wear { skins: Partial<Record<string, number>>; deco: Partial<Record<string, string>>; glove: number; figure: [number, number]; patch: number; spray: number }
export const noWear = (): Wear => ({ skins: {}, deco: {}, glove: 0, figure: [-1, -1], patch: 0, spray: 0 });
/** From another device: only known weapons, only numbers in range. */
export function cleanWear(v: unknown, known: (w: string) => boolean): Wear {
  const x = (v && typeof v === "object" ? v : {}) as Partial<Wear>, out = noWear(), ok = (k: string) => known(k.replace(/^[01]:/, "")), each = (o: unknown, f: (k: string, q: unknown) => void) => { if (o && typeof o === "object") for (const [k, q] of Object.entries(o).slice(0, 120)) if (ok(k)) f(k, q); };
  each(x.skins, (k, q) => { if (typeof q === "number" && q >= 0) out.skins[k] = packLook(readLook(q)); }); each(x.deco, (k, q) => { const d = packDeco(readDeco(q)); if (d) out.deco[k] = d; });
  out.glove = int(x.glove, 0, 99); out.patch = int(x.patch, 0, 99); out.spray = int(x.spray, 0, 99); if (Array.isArray(x.figure)) out.figure = [int(x.figure[0], -1, 9, -1), int(x.figure[1], -1, 9, -1)]; return out;
}
export const lookFor = <T>(o: Partial<Record<string, T>>, side: number, w: WeaponId) => o[`${side}:${w}`] ?? o[w];
