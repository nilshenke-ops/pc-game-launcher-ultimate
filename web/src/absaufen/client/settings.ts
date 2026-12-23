import { create } from "zustand";
import { getLanguage } from "../../lib/i18n";
import { HATS, TRINKETS, WEAR } from "../shared/balance";
import type { Look } from "../shared/protocol";
import type { FeatId } from "../shared/quests";

export type Quality = "low" | "medium" | "high";
export interface Settings {
  music: number; effects: number; voices: number; mouse: number; fov: number; invert: boolean;
  quality: Quality | "auto"; lessShake: boolean; colorAid: boolean; fps: boolean;
  look: Look | null; hintsSeen: string[];
  /** Clock in the picture; the water always shows roughly how late it is. */
  showTime: boolean;
  /** Softer drawbacks for pawned parts of the suit */
  mild: boolean;
  /** "" = the language of the website */
  lang: "" | "de" | "en";
  /** Bought clothes stay on this device, e.g. "top:5" */
  clothes: string[]; /** feat → when it was earned */ feats: Record<FeatId, number>;
  /** Chips won over all trips, and how much of the running trip is already in it */
  life: number; lifeTrip: { token: string; won: number };
  endless: { round: number; money: number; at: number }[]; bestHoops: number;
}
export const language = (s: Pick<Settings, "lang"> = settings()) => s.lang || getLanguage();
export type ClothKind = "top" | "wear" | "trinket";
export const CLOTHES: Record<ClothKind, [string, number][]> = { top: HATS, wear: WEAR, trinket: TRINKETS };
export const owns = (s: Pick<Settings, "clothes">, kind: ClothKind, i: number) => CLOTHES[kind][i]?.[1] === 0 || s.clothes.includes(`${kind}:${i}`);
const KEY = "pgl.absaufen.settings";
const defaults: Settings = {
  music: 0.6, effects: 0.8, voices: 1, mouse: 1, fov: 80, invert: false, quality: "auto",
  lessShake: typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches, colorAid: false, fps: false, look: null, hintsSeen: [],
  showTime: true, mild: false, lang: "", clothes: [], feats: {}, life: 0, lifeTrip: { token: "", won: 0 }, endless: [], bestHoops: 0,
};
function load(): Settings {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Settings> }; } catch { return defaults; }
}
export const useSettings = create<Settings & { set: (p: Partial<Settings>) => void }>()((set, get) => ({
  ...load(),
  set: (p) => {
    set(p);
    const { set: _omit, ...data } = get();
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode */ }
  },
}));
export const settings = () => useSettings.getState();
