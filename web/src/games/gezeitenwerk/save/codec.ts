// Save files: JSON with version and checksum; older versions are lifted step by step, damaged ones are repaired as far as possible.
import { BUILD } from "../data/buildings";
import { ITEMS } from "../data/items";
import { RECIPE } from "../data/recipes";
import { newState, SAVE_VERSION, type Sim } from "../sim/sim";
import type { GameState } from "../sim/types";

export const checksum = (s: string) => { let a = 2166136261; for (let i = 0; i < s.length; i++) { a ^= s.charCodeAt(i); a = Math.imul(a, 16777619); } return (a >>> 0).toString(16).padStart(8, "0"); };
export function encode(sim: Sim): string { sim.flushPipes(); const body = JSON.stringify(sim.g); return JSON.stringify({ game: "gezeitenwerk", v: SAVE_VERSION, sum: checksum(body), body }); }
const MIGRATE: Record<number, (g: GameState) => void> = {
  1: (g) => { g.blueprints ??= []; g.markers ??= []; },
  2: (g) => { g.prog.plants ??= {}; g.prog.tamed ??= 0; g.opt.animals ??= "normal"; },
};
export interface Loaded { state: GameState; repaired: string[] }
export function decode(text: string): Loaded {
  const repaired: string[] = []; let g: GameState | null = null;
  const box = JSON.parse(text) as { game?: string; v?: number; sum?: string; body?: string }; if (box.game !== "gezeitenwerk" || !box.body) throw new Error("foreign");
  if (checksum(box.body) !== box.sum) repaired.push("sum");
  try { g = JSON.parse(box.body); } catch { // cut off: close the open brackets behind the last complete building
    const i = box.body.lastIndexOf("},{\"id\""); if (i > 0) for (const tail of ["}]}", "}],\"wires\":[]}"]) try { g = JSON.parse(box.body.slice(0, i) + tail); break; } catch { /* next try */ } if (!g) throw new Error("broken"); repaired.push("cut");
  }
  const base = newState(g!.mode ?? "kampagne"), s = { ...base, ...g } as GameState; if (s.v > SAVE_VERSION) throw new Error("newer"); s.prog = { ...base.prog, ...s.prog }; s.opt = { ...base.opt, ...s.opt }; s.player = { ...base.player, ...s.player }; for (let v = s.v ?? 1; v < SAVE_VERSION; v++) MIGRATE[v]?.(s); s.v = SAVE_VERSION;
  // drop what the game does not know, cut links into nothing
  const n = s.ents.length, num = (x: unknown) => typeof x === "number" && Number.isFinite(x); s.ents = s.ents.filter((e) => e && BUILD[e.def] && num(e.x) && num(e.y) && num(e.z) && (!e.rec || RECIPE[e.rec])); if (s.ents.length !== n) repaired.push("ents");
  const ids = new Map(s.ents.map((e) => [e.id, e])); for (const e of s.ents) { e.links = e.links?.map((l) => { if (!l) return null; const o = ids.get(l[0]); if (o && o.links?.[l[1]]?.[0] === e.id) return l; repaired.push("link"); return null; }); if (e.it && e.ps && e.it.length !== e.ps.length) { const k = Math.min(e.it.length, e.ps.length); e.it.length = e.ps.length = k; repaired.push("belt"); } if (e.it) for (let i = e.it.length - 1; i >= 0; i--) if (!ITEMS[e.it[i]]) { e.it.splice(i, 1); e.ps!.splice(i, 1); } }
  const w = s.wires.length; s.wires = s.wires.filter((q) => ids.has(q.a) && ids.has(q.b)); if (s.wires.length !== w) repaired.push("wires"); s.next = Math.max(s.next, ...s.ents.map((e) => e.id + 1), 1); s.vehicles = (s.vehicles ?? []).filter((v) => v && num(v.x)); for (const v of s.vehicles) if (v.state === "fahrer") v.state = "halt";
  return { state: s, repaired };
}
