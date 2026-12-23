// Nullpegel runs in the browser without a download. Who wants to can keep its files on the device (then playing against bots
// works without internet) and put it on the desktop or home screen as an app of its own.
import { useEffect, useSyncExternalStore } from "react";

export const CACHE = "pgl-nullpegel"; // also known to public/sw.js, which keeps the stored files up to date
const BASE = import.meta.env.BASE_URL, abs = (f: string) => new URL(BASE + f, document.baseURI).href;
interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
export interface Stored { stored: boolean; busy: boolean; share: number; failed: boolean; canInstall: boolean; installed: boolean }
let now: Stored = { stored: false, busy: false, share: 0, failed: false, canInstall: false, installed: false }, install: InstallEvent | null = null;
const listeners = new Set<() => void>(), set = (p: Partial<Stored>) => { now = { ...now, ...p }; for (const f of listeners) f(); };
export const useStore = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => now);
export const possible = () => typeof caches !== "undefined" && !!navigator.serviceWorker?.controller;
const phone = () => matchMedia("(pointer: coarse)").matches;
/** Phones and tablets use the small set of pictures and models, computers the large one. */
export const wanted = (files: string[], small: boolean) => files.filter((f) => !f.startsWith("nullpegel/") || f.startsWith("nullpegel/icon") || f.startsWith("nullpegel/s/") === small);

export async function store() {
  if (now.busy) return; set({ busy: true, share: 0, failed: false });
  try {
    const r = await fetch(abs("nullpegel-files.json"), { cache: "no-store" }); if (!r.ok) throw new Error(String(r.status));
    const files = wanted(await r.json() as string[], phone()).map(abs), c = await caches.open(CACHE), queue = [...files]; let done = 0;
    await Promise.all(Array.from({ length: 4 }, async () => { for (let f = queue.pop(); f; f = queue.pop()) { const a = await fetch(f, { cache: "no-cache" }); if (!a.ok) throw new Error(String(a.status)); await c.put(f, a); set({ share: ++done / files.length }); } }));
    await c.put(abs("nullpegel-ready"), new Response("1")); void navigator.storage?.persist?.().catch(() => false); set({ busy: false, stored: true });
  } catch { await caches.delete(CACHE).catch(() => false); set({ busy: false, failed: true, stored: false }); }
}
export async function remove() { await caches.delete(CACHE); set({ stored: false }); }
export async function addToDevice() { if (!install) return; const e = install; install = null; await e.prompt(); const { outcome } = await e.userChoice; set({ canInstall: false, installed: outcome === "accepted" }); }
/** While the game is open the page introduces itself as "Nullpegel", so installing it creates an icon for the game itself. */
export function useAppIdentity() {
  useEffect(() => {
    const swap = (sel: string, href: string) => { const l = document.querySelector<HTMLLinkElement>(sel), old = l?.getAttribute("href"); l?.setAttribute("href", href); return () => { if (l && old) l.setAttribute("href", old); }; };
    const undo = [swap('link[rel="manifest"]', `${BASE}nullpegel.webmanifest`), swap('link[rel="apple-touch-icon"]', `${BASE}nullpegel/icon-192.png`)], title = document.title; document.title = "Nullpegel";
    const ask = (e: Event) => { e.preventDefault(); install = e as InstallEvent; set({ canInstall: true }); }, did = () => set({ canInstall: false, installed: true });
    window.addEventListener("beforeinstallprompt", ask); window.addEventListener("appinstalled", did); set({ installed: matchMedia("(display-mode: standalone)").matches });
    if (typeof caches !== "undefined") void caches.match(abs("nullpegel-ready")).then((r) => set({ stored: !!r })).catch(() => undefined);
    return () => { for (const f of undo) f(); document.title = title; window.removeEventListener("beforeinstallprompt", ask); window.removeEventListener("appinstalled", did); install = null; set({ canInstall: false }); };
  }, []);
}
