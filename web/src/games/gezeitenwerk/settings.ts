import { DEFAULT_KEYS, type Action } from "./player/input";
import type { Lang } from "./ui/i18n";
export interface Settings { lang: Lang; quality: -1 | 0 | 1 | 2 | 3; scale: number; fov: number; sens: number; invert: boolean; keys: Record<Action, string>; vol: { all: number; music: number; fx: number; world: number; ui: number }; font: number; colorblind: 0 | 1 | 2 | 3; symbols: boolean; motion: boolean; subtitles: boolean; holdSprint: boolean; holdCrouch: boolean; hud: { compass: boolean; tide: boolean; weather: boolean; goal: boolean; bar: boolean; vitals: boolean; hints: boolean; fps: boolean }; brightness: number; bob: boolean; autosave: number }
let first: Lang = typeof navigator !== "undefined" && !(navigator.language || "de").toLowerCase().startsWith("de") ? "en" : "de";
/** language until the player picks one in the settings */
export const firstLang = (l: Lang) => { first = l; };
export const DEFAULTS = (): Settings => ({ lang: first, quality: -1, scale: 1, fov: 80, sens: 1, invert: false, keys: { ...DEFAULT_KEYS }, vol: { all: 0.8, music: 0.55, fx: 0.8, world: 0.7, ui: 0.6 }, font: 1, colorblind: 0, symbols: true, motion: false, subtitles: true, holdSprint: true, holdCrouch: true, hud: { compass: true, tide: true, weather: true, goal: true, bar: true, vitals: true, hints: true, fps: false }, brightness: 1, bob: true, autosave: 5 });
const KEY = "gezeitenwerk:settings";
export function loadSettings(): Settings { const d = DEFAULTS(); try { const s = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Settings>; return { ...d, ...s, keys: { ...d.keys, ...s.keys }, vol: { ...d.vol, ...s.vol }, hud: { ...d.hud, ...s.hud } }; } catch { return d; } }
export const saveSettings = (s: Settings) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };
/** first guess for the picture quality; afterwards the measured frame time decides */
export function guessQuality(gl: string): 0 | 1 | 2 | 3 { const g = gl.toLowerCase(), cores = navigator.hardwareConcurrency || 4, phone = matchMedia("(pointer: coarse)").matches; if (/swiftshader|llvmpipe|software|basic render/.test(g)) return 0; if (phone) return /apple/.test(g) ? 1 : 0; if (/rtx|rx (6|7|8|9)\d{3}|apple m\d|arc/.test(g)) return cores >= 8 ? 3 : 2; if (/intel|uhd|iris|vega|radeon\(tm\) graphics/.test(g)) return 1; return 2; }
