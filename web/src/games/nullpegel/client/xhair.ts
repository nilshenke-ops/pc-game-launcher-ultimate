// Crosshairs: nine shapes, drawn the same in the match and in the settings, and a short code to pass one on.
import type { Crosshair } from "./settings";

export const SHAPES: [string, string][] = [["Kreuz", "Cross"], ["T-Form", "T shape"], ["Punkt", "Dot"], ["Kreis", "Circle"], ["Kreis mit Kreuz", "Circle with cross"], ["Diagonal", "Diagonal"], ["Winkel", "Chevron"], ["Waagerecht", "Horizontal"], ["Klammern", "Brackets"]];
/** Draws around (cx, cy); `spread` = extra gap from inaccuracy in pixels. */
export function drawCross(c: CanvasRenderingContext2D, ch: Crosshair, cx: number, cy: number, spread: number, dotOnly = false) {
  const gap = Math.max(0, ch.gap) + spread, len = ch.size, th = ch.thick, k = ch.shape, bars: [number, number, number, number][] = [], lines: [number, number, number, number][] = []; let ring = 0;
  const across = () => bars.push([cx - gap - len, cy - th / 2, len, th], [cx + gap, cy - th / 2, len, th]), below = () => bars.push([cx - th / 2, cy + gap, th, len]), above = () => bars.push([cx - th / 2, cy - gap - len, th, len]);
  if (!dotOnly) {
    if (k === 0) { across(); below(); above(); } else if (k === 1) { across(); below(); } else if (k === 3) ring = gap + len / 2; else if (k === 4) { ring = gap + len; across(); below(); above(); }
    else if (k === 5) for (const a of [1, 3, 5, 7]) { const x = Math.cos(a * Math.PI / 4), y = Math.sin(a * Math.PI / 4); lines.push([cx + x * gap, cy + y * gap, cx + x * (gap + len), cy + y * (gap + len)]); }
    else if (k === 6) lines.push([cx, cy + spread, cx - len, cy + spread + len], [cx, cy + spread, cx + len, cy + spread + len]); else if (k === 7) across();
    else if (k === 8) for (const s of [-1, 1]) { const x = cx + s * (gap + len / 2); bars.push([x - th / 2, cy - len, th, len * 2]); for (const y of [cy - len, cy + len - th]) bars.push([s < 0 ? x - th / 2 : x - len / 2 + th / 2, y, len / 2, th]); }
  }
  if (ch.dot || k === 2 || dotOnly) bars.push([cx - th / 2, cy - th / 2, th, th]);
  c.save(); c.globalAlpha = ch.alpha; c.lineCap = "butt";
  for (const pass of ch.outline ? [1, 0] : [0]) {
    c.fillStyle = c.strokeStyle = pass ? "rgba(0,0,0,0.85)" : ch.color; c.lineWidth = th + pass * 2;
    if (ring) { c.beginPath(); c.arc(cx, cy, ring, 0, Math.PI * 2); c.stroke(); }
    if (lines.length) { c.beginPath(); for (const [x0, y0, x1, y1] of lines) { c.moveTo(x0, y0); c.lineTo(x1, y1); } c.stroke(); }
    for (const [x, y, w, h] of bars) c.fillRect(x - pass, y - pass, w + pass * 2, h + pass * 2);
  }
  c.restore();
}
const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Code of ten characters groups: „NP-…“ holds everything, nothing else is read from it. */
export function toCode(ch: Crosshair): string {
  const f = (ch.dot ? 1 : 0) | (ch.outline ? 2 : 0) | (ch.dynamic ? 4 : 0) | (ch.recoil ? 8 : 0), n = [ch.shape, ch.size, ch.thick * 2, ch.gap, Math.round(ch.alpha * 20), f].map((v) => Math.round(v).toString(36).slice(-1)).join(""), rgb = parseInt(ch.color.slice(1), 16).toString(36).padStart(5, "0"), body = n + rgb;
  return `NP-${body}${sum(body)}`.toUpperCase();
}
const sum = (s: string) => ([...s].reduce((a, c, i) => a + c.charCodeAt(0) * (i + 3), 0) % 36).toString(36);
export function fromCode(text: string): Crosshair | null {
  const m = /^\s*NP-([0-9a-z]{11})([0-9a-z])\s*$/i.exec(text); if (!m) return null; const b = m[1].toLowerCase(); if (sum(b) !== m[2].toLowerCase()) return null;
  const [k, size, th, gap, al, f] = [...b.slice(0, 6)].map((c) => parseInt(c, 36)), rgb = parseInt(b.slice(6), 36); if (k >= SHAPES.length || rgb > 0xffffff) return null;
  return { shape: k, size: lim(size, 1, 20), thick: lim(th / 2, 1, 6), gap: lim(gap, 0, 14), alpha: lim(al / 20, 0.2, 1), dot: !!(f & 1), outline: !!(f & 2), dynamic: !!(f & 4), recoil: !!(f & 8), color: `#${rgb.toString(16).padStart(6, "0")}` };
}
