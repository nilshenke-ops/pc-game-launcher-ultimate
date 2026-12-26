// Save files: JSON with version and checksum; older versions are lifted step by step, damaged ones are repaired as far as possible.
import { BUILD } from "../data/buildings";
import { ITEMS } from "../data/items";
import { TIDES } from "../sim/rules";
import { oldNeeds } from "../data/plan3";
import { STAGES } from "../data/progress";
import { CROPS, RECIPE } from "../data/recipes";
import { newState, SAVE_VERSION, type Sim } from "../sim/sim";
import type { Blueprint, Ent, GameState, Wire } from "../sim/types";

export const checksum = (s: string) => { let a = 2166136261; for (let i = 0; i < s.length; i++) { a ^= s.charCodeAt(i); a = Math.imul(a, 16777619); } return (a >>> 0).toString(16).padStart(8, "0"); };
export function encode(sim: Sim): string { sim.flushPipes(); const body = JSON.stringify(sim.g); return JSON.stringify({ game: "gezeitenwerk", v: SAVE_VERSION, sum: checksum(body), body }); }
const MIGRATE: Record<number, (g: GameState) => void> = {
  1: (g) => { g.blueprints ??= []; g.markers ??= []; },
  2: (g) => { g.prog.plants ??= {}; g.prog.tamed ??= 0; g.opt.animals ??= "normal"; },
  3: (g) => { const st = STAGES[g.prog.stage], keep: Record<string, [string, number][]> = {}; for (const id of [...(st?.orders ?? []).map((o) => o.id), ...(st?.tower ? [`t${st.tower.index}`] : [])]) { const l = oldNeeds(id); if (l && !g.prog.done.includes(id)) keep[id] = l; } g.prog.keep = keep; },
};
export interface Loaded { state: GameState; repaired: string[] }
export function decode(text: string, /** a running world from the host: carts keep their drivers */ live = false): Loaded {
  const repaired: string[] = []; let g: GameState | null = null;
  const box = JSON.parse(text) as { game?: string; v?: number; sum?: string; body?: string }; if (box.game !== "gezeitenwerk" || !box.body) throw new Error("foreign");
  if (checksum(box.body) !== box.sum) repaired.push("sum");
  try { g = JSON.parse(box.body); } catch { // cut off: close the open brackets behind the last complete building
    const i = box.body.lastIndexOf("},{\"id\""); if (i > 0) for (const tail of ["}]}", "}],\"wires\":[]}"]) try { g = JSON.parse(box.body.slice(0, i) + tail); break; } catch { /* next try */ } if (!g) throw new Error("broken"); repaired.push("cut");
  }
  const base = newState(g!.mode ?? "kampagne"), s = { ...base, ...g } as GameState; if (s.v > SAVE_VERSION) throw new Error("newer"); s.prog = { ...base.prog, ...s.prog }; s.opt = { ...base.opt, ...s.opt }; s.player = { ...base.player, ...s.player }; for (let v = s.v ?? 1; v < SAVE_VERSION; v++) MIGRATE[v]?.(s); s.v = SAVE_VERSION;
  // finished orders also bring what later versions added to them
  for (let i = 0; i < STAGES.length; i++) { if (i <= s.prog.stage) for (const u of STAGES[i].start) if (!s.prog.unlocked.includes(u)) s.prog.unlocked.push(u); for (const o of STAGES[i].orders) if (i < s.prog.stage || s.prog.done.includes(o.id)) for (const u of o.unlock) if (!s.prog.unlocked.includes(u)) s.prog.unlocked.push(u); }
  // drop what the game does not know, cut links into nothing
  const n = s.ents.length, num = (x: unknown) => typeof x === "number" && Number.isFinite(x); s.ents = s.ents.filter((e) => e && BUILD[e.def] && num(e.x) && num(e.y) && num(e.z) && (!e.rec || RECIPE[e.rec])); if (s.ents.length !== n) repaired.push("ents");
  const ids = new Map(s.ents.map((e) => [e.id, e])); for (const e of s.ents) { e.links = e.links?.map((l) => { if (!l) return null; const o = ids.get(l[0]); if (o && o.links?.[l[1]]?.[0] === e.id) return l; repaired.push("link"); return null; }); if (e.it && e.ps && e.it.length !== e.ps.length) { const k = Math.min(e.it.length, e.ps.length); e.it.length = e.ps.length = k; repaired.push("belt"); } if (e.it) for (let i = e.it.length - 1; i >= 0; i--) if (!ITEMS[e.it[i]]) { e.it.splice(i, 1); e.ps!.splice(i, 1); } }
  const w = s.wires.length; s.wires = s.wires.filter((q) => ids.has(q.a) && ids.has(q.b)); if (s.wires.length !== w) repaired.push("wires"); s.next = Math.max(s.next, ...s.ents.map((e) => e.id + 1), 1); s.vehicles = (s.vehicles ?? []).filter((v) => v && num(v.x)); if (!live) for (const v of s.vehicles) if (v.state === "fahrer") v.state = "halt";
  if (s.crew) for (const k of Object.keys(s.crew)) { const c = s.crew[k]; if (!c?.p || !Array.isArray(c.p.inv) || !Array.isArray(c.p.bar) || !num(c.p.x) || !num(c.p.z)) { delete s.crew[k]; repaired.push("crew"); } }
  return { state: s, repaired };
}

/** blueprints travel as text */
export const encodeBlueprint = (b: Blueprint) => `GW1.${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(b))))}`.replace(/=+$/, "");
/** text from strangers: only known fields with sane values get through */
export function decodeBlueprint(text: string): Blueprint | null {
  try {
    const s = text.trim(); if (!s.startsWith("GW1.") || s.length > 2_000_000) return null; const b = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.slice(4)), (c) => c.charCodeAt(0)))) as Blueprint; if (!Array.isArray(b.ents) || !b.ents.length || b.ents.length > 4000) return null;
    const n = (x: unknown, m = 40): number => { if (typeof x !== "number" || !Number.isFinite(x) || Math.abs(x) > m) throw new Error("number"); return x; }, ids = new Set<number>(), ents: Ent[] = [];
    for (const o of b.ents) { const d = BUILD[o.def]; if (!d || d.hidden || !Object.hasOwn(BUILD, o.def)) return null; const id = n(o.id, 1e9); if (ids.has(id)) return null; ids.add(id); const e: Ent = { id, def: o.def, x: n(o.x), y: n(o.y), z: n(o.z), rot: n(o.rot, 720), on: o.on !== false, st: "idle" }; if (["belt", "lift", "pipe", "rail"].includes(d.kind)) { if (!Array.isArray(o.p) || o.p.length !== 6) return null; e.p = o.p.map((v) => n(v)) as Ent["p"]; e.a0 = n(o.a0, 1080); e.a1 = n(o.a1, 1080); e.len = n(o.len, 90); if (d.kind === "belt" || d.kind === "lift") { e.it = []; e.ps = []; } } if (o.rec && Object.hasOwn(RECIPE, o.rec) && RECIPE[o.rec].machine === d.machine) e.rec = o.rec; if (typeof o.crop === "string" && Object.hasOwn(CROPS, o.crop)) e.crop = o.crop; if (o.tempo !== undefined) e.tempo = Math.max(0.25, Math.min(1, n(o.tempo))); if (o.mat !== undefined) e.mat = Math.max(0, Math.min(3, Math.floor(n(o.mat)))); if (o.col !== undefined) e.col = Math.max(0, Math.min(15, Math.floor(n(o.col)))); if (o.prio !== undefined) e.prio = Math.max(1, Math.min(8, Math.floor(n(o.prio)))); if (o.set !== undefined) e.set = Math.max(0, Math.min(1, n(o.set))); if (d.kind === "switch") e.closed = o.closed !== false; if (d.kind === "sign") e.text = String(o.text ?? "").slice(0, 80); if (typeof o.tide === "string" && TIDES.includes(o.tide)) e.tide = o.tide; if (d.kind === "bell" && o.rule && typeof o.rule === "object") { const r = o.rule; e.rule = { op: r.op === "<" ? "<" : ">", val: Math.max(0, Math.min(100, n(r.val, 100))), act: r.act === "aus" ? "aus" : "an" }; if (r.src !== undefined) e.rule.src = n(r.src, 1e9); if (r.dst !== undefined) e.rule.dst = n(r.dst, 1e9); if (r.tide && TIDES.includes(r.tide)) e.rule.tide = r.tide; } if (Array.isArray(o.flt)) e.flt = o.flt.slice(0, 3).map((f) => (ITEMS.some((i) => i.id === f) ? f : "*")); if (d.ports || e.p) e.links = Array.from({ length: d.ports?.length ?? 2 }, (_, i) => { const l = o.links?.[i]; return Array.isArray(l) ? [n(l[0], 1e9), n(l[1], 16)] : null; }); ents.push(e); }
    for (const e of ents) e.links = e.links?.map((l, i) => { const o = l && ents.find((q) => q.id === l[0]); return o && o.links?.[l[1]]?.[0] === e.id && o.links[l[1]]![1] === i ? l : null; }); const wires: Wire[] = (Array.isArray(b.wires) ? b.wires : []).filter((w) => ids.has(w.a) && ids.has(w.b)).map((w, i) => ({ id: i, a: w.a, ap: w.ap === 1 ? 1 : 0, b: w.b, bp: w.bp === 1 ? 1 : 0 })); return { name: String(b.name ?? "").slice(0, 40), ents, wires };
  } catch { return null; }
}
