// Draws the state of the simulation: buildings, goods on belts, vehicles. Reads only, changes nothing.
import * as THREE from "three";
import { BUILD, PAINTS, VEHICLES } from "../data/buildings";
import { ITEM_INDEX, ITEMS, isFluid } from "../data/items";
import { RECIPE } from "../data/recipes";
import { along, isLine, track } from "../sim/geom";
import type { Sim } from "../sim/sim";
import { trainPoint } from "../sim/transport";
import { DEG, DT, type Ent, type Status, type Vehicle } from "../sim/types";
import { C } from "./kit";
import { Lines } from "./lines";
import { buildingModel, extraModel, FOOTED, GOODS, itemModel, SMOKE, vehicleModel } from "./models";
import { EBB, FLOOD } from "../sim/env";
import { Pools, type Model, type Level } from "./pool";
interface View { e: Ent; m: Float32Array; model: Model; paint: number[] | null; r: number; cx: number; cy: number; cz: number; phase: number; run: number; /** progress of the work as shown */ w: number; col: number; scale: number }
const rgb = (h: string) => { const c = new THREE.Color(h); return [(parseInt(h.slice(1, 3), 16)) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255, c.r * 0]; };
const paints = PAINTS.map(rgb);
export const STATE_COLOR: Record<Status, string> = { run: C.algae, wait: C.gold, full: C.coral, nopower: "#1b2023", flood: "#5a9bd8", off: "#1b2023", norecipe: "#e8e2d4", nofuel: C.gold, idle: "#54605f" };
const states = Object.fromEntries(Object.entries(STATE_COLOR).map(([k, v]) => [k, [...rgb(v).slice(0, 3), k === "full" ? 2 : k === "wait" || k === "nofuel" ? 1 : 0]])) as Record<Status, number[]>;
const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, "YXZ"), v3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), sph = new THREE.Sphere(), out = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0 };
const sc = new THREE.Vector3();
/** seconds one stroke of a drill takes, about; at higher rates one stroke brings up more */
export const STROKE: Record<string, number> = { bohr1: 4, bohr2: 4, bohr3: 3 };
/** how far a machine is in its cycle, 0…1; drills count strokes */
export const stroke = (sim: Sim, e: Ent) => { const k = STROKE[e.def]; return k ? (((e.made ?? 0) + (e.acc ?? 0)) / Math.max(1, Math.round((sim.drillRate(e) / 60) * k))) % 1 : Math.min(1, e.prog ?? 0); };
export class Factory {
  /** set by the view: what lies at a deposit */ ore?: (node: number) => string | undefined;
  pools = new Pools(); lines = new Lines(); views = new Map<number, View>(); hidden = new Set<number>(); drawn = 0; itemsDrawn = 0; /** set by the game: from where to where a cycle went */ beat?: (def: string, x: number, y: number, z: number, from: number, to: number) => void; /** set by the view */ fume?: (k: "smoke" | "steam" | "dust", x: number, y: number, z: number, n: number) => void; private items: Model[] = []; private stamp = 0; private vphase = new Map<number, { d: number; x: number; y: number; z: number; r: number; tx: number; ty: number; tz: number; tr: number }>();
  constructor(scene: THREE.Scene) { scene.add(this.pools.group, this.lines.group); }
  model(def: string, mat = 0, foot = 0): Model {
    const key = BUILD[def].materials ? `${def}/${mat}` : def, q = foot && FOOTED.has(def) ? `${key}@${foot}` : key; return this.pools.get(q, (hi, det) => buildingModel(def, mat, hi, det, foot), true, true, !BUILD[def].materials);
  }
  /** what a machine stands on: 3 a floor, 2 ground that never dries, 1 ground the flood reaches, 0 dry land */
  private foot(sim: Sim, e: Ent): number { const g = sim.groundAt(e.x, e.z); return e.y > g + 0.45 && this.floored(sim, e) ? 3 : g < EBB - 0.5 ? 2 : g < FLOOD + 0.3 ? 1 : 0; }
  private floored(sim: Sim, e: Ent) { for (const o of sim.near(e.x, e.z, 1)) { const d = BUILD[o.def]; if (d.deck && o.id !== e.id && Math.abs(o.y + d.h - e.y) < 0.4) return true; } return false; }
  private extra(k: "druck" | "tempo", w: number, d: number): Model { return this.pools.get(`x:${k}/${w}/${d}`, (hi, det) => extraModel(k, w, d, hi, det), true, true); }
  /** how fine things are drawn far away, by quality */ fine = 1;
  private level(d: number, r: number): Level { return d < (16 + r * 1.6) * this.fine ? 0 : d < (50 + r * 4) * this.fine ? 1 : 2; }
  /** machines assemble from the ground up when built; off in calm mode or by setting */ assemble = true;
  itemModel(i: number): Model { return (this.items[i] ??= this.pools.get(`i:${ITEMS[i].id}`, (hi) => itemModel(ITEMS[i].id, hi), true, true)); }
  private view(sim: Sim, e: Ent, pop: boolean): View { mtx.compose(v3.set(e.x, e.y, e.z), q.setFromEuler(eu.set(0, e.rot * DEG, 0)), one); const model = this.model(e.def, e.mat ?? 0, FOOTED.has(e.def) ? this.foot(sim, e) : 0); return { e, m: new Float32Array(mtx.elements), model, paint: e.col !== undefined ? paints[e.col] : null, r: model.radius, cx: e.x, cy: e.y + model.top / 2, cz: e.z, phase: (e.id * 1.37) % 6, run: 0, w: -1, col: e.col ?? -1, scale: pop && this.assemble ? 0 : 1 }; }
  /** after loading a game */
  reset(sim: Sim) { this.views.clear(); this.vphase.clear(); for (const e of sim.ents.values()) if (!isLine(BUILD[e.def])) this.views.set(e.id, this.view(sim, e, false)); this.lines.sync(sim); }
  /** after commands: which ids came, went or changed */
  changed(sim: Sim, ids: Iterable<number>) { const l = new Set<number>(); for (const id of ids) { const e = sim.ents.get(id); if (!e) { if (!this.views.delete(id)) l.add(id); continue; } if (isLine(BUILD[e.def])) l.add(id); else this.views.set(id, this.view(sim, e, !this.views.has(id))); } this.lines.sync(sim, l); }
  scan(sim: Sim) { const c: number[] = []; for (const id of this.views.keys()) if (!sim.ents.has(id)) c.push(id); for (const e of sim.ents.values()) { const v = this.views.get(e.id); if (isLine(BUILD[e.def])) continue; if (!v || v.e !== e || (e.col ?? -1) !== v.col || Math.abs(v.cx - e.x) + Math.abs(v.cz - e.z) > 0.01) c.push(e.id); } if (c.length) this.changed(sim, c); }
  update(sim: Sim, cam: THREE.PerspectiveCamera, fr: THREE.Frustum, dt: number, alpha: number, far: number, itemFar: number, paused = false) {
    const p = this.pools; const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z; p.ex = cx; p.ez = cz; this.drawn = this.itemsDrawn = 0; this.stamp += dt; if (this.stamp > 1) { this.stamp = 0; this.lines.fluids(sim); } this.lines.update(sim, cam.position, far);
    if (paused) dt = 0;
    for (const v of this.views.values()) {
      const e = v.e, dx = v.cx - cx, dy = v.cy - cy, dz = v.cz - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d - v.r > far || (v.r < 3 && d > far * 0.3) || this.hidden.has(e.id)) continue; if (d > 75 + v.r) { sph.center.set(v.cx, v.cy, v.cz); sph.radius = v.r; if (!fr.intersectsSphere(sph)) continue; }
      const def = BUILD[e.def], k = def.kind; const on = e.st === "run" ? 1 : 0; v.run += (on - v.run) * Math.min(1, dt * 1.6); let sp = v.run * (e.tempo ?? 1); if (e.def === "windsegel") sp = sim.wind * 1.1 * (e.wet ? 0 : 1); else if (e.def === "tidenrad") sp = e.st === "run" ? Math.max(0.12, sim.tide.flow) * (sim.tide.phase === "fallend" ? -1.4 : 1.4) : 0; else if (e.def === "handkurbel") sp = (e.crank ?? 0) > 0 ? 1 : 0; else if (k === "junction") sp = e.st === "run" ? 1 : 0; else if (e.def === "annahme" || e.def === "dorflager" || e.def === "brunnen") sp = 1; else if (k === "ropestop" || k === "harbor") sp = 1; v.phase += dt * sp * 1.6;
      const mat = v.m; if (v.scale < 1) { v.scale = Math.min(1, v.scale + dt / Math.min(1.15, 0.45 + def.h * 0.08)); if (v.scale < 1) { p.push(v.model, this.level(d, v.r), mat, v.paint, states.off, 0, -1, e.id % 7, v.scale * (def.h + 1.5)); this.drawn++; if (dt && this.fume && d < 60 && v.scale < 0.4) this.fume("dust", v.cx + (Math.random() - 0.5) * def.w, e.y + 0.2, v.cz + (Math.random() - 0.5) * def.d, dt * 26); continue; } }
      let lvl = 0; const w0 = v.w; if (k === "gate" || e.def === "schleusentor") { v.run += ((e.open ? 1 : 0) - v.run) * Math.min(1, dt * 3); lvl = v.run * (k === "gate" ? 0.41 : 1); }
      if (e.def === "windsegel") { v.w = lvl = Math.max(0, v.w) + (Math.max(0, Math.min(1, (sim.wind - 1.05) * 2.5)) - Math.max(0, v.w)) * Math.min(1, dt * 0.8); } else if (k === "extractor" && !STROKE[e.def] || k === "generator") { lvl = (v.phase * 0.16) % 1; const a = v.w; v.w = lvl; if (dt && d < 42 && v.run > 0.5 && a >= 0) this.beat?.(e.def, v.cx, e.y, v.cz, a, lvl); }
      const wk = STROKE[e.def]; if (wk || k === "machine") { let t = stroke(sim, e); if (v.w < 0 || d > 160) v.w = t; else { if (t < v.w - 0.35) t += 1; v.w += (t - v.w) * Math.min(1, dt * 14); if (v.w >= 1) v.w -= 1; } lvl = v.w; if (d < 60 && dt) this.goods(e, v); if (d < 42 && dt && w0 >= 0 && e.st === "run") this.beat?.(e.def, v.cx, e.y, v.cz, w0, v.w); }
      const st = k === "switch" ? (e.shed ? states.full : e.closed ? states.run : states.off) : k === "battery" ? ((e.ch ?? 0) > 100 ? states.run : states.nofuel) : e.fuse ? states.full : k === "tank" ? states.run : states[e.st]; p.push(v.model, this.level(d, v.r), mat, v.paint, st, v.phase, v.run, e.id % 7, lvl); this.drawn++;
      if (d < 90 && (e.sealed || (e.tempo ?? 1) > 1) && def.w > 2 && def.d > 2) { if (e.sealed) p.push(this.extra("druck", def.w, def.d), d < 40 ? 0 : 1, mat, v.paint, st, v.phase, v.run, e.id % 7, 0); if ((e.tempo ?? 1) > 1) p.push(this.extra("tempo", def.w, def.d), d < 40 ? 0 : 1, mat, v.paint, st, v.phase, v.run, e.id % 7, 0); }
      const sm = SMOKE[e.def]; if (sm && dt && d < 190 && v.run > 0.3 && this.fume) for (const [ox, oy, oz, kind] of sm) this.fume(kind, e.x + v.m[0] * ox + v.m[8] * oz, e.y + oy, e.z + v.m[2] * ox + v.m[10] * oz, dt * (d < 80 ? 7 : 3.5));
    }
    // goods on belts
    for (const e of sim.lists.belts) {
      const ps = e.ps!, n = ps.length; if (!n) continue; const t = track(e), mid = (t.n >> 1) * 3, mx = t.pts[mid], my = t.pts[mid + 1], mz = t.pts[mid + 2], R = t.len / 2 + 1, d = Math.hypot(mx - cx, my - cy, mz - cz) - R; if (d > itemFar) continue; sph.center.set(mx, my, mz); sph.radius = R + 1; if (d > 25 && !fr.intersectsSphere(sph)) continue;
      const step = sim.speedOf(e) * DT, len = e.len!; let ahead = 1e9, moving = true, low = d > 22; const every = d > 90 ? 2 : 1;
      for (let i = 0; i < n; i++) { const s0 = ps[i]; moving = s0 < len - 1e-4 && (s0 < ahead - 1 - 1e-4 || moving); ahead = s0; if (every > 1 && i & 1) continue; const s = moving ? Math.max(0, s0 - (1 - alpha) * step) : s0; along(t, s, out); const it = e.it![i], m = this.itemModel(it), h = Math.hypot(out.dx, out.dz); let sx, sz; if (h < 0.3) { const a = e.a0! * DEG; sx = Math.cos(a); sz = -Math.sin(a); } else { sx = out.dz / h; sz = -out.dx / h; }
        const l = m.at(low), j = l.slot(), a = j * 16, b = j * 4, M = l.m, up = h < 0.3 ? 0 : 1; const fx = up ? out.dx : -sz, fy = up ? out.dy : 0, fz = up ? out.dz : sx, ux = fy * sz * -1 + 0, uy = fz * sx - fx * sz, uz = fy * sx * -1 + 0; M[a] = sx; M[a + 1] = 0; M[a + 2] = sz; M[a + 3] = 0; M[a + 4] = ux * -1; M[a + 5] = Math.abs(uy) || 1; M[a + 6] = uz; M[a + 7] = 0; M[a + 8] = fx; M[a + 9] = fy; M[a + 10] = fz; M[a + 11] = 0; M[a + 12] = out.x; M[a + 13] = out.y + 0.06; M[a + 14] = out.z; M[a + 15] = 1; l.p[b + 3] = 0; l.s[b] = l.s[b + 1] = l.s[b + 2] = 0; l.a[b] = l.a[b + 1] = l.a[b + 2] = l.a[b + 3] = 0; this.itemsDrawn++; }
    }
    for (const v of sim.g.vehicles) this.vehicle(sim, v, cam, dt, far);
  }
  /** what is being worked on: comes from the recipe or the ore below */
  private goods(e: Ent, v: View) {
    const path = GOODS[e.def]; if (!path || (e.st !== "run" && !(e.prog ?? 0))) return; let a: string | undefined, b: string | undefined; if (e.node !== undefined) b = this.ore?.(e.node); else { const r = e.rec && RECIPE[e.rec]; if (!r) return; a = r.cin.find(([k]) => !isFluid(k))?.[0]; b = r.cout.find(([k]) => !isFluid(k))?.[0]; }
    for (const s of path) { const id = s.io === "i" ? a : b; if (!id || v.w < s.t0 || v.w > s.t1) continue; const f = (v.w - s.t0) / (s.t1 - s.t0) * (s.p.length - 1), i = Math.min(s.p.length - 2, Math.floor(f)), g = f - i, A = s.p[i], B = s.p[i + 1], x = A[0] + (B[0] - A[0]) * g, y = A[1] + (B[1] - A[1]) * g, z = A[2] + (B[2] - A[2]) * g; mtx.compose(v3.set(e.x + v.m[0] * x + v.m[8] * z, e.y + y, e.z + v.m[2] * x + v.m[10] * z), q.setFromEuler(eu.set(0, e.rot * DEG, 0)), sc.setScalar(s.s ?? 1)); const m = this.itemModel(ITEM_INDEX[id]); this.pools.push(m, false, mtx.elements, null, null); if (s.hot) { const l = m.hi, k = l.last * 4; l.p[k] = 1; l.p[k + 1] = 0.42; l.p[k + 2] = 0.12; l.p[k + 3] = 2; } }
  }
  private one(key: string, x: number, y: number, z: number, ry: number, rx: number, phase: number, low: boolean) { mtx.compose(v3.set(x, y, z), q.setFromEuler(eu.set(rx, ry, 0)), one); this.pools.push(this.pools.get(`v:${key}`, (hi) => vehicleModel(key, hi)), low, mtx.elements, null, states.run, phase, 1, 0, 0); }
  /** vehicles move in the simulation's steps; the picture follows softly */
  pose(v: Vehicle) { return this.vphase.get(v.id); }
  private vehicle(sim: Sim, v: Vehicle, cam: THREE.PerspectiveCamera, dt: number, far: number) {
    let s = this.vphase.get(v.id); if (!s) { s = { d: 0, x: v.x, y: v.y, z: v.z, r: v.rot * DEG, tx: v.x, ty: v.y, tz: v.z, tr: 0 }; this.vphase.set(v.id, s); } const k = Math.min(1, dt * 14); if (Math.hypot(v.x - s.x, v.z - s.z) > 20) { s.x = v.x; s.y = v.y; s.z = v.z; } const ox = s.x, oz = s.z; s.x += (v.x - s.x) * k; s.y += (v.y - s.y) * k; s.z += (v.z - s.z) * k; let dr = v.rot * DEG - s.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); s.r += dr * Math.min(1, dt * 8); s.d += Math.hypot(s.x - ox, s.z - oz); if (Math.hypot(s.x - cam.position.x, s.z - cam.position.z) > far * 1.6) return; const low = Math.hypot(s.x - cam.position.x, s.z - cam.position.z) > 90;
    if (v.kind === "zug") { for (let i = 0; i < 3; i++) { const p = trainPoint(sim, v, 3.5 + i * 7.2, out); if (p) this.one(i ? "waggon" : "zug", p.x, p.y + 0.3, p.z, Math.atan2(p.dx, p.dz), -Math.asin(p.dy), s.d * 1.25, low); } return; }
    const bob = v.kind === "kahn" && v.state !== "ebbe" ? Math.sin(performance.now() / 900 + v.id) * 0.12 : v.kind === "drachen" ? Math.sin(performance.now() / 700 + v.id) * 0.3 : 0; this.one(v.tank ? "tankwagen" : v.kind, s.x, s.y + bob, s.z, s.r, v.kind === "wagen" ? -v.pitch : 0, v.kind === "wagen" ? s.d * 0.4 : s.d * 0.8 + performance.now() / 300, low); void VEHICLES;
  }
  dispose() { this.pools.dispose(); this.lines.dispose(); }
}
