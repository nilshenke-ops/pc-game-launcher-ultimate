import { ACHIEVEMENTS, STAGES, needs } from "../data/progress";
import { ALTS, RECIPES } from "../data/recipes";
import { ITEMS } from "../data/items";
import { RADIO } from "../data/story";
import { regionAt } from "../world/terrain";
import { rngNext } from "../world/noise";
import { weatherNow } from "./env";
import { BUILD } from "../data/buildings";
import type { Sim } from "./sim";

export const orderDone = (sim: Sim, id: string) => sim.g.prog.done.includes(id);
export function unlock(sim: Sim, ids: string[]) { for (const u of ids) if (!sim.g.prog.unlocked.includes(u)) { sim.g.prog.unlocked.push(u); sim.ev("unlock", { key: u }); } }

/** after each third of an order the lighthouse keeper sends something back */
export const parcel = (stage: number, id: string, k: number): [string, number][] => (k ? [["perle", 1 + (stage >> 1)]] : id.charCodeAt(2) % 2 ? [["wrackteil", 1 + (stage >> 1)]] : [["salzbluete", 4 + stage], ["farnwedel", 6 + stage]]);

/** once per second: finished orders, stages, radio, achievements */
export function stepProgress(sim: Sim) {
  const p = sim.g.prog, st = STAGES[p.stage], tick = sim.g.tick;
  if (st && sim.g.mode !== "frei") {
    for (const o of st.orders) if (!p.done.includes(o.id) && needs(p, o).every(([k, n]) => (p.orders[o.id]?.[k] ?? 0) >= n)) { p.done.push(o.id); unlock(sim, o.unlock); sim.ev("order", { key: o.id }); }
    if (p.stage >= 2) for (const o of st.orders) { const l = needs(p, o), got = (p.parcels ??= {})[o.id] ?? 0, part = l.reduce((a, [k, n]) => a + Math.min(1, (p.orders[o.id]?.[k] ?? 0) / n), 0) / l.length; if (got < 2 && part >= (got + 1) / 3 && !p.done.includes(o.id)) { p.parcels[o.id] = got + 1; for (const [k, n] of parcel(p.stage, o.id, got)) sim.give(k, n); sim.ev("parcel", { key: o.id }); } }
    if (st.orders.every((o) => p.done.includes(o.id)) && (!st.tower || p.towers[st.tower.index])) { p.stage++; const nx = STAGES[p.stage]; if (nx) unlock(sim, nx.start); sim.ev("stage", { n: p.stage }); }
  }
  if (p.endless && p.endless.items.every(([k, n]) => (p.endless!.have[k] ?? 0) >= n)) { p.donated += p.endless.level * 2000; sim.stat("bigorders"); p.endless = bigOrder(sim, p.endless.level + 1); sim.ev("bigorder", { n: p.endless.level }); }
  for (const pl of sim.people()) { const r = regionAt(pl.x, pl.z); if (!p.regions.includes(r)) { p.regions.push(r); sim.ev("region", { n: r }); } } if (tick % 100 === 0) {
    let m = 0, len = 0; for (const e of sim.ents.values()) { const k = BUILD[e.def].kind; if (k === "machine" || k === "extractor" || k === "garden") m++; if (k === "belt" || k === "lift") len += e.len ?? 0; } sim.statMax("machines", m); sim.statMax("beltlen", len); sim.statMax("vehicles", sim.g.vehicles.length);
    sim.statMax("towers", p.towers.filter(Boolean).length); for (const k of ["bottles", "wrecks", "views", "ruins", "places", "regions"] as const) sim.statMax(k, p[k].length); if (sim.tide.spring && sim.tide.phase === "flut") sim.statMax("springs", Math.floor(sim.tide.cycle / 5) + 1); sim.statMax("tamed", p.tamed);
    for (const a of ACHIEVEMENTS) if (!p.achieved.includes(a.id) && (p.stats[a.stat] ?? 0) >= a.goal) { p.achieved.push(a.id); sim.ev("achieve", { key: a.id }); }
  }
  if (sim.g.mode !== "frei") radio(sim);
}
function radio(sim: Sim) {
  const p = sim.g.prog; let sent = 0;
  for (const m of RADIO) { if (sent || p.radio.includes(m.id)) continue; if (!m.when.every((w) => condition(sim, w))) continue; p.radio.push(m.id); p.stats[`t:${m.id}`] = sim.sec; sim.ev("radio", { key: m.id }); sent++; }
}
function condition(sim: Sim, w: string): boolean {
  const p = sim.g.prog, [k, a, b] = w.split(":");
  switch (k) {
    case "stage": return p.stage >= +a; case "order": return p.done.includes(a); case "tower": return p.towers[+a]; case "region": return p.regions.includes(+a); case "time": return sim.sec >= +a; case "stat": return (p.stats[a] ?? 0) >= +b;
    case "after": return p.radio.includes(a) && sim.sec - (p.stats[`t:${a}`] ?? 0) >= +b; case "spring": return sim.tide.spring && (a === "flut" ? sim.tide.phase === "flut" : true); case "springin": return sim.tide.springIn === +a; case "phase": return sim.tide.phase === a; case "weather": return weatherNow(sim.g).id === a;
    case "night": return sim.day > 0.8 || sim.day < 0.2; case "built": return (p.stats[`b:${a}`] ?? 0) >= +(b ?? 1); case "bottles": return p.bottles.length >= +a; case "pages": return p.pages.length >= +a; case "wrecks": return p.wrecks.length >= +a; case "ruins": return p.ruins.length >= +a; case "views": return p.views.length >= +a; case "finale": return !!p.finale; default: return false;
  }
}
const pickFrom = (sim: Sim, n: number) => { const s = { r: sim.g.rs }, v = Math.floor(rngNext(s) * n); sim.g.rs = s.r; return v; };
/** three alternative recipes to choose one from */
export function altChoice(sim: Sim): string[] | null { const p = sim.g.prog, left = ALTS.filter((a) => !p.alts.includes(a)); if (!left.length) return null; const out: string[] = []; while (out.length < Math.min(3, left.length)) { const a = left[pickFrom(sim, left.length)]; if (!out.includes(a)) out.push(a); } return out; }
export function bigOrder(sim: Sim, level: number) {
  const pool = ITEMS.filter((i) => i.kind === "part" && i.value >= 8 && i.id !== "leuchtfeuerkern"), items: [string, number][] = [];
  while (items.length < 3) { const i = pool[pickFrom(sim, pool.length)]; if (items.some(([k]) => k === i.id)) continue; items.push([i.id, Math.max(5, Math.round((2500 * Math.pow(1.35, level)) / i.value / 5) * 5)]); }
  return { items, have: {}, level };
}
export const recipeKnown = (sim: Sim, id: string) => { const r = RECIPES.find((x) => x.id === id)!; return r.alt ? sim.free || sim.g.prog.alts.includes(id) : sim.has(`r:${id}`); };
