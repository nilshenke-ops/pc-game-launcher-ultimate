// Helpers for the canvas games (Air-Hockey, Ziegelbrecher): sharp drawing on high-DPI screens and a size that
// fits the space – on a phone the whole width, on a PC/iPad as tall as the window allows.
import { useEffect, useState, type RefObject } from "react";

/** Fits a field of `w × h` units into the wrapper and returns the CSS pixel size. `reserve` = space kept free for
 * the bottom bar etc. */
export function useFit(wrap: RefObject<HTMLElement | null>, w: number, h: number, reserve = 300, dep: unknown = null): { cw: number; ch: number } {
  const [size, setSize] = useState({ cw: 300, ch: (300 * h) / w });
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const fit = () => {
      const maxW = el.clientWidth || 300;
      const fill = el.closest(".gshell") && el.clientHeight > 60; // full-screen shell: use the room the layout gives us
      const maxH = fill ? el.clientHeight : Math.max(window.innerHeight < 520 ? 170 : 260, window.innerHeight - reserve); // the page scrolls the field into view at the start
      const scale = Math.min(maxW / w, maxH / h);
      setSize({ cw: Math.floor(w * scale), ch: Math.floor(h * scale) });
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, [wrap, w, h, reserve, dep]);
  return size;
}

/** Prepares the 2D context so that drawing uses field units (scale) at device resolution. */
export function prep(canvas: HTMLCanvasElement, cw: number, ch: number, unitsW: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) { canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); }
  const ctx = canvas.getContext("2d"); if (!ctx) return null;
  const s = (cw / unitsW) * dpr;
  ctx.setTransform(s, 0, 0, s, 0, 0);
  return ctx;
}

/** Pointer position in field units. */
export function toField(canvas: HTMLCanvasElement, e: { clientX: number; clientY: number }, unitsW: number, unitsH: number) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * unitsW, y: ((e.clientY - r.top) / r.height) * unitsH };
}

export const css = (name: string, fallback: string) => {
  try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback; } catch { return fallback; }
};

/** Brings the whole field into view when a game starts (the field is almost as tall as the window). */
export function focusField(el: HTMLElement | null) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top >= 60 && r.bottom <= window.innerHeight - 8) return; // already fully visible
  try { el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } catch { /* old browser */ }
}
