// The game runs in the browser without any download. Who wants to can store its files on the device
// (then playing alone works without internet) and put it on the desktop or home screen as an own app.
import { useEffect, useSyncExternalStore } from "react";

export const CACHE = "pgl-absaufen"; // also known to public/sw.js, which keeps the stored files up to date
const BASE = import.meta.env.BASE_URL;
interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
export interface Download { stored: boolean; busy: boolean; share: number; failed: boolean; canInstall: boolean; installed: boolean }

let now: Download = { stored: false, busy: false, share: 0, failed: false, canInstall: false, installed: false };
let install: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (p: Partial<Download>) => { now = { ...now, ...p }; for (const f of listeners) f(); };
export const useDownload = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => now);
export const possible = () => typeof caches !== "undefined" && !!navigator.serviceWorker?.controller;

const list = async (): Promise<string[]> => { const r = await fetch(`${BASE}absaufen-files.json`, { cache: "no-store" }); if (!r.ok) throw new Error(String(r.status)); return ((await r.json()) as string[]).map((f) => new URL(BASE + f, document.baseURI).href); };

export async function store() {
  if (now.busy) return;
  set({ busy: true, share: 0, failed: false });
  try {
    const files = await list(), c = await caches.open(CACHE);
    let done = 0;
    // a few at a time, so a slow line is not flooded
    const queue = [...files];
    await Promise.all(Array.from({ length: 4 }, async () => { for (let f = queue.pop(); f; f = queue.pop()) { const r = await fetch(f, { cache: "no-cache" }); if (!r.ok) throw new Error(String(r.status)); await c.put(f, r); set({ share: ++done / files.length }); } }));
    await c.put(new URL(`${BASE}absaufen-ready`, document.baseURI).href, new Response("1"));
    void navigator.storage?.persist?.().catch(() => false);
    set({ busy: false, stored: true });
  } catch { await caches.delete(CACHE).catch(() => false); set({ busy: false, failed: true, stored: false }); }
}
export async function remove() { await caches.delete(CACHE); set({ stored: false }); }
export async function addToDevice() {
  if (!install) return;
  const e = install; install = null;
  await e.prompt();
  const { outcome } = await e.userChoice;
  set({ canInstall: false, installed: outcome === "accepted" });
}

/** While the game is open the page introduces itself as "ABSAUFEN!", so installing it creates an icon for the game itself. */
export function useAppIdentity() {
  useEffect(() => {
    const swap = (sel: string, href: string) => { const l = document.querySelector<HTMLLinkElement>(sel), old = l?.getAttribute("href"); if (l) l.setAttribute("href", href); return () => { if (l && old) l.setAttribute("href", old); }; };
    const undo = [swap('link[rel="manifest"]', `${BASE}absaufen.webmanifest`), swap('link[rel="apple-touch-icon"]', `${BASE}absaufen/icon-192.png`)];
    const ask = (e: Event) => { e.preventDefault(); install = e as InstallEvent; set({ canInstall: true }); };
    const did = () => set({ canInstall: false, installed: true });
    window.addEventListener("beforeinstallprompt", ask); window.addEventListener("appinstalled", did);
    set({ installed: matchMedia("(display-mode: standalone)").matches });
    if (typeof caches !== "undefined") void caches.match(new URL(`${BASE}absaufen-ready`, document.baseURI).href).then((r) => set({ stored: !!r })).catch(() => undefined);
    return () => { for (const f of undo) f(); window.removeEventListener("beforeinstallprompt", ask); window.removeEventListener("appinstalled", did); install = null; set({ canInstall: false }); };
  }, []);
}
