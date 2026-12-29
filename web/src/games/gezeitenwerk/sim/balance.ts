// How long the campaign takes: a model of three kinds of players, used by the tests and by BALANCE.md. The game itself never asks it.
import { BUILD } from "../data/buildings";
import { isFluid } from "../data/items";
import { STAGES } from "../data/progress";
import { CROPS, RECIPE } from "../data/recipes";

/** build: machines set up per minute, use: share of machine time that ends up in orders, walk: share of time spent away from the factory, first: minutes to get a new line running */
export interface Kind { id: "gemuetlich" | "normal" | "geuebt"; build: number; use: number; walk: number; first: number; /** how far the factory grows within the expected range, 0 … 1 */ size: number }
export const KINDS: Kind[] = [
  { id: "gemuetlich", build: 0.22, use: 0.5, walk: 0.4, first: 5, size: 0.15 },
  { id: "normal", build: 0.38, use: 0.6, walk: 0.3, first: 3.5, size: 0.5 },
  { id: "geuebt", build: 0.75, use: 0.72, walk: 0.2, first: 2, size: 0.9 },
];
/* The longer the chains, the more machines stand idle: lines run dry, orders finish one after the other, power and spare parts take their share. So the useful share falls by a tenth per stage, and setting up a new line takes a third longer each time. */
/** pairs of stages: minutes and machines the plan aims for */
export const GOALS = [{ min: [60, 75], size: [8, 15] }, { min: [180, 240], size: [25, 45] }, { min: [300, 360], size: [60, 110] }, { min: [360, 480], size: [120, 220] }] as const;
const SHARE = [0.3, 0.45, 0.47, 0.48], HAND = new Set(["farnwedel", "salzbluete", "schwammholz", "perle", "wrackteil", "flaschenpost"]);

/** machine minutes in one piece, from the ore up */
export function labour(stage: number): (id: string) => number {
  const memo = new Map<string, number>(), drill = stage < 4 ? 30 : stage < 7 ? 60 : 90;
  const w = (id: string): number => {
    let v = memo.get(id); if (v !== undefined) return v; const r = RECIPE[id];
    if (r) v = (1 + r.in.reduce((a, [k, n]) => a + n * w(k), 0)) / r.out.find(([k]) => k === id)![1]; else v = HAND.has(id) || (stage < 3 && id in CROPS) ? 0 : id in CROPS ? 1 / CROPS[id] : isFluid(id) ? 1 / 60 : 1 / drill;
    memo.set(id, v); return v;
  }; return w;
}
const sum = (l: [string, number][], w: (id: string) => number) => l.reduce((a, [k, n]) => a + n * w(k), 0);
/** what a stage asks for in machine minutes, without the player's own buildings */
export const asked = (stage: number, w = labour(stage)) => STAGES[stage].orders.reduce((a, o) => a + sum(o.items, w), 0) + sum(STAGES[stage].tower?.items ?? [], w);
/** a new machine with its belts, poles and floor */
const MACHINES = [["bohr1", "ofen"], ["ofen", "presse"], ["presse", "montage"], ["montage", "mischer"], ["mischer", "destille"], ["destille", "reaktion", "feinwerk"], ["reaktion", "feinwerk", "bohr2"], ["feinwerk", "reaktion", "bohr2"]];
export const machineCost = (stage: number, w = labour(stage)) => (MACHINES[stage].reduce((a, id) => a + sum(BUILD[id].cost, w), 0) / MACHINES[stage].length) * 1.6;

export interface Step { stage: number; min: number; machines: number; /** minutes between two new things on average */ news: number }
export function play(kind: Kind, scale = 1): Step[] {
  const out: Step[] = []; let m = 1;
  for (let s = 0; s < STAGES.length; s++) {
    const st = STAGES[s], w = labour(s), g = GOALS[s >> 1], cap = g.size[0] + (g.size[1] - g.size[0]) * kind.size, cost = machineCost(s, w), fresh = [...st.start, ...st.orders.flatMap((o) => o.unlock)].filter((u) => u.startsWith("r:")).length;
    /* by hand, before the first machines run */ const limit = s % 2 ? cap : m + (cap - m) * 0.55; let need = asked(s, w) * scale, t = 0; const floor = fresh * kind.first * (1 + s * 0.35), use = kind.use * (1 - s * 0.1);
    while ((need > 0 || t < floor) && t < 5000) { const add = m < limit ? Math.min(limit - m, kind.build * (1 - kind.walk)) : 0; m += add; need += add * cost; need -= Math.max(1, m) * use; t++; }
    const things = st.orders.length + (st.tower ? 1 : 0) + st.start.length / 3; out.push({ stage: s, min: t, machines: Math.round(m), news: t / things });
  }
  return out;
}
/** how much longer the orders of a stage would have to be so that the middle player needs the planned time */
export function fit(stage: number): number { const g = GOALS[stage >> 1], mid = (g.min[0] + g.min[1]) / 2, part = stage % 2 ? 1 - SHARE[stage >> 1] : SHARE[stage >> 1]; let lo = 0.05, hi = 60; for (let i = 0; i < 30; i++) { const q = Math.sqrt(lo * hi); if (play(KINDS[1], q)[stage].min > mid * part) hi = q; else lo = q; } return lo; }
