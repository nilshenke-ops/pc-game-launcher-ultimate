// Finds the real logo of a well-known program (Discord, OBS, Spotify …) from its name or file. Pure data, no network:
// the shapes ship with the app (brand-icons.ts), so logos also show without the PC.
// The shapes are big (about 230 kB of code), so they are loaded the first time a logo is asked for – not with the app's start.
// Until then the lookups find nothing (the tile shows the picture or initials), and components that call useBrands()
// draw again as soon as the logos are there. The island, the overlay and desktop widgets that never show a logo never load them.
import { useSyncExternalStore } from "react";
import type { Brand } from "./brand-icons";

export type { Brand };

let list: Brand[] | null = null;
let loading: Promise<Brand[]> | null = null;
const listeners = new Set<() => void>();

/** Loads the logos (once). Resolves with the full list. */
export function loadBrands(): Promise<Brand[]> {
  return loading ??= import("./brand-icons").then(
    (m) => { list = m.BRANDS; for (const l of listeners) l(); return m.BRANDS; },
    (e) => { loading = null; throw e; }, // e.g. offline and not cached yet: asked again next time
  );
}

/** All logos, or an empty list while they are still loading (starts loading them). */
export function brandList(): Brand[] {
  if (!list) void loadBrands().catch(() => undefined);
  return list ?? [];
}

const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
/** Re-renders the component once the logos are loaded; true when they are there. Starts loading them. */
export function useBrands(): boolean {
  const ready = useSyncExternalStore(subscribe, () => list !== null, () => list !== null);
  if (!ready) void loadBrands().catch(() => undefined);
  return ready;
}

export function brandFor(item: { name: string; target?: string }): Brand | undefined {
  const all = brandList();
  const name = item.name.toLowerCase().trim();
  const file = (item.target ?? "").toLowerCase();
  return all.find((b) => b.match.test(name)) ?? (file ? all.find((b) => b.match.test(file)) : undefined);
}

export const brandById = (id: string) => brandList().find((b) => b.id === id);

/** Tile colour for a brand: its own colour; pure black is lifted a little so the tile still has depth. */
export function brandBg(b: Brand) {
  return /^#0{6}$/.test(b.hex) || b.hex === "#101010" || b.hex === "#000000" ? "#1c1f26" : b.hex;
}

/** White logo on dark/strong colours, dark logo on light ones (e.g. Kick, Streamlabs). */
export function brandFg(b: Brand) {
  const n = parseInt(brandBg(b).slice(1), 16);
  const [r, g, bl] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => x / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl > 0.6 ? "#0b1020" : "#ffffff";
}

const SI_GAMES = new Set(["valorant", "lol", "roblox", "fortnite", "cs", "dota", "pubg", "osu", "thefinals"]);
const PLATFORMS = new Set(["xbox", "gamepass", "nintendo"]);
/** For the logo picker: games first, then programs, launchers and platforms. */
export const isGameBrand = (b: Brand) => (b.source === "arcticons" ? !PLATFORMS.has(b.id) : SI_GAMES.has(b.id));
