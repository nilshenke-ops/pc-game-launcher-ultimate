// All windows by name, and the parts they share.
import type { Game } from "../game";
import { item } from "../data/items";
import type { RecipeDef } from "../data/recipes";
import { count } from "../sim/inventory";
import { btn, div, h, span, sym, type Live } from "./dom";
import { num, t } from "./i18n";
import type { UI } from "./ui";
import { BUILD_PANELS } from "./pan-build";
import { PLACE_PANELS } from "./pan-place";
import { WORLD_PANELS } from "./pan-world";
import { COOP_PANELS } from "./pan-coop";
import { STAT_PANELS } from "./pan-stats";
import { SYSTEM_PANELS } from "./pan-system";
export interface PanelCtx { g: Game; ui: UI; live: Live; arg: unknown; refresh: () => void }
export interface PanelDef { title: string; body: Node | Node[]; size?: "wide" | "slim"; icon?: Node; tools?: Node; pause?: boolean; close?: () => void }
export type PanelFn = (c: PanelCtx) => PanelDef;
export const PANELS: Record<string, PanelFn> = {};
export function registerPanels() { Object.assign(PANELS, BUILD_PANELS, WORLD_PANELS, PLACE_PANELS, STAT_PANELS, SYSTEM_PANELS, COOP_PANELS); }

/** what a thing costs, missing parts in red */
export const needs = (c: PanelCtx, cost: [string, number][], have?: (k: string) => number) => div("row wrap", cost.map(([k, n]) => { const has = have ?? ((q: string) => count(c.g.sim.g.player.inv, q) + (c.g.sim.g.depot[q] ?? 0)), v = c.live.text(() => `${num(Math.min(has(k), 99999))}/${num(n)}`, "num"), e = h("span", { class: "need", title: t(`item.${k}`) }, c.g.icons.item(k, "ic s"), v); c.live.cls(e, "miss", () => has(k) < n); return e; }));
export const rates = (c: PanelCtx, r: RecipeDef, k = 1) => div("row wrap", side(c, r.in, k), sym("right", "dim"), side(c, r.out, k));
const side = (c: PanelCtx, l: [string, number][], k: number) => l.map(([i, n]) => h("span", { class: "need", title: t(`item.${i}`) }, c.g.icons.item(i, "ic s"), span("num", `${num(n * k, 1)}`)));
export const recipeName = (id: string) => (/^[ab]_/.test(id) ? t(`recipe.${id}`) : t(`item.${id}`));
export function tabs(list: [string, string][], cur: string, pick: (k: string) => void) { const box = div("tabs", list.map(([k, n]) => { const b = btn(k === cur ? "on" : "", () => pick(k), n); b.setAttribute("aria-pressed", String(k === cur)); return b; }));
  // on low screens the row scrolls sideways: keep the chosen tab in view and fade the side that goes on
  const mark = () => { box.classList.toggle("l", box.scrollLeft > 4); box.classList.toggle("r", box.scrollLeft + box.clientWidth < box.scrollWidth - 4); }; box.addEventListener("scroll", mark, { passive: true });
  requestAnimationFrame(() => { const b = box.querySelector<HTMLElement>(".on"); if (b && box.scrollWidth > box.clientWidth + 4) box.scrollLeft += b.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - b.offsetWidth) / 2; mark(); }); return box; }
/** a round slot with picture and amount */
export function slot(c: PanelCtx, id: string | null, n: number | null, click?: (e: MouseEvent) => void, more: Record<string, unknown> = {}) { return h("button", { class: `gw-slot ${id ? "" : "empty"}`, type: "button", title: id ? `${t(`item.${id}`)}${n !== null ? ` · ${num(n)}` : ""}` : "", "aria-label": id ? `${t(`item.${id}`)} ${n ?? ""}` : t("ui.empty"), on: { ...(click ? { click } : {}) }, ...more }, id ? c.g.icons.item(id) : null, id && n !== null ? h("em", null, num(Math.floor(n))) : null); }
/** the rucksack; a click hands the stack over */
export function bag(c: PanelCtx, give?: (id: string, n: number) => void) {
  const inv = () => c.g.sim.g.player.inv; return c.live.dyn("slots", () => inv().map((s) => (s ? `${s.i}${s.n}` : "")).join(), () => inv().map((s) => slot(c, s?.i ?? null, s && item(s.i).stack > 1 ? s.n : s ? s.n > 1 ? s.n : null : null, s && give ? (e) => give(s.i, e.shiftKey ? count(inv(), s.i) : s.n) : undefined)));
}
/** an empty window says what makes sense next, with the way there */
export const empty = (text: string, label?: string, go?: () => void, icon = "right") => div("gw-empty", div("gw-rose", sym(icon)), h("p", null, text), label && go ? btn("go", go, label) : null);
type Bit = Node | string | null | undefined | Bit[]; export const list = (...k: Bit[]) => div("col", ...k);
export const head = (s: string, ...k: Node[]) => div("row", h("h3", { class: "grow" }, s), ...k);
