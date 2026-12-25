// Undo and redo, 50 steps. Ids change when something is put back, so the whole list is kept up to date.
import { capture, exec, type Res } from "../sim/commands";
import type { Sim } from "../sim/sim";
import type { Ent, Wire } from "../sim/types";
interface Snap { ents: Ent[]; wires: Wire[] }
type Step = { t: "add"; ids: number[]; snap?: Snap } | { t: "del"; snap: Snap; ids: number[] } | { t: "wire"; id: number; w: Wire } | { t: "move"; id: number; from: [number, number, number, number]; to: [number, number, number, number] };
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));
export const snapOf = (sim: Sim, ids: number[]): Snap => { const set = new Set(ids), ents = ids.map((i) => sim.ents.get(i)).filter(Boolean).map((e) => { const c = copy(e!); for (const k of ["inp", "out", "inv", "it", "ps", "buf", "fa", "fl", "burn", "bi", "ch", "ov", "fuse", "prog", "acc", "cl"] as const) delete c[k]; if (c.p && ["band", "lift", "kaps"].some((q) => c.def.startsWith(q))) { c.it = []; c.ps = []; } return c; }); return { ents, wires: copy(sim.g.wires.filter((w) => set.has(w.a) || set.has(w.b))) }; };
export class History {
  private done: Step[] = []; private undone: Step[] = []; constructor(private sim: () => Sim) {}
  private push(s: Step) { this.done.push(s); if (this.done.length > 50) this.done.shift(); this.undone = []; }
  added(ids: number[]) { if (ids.length) this.push({ t: "add", ids }); }
  wired(id: number) { const w = this.sim().g.wires.find((q) => q.id === id); if (w) this.push({ t: "wire", id, w: copy(w) }); }
  moved(id: number, from: [number, number, number, number], to: [number, number, number, number]) { this.push({ t: "move", id, from, to }); }
  /** take down with the chance to bring it back */
  remove(ids: number[]): Res { const s = this.sim(), l = ids.filter((i) => s.ents.has(i)); if (!l.length) return { ok: false, why: "unknown" }; const snap = snapOf(s, l), r = exec(s, { t: "removeMany", ids: l }); this.push({ t: "del", snap, ids: l }); return r; }
  private remap(old: Ent[], now: number[]) { const m = new Map(old.map((e, i) => [e.id, now[i]])), f = (i: number) => m.get(i) ?? i; for (const s of [...this.done, ...this.undone]) { if (s.t === "move") s.id = f(s.id); else if (s.t === "wire") { s.w.a = f(s.w.a); s.w.b = f(s.w.b); } else { s.ids = s.ids.map(f); for (const e of s.snap?.ents ?? []) { e.id = f(e.id); if (e.links) e.links = e.links.map((l) => (l ? [f(l[0]), l[1]] : null)); } for (const w of s.snap?.wires ?? []) { w.a = f(w.a); w.b = f(w.b); } } } }
  private back(s: Snap): Res { const old = copy(s.ents), r = exec(this.sim(), { t: "restore", ents: s.ents, wires: s.wires }); if (r.ok) this.remap(old, r.ids!); return r; }
  get canUndo() { return this.done.length > 0; } get canRedo() { return this.undone.length > 0; }
  undo(): Res {
    const x = this.done.pop(), s = this.sim(); if (!x) return { ok: false, why: "nothing" }; this.undone.push(x); let r: Res = { ok: true };
    if (x.t === "add") { x.snap = snapOf(s, x.ids); exec(s, { t: "removeMany", ids: x.ids, undo: true }); } else if (x.t === "del") r = this.back(x.snap); else if (x.t === "wire") { const w = s.g.wires.find((q) => q.a === x.w.a && q.b === x.w.b); if (w) exec(s, { t: "unwire", id: w.id }); } else r = exec(s, { t: "move", id: x.id, x: x.from[0], y: x.from[1], z: x.from[2], rot: x.from[3], undo: true });
    if (!r.ok) { this.undone.pop(); this.done.push(x); } return r;
  }
  redo(): Res {
    const x = this.undone.pop(), s = this.sim(); if (!x) return { ok: false, why: "nothing" }; this.done.push(x); let r: Res = { ok: true };
    if (x.t === "add") r = x.snap ? this.back(x.snap) : { ok: false, why: "unknown" }; else if (x.t === "del") exec(s, { t: "removeMany", ids: x.ids }); else if (x.t === "wire") r = exec(s, { t: "wire", a: x.w.a, ap: x.w.ap, b: x.w.b, bp: x.w.bp }); else r = exec(s, { t: "move", id: x.id, x: x.to[0], y: x.to[1], z: x.to[2], rot: x.to[3] });
    if (!r.ok) { this.done.pop(); this.undone.push(x); } return r;
  }
  clear() { this.done = []; this.undone = []; }
}
void capture;
