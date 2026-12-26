// The host looks at every command of a guest before it counts: right shape, plausible, allowed.
import { BUILD } from "../data/buildings";
import { ITEM_INDEX, item } from "../data/items";
import { RESEARCH } from "../data/progress";
import { HAND, RECIPE } from "../data/recipes";
import { decodeBlueprint, encodeBlueprint } from "../save/codec";
import type { Cmd } from "../sim/commands";
import type { Table } from "../sim/crew";
import { isLine, makeTrack } from "../sim/geom";
import { SIZE } from "../world/terrain";
import type { Ent, Wire } from "../sim/types";

const KNOWN: Record<Cmd["t"], 1> = { build: 1, line: 1, chain: 1, split: 1, upgradeMany: 1, wire: 1, unwire: 1, remove: 1, removeMany: 1, upgrade: 1, move: 1, set: 1, paint: 1, seal: 1, crank: 1, fuse: 1, put: 1, take: 1, slot: 1, sort: 1, trash: 1, bar: 1, craft: 1, gain: 1, eat: 1, deliver: 1, tower: 1, donate: 1, research: 1, alt: 1, find: 1, trade: 1, plant: 1, buoy: 1, tame: 1, finale: 1, paste: 1, restore: 1, bp: 1, bpdel: 1, buyVehicle: 1, vehicle: 1, sellVehicle: 1, marker: 1, unmark: 1, weather: 1, faint: 1 };
const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);
/** plain data only: finite numbers, short texts, no odd keys, not too much of it */
function sane(v: unknown, depth: number, left: { n: number }): boolean {
  if (--left.n < 0 || depth > 9) return false; if (v === null || v === undefined || typeof v === "boolean") return true; if (typeof v === "number") return Number.isFinite(v) && Math.abs(v) < 1e12; if (typeof v === "string") return v.length <= 200;
  if (Array.isArray(v)) return v.every((x) => sane(x, depth + 1, left)); if (typeof v !== "object") return false; return Object.entries(v as object).every(([k, x]) => !BAD_KEYS.has(k) && k.length < 60 && sane(x, depth + 1, left));
}
const int = (v: unknown, max = 1e9) => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max, num = (v: unknown, max = SIZE) => typeof v === "number" && Math.abs(v) <= max, good = (v: unknown) => typeof v === "string" && Object.hasOwn(ITEM_INDEX, v), def = (v: unknown) => typeof v === "string" && Object.hasOwn(BUILD, v), ids = (v: unknown): v is number[] => Array.isArray(v) && v.length <= 4000 && v.every((i) => int(i));
const end = (v: unknown) => { const q = v as { x: number; y: number; z: number; a: number; e?: number; q?: number } | null; return !!q && typeof q === "object" && num(q.x) && num(q.y) && num(q.z) && num(q.a, 1e6) && (q.e === undefined || (int(q.e) && int(q.q, 20))); };

/** what an undone removal may bring back: the building with its settings, never its contents */
function cleanEnts(l: unknown): Ent[] | null {
  if (!Array.isArray(l) || !l.length || l.length > 4000) return null; const out: Ent[] = [], seen = new Set<number>();
  for (const o of l as Ent[]) {
    if (!o || !def(o.def) || !int(o.id) || seen.has(o.id) || !num(o.x) || !num(o.y) || !num(o.z) || !num(o.rot, 720)) return null; seen.add(o.id); const d = BUILD[o.def], e: Ent = { id: o.id, def: o.def, x: o.x, y: o.y, z: o.z, rot: o.rot, on: o.on !== false, st: "idle" };
    if (isLine(d)) { if (!Array.isArray(o.p) || o.p.length !== 6 || !o.p.every((v) => num(v)) || !num(o.a0, 1e6) || !num(o.a1, 1e6)) return null; e.p = [...o.p]; e.a0 = o.a0; e.a1 = o.a1; e.len = makeTrack(e.p, o.a0!, o.a1!, d.kind === "lift").len; if (e.len > d.maxLen! + 0.5) return null; if (d.kind === "belt" || d.kind === "lift") { e.it = []; e.ps = []; } }
    else if (o.p) return null; if (d.kind === "extractor") { if (!int(o.node)) return null; e.node = o.node; } if (d.ports || isLine(d)) { const n = d.ports?.length ?? 2; if (o.links && (!Array.isArray(o.links) || o.links.length > n || !o.links.every((q) => q === null || (Array.isArray(q) && int(q[0]) && int(q[1], 20))))) return null; e.links = Array.from({ length: n }, (_, i) => o.links?.[i] ?? null); }
    if (o.rec !== undefined) { if (!Object.hasOwn(RECIPE, o.rec) || RECIPE[o.rec].machine !== d.machine) return null; e.rec = o.rec; }
    for (const k of ["mat", "tempo", "col", "set", "prio", "rr", "crop", "text", "name", "net", "tide", "rule", "flt", "sealed", "closed", "open", "donate"] as const) if (o[k] !== undefined && o[k] !== null) (e as unknown as Record<string, unknown>)[k] = o[k]; if (e.tempo !== undefined) e.tempo = Math.max(0.25, Math.min(1, Number(e.tempo) || 1)); if (e.mat !== undefined && !int(e.mat, 20)) return null; if (e.text) e.text = String(e.text).slice(0, 80); if (e.flt && !Array.isArray(e.flt)) return null; out.push(e);
  } return out;
}
export type Verdict = { cmd: Cmd } | { why: string };
const RAW_MAX = { mined: 8, harvested: 60 } as const;
/** reach of a person: far enough for every tool, near enough to stay fair */ const REACH = 160;
/** The commands a guest sent, one by one. `who` is the guest, `driver` says who steers which cart. */
export function check(tab: Table, who: string, raw: unknown, driver: Map<number, string>): Verdict {
  const bad: Verdict = { why: "unknown" }, c = raw as Cmd; if (!c || typeof c !== "object" || typeof c.t !== "string" || !Object.hasOwn(KNOWN, c.t) || !sane(c, 0, { n: 120000 })) return bad;
  const { sim } = tab, g = sim.g, me = tab.person(who); if (!me) return bad; const near = (x: number, z: number, r = REACH) => Math.hypot(x - me.x, z - me.z) <= r, at = (id: number, r: number) => { const e = sim.ents.get(id); return !!e && (near(e.x, e.z, r) || (!!e.p && near(e.p[3], e.p[5], r))); };
  const rights = g.rights ?? "all", may = (by?: string) => rights === "all" || (rights === "own" && by === who);
  switch (c.t) {
    case "build": if (!def(c.def) || !num(c.x) || !num(c.y) || !num(c.z) || !num(c.rot, 1e6) || (c.node !== undefined && !int(c.node))) return bad; return near(c.x, c.z) ? { cmd: c } : { why: "far" };
    case "line": return def(c.def) && end(c.a) && end(c.b) ? (near(c.b.x, c.b.z) || near(c.a.x, c.a.z) ? { cmd: c } : { why: "far" }) : bad;
    case "chain": return def(c.def) && Array.isArray(c.pts) && c.pts.length >= 2 && c.pts.length <= 400 && c.pts.every(end) ? (c.pts.some((p) => near(p.x, p.z)) ? { cmd: c } : { why: "far" }) : bad;
    case "split": return int(c.id) && def(c.def) && num(c.s) ? { cmd: c } : bad;
    case "upgradeMany": return ids(c.ids) && def(c.def) ? { cmd: c } : bad; case "upgrade": return int(c.id) && def(c.def) ? { cmd: c } : bad;
    case "wire": return int(c.a) && int(c.b) && int(c.ap, 20) && int(c.bp, 20) ? { cmd: c } : bad;
    case "unwire": { const w = g.wires.find((q) => q.id === c.id); return !w ? bad : may(w.by) ? { cmd: c } : { why: "rights" }; }
    case "remove": { const e = sim.ents.get(c.id); return !e ? bad : may(e.by) ? { cmd: c } : { why: "rights" }; }
    case "removeMany": { if (!ids(c.ids)) return bad; const l = c.ids.filter((i) => { const e = sim.ents.get(i); return e && may(e.by); }); return l.length ? { cmd: { ...c, ids: l } } : { why: "rights" }; }
    case "move": { const e = sim.ents.get(c.id); if (!e || !num(c.x) || !num(c.y) || !num(c.z) || !num(c.rot, 1e6)) return bad; return !may(e.by) ? { why: "rights" } : near(c.x, c.z) ? { cmd: c } : { why: "far" }; }
    case "sellVehicle": { const v = g.vehicles.find((q) => q.id === c.id); return !v ? bad : driver.has(v.id) && driver.get(v.id) !== who ? { why: "driven" } : may(v.by) ? { cmd: c } : { why: "rights" }; }
    case "set": if (!int(c.id) || (c.port !== undefined && !int(c.port, 8))) return bad; if (c.key === "rec" && !(typeof c.v === "string" && Object.hasOwn(RECIPE, c.v))) return bad; if (c.key === "flt" && !(c.port !== undefined && (c.v === "*" || c.v === "-" || typeof c.v === "string"))) return bad; if (c.key === "rule" && (!c.v || typeof c.v !== "object")) return bad; return { cmd: c };
    case "paint": return int(c.id) && Number.isInteger(c.col) && c.col >= -1 && c.col < 64 ? { cmd: c } : bad; case "seal": case "fuse": case "buoy": return int(c.id) ? { cmd: c } : bad;
    case "crank": return at(c.id, 20) && c.s > 0 && c.s <= 0.6 ? { cmd: c } : bad;
    case "put": case "take": return int(c.id) && good(c.item) && int(c.n, 1e6) && c.n > 0 ? (at(c.id, 40) ? { cmd: c } : { why: "far" }) : bad;
    case "slot": return int(c.from, me.inv.length - 1) && int(c.to, me.inv.length - 1) ? { cmd: c } : bad; case "trash": return int(c.slot, me.inv.length - 1) ? { cmd: c } : bad;
    case "bar": return int(c.i, 9) && (c.v === null || typeof c.v === "string") ? { cmd: c } : bad;
    case "craft": return HAND.some((h) => h.id === c.id) && int(c.n, 100) && c.n > 0 ? { cmd: c } : bad;
    case "gain": { if (!good(c.item) || !int(c.n) || c.n < 1) return bad; const k = c.stat as keyof typeof RAW_MAX | undefined; if (k !== undefined && !Object.hasOwn(RAW_MAX, k)) return bad; if (c.n > (k ? RAW_MAX[k] : 6)) return bad; const q = item(c.item); if (q.phase !== "solid" || !["ore", "plant", "find"].includes(q.kind)) return bad; return { cmd: c }; }
    case "eat": case "donate": return good(c.item) && int(c.n, 1e6) && c.n > 0 ? { cmd: c } : bad;
    case "tower": return int(c.i, 4) ? { cmd: c } : bad; case "research": return RESEARCH.some((r) => r.id === c.id) ? { cmd: c } : bad; case "alt": return typeof c.id === "string" ? { cmd: c } : bad;
    case "find": return ["bottles", "wrecks", "views", "ruins", "pages", "places"].includes(c.kind) && int(c.id, 10000) ? { cmd: c } : bad; case "trade": return int(c.tower, 4) && int(c.k, 20) ? { cmd: c } : bad; case "plant": return typeof c.key === "string" && c.key.length < 40 ? { cmd: c } : bad;
    case "finale": return int(c.sound, 3) && typeof c.color === "string" && /^#[0-9a-f]{6}$/i.test(c.color) ? { cmd: c } : bad;
    case "paste": { const b = decodeBlueprint(encodeBlueprint(c.bp)); return b && num(c.x) && num(c.y) && num(c.z) && num(c.rot, 1e6) ? (near(c.x, c.z) ? { cmd: { ...c, bp: b } } : { why: "far" }) : bad; }
    case "bp": { const b = decodeBlueprint(encodeBlueprint(c.bp)); return b && g.blueprints.length < 200 ? { cmd: { t: "bp", bp: b } } : bad; } case "bpdel": return int(c.i, g.blueprints.length - 1) && rights === "all" ? { cmd: c } : { why: "rights" };
    case "restore": { const e = cleanEnts(c.ents); if (!e || !Array.isArray(c.wires) || c.wires.length > 4000) return bad; for (const o of e) if (!sim.has(o.def)) return { why: "locked" }; const w: Wire[] = []; for (const q of c.wires) { if (!q || !int(q.a) || !int(q.b) || !int(q.ap, 20) || !int(q.bp, 20)) return bad; w.push({ id: 0, a: q.a, ap: q.ap, b: q.b, bp: q.bp }); } return e.some((o) => near(o.x, o.z)) ? { cmd: { t: "restore", ents: e, wires: w } } : { why: "far" }; }
    case "buyVehicle": return int(c.at) ? { cmd: c } : bad;
    case "vehicle": {
      const v = g.vehicles.find((q) => q.id === c.id), n = c.v; if (!v || !n || typeof n !== "object") return bad; const d = driver.get(v.id); if (d !== undefined && d !== who) return { why: "driven" };
      const out: Extract<Cmd, { t: "vehicle" }>["v"] = {}, moves = ["x", "y", "z", "rot", "dist"] as const; if (n.name !== undefined) out.name = String(n.name).slice(0, 30); if (n.on !== undefined) out.on = !!n.on; if (n.cur !== undefined) { if (!int(n.cur, 60)) return bad; out.cur = n.cur; }
      if (n.path !== undefined) { if (!Array.isArray(n.path) || n.path.length > 20000 || !n.path.every((q) => num(q))) return bad; out.path = n.path; } if (n.stops !== undefined) { if (!Array.isArray(n.stops) || n.stops.length > 60 || !n.stops.every((s) => s && int(s.ent) && ["auto", "laden", "entladen"].includes(s.mode) && num(s.wait, 3600))) return bad; out.stops = n.stops; }
      if (n.state !== undefined) { if (!["fahrer", "halt", "fahrt"].includes(n.state)) return bad; out.state = n.state; if (n.state === "fahrer" && (v.kind !== "wagen" || !near(v.x, v.z, 40))) return { why: "far" }; }
      if (moves.some((k) => n[k] !== undefined)) { if (v.kind !== "wagen") return bad; for (const k of moves) if (n[k] !== undefined) { if (!num(n[k], 1e7)) return bad; out[k] = n[k]; } if (n.x !== undefined && Math.hypot(n.x - v.x, (n.z ?? v.z) - v.z) > 80) return { why: "far" }; } for (const k of ["pitch", "speed"] as const) { const q = (n as Record<string, unknown>)[k]; if (q !== undefined) { if (!num(q, 100)) return bad; (out as Record<string, unknown>)[k] = q; } } return { cmd: { t: "vehicle", id: v.id, v: out } };
    }
    case "marker": return num(c.x) && num(c.z) && typeof c.name === "string" && g.markers.length < 300 ? { cmd: c } : bad; case "unmark": return int(c.i, g.markers.length - 1) ? { cmd: c } : bad;
    case "sort": case "deliver": case "tame": case "faint": return { cmd: c }; case "weather": return { why: "rights" }; default: return bad;
  }
}
