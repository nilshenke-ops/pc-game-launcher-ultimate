// Draws the state of the simulation: buildings, goods on belts, vehicles. Reads only, changes nothing.
import * as THREE from "three";
import { BUILD, PAINTS, VEHICLES } from "../data/buildings";
import { ITEMS } from "../data/items";
import { along, isLine, track } from "../sim/geom";
import type { Sim } from "../sim/sim";
import { trainPoint } from "../sim/transport";
import { DEG, DT, type Ent, type Status, type Vehicle } from "../sim/types";
import { C } from "./kit";
import { Lines } from "./lines";
import { buildingModel, itemModel, SMOKE, vehicleModel } from "./models";
import { Pools, type Model } from "./pool";
interface View { e: Ent; m: Float32Array; model: Model; paint: number[] | null; r: number; cx: number; cy: number; cz: number; phase: number; run: number; col: number; scale: number }
const rgb = (h: string) => { const c = new THREE.Color(h); return [(parseInt(h.slice(1, 3), 16)) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255, c.r * 0]; };
const paints = PAINTS.map(rgb);
export const STATE_COLOR: Record<Status, string> = { run: C.algae, wait: C.gold, full: C.coral, nopower: "#1b2023", flood: "#5a9bd8", off: "#1b2023", norecipe: "#e8e2d4", nofuel: C.gold, idle: "#54605f" };
const states = Object.fromEntries(Object.entries(STATE_COLOR).map(([k, v]) => [k, [...rgb(v).slice(0, 3), k === "full" ? 2 : k === "wait" || k === "nofuel" ? 1 : 0]])) as Record<Status, number[]>;
const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, "YXZ"), v3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), sph = new THREE.Sphere(), out = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0 };
export class Factory {
  pools = new Pools(); lines = new Lines(); views = new Map<number, View>(); hidden = new Set<number>(); drawn = 0; itemsDrawn = 0; /** set by the view */ fume?: (k: "smoke" | "steam", x: number, y: number, z: number, n: number) => void; private items: Model[] = []; private stamp = 0; private vphase = new Map<number, { d: number; x: number; y: number; z: number; r: number; tx: number; ty: number; tz: number; tr: number }>();
  constructor(scene: THREE.Scene) { scene.add(this.pools.group, this.lines.group); }
  model(def: string, mat = 0): Model { return this.pools.get(BUILD[def].materials ? `${def}/${mat}` : def, (hi) => buildingModel(def, mat, hi)); }
  itemModel(i: number): Model { return (this.items[i] ??= this.pools.get(`i:${ITEMS[i].id}`, (hi) => itemModel(ITEMS[i].id, hi), true, true)); }
  private view(e: Ent, pop: boolean): View { mtx.compose(v3.set(e.x, e.y, e.z), q.setFromEuler(eu.set(0, e.rot * DEG, 0)), one); const model = this.model(e.def, e.mat ?? 0); return { e, m: new Float32Array(mtx.elements), model, paint: e.col !== undefined ? paints[e.col] : null, r: model.radius, cx: e.x, cy: e.y + model.top / 2, cz: e.z, phase: (e.id * 1.37) % 6, run: 0, col: e.col ?? -1, scale: pop ? 0 : 1 }; }
  /** after loading a game */
  reset(sim: Sim) { this.views.clear(); this.vphase.clear(); for (const e of sim.ents.values()) if (!isLine(BUILD[e.def])) this.views.set(e.id, this.view(e, false)); this.lines.sync(sim); }
  /** after commands: which ids came, went or changed */
  changed(sim: Sim, ids: Iterable<number>) { const l = new Set<number>(); for (const id of ids) { const e = sim.ents.get(id); if (!e) { if (!this.views.delete(id)) l.add(id); continue; } if (isLine(BUILD[e.def])) l.add(id); else this.views.set(id, this.view(e, !this.views.has(id))); } this.lines.sync(sim, l); }
  scan(sim: Sim) { const c: number[] = []; for (const id of this.views.keys()) if (!sim.ents.has(id)) c.push(id); for (const e of sim.ents.values()) { const v = this.views.get(e.id); if (isLine(BUILD[e.def])) continue; if (!v || v.e !== e || (e.col ?? -1) !== v.col || Math.abs(v.cx - e.x) + Math.abs(v.cz - e.z) > 0.01) c.push(e.id); } if (c.length) this.changed(sim, c); }
  update(sim: Sim, cam: THREE.PerspectiveCamera, fr: THREE.Frustum, dt: number, alpha: number, far: number, itemFar: number, paused = false) {
    const p = this.pools; const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z; this.drawn = this.itemsDrawn = 0; this.stamp += dt; if (this.stamp > 1) { this.stamp = 0; this.lines.fluids(sim); } this.lines.update(sim, cam.position, far);
    if (paused) dt = 0;
    for (const v of this.views.values()) {
      const e = v.e, dx = v.cx - cx, dy = v.cy - cy, dz = v.cz - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d - v.r > far || (v.r < 3 && d > far * 0.6) || this.hidden.has(e.id)) continue; if (d > 75 + v.r) { sph.center.set(v.cx, v.cy, v.cz); sph.radius = v.r; if (!fr.intersectsSphere(sph)) continue; }
      const def = BUILD[e.def], k = def.kind; const on = e.st === "run" ? 1 : 0; v.run += (on - v.run) * Math.min(1, dt * 1.6); let sp = v.run * (e.tempo ?? 1); if (e.def === "windsegel") sp = sim.wind * 1.1 * (e.wet ? 0 : 1); else if (e.def === "tidenrad") sp = e.st === "run" ? Math.max(0.12, sim.tide.flow) * 1.4 : 0; else if (e.def === "handkurbel") sp = (e.crank ?? 0) > 0 ? 1 : 0; else if (k === "junction") sp = e.st === "run" ? 1 : 0; else if (e.def === "annahme" || e.def === "dorflager" || e.def === "brunnen") sp = 1; else if (k === "ropestop" || k === "harbor") sp = 1; v.phase += dt * sp * 1.6;
      let mat: ArrayLike<number> = v.m; if (v.scale < 1) { v.scale = Math.min(1, v.scale + dt * 4); const s = 1 + Math.sin(v.scale * Math.PI) * 0.06 - (1 - v.scale) ** 2 * 0.35; mtx.fromArray(v.m); mtx.scale(v3.set(s, v.scale ** 0.6 * s, s)); mat = mtx.elements; }
      let lvl = 0; if (k === "gate" || e.def === "schleusentor") { v.run += ((e.open ? 1 : 0) - v.run) * Math.min(1, dt * 3); lvl = v.run * (k === "gate" ? 0.41 : 1); }
      const st = k === "switch" ? (e.shed ? states.full : e.closed ? states.run : states.off) : k === "battery" ? ((e.ch ?? 0) > 100 ? states.run : states.nofuel) : e.fuse ? states.full : k === "tank" ? states.run : states[e.st]; p.push(v.model, d > 48 + v.r * 4, mat, v.paint, st, v.phase, v.run, e.id % 7, lvl); this.drawn++;
      if (k === "machine" && d < 40 && e.on && def.w < 9) { /* the next product turns above the exit */ }
      const sm = SMOKE[e.def]; if (sm && dt && d < 190 && v.run > 0.3 && this.fume) for (const [ox, oy, oz, kind] of sm) this.fume(kind, e.x + v.m[0] * ox + v.m[8] * oz, e.y + oy, e.z + v.m[2] * ox + v.m[10] * oz, dt * (d < 80 ? 7 : 3.5));
    }
    // goods on belts
    for (const e of sim.lists.belts) {
      const ps = e.ps!, n = ps.length; if (!n) continue; const t = track(e), mid = (t.n >> 1) * 3, mx = t.pts[mid], my = t.pts[mid + 1], mz = t.pts[mid + 2], R = t.len / 2 + 1, d = Math.hypot(mx - cx, my - cy, mz - cz) - R; if (d > itemFar) continue; sph.center.set(mx, my, mz); sph.radius = R + 1; if (d > 25 && !fr.intersectsSphere(sph)) continue;
      const step = sim.speedOf(e) * DT, len = e.len!; let ahead = 1e9, moving = true, low = d > 22; const every = d > 90 ? 2 : 1;
      for (let i = 0; i < n; i++) { const s0 = ps[i]; moving = s0 < len - 1e-4 && (s0 < ahead - 1 - 1e-4 || moving); ahead = s0; if (every > 1 && i & 1) continue; const s = moving ? Math.max(0, s0 - (1 - alpha) * step) : s0; along(t, s, out); const it = e.it![i], m = this.itemModel(it), h = Math.hypot(out.dx, out.dz); let sx, sz; if (h < 0.3) { const a = e.a0! * DEG; sx = Math.cos(a); sz = -Math.sin(a); } else { sx = out.dz / h; sz = -out.dx / h; }
        const l = low && m.lo ? m.lo : m.hi, j = l.slot(), a = j * 16, b = j * 4, M = l.m, up = h < 0.3 ? 0 : 1; const fx = up ? out.dx : -sz, fy = up ? out.dy : 0, fz = up ? out.dz : sx, ux = fy * sz * -1 + 0, uy = fz * sx - fx * sz, uz = fy * sx * -1 + 0; M[a] = sx; M[a + 1] = 0; M[a + 2] = sz; M[a + 3] = 0; M[a + 4] = ux * -1; M[a + 5] = Math.abs(uy) || 1; M[a + 6] = uz; M[a + 7] = 0; M[a + 8] = fx; M[a + 9] = fy; M[a + 10] = fz; M[a + 11] = 0; M[a + 12] = out.x; M[a + 13] = out.y + 0.06; M[a + 14] = out.z; M[a + 15] = 1; l.p[b + 3] = 0; l.s[b] = l.s[b + 1] = l.s[b + 2] = 0; l.a[b] = l.a[b + 1] = l.a[b + 2] = l.a[b + 3] = 0; this.itemsDrawn++; }
    }
    for (const v of sim.g.vehicles) this.vehicle(sim, v, cam, dt, far);
  }
  private one(key: string, x: number, y: number, z: number, ry: number, rx: number, phase: number, low: boolean) { mtx.compose(v3.set(x, y, z), q.setFromEuler(eu.set(rx, ry, 0)), one); this.pools.push(this.pools.get(`v:${key}`, (hi) => vehicleModel(key, hi)), low, mtx.elements, null, states.run, phase, 1, 0, 0); }
  /** vehicles move in the simulation's steps; the picture follows softly */
  pose(v: Vehicle) { return this.vphase.get(v.id); }
  private vehicle(sim: Sim, v: Vehicle, cam: THREE.PerspectiveCamera, dt: number, far: number) {
    let s = this.vphase.get(v.id); if (!s) { s = { d: 0, x: v.x, y: v.y, z: v.z, r: v.rot * DEG, tx: v.x, ty: v.y, tz: v.z, tr: 0 }; this.vphase.set(v.id, s); } const k = Math.min(1, dt * 14); if (Math.hypot(v.x - s.x, v.z - s.z) > 20) { s.x = v.x; s.y = v.y; s.z = v.z; } const ox = s.x, oz = s.z; s.x += (v.x - s.x) * k; s.y += (v.y - s.y) * k; s.z += (v.z - s.z) * k; let dr = v.rot * DEG - s.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); s.r += dr * Math.min(1, dt * 8); s.d += Math.hypot(s.x - ox, s.z - oz); if (Math.hypot(s.x - cam.position.x, s.z - cam.position.z) > far * 1.6) return; const low = Math.hypot(s.x - cam.position.x, s.z - cam.position.z) > 90;
    if (v.kind === "zug") { for (let i = 0; i < 3; i++) { const p = trainPoint(sim, v, 3.5 + i * 7.2, out); if (p) this.one(i ? "waggon" : "zug", p.x, p.y + 0.3, p.z, Math.atan2(p.dx, p.dz), -Math.asin(p.dy), s.d * 1.25, low); } return; }
    const bob = v.kind === "kahn" && v.state !== "ebbe" ? Math.sin(performance.now() / 900 + v.id) * 0.12 : v.kind === "drachen" ? Math.sin(performance.now() / 700 + v.id) * 0.3 : 0; this.one(v.kind, s.x, s.y + bob, s.z, s.r, v.kind === "wagen" ? -v.pitch : 0, v.kind === "wagen" ? s.d * 0.4 : s.d * 0.8 + performance.now() / 300, low); void VEHICLES;
  }
  dispose() { this.pools.dispose(); this.lines.dispose(); }
}
