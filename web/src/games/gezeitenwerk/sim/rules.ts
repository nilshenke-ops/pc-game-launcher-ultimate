// Simple logic without programming: a bell that watches one thing and switches another, and everything that waits for the tide.
import { BUILD } from "../data/buildings";
import { item } from "../data/items";
import type { Sim } from "./sim";
import type { Ent, TideRule } from "./types";
export const TIDES: TideRule[] = ["hoch", "tief", "steigend", "flut", "fallend", "ebbe"];
/** is the water as wished? */
export const tideIs = (sim: Sim, w: TideRule) => { const p = sim.tide.phase; return w === "hoch" ? p === "steigend" || p === "flut" : w === "tief" ? p === "fallend" || p === "ebbe" : p === w; };
const STORES = ["storage", "truckstop", "railstop", "harbor", "ropestop", "kiteport"];
/** things a bell can watch */
export const canWatch = (e: Ent) => { const k = BUILD[e.def].kind; return STORES.includes(k) || ["battery", "tank", "meter", "switch", "generator", "pole"].includes(k); };
/** things a bell can switch */
export const canRing = (e: Ent) => { const k = BUILD[e.def].kind; return ["machine", "extractor", "garden", "generator", "pump", "valve", "drain", "switch", "gate", "lamp"].includes(k) || e.def === "schleusentor"; };
/** 0 … 100: how full a store, tank or battery is, how loaded a net or line; null when there is nothing to read */
export function reading(sim: Sim, e: Ent): number | null {
  const d = BUILD[e.def], pc = (a: number, b: number) => (b > 0 ? Math.min(100, (a / b) * 100) : null);
  if (STORES.includes(d.kind)) { let n = 0; for (const k in e.inv) n += e.inv[k] / item(k).stack; return pc(n, d.slots ?? 0); }
  if (d.kind === "battery") return pc(e.ch ?? 0, d.volume!); if (d.kind === "tank") { const p = sim.pipeOf(e) ?? sim.pipeOf(e, 0); return p ? pc(p.amount, p.cap) : null; }
  if (d.kind === "meter") { const g = sim.gauge(e.id); return pc(g.rate, g.max); }
  if (d.wires) { const n = sim.netOf(e, 0); return n ? pc(n.demand, n.cap) : null; } return null;
}
const isOn = (e: Ent) => { const d = BUILD[e.def]; return d.kind === "switch" ? !!e.closed : d.kind === "gate" || d.kind === "dike" ? !!e.open : e.on; };
function turnTo(sim: Sim, e: Ent, on: boolean): boolean {
  if (isOn(e) === on) return false; const d = BUILD[e.def], at = { id: e.id, x: e.x, y: e.y, z: e.z };
  if (d.kind === "switch") { e.closed = on; e.shed = false; sim.powerDirty = true; sim.ev("switch", at); } else if (d.kind === "gate" || d.kind === "dike") { e.open = on; if (d.kind === "dike") sim.wallsDirty = true; sim.ev("gate", at); } else e.on = on; return true;
}
/** once a second. The bell lets go five points later than it struck, so it does not flutter */
export function stepBell(sim: Sim, e: Ent) {
  const r = e.rule, dst = r?.dst === undefined ? undefined : sim.ents.get(r.dst); e.st = "idle"; if (!r || !dst || !canRing(dst) || !e.on) { if (r) r.hit = undefined; e.st = e.on ? "idle" : "off"; return; }
  let hit: boolean; if (r.tide) hit = tideIs(sim, r.tide); else { const src = r.src === undefined ? undefined : sim.ents.get(r.src), v = src && canWatch(src) ? reading(sim, src) : null; if (v === null) { r.hit = undefined; return; } const slack = r.hit ? 5 : 0; hit = r.op === ">" ? v > r.val - slack : v < r.val + slack; }
  if (r.hit !== hit) { r.hit = hit; if (turnTo(sim, dst, hit === (r.act === "an"))) sim.ev("bell", { id: e.id, x: e.x, y: e.y, z: e.z }); } e.st = hit ? "run" : "wait";
}
/** gates that follow the water by themselves */
export function stepGate(sim: Sim, e: Ent) { if (e.tide) turnTo(sim, e, tideIs(sim, e.tide)); }
/** ids changed (undo, blueprints): bells keep their partners */
export function rebind(l: Iterable<Ent>, m: Map<number, number>, keep: boolean) { for (const e of l) { const r = e.rule; if (!r) continue; for (const k of ["src", "dst"] as const) if (r[k] !== undefined) r[k] = m.get(r[k]!) ?? (keep ? r[k] : undefined); r.hit = undefined; } }
