// Tap feedback (3.205): a soft light wave spreads from the finger inside whatever was tapped – buttons, chips,
// segment pills, cards and tiles – clipped to its rounded shape, plus a tiny haptic tick on phones.
// One delegated listener for the whole app; the wave lives in a fixed layer so no element's layout is touched.
const SEL = 'button, a.btn, [role="button"], .chip, .card.tappable, .mg-tile, a.game-card, .home-tile, .app-tile';
const SKIP = ".stg-tap, .stg-btn, .no-fx, .cv, canvas, input, textarea, select, [data-no-fx]";

export function tapTarget(el: Element | null): HTMLElement | null {
  const t = el?.closest?.(SEL) as HTMLElement | null;
  if (!t || t.closest(SKIP) || (t as HTMLButtonElement).disabled || t.getAttribute("aria-disabled") === "true") return null;
  return t;
}

/** Light wave on dark surfaces, dark wave on light ones – judged from the tapped element's own background. */
export function waveColor(bg: string): string {
  const m = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
  if (!m || (m[4] !== undefined && Number(m[4]) < 0.35)) return "rgba(255,255,255,.32)";
  const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
  return lum > 0.62 ? "rgba(15,23,42,.16)" : "rgba(255,255,255,.34)";
}

let started = false;
export function startTapFx() {
  if (started || typeof document === "undefined") return; started = true;
  let layer: HTMLDivElement | null = null;
  document.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    if (document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = tapTarget(e.target as Element); if (!el) return;
    const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.width * r.height > 600 * 600) return;
    if (!layer || !layer.isConnected) { layer = document.createElement("div"); layer.className = "tapfx-layer"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
    // above dialogs/fullscreen stages: the layer follows the element's stacking only visually, it never takes clicks
    const cs = getComputedStyle(el), box = document.createElement("span"), dot = document.createElement("i");
    box.className = "tapfx"; box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${cs.borderRadius}`;
    const size = Math.hypot(r.width, r.height) * 2.1, x = e.clientX - r.left, y = e.clientY - r.top;
    dot.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;background:radial-gradient(circle, ${waveColor(cs.backgroundColor)} 0 38%, transparent 70%)`;
    box.appendChild(dot); layer.appendChild(box);
    const done = () => { box.classList.add("out"); setTimeout(() => box.remove(), 380); };
    const up = () => { window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); setTimeout(done, 140); };
    window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    setTimeout(() => { if (box.isConnected && !box.classList.contains("out")) done(); }, 1600);
    if (e.pointerType === "touch") navigator.vibrate?.(4);
  }, { capture: true, passive: true });
}
