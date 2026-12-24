import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import { COLORS } from "../../shared/balance";
import { click, phaseLeft } from "../game";
import { useCaps, type Act } from "../keys";
import { useSettings } from "../settings";
import { useUi } from "../store";
import { Shape } from "./icons";

/** Readable drawing colour on a suit colour. */
export const inkOn = (color: number) => ([0, 1, 3, 4, 6, 9, 11].includes(color) ? "#10202B" : "#F6E7C8");
export function Btn({ kind = "plain", className = "", onClick, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "main" | "plain" | "brass" | "quiet" }) {
  return <button type="button" className={`ab-btn ab-${kind} ${className}`} onClick={(e) => { click(); onClick?.(e); }} {...p} />;
}
/** Enamel sign with four brass screws, the base of every panel. */
export function Plate({ children, className = "", style, label }: { children: ReactNode; className?: string; style?: CSSProperties; label?: string }) {
  return <section className={`ab-plate ${className}`} style={style} aria-label={label}><i /><i /><i /><i />{children}</section>;
}
/** Re-renders a few times per second with the remaining seconds of the phase. */
export function useLeft(ms = 250): number {
  const [n, set] = useState(phaseLeft);
  useEffect(() => { const id = window.setInterval(() => set(phaseLeft()), ms); return () => clearInterval(id); }, [ms]);
  return n;
}
/** Money that counts up or down like a mechanical till. */
export function useCount(value: number, ms = 600): number {
  const [shown, set] = useState(value), from = useRef(value);
  useEffect(() => {
    const a = from.current, t0 = performance.now();
    if (a === value) return;
    let id = 0;
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms), v = Math.round(a + (value - a) * (1 - (1 - k) ** 3));
      from.current = v; set(v);
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [value, ms]);
  return shown;
}
export function Dot({ color, size = 16 }: { color: number; size?: number }) {
  const aid = useSettings((s) => s.colorAid);
  return <span className="ab-dot" style={{ background: COLORS[color], width: size, height: size, color: inkOn(color) }}>{aid && <Shape n={color} size={size * 0.72} />}</span>;
}
/** The key or controller button of an action; nothing on a touch screen. */
export function KeyCap({ act }: { act: Act }) { const cap = useCaps(), hide = useUi((u) => u.touch && !u.pad); useUi((u) => u.pad); return hide ? null : <kbd>{cap(act)}</kbd>; }
