// Bigger text for the whole interface: everything except the picture and the stick zone is zoomed together.
import { useEffect, type RefObject } from "react";
import { useSettings } from "./settings";

/** The interface needs at least this much room, or signs would cover each other. */
export const ROOM = { w: 640, h: 330 };
export const zoomFor = (wish: number, w: number, h: number) => Math.max(1, Math.min(wish, w / ROOM.w, h / ROOM.h));

/** Zooming makes the free space smaller, so the rules for small screens have to start earlier. */
const plain = new WeakMap<CSSMediaRule, string>();
export const scaled = (text: string, z: number) => text.replace(/(\d+(?:\.\d+)?)px/g, (_, n) => `${Math.round(Number(n) * z)}px`);
function rules(z: number) {
  for (const sheet of document.styleSheets) {
    let list: CSSRuleList; try { list = sheet.cssRules; } catch { continue; } // a sheet from elsewhere
    for (const r of list) if (r instanceof CSSMediaRule && r.cssRules[0]?.cssText.includes(".absaufen")) {
      const was = plain.get(r) ?? r.media.mediaText; plain.set(r, was);
      const now = scaled(was, z); if (r.media.mediaText !== now) r.media.mediaText = now;
    }
  }
}
export function useTextSize(root: RefObject<HTMLElement | null>) {
  const wish = useSettings((s) => s.textSize);
  useEffect(() => {
    let last = 0;
    const fit = () => { const z = zoomFor(wish, window.innerWidth, window.innerHeight); if (z === last) return; last = z; root.current?.style.setProperty("--z", String(z)); rules(z); };
    fit(); window.addEventListener("resize", fit);
    return () => { window.removeEventListener("resize", fit); rules(1); };
  }, [wish, root]);
}
