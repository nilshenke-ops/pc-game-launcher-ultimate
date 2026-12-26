// Undo and redo, 50 steps. Ids change when something is put back, so the whole list is kept up to date.
import { capture, exec, type Res, type Runner } from "../sim/commands";
import type { Sim } from "../sim/sim";
import type { Ent, Wire } from "../sim/types";
interface Snap { ents: Ent[]; wires: Wire[] }
type Step = { t: "add"; ids: number[]; snap?: Snap } | { t: "del"; snap: Snap; ids: number[] } | { t: "wire"; id: number; w: Wire } | { t: "move"; id: number; from: [number, number, number, number]; to: [number, number, number, number] } | { t: "up"; from: [number, string][]; to: string } | { t: "many"; steps: Step[] };
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));
export const snapOf = (sim: Sim, ids: number[]): Snap => { const set = new Set(ids), ents = ids.map((i) => sim.ents.get(i)).filter(Boolean).map((e) => { const c = copy(e!); for (const k of ["inp", "out", "inv", "it", "ps", "buf", "fa", "fl", "burn", "bi", "ch", "ov", "fuse", "prog", "acc", "cl"] as const) delete c[k]; if (c.p && ["band", "lift", "kaps"].some((q) => c.def.startsWith(q))) { c.it = []; c.ps = []; } return c; }); return { ents, wires: copy(sim.g.wires.filter((w) => set.has(w.a) || set.has(w.b))) }; };
type Then = (r: Res) => void;
export class History {
  private done: Step[] = []; private undone: Step[] = []; private run: Runner;
  constructor(private sim: () => Sim, run?: Runner) { this.run = run ?? ((c, d) => { const r = exec(this.sim(), c); d?.(r); }); }
  private push(s: Step) { this.done.push(s); if (this.done.length > 50) this.done.shift(); this.undone = []; }
  added(ids: number[]) { if (ids.length) this.push({ t: "add", ids }); }
  wired(id: number) { const w = this.sim().g.wires.find((q) => q.id === id); if (w) this.push({ t: "wire", id, w: copy(w) }); }
  moved(id: number, from: [number, number, number, number], to: [number, number, number, number]) { this.push({ t: "move", id, from, to }); }
  /** sets a junction into a line; undone in one go */
  split(id: number, def: string, s: number, then?: Then) { const snap = snapOf(this.sim(), [id]); this.run({ t: "split", id, def, s }, (r) => { if (r.ok) this.push({ t: "many", steps: [{ t: "del", snap, ids: [id] }, { t: "add", ids: r.ids! }] }); then?.(r); }); }
  upgrade(ids: number[], def: string, then?: Then) { const from = ids.map((i) => [i, this.sim().ents.get(i)?.def ?? ""] as [number, string]); this.run(ids.length === 1 ? { t: "upgrade", id: ids[0], def } : { t: "upgradeMany", ids, def }, (r) => { if (r.ok) this.push({ t: "up", from: from.filter(([i, d]) => this.sim().ents.get(i)?.def !== d), to: def }); then?.(r); }); }
  /** take down with the chance to bring it back */
  remove(ids: number[], then?: Then) { const s = this.sim(), l = ids.filter((i) => s.ents.has(i)); if (!l.length) { then?.({ ok: false, why: "unknown" }); return; } const snap = snapOf(s, l); this.run({ t: "removeMany", ids: l }, (r) => { if (r.ok) { /* the host may have kept what belongs to others */ const gone = l.filter((i) => !this.sim().ents.has(i)), set = new Set(gone); this.push({ t: "del", snap: { ents: snap.ents.filter((e) => set.has(e.id)), wires: snap.wires.filter((w) => set.has(w.a) || set.has(w.b)) }, ids: gone }); } then?.(r); }); }
  private remap(old: Ent[], now: number[]) { const m = new Map(old.map((e, i) => [e.id, now[i]])), f = (i: number) => m.get(i) ?? i; const flat = (l: Step[]): Step[] => l.flatMap((q) => (q.t === "many" ? flat(q.steps) : [q])); for (const s of flat([...this.done, ...this.undone, ...(this.busy ? [this.busy] : [])])) { if (s.t === "many") continue; if (s.t === "up") { for (const q of s.from) q[0] = f(q[0]); continue; } if (s.t === "move") s.id = f(s.id); else if (s.t === "wire") { s.w.a = f(s.w.a); s.w.b = f(s.w.b); } else { s.ids = s.ids.map(f); for (const e of s.snap?.ents ?? []) { e.id = f(e.id); if (e.links) e.links = e.links.map((l) => (l ? [f(l[0]), l[1]] : null)); } for (const w of s.snap?.wires ?? []) { w.a = f(w.a); w.b = f(w.b); } } } }
  private back(s: Snap, then: Then) { const old = copy(s.ents); this.run({ t: "restore", ents: s.ents, wires: s.wires }, (r) => { if (r.ok) this.remap(old, r.ids!); then(r); }); }
  get canUndo() { return this.done.length > 0; } get canRedo() { return this.undone.length > 0; }
  private busy: Step | null = null;
  /** one after the other; stops at the first that fails if asked to */
  private chain<T>(l: T[], f: (x: T, then: Then) => void, then: Then, all = false) { let bad: Res | null = null; const next = (i: number) => { if (i >= l.length) { then(bad ?? { ok: true }); return; } f(l[i], (r) => { if (!r.ok) { if (!all) { then(r); return; } bad = r; } next(i + 1); }); }; next(0); }
  private backOne(x: Step, then: Then): void {
    const s = this.sim(), fine = () => then({ ok: true }); switch (x.t) {
      case "add": x.snap = snapOf(s, x.ids); this.run({ t: "removeMany", ids: x.ids, undo: true }, (r) => (r.ok || r.why === "unknown" ? fine() : then(r))); return; case "del": this.back(x.snap, then); return; case "wire": { const w = s.g.wires.find((q) => q.a === x.w.a && q.b === x.w.b); if (w) this.run({ t: "unwire", id: w.id }, then); else fine(); return; }
      case "move": this.run({ t: "move", id: x.id, x: x.from[0], y: x.from[1], z: x.from[2], rot: x.from[3], undo: true }, then); return; case "up": this.chain(x.from.filter(([id]) => s.ents.has(id)), ([id, def], t) => this.run({ t: "upgrade", id, def }, t), then, true); return; case "many": this.chain([...x.steps].reverse(), (q, t) => this.backOne(q, t), then);
    }
  }
  private again(x: Step, then: Then): void {
    switch (x.t) {
      case "add": if (x.snap) this.back(x.snap, then); else then({ ok: false, why: "unknown" }); return; case "del": this.run({ t: "removeMany", ids: x.ids }, then); return; case "wire": this.run({ t: "wire", a: x.w.a, ap: x.w.ap, b: x.w.b, bp: x.w.bp }, then); return; case "move": this.run({ t: "move", id: x.id, x: x.to[0], y: x.to[1], z: x.to[2], rot: x.to[3] }, then); return;
      case "up": this.run({ t: "upgradeMany", ids: x.from.map(([i]) => i), def: x.to }, then); return; case "many": this.chain(x.steps, (q, t) => this.again(q, t), then);
    }
  }
  private go(from: "done" | "undone", then?: Then) {
    if (this.busy) { then?.({ ok: false, why: "busy" }); return; } const x = this[from].pop(); if (!x) { then?.({ ok: false, why: "nothing" }); return; } this.busy = x;
    const end = (r: Res) => { if (this.busy !== x) return; this.busy = null; this[(from === "done") === r.ok ? "undone" : "done"].push(x); then?.(r); };
    if (from === "done") this.backOne(x, end); else this.again(x, end);
  }
  undo(then?: Then) { this.go("done", then); }
  redo(then?: Then) { this.go("undone", then); }
  clear() { this.done = []; this.undone = []; this.busy = null; }
}
void capture;
