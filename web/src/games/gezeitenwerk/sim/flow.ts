// The factory seen as a stream: who makes what, who needs it, and where it sticks. Reads the simulation, never changes it.
import { BUILD } from "../data/buildings";
import { RECIPE, cropOf } from "../data/recipes";
import type { Net, Sim } from "./sim";
import type { Ent, Status } from "./types";

/** machines doing the same work */
export interface Group { key: string; def: string; rec?: string; ents: Ent[]; run: number; /** most common reason of those that stand still */ st: Status; in: string[]; out: string[]; col: number; row: number }
/** a good between the machines */
export interface Good { id: string; made: number; used: number; from: Group[]; to: Group[]; col: number; row: number; short: boolean }
export interface Flow { groups: Group[]; goods: Good[]; cols: number; rows: number }
/** none: nobody makes it, slow: all makers run and it is not enough, way: it is made but does not get there */
export interface Choke { item: string; why: "none" | "slow" | "way" | Status; ents: Ent[]; /** goods followed upstream */ trail: string[] }

const work = (sim: Sim, e: Ent): [string, string[], string[]] | null => {
  const d = BUILD[e.def]; if (d.kind === "machine") { const r = e.rec ? RECIPE[e.rec] : null; return r ? [r.id, r.in.map(([k]) => k), r.out.map(([k]) => k)] : null; }
  if (d.kind === "extractor") { const n = sim.geo.sites.nodes[e.node!]?.item; return n ? [`x:${n}`, [], [n]] : null; } if (d.kind === "garden") return [`x:${cropOf(e)}`, [], [cropOf(e)]];
  if (d.kind === "generator" && d.fuel) { const f = Object.keys(e.inp ?? {}).filter((k) => e.inp![k] > 0 && d.fuel!.some(([q]) => q === k)); if (e.bi && !f.includes(e.bi)) f.push(e.bi); const l = f.length ? f.sort() : [d.fuel[0][0]]; if (d.coolant) l.push(d.coolant[0]); return [`g:${e.def}:${l.join()}`, l, []]; } return null;
};
const worker = (sim: Sim) => [...sim.ents.values()].filter((e) => ["machine", "extractor", "garden", "generator"].includes(BUILD[e.def].kind));

export function groupsOf(sim: Sim): Group[] {
  const m = new Map<string, Group>(); for (const e of worker(sim)) { const w = work(sim, e); if (!w) continue; let q = m.get(w[0]); if (!q) m.set(w[0], (q = { key: w[0], def: e.def, rec: RECIPE[w[0]] ? w[0] : undefined, ents: [], run: 0, st: "run", in: w[1], out: w[2], col: 0, row: 0 })); q.ents.push(e); if (e.st === "run") q.run++; }
  for (const q of m.values()) { const c = new Map<Status, number>(); for (const e of q.ents) if (e.st !== "run") c.set(e.st, (c.get(e.st) ?? 0) + 1); const top = [...c].sort((a, b) => b[1] - a[1])[0]; if (top && top[1] * 2 >= q.ents.length) q.st = top[0]; } return [...m.values()];
}

/** columns from the ore to the finished good; windows: how many ten-second counts to average */
export function flowOf(sim: Sim, windows = 6): Flow {
  const groups = groupsOf(sim), goods = new Map<string, Good>(), good = (id: string) => { let o = goods.get(id); if (!o) goods.set(id, (o = { id, made: sim.rate(id, "made", windows), used: sim.rate(id, "used", windows), from: [], to: [], col: 0, row: 0, short: false })); return o; };
  for (const q of groups) { for (const k of q.in) good(k).to.push(q); for (const k of q.out) good(k).from.push(q); }
  for (const o of goods.values()) o.short = o.to.some((q) => starved(sim, q, o.id) > 0) || (o.used > 0.05 && o.used > o.made * 1.02 + 0.05);
  // longest way from a source; what feeds back into itself keeps the column it was met in
  const seen = new Map<string, number>(), busy = new Set<string>(), colG = (q: Group): number => { const k = `G${q.key}`, c = seen.get(k); if (c !== undefined) return c; if (busy.has(k)) return 0; busy.add(k); let m = 0; for (const i of q.in) m = Math.max(m, colI(goods.get(i)!) + 1); busy.delete(k); seen.set(k, m); return m; }, colI = (o: Good): number => { const k = `I${o.id}`, c = seen.get(k); if (c !== undefined) return c; if (busy.has(k)) return 0; busy.add(k); let m = 0; for (const q of o.from) m = Math.max(m, colG(q) + 1); busy.delete(k); seen.set(k, m); return m; };
  for (const q of groups) q.col = colG(q); for (const o of goods.values()) o.col = colI(o);
  type Box = { col: number; row: number; l: Box[] }; const boxes = new Map<object, Box>(), cols: Box[][] = []; for (const o of [...groups, ...goods.values()]) { const b = { col: o.col, row: 0, l: [] }; boxes.set(o, b); (cols[o.col] ??= []).push(b); } for (const o of goods.values()) for (const q of [...o.from, ...o.to]) { const a = boxes.get(o)!, b = boxes.get(q)!; a.l.push(b); b.l.push(a); }
  for (let i = 0; i < cols.length; i++) cols[i] ??= []; for (const c of cols) c.forEach((b, i) => (b.row = i)); const mid = (b: Box) => (b.l.length ? b.l.reduce((a, q) => a + q.row, 0) / b.l.length : b.row);
  for (let n = 0; n < 6; n++) for (const c of n % 2 ? [...cols].reverse() : cols) { const o = c.map((b) => [mid(b), b.row, b] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]); let y = -1; for (const [w, , b] of o) b.row = y = Math.max(y + 1, Math.round(w)); }
  let rows = 0; for (const [o, b] of boxes) { (o as Group).row = b.row; rows = Math.max(rows, b.row + 1); } return { groups, goods: [...goods.values()], cols: cols.length, rows };
}

/** how many machines of a group wait for this good */
export function starved(sim: Sim, q: Group, id: string) { void sim; const need = q.rec ? RECIPE[q.rec].cin.find(([k]) => k === id)?.[1] : 0.01; if (!need) return 0; return q.ents.filter((e) => (e.st === "wait" || e.st === "nofuel") && (e.inp?.[id] ?? 0) < need - 1e-6).length; }

/** follows a missing good upstream to the machines that really hold things up */
export function choke(sim: Sim, id: string, groups = groupsOf(sim), trail: string[] = []): Choke {
  const way = [...trail, id], from = groups.filter((q) => q.out.includes(id)), all = from.flatMap((q) => q.ents); if (!all.length) return { item: id, why: "none", ents: groups.filter((q) => q.in.includes(id)).flatMap((q) => q.ents), trail: way };
  const by = (s: Status) => all.filter((e) => e.st === s), top = (["nopower", "flood", "norecipe", "off", "nofuel", "full"] as Status[]).map((s) => [s, by(s)] as const).sort((a, b) => b[1].length - a[1].length)[0], wait = by("wait");
  if (top[1].length && top[1].length >= wait.length && top[1].length * 2 >= all.length) return { item: id, why: top[0] === "full" ? "way" : top[0], ents: top[1], trail: way };
  if (wait.length * 2 >= all.length) { let best = "", n = 0; for (const q of from) for (const k of q.in) { const c = starved(sim, q, k); if (c > n && !way.includes(k)) { n = c; best = k; } } if (best) return choke(sim, best, groups, way); }
  return { item: id, why: "slow", ents: all, trail: way };
}
/** the one place where help does the most, or null when nothing is waiting */
export function worst(sim: Sim, groups = groupsOf(sim)): Choke | null {
  const miss = new Map<string, number>(); for (const q of groups) for (const k of q.in) { const n = starved(sim, q, k); if (n) miss.set(k, (miss.get(k) ?? 0) + n); } const l = [...miss].sort((a, b) => b[1] - a[1]); if (l.length) return choke(sim, l[0][0], groups);
  const st = groups.filter((q) => ["nopower", "flood", "nofuel", "off"].includes(q.st)).sort((a, b) => b.ents.length - a.ents.length)[0]; return st ? { item: st.out[0] ?? st.in[0], why: st.st, ents: st.ents.filter((e) => e.st === st.st), trail: [] } : null;
}

// ---- grids ----
export const membersOf = (n: Net): Ent[] => [...n.gens, ...n.bats, ...n.uses];
/** the name a player gave the grid; it is kept on its power stations and machines, so it survives saving and splitting */
export const netName = (n: Net): string | undefined => { for (const e of membersOf(n)) if (e.net) return e.net; return undefined; };
/** ok, near: less than a tenth left, over: more is drawn than made, batteries fill the gap */
export function strain(n: Net): "ok" | "near" | "over" { if (n.fuse || n.demand <= 0.01) return "ok"; if (n.demand > n.cap + 1e-6) return "over"; return n.demand > n.cap * 0.9 ? "near" : "ok"; }
/** what all machines would draw at once, at their set speed */
export const peak = (sim: Sim, n: Net) => n.uses.reduce((a, e) => a + sim.recipeKw(e), 0) * sim.g.opt.powerUse * (1 - sim.effect("gridpower"));
