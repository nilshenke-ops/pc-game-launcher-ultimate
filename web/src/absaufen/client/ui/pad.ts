// Controller in menus and panels: the cross or the left stick moves the focus, A (Cross) presses, B (Circle) goes back.
// Walking with the controller lives in engine/input.ts.
import { useEffect, type RefObject } from "react";
import { inPanel, setUi, ui } from "../store";
import { game } from "../game";

const PS = /054c|playstation|dualsense|dualshock|wireless controller/i;
export function firstPad(): Gamepad | null {
  for (const p of navigator.getGamepads?.() ?? []) if (p?.connected && p.mapping === "standard") return p;
  return null;
}
/** Everything that can be pressed in the topmost layer. */
function targets(root: HTMLElement): HTMLElement[] {
  const layer = [...root.querySelectorAll<HTMLElement>(".ab-shade")].at(-1) ?? (ui().table ? root.querySelector<HTMLElement>(".ab-table") : null) ?? root;
  return [...layer.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), summary, a[href]")].filter((e) => e.getClientRects().length > 0 && !e.closest(".ab-touch, .ab-touch-top"));
}
const main = (list: HTMLElement[]) => list.find((e) => e.classList.contains("ab-main")) ?? list[0];
function nearest(from: HTMLElement, list: HTMLElement[], dx: number, dy: number): HTMLElement | null {
  const a = from.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  if (dy) { // the steps at the side of a window are a column of their own: up and down do not wander between it and the page
    const side = from.closest("nav"), own = list.filter((e) => e.closest("nav") === side);
    if (own.some((e) => e !== from && (e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2 - ay) * dy >= 4)) list = own;
  } else { // sideways the same line comes first
    const line = list.filter((e) => { const r = e.getBoundingClientRect(); return e !== from && (r.left + r.width / 2 - ax) * dx >= 4 && r.top < a.bottom && r.bottom > a.top; });
    if (line.length) list = line;
  }
  if (dy) { // nothing straight above or below: the next line comes first, even if its button stands far to the side
    const ahead = list.filter((e) => e !== from).map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => (r.top + r.height / 2 - ay) * dy >= 4 && (dy > 0 ? r.top - a.bottom : a.top - r.bottom) > -4);
    if (ahead.length && !ahead.some(({ r }) => r.left < a.right && r.right > a.left)) {
      const line = ahead.reduce((p, q) => ((q.r.top + q.r.bottom - p.r.top - p.r.bottom) * dy < 0 ? q : p)).r;
      return ahead.filter(({ r }) => r.top < line.bottom && r.bottom > line.top).reduce((p, q) => (Math.abs(q.r.left + q.r.width / 2 - ax) < Math.abs(p.r.left + p.r.width / 2 - ax) ? q : p)).e;
    }
  }
  let best: HTMLElement | null = null, score = Infinity;
  for (const e of list) {
    if (e === from) continue;
    const r = e.getBoundingClientRect();
    const x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay;
    if (x * dx + y * dy < 4) continue;
    // the gap in the wanted direction, plus a penalty for being off to the side: so the next row comes before the one behind it
    const gx = Math.max(0, r.left - a.right, a.left - r.right), gy = Math.max(0, r.top - a.bottom, a.top - r.bottom);
    const s = dx ? gx + gy * 2.5 + Math.abs(y) * 0.25 : gy + gx * 2.5 + Math.abs(x) * 0.25;
    if (s < score) { score = s; best = e; }
  }
  return best;
}
export function moveFocus(root: HTMLElement, dx: number, dy: number) {
  const list = targets(root), now = document.activeElement as HTMLElement | null;
  if (!list.length) return;
  if (!now || !list.includes(now)) { main(list).focus(); return; }
  if (dx && now instanceof HTMLInputElement && now.type === "range") { if (dx > 0) now.stepUp(); else now.stepDown(); now.dispatchEvent(new Event("input", { bubbles: true })); return; }
  nearest(now, list, dx, dy)?.focus();
}

export function usePad(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let id = 0, was: boolean[] = [], dir = "", next = 0, held = 0, seen = false;
    const frame = (t: number) => {
      id = requestAnimationFrame(frame);
      const p = firstPad(), el = root.current;
      if (el?.querySelector(".ab-sport-play")) { was = p?.buttons.map((b) => b.pressed) ?? []; return; } // during a match the buttons belong to the sport
      if (!p || !el) { if (seen) { seen = false; was = []; if (ui().pad) setUi({ pad: "", touch: matchMedia("(pointer: coarse)").matches }); } return; }
      seen = true;
      if (ui().catching) { was = p.buttons.map((q) => q.pressed); return; } // the settings wait for a new button
      const b = p.buttons.map((q) => q.pressed), hit = (i: number) => b[i] && !was[i];
      if (!ui().pad && (b.some((x, i) => x && !was[i]) || p.axes.some((x) => Math.abs(x) > 0.6))) { setUi({ pad: PS.test(p.id) ? "ps" : "xbox", touch: false }); game.world?.input.unlock(); }
      if (ui().pad && inPanel()) {
        const list = targets(el);
        // a new panel opened or the pressed button vanished: continue at its main button
        if (list.length && !list.includes(document.activeElement as HTMLElement)) main(list).focus({ preventScroll: true });
        const d = b[12] || p.axes[1] < -0.6 ? "0,-1" : b[13] || p.axes[1] > 0.6 ? "0,1" : b[14] || p.axes[0] < -0.6 ? "-1,0" : b[15] || p.axes[0] > 0.6 ? "1,0" : "";
        held = d === dir ? held + 1 : 0; // a tap is a tap, however slow the pictures come: repeating takes time and several of them
        if (d && (d !== dir || (t > next && held > 5))) { const [x, y] = d.split(",").map(Number); moveFocus(el, x, y); next = t + (d === dir ? 110 : 380); }
        dir = d;
        const y = p.axes[3] ?? 0;
        if (Math.abs(y) > 0.25) [...el.querySelectorAll<HTMLElement>(".ab-ref-page, .ab-page, .ab-body, .ab-shade, .ab-shade > .ab-plate")].filter((e) => e.scrollHeight > e.clientHeight + 4).at(-1)?.scrollBy(0, y * 14);
        if (hit(0)) (document.activeElement as HTMLElement | null)?.click?.();
        if (hit(1)) { if (ui().film) root.current?.querySelector<HTMLElement>("[data-testid=film-skip]")?.click(); else if (ui().screen !== "game" && ui().overlay !== "none") setUi({ overlay: "none" }); else if (ui().table || ui().overlay !== "none") game.world?.action("menu"); else el.querySelector<HTMLElement>("[data-back]")?.click(); }
      } else dir = "";
      was = b;
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [root]);
}
