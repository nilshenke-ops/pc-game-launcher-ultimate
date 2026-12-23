// Tap feedback for the whole app (3.205, rebuilt in 3.211): one delegated listener, one feeling everywhere.
// Whatever is tapped sinks in a little and springs back, and a soft wave of light spreads from the finger.
//  - Only `scale` and `opacity` are animated (Web Animations), so nothing is laid out again and hover/tilt transforms stay untouched.
//  - The depth follows the size: a small icon gives way clearly, a wide card only by a few pixels.
//  - A finger that starts to scroll triggers nothing; a very quick tap still plays completely.
//  - Runs in the light mode of phones as well; with "reduce motion" nothing moves, polish.css dims the pressed element instead.
const SEL = 'button, a[href], summary, [role="button"], [role="tab"], [role="menuitem"], [role="option"], .chip, .card.tappable, .mg-tile, .home-tile, .app-tile';
const SKIP = ".absaufen, .stg-tap, .stg-btn, .no-fx, .cv, canvas, input, textarea, select, [data-no-fx]";
/** Keys that already travel down like real ones keep their own movement and only get the wave. */
const OWN = ".chx-cbtns button, .chx-rv-go, .wj-btns button, .wj-act button, .so-pad button, .di-play, .bp-again, .bp-mbtn, .bp-gear, .sm-pad, .bottom-nav a, .bottom-nav button";

const DOWN = 90, TOUCH_WAIT = 55, SLOP = 12;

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

/** How far something sinks in: about 6 px over its longer side, never less than 1 % or more than 10 %. */
export function pressScale(w: number, h: number): number {
  return Math.round(Math.min(0.99, Math.max(0.9, 1 - 6 / Math.max(w, h, 1))) * 1000) / 1000;
}

/** Decided in prefs.ts: the app's own "reduce motion" (or the system's, if the app follows it). */
const calm = () => document.documentElement.dataset.tap === "off";
const running = new WeakMap<Element, { base: number; anims: Animation[] }>();
let layer: HTMLDivElement | null = null;

/** Starts the press and returns the function that lets go again. */
function press(el: HTMLElement, at: { x: number; y: number } | null): () => void {
  const r = el.getBoundingClientRect();
  if (r.width < 8 || r.height < 8 || typeof el.animate !== "function") return () => {};
  const cs = getComputedStyle(el);
  if (cs.display === "inline") return () => {}; // links inside a sentence
  const before = running.get(el), base = before?.base ?? (parseFloat(cs.scale) || 1), t0 = performance.now();
  const color = waveColor(cs.backgroundColor), radius = cs.borderRadius;
  // ---- reading is finished, from here on only writing
  before?.anims.forEach((a) => a.cancel());
  const depth = el.matches(OWN) ? 1 : pressScale(r.width, r.height), anims: Animation[] = [];
  running.set(el, { base, anims });
  const sink = (n: HTMLElement, b: number) => { if (depth < 1) anims.push(n.animate([{ scale: `${b}` }, { scale: `${b * depth}` }], { duration: DOWN, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" })); };
  sink(el, base);

  let box: HTMLSpanElement | null = null;
  if (r.width * r.height <= 600 * 600) {
    // in fullscreen only the fullscreen element is painted, so the wave has to live in there
    const home = document.fullscreenElement ?? document.body;
    if (!layer) { layer = document.createElement("div"); layer.className = "tapfx-layer"; layer.setAttribute("aria-hidden", "true"); }
    if (layer.parentNode !== home) home.appendChild(layer);
    while (layer.childElementCount > 5) layer.firstElementChild!.remove();
    const dot = document.createElement("i"), x = at ? at.x - r.left : r.width / 2, y = at ? at.y - r.top : r.height / 2;
    const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 1.45;
    box = document.createElement("span"); box.className = "tapfx";
    box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${radius}`;
    dot.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;background:radial-gradient(circle, ${color} 0 38%, transparent 70%)`;
    box.appendChild(dot); layer.appendChild(box); sink(box, 1);
    dot.animate([{ transform: "scale(.08)" }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
  }

  let gone = false;
  return () => {
    if (gone) return; gone = true;
    setTimeout(() => {
      const mine = running.get(el)?.anims === anims;
      const back = (n: HTMLElement, b: number) => n.animate([{ scale: `${b * depth}` }, { scale: `${b}` }], { duration: 300, easing: "cubic-bezier(.3,1.7,.5,1)" });
      const old = anims.splice(0);
      if (mine && depth < 1 && el.isConnected) { const a = back(el, base); anims.push(a); a.onfinish = () => { if (running.get(el)?.anims === anims) running.delete(el); }; }
      else if (mine) running.delete(el);
      if (box) {
        const b = box;
        if (!el.isConnected) b.remove(); // the tap opened another page: no ghost of the old button on top of it
        else { if (depth < 1) back(b, 1); const f = b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, delay: 60, easing: "ease-out", fill: "forwards" }); f.onfinish = f.oncancel = () => b.remove(); }
      }
      old.forEach((a) => a.cancel());
    }, Math.max(0, DOWN - (performance.now() - t0)));
  };
}

let started = false;
export function startTapFx() {
  if (started || typeof document === "undefined") return; started = true;
  document.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || !e.isPrimary || calm()) return;
    const el = tapTarget(e.target as Element); if (!el) return;
    const at = { x: e.clientX, y: e.clientY }, touch = e.pointerType === "touch";
    let release: (() => void) | null = null, wait = 0;
    const go = () => { wait = 0; if (!el.isConnected) return; release = press(el, at); if (touch) navigator.vibrate?.(4); };
    const end = (finish: boolean) => {
      window.removeEventListener("pointerup", up, true); window.removeEventListener("pointercancel", cancel, true); window.removeEventListener("pointermove", move, true);
      if (wait) { clearTimeout(wait); wait = 0; if (finish) go(); }
      release?.();
    };
    const up = (ev: PointerEvent) => { if (ev.pointerId === e.pointerId) end(true); };
    const cancel = (ev: PointerEvent) => { if (ev.pointerId === e.pointerId) end(false); };
    const move = (ev: PointerEvent) => { if (ev.pointerId === e.pointerId && Math.hypot(ev.clientX - at.x, ev.clientY - at.y) > SLOP) end(false); };
    window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", cancel, true); window.addEventListener("pointermove", move, { capture: true, passive: true });
    if (touch) wait = window.setTimeout(go, TOUCH_WAIT); else go();
  }, { capture: true, passive: true });
  // Enter and Space answer in the same way (a real click without a pointer has detail 0)
  document.addEventListener("click", (e) => {
    if (!e.isTrusted || e.detail !== 0 || (e as PointerEvent).pointerType || calm()) return;
    const el = tapTarget(e.target as Element); if (el) press(el, null)();
  }, { capture: true, passive: true });
}
