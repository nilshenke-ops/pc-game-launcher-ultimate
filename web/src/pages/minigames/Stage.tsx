// Responsive full-screen stage (3.152): the field always fits the screen – portrait or landscape, phone, tablet or PC.
// Portrait: bar on top, field in the middle (as large as it gets), controls below. Landscape on small screens: controls left and right of the field.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft } from "lucide-react";
import { t } from "../../lib/i18n";
import { portalRoot } from "./shared";

/** True on a screen that is wider than tall and short (phone / small tablet held sideways). */
export function useWide(): boolean {
  const q = () => typeof window !== "undefined" && window.innerWidth > window.innerHeight && window.innerHeight < 720;
  const [w, setW] = useState(q);
  useEffect(() => { const f = () => setW(q()); window.addEventListener("resize", f); window.addEventListener("orientationchange", f); return () => { window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); }; }, []);
  return w;
}
export interface StageProps { onBack: () => void; bg: string; top?: ReactNode; left?: ReactNode; right?: ReactNode; aspect: (wide: boolean) => number; children: (size: { w: number; h: number }, wide: boolean) => ReactNode }
export function Stage({ onBack, bg, top, left, right, aspect, children }: StageProps) {
  const wide = useWide(), area = useRef<HTMLDivElement>(null), [size, setSize] = useState({ w: 300, h: 200 }), ar = aspect(wide);
  useLayoutEffect(() => {
    const el = area.current; if (!el) return;
    const fit = () => {
      const cs = getComputedStyle(el), cw = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ch = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); if (cw < 20 || ch < 20) return;
      const w = Math.min(cw, ch * ar), h = w / ar;
      setSize((o) => (Math.abs(o.w - w) < 1 && Math.abs(o.h - h) < 1 ? o : { w: Math.floor(w), h: Math.floor(h) }));
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, [ar, wide]);
  return createPortal(
    <div className={`stg ${wide ? "wide" : ""}`} style={{ background: bg }}>
      <button type="button" className="stg-back" onClick={onBack} aria-label={t("Zurück")}><ArrowLeft size={22} /></button>
      <div className="stg-top">{top}</div>
      <div className="stg-area" ref={area}>{children(size, wide)}</div>
      <div className="stg-pads"><div className="stg-pl">{left}</div><div className="stg-pr">{right}</div></div>
    </div>,
    portalRoot(),
  );
}
/** Big touch button for held controls (works with several fingers at once). */
export function HoldBtn({ children, onDown, onUp, color, size = "m", label }: { children: ReactNode; onDown: () => void; onUp: () => void; color: string; size?: "s" | "m" | "l"; label: string }) {
  return (
    <button type="button" className={`stg-btn ${size}`} style={{ background: color }} aria-label={label}
      onPointerDown={(e) => { e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ } onDown(); }}
      onPointerUp={onUp} onPointerCancel={onUp} onLostPointerCapture={onUp} onContextMenu={(e) => e.preventDefault()}>{children}</button>
  );
}
