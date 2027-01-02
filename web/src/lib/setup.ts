// State of the guided setup on this device (setup-steps.ts has the rules).
import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "./rpc";
import type { SetupId } from "./setup-steps";
interface S { done: boolean; skipped: SetupId[]; /** running: the way back is shown on other pages */ on: boolean }
const KEY = "pgl.setup"; let s: S | null = null; const ls = new Set<() => void>();
export const setupState = (): S => (s ??= { done: false, skipped: [], on: false, ...readJson<Partial<S>>(KEY) });
export function setSetup(p: Partial<S>) { s = { ...setupState(), ...p }; writeJson(KEY, s); ls.forEach((l) => l()); }
export const useSetup = () => useSyncExternalStore((f) => { ls.add(f); return () => { ls.delete(f); }; }, setupState);
const empty = () => !["pgl.setup", "pgl.designAccount", "pgl.fr.list", "pgl.cred"].some((k) => localStorage.getItem(k));
/** The very first opening of the phone app goes straight into the setup; on the website the home page offers it. */
export function firstStart() { try { if (window.NexusLan && empty() && (!location.hash || location.hash === "#/") && !location.search) { location.hash = "#/einrichtung"; } } catch { /* no storage */ } }
