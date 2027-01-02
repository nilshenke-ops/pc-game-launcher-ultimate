// Which pages are really used on this device: for "Oft benutzt" at the top of the menu and for tidying up. Only counts, only here.
import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "./rpc";
export interface Visits { since: number; p: Record<string, { n: number; /** different days */ d: number; last: number }> }
const KEY = "pgl.visits", HUB = "pgl.hub.hidden", day = (t: number) => Math.floor(t / 86_400_000);
export function countVisit(v: Visits, path: string, now = Date.now()): Visits { const o = v.p[path]; return { since: v.since, p: { ...v.p, [path]: { n: (o?.n ?? 0) + 1, d: (o?.d ?? 0) + (!o || day(o.last) !== day(now) ? 1 : 0), last: now } } }; }
export const rareFirst = (paths: string[], v: Visits) => [...paths].sort((a, b) => (v.p[a]?.n ?? 0) - (v.p[b]?.n ?? 0));
/** Used on at least three days, the most used first. */
export const topPages = (paths: string[], v: Visits, max = 4) => paths.filter((p) => (v.p[p]?.d ?? 0) >= 3).sort((a, b) => v.p[b].n - v.p[a].n).slice(0, max);
let now: Visits | null = null, hid: string[] | null = null; const ls = new Set<() => void>(), sub = (f: () => void) => { ls.add(f); return () => { ls.delete(f); }; }, tell = () => ls.forEach((l) => l());
export const visits = (): Visits => (now ??= ((v) => (v && typeof v === "object" && v.p ? v : { since: Date.now(), p: {} }))(readJson<Visits>(KEY)));
export function visited(path: string) { now = countVisit(visits(), path); writeJson(KEY, now); tell(); }
export const useVisits = () => useSyncExternalStore(sub, visits);
/** Tiles hidden in the group pages. */
export const hubHidden = (): string[] => (hid ??= (readJson<string[]>(HUB) ?? []).filter((x) => typeof x === "string"));
export const setHubHidden = (l: string[]) => { hid = [...new Set(l)]; writeJson(HUB, hid); tell(); };
export const useHubHidden = () => useSyncExternalStore(sub, hubHidden);
