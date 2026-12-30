// Everything that is remembered on this device (and travels with the account, see lib/account-backup.ts).
import { DEFAULT_SKIN, cleanSkin, type Skin } from "./skin";
import { DEFAULT_KEYS, type Keys, type LookSet } from "./controls";
import type { Vol } from "./sound";
import type { GfxSet } from "./stage";
import type { Item } from "../sim/items";
const read = <T,>(k: string, d: T): T => { try { const v = JSON.parse(localStorage.getItem(k) ?? "null") as T | null; return v && typeof v === "object" ? { ...d, ...v } : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export interface Profile { name: string; skin: Skin; best: number; /** highest world reached */ world: number; coins: number; runs: number; falls: number; time: number; wins: number; bestTime: { fires: number; free: number; flood: number }; seen: boolean; ghost: boolean }
export const DEFAULT_PROFILE: Profile = { name: "", skin: DEFAULT_SKIN, best: 0, world: 0, coins: 0, runs: 0, falls: 0, time: 0, wins: 0, bestTime: { fires: 0, free: 0, flood: 0 }, seen: false, ghost: true };
export const loadProfile = (): Profile => { const p = read("hoehenrausch.profile.v1", DEFAULT_PROFILE); return { ...p, skin: cleanSkin(p.skin), bestTime: { ...DEFAULT_PROFILE.bestTime, ...p.bestTime } }; };
export const saveProfile = (p: Profile) => write("hoehenrausch.profile.v1", p);
export interface Settings { gfx: GfxSet; auto: boolean; vol: Vol; look: LookSet; keys: Keys; fov: number; shake: boolean; hints: boolean; fps: boolean }
export const PRESETS: Record<string, GfxSet> = { low: { quality: "low", scale: .75, bloom: false, ao: false, shadows: false, view: 45, grain: false }, mid: { quality: "mid", scale: .85, bloom: true, ao: false, shadows: true, view: 55, grain: false }, high: { quality: "high", scale: 1, bloom: true, ao: true, shadows: true, view: 65, grain: true }, ultra: { quality: "ultra", scale: 1, bloom: true, ao: true, shadows: true, view: 90, grain: true } };
const guess = () => { const touch = matchMedia("(pointer:coarse)").matches, cores = navigator.hardwareConcurrency ?? 4; return touch ? PRESETS.mid : cores >= 8 ? PRESETS.high : PRESETS.mid; };
export const loadSettings = (): Settings => { const D: Settings = { gfx: guess(), auto: true, vol: { all: .8, music: .6, fx: .9, amb: .8 }, look: { sens: 1, invert: false, padSens: 1, sprintToggle: false }, keys: DEFAULT_KEYS, fov: 66, shake: true, hints: true, fps: false }, s = read("hoehenrausch.settings.v1", D); return { ...s, gfx: { ...D.gfx, ...s.gfx }, vol: { ...D.vol, ...s.vol }, look: { ...D.look, ...s.look }, keys: { ...D.keys, ...s.keys } }; };
export const saveSettings = (s: Settings) => write("hoehenrausch.settings.v1", s);
export type Bag = Partial<Record<Item, number>>;
export interface Run { v: 1; fires: boolean; flood: boolean; time: number; x: number; y: number; z: number; hub: number; coins: number; got: number[]; bag: Bag; falls: number; top: number; at: number; helped: boolean }
export const loadRun = (): Run | null => { try { const r = JSON.parse(localStorage.getItem("hoehenrausch.run.v1") ?? "null") as Run | null; return r?.v === 1 && [r.x, r.y, r.z, r.time, r.hub].every(Number.isFinite) && Array.isArray(r.got) ? r : null; } catch { return null; } };
export const saveRun = (r: Run | null) => { try { if (r) localStorage.setItem("hoehenrausch.run.v1", JSON.stringify(r)); else localStorage.removeItem("hoehenrausch.run.v1"); } catch { /* full */ } };
/** the best climb so far, five points a second at most, packed */
export const loadGhost = (): Float32Array | null => { try { const s = localStorage.getItem("hoehenrausch.ghost.v1"); if (!s) return null; const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), i = new Int16Array(b.buffer), f = new Float32Array(i.length); for (let k = 0; k < i.length; k++) f[k] = k % 5 === 4 ? i[k] : k % 5 === 3 ? i[k] / 1000 : i[k] / 30; return f; } catch { return null; } };
export function saveGhost(d: number[]) { try { const i = Int16Array.from(d, (v, k) => Math.max(-32768, Math.min(32767, Math.round(k % 5 === 4 ? v : k % 5 === 3 ? v * 1000 : v * 30)))), b = new Uint8Array(i.buffer); let s = ""; for (let k = 0; k < b.length; k += 8192) s += String.fromCharCode(...b.subarray(k, k + 8192)); localStorage.setItem("hoehenrausch.ghost.v1", btoa(s)); } catch { /* full */ } }
