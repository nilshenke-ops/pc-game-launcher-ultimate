// Everything a player can change goes through a command. That keeps the simulation repeatable (and ready for more players one day).
import { membersOf } from "./flow";
import { BUILD, MATERIALS, VEHICLES, type BuildDef } from "../data/buildings";
import { ITEM_INDEX, ITEMS, isFluid, item } from "../data/items";
import { REWARDS, RESEARCH, STAGES, needs } from "../data/progress";
import { PLACES } from "../data/riddles";
import { offers } from "../data/trades";
import { places } from "../world/landmarks";
import { DAY } from "./env";
import { CROPS, HAND, RECIPE, cropOf } from "../data/recipes";
import { gone, yieldOf } from "../world/flora";
import { regionAt, SIZE } from "../world/terrain";
import { FLOOD, tideAt } from "./env";
import { bodies, isLine, makeTrack, overlap, portAt, portsOf, sharpness, track, turn, type Box } from "./geom";
import { add, count, fits, sort, take } from "./inventory";
import { altChoice, bigOrder, recipeKnown, unlock } from "./progress";
import type { Sim } from "./sim";
import { join, joints, layChain, sameTier, settle, split, strandCost } from "./lay";
import { rebind, TIDES } from "./rules";
import { defOf, nearestOn, newWay, surface } from "./transport";
import type { Blueprint, Ent, Rule, Stop, TideRule, Vehicle, Wire } from "./types";

/** end of a line: attached to a port, or free in the world. a = direction of travel in degrees */
export interface End { e?: number; q?: number; x: number; y: number; z: number; a: number }
export type Cmd =
  | { t: "build"; def: string; x: number; y: number; z: number; rot: number; mat?: number; col?: number; node?: number; like?: Partial<Ent> }
  | { t: "line"; def: string; a: End; b: End; col?: number } | { t: "chain"; def: string; pts: End[]; col?: number } | { t: "split"; id: number; def: string; s: number } | { t: "upgradeMany"; ids: number[]; def: string }
  | { t: "wire"; a: number; ap: number; b: number; bp: number } | { t: "unwire"; id: number } | { t: "remove"; id: number; undo?: boolean } | { t: "removeMany"; ids: number[]; undo?: boolean } | { t: "upgrade"; id: number; def: string }
  | { t: "move"; id: number; x: number; y: number; z: number; rot: number; undo?: boolean }
  | { t: "set"; id: number; key: "rec" | "on" | "tempo" | "flt" | "prio" | "text" | "open" | "closed" | "donate" | "set" | "name" | "net" | "tide" | "rule" | "crop"; v: unknown; port?: number }
  | { t: "paint"; id: number; col: number } | { t: "seal"; id: number } | { t: "crank"; id: number; s: number } | { t: "fuse"; id: number }
  | { t: "put"; id: number; item: string; n: number } | { t: "take"; id: number; item: string; n: number } | { t: "slot"; from: number; to: number; half?: boolean } | { t: "sort" } | { t: "trash"; slot: number } | { t: "bar"; i: number; v: string | null }
  | { t: "craft"; id: string; n: number } | { t: "gain"; item: string; n: number; stat?: string } | { t: "eat"; item: string; n: number }
  | { t: "deliver" } | { t: "tower"; i: number } | { t: "donate"; item: string; n: number } | { t: "research"; id: string } | { t: "alt"; id: string }
  | { t: "find"; kind: "bottles" | "wrecks" | "views" | "ruins" | "pages" | "places"; id: number } | { t: "trade"; tower: number; k: number } | { t: "plant"; key: string } | { t: "buoy"; id: number } | { t: "tame" } | { t: "finale"; sound: number; color: string }
  | { t: "paste"; bp: Blueprint; x: number; y: number; z: number; rot: number; /** connects open ends with what stands nearby */ join?: boolean } | { t: "restore"; ents: Ent[]; wires: Wire[] } | { t: "bp"; bp: Blueprint } | { t: "bpdel"; i: number }
  | { t: "buyVehicle"; at: number; kind?: string } | { t: "vehicle"; id: number; v: Partial<Pick<Vehicle, "name" | "on" | "path" | "stops" | "cur" | "state" | "x" | "y" | "z" | "rot" | "dist">> } | { t: "sellVehicle"; id: number }
  | { t: "marker"; x: number; z: number; name: string } | { t: "unmark"; i: number } | { t: "weather"; id?: string } | { t: "faint" };
/** carries out a command here or through the host; the answer may take a moment */
export type Runner = (c: Cmd, done?: (r: Res) => void) => void;
export interface Res { ok: boolean; why?: string; id?: number; ids?: number[] }
const no = (why: string): Res => ({ ok: false, why });
const yes: Res = { ok: true };

export const lacks = (sim: Sim, cost: [string, number][]) => cost.filter(([k, n]) => count(sim.g.player.inv, k) + (sim.g.depot[k] ?? 0) < n);
export function pay(sim: Sim, cost: [string, number][]) { for (const [k, n] of cost) { const g = take(sim.g.player.inv, k, n); if (g < n) { sim.g.depot[k] = (sim.g.depot[k] ?? 0) - (n - g); if (sim.g.depot[k] <= 0) delete sim.g.depot[k]; } } }

/** ground below a footprint: lowest and highest point */
export function groundSpan(sim: Sim, w: number, d: number, x: number, z: number, rot: number): [number, number] { let lo = 1e9, hi = -1e9; for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0, 0.5]) { const [u, v] = turn(a * w, b * d, rot), y = sim.groundAt(x + u, z + v); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; }
const inside = (x: number, z: number) => Math.abs(x) < SIZE / 2 - 60 && Math.abs(z) < SIZE / 2 - 60;
const solid = (d: BuildDef) => d.solid !== false && !isLine(d) && d.kind !== "pole" && d.kind !== "lamp" && d.kind !== "zipline";
const thin = (d: BuildDef) => d.w < 0.5 || d.d < 0.5;

export function collides(sim: Sim, def: BuildDef, x: number, y: number, z: number, rot: number, skip?: Set<number>): Ent | null {
  if (!solid(def)) return null; const mine = bodies(def, x, y, z, rot), r = Math.hypot(def.w, def.d) / 2 + 12;
  for (const e of sim.near(x, z, r)) { if (skip?.has(e.id)) continue; const d = BUILD[e.def]; if (!solid(d)) continue; const s = thin(d) || thin(def) ? 0.45 : d.deck && def.deck ? 0.3 : 0.12; if (thin(d) && thin(def)) { if (d !== def && (d.boxes || def.boxes)) continue; if (Math.hypot(e.x - x, e.z - z) > 0.5 || Math.abs(e.y - y) > 1 || Math.abs(((e.rot - rot + 540) % 180)) > 20 && Math.abs(((e.rot - rot + 540) % 180)) < 160) continue; return e; } for (let o of bodies(d, e.x, e.y, e.z, e.rot)) { if (d.kind === "ramp" || def.kind === "ramp") o = { ...o, y0: o.y0 + 0.2 }; if (d.slope || def.slope || (d.roof && def.roof)) o = { ...o, y0: o.y0 + 0.3 }; if (mine.some((b: Box) => overlap(b, o, s))) return e; } }
  return null;
}
/** is there something to hang a lamp from? */
function ceiling(sim: Sim, x: number, y: number, z: number) { for (const e of sim.near(x, z, 9)) { const d = BUILD[e.def]; if (isLine(d) || y < e.y - 0.4 || y > e.y + d.h + 0.4) continue; const [lx, lz] = turn(x - e.x, z - e.z, -e.rot); if (Math.abs(lx) > d.w / 2 + 0.3 || Math.abs(lz) > d.d / 2 + 0.3) continue; const Y = d.kind === "ramp" ? e.y + d.h * Math.max(0, Math.min(1, 0.5 + lz / d.d)) : null; if (Y !== null ? Math.abs(Y - y) < 0.8 : bodies(d, e.x, e.y, e.z, e.rot).some((b) => Math.abs(b.y0 - y) < 0.4)) return true; } return false; }
/** why something cannot stand here; null when all is well */
export function checkBuild(sim: Sim, c: Extract<Cmd, { t: "build" }>, skip?: Set<number>, costFree = false): string | null {
  const d = BUILD[c.def]; if (!d || isLine(d)) return "unknown"; if (!sim.has(d.id) && !costFree) return "locked"; if (!inside(c.x, c.z)) return "edge";
  if (d.kind === "extractor") { const n = c.node === undefined ? undefined : sim.geo.sites.nodes[c.node]; if (!n || !d.accepts!.includes(n.item) || Math.hypot(n.x - c.x, n.z - c.z) > 1) return "node"; }
  const [lo, hi] = groundSpan(sim, d.w, d.d, c.x, c.z, c.rot);
  if (c.y < lo - 1.5 && d.kind !== "dike") return "buried";
  if (!d.deck && d.cat !== "architektur" && d.id !== "bandstuetze" && d.id !== "wandhaken" && d.kind !== "meter") { const top = surface(sim, c.x, c.z, c.y + 0.6), onDeck = top > sim.groundAt(c.x, c.z) + 0.05 && Math.abs(top - c.y) < 0.35; if (!onDeck) { if (hi - lo > Math.max(2.6, d.w * 0.4)) return "uneven"; if (c.y > hi + 0.8) return "floating"; } }
  if (d.kind === "meter" && !sim.lineNear(c.x, c.y, c.z)) return "needline"; if (d.id === "tidenrad" && lo > 2.5) return "needtide"; if (d.id === "windsegel" && c.y < FLOOD) return "needair"; if (d.kind === "harbor") { const [fx, fz] = turn(0, 16, c.rot); if (sim.groundAt(c.x + fx, c.z + fz) > FLOOD - 1.6) return "needwater"; if (c.y > 5) return "needwater"; }
  if (d.id === "haengelampe" && !ceiling(sim, c.x, c.y + d.h, c.z)) return "needceiling"; if (d.kind === "drain" && !sim.basins.pool(c.x, c.z).length) return "needbasin"; if (d.kind === "garden" && c.y > 24) return "needtide";
  if (collides(sim, d, c.x, c.y, c.z, c.rot, skip)) return "blocked";
  if (!costFree && lacks(sim, sim.cost(d, c.mat)).length) return "cost"; return null;
}
export function lineOf(def: BuildDef, a: End, b: End): { p: Ent["p"]; a0: number; a1: number; len: number } {
  const p: Ent["p"] = [a.x, a.y, a.z, b.x, b.y, b.z]; return { p, a0: a.a, a1: b.a, len: makeTrack(p, a.a, b.a, def.kind === "lift").len };
}
export function checkLine(sim: Sim, c: Extract<Cmd, { t: "line" }>, costFree = false): string | null {
  const d = BUILD[c.def]; if (!d || !isLine(d)) return "unknown"; if (!sim.has(d.id) && !costFree) return "locked"; if (!inside(c.b.x, c.b.z) || !inside(c.a.x, c.a.z)) return "edge";
  const k = d.kind === "pipe" ? "p" : d.kind === "rail" ? "r" : "b";
  for (const [end, role] of [[c.a, 0], [c.b, 1]] as [End, number][]) if (end.e !== undefined && k !== "r") { const e = sim.ents.get(end.e); if (!e) return "unknown"; const q = portAt(e, end.q!); if (q.def.k !== k) return "port"; if (!sim.portFree(e, end.q!)) return "taken"; if (k === "b" && q.def.io !== (role ? "i" : "o")) return "direction"; }
  if (c.a.e !== undefined && c.a.e === c.b.e) return "same";
  const l = lineOf(d, c.a, c.b), H = Math.hypot(c.b.x - c.a.x, c.b.z - c.a.z), V = Math.abs(c.b.y - c.a.y);
  if (d.kind === "lift") { if (V < 2) return "short"; if (V > d.maxLen!) return "long"; }
  else { if (H < (k === "r" ? 6 : 1.2)) return "short"; if (l.len > d.maxLen!) return "long"; if (V / H > (k === "r" ? 0.26 : k === "p" ? 3 : 0.75)) return "steep"; const s = sharpness(makeTrack(l.p!, l.a0, l.a1, false)); if (s > (k === "r" ? 9 : 75)) return "sharp"; }
  if (!costFree && lacks(sim, sim.cost(d, 0, l.len)).length) return "cost"; return null;
}
/** makes room: whatever grows there is taken along and stays away as long as the building stands */
function clearFor(sim: Sim, e: Ent) {
  const cut = sim.g.prog.plants; delete e.cl; const l: [string, string, number][] = [];
  for (const g of sim.cover.add(e)) { if (gone(cut, g.key, sim.sec)) continue; const y = sim.free ? null : yieldOf(g, regionAt(g.x, g.z)); cut[g.key] = sim.sec; l.push([g.key, y?.[0] ?? "", y?.[1] ?? 0]); if (y) sim.give(y[0], y[1], g.x, g.y, g.z); } if (l.length) { e.cl = l; sim.stat("cleared", l.length); }
}
/** the ground lies open again: things grow back in time, or at once when the building is undone and the harvest is still there */
function openUp(sim: Sim, e: Ent, undo: boolean) {
  const cut = sim.g.prog.plants, open = sim.cover.del(e); for (const k of open) if (cut[k] !== undefined && cut[k] >= 0) cut[k] = sim.sec;
  if (undo) for (const [k, i, n] of e.cl ?? []) { if (!open.includes(k) || (i && lacks(sim, [[i, n]]).length)) continue; if (i) pay(sim, [[i, n]]); delete cut[k]; } delete e.cl;
}
export function insert(sim: Sim, e: Ent) { const d = BUILD[e.def]; sim.ents.set(e.id, e); sim.g.ents.push(e); sim.gridAdd(e); clearFor(sim, e); sim.dirty(d); }
export function dropEnt(sim: Sim, e: Ent, undo = false) {
  openUp(sim, e, undo);  const d = BUILD[e.def]; if (d.kind === "pipe" || d.kind === "pipex" || d.kind === "tank") sim.flushPipes();
  e.links?.forEach((l) => { if (!l) return; const o = sim.ents.get(l[0]); if (o?.links) o.links[l[1]] = null; if (o) sim.dirty(BUILD[o.def]); });
  sim.gridDel(e); sim.ents.delete(e.id); const i = sim.g.ents.indexOf(e); if (i >= 0) sim.g.ents.splice(i, 1); sim.g.wires = sim.g.wires.filter((w) => w.a !== e.id && w.b !== e.id); sim.dirty(d); sim.powerDirty = true;
  if (d.kind === "pipe" || d.kind === "pipex" || d.kind === "tank") sim.pipes = []; // amounts were written back above
}
export function make(sim: Sim, def: BuildDef, x: number, y: number, z: number, rot: number): Ent {
  const e: Ent = { id: sim.g.next++, def: def.id, x, y, z, rot: ((rot % 360) + 360) % 360, on: true, st: "idle" };
  if (def.ports) e.links = def.ports.map(() => null); if (def.kind === "switch") { e.closed = true; e.prio = 4; } if (def.id === "filterweiche") e.flt = ["*", "*", "*"]; if (def.kind === "sign") e.text = ""; if (def.kind === "machine") e.tempo = 1;
  return e;
}
/** taking something down gives everything back */
function refund(sim: Sim, e: Ent) {
  const p = e.p; const [x, y, z] = p ? [(p[0] + p[3]) / 2, (p[1] + p[4]) / 2, (p[2] + p[5]) / 2] : [e.x, e.y, e.z], back = (k: string, n: number) => sim.give(k, n, x, y, z);
  for (const [k, n] of e.paid ?? []) back(k, n); if (e.sealed && !sim.free) back("druckgehaeuse", 2);
  for (const s of [e.inp, e.out, e.inv]) if (s) for (const k in s) if (!isFluid(k)) back(k, Math.floor(s[k])); for (const k of [...(e.it ?? []), ...(e.buf ?? [])]) back(ITEMS[k].id, 1);
}
const wireRange = (e: Ent) => BUILD[e.def].range ?? 0;
export function checkWire(sim: Sim, a: number, ap: number, b: number, bp: number): string | null {
  const x = sim.ents.get(a), y = sim.ents.get(b); if (!x || !y || a === b) return "same"; const dx = BUILD[x.def], dy = BUILD[y.def]; if (!dx.wires || !dy.wires) return "port"; if ((dx.kind === "zipline") !== (dy.kind === "zipline")) return "port";
  if (sim.g.wires.some((w) => (w.a === a && w.b === b && w.ap === ap && w.bp === bp) || (w.a === b && w.b === a && w.ap === bp && w.bp === ap))) return "taken";
  const used = (id: number, p: number, d: BuildDef) => sim.g.wires.filter((w) => (w.a === id && (d.kind !== "switch" || w.ap === p)) || (w.b === id && (d.kind !== "switch" || w.bp === p))).length, max = (d: BuildDef) => (d.kind === "switch" ? 1 : d.wires!);
  if (used(a, ap, dx) >= max(dx) || used(b, bp, dy) >= max(dy)) return "taken"; const R = Math.max(wireRange(x), wireRange(y), 24); if (Math.hypot(x.x - y.x, x.z - y.z, x.y - y.y) > R) return "far"; return null;
}

function place(sim: Sim, ents: Ent[], wires: Wire[], at: { x: number; y: number; z: number; rot: number } | null): Res {
  // tables: old id -> new id
  const map = new Map<number, number>(), out: Ent[] = [], cost = new Map<string, number>();
  for (const o of ents) {
    const e: Ent = at ? settle(o, at) : JSON.parse(JSON.stringify(o)); map.set(o.id, sim.g.next); e.id = sim.g.next++; const d = BUILD[e.def]; if (!d) return no("unknown"); if (at && !sim.has(d.id)) return no("locked");
    if (at) {
      delete e.node; if (d.kind === "extractor") { const n = sim.geo.sites.nodes.find((q) => Math.hypot(q.x - e.x, q.z - e.z) < 1.5 && d.accepts!.includes(q.item)); if (!n) return no("node"); e.node = n.id; } }
    const c = sim.cost(d, e.mat, e.len ?? 0); e.paid = c; if (e.sealed && !sim.free) cost.set("druckgehaeuse", (cost.get("druckgehaeuse") ?? 0) + 2); for (const [k, n] of c) cost.set(k, (cost.get(k) ?? 0) + n); out.push(e);
  }
  const why = out.map((e) => { const d = BUILD[e.def]; if (isLine(d)) return inside(e.p![0], e.p![2]) && inside(e.p![3], e.p![5]) ? null : "edge"; return at ? checkBuild(sim, { t: "build", def: e.def, x: e.x, y: e.y, z: e.z, rot: e.rot, node: e.node }, undefined, true) : collides(sim, d, e.x, e.y, e.z, e.rot) ? "blocked" : null; }).find((w) => w && w !== "floating" && w !== "uneven");
  if (why) return no(why); const list = [...cost]; if (lacks(sim, list).length) return no("cost"); pay(sim, list);
  for (const e of out) { e.links = e.links?.map((l) => { if (!l) return null; const m = map.get(l[0]); if (m !== undefined) return [m, l[1]]; const o = sim.ents.get(l[0]); return !at && o && sim.portFree(o, l[1]) ? l : null; }); insert(sim, e); }
  for (const e of out) e.links?.forEach((l, i) => { if (!l) return; const o = sim.ents.get(l[0]); if (o) { o.links ??= []; o.links[l[1]] = [e.id, i]; sim.dirty(BUILD[o.def]); } });
  for (const w of wires) { const a = map.get(w.a) ?? (at ? undefined : w.a), b = map.get(w.b) ?? (at ? undefined : w.b); if (a !== undefined && b !== undefined && sim.ents.has(a) && sim.ents.has(b)) sim.g.wires.push({ ...w, id: sim.g.next++, a, b }); }
  rebind(at ? out : sim.ents.values(), map, !at); sim.powerDirty = true; sim.stat("built", out.length); return { ok: true, ids: out.map((e) => e.id) };
}
/** cuts a selection out as a blueprint around its middle */
export function capture(sim: Sim, ids: number[], name: string): Blueprint | null {
  const set = new Set(ids), src = ids.map((i) => sim.ents.get(i)!).filter(Boolean); if (!src.length) return null; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const e of src) { const pts = e.p ? [[e.p[0], e.p[1], e.p[2]], [e.p[3], e.p[4], e.p[5]]] : [[e.x, e.y, e.z]]; for (const [x, y, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } } if (x1 - x0 > 32 || z1 - z0 > 32 || y1 - y0 > 32) return null;
  const cx = Math.round((x0 + x1) / 2), cz = Math.round((z0 + z1) / 2), ents = src.map((o) => { const e: Ent = JSON.parse(JSON.stringify(o)); for (const k of ["inp", "out", "inv", "it", "ps", "buf", "prog", "fa", "fl", "made", "use", "acc", "burn", "bi", "ch", "fuse", "ov", "crank", "wet", "node", "paid", "cl", "shed", "lvl"] as const) delete e[k]; if (e.p) { const d = BUILD[e.def]; if (d.kind === "belt" || d.kind === "lift") { e.it = []; e.ps = []; } e.p = [e.p[0] - cx, e.p[1] - y0, e.p[2] - cz, e.p[3] - cx, e.p[4] - y0, e.p[5] - cz]; } e.x -= cx; e.y -= y0; e.z -= cz; e.st = "idle"; e.links = e.links?.map((l) => (l && set.has(l[0]) ? l : null)); return e; });
  return { name, ents, wires: sim.g.wires.filter((w) => set.has(w.a) && set.has(w.b)).map((w) => ({ ...w })) };
}

export function exec(sim: Sim, c: Cmd): Res {
  const g = sim.g, p = g.prog, inv = g.player.inv, E = (id: number) => sim.ents.get(id);
  switch (c.t) {
    case "build": {
      const d = BUILD[c.def]; if (d?.kind === "extractor") { const old = [...sim.ents.values()].find((e) => e.node === c.node && BUILD[e.def].kind === "extractor"); if (old) return old.def === c.def ? no("blocked") : exec(sim, { t: "upgrade", id: old.id, def: c.def }); }
      const why = checkBuild(sim, c); if (why) return no(why); const cost = sim.cost(d, c.mat); pay(sim, cost); const e = make(sim, d, c.x, c.y, c.z, c.rot); e.paid = cost; if (c.mat) e.mat = c.mat; if (c.col !== undefined) e.col = c.col; if (c.node !== undefined) e.node = c.node; if (d.kind === "garden" || d.kind === "extractor") e.tempo = 1;
      if (c.like) for (const k of ["rec", "crop", "tempo", "flt", "on", "prio", "text", "set"] as const) if (c.like[k] !== undefined) (e as unknown as Record<string, unknown>)[k] = JSON.parse(JSON.stringify(c.like[k])); if (e.rec && !recipeKnown(sim, e.rec)) delete e.rec;
      insert(sim, e); sim.stat("built"); sim.stat(`b:${d.id}`); sim.ev("built", { id: e.id, x: e.x, y: e.y, z: e.z, key: d.id }); return { ok: true, id: e.id };
    }
    case "line": {
      const why = checkLine(sim, c); if (why) return no(why); const d = BUILD[c.def], l = lineOf(d, c.a, c.b), cost = sim.cost(d, 0, l.len); pay(sim, cost); const e = make(sim, d, c.a.x, c.a.y, c.a.z, 0); Object.assign(e, l); e.paid = cost; e.links = [null, null]; if (c.col !== undefined) e.col = c.col; if (d.kind === "belt" || d.kind === "lift") { e.it = []; e.ps = []; }
      if (d.kind === "pipe") sim.flushPipes(); insert(sim, e); if (d.kind !== "rail") { if (c.a.e !== undefined) { const o = E(c.a.e)!; sim.link(e, 0, o, c.a.q!); sim.dirty(BUILD[o.def]); } if (c.b.e !== undefined) { const o = E(c.b.e)!; sim.link(e, 1, o, c.b.q!); sim.dirty(BUILD[o.def]); } }
      sim.stat("built"); sim.stat(`b:${d.id}`); sim.ev("built", { id: e.id, x: (c.a.x + c.b.x) / 2, y: c.a.y, z: (c.a.z + c.b.z) / 2, key: d.id }); return { ok: true, id: e.id };
    }
    case "chain": return layChain(sim, c, exec); case "split": return split(sim, c);
    case "upgradeMany": { const d = BUILD[c.def], l = c.ids.map((i) => E(i)).filter((e): e is Ent => !!e?.p && !!sameTier(e, d)); if (!l.length) return no("nothing"); if (l.some((e) => !sim.has(sameTier(e, d)!))) return no("locked"); if (lacks(sim, strandCost(sim, l, d)).length) return no("cost"); const ids: number[] = []; for (const e of l) if (exec(sim, { t: "upgrade", id: e.id, def: sameTier(e, d)! }).ok) ids.push(e.id); return ids.length ? { ok: true, id: ids[0], ids } : no("cost"); }
    case "wire": { const why = checkWire(sim, c.a, c.ap, c.b, c.bp); if (why) return no(why); const cost: [string, number][] = sim.free ? [] : [["draht", 1]]; if (lacks(sim, cost).length) return no("cost"); pay(sim, cost); const id = g.next++; g.wires.push({ id, a: c.a, ap: c.ap, b: c.b, bp: c.bp }); sim.powerDirty = true; sim.stat("b:wire"); const e = E(c.b)!; sim.ev("built", { x: e.x, y: e.y, z: e.z, key: "wire" }); return { ok: true, id }; }
    case "unwire": { const i = g.wires.findIndex((w) => w.id === c.id); if (i < 0) return no("unknown"); g.wires.splice(i, 1); if (!sim.free) sim.give("draht", 1); sim.powerDirty = true; return yes; }
    case "remove": { const e = E(c.id); if (!e) return no("unknown"); dropEnt(sim, e, c.undo); refund(sim, e); for (const v of g.vehicles.filter((v) => v.home === e.id && v.stops.length <= 1)) exec(sim, { t: "sellVehicle", id: v.id }); sim.ev("removed", { x: e.x, y: e.y, z: e.z, key: e.def }); return yes; }
    case "removeMany": { for (const id of c.ids) if (E(id)) exec(sim, { t: "remove", id, undo: c.undo }); return yes; }
    case "upgrade": {
      const e = E(c.id), d = BUILD[c.def]; if (!e || !d) return no("unknown"); const old = BUILD[e.def]; if (old.kind !== d.kind || old.id === d.id || !["belt", "lift", "pipe", "extractor"].includes(d.kind)) return no("port"); if (!sim.has(d.id)) return no("locked"); if (d.kind === "extractor" && !d.accepts!.includes(sim.geo.sites.nodes[e.node!].item)) return no("node");
      const cost = sim.cost(d, 0, e.len ?? 0), back = e.paid ?? [], need = lacks(sim, cost.map(([k, n]) => [k, n - (back.find(([b]) => b === k)?.[1] ?? 0)] as [string, number]).filter(([, n]) => n > 0)); if (need.length) return no("cost");
      for (const [k, n] of back) sim.give(k, n); pay(sim, cost); if (d.kind === "pipe") sim.flushPipes(); sim.gridDel(e); e.def = d.id; e.paid = cost; sim.gridAdd(e); { const had = e.cl; clearFor(sim, e); if (had) e.cl = [...had, ...(e.cl ?? [])]; } sim.dirty(d); sim.ev("built", { id: e.id, x: e.x, y: e.y, z: e.z, key: d.id }); return { ok: true, id: e.id };
    }
    case "move": { const e = E(c.id); if (!e || e.p) return no("unknown"); const d = BUILD[e.def], node = d.kind === "extractor" ? sim.geo.sites.nodes.find((n) => Math.hypot(n.x - c.x, n.z - c.z) < 1.5 && d.accepts!.includes(n.item))?.id : undefined; const why = checkBuild(sim, { t: "build", def: e.def, x: c.x, y: c.y, z: c.z, rot: c.rot, node }, new Set([e.id]), true); if (why) return no(why); dropEnt(sim, e, c.undo); e.links = e.links?.map(() => null); e.x = c.x; e.y = c.y; e.z = c.z; e.rot = ((c.rot % 360) + 360) % 360; e.node = node; insert(sim, e); sim.ev("built", { id: e.id, x: e.x, y: e.y, z: e.z, key: e.def }); return { ok: true, id: e.id }; }
    case "set": {
      const e = E(c.id); if (!e) return no("unknown"); const d = BUILD[e.def];
      switch (c.key) {
        case "rec": { const r = RECIPE[c.v as string]; if (!r || r.machine !== d.machine || !recipeKnown(sim, r.id)) return no("locked"); if (e.rec === r.id) return yes; for (const s of [e.inp, e.out]) if (s) { for (const k in s) if (!isFluid(k)) sim.give(k, Math.floor(s[k])); } e.inp = {}; e.out = {}; e.prog = 0; e.rec = r.id; sim.stat("recset"); return yes; }
        case "tempo": e.tempo = Math.max(0.25, Math.min(sim.free ? 2 : 1 + sim.effect("tempo"), Number(c.v) || 1)); return yes; case "on": e.on = !!c.v; return yes; case "prio": e.prio = Math.max(1, Math.min(8, Number(c.v) || 1)); return yes; case "set": e.set = Math.max(0, Math.min(1, Number(c.v))); return yes;
        case "flt": e.flt ??= []; for (let i = 0; i < c.port!; i++) e.flt[i] ??= "*"; e.flt[c.port!] = String(c.v); return yes; case "text": e.text = String(c.v).slice(0, 80); return yes; case "name": e.name = String(c.v).slice(0, 40); return yes; case "donate": e.donate = !!c.v; return yes;
        case "crop": { const v = String(c.v); if (d.kind !== "garden" || !Object.hasOwn(CROPS, v)) return no("locked"); if (cropOf(e) === v) return yes; for (const k in e.out) sim.give(k, Math.floor(e.out[k])); e.out = {}; e.acc = 0; e.crop = v; return yes; }
        case "net": { const n = sim.netOf(e, 0) ?? sim.netOf(e, 1), v = String(c.v).trim().slice(0, 24); if (!n) return no("unknown"); for (const q of membersOf(n)) q.net = v || undefined; return yes; }
        case "tide": e.tide = TIDES.includes(c.v as TideRule) ? (c.v as TideRule) : undefined; return yes; case "rule": { const r = c.v as Rule; e.rule = { src: r.src, tide: TIDES.includes(r.tide!) ? r.tide : undefined, op: r.op === "<" ? "<" : ">", val: Math.max(0, Math.min(100, Math.round(Number(r.val) || 0))), dst: r.dst, act: r.act === "aus" ? "aus" : "an" }; return yes; }
        case "open": e.open = !!c.v; if (d.kind === "dike") sim.wallsDirty = true; sim.ev("gate", { id: e.id, x: e.x, y: e.y, z: e.z }); return yes; case "closed": e.closed = !!c.v; e.shed = false; sim.powerDirty = true; sim.ev("switch", { id: e.id, x: e.x, y: e.y, z: e.z }); return yes;
      } return no("unknown");
    }
    case "paint": { const e = E(c.id); if (!e) return no("unknown"); e.col = c.col < 0 ? undefined : c.col; sim.stat("painted"); return yes; }
    case "seal": { const e = E(c.id); if (!e || e.sealed || !sim.has("f:druckausbau")) return no("locked"); const cost: [string, number][] = sim.free ? [] : [["druckgehaeuse", 2]]; if (lacks(sim, cost).length) return no("cost"); pay(sim, cost); e.sealed = true; return yes; }
    case "crank": { const e = E(c.id); if (!e || e.def !== "handkurbel") return no("unknown"); e.crank = Math.min(600, (e.crank ?? 0) + c.s * 40); sim.stat("cranked", c.s); return yes; }
    case "fuse": { const e = E(c.id), n = e && (sim.netOf(e, 0) ?? sim.netOf(e, 1)); if (!n) return no("unknown"); for (const q of [...n.gens, ...n.bats]) { q.fuse = false; q.ov = 0; } sim.ev("fuseok"); return yes; }
    case "put": { const e = E(c.id); if (!e) return no("unknown"); const d = BUILD[e.def]; let n = Math.min(c.n, count(inv, c.item)); if (d.kind === "sink") n = sim.deliver(c.item, n); else if (d.slots) { e.inv ??= {}; n = Math.min(n, fits(e.inv, d.slots, c.item)); if (n > 0) e.inv[c.item] = (e.inv[c.item] ?? 0) + n; } else { let k = 0; while (k < n && sim.accept(e, 0, ITEM_INDEX[c.item], -1)) k++; n = k; } if (n <= 0) return no("full"); take(inv, c.item, n); return { ok: true, id: n }; }
    case "take": { const e = E(c.id); if (!e) return no("unknown"); const s = c.item in (e.out ?? {}) ? e.out! : c.item in (e.inv ?? {}) ? e.inv! : e.inp; if (!s || isFluid(c.item)) return no("unknown"); const n = Math.min(c.n, Math.floor(s[c.item] ?? 0)), left = add(inv, c.item, n), k = n - left; s[c.item] -= k; if (s[c.item] <= 0) delete s[c.item]; return k > 0 ? { ok: true, id: k } : no("bagfull"); }
    case "slot": { const a = inv[c.from]; if (!a || c.from === c.to) return no("unknown"); const b = inv[c.to]; if (c.half) { const k = Math.floor(a.n / 2); if (b || !k) return no("full"); a.n -= k; inv[c.to] = { i: a.i, n: k }; return yes; } if (b && b.i === a.i) { const k = Math.min(a.n, item(a.i).stack - b.n); b.n += k; a.n -= k; if (!a.n) inv[c.from] = null; } else { inv[c.to] = a; inv[c.from] = b; } return yes; }
    case "sort": sort(inv); return yes; case "trash": inv[c.slot] = null; return yes; case "bar": g.player.bar[c.i] = c.v; return yes;
    case "craft": { const h = HAND.find((q) => q.id === c.id); if (!h || (h.need && !sim.has(item(h.id).kind === "gear" ? `g:${h.need}` : `r:${h.need}`))) return no("locked"); let k = 0; while (k < c.n && !lacks(sim, sim.free ? [] : h.in).length) { if (!sim.free) pay(sim, h.in); sim.give(h.id, h.n); k++; } if (!k) return no("cost"); sim.stat("crafted", k * h.n); sim.stat(`c:${h.id}`, k * h.n); if (item(h.id).kind === "gear") { const i = g.player.bar.indexOf(null); if (i >= 0 && !["druckanzug", "taucherglocke", "schlickschuhe", "segelschirm"].includes(h.id)) g.player.bar[i] = h.id; } return yes; }
    case "gain": { const left = add(inv, c.item, c.n); if (left === c.n) return no("bagfull"); if (c.stat) sim.stat(c.stat, c.n - left); return { ok: true, id: c.n - left }; }
    case "eat": return take(inv, c.item, c.n) === c.n ? yes : no("cost");
    case "deliver": { let n = 0; for (const s of [...inv]) if (s && item(s.i).kind !== "gear") { const k = sim.deliver(s.i, count(inv, s.i)); if (k > 0) { take(inv, s.i, k); n += k; } } return n ? { ok: true, id: n } : no("nothing"); }
    case "tower": { const st = STAGES[p.stage]?.tower; if (!st || st.index !== c.i || p.towers[c.i]) return no("later"); let n = 0; const want = needs(p, st); for (const [k, need] of want) { const have = p.tower[k] ?? 0, m = Math.min(need - have, count(inv, k)); if (m > 0) { take(inv, k, m); p.tower[k] = have + m; n += m; } } const done = want.every(([k, need]) => (p.tower[k] ?? 0) >= need); if (done) { p.towers[c.i] = true; sim.court(c.i); p.tower = {}; const t = sim.geo.sites.towers[c.i]; sim.ev("tower", { n: c.i, x: t.x, y: t.y, z: t.z }); } return n || done ? { ok: true, id: n } : no("nothing"); }
    case "donate": { const n = take(inv, c.item, c.n); if (!n) return no("nothing"); sim.donate(c.item, n); for (const r of REWARDS) if (p.donated >= r.value) unlock(sim, [r.unlock]); return yes; }
    case "research": { const r = RESEARCH.find((q) => q.id === c.id); if (!r || p.research.includes(r.id) || (r.need && !p.research.includes(r.need))) return no("locked"); const cost = sim.free ? [] : r.cost; if (lacks(sim, cost).length) return no("cost"); pay(sim, cost); p.research.push(r.id); sim.refreshFx(); if (r.effect.slots) for (const q of sim.people()) for (let i = 0; i < r.effect.slots; i++) q.inv.push(null); sim.ev("research", { key: r.id }); return yes; }
    case "alt": { if (!p.altChoice?.includes(c.id)) return no("locked"); p.alts.push(c.id); p.altCredit--; p.altChoice = p.altCredit > 0 ? altChoice(sim) : null; sim.ev("unlock", { key: `r:${c.id}` }); return yes; }
    case "find": { const l = p[c.kind]; if (l.includes(c.id)) return no("taken"); if (c.kind === "places") { const q = places(sim.geo).find((o) => o.id === c.id); if (!q) return no("unknown"); if (sim.waterAt(q.x, q.z) > q.y + 0.3) return no("wet"); for (const [k, n] of PLACES[c.id].gift) sim.give(k, n); } l.push(c.id); if (c.kind === "bottles") { add(inv, "flaschenpost", 1); if (l.length % 3 === 0) { p.altCredit++; p.altChoice ??= altChoice(sim); } } else if (c.kind === "wrecks") { sim.give("wrackteil", 3 + (c.id % 3)); const loot = ["blech", "stab", "draht", "gehaeuse", "zahnrad", "spule", "laufwerk"][c.id % 7]; sim.give(loot, loot === "laufwerk" ? 2 : loot === "gehaeuse" || loot === "spule" ? 6 : 25); if (c.id % 2) sim.give("perle", 1); } else if (c.kind === "ruins") sim.give("perle", 5); else if (c.kind === "views") sim.give("perle", 2); sim.ev("found", { key: c.kind, n: c.id }); return yes; }
    case "trade": { const day = Math.floor(sim.sec / DAY), o = p.towers[c.tower] && offers(c.tower, day)[c.k], key = `${c.tower}.${c.k}`; if (!o) return no("later"); if (p.trades?.day !== day) p.trades = { day, done: [] }; if (p.trades.done.includes(key)) return no("sold"); if (lacks(sim, [o.pay]).length) return no("cost"); pay(sim, [o.pay]); sim.give(...o.get); p.trades.done.push(key); sim.stat("trades"); return yes; }
    case "plant": p.plants[c.key] = Math.round(sim.sec); return yes;
    case "buoy": { const i = g.buoys.findIndex((b) => b.id === c.id); if (i < 0) return no("unknown"); const b = g.buoys[i]; b.inv = b.inv.filter((s) => { s.n = add(inv, s.i, s.n); return s.n > 0; }); if (!b.inv.length) g.buoys.splice(i, 1); return b.inv.length ? no("bagfull") : yes; }
    case "tame": p.tamed++; sim.ev("tamed"); return yes;
    case "finale": if (!p.towers[4] || p.finale) return no("later"); p.finale = { sound: c.sound, color: c.color }; p.endless = bigOrder(sim, 1); sim.statMax("finale", 1); sim.ev("finale"); return yes;
    case "paste": { const l = c.join ? joints(sim, c.bp, c) : [], r = place(sim, c.bp.ents, c.bp.wires, c); return r.ok ? { ...r, ids: [...r.ids!, ...join(sim, l, r.ids!, exec)] } : r; } case "restore": return place(sim, c.ents, c.wires, null);
    case "bp": g.blueprints.push(c.bp); sim.stat("blueprints"); return yes; case "bpdel": g.blueprints.splice(c.i, 1); return yes;
    case "buyVehicle": {
      const s = E(c.at); if (!s) return no("unknown"); const vd = Object.values(VEHICLES).find((v) => v.need === s.def && (!c.kind || v.id === c.kind)); if (!vd || !sim.has(`v:${vd.id}`)) return no("locked"); const cost = sim.free ? [] : vd.cost.map(([k, n]) => [k, Math.ceil(n * g.opt.buildCost)] as [string, number]); if (lacks(sim, cost).length) return no("cost"); pay(sim, cost);
      const n = g.vehicles.filter((v) => defOf(v) === vd).length + 1, cart = vd.need === "wagenstation", [ox, oz] = cart ? turn(0, 9, s.rot) : [0, 0]; const v: Vehicle = { id: g.next++, kind: vd.id === "tankwagen" ? "wagen" : vd.id, ...(vd.volume && cart ? { tank: true } : {}), name: `${n}`, x: s.x + ox, y: s.y, z: s.z + oz, rot: s.rot, pitch: 0, inv: {}, stops: [{ ent: s.id, mode: "auto", wait: 15 }], cur: 0, on: false, state: "halt", wait: 0, dist: 0, speed: 0, home: s.id, ch: 1 }; if (cart) v.y = surface(sim, v.x, v.z); g.vehicles.push(v); sim.ev("built", { x: v.x, y: v.y, z: v.z, key: vd.id }); return { ok: true, id: v.id };
    }
    case "vehicle": { const v = g.vehicles.find((q) => q.id === c.id); if (!v) return no("unknown"); if (c.v.path) { newWay(v); if (c.v.dist === undefined) c.v.dist = nearestOn(c.v.path, v.x, v.z); } if (c.v.stops) c.v.stops = (c.v.stops as Stop[]).filter((s) => sim.ents.has(s.ent)); Object.assign(v, c.v); if (c.v.on) { if (v.state === "halt") v.state = "fahrt"; } if (c.v.stops) { v.cur = 0; v.route = undefined; v.dist = v.kind === "wagen" ? v.dist : 0; } return yes; }
    case "sellVehicle": { const i = g.vehicles.findIndex((q) => q.id === c.id); if (i < 0) return no("unknown"); const [v] = g.vehicles.splice(i, 1); if (!sim.free) for (const [k, n] of defOf(v).cost) sim.give(k, Math.ceil(n * g.opt.buildCost)); for (const k in v.inv) sim.give(k, v.inv[k]); return yes; }
    case "marker": g.markers.push({ x: c.x, z: c.z, name: c.name.slice(0, 30) }); return yes; case "unmark": g.markers.splice(c.i, 1); return yes; case "weather": g.weather.forced = c.id; return yes;
    case "faint": { const pl = g.player, items = inv.filter((s) => s && item(s.i).kind !== "gear") as { i: string; n: number }[]; if (items.length) { g.buoys.push({ id: g.next++, x: pl.x, y: pl.y, z: pl.z, inv: items.map((s) => ({ ...s })) }); for (let i = 0; i < inv.length; i++) if (inv[i] && item(inv[i]!.i).kind !== "gear") inv[i] = null; } let b = sim.geo.sites.spawn as { x: number; z: number }, bd = 1e9; sim.geo.sites.towers.forEach((t, i) => { if (!p.towers[i]) return; const d = Math.hypot(t.x - pl.x, t.z - pl.z); if (d < bd) { bd = d; b = { x: t.x + 9, z: t.z + 9 }; } }); pl.x = b.x; pl.z = b.z; pl.y = sim.groundAt(b.x, b.z) + 0.1; pl.hp = 100; pl.air = 40; sim.stat("faints"); sim.ev("faint"); return yes; }
  }
}
export { portsOf, track, tideAt, MATERIALS };
