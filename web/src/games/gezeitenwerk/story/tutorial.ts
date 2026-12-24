import type { Game } from "../game";
const st = (g: Game, k: string) => g.sim.g.prog.stats[k] ?? 0;
const has = (g: Game, d: string) => { for (const e of g.sim.ents.values()) if (e.def === d) return true; return false; };
export interface Step { id: string; keys: string[]; ok: (g: Game) => boolean; /** things worth pointing at */ mark?: (g: Game) => { x: number; y: number; z: number } | null }
const node = (item: string) => (g: Game) => { const p = g.sim.g.player; let b = 1e9, r = null as { x: number; y: number; z: number } | null; for (const n of g.world.geo.sites.nodes) if (n.item === item) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < b) { b = d; r = { x: n.x, y: n.y + 1.5, z: n.z }; } } return r; };
const ent = (def: string) => (g: Game) => { for (const e of g.sim.ents.values()) if (e.def === def) return { x: e.x, y: e.y + 3, z: e.z }; return null; };
export const TUTORIAL: Step[] = [
  { id: "walk", keys: ["fwd", "sprint", "jump"], ok: (g) => st(g, "walked") > 18 },
  { id: "mine", keys: ["use"], ok: (g) => st(g, "mined") >= 12, mark: node("rosterz") },
  { id: "bench", keys: ["build"], ok: (g) => has(g, "werkbank") },
  { id: "craft", keys: ["use"], ok: (g) => st(g, "crafted") >= 5, mark: ent("werkbank") },
  { id: "drill", keys: ["build", "rotate"], ok: (g) => has(g, "bohr1"), mark: node("rosterz") },
  { id: "kiln", keys: ["build"], ok: (g) => [...g.sim.ents.values()].some((e) => e.def === "ofen" && e.rec) },
  { id: "belt", keys: ["build"], ok: (g) => [...g.sim.ents.values()].some((e) => e.def === "band1" && e.links?.[0] && e.links?.[1]) },
  { id: "power", keys: ["build"], ok: (g) => has(g, "handkurbel") && [...g.sim.ents.values()].some((e) => (e.def === "bohr1" || e.def === "ofen") && g.sim.netOf(e, 0) && g.sim.netOf(e, 0)!.gens.length > 0) },
  { id: "crank", keys: ["use"], ok: (g) => st(g, "produced") >= 6, mark: ent("handkurbel") },
  { id: "deliver", keys: ["use"], ok: (g) => g.sim.g.prog.done.includes("s0a"), mark: (g) => { const c = g.world.geo.sites.crash; return { x: c.x, y: c.y + 5, z: c.z }; } },
  { id: "tide", keys: ["map", "log", "help"], ok: (g) => g.sim.g.prog.done.length >= 2 },
];
