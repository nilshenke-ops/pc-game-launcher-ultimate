// Everything that is remembered on this device (and travels with the account, see lib/account-backup.ts).
import { DEFAULT_SKIN, cleanSkin, type Skin } from "./skin";
import { DEFAULT_KEYS, type Keys, type LookSet } from "./controls";
import type { Vol } from "./sound";
import type { GfxSet } from "./stage";
import { FEATS, GOODS, MEET } from "./progress";
import type { Item } from "../sim/items";
const read = <T,>(k: string, d: T): T => { try { const v = JSON.parse(localStorage.getItem(k) ?? "null") as T | null; return v && typeof v === "object" ? { ...d, ...v } : d; } catch { return d; } };
const raw = (k: string): Record<string, unknown> | null => { try { const v = JSON.parse(localStorage.getItem(k) ?? "null") as unknown; return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null; } catch { return null; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export interface Times { fires: number; free: number; flood: number }
export interface Profile { /** 2 = nine worlds */ v: number; name: string; skin: Skin; best: number; /** highest world reached */ world: number; coins: number; runs: number; falls: number; time: number; wins: number; bestTime: Times; seen: boolean; ghost: boolean; /** coins for the boutique */ wallet: number; own: string[]; /** highest rest fire ever */ fire: number; /** trial number to best time */ trials: Record<string, number>; feats: string[]; met: string[]; stat: { rescue: number; swing: number; whale: number; air: number }; /** best times on the first course with eight worlds */ oldTimes: Times | null }
const NO_TIMES: Times = { fires: 0, free: 0, flood: 0 };
export const DEFAULT_PROFILE: Profile = { v: 2, name: "", skin: DEFAULT_SKIN, best: 0, world: 0, coins: 0, runs: 0, falls: 0, time: 0, wins: 0, bestTime: NO_TIMES, seen: false, ghost: true, wallet: 0, own: [], fire: 0, trials: {}, feats: [], met: [], stat: { rescue: 0, swing: 0, whale: 0, air: 0 }, oldTimes: null };
/** whatever was stored becomes a valid profile: no negative, broken or foreign values */
export function cleanProfile(x: unknown): Profile {
  const o = (y: unknown) => (y && typeof y === "object" && !Array.isArray(y) ? (y as Record<string, unknown>) : {}), s = o(x), n = (y: unknown, max: number) => (typeof y === "number" && Number.isFinite(y) ? Math.max(0, Math.min(max, y)) : 0), i = (y: unknown, max: number) => Math.floor(n(y, max)), l = (y: unknown, ok: (e: string) => boolean) => (Array.isArray(y) ? [...new Set(y.filter((e): e is string => typeof e === "string" && ok(e)))] : []), times = (y: unknown): Times => ({ fires: n(o(y).fires, 1e7), free: n(o(y).free, 1e7), flood: n(o(y).flood, 1e7) });
  const old = s.v !== 2, w = i(s.world, 8), t = times(s.bestTime), st = o(s.stat), coins = i(s.coins, 1e7);
  // before version 2 there were eight worlds; the savanna came in between, and coins were only counted
  return { v: 2, name: typeof s.name === "string" ? s.name.slice(0, 16) : "", skin: cleanSkin(s.skin), best: n(s.best, 2000), world: old && w >= 2 ? Math.min(8, w + 1) : w, coins, runs: i(s.runs, 1e7), falls: i(s.falls, 1e7), time: n(s.time, 1e9), wins: i(s.wins, 1e6), bestTime: old ? { ...NO_TIMES } : t, seen: s.seen === true, ghost: s.ghost !== false, wallet: old ? Math.min(400, coins) : i(s.wallet, 999999), own: l(s.own, (e) => GOODS.some((g) => g.id === e)), fire: i(s.fire, 60), trials: Object.fromEntries(Object.entries(o(s.trials)).filter(([k, v]) => /^\d{1,2}$/.test(k) && n(v, 1e5) > 0).map(([k, v]) => [k, n(v, 1e5)])), feats: l(s.feats, (e) => FEATS.some((f) => f.id === e)), met: l(s.met, (e) => e in MEET), stat: { rescue: i(st.rescue, 1e6), swing: i(st.swing, 1e6), whale: n(st.whale, 1e6), air: i(st.air, 1e6) }, oldTimes: old ? (t.fires || t.free || t.flood ? t : null) : s.oldTimes ? times(s.oldTimes) : null };
}
const PK = "hoehenrausch.profile.v1";
/** the copy steps in when the profile itself cannot be read any more */
export const loadProfile = (): Profile => cleanProfile(raw(PK) ?? raw(PK + ".bak"));
export const saveProfile = (p: Profile) => { const ok = write(PK, p); if (ok) write(PK + ".bak", p); return ok; };
export interface Settings { gfx: GfxSet; auto: boolean; vol: Vol; look: LookSet; keys: Keys; fov: number; shake: boolean; hints: boolean; fps: boolean }
export const PRESETS: Record<string, GfxSet> = { low: { quality: "low", scale: .75, bloom: false, ao: false, shadows: false, view: 45, grain: false }, mid: { quality: "mid", scale: .85, bloom: true, ao: false, shadows: true, view: 55, grain: false }, high: { quality: "high", scale: 1, bloom: true, ao: true, shadows: true, view: 65, grain: true }, ultra: { quality: "ultra", scale: 1, bloom: true, ao: true, shadows: true, view: 90, grain: true } };
const guess = () => { const touch = matchMedia("(pointer:coarse)").matches, cores = navigator.hardwareConcurrency ?? 4; return touch ? PRESETS.mid : cores >= 8 ? PRESETS.high : PRESETS.mid; };
export const loadSettings = (): Settings => { const D: Settings = { gfx: guess(), auto: true, vol: { all: .8, music: .6, fx: .9, amb: .8 }, look: { sens: 1, invert: false, padSens: 1, sprintToggle: false }, keys: DEFAULT_KEYS, fov: 66, shake: true, hints: true, fps: false }, s = read("hoehenrausch.settings.v1", D); return { ...s, gfx: { ...D.gfx, ...s.gfx }, vol: { ...D.vol, ...s.vol }, look: { ...D.look, ...s.look }, keys: { ...D.keys, ...s.keys } }; };
export const saveSettings = (s: Settings) => write("hoehenrausch.settings.v1", s);
export type Bag = Partial<Record<Item, number>>;
export interface Run { v: 2; fires: boolean; flood: boolean; time: number; x: number; y: number; z: number; hub: number; coins: number; got: number[]; bag: Bag; falls: number; top: number; at: number; helped: boolean }
export const loadRun = (): Run | null => { try { const r = JSON.parse(localStorage.getItem("hoehenrausch.run.v1") ?? "null") as Run | null; return r?.v === 2 && [r.x, r.y, r.z, r.time, r.hub, r.coins, r.falls, r.top].every((x) => Number.isFinite(x)) && r.time >= 0 && r.coins >= 0 && Array.isArray(r.got) && !!r.bag && typeof r.bag === "object" ? r : null; } catch { return null; } };
export const saveRun = (r: Run | null) => { try { if (r) localStorage.setItem("hoehenrausch.run.v1", JSON.stringify(r)); else localStorage.removeItem("hoehenrausch.run.v1"); } catch { /* full */ } };
/** a climb on the first course cannot go on in the new one */
export const oldRun = (): boolean => raw("hoehenrausch.run.v1")?.v === 1;
/** the best climb so far, five points a second at most, packed */
export const loadGhost = (): Float32Array | null => { try { const s = localStorage.getItem("hoehenrausch.ghost.v2"); if (!s) return null; const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), i = new Int16Array(b.buffer), f = new Float32Array(i.length); for (let k = 0; k < i.length; k++) f[k] = k % 5 === 4 ? i[k] : k % 5 === 3 ? i[k] / 1000 : i[k] / 30; return f; } catch { return null; } };
export function saveGhost(d: number[]) { try { const i = Int16Array.from(d, (v, k) => Math.max(-32768, Math.min(32767, Math.round(k % 5 === 4 ? v : k % 5 === 3 ? v * 1000 : v * 30)))), b = new Uint8Array(i.buffer); let s = ""; for (let k = 0; k < b.length; k += 8192) s += String.fromCharCode(...b.subarray(k, k + 8192)); localStorage.setItem("hoehenrausch.ghost.v2", btoa(s)); } catch { /* full */ } }
