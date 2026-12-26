// The factory: fixed steps of 1/20 s, no rendering, same input – same result.
import { Cover } from "../world/cover";
import { quays } from "../world/harbour";
import { BUILD, build, costOf, type BuildDef } from "../data/buildings";
import { ITEMS, ITEM_INDEX, isFluid, item } from "../data/items";
import { CROPS, RECIPE, cropOf, type RecipeDef } from "../data/recipes";
import { mixOre } from "../world/sites";
import { RESEARCH, STAGES, needs, type Effect } from "../data/progress";
import { Basins, type Geo } from "../world/geo";
import { CELL, cellOf } from "../world/terrain";
import { rngNext } from "../world/noise";
import { dayAt, stepWeather, tideAt, weatherNow, windAt, type Tide } from "./env";
import { inBox, isLine, portAt, track, turn } from "./geom";
import { add, fits } from "./inventory";
import { stepProgress } from "./progress";
import { stepBell, stepGate } from "./rules";
import { stepVehicles, Rails } from "./transport";
import { DT, type Ent, type GameState, type Mode, type Options, type SimEvent } from "./types";

export interface Net { id: number; gens: Ent[]; bats: Ent[]; uses: Ent[]; prios: Ent[]; poles: number; supply: number; cap: number; demand: number; max: number; ok: boolean; fuse: boolean; ratio: number; charge: number; chargeMax: number; hist: number[][] }
export interface PipeNet { id: number; fluid?: string; amount: number; cap: number; ents: Ent[]; head: number; outs: [Ent, number][]; flow: number; /** all that ever went in */ tot: number }
/** what a gauge on a belt or pipe has seen; not part of the saved game */
export interface Gauge { line: Ent | null; n: number; last: number; /** per minute, one value every five seconds */ hist: number[] }
export const SAVE_VERSION = 4;
export const GRID = 16;
const gkey = (x: number, z: number) => Math.floor(x / GRID) * 4096 + Math.floor(z / GRID);

export function newState(mode: Mode, opt: Partial<Options> = {}, spawn = { x: 12, y: 9.5, z: 680 }): GameState {
  return {
    v: SAVE_VERSION, mode, opt: { tideTime: 1, buildCost: 1, powerUse: 1, animals: mode === "friedlich" ? "friedlich" : "normal", ...opt }, tick: 0, rs: 4711, next: 1, ents: [], wires: [], vehicles: [], depot: {}, buoys: [], blueprints: [], markers: [],
    player: { ...spawn, yaw: 180, pitch: 0, hp: 100, air: 40, inv: [{ i: "handpickel", n: 1 }, { i: "rosteisen", n: 30 }, { i: "draht", n: 12 }, { i: "stab", n: 12 }, ...Array(20).fill(null)], bar: ["handpickel", null, null, null, null, null, null, null, null, null], suit: false },
    prog: { stage: 0, orders: {}, done: [], tower: {}, towers: [false, false, false, false, false], unlocked: [...STAGES[0].start], research: [], alts: [], altChoice: null, altCredit: 0, bottles: [], wrecks: [], views: [], ruins: [], places: [], pages: [], radio: [], achieved: [], donated: 0, regions: [], stats: {}, finale: null, endless: null, tutorial: 0, plants: {}, tamed: 0 },
    weather: { now: "klar", next: "salzwind", until: 700 }, day0: 0.33,
  };
}

export class Sim {
  ents = new Map<number, Ent>(); grid = new Map<number, Ent[]>(); events: SimEvent[] = []; basins: Basins; rails = new Rails();
  nets: Net[] = []; netAt = new Map<number, Net>(); pipes: PipeNet[] = []; pipeAt = new Map<number, PipeNet>();
  tide: Tide; wind = 0.5; day = 0.33; powerDirty = true; pipeDirty = true; railDirty = true; wallsDirty = true;
  /** drained pools: cell -> pump */ drained = new Map<number, Ent>(); drainCells = new Map<number, number[]>();
  fx: Partial<Record<Effect, number>> = {}; made: Record<string, number> = {}; used: Record<string, number> = {}; hist: { made: Record<string, number>; used: Record<string, number> }[] = [];
  lists: Record<"belts" | "machines" | "juncts" | "stores" | "misc" | "boards", Ent[]> = { boards: [], belts: [], machines: [], juncts: [], stores: [], misc: [] }; listsDirty = true; flash: { id: number; tick: number } | null = null;
  netHist = new Map<number, number[][]>();

  gauges = new Map<number, Gauge>(); private counted = new Map<number, Gauge[]>();
  /** the belt or pipe a gauge sits on */
  lineNear(x: number, y: number, z: number, r = 1.7): Ent | null { let b = r, f: Ent | null = null; for (const e of this.near(x, z, r + 1)) { const k = BUILD[e.def].kind; if (k !== "belt" && k !== "lift" && k !== "pipe") continue; const t = track(e), p = t.pts; for (let i = 0; i <= t.n; i++) { const l = Math.hypot(p[i * 3] - x, (p[i * 3 + 1] - y) * 0.8, p[i * 3 + 2] - z); if (l < b) { b = l; f = e; } } } return f; }
  private hangGauges() { this.counted.clear(); const old = this.gauges; this.gauges = new Map(); for (const e of this.ents.values()) { if (BUILD[e.def].kind !== "meter") continue; const g = old.get(e.id) ?? { line: null, n: 0, last: 0, hist: [] }; g.line = this.lineNear(e.x, e.y, e.z); this.gauges.set(e.id, g); if (g.line) { const l = this.counted.get(g.line.id); if (l) l.push(g); else this.counted.set(g.line.id, [g]); } } }
  private readGauges() { for (const g of this.gauges.values()) { if (g.line && BUILD[g.line.def].kind === "pipe") { const t = this.pipeOf(g.line)?.tot ?? 0; g.n = Math.max(0, t - g.last); g.last = t; } g.hist.push(g.n * 12); g.n = 0; if (g.hist.length > 72) g.hist.shift(); } }
  /** goods or litres per minute over the last half minute, and how much of the line that is */
  gauge(id: number): { rate: number; max: number } { const g = this.gauges.get(id), l = g?.hist.slice(-6) ?? []; return { rate: l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0, max: g?.line ? (BUILD[g.line.def].kind === "pipe" ? BUILD[g.line.def].rate! : this.speedOf(g.line) * 60) : 0 }; }
  /** plants that must not show because something stands there */ readonly cover: Cover;
  /** room for the trader once a lighthouse burns */ court(i: number) { const q = quays(this.geo)[i]?.stall; if (q) this.cover.disc(q.x, q.z, 2.6, q.y); }
  constructor(readonly geo: Geo, public g: GameState) { mixOre(geo.sites, g.opt.ore ?? 0);
    this.basins = new Basins(geo); this.tide = tideAt(this.sec, g.opt.tideTime);
    this.cover = new Cover(geo); for (const e of g.ents) { this.ents.set(e.id, e); this.gridAdd(e); this.cover.add(e); } for (let i = 0; i < 5; i++) if (g.prog.towers[i]) this.court(i); this.cover.fresh = [];
    this.refreshFx(); this.refresh();
  }
  get sec() { return this.g.tick * DT; }
  /** everybody who has a rucksack in this world */ people() { return [this.g.player, ...Object.values(this.g.crew ?? {}).map((c) => c.p)]; }
  get free() { return this.g.mode === "frei"; }
  ev(e: string, x: Omit<SimEvent, "e"> = {}) { this.events.push({ e, ...x }); if (this.events.length > 400) this.events.splice(0, 100); }
  stat(k: string, n = 1) { const s = this.g.prog.stats; s[k] = (s[k] ?? 0) + n; }
  statMax(k: string, n: number) { const s = this.g.prog.stats; if (n > (s[k] ?? 0)) s[k] = n; }
  has(u: string) { return this.free || this.g.prog.unlocked.includes(u); }
  effect(k: Effect) { return this.fx[k] ?? 0; }
  refreshFx() { this.fx = {}; for (const r of RESEARCH) if (this.g.prog.research.includes(r.id)) for (const k in r.effect) this.fx[k as Effect] = (this.fx[k as Effect] ?? 0) + r.effect[k as Effect]!; }

  // ---- space ----
  private cellsOf(e: Ent): number[] {
    const d = BUILD[e.def], out = new Set<number>();
    if (isLine(d)) { const t = track(e); for (let i = 0; i <= t.n; i += 4) out.add(gkey(t.pts[i * 3], t.pts[i * 3 + 2])); out.add(gkey(e.p![3], e.p![5])); }
    else { const r = Math.hypot(d.w, d.d) / 2; for (let x = Math.floor((e.x - r) / GRID); x <= Math.floor((e.x + r) / GRID); x++) for (let z = Math.floor((e.z - r) / GRID); z <= Math.floor((e.z + r) / GRID); z++) out.add(x * 4096 + z); }
    return [...out];
  }
  gridAdd(e: Ent) { for (const k of this.cellsOf(e)) { const l = this.grid.get(k); if (l) l.push(e); else this.grid.set(k, [e]); } }
  gridDel(e: Ent) { for (const k of this.cellsOf(e)) { const l = this.grid.get(k), i = l?.indexOf(e) ?? -1; if (i >= 0) l!.splice(i, 1); } }
  near(x: number, z: number, r: number): Set<Ent> { const s = new Set<Ent>(); for (let a = Math.floor((x - r) / GRID); a <= Math.floor((x + r) / GRID); a++) for (let b = Math.floor((z - r) / GRID); b <= Math.floor((z + r) / GRID); b++) { const l = this.grid.get(a * 4096 + b); if (l) for (const e of l) s.add(e); } return s; }
  /** height of the water surface at a place, or a very low number where it is dry */
  waterAt(x: number, z: number): number {
    const k = cellOf(x, z), sea = this.tide.level;
    return sea >= this.basins.spill[k] || !this.basins.enclosed(k) ? sea : this.basins.level(k, this.drained.get(k)?.lvl ?? 0);
  }
  groundAt(x: number, z: number) { return this.geo.terrain.at(x, z); }

  // ---- derived data ----
  refresh() {
    if (this.wallsDirty) this.rebuildWalls();
    if (this.powerDirty) this.rebuildPower();
    if (this.pipeDirty) this.rebuildPipes();
    if (this.railDirty) { this.railDirty = false; this.rails.build(this); }
    if (this.listsDirty) {
      this.listsDirty = false; this.hangGauges(); const l = this.lists; l.boards = []; l.belts = []; l.machines = []; l.juncts = []; l.stores = []; l.misc = [];
      for (const e of this.ents.values()) { const k = BUILD[e.def].kind; if (k === "sign" || k === "meter") l.boards.push(e); else if (k === "belt" || k === "lift") l.belts.push(e); else if (k === "machine" || k === "extractor" || k === "garden") l.machines.push(e); else if (k === "junction") l.juncts.push(e); else if (k === "storage" || k === "truckstop" || k === "railstop" || k === "harbor" || k === "ropestop" || k === "kiteport") l.stores.push(e); else if (k !== "arch" && k !== "ramp" && k !== "stairs" && k !== "rail" && k !== "pipe" && k !== "deco") l.misc.push(e); }
    }
  }
  dirty(def: BuildDef) {
    this.listsDirty = true; if (def.wires) this.powerDirty = true; if (def.kind === "pipe" || def.kind === "pipex" || def.ports?.some((p) => p.k === "p")) this.pipeDirty = true;
    if (def.kind === "rail" || def.kind === "signal" || def.kind === "railstop") this.railDirty = true; if (def.kind === "dike" || def.kind === "drain") this.wallsDirty = true;
  }
  rebuildWalls() {
    this.wallsDirty = false; const walls = new Map<number, number>();
    for (const e of this.ents.values()) { const d = BUILD[e.def]; if (d.kind !== "dike" || e.open) continue; for (let a = -d.w / 2 + 0.5; a <= d.w / 2 - 0.5; a += 1) for (let b = -d.d / 2 + 0.5; b <= d.d / 2 - 0.5; b += 1) { const [x, z] = turn(a, b, e.rot), k = cellOf(e.x + x, e.z + z); walls.set(k, Math.max(walls.get(k) ?? -99, e.y + d.h)); } }
    this.basins.rebuild(walls); this.drained.clear(); this.drainCells.clear();
    for (const e of this.ents.values()) if (BUILD[e.def].kind === "drain") { const c = this.basins.pool(e.x, e.z); this.drainCells.set(e.id, c); for (const k of c) if (!this.drained.has(k)) this.drained.set(k, e); }
    this.basins.version++;
  }

  // ---- energy ----
  rebuildPower() {
    this.powerDirty = false; const par = new Map<number, number>(), key = (id: number, p: number) => id * 2 + p, find = (a: number): number => { let r = a; while (par.get(r) !== r) r = par.get(r)!; while (par.get(a) !== r) { const n = par.get(a)!; par.set(a, r); a = n; } return r; }, uni = (a: number, b: number) => { const x = find(a), y = find(b); if (x !== y) par.set(Math.max(x, y), Math.min(x, y)); };
    for (const e of this.ents.values()) { const d = BUILD[e.def]; if (!d.wires || d.kind === "zipline") continue; par.set(key(e.id, 0), key(e.id, 0)); if (d.kind === "switch") { par.set(key(e.id, 1), key(e.id, 1)); if (e.closed && !e.shed) uni(key(e.id, 0), key(e.id, 1)); } }
    for (const w of this.g.wires) { const a = key(w.a, w.ap), b = key(w.b, w.bp); if (par.has(a) && par.has(b)) uni(a, b); }
    const by = new Map<number, Net>(); this.netAt.clear(); this.nets = [];
    for (const e of this.ents.values()) { const d = BUILD[e.def]; if (!d.wires || d.kind === "zipline") continue; for (const p of d.kind === "switch" ? [0, 1] : [0]) {
      const r = find(key(e.id, p)); let n = by.get(r); if (!n) { n = { id: r, gens: [], bats: [], uses: [], prios: [], poles: 0, supply: 0, cap: 0, demand: 0, max: 0, ok: true, fuse: false, ratio: 1, charge: 0, chargeMax: 0, hist: this.netHist.get(r) ?? [] }; this.netHist.set(r, n.hist); by.set(r, n); this.nets.push(n); }
      this.netAt.set(key(e.id, p), n); if (p === 1) continue;
      if (d.kind === "generator") n.gens.push(e); else if (d.kind === "battery") n.bats.push(e); else if (d.kind === "pole") n.poles++; else if (d.kind === "switch") { if (d.id === "prioschalter") n.prios.push(e); } else if (d.kw) { n.uses.push(e); n.max += d.kw; }
    } }
    // a priority switch hangs below the side that has the generators
    for (const e of this.ents.values()) if (e.def === "prioschalter" && e.closed && !e.shed) { const n = this.netAt.get(key(e.id, 0))!; if (!n.prios.includes(e)) n.prios.push(e); }
  }
  netOf(e: Ent, port = 0) { return this.netAt.get(e.id * 2 + port); }
  powered(e: Ent): boolean { if (this.free) return true; const n = this.netAt.get(e.id * 2); return !!n && n.ok; }
  private genPower(e: Ent, d: BuildDef): number {
    if (!e.on) return 0;
    switch (d.id) {
      case "handkurbel": return (e.crank ?? 0) > 0 ? BUILD.handkurbel.kw! : 0;
      case "windsegel": return e.wet ? 0 : 60 * Math.min(1, this.wind * Math.min(1.15, 0.8 + Math.max(0, e.y) / 260));
      case "tidenrad": return this.geo.ground[cellOf(e.x, e.z)] < 3 && this.tide.level > e.y + 0.5 ? 150 * Math.max(0.06, this.tide.flow) : 0;
      case "blitzfaenger": return 0;
      default: return (e.wet && !e.sealed && !d.aquatic) || !this.hasFuel(e, d) ? 0 : d.kw!;
    }
  }
  private hasFuel(e: Ent, d: BuildDef) { if (d.coolant && (e.inp?.[d.coolant[0]] ?? 0) <= 0.01) return false; return (e.burn ?? 0) > 0 || d.fuel!.some(([k]) => (e.inp?.[k] ?? 0) >= (isFluid(k) ? 0.01 : 1)); }
  private stepPower() {
    const save = 1 - this.effect("fuel");
    for (const n of this.nets) {
      let p = 0; n.fuse = false; const pw = n.gens.map((e) => { if (e.fuse) n.fuse = true; const v = this.genPower(e, BUILD[e.def]); p += v; return v; });
      let need = 0; for (const e of n.uses) need += e.use ?? 0; need *= this.g.opt.powerUse * (1 - this.effect("gridpower"));
      let ch = 0, chMax = 0, batOut = 0; for (const b of n.bats) { if (b.fuse) n.fuse = true; ch += b.ch ?? 0; chMax += BUILD[b.def].volume!; if ((b.ch ?? 0) > 0) batOut += Math.min(BUILD[b.def].kw!, b.ch! / DT); }
      n.cap = p; n.demand = need; n.charge = ch; n.chargeMax = chMax;
      if (n.fuse) { n.ok = false; n.supply = 0; continue; }
      if (need > p + batOut + 1e-6) {
        const s = n.prios.filter((e) => e.closed && !e.shed).sort((a, b) => (b.prio ?? 4) - (a.prio ?? 4) || a.id - b.id)[0];
        if (s && p > 0) { s.shed = true; this.powerDirty = true; this.ev("shed", { id: s.id }); }
        else if (p > 0 || batOut > 0) { const c = n.gens[0] ?? n.bats[0]; c.ov = (c.ov ?? 0) + 1; if (c.ov > 40) { for (const e of [...n.gens, ...n.bats]) { e.fuse = true; e.ov = 0; } this.stat("fuse"); this.ev("fuse", { id: c.id, x: c.x, y: c.y, z: c.z, n: Math.round(need) }); } }
        n.ok = p > 0 || batOut > 0; n.ratio = need > 0 ? Math.min(1, (p + batOut) / need) : 1; n.supply = Math.min(need, p + batOut);
      } else { n.ok = p > 0 || batOut > 0; n.ratio = 1; n.supply = need; const c = n.gens[0] ?? n.bats[0]; if (c?.ov) c.ov = 0; }
      let rest = p - need;
      if (rest > 0) for (const b of n.bats) { const k = Math.min(rest, BUILD[b.def].kw!, (BUILD[b.def].volume! - (b.ch ?? 0)) / DT); if (k > 0) { b.ch = (b.ch ?? 0) + k * DT; rest -= k; } }
      else if (rest < 0) { let q = -rest; for (const b of n.bats) { const k = Math.min(q, BUILD[b.def].kw!, (b.ch ?? 0) / DT); b.ch = Math.max(0, (b.ch ?? 0) - k * DT); q -= k; } rest = 0; }
      const load = p > 0 ? Math.min(1, (p - rest) / p) : 0;
      n.gens.forEach((e, i) => { const d = BUILD[e.def]; e.use = pw[i] * load; e.st = pw[i] > 0 ? "run" : !e.on ? "off" : e.wet && !e.sealed && !d.aquatic ? "flood" : d.fuel ? "nofuel" : "wait"; if (d.fuel && pw[i] > 0 && load > 0) this.burn(e, d, load * save); if (d.id === "handkurbel" && (e.crank ?? 0) > 0) e.crank = Math.max(0, e.crank! - DT * Math.max(0.15, load)); });
      if (this.g.tick % 100 === 0) { n.hist.push([n.supply, n.cap, need, chMax ? ch / chMax : 0]); if (n.hist.length > 120) n.hist.shift(); this.statMax("power", n.supply); }
    }
  }
  private burn(e: Ent, d: BuildDef, load: number) {
    e.inp ??= {};
    if (d.coolant) { e.inp[d.coolant[0]] = Math.max(0, e.inp[d.coolant[0]] - (d.coolant[1] / 60) * DT * load); this.use(d.coolant[0], (d.coolant[1] / 60) * DT * load); }
    // burn: share of the current piece of fuel that is left
    e.burn ??= 0; let k = DT * load;
    for (let guard = 0; guard < 4 && k > 0; guard++) {
      if (e.burn <= 0) { const f = d.fuel!.find(([q]) => (e.inp![q] ?? 0) >= (isFluid(q) ? 0.01 : 1)); if (!f) return; const q = Math.min(1, e.inp[f[0]]); e.inp[f[0]] -= q; e.burn = q; e.bi = f[0]; this.use(f[0], q); }
      const per = d.fuel!.find(([q]) => q === e.bi)![1] / 60, t = Math.min(k, e.burn / per); e.burn = Math.max(0, e.burn - t * per); if (e.burn < 1e-9) e.burn = 0; k -= t; if (t === 0) break;
    }
  }

  // ---- liquids ----
  flushPipes() { for (const n of this.pipes) for (const e of n.ents) { e.fl = n.amount > 1e-6 ? n.fluid : undefined; e.fa = n.cap > 0 ? (n.amount * this.volume(e)) / n.cap : 0; } }
  volume(e: Ent) { const d = BUILD[e.def]; return d.kind === "pipe" ? d.volume! * (e.len ?? 1) : d.volume!; }
  rebuildPipes() {
    this.pipeDirty = false; this.flushPipes(); this.pipes = []; this.pipeAt.clear(); const seen = new Set<number>();
    const wide = (e: Ent) => { const k = BUILD[e.def].kind; return k === "pipe" || k === "pipex" || k === "tank"; };
    for (const s of this.ents.values()) { if (!wide(s) || seen.has(s.id)) continue;
      const n: PipeNet = { id: s.id, amount: 0, cap: 0, ents: [], head: -999, outs: [], flow: 0, tot: 0 }, q = [s]; seen.add(s.id);
      while (q.length) { const e = q.pop()!; n.ents.push(e); n.cap += this.volume(e); if (e.fa && e.fl) { if (!n.fluid) n.fluid = e.fl; if (n.fluid === e.fl) n.amount += e.fa; }
        e.links?.forEach((l) => { if (!l) return; const o = this.ents.get(l[0]); if (!o) return; if (wide(o)) { if (!seen.has(o.id)) { seen.add(o.id); q.push(o); } } else { this.pipeAt.set(o.id * 16 + l[1], n); n.outs.push([o, l[1]]); } }); }
      n.amount = Math.min(n.amount, n.cap); this.pipes.push(n); for (const e of n.ents) this.pipeAt.set(e.id * 16 + 15, n);
    }
    this.heads();
  }
  pipeOf(e: Ent, port = 15) { return this.pipeAt.get(e.id * 16 + port); }
  private heads() { for (const n of this.pipes) { let h = -999; for (const e of n.ents) if (BUILD[e.def].kind === "tank" && n.amount > 1) h = Math.max(h, e.y + 1.5 + 8 * (n.amount / n.cap)); for (const [e, p] of n.outs) { const q = BUILD[e.def].ports![p]; if (q.io !== "o") continue; const k = BUILD[e.def].kind; h = Math.max(h, e.y + q.y + (k === "pump" ? (this.powered(e) ? 32 : 2) : k === "valve" ? (this.pipeOf(e, 0)?.head ?? -999) - e.y - q.y : 12)); } n.head = h; } }
  /** the narrowest part of a connection limits what flows through it in one step */
  private portRate(e: Ent, port: number) { const l = e.links?.[port], o = l && this.ents.get(l[0]); return o ? ((BUILD[o.def].rate ?? 300) / 60) * DT : 0; }
  pushFluid(e: Ent, port: number, fluid: string, n: number): number { const p = this.pipeAt.get(e.id * 16 + port); if (!p || (p.fluid && p.amount > 1e-6 && p.fluid !== fluid)) return 0; const k = Math.min(n, this.portRate(e, port), p.cap - p.amount); if (k <= 0) return 0; p.fluid = fluid; p.amount += k; p.flow += k; p.tot += k; return k; }
  pullFluid(e: Ent, port: number, fluid: string | null, n: number): number { const p = this.pipeAt.get(e.id * 16 + port); if (!p || !p.fluid || (fluid && p.fluid !== fluid)) return 0; if (p.head < e.y + 0.5) return 0; const k = Math.min(n, this.portRate(e, port), p.amount); if (k <= 0) return 0; p.amount -= k; if (p.amount < 1e-9) p.amount = 0; return k; }

  // ---- goods ----
  use(id: string, n: number) { this.used[id] = (this.used[id] ?? 0) + n; }
  make(id: string, n: number) { this.made[id] = (this.made[id] ?? 0) + n; if (!isFluid(id)) this.stat("produced", n); }
  speedOf(e: Ent) { const d = BUILD[e.def]; return ((d.rate ?? 60) / 60) * (e.wet && !d.sealed ? 0.5 : 1); }
  /** offers one piece to a building; carry: how far it already moved on (-1: comes out of a machine) */
  accept(e: Ent, port: number, id: number, carry: number): boolean {
    const d = BUILD[e.def], name = ITEMS[id].id;
    switch (d.kind) {
      case "belt": case "lift": { const ps = e.ps!, last = ps.length ? ps[ps.length - 1] : 1e9; if (last < 1) return false; ps.push(Math.max(0, Math.min(carry < 0 ? this.speedOf(e) * DT : carry, last - 1))); e.it!.push(id); if (this.counted.size) { const c = this.counted.get(e.id); if (c) for (const g of c) g.n++; } return true; }
      case "machine": { const r = e.rec && RECIPE[e.rec]; if (!r) return false; const c = r.cin.find(([k]) => k === name); if (!c || (e.inp![name] ?? 0) + 1 > Math.max(10, c[1] * 3)) return false; e.inp![name] = (e.inp![name] ?? 0) + 1; return true; }
      case "junction": return this.junctionIn(e, port, id);
      case "storage": case "truckstop": case "railstop": case "harbor": case "ropestop": case "kiteport": { e.inv ??= {}; if (fits(e.inv, d.slots!, name) < 1) return false; e.inv[name] = (e.inv[name] ?? 0) + 1; return true; }
      case "generator": { if (!d.fuel?.some(([k]) => k === name)) return false; e.inp ??= {}; if ((e.inp[name] ?? 0) >= 50) return false; e.inp[name] = (e.inp[name] ?? 0) + 1; return true; }
      case "depot": { const max = item(name).stack * (5 + 5 * this.effect("depot")); if ((this.g.depot[name] ?? 0) >= max) return false; this.g.depot[name] = (this.g.depot[name] ?? 0) + 1; return true; }
      case "sink": return this.deliver(name, 1) === 1 || (!!e.donate && this.donate(name, 1));
      default: return false;
    }
  }
  /** gives goods to the open orders; returns how many were needed */
  deliver(name: string, n: number): number {
    const p = this.g.prog; let left = n; const st = STAGES[p.stage];
    if (st) for (const o of st.orders) { if (p.done.includes(o.id)) continue; const w = needs(p, o).find(([k]) => k === name); if (!w) continue; const h = (p.orders[o.id] ??= {}), k = Math.min(left, w[1] - (h[name] ?? 0)); if (k > 0) { h[name] = (h[name] ?? 0) + k; left -= k; } }
    if (p.endless && left > 0) { const w = p.endless.items.find(([k]) => k === name); if (w) { const k = Math.min(left, w[1] - (p.endless.have[name] ?? 0)); if (k > 0) { p.endless.have[name] = (p.endless.have[name] ?? 0) + k; left -= k; } } }
    if (n > left) this.stat("delivered", n - left); return n - left;
  }
  donate(name: string, n: number) { const v = item(name).value * n; this.g.prog.donated += v; this.stat("donated", v); return true; }
  private waiting(e: Ent, port: number): boolean { const l = e.links?.[port], o = l && this.ents.get(l[0]); return !!o && !!o.ps && o.ps.length > 0 && o.ps[0] >= o.len! - 0.02; }
  private junctionIn(e: Ent, port: number, id: number): boolean {
    e.buf ??= []; if (e.buf.length >= 2) return false;
    if (e.def === "sammler") { if (port === e.rr) for (const p of [1, 2, 3]) if (p !== port && this.waiting(e, p)) return false; e.rr = port; }
    else if (e.def === "prioweiche") { const main = e.prio ?? 2; if (port !== main && this.waiting(e, main)) return false; }
    else if (e.def === "filterweiche" && e.buf.length && !this.routes(e, id).length) return false;
    e.buf.push(id); return true;
  }
  /** possible exits of a splitter for one good, in order of preference */
  private routes(e: Ent, id: number): number[] {
    if (e.def === "sammler" || e.def === "prioweiche") return [0];
    const rr = e.rr ?? 0, turnOrder = [1, 2, 3].map((_, i) => ((rr + i) % 3) + 1);
    if (e.def === "ueberlauf") return [2, ...turnOrder.filter((p) => p !== 2)];
    if (e.def === "filterweiche") { const f = e.flt ?? ["*", "*", "*"], name = ITEMS[id].id, own = turnOrder.filter((p) => f[p - 1] === name); return own.length ? own : turnOrder.filter((p) => f[p - 1] === "*"); }
    return turnOrder;
  }
  private stepJunction(e: Ent) {
    if (!e.buf?.length) { e.st = "idle"; return; } const id = e.buf[0], routes = this.routes(e, id); e.st = "full";
    for (const p of routes) { const l = e.links?.[p]; if (!l) continue; const o = this.ents.get(l[0]); if (o && this.accept(o, l[1], id, -1)) { e.buf.shift(); if (e.def !== "sammler") e.rr = p % 3; e.st = "run"; return; } }
  }
  private stepBelt(e: Ent) {
    const ps = e.ps!; if (!ps.length) { e.st = "idle"; return; }
    const d = this.speedOf(e) * DT, len = e.len!; let prev = 1e9, moved = false;
    for (let i = 0; i < ps.length; i++) {
      let np = ps[i] + d; if (np > prev - 1) np = prev - 1;
      if (np >= len) { const l = e.links![1], o = l && this.ents.get(l[0]); if (o && this.accept(o, l![1], e.it![i], np - len)) { ps.splice(i, 1); e.it!.splice(i, 1); i--; prev = np; moved = true; continue; } np = len; }
      if (np > ps[i]) { ps[i] = np; moved = true; } prev = ps[i];
    }
    e.st = moved ? "run" : "full";
  }
  /** pushes goods out of a building onto its belts */
  private outputs(e: Ent, store: Record<string, number>) {
    const ports = BUILD[e.def].ports!; let any = false;
    for (let i = 0; i < ports.length; i++) { const q = ports[i]; if (q.io !== "o" || q.k !== "b") continue; const l = e.links?.[i]; if (!l) continue; const o = this.ents.get(l[0]); if (!o) continue;
      if (o.ps && o.ps.length && o.ps[o.ps.length - 1] < 1) continue;
      const want = e.flt?.[i], keys = want && want !== "*" ? [want] : Object.keys(store), off = keys.length > 1 ? (e.rr = ((e.rr ?? 0) + 1) % keys.length) : 0;
      for (let k = 0; k < keys.length; k++) { const id = keys[(k + off) % keys.length]; if ((store[id] ?? 0) < 1 || isFluid(id)) continue; if (this.accept(o, l[1], ITEM_INDEX[id], -1)) { store[id] -= 1; if (store[id] <= 0) delete store[id]; any = true; break; } } }
    return any;
  }
  private pace(e: Ent) { return this.g.weather && weatherNow(this.g).id === "salzwind" && !e.sealed && !e.buf ? (this.sheltered(e) ? 1 : 0.9) : 1; }
  private shelter = new Map<number, [number, boolean]>();
  sheltered(e: Ent) { const c = this.shelter.get(e.id); if (c && this.g.tick - c[0] < 400) return c[1]; let r = false; for (const o of this.near(e.x, e.z, 1)) { const d = BUILD[o.def]; if ((d.deck || d.roof) && o.y > e.y + 2 && inBox({ x: o.x, z: o.z, w: d.w, d: d.d, rot: o.rot, y0: 0, y1: 0 }, e.x, e.z)) { r = true; break; } } this.shelter.set(e.id, [this.g.tick, r]); return r; }
  drillRate(e: Ent) { const d = BUILD[e.def], n = this.geo.sites.nodes[e.node!]; return d.rate! * (n?.purity ?? 1) * (e.tempo ?? 1) * (1 + this.effect("drill")); }
  recipeKw(e: Ent) { const d = BUILD[e.def]; return d.kw! * (e.rec ? RECIPE[e.rec].power ?? 1 : 1) * Math.pow(e.tempo ?? 1, 1.6); }
  private stepMachine(e: Ent) {
    const d = BUILD[e.def], out = (e.out ??= {}), inp = (e.inp ??= {}); let kw = 0;
    const flood = e.wet && !e.sealed && !d.aquatic;
    // liquids move all the time
    if (d.ports) for (let i = 0; i < d.ports.length; i++) { const q = d.ports[i]; if (q.k !== "p" || !e.links?.[i]) continue;
      if (q.io === "o") { for (const k in out) if (isFluid(k) && out[k] > 0) { const slot = this.fluidPort(e, k); if (slot === i) { out[k] -= this.pushFluid(e, i, k, out[k]); if (out[k] < 1e-9) out[k] = 0; } } }
      else if (e.rec) for (const [k, n] of RECIPE[e.rec].cin) if (isFluid(k)) { const max = Math.max(40, n * 4), have = inp[k] ?? 0; if (have < max) inp[k] = have + this.pullFluid(e, i, k, max - have); } }
    this.outputs(e, out);
    if (!e.on) e.st = "off"; else if (flood) e.st = "flood";
    else if (d.kind === "machine") {
      const r = e.rec ? RECIPE[e.rec] : undefined;
      if (!r) e.st = "norecipe";
      else {
        if (!e.prog) { if (!this.canStart(e, r)) e.st = this.outFull(e, r) ? "full" : "wait"; else { this.begin(e, r); e.prog = 1e-9; } }
        if (e.prog) { kw = this.recipeKw(e); const n = this.netAt.get(e.id * 2); if (this.free || (n && n.ok)) { e.st = "run"; e.prog += ((DT * (e.tempo ?? 1) * this.pace(e)) / r.time) * (this.free ? 1 : n!.ratio);
          while (e.prog >= 1) { for (const [k, c] of r.cout) { out[k] = (out[k] ?? 0) + c; this.make(k, c); } e.made = (e.made ?? 0) + 1; const rest = e.prog - 1; if (this.canStart(e, r)) { this.begin(e, r); e.prog = Math.max(rest, 1e-9); } else { e.prog = 0; break; } } } else e.st = "nopower"; }
      }
    } else { // drills, pumps, algae gardens
      const id = d.kind === "garden" ? cropOf(e) : this.geo.sites.nodes[e.node!]?.item, rate = d.kind === "garden" ? CROPS[cropOf(e)] * (e.tempo ?? 1) * (weatherNow(this.g).id === "leuchtschauer" ? 2 : 1) : this.drillRate(e);
      if (!id) e.st = "norecipe"; else if ((out[id] ?? 0) >= (isFluid(id) ? 60 : 20)) e.st = "full";
      else { kw = this.recipeKw(e); const n = this.netAt.get(e.id * 2); if (this.free || (n && n.ok)) { e.st = "run"; const q = (rate / 60) * DT * this.pace(e) * (this.free ? 1 : n!.ratio); if (isFluid(id)) { out[id] = (out[id] ?? 0) + q; this.make(id, q); } else { e.acc = (e.acc ?? 0) + q; if (e.acc >= 1) { const w = Math.floor(e.acc + 1e-9); e.acc -= w; out[id] = (out[id] ?? 0) + w; this.make(id, w); } } e.prog = ((e.prog ?? 0) + DT * 0.4) % 1; } else e.st = "nopower"; }
    }
    e.use = kw;
  }
  /** fixed order: first liquid of the recipe leaves through the first pipe exit */
  private fluidPort(e: Ent, id: string): number { const r = e.rec && RECIPE[e.rec], ports = BUILD[e.def].ports!; const outs: number[] = []; ports.forEach((p, i) => { if (p.k === "p" && p.io === "o") outs.push(i); }); if (!r) return outs[0]; const f = r.cout.filter(([k]) => isFluid(k)).findIndex(([k]) => k === id); return outs[Math.max(0, f)] ?? outs[0]; }
  private outFull(e: Ent, r: RecipeDef) { return r.cout.some(([k, c]) => (e.out![k] ?? 0) + c > Math.max(isFluid(k) ? 60 : 12, c * 3)); }
  private canStart(e: Ent, r: RecipeDef) { return !this.outFull(e, r) && r.cin.every(([k, c]) => (e.inp![k] ?? 0) >= c - 1e-9); }
  private begin(e: Ent, r: RecipeDef) { for (const [k, c] of r.cin) { e.inp![k] = Math.max(0, e.inp![k] - c); this.use(k, c); } }

  private stepMisc(e: Ent) {
    const d = BUILD[e.def];
    switch (d.kind) {
      case "generator": if (d.ports) d.ports.forEach((q, i) => { if (q.k !== "p" || !e.links?.[i]) return; e.inp ??= {}; const p = this.pipeOf(e, i), f = p?.fluid; if (!f || !(d.fuel?.some(([k]) => k === f) || d.coolant?.[0] === f)) return; const h = e.inp[f] ?? 0; if (h < 60) e.inp[f] = h + this.pullFluid(e, i, f, 60 - h); }); break;
      case "pump": case "valve": {
        const a = this.pipeOf(e, 0), b = this.pipeOf(e, 1); e.st = "wait"; if (d.kind === "pump") { e.use = a && a.amount > 1 ? d.kw! : 0; if (!this.powered(e) || !e.on) { e.st = e.on ? "nopower" : "off"; break; } } else if (!e.on) { e.st = "off"; break; }
        if (!a || !b || a === b || !a.fluid || a.amount <= 0 || (b.fluid && b.amount > 1e-6 && b.fluid !== a.fluid)) break;
        const max = d.kind === "valve" ? Math.max(0, (a.amount / a.cap - b.amount / b.cap) * Math.min(a.cap, b.cap) * 0.5) : 1e9, k = Math.min((((e.set ?? 1) * d.rate!) / 60) * DT, this.portRate(e, 0), this.portRate(e, 1), a.amount, b.cap - b.amount, max);
        if (k > 1e-9 && a.head >= e.y + 0.5) { a.amount -= k; b.fluid = a.fluid; b.amount += k; b.tot += k; e.st = "run"; } break;
      }
      case "rainpool": { e.out ??= {}; const rain = weatherNow(this.g).rain; if (rain > 0) { const k = Math.min((d.rate! / 60) * DT * 3 * rain, d.volume! - (e.out.sole ?? 0)); e.out.sole = (e.out.sole ?? 0) + k; this.make("sole", k); } e.st = rain > 0 ? "run" : "idle"; if (e.out.sole) e.out.sole -= this.pushFluid(e, 0, "sole", e.out.sole); break; }
      case "drain": {
        const c = this.drainCells.get(e.id) ?? [], over = c.length > 0 && this.tide.level >= this.basins.spill[c[0]]; e.use = c.length && (e.lvl ?? 0) < 1 ? d.kw! : c.length ? d.kw! * 0.2 : 0;
        if (over) { e.lvl = Math.max(0, (e.lvl ?? 0) - DT / 20); e.st = "flood"; } else if (!c.length) e.st = "idle"; else if (!e.on) e.st = "off"; else if (!this.powered(e)) { e.st = "nopower"; e.lvl = Math.max(0, (e.lvl ?? 0) - DT / 600); } else { e.lvl = Math.min(1, (e.lvl ?? 0) + (DT * 14) / Math.max(200, c.length * 4)); e.st = "run"; } break;
      }
      case "bell": if (this.g.tick % 20 === e.id % 20) stepBell(this, e); break; case "gate": case "dike": if (e.tide && this.g.tick % 20 === e.id % 20) stepGate(this, e); break;
      case "lamp": e.use = e.on && (this.day < 0.27 || this.day > 0.72 || weatherNow(this.g).dark > 0.2) ? d.kw! : 0; e.st = this.powered(e) && e.use ? "run" : "idle"; break;
      case "tubestop": e.use = 1; e.st = this.powered(e) ? "run" : "nopower"; break;
      case "sink": { e.st = "idle"; break; }
      case "switch": if (e.shed && this.g.tick % 200 === 0) { const a = this.netOf(e, 0), b = this.netOf(e, 1); if (a && b && a !== b) { const src = a.cap >= b.cap ? a : b, low = src === a ? b : a; let need = 0; for (const q of low.uses) need += BUILD[q.def].kw! * Math.pow(q.tempo ?? 1, 1.6); if (src.cap - src.demand > need * 1.05 && !src.fuse) { e.shed = false; this.powerDirty = true; this.ev("unshed", { id: e.id }); } } } break;
    }
  }

  step() {
    const g = this.g; g.tick++; const sec = this.sec;
    this.tide = tideAt(sec, g.opt.tideTime); this.day = dayAt(sec, g.day0);
    if (g.tick % 20 === 0) { stepWeather(g, sec); this.heads(); }
    this.wind = windAt(g, sec);
    this.refresh();
    const ph = g.tick % 20; for (const e of this.ents.values()) if (e.id % 20 === ph) { const d = BUILD[e.def]; if (isLine(d)) { const p = e.p!, x = (p[0] + p[3]) / 2, z = (p[2] + p[5]) / 2; e.wet = this.waterAt(x, z) > (p[1] + p[4]) / 2 + 0.3; } else e.wet = this.waterAt(e.x, e.z) > e.y + Math.min(1.6, d.h * 0.4); }
    this.stepPower(); if (this.powerDirty) this.rebuildPower();
    const l = this.lists;
    for (const e of l.machines) this.stepMachine(e);
    for (const e of l.belts) this.stepBelt(e);
    for (const e of l.juncts) this.stepJunction(e);
    for (const e of l.stores) { if (e.inv && this.outputs(e, e.inv)) e.st = "run"; else e.st = "idle"; }
    for (const e of l.misc) this.stepMisc(e);
    stepVehicles(this);
    this.lightning();
    if (g.tick % 20 === 0) stepProgress(this);
    if (g.tick % 100 === 0 && this.gauges.size) this.readGauges();
    if (g.tick % 200 === 0) { this.hist.push({ made: this.made, used: this.used }); this.made = {}; this.used = {}; if (this.hist.length > 360) this.hist.shift(); for (const n of this.pipes) n.flow = 0; }
  }
  /** production per minute over the last minutes */
  rate(id: string, k: "made" | "used", windows = 6) { const h = this.hist.slice(-windows); if (!h.length) return 0; let s = 0; for (const x of h) s += x[k][id] ?? 0; return (s / h.length) * 6; }
  private lightning() {
    if (weatherNow(this.g).id !== "sturm" || this.g.tick % 20) return; const s = { r: this.g.rs }; if (rngNext(s) > 0.09) { this.g.rs = s.r; return; }
    const c = this.lists.misc.filter((e) => e.def === "blitzfaenger"); if (c.length) { const e = c[Math.floor(rngNext(s) * c.length)], n = this.netOf(e); let j = 9000; if (n) for (const b of n.bats) { const k = Math.min(j, BUILD[b.def].volume! - (b.ch ?? 0)); b.ch = (b.ch ?? 0) + k; j -= k; } e.st = "run"; this.ev("blitz", { x: e.x, y: e.y + 22, z: e.z, id: e.id }); }
    else this.ev("blitz", { x: this.g.player.x + (rngNext(s) - 0.5) * 900, z: this.g.player.z + (rngNext(s) - 0.5) * 900, y: 0 }); this.g.rs = s.r;
  }
  /** puts goods into the bag; what does not fit goes into a buoy on the ground */
  give(id: string, n: number, x = this.g.player.x, y = this.g.player.y, z = this.g.player.z) {
    if (isFluid(id) || n <= 0) return; const left = add(this.g.player.inv, id, Math.floor(n)); if (left <= 0) return;
    let b = this.g.buoys.find((q) => Math.hypot(q.x - x, q.z - z) < 6 && q.inv.length < 60); if (!b) { b = { id: this.g.next++, x, y, z, inv: [] }; this.g.buoys.push(b); this.ev("buoy", { x, y, z }); }
    let r = left; const st = item(id).stack; for (const s of b.inv) if (s.i === id && s.n < st) { const k = Math.min(r, st - s.n); s.n += k; r -= k; } while (r > 0) { const k = Math.min(r, st); b.inv.push({ i: id, n: k }); r -= k; }
  }
  cost(def: BuildDef, mat = 0, len = 0): [string, number][] { return this.free ? [] : costOf(def, mat, len).map(([k, n]) => [k, Math.max(1, Math.ceil(n * this.g.opt.buildCost))] as [string, number]); }
  link(a: Ent, ap: number, b: Ent, bp: number) { a.links ??= []; b.links ??= []; a.links[ap] = [b.id, bp]; b.links[bp] = [a.id, ap]; }
  portFree(e: Ent, p: number) { return !e.links?.[p]; }
  portPos(e: Ent, p: number) { return portAt(e, p); }
  cellSize = CELL;
  def(e: Ent) { return build(e.def); }
}
