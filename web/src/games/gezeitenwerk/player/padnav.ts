// Menus and windows with a gamepad: move the focus in space, press, slide, scroll, switch tabs.
const PICK = 'button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]';
type Dir = "left" | "right" | "up" | "down";
export interface Box { left: number; right: number; top: number; bottom: number }
/** index of the best neighbour in a direction, -1 if there is none */
export function neighbour(from: Box, all: Box[], dir: Dir): number {
  const cx = (from.left + from.right) / 2, cy = (from.top + from.bottom) / 2, flat = dir === "left" || dir === "right", sign = dir === "right" || dir === "down" ? 1 : -1; let best = -1, score = 1e9;
  all.forEach((b, i) => {
    const dx = (b.left + b.right) / 2 - cx, dy = (b.top + b.bottom) / 2 - cy, along = (flat ? dx : dy) * sign; if (along < 3) return;
    // boxes that overlap on the other axis are straight ahead
    const gap = flat ? Math.max(0, b.top - from.bottom, from.top - b.bottom) : Math.max(0, b.left - from.right, from.left - b.right), off = Math.abs(flat ? dy : dx), s = along + gap * 3 + off * 0.35 + (gap > 0 ? 40 : 0); if (s < score) { score = s; best = i; }
  });
  return best;
}
export class PadNav {
  private wait = 0; private last: Dir | null = null; private at: Box | null = null; private where = "";
  /** scope: the window on top or the start menu */
  constructor(private scope: () => HTMLElement | null) {}
  /** small buttons that sit on top of a tile (favourites) are left out, they would be in the way at every step */
  private list(): HTMLElement[] { const l = this.all(), r = l.map((e) => e.getBoundingClientRect()); return l.filter((_, i) => !r.some((q, j) => j !== i && q.left <= r[i].left && q.right >= r[i].right && q.top <= r[i].top && q.bottom >= r[i].bottom && q.width * q.height > r[i].width * r[i].height * 2)); }
  private all(): HTMLElement[] { const s = this.scope(); return s ? [...s.querySelectorAll<HTMLElement>(PICK)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; }) : []; }
  private scroller(e: HTMLElement | null): HTMLElement | null { for (let p = e; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p; return null; }
  private get name() { return this.scope()?.getAttribute("aria-label") ?? ""; }
  private focus(e: HTMLElement) { e.focus({ focusVisible: true } as FocusOptions); e.scrollIntoView({ block: "nearest", inline: "nearest" }); this.at = e.getBoundingClientRect(); this.where = this.name; e.dispatchEvent(new MouseEvent("mouseenter")); }
  /** the focused element; a window that was built anew gives back the one at the same place */
  private current(l: HTMLElement[]): HTMLElement | null {
    const a = document.activeElement as HTMLElement | null; if (a && l.includes(a)) return a; const o = this.at; if (!o || this.where !== this.name) return null;
    let best: HTMLElement | null = null, d = 1e9; for (const e of l) { const r = e.getBoundingClientRect(), q = Math.hypot(r.left - o.left, r.top - o.top); if (q < d) { d = q; best = e; } } if (best) this.focus(best); return best;
  }
  private first(l: HTMLElement[]) { const e = l.find((x) => !x.closest("header")) ?? l[0]; if (e) this.focus(e); }
  press() { const l = this.list(), a = this.current(l); if (!a) this.first(l); else if (!(a instanceof HTMLInputElement && a.type === "range")) { this.at = a.getBoundingClientRect(); a.click(); } }
  /** shoulder buttons: the next tab */
  tab(step: number) { const l = [...(this.scope()?.querySelectorAll<HTMLElement>(".tabs") ?? [])][0]?.querySelectorAll<HTMLElement>("button"); if (!l || l.length < 2) return; const i = [...l].findIndex((e) => e.classList.contains("on")), b = l[(i + step + l.length) % l.length]; this.focus(b); b.click(); }
  private fire(e: HTMLElement) { e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }
  move(d: Dir) {
    const l = this.list(), a = this.current(l); if (!a) { this.first(l); return; } const step = d === "right" ? 1 : d === "left" ? -1 : 0;
    if (step && a instanceof HTMLInputElement && a.type === "range") { const was = a.value; if (step > 0) a.stepUp(); else a.stepDown(); if (a.value !== was) this.fire(a); return; }
    if (step && a instanceof HTMLSelectElement) { const n = a.selectedIndex + step; if (n >= 0 && n < a.options.length) { a.selectedIndex = n; this.fire(a); } return; }
    const rest = l.filter((e) => e !== a), i = neighbour(a.getBoundingClientRect(), rest.map((e) => e.getBoundingClientRect()), d); if (i >= 0) this.focus(rest[i]); else if (!step) this.scroller(a)?.scrollBy({ top: d === "down" ? 120 : -120 });
  }
  /** stick and d-pad with repeat; the right stick scrolls */
  update(dt: number, x: number, y: number, scroll: number) {
    if (scroll) { const l = this.list(); (this.scroller(this.current(l)) ?? this.scroller(this.scope()?.querySelector<HTMLElement>(".gw-body") ?? null))?.scrollBy({ top: scroll * 900 * dt }); if (document.activeElement && this.at) this.at = document.activeElement.getBoundingClientRect(); }
    const d: Dir | null = Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up"; if (!d) { this.last = null; this.wait = 0; return; }
    if (d !== this.last) { this.last = d; this.wait = 0.38; this.move(d); return; } this.wait -= dt; if (this.wait <= 0) { this.wait = 0.11; this.move(d); }
  }
}
