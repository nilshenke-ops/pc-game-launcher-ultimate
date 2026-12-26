// The factory as a stream chart, and the chart of the power grids.
import { BUILD } from "../data/buildings";
import { RECIPE } from "../data/recipes";
import type { Game } from "../game";
import { choke, flowOf, membersOf, netName, starved, worst, type Choke, type Flow, type Good, type Group } from "../sim/flow";
import type { Net } from "../sim/sim";
import type { Ent } from "../sim/types";
import { btn, div, h, span, sym } from "./dom";
import { hasText, num, t } from "./i18n";
import { empty, recipeName, type PanelCtx } from "./panels";

/** closes the windows, marks the buildings in the world and turns the view to the nearest one */
export function showEnts(g: Game, ents: Ent[], key: string, icon: string) {
  if (!ents.length) return; const p = g.sim.g.player, far = (e: Ent) => Math.hypot(e.x - p.x, e.z - p.z), l = [...ents].sort((a, b) => far(a) - far(b)); for (const e of l.slice(0, 30)) g.pings.push({ x: e.x, y: e.y + BUILD[e.def].h, z: e.z, key, icon, until: g.sim.sec + 60 });
  const e = l[0]; g.ui.closeAll(); if (far(e) > 1) { g.yaw = Math.atan2(p.x - e.x, p.z - e.z); g.pitch = Math.max(-1.2, Math.min(1.2, Math.atan2(e.y + BUILD[e.def].h / 2 - p.y - 1.7, far(e)))); }
}
export const causeText = (c: Choke): [string, string] => (["none", "slow", "way"].includes(c.why) ? [t(`flow.${c.why}`, t(`item.${c.item}`)), t(`flow.${c.why}.d`, t(`item.${c.item}`))] : [`${t(`item.${c.item}`)}: ${t(`st.${c.why}`)}`, hasText(`sth.${c.why}`) ? t(`sth.${c.why}`) : ""]);
/** cause, solution and the way there */
export function cause(c: PanelCtx, k: Choke, title?: string) {
  const [a, b] = causeText(k), e = k.ents[0]; return div("why", sym("help"), div("grow", title ? h("b", { class: "gold" }, title) : null, h("b", { style: "display:block" }, a), div("", b), k.trail.length > 1 ? div("row wrap small dim", t("flow.trail"), k.trail.map((i, n) => [n ? sym("left") : null, c.g.icons.item(i, "ic s")])) : null), e ? btn("go", () => showEnts(c.g, k.ents, ["none", "slow", "way"].includes(k.why) ? `flow.mark.${k.why}` : `st.${k.why}`, `b:${e.def}`), sym("eye"), t("ui.show")) : null);
}
export const PERIODS: [number, string][] = [[6, "flow.p1"], [60, "flow.p10"], [360, "flow.p60"]];
export const periodBar = (cur: number, pick: (n: number) => void) => div("seg", PERIODS.map(([n, k]) => { const b = btn(n === cur ? "on" : "", () => pick(n), t(k)); b.setAttribute("aria-pressed", String(n === cur)); return b; }));

const CW = 208, RH = 84, BW = 160, BH = 66;
export function flowChart(c: PanelCtx, windows: () => number): HTMLElement {
  const { g, ui } = c, sim = g.sim; let sel = (ui.memo.flowsel as string) ?? ""; const box = div("gw-flow"), note = div(""), top = div("");
  const draw = () => {
    const f = flowOf(sim, windows()); if (!f.groups.length) { box.replaceChildren(); note.replaceChildren(); top.replaceChildren(empty(t("stats.none"), t("flow.start"), () => ui.open("build"), "hammer")); box.style.display = "none"; return; } box.style.display = ""; const keep = [box.scrollLeft, box.scrollTop];
    const w = worst(sim, f.groups); top.replaceChildren(w ? cause(c, w, t("flow.worst")) : div("row ok", sym("check"), t("flow.fine")));
    const board = div("gw-board", lines(f)); board.style.width = `${f.cols * CW + 8}px`; board.style.height = `${f.rows * RH + 8}px`; const place = (e: HTMLElement, col: number, row: number) => { e.style.left = `${col * CW + 8}px`; e.style.top = `${row * RH + 8}px`; board.append(e); }, tap = (k: string) => ({ click: () => { sel = sel === k ? "" : k; ui.memo.flowsel = sel; draw(); } });
    for (const q of f.groups) place(h("button", { type: "button", class: `gw-node ${q.key === sel ? "on" : ""} ${q.st === "run" ? "" : q.st}`, on: tap(q.key) }, g.icons.build(q.def), div("", h("b", null, nameOf(q)), span("num", t("flow.run", q.run, q.ents.length)))), q.col, q.row);
    for (const o of f.goods) place(h("button", { type: "button", class: `gw-node ware ${o.id === sel ? "on" : ""} ${o.short ? "short" : ""}`, on: tap(o.id) }, g.icons.item(o.id), div("", h("b", null, t(`item.${o.id}`)), span("num", `${num(o.made, 1)} / ${num(o.used, 1)}`))), o.col, o.row);
    box.replaceChildren(board); box.scrollLeft = keep[0]; box.scrollTop = keep[1]; const q = f.groups.find((x) => x.key === sel), o = f.goods.find((x) => x.id === sel); note.replaceChildren(q ? aboutGroup(q, f) : o ? aboutGood(o, f) : span("dim", t("flow.hint")));
  };
  const nameOf = (q: Group) => (q.rec ? recipeName(q.rec) : t(`b.${q.def}`)), aboutGroup = (q: Group, f: Flow) => { const miss = q.in.map((k) => [k, starved(sim, q, k)] as const).sort((a, b) => b[1] - a[1])[0], still = q.ents.filter((e) => e.st !== "run"); if (miss && miss[1] > 0) return cause(c, choke(sim, miss[0], f.groups), `${nameOf(q)}: ${t("flow.lacks", t(`item.${miss[0]}`))}`); return div("card row wrap", g.icons.build(q.def), div("grow", h("h3", null, `${q.ents.length} × ${t(`b.${q.def}`)}`), div("", t(`st.${q.st}`), q.st !== "run" && hasText(`sth.${q.st}`) ? `. ${t(`sth.${q.st}`)}` : "")), btn("", () => showEnts(g, still.length ? still : q.ents, `st.${still[0]?.st ?? "run"}`, `b:${q.def}`), sym("eye"), t("ui.show")), q.ents.length === 1 ? btn("", () => ui.open("machine", q.ents[0]), t("flow.open")) : null); };
  const aboutGood = (o: Good, f: Flow) => { if (o.to.some((q) => starved(sim, q, o.id))) return cause(c, choke(sim, o.id, f.groups)); const l = (o.from.length ? o.from : o.to).flatMap((q) => q.ents); return div("card row wrap", g.icons.item(o.id), div("grow", h("h3", null, t(`item.${o.id}`)), div("num", t("flow.rate", num(o.made, 1), num(o.used, 1), num(o.made - o.used, 1)))), l.length ? btn("", () => showEnts(g, l, `item.${o.id}`, `i:${o.id}`), sym("eye"), t("ui.show")) : null); };
  const lines = (f: Flow) => { const S = "http://www.w3.org/2000/svg", s = document.createElementNS(S, "svg"); s.setAttribute("width", String(f.cols * CW + 8)); s.setAttribute("height", String(f.rows * RH + 8)); s.setAttribute("aria-hidden", "true"); const link = (a: { col: number; row: number }, b: { col: number; row: number }, rate: number, cls: string) => { const p = document.createElementNS(S, "path"), x0 = a.col * CW + 8 + BW, y0 = a.row * RH + 8 + BH / 2, x1 = b.col * CW + 8, y1 = b.row * RH + 8 + BH / 2, k = Math.max(26, Math.abs(x1 - x0) * 0.45); p.setAttribute("d", `M${x0} ${y0}C${x0 + k} ${y0} ${x1 - k} ${y1} ${x1} ${y1}`); p.setAttribute("stroke-width", String(Math.min(11, 2 + Math.log2(1 + rate) * 1.1))); p.setAttribute("class", cls); s.append(p); };
    for (const o of f.goods) { for (const q of o.from) link(q, o, o.made / o.from.length, o.made > 0.01 ? "live" : ""); for (const q of o.to) link(o, q, o.used / o.to.length, starved(sim, q, o.id) ? "short" : o.used > 0.01 ? "live" : ""); } return s; };
  let last = -1; c.live.run(() => { const n = Math.floor(sim.g.tick / 60); if (n !== last) { last = n; draw(); } }); const all = div("gw-flowpan", top, box, note); (all as HTMLElement & { redraw?: () => void }).redraw = draw; return all;
}
void RECIPE;

// ---- power ----
export const netTitle = (n: Net, i: number) => netName(n) ?? t("power.net", i + 1);
/** all grids from above, the chosen one bright */
export function netMap(c: PanelCtx, nets: () => Net[], cur: () => Net | undefined, pick: (n: Net) => void): HTMLElement {
  const { g } = c, sim = g.sim, cv = h("canvas", { "aria-label": t("power.map"), role: "img" }), box = div("map gw-netmap", cv); let P: { x: number; z: number; n: Net }[] = [], view = { x: 0, z: 0, k: 1, W: 1, H: 1 }, land: HTMLCanvasElement | null = null, landKey = "";
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!W || !H) return; if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); } const x = cv.getContext("2d")!, me = cur(); P = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const seen = nets(); const at = (e: Ent) => { for (const p of [0, 1]) { const n = sim.netOf(e, p); if (n && seen.includes(n)) return n; } return undefined; };
    for (const e of sim.ents.values()) { const n = BUILD[e.def].wires ? at(e) : undefined; if (!n) continue; P.push({ x: e.x, z: e.z, n }); x0 = Math.min(x0, e.x); x1 = Math.max(x1, e.x); z0 = Math.min(z0, e.z); z1 = Math.max(z1, e.z); } if (!P.length) return;
    const k = Math.min((W - 70) / Math.max(40, x1 - x0), (H - 70) / Math.max(40, z1 - z0)), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, X = (a: number) => W / 2 + (a - mx) * k, Z = (b: number) => H / 2 + (b - mz) * k; view = { x: mx, z: mz, k, W, H }; const key = [mx, mz, k, W, H, Math.round(sim.tide.level)].join();
    if (key !== landKey) { landKey = key; const Q = 6, w = Math.ceil(W / Q), v = Math.ceil(H / Q); land = document.createElement("canvas"); land.width = w; land.height = v; const y = land.getContext("2d")!, im = y.createImageData(w, v); for (let j = 0; j < v; j++) for (let i = 0; i < w; i++) { const y0 = sim.geo.terrain.at(mx + (i * Q - W / 2) / k, mz + (j * Q - H / 2) / k) - sim.tide.level, o = (j * w + i) * 4, f = y0 > 0 ? Math.min(1, y0 / 40) : Math.max(-1, y0 / 25), q = y0 > 0 ? [58 + f * 40, 84 + f * 26, 74 + f * 6] : [12 + (1 + f) * 8, 52 + (1 + f) * 22, 62 + (1 + f) * 22]; im.data.set([q[0], q[1], q[2], 255], o); } y.putImageData(im, 0, 0); }
    x.setTransform(r, 0, 0, r, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(land!, 0, 0, W, H); x.strokeStyle = "#f3ead814"; x.lineWidth = 1; for (let a = 44; a < W; a += 44) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, H); x.stroke(); } for (let b = 44; b < H; b += 44) { x.beginPath(); x.moveTo(0, b); x.lineTo(W, b); x.stroke(); }
    for (const w of sim.g.wires) { const a = sim.ents.get(w.a), b = sim.ents.get(w.b); if (!a || !b) continue; const n = sim.netOf(a, w.ap); if (!n || !seen.includes(n)) continue; const on = n === me; x.strokeStyle = n.fuse ? "#f0836c" : on ? "#e0bd72" : "#b9c5bf99"; x.lineWidth = on ? 3 : 1.6; x.beginPath(); x.moveTo(X(a.x), Z(a.z)); x.lineTo(X(b.x), Z(b.z)); x.stroke(); }
    for (const n of seen) for (const e of membersOf(n)) { const d = BUILD[e.def], a = X(e.x), b = Z(e.z), src = d.kind === "generator", q = src ? 8 : d.kind === "battery" ? 6 : 4; x.globalAlpha = n === me ? 1 : 0.6; x.fillStyle = src ? "#e0bd72" : d.kind === "battery" ? "#f3ead8" : e.st === "run" ? "#7be0c3" : "#b9c5bf"; x.strokeStyle = "#061a1f"; x.lineWidth = 2; x.beginPath(); if (d.kind === "battery") x.rect(a - q, b - q, q * 2, q * 2); else x.arc(a, b, q, 0, 7); x.fill(); x.stroke(); } x.globalAlpha = 1;
    x.font = `700 16px "Atkinson GW", sans-serif`; x.textAlign = "center"; x.lineJoin = "round"; seen.forEach((n, i) => { const l = membersOf(n); if (!l.length) return; const s = netTitle(n, i), w = x.measureText(s).width / 2 + 6, a = Math.max(w, Math.min(W - w, X(l.reduce((q, e) => q + e.x, 0) / l.length))), b = Math.max(22, Math.min(...l.map((e) => Z(e.z))) - 14); x.strokeStyle = "#061a1f"; x.lineWidth = 4; x.fillStyle = n === me ? "#e0bd72" : "#f3ead8"; x.strokeText(s, a, b); x.fillText(s, a, b); }); const a = X(sim.g.player.x), b = Z(sim.g.player.z); if (a > 0 && b > 0 && a < W && b < H) { x.fillStyle = "#fff"; x.strokeStyle = "#061a1f"; x.lineWidth = 2; x.beginPath(); x.moveTo(a, b - 9); x.lineTo(a + 6, b + 7); x.lineTo(a - 6, b + 7); x.closePath(); x.fill(); x.stroke(); }
  };
  box.addEventListener("click", (e) => { const r = box.getBoundingClientRect(), a = view.x + (e.clientX - r.left - view.W / 2) / view.k, b = view.z + (e.clientY - r.top - view.H / 2) / view.k; let m = 40 / view.k, n: Net | null = null; for (const p of P) { const d = Math.hypot(p.x - a, p.z - b); if (d < m) { m = d; n = p.n; } } if (n) { pick(n); draw(); } }); let i = 0; c.live.run(() => { if (i++ % 5 === 0) requestAnimationFrame(draw); }); return box;
}
