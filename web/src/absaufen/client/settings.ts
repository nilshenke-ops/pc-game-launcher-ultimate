import { create } from "zustand";

export type Quality = "low" | "medium" | "high";
export interface Settings {
  music: number; effects: number; voices: number; mouse: number; fov: number; invert: boolean;
  quality: Quality | "auto"; lessShake: boolean; colorAid: boolean; fps: boolean;
  look: { color: number; helmet: number; back: number; pattern: number } | null;
  hintsSeen: string[];
}
const KEY = "pgl.absaufen.settings";
const defaults: Settings = {
  music: 0.6, effects: 0.8, voices: 1, mouse: 1, fov: 80, invert: false, quality: "auto",
  lessShake: typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches, colorAid: false, fps: false, look: null, hintsSeen: [],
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
