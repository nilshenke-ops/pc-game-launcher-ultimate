// The AI keys of this device (free-ai-local.ts) are loaded only when needed: that file is big, and on start it opens the browser's key
// store and decrypts every stored key – in every window (island, overlay, desktop widgets). Most people never type a key on a device,
// so the app starts without it. Where keys are kept on this device it is loaded right after the start, as before; elsewhere the first
// page that works with keys (AI settings, profile, voice changer) loads it. Until then nothing is "ready" – which is exactly the truth.
import { useSyncExternalStore } from "react";
import type * as LocalAiModule from "./free-ai-local";
import type { LocalSnap } from "./free-ai-local";

type LocalAi = typeof LocalAiModule;
let mod: LocalAi | null = null;
let loading: Promise<LocalAi> | null = null;
const listeners = new Set<() => void>();
const notify = () => { for (const l of listeners) l(); };

/** The full key module (loads it once). */
export function localAi(): Promise<LocalAi> {
  return loading ??= import("./free-ai-local").then(
    (m) => { mod = m; m.onLocalAiChange(notify); notify(); return m; },
    (e) => { loading = null; throw e; },   // e.g. offline and not stored yet: asked again next time
  );
}
/** The key module if it is loaded already – null otherwise (then no key is open on this device either). */
export const loadedLocalAi = (): LocalAi | null => mod;

const STORED = ["pgl.localai", "pgl.localsearch.session", "pgl.localeleven.session"];
/** True when this device keeps any AI key (of any account, locked or open) – cheap: only the names in the storage are looked at. */
export function hasStoredLocalAiKeys(): boolean {
  for (const kind of ["localStorage", "sessionStorage"] as const) {
    try {
      const s = (globalThis as unknown as Record<string, Storage | undefined>)[kind];
      if (!s) continue;
      for (let i = 0; i < s.length; i++) { const k = s.key(i) ?? ""; if (STORED.some((p) => k === p || k.startsWith(p + "@") || k.startsWith(p + "."))) return true; }
    } catch { /* storage blocked */ }
  }
  return false;
}

/** At the start: loads the key module only where keys are kept, so they are open as soon as before. */
export function startLocalAiIfKeys() {
  if (hasStoredLocalAiKeys()) void localAi().catch(() => undefined);
}

/** Resolves when the keys of the current account are open. Without stored keys and without the module there is nothing to wait for. */
export async function whenLocalAiReady(): Promise<void> {
  if (!mod && !loading && !hasStoredLocalAiKeys()) return;
  await (await localAi()).whenLocalAiReady();
}

const IDLE: LocalSnap = {
  openrouter: "none", groq: "none", cerebras: "none", mistral: "none", sambanova: "none",
  attested: { openrouter: true, groq: false, cerebras: false, mistral: false, sambanova: false },
  search: { tavily: "none", serper: "none" }, eleven: "none", pw: false, loading: false,
};
export const localAiSnapshot = (): LocalSnap => mod?.localAiSnapshot() ?? IDLE;
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
/** Like useLocalAi() of the key module, without loading it: re-renders when it loads and when a key is (un)locked. */
export const useLocalAi = (): LocalSnap => useSyncExternalStore(subscribe, localAiSnapshot, localAiSnapshot);
export const elevenDeviceReady = () => !!mod?.elevenDeviceReady();
export const whisperKeyReady = () => !!mod?.whisperKeyReady();
