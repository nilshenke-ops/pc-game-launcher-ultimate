// The keyboard in windows: an opening window takes the focus, Tab stays inside, the arrows move within a row of choices,
// and closing gives the focus back to the button that opened it.
import { useEffect, type RefObject } from "react";
import { ui, walks } from "../store";

const STOPS = "button:not([disabled]), input:not([disabled]), textarea, select, summary, a[href]";
const seen = (e: HTMLElement) => e.getClientRects().length > 0;

export function useFocus(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let layer: HTMLElement | null = null, from: HTMLElement | null = null;
    const look = () => {
      const top = [...el.querySelectorAll<HTMLElement>(".ab-shade")].at(-1) ?? null;
      if (top === layer) return;
      const before = layer; layer = top;
      if (top) {
        const box = top.querySelector<HTMLElement>(".ab-plate") ?? top;
        box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.tabIndex = -1;
        if (!before) from = document.activeElement as HTMLElement | null;
        if (!top.contains(document.activeElement)) box.focus({ preventScroll: true });
      } else if (from?.isConnected && !walks()) from.focus({ preventScroll: true });
    };
    const key = (e: KeyboardEvent) => {
      const at = document.activeElement as HTMLElement | null;
      if (ui().catching) return;
      if (e.key === "Tab") {
        const box = layer ?? (ui().table && !el.querySelector(".ab-table")?.contains(at) ? el.querySelector<HTMLElement>(".ab-table") : null);
        if (!box) return;
        const list = [...box.querySelectorAll<HTMLElement>(STOPS)].filter(seen), i = at ? list.indexOf(at) : -1;
        if (!list.length || (i > 0 && i < list.length - 1) || (i === 0 && !e.shiftKey && list.length > 1) || (i > 0 && e.shiftKey)) return;
        e.preventDefault(); list.at(e.shiftKey ? -1 : 0)!.focus();
      } else if (e.key.startsWith("Arrow") && at?.getAttribute("role") === "radio") {
        const list = [...(at.closest("[role=radiogroup]")?.querySelectorAll<HTMLElement>("[role=radio]:not([disabled])") ?? [])], i = list.indexOf(at);
        if (list.length < 2) return;
        const next = list[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length];
        e.preventDefault(); e.stopPropagation(); next.focus(); next.click();
      }
    };
    const watch = new MutationObserver(look); watch.observe(el, { childList: true, subtree: true });
    window.addEventListener("keydown", key, true);
    return () => { watch.disconnect(); window.removeEventListener("keydown", key, true); };
  }, [root]);
}
