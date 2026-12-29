// Carts, trains, barges, gondolas and kites. All of them load and unload at stations with an ordinary store.
import { BUILD, VEHICLES } from "../data/buildings";
import { item } from "../data/items";
import { cellOf, HALF } from "../world/terrain";
import { DAY, FLOOD } from "./env";
import { along, heading, inBox, isLine, track, makeTrack, turn, type Track } from "./geom";
import { fits } from "./inventory";
import { tideIs } from "./rules";
import type { Sim } from "./sim";
import { DT, type Ent, type Stop, type Vehicle } from "./types";

/** engine and two wagons: exactly as long as a station can hold */
export const TRAIN = 22;
interface RailEnd { id: number; end: 0 | 1; a: number }
/** the track of a rail; a station carries its own straight piece */
export function railTrack(e: Ent): Track {
  if (BUILD[e.def].kind === "rail") return track(e);
  const c = stationTracks.get(e); if (c) return c; const [x0, z0] = turn(-1.5, -12, e.rot), [x1, z1] = turn(-1.5, 12, e.rot), t = makeTrack([e.x + x0, e.y, e.z + z0, e.x + x1, e.y, e.z + z1], e.rot, e.rot, false); stationTracks.set(e, t); return t;
}
const stationTracks = new WeakMap<Ent, Track>();
export const railEnds = (e: Ent): { x: number; y: number; z: number; a: number }[] => { const t = railTrack(e).pts, n = t.length; const st = BUILD[e.def].kind === "railstop"; return [{ x: t[0], y: t[1], z: t[2], a: (st ? e.rot : e.a0!) + 180 }, { x: t[n - 3], y: t[n - 2], z: t[n - 1], a: st ? e.rot : e.a1! }]; };
const nk = (x: number, y: number, z: number) => `${Math.round(x * 2)},${Math.round(y)},${Math.round(z * 2)}`;
const diff = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

/** the rail network: joints, blocks between signals, routes */
export class Rails {
  joints = new Map<string, RailEnd[]>(); block = new Map<number, number>(); ents = new Map<number, Ent>(); private keys = new Map<number, [string, string]>();
  build(sim: Sim) {
    this.joints.clear(); this.block.clear(); this.ents.clear(); this.keys.clear(); const signals: Ent[] = [];
    for (const e of sim.ents.values()) { const k = BUILD[e.def].kind; if (k === "signal") signals.push(e); if (k !== "rail" && k !== "railstop") continue; this.ents.set(e.id, e); const ends = railEnds(e), ks: string[] = []; ends.forEach((p, i) => { const key = nk(p.x, p.y, p.z); ks.push(key); const l = this.joints.get(key) ?? []; l.push({ id: e.id, end: i as 0 | 1, a: p.a }); this.joints.set(key, l); }); this.keys.set(e.id, ks as [string, string]); }
    const cut = new Set<string>(); for (const [key, l] of this.joints) { const e = this.ents.get(l[0].id)!, p = railEnds(e)[l[0].end]; if (signals.some((s) => Math.hypot(s.x - p.x, s.z - p.z) < 4 && Math.abs(s.y - p.y) < 3)) cut.add(key); }
    for (const id of this.ents.keys()) { if (this.block.has(id)) continue; const q = [id]; this.block.set(id, id); while (q.length) { const r = q.pop()!; for (const key of this.keys.get(r)!) { if (cut.has(key)) continue; for (const n of this.joints.get(key)!) if (!this.block.has(n.id)) { this.block.set(n.id, id); q.push(n.id); } } } }
  }
  /** rails that continue smoothly after leaving `id` at `end` */
  next(id: number, end: 0 | 1): [number, number][] { const key = this.keys.get(id)?.[end]; if (!key) return []; const l = this.joints.get(key)!, me = l.find((q) => q.id === id && q.end === end)!; return l.filter((q) => q !== me && diff(q.a, me.a + 180) < 40).map((q) => [q.id, q.end === 0 ? 1 : 0] as [number, number]); }
  len(id: number) { return railTrack(this.ents.get(id)!).len; }
  /** shortest way from one station to another; direction 1 runs from start to end of a rail */
  route(from: number, to: number, face: 0 | 1 = 1): [number, number][] | null { return this.search(from, to, face) ?? this.search(from, to, face ? 0 : 1); }
  private search(from: number, to: number, d: 0 | 1): [number, number][] | null {
    if (!this.ents.has(from) || !this.ents.has(to)) return null; const dist = new Map<string, number>(), prev = new Map<string, string | null>(), open: [string, number][] = [];
    { dist.set(`${from}:${d}`, 0); prev.set(`${from}:${d}`, null); open.push([`${from}:${d}`, 0]); }
    while (open.length) { open.sort((a, b) => b[1] - a[1]); const [k, c] = open.pop()!; if (c > dist.get(k)!) continue; const [id, dir] = k.split(":").map(Number);
      if (id === to && from !== to) { const out: [number, number][] = []; let q: string | null = k; while (q) { const [a, b] = q.split(":").map(Number); out.unshift([a, b]); q = prev.get(q) ?? null; } return out; }
      for (const [n, nd] of this.next(id, dir ? 1 : 0)) { const key = `${n}:${nd}`, nc = c + this.len(n); if (nc < (dist.get(key) ?? 1e9)) { dist.set(key, nc); prev.set(key, k); open.push([key, nc]); } } }
    return null;
  }
}

/** height a vehicle stands on: ground or the highest deck below it */
export function surface(sim: Sim, x: number, z: number, top = 1e9): number {
  let y = sim.groundAt(x, z); for (const e of sim.near(x, z, 1)) { const d = BUILD[e.def]; if (!d.deck) continue; if (!inBox({ x: e.x, z: e.z, w: d.w, d: d.d, rot: e.rot, y0: 0, y1: 0 }, x, z)) continue; let t = e.y + d.h; if (d.kind === "ramp") { const [, lz] = turn(x - e.x, z - e.z, -e.rot); t = e.y + d.h * (0.5 + lz / d.d); } if (t > y && t < top) y = t; } return y;
}

const lanes = new Map<string, number[]>();
/** water way between two harbours on a 20 m grid, only where the flood is deep enough */
export function waterway(sim: Sim, a: Ent, b: Ent): number[] | null {
  const key = `${a.x},${a.z}>${b.x},${b.z}`, c = lanes.get(key); if (c) return c; const S = 20, W = (HALF * 2) / S;
  const front = (e: Ent) => { const [hx, hz] = heading(e.rot); return [e.x + hx * 16, e.z + hz * 16]; };
  const cell = (x: number, z: number) => Math.floor((z + HALF) / S) * W + Math.floor((x + HALF) / S), pos = (k: number): [number, number] => [((k % W) + 0.5) * S - HALF, (Math.floor(k / W) + 0.5) * S - HALF];
  const [ax, az] = front(a), [bx, bz] = front(b), s = cell(ax, az), t = cell(bx, bz), ok = (k: number) => { if (k === s || k === t) return true; const [x, z] = pos(k); return Math.abs(x) < HALF - 40 && Math.abs(z) < HALF - 40 && sim.groundAt(x, z) < FLOOD - 1.6; };
  const g = new Map([[s, 0]]), from = new Map<number, number>(), [tx, tz] = pos(t), open: [number, number][] = [[s, 0]];
  while (open.length) { let m = 0; for (let i = 1; i < open.length; i++) if (open[i][1] < open[m][1]) m = i; const [k] = open.splice(m, 1)[0]; if (k === t) { const pts: number[] = [bx, bz]; let q = from.get(k); while (q !== undefined && q !== s) { const p = pos(q); pts.unshift(p[0], p[1]); q = from.get(q); } pts.unshift(ax, az); lanes.set(key, pts); return pts; }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = k + dx + dz * W; if (n < 0 || n >= W * W || !ok(n)) continue; const c2 = g.get(k)! + Math.hypot(dx, dz); if (c2 < (g.get(n) ?? 1e9)) { g.set(n, c2); from.set(n, k); const [x, z] = pos(n); open.push([n, c2 + Math.hypot(x - tx, z - tz) / S]); } } }
  return null;
}

const runtime = new WeakMap<Vehicle, { key: string; pts: number[]; acc: number[]; stops?: number[] }>();
function poly(v: Vehicle, key: string, make: () => number[] | null) { let r = runtime.get(v); if (r && r.key === key) return r; const pts = make(); if (!pts || pts.length < 4) { runtime.delete(v); return null; } const acc = [0]; for (let i = 2; i < pts.length; i += 2) acc.push(acc[acc.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1])); r = { key, pts, acc }; runtime.set(v, r); return r; }
function pointAt(r: { pts: number[]; acc: number[] }, s: number): [number, number, number] { let i = 1; while (i < r.acc.length - 1 && r.acc[i] < s) i++; const f = Math.max(0, Math.min(1, (s - r.acc[i - 1]) / Math.max(1e-6, r.acc[i] - r.acc[i - 1]))), a = (i - 1) * 2, p = r.pts; return [p[a] + (p[a + 2] - p[a]) * f, p[a + 1] + (p[a + 3] - p[a + 1]) * f, (Math.atan2(p[a + 2] - p[a], p[a + 3] - p[a + 1]) * 180) / Math.PI]; }

const load = (inv: Record<string, number>) => { let n = 0; for (const k in inv) n += inv[k]; return n; };
/** the data of a vehicle: a cart with a tank is its own model */
export const defOf = (v: Vehicle) => VEHICLES[v.tank ? "tankwagen" : v.kind];
/** after its way was changed by hand */
export const newWay = (v: Vehicle) => { runtime.delete(v); };
/** metres along a way at the place next to x, z */
export function nearestOn(p: number[], x: number, z: number): number { let b = 1e9, at = 0, s = 0; for (let i = 2; i < p.length; i += 2) { const dx = p[i] - p[i - 2], dz = p[i + 1] - p[i - 1], L = Math.hypot(dx, dz) || 1e-6, f = Math.max(0, Math.min(1, ((x - p[i - 2]) * dx + (z - p[i - 1]) * dz) / (L * L))), d = Math.hypot(p[i - 2] + dx * f - x, p[i - 1] + dz * f - z); if (d < b) { b = d; at = s + L * f; } s += L; } return at; }
/** a recorded way with only the points that matter */
export function thinWay(p: number[], tol = 0.35): number[] { const keep = new Set([0, p.length / 2 - 1]), q: [number, number][] = [[0, p.length / 2 - 1]]; while (q.length) { const [a, b] = q.pop()!, dx = p[b * 2] - p[a * 2], dz = p[b * 2 + 1] - p[a * 2 + 1], L = Math.hypot(dx, dz); let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const ux = p[i * 2] - p[a * 2], uz = p[i * 2 + 1] - p[a * 2 + 1], d = L < 0.5 ? Math.hypot(ux, uz) : Math.abs(ux * dz - uz * dx) / L; if (d > m) { m = d; k = i; } } if (k >= 0 && m > tol) { keep.add(k); q.push([a, k], [k, b]); } } return [...keep].sort((a, b) => a - b).flatMap((i) => [p[i * 2], p[i * 2 + 1]]); }
export interface WaySpot { x: number; y: number; z: number; /** 0 free, 1 under water at flood, 2 blocked */ bad: 0 | 1 | 2 }
/** walks a way in steps of two metres and says where a cart gets stuck */
export function checkWay(sim: Sim, p: number[]): WaySpot[] {
  const out: WaySpot[] = []; let last: number | null = null; for (let i = 0; i < p.length; i += 2) { const end = i + 2 >= p.length, dx = end ? 0 : p[i + 2] - p[i], dz = end ? 0 : p[i + 3] - p[i + 1], L = Math.hypot(dx, dz), n = end ? 1 : Math.max(1, Math.ceil(L / 2)); for (let k = 0; k < n; k++) {
    const x = p[i] + (dx * k) / n, z = p[i + 1] + (dz * k) / n, y = surface(sim, x, z, last === null ? 1e9 : last + 3); let bad: 0 | 1 | 2 = FLOOD - y > 1.1 && !(sim.basins.enclosed(cellOf(x, z))) ? 1 : 0; if (last !== null && Math.abs(y - last) > 1.7) bad = 2;
    if (bad < 2) for (const e of sim.near(x, z, 2)) { const d = BUILD[e.def]; if (isLine(d) || d.deck || ["truckstop", "sign", "meter", "gate"].includes(d.kind)) continue; const slim = ["pole", "lamp", "signal", "zipline"].includes(d.kind); if (e.y > y + 2.2 || e.y + d.h < y + 0.6) continue; if (inBox({ x: e.x, z: e.z, w: (slim ? 0.5 : d.w) + 1.6, d: (slim ? 0.5 : d.d) + 1.6, rot: e.rot, y0: 0, y1: 0 }, x, z)) { bad = 2; break; } }
    out.push({ x, y, z, bad }); last = y; } } return out;
}
/** moves goods between vehicle and station; true while there is something to do */
function serve(sim: Sim, v: Vehicle, st: Ent, mode: Stop["mode"]): boolean {
  st.inv ??= {}; const slots = defOf(v).slots, from = mode === "laden" ? st.inv : v.inv, to = mode === "laden" ? v.inv : st.inv, cap = mode === "laden" ? slots : BUILD[st.def].slots!; let left = v.tank ? 0 : Math.ceil(slots / 4), any = false; // a full load takes about 20 seconds
  if (!v.tank) for (const k of Object.keys(from)) { if (left <= 0) break; if (st.flt?.[8] && st.flt[8] !== "*" && st.flt[8] !== k && mode === "laden") continue; const n = Math.min(left, Math.floor(from[k]), fits(to, cap, k)); if (n > 0) { from[k] -= n; if (from[k] <= 0) delete from[k]; to[k] = (to[k] ?? 0) + n; left -= n; any = true; } }
  const V = defOf(v).volume; if (V) { const C = BUILD[st.def].volume ?? 0; if (C) { if (mode === "laden" && (st.fa ?? 0) > 0.01 && (!v.fl || v.fl === st.fl || !v.fa)) { const n = Math.min(4, st.fa!, V - (v.fa ?? 0)); if (n > 0.001) { st.fa! -= n; v.fl = st.fl; v.fa = (v.fa ?? 0) + n; any = true; } } else if (mode === "entladen" && (v.fa ?? 0) > 0.01 && (!st.fl || st.fl === v.fl || !st.fa)) { const n = Math.min(4, v.fa!, C - (st.fa ?? 0)); if (n > 0.001) { v.fa! -= n; st.fl = v.fl; st.fa = (st.fa ?? 0) + n; any = true; } } } }
  void sim; return any;
}
export const vehicleLoad = (v: Vehicle) => load(v.inv) + (v.fa ?? 0) / 10;
const modeOf = (v: Vehicle): Stop["mode"] => { const s = v.stops[v.cur]; return s.mode === "auto" ? (v.cur === 0 ? "laden" : "entladen") : s.mode; };

/** blocks a train stands on at `dist` of its route, with its tail */
function held(sim: Sim, v: Vehicle): Set<number> { const s = new Set<number>(); let a = 0; if (!v.route) { const b = sim.rails.block.get(v.home); if (b !== undefined) s.add(b); return s; } for (const [id] of v.route) { const l = sim.rails.ents.has(id) ? sim.rails.len(id) : 0; if (a + l >= v.dist - TRAIN && a <= v.dist + 0.5) { const b = sim.rails.block.get(id); if (b !== undefined) s.add(b); } a += l; } return s; }

export function stepVehicles(sim: Sim) {
  const g = sim.g; for (const e of sim.lists.stores) { e.use = 0; if (BUILD[e.def].volume) { const cap = BUILD[e.def].volume!; const p = sim.pipeOf(e, 2); if (p?.fluid && (!e.fl || e.fl === p.fluid || !(e.fa! > 0.001))) { const n = sim.pullFluid(e, 2, null, cap - (e.fa ?? 0)); if (n > 0) { e.fl = p.fluid; e.fa = (e.fa ?? 0) + n; } } if (e.fl && (e.fa ?? 0) > 0) e.fa! -= sim.pushFluid(e, 3, e.fl, e.fa!); } }
  if (!g.vehicles.length) return; const trains = g.vehicles.filter((v) => v.kind === "zug"), occ = new Map<number, number>(); for (const t of trains) for (const b of held(sim, t)) occ.set(b, t.id);
  for (const v of g.vehicles) {
    if (v.state === "fahrer") continue;
    v.stops = v.stops.filter((s) => sim.ents.has(s.ent)); if (v.cur >= v.stops.length) v.cur = 0;
    if (!v.on || v.stops.length < 2 && !(v.kind === "wagen" && v.path && v.stops.length)) { v.state = "halt"; v.speed = 0; continue; }
    const st = sim.ents.get(v.stops[v.cur].ent)!, max = defOf(v).speed;
    if (v.state === "laden") {
      st.use = BUILD[st.def].kw ?? 0; if (!sim.powered(st)) { v.state = "strom"; continue; }
      const m = modeOf(v), busy = serve(sim, v, st, m); v.wait += DT; if (v.kind === "drachen") v.ch = Math.min(1, (v.ch ?? 0) + DT / 20);
      const L = vehicleLoad(v), w = v.stops[v.cur].wait; if ((!busy && v.wait > Math.min(3, w) && (m === "laden" ? L > 0 && fitsNone(v) : L === 0)) || (!busy && v.wait > w)) { const want = v.stops[v.cur].tide; if (want && !tideIs(sim, want)) { v.state = "tide"; continue; } v.state = "fahrt"; v.wait = 0; v.cur = (v.cur + 1) % v.stops.length; if (v.kind !== "wagen") { v.dist = 0; v.route = undefined; runtime.delete(v); } v.home = st.id; }
      continue;
    }
    if (v.state === "tide") { const want = v.stops[v.cur].tide; if (!want || tideIs(sim, want)) v.state = "laden"; continue; }
    if (v.state === "strom") { st.use = BUILD[st.def].kw ?? 0; if (sim.powered(st)) v.state = "laden"; continue; }
    if (v.state === "halt") v.state = "fahrt";
    const arrive = () => { v.state = "laden"; v.wait = 0; v.speed = 0; sim.stat("trips"); };
    const go = (left: number, top = max) => { const want = Math.min(top, Math.sqrt(2 * 3 * Math.max(0.05, left))); v.speed += Math.max(-6 * DT, Math.min(3 * DT, want - v.speed)); v.speed = Math.min(v.speed, want + 0.5); const d = Math.min(left, v.speed * DT); v.dist += d; sim.stat("driven", d); return left - d < 0.05; };
    if (v.kind === "wagen") {
      const r = poly(v, `w${v.path?.length}`, () => v.path ?? null); if (!r) { v.state = "keinweg"; continue; } const total = r.acc[r.acc.length - 1];
      r.stops ??= []; const key = v.stops[v.cur].ent; let at = r.stops[key]; if (at === undefined) { let bd = 1e9; at = 0; for (let i = 0; i < r.acc.length; i++) { const d = Math.hypot(r.pts[i * 2] - st.x, r.pts[i * 2 + 1] - st.z); if (d < bd) { bd = d; at = r.acc[i]; } } r.stops[key] = at; }
      let left = at - v.dist; if (left < -0.01) left += total; const q = pointAt(r, (v.dist + 2) % total), w = sim.waterAt(q[0], q[1]), y = surface(sim, q[0], q[1], v.y + 3);
      if (w > y + 1.1) { v.state = "ebbe"; v.speed = 0; continue; } v.state = "fahrt"; const there = go(left); if (v.dist >= total) v.dist -= total; const p = pointAt(r, v.dist); v.pitch = 0; v.x = p[0]; v.z = p[1]; v.rot = p[2]; v.y = surface(sim, v.x, v.z, v.y + 3); if (there) arrive(); continue;
    }
    if (v.kind === "zug") {
      if (v.home === st.id && !v.route) { place(sim, v); arrive(); continue; }
      if (!v.route) { v.route = sim.rails.route(v.home, st.id, v.face ?? 1) ?? undefined; if (!v.route) { v.state = "keinweg"; continue; } v.dist = sim.rails.len(v.home) - 1; }
      let total = 0; const at: number[] = []; let gone = false; for (const [id] of v.route) { at.push(total); if (!sim.rails.ents.has(id)) { gone = true; break; } total += sim.rails.len(id); } if (gone) { v.route = undefined; v.state = "keinweg"; continue; }
      const end = total - 1, brake = (v.speed * v.speed) / 6 + 4; let stopAt = end; const mine = held(sim, v);
      for (let i = 0; i < v.route.length; i++) { if (at[i] <= v.dist) continue; const b = sim.rails.block.get(v.route[i][0])!; if (mine.has(b)) continue; const o = occ.get(b); if (o !== undefined && o !== v.id) { stopAt = Math.min(stopAt, at[i] - 2); break; } if (at[i] - v.dist < brake) { occ.set(b, v.id); mine.add(b); } else break; }
      if (stopAt - v.dist < 0.3 && stopAt < end) { v.state = "block"; v.speed = 0; v.blocked = (v.blocked ?? 0) + DT; if (Math.abs(v.blocked - 60) < DT / 2) sim.ev("jam", { id: v.id, x: v.x, y: v.y, z: v.z }); place(sim, v); continue; }
      v.state = "fahrt"; v.blocked = 0; const there = go(stopAt - v.dist) && stopAt === end; for (const b of held(sim, v)) occ.set(b, v.id); place(sim, v); if (there) { v.face = v.route[v.route.length - 1][1] as 0 | 1; arrive(); } continue;
    }
    const a = sim.ents.get(v.home) ?? st; if (a === st) { v.x = st.x; v.z = st.z; arrive(); continue; }
    if (v.kind === "kahn") {
      const r = poly(v, `k${a.id}-${st.id}`, () => waterway(sim, a, st)); if (!r) { v.state = "keinweg"; continue; } const total = r.acc[r.acc.length - 1], q = pointAt(r, Math.min(total, v.dist + 3)), w = sim.waterAt(q[0], q[1]);
      if (w - sim.groundAt(q[0], q[1]) < 1.3 && !(sim.tide.level > FLOOD - 0.5)) { v.state = "ebbe"; v.speed = 0; v.y = Math.max(sim.groundAt(v.x, v.z), sim.waterAt(v.x, v.z) - 0.9); continue; }
      v.state = "fahrt"; const there = go(total - v.dist), p = pointAt(r, v.dist); v.x = p[0]; v.z = p[1]; v.rot = p[2]; v.y = Math.max(sim.groundAt(v.x, v.z), sim.waterAt(v.x, v.z) - 0.9); if (there) arrive(); continue;
    }
    // gondola and kite fly in a straight line
    const L = Math.hypot(st.x - a.x, st.z - a.z), f = Math.min(1, v.dist / Math.max(1, L)); let top = max;
    if (v.kind === "drachen") { v.ch ??= 1; if (sim.wind < 0.2) { v.ch = Math.max(0, v.ch - DT / 90); if (v.ch <= 0 && v.dist < 1) { v.state = "wind"; continue; } top *= v.ch > 0 ? 0.6 : 0.25; } else top *= 0.6 + 0.5 * sim.wind; } else { if (!sim.powered(a)) { a.use = BUILD[a.def].kw; v.state = "wind"; continue; } a.use = BUILD[a.def].kw; }
    v.state = "fahrt"; const there = go(L - v.dist, top); v.x = a.x + (st.x - a.x) * f; v.z = a.z + (st.z - a.z) * f; v.rot = (Math.atan2(st.x - a.x, st.z - a.z) * 180) / Math.PI;
    v.y = v.kind === "gondel" ? a.y + 8.5 + (st.y - a.y) * f - Math.sin(Math.PI * f) * L * 0.035 : a.y + 6 + (st.y - a.y) * f + Math.sin(Math.PI * f) ** 0.6 * Math.min(90, 25 + L * 0.12);
    if (there) arrive();
  }
}
function fitsNone(v: Vehicle) { const s = defOf(v).slots, full = (v.fa ?? 0) > (defOf(v).volume ?? 1e9) - 10; if (v.tank) return full; let n = 0; for (const k in v.inv) n += Math.ceil(v.inv[k] / item(k).stack); return n >= s || full; }
const tmp = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0 };
/** position on the route `back` metres behind the front */
export function trainPoint(sim: Sim, v: Vehicle, back: number, out = tmp): typeof tmp | null {
  if (!v.route) { const st = sim.ents.get(v.home) ?? sim.ents.get(v.stops[v.cur]?.ent); if (!st || BUILD[st.def].kind !== "railstop") return null; const t = railTrack(st), s = Math.max(0, t.len - 1 - back), f = v.face ?? 1; along(t, f ? s : t.len - s, out); if (!f) { out.dx = -out.dx; out.dy = -out.dy; out.dz = -out.dz; } return out; }
  let s = v.dist - back; for (const [id, dir] of v.route) { const e = sim.rails.ents.get(id); if (!e) return null; const t = railTrack(e); if (s <= t.len || id === v.route[v.route.length - 1][0]) { along(t, dir ? s : t.len - s, out); if (!dir) { out.dx = -out.dx; out.dy = -out.dy; out.dz = -out.dz; } return out; } s -= t.len; } return null;
}
function place(sim: Sim, v: Vehicle) { const p = trainPoint(sim, v, 0); if (p) { v.x = p.x; v.y = p.y; v.z = p.z; v.rot = (Math.atan2(p.dx, p.dz) * 180) / Math.PI; v.pitch = Math.asin(p.dy); } }
export const heldBlocks = held;
void DAY;
