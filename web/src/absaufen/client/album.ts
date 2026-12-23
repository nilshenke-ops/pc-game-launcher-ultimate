// The last pictures taken with the underwater camera. They stay on this device and are never sent anywhere.
import { create } from "zustand";
export interface Photo { src: string; at: number }
const KEY = "pgl.absaufen.album", MAX = 8;
const read = (): Photo[] => { try { const l = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Photo[]; return Array.isArray(l) ? l.filter((p) => typeof p?.src === "string" && p.src.startsWith("data:image/jpeg")).slice(0, MAX) : []; } catch { return []; } };
export const useAlbum = create<{ list: Photo[] }>()(() => ({ list: read() }));
const save = (list: Photo[]) => { useAlbum.setState({ list }); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full: the pictures last until the page is closed */ } };
export const dropPhoto = (at: number) => save(useAlbum.getState().list.filter((p) => p.at !== at));
/** Must be called right after the picture was drawn, in the same frame. */
export function picture(canvas: HTMLCanvasElement): string {
  const c = document.createElement("canvas"), w = (c.width = 640), h = (c.height = 360), g = c.getContext("2d");
  if (!g || !canvas.width) return "";
  const k = Math.max(w / canvas.width, h / canvas.height), dw = canvas.width * k, dh = canvas.height * k;
  g.drawImage(canvas, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return c.toDataURL("image/jpeg", 0.8);
}
export function keep(src: string) { if (src) save([{ src, at: Date.now() }, ...useAlbum.getState().list].slice(0, MAX)); }
