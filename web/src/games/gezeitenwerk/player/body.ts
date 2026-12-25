// The figure: walking, jumping, sliding, climbing, swimming, diving, gliding, riding.
import { BUILD } from "../data/buildings";
import { count } from "../sim/inventory";
import { along, track, turn } from "../sim/geom";
import type { Sim } from "../sim/sim";
import type { Ent, Vehicle } from "../sim/types";
import { inMap } from "../world/sites";
import { floorAt, collide, ray, type Floor } from "./space";
import { weatherNow } from "../sim/env";
import { VEHICLES } from "../data/buildings";
import { surface } from "../sim/transport";
export interface Move { x: number; y: number; jump: boolean; jumpHit: boolean; sprint: boolean; crouch: boolean; crouchHit: boolean }
export type Pose = "stand" | "swim" | "fly" | "glide" | "climb" | "zip" | "ride" | "tube" | "rope";
export type BodyEvent = "step" | "jump" | "land" | "hurt" | "splash" | "out" | "gasp" | "glide" | "slide" | "zip";
const R = 0.34, H = 1.75, STEP = 0.55;
export class Body {
  vx = 0; vy = 0; vz = 0; ground = true; pose: Pose = "stand"; floor: Floor = { y: 0, ent: null }; eye = 1.62; crouched = false; slide = 0; walk = 0; fly = false; under = false; swim = false; on: (e: BodyEvent, n?: number) => void = () => 0; rope: { x: number; y: number; z: number } | null = null; zip: { a: Ent; b: Ent; t: number; len: number; y0: number; y1: number } | null = null; tube: { x: number; y: number; z: number; t: number; sx: number; sy: number; sz: number } | null = null; ride: Vehicle | null = null; recording: number[] | null = null; private stepAcc = 0; private regen = 0; speed = 0; private wasIn = false; god = false;
  constructor(public sim: Sim) {}
  get p() { return this.sim.g.player; }
  has(id: string) { return count(this.p.inv, id) > 0; }
  airMax() { const s = this.sim; return 40 * (1 + s.effect("air")) + (this.has("druckanzug") ? 1200 : this.has("taucherglocke") ? 360 : 0); }
  hpMax() { return 100 + this.sim.effect("life"); }
  hurt(n: number) { if (this.sim.free || this.god) return; this.p.hp -= n; this.regen = -6; if (n > 0.8) this.on("hurt", n); }
  teleport(x: number, z: number, y?: number) { const p = this.p; p.x = x; p.z = z; p.y = y ?? floorAt(this.sim, x, z, 1e9).y + 0.05; this.vx = this.vy = this.vz = 0; this.rope = this.zip = this.tube = null; this.leave(); }
  update(dt: number, m: Move, yaw: number, pitch: number) {
    if (this.ride) return this.drive(dt, m, yaw); if (this.zip) return this.slideLine(dt, m); if (this.tube) { const t = this.tube; t.t += dt / 2.2; const f = Math.min(1, t.t), e = f * f * (3 - 2 * f), p = this.p; p.x = t.sx + (t.x - t.sx) * e; p.z = t.sz + (t.z - t.sz) * e; p.y = t.sy + (t.y - t.sy) * e + Math.sin(f * Math.PI) * 14; this.pose = "tube"; if (f >= 1) { this.tube = null; this.pose = "stand"; this.vx = this.vy = this.vz = 0; } return; }
    const n = Math.max(1, Math.ceil(dt / 0.017)); for (let i = 0; i < n; i++) this.step(dt / n, m, yaw, pitch, i === 0); this.vital(dt);
  }
  private step(dt: number, m: Move, yaw: number, pitch: number, first: boolean) {
    const s = this.sim, p = this.p, sy = Math.sin(yaw), cy = Math.cos(yaw), fx = -sy, fz = -cy, rx = cy, rz = -sy, water = s.waterAt(p.x, p.z), deep = water - p.y, run = 1 + s.effect("run"); let wx = fx * m.y + rx * m.x, wz = fz * m.y + rz * m.x;
    if (this.fly) { const v = m.sprint ? 60 : 18; const ty = (m.jump ? 1 : 0) - (m.crouch ? 1 : 0); const k = Math.min(1, dt * 7); this.vx += (wx * v - this.vx) * k; this.vz += (wz * v - this.vz) * k; this.vy += (ty * v * 0.7 - this.vy) * k; p.x += this.vx * dt; p.y += this.vy * dt; p.z += this.vz * dt; this.clampMap(); const f = floorAt(s, p.x, p.z, p.y + 1.2, this.floor); if (p.y < f.y) { p.y = f.y; if (m.crouch) this.fly = false; } this.pose = "fly"; this.ground = false; this.swim = false; this.crouched = false; this.eye += (1.62 - this.eye) * Math.min(1, dt * 12); this.speed = Math.hypot(this.vx, this.vz); return; }
    if (this.rope) { const dx = this.rope.x - p.x, dy = this.rope.y - p.y - 1, dz = this.rope.z - p.z, d = Math.hypot(dx, dy, dz), k = Math.min(1, dt * 5); this.vx += ((dx / d) * 24 - this.vx) * k; this.vy += ((dy / d) * 24 - this.vy) * k; this.vz += ((dz / d) * 24 - this.vz) * k; if (d < 1.6 || (m.jumpHit && first)) { this.rope = null; if (d < 3) this.vy = 6; } this.move(dt, 0.6); this.pose = "rope"; return; }
    const wasSwim = this.swim; this.swim = deep > (wasSwim ? 1.05 : 1.25);
    if (this.swim) {
      if (!this.wasIn) { this.wasIn = true; if (this.vy < -3) this.on("splash", -this.vy); } const head = water - p.y - 1.55, cp = Math.cos(pitch), surf = head < 0.12, sp = (m.sprint ? 5.4 : 3.7) * run, dive = surf && m.y > 0 && pitch < -0.35; let ty = (surf && !dive ? 0 : Math.sin(pitch) * m.y) + (m.jump ? 1 : 0) - (m.crouch ? 1 : 0); if (!surf || dive) { wx = fx * m.y * cp + rx * m.x; wz = fz * m.y * cp + rz * m.x; }
      const k = Math.min(1, dt * 3.4); this.vx += (wx * sp - this.vx) * k; this.vz += (wz * sp - this.vz) * k; if (surf && ty > 0) ty = 0; let vy = ty * sp * 0.85; if (surf && !m.crouch && !dive) vy += (head + 0.05) * 5; this.vy += (vy - this.vy) * Math.min(1, dt * 5);
      const f = floorAt(s, p.x + this.vx * 0.12, p.z + this.vz * 0.12, p.y + 1.4, this.floor); if (m.jump && surf && f.y > p.y + 0.4) this.vy = 5.4; this.move(dt, 0.9); this.pose = "swim"; this.crouched = false; this.eye += (1.62 - this.eye) * Math.min(1, dt * 8); return;
    }
    if (this.wasIn && deep < 0.2) this.wasIn = false; const c = this.contact; if (c.ladder && (m.y !== 0 || !this.ground)) { const e = c.ladder, up = m.y > 0 ? (pitch < -0.6 ? -1 : 1) : m.y < 0 ? -1 : 0; if (!(this.ground && up < 0)) { this.vy = up * 3.4; this.vx = wx * 1.2; this.vz = wz * 1.2; const [nx, nz] = turn(0, 1, e.rot); const top = p.y > e.y + BUILD[e.def].h - 0.45; if (top && up > 0) { this.vy = 4.6; this.vx = -nx * 2.4 * Math.sign((p.x - e.x) * nx + (p.z - e.z) * nz); this.vz = -nz * 2.4 * Math.sign((p.x - e.x) * nx + (p.z - e.z) * nz); } if (m.jumpHit && first) { this.vx = fx * 4; this.vz = fz * 4; this.vy = 3; p.x += fx * 0.9; p.z += fz * 0.9; } this.pose = "climb"; this.move(dt, 0.6); return; } }
    if (m.crouchHit && first && m.sprint && this.ground && this.speed > 5.5 && this.slide <= 0) { this.slide = 0.85; const k = 1.35; this.vx *= k; this.vz *= k; this.on("slide"); } this.slide = Math.max(0, this.slide - dt); const low = m.crouch || this.slide > 0 || c.roof < p.y + H; this.crouched = low; this.eye += ((low ? (this.slide > 0 ? 0.75 : 1.05) : 1.62) - this.eye) * Math.min(1, dt * 12);
    let top = (m.sprint && m.y > 0 && !low ? 8.4 : low ? 2.4 : 5) * run; const shoes = this.has("schlickschuhe"); if (this.ground && !(this.floor.ent || this.floor.fixed) && p.y < 2.4) top *= shoes ? 1 : 0.72; if (deep > 0.4) top *= 1 - Math.min(0.45, deep * 0.35);
    if (this.ground) { const k = this.slide > 0 ? Math.min(1, dt * 0.7) : Math.min(1, dt * (wx || wz ? 11 : 13)); this.vx += (wx * top - this.vx) * k; this.vz += (wz * top - this.vz) * k; const g = this.slope(p.x, p.z); if (!(this.floor.ent || this.floor.fixed) && g[2] > 1.15) { this.vx -= g[0] * 16 * dt; this.vz -= g[1] * 16 * dt; } if (m.jumpHit && first) { this.vy = 6.6 * Math.sqrt(1 + s.effect("jump")); this.ground = false; this.slide = 0; this.on("jump"); } this.pose = "stand"; }
    else {
      const glide = m.jump && this.vy < -1.5 && this.has("segelschirm"); if (glide) { if (this.pose !== "glide") this.on("glide"); this.pose = "glide"; const g = 1 + s.effect("glide"), w = weatherNow(s.g).wind; this.vy += (-2.1 / g - this.vy) * Math.min(1, dt * 4); const v = 11.5 * g; this.vx += (fx * v * (0.55 + 0.45 * Math.max(0, m.y)) + rx * m.x * 4 + w * 2.2 - this.vx) * Math.min(1, dt * 1.4); this.vz += (fz * v * (0.55 + 0.45 * Math.max(0, m.y)) + rz * m.x * 4 + w * 0.9 - this.vz) * Math.min(1, dt * 1.4); s.stat("glided", Math.hypot(this.vx, this.vz) * dt); }
      else { this.pose = "stand"; this.vy -= 17.5 * dt; const a = 9 * dt; this.vx += wx * a; this.vz += wz * a; const v = Math.hypot(this.vx, this.vz), mv = Math.max(top, 5); if (v > mv) { const k = 1 - Math.min(1, dt * 1.5) * (1 - mv / v); this.vx *= k; this.vz *= k; } }
    }
    const ox = p.x, oz = p.z; this.move(dt, STEP); const d = Math.hypot(p.x - ox, p.z - oz); if (this.ground) { s.stat("walked", d); this.walk += d; this.stepAcc += d; if (this.stepAcc > (m.sprint ? 2.5 : 1.75) && this.slide <= 0) { this.stepAcc = 0; this.on("step", deep); } }
  }
  private contact: ReturnType<typeof collide> = { roof: 1e9, ladder: null, hit: false };
  private slope(x: number, z: number): [number, number, number] { const t = this.sim.geo.terrain, e = 0.8, a = (t.at(x + e, z) - t.at(x - e, z)) / (2 * e), b = (t.at(x, z + e) - t.at(x, z - e)) / (2 * e), l = Math.hypot(a, b); return l < 1e-4 ? [0, 0, 0] : [a / l, b / l, l]; }
  private clampMap() { const p = this.p; if (!inMap(p.x, p.z)) { p.x = Math.max(-1469, Math.min(1469, p.x)); p.z = Math.max(-1469, Math.min(1469, p.z)); } }
  private move(dt: number, step: number) {
    const p = this.p, s = this.sim; const b = this.floor.belt; if (this.ground && b && !this.swim) { const v = s.speedOf(b.e) * (b.e.st === "full" ? 0 : 1); p.x += b.dx * v * dt; p.z += b.dz * v * dt; }
    const ox = p.x, oz = p.z; p.x += this.vx * dt; p.z += this.vz * dt; p.y += this.vy * dt; const h = this.crouched ? 1.15 : H; this.contact = collide(s, p, R, h, step); if (this.contact.hit && dt > 0) { const ax = (p.x - ox) / dt, az = (p.z - oz) / dt; if (Math.abs(ax) < Math.abs(this.vx)) this.vx = ax; if (Math.abs(az) < Math.abs(this.vz)) this.vz = az; } if (p.y + h > this.contact.roof) { p.y = this.contact.roof - h; if (this.vy > 0) this.vy = 0; }
    // cliffs: too steep to walk up
    if (!(this.floor.ent || this.floor.fixed) && !this.swim) { const g0 = s.groundAt(ox, oz), g1 = s.groundAt(p.x, p.z), run = Math.hypot(p.x - ox, p.z - oz); if (g1 > p.y + 0.05 && g1 - g0 > run * 1.35 && run > 1e-5) { const f = floorAt(s, p.x, p.z, p.y + step); if (!f.ent && !f.fixed) { const [a, c, k] = this.slope(p.x, p.z); if (k > 1.25) { const dot = this.vx * a + this.vz * c; if (dot > 0) { this.vx -= a * dot; this.vz -= c * dot; } p.x = ox + this.vx * dt; p.z = oz + this.vz * dt; } } } }
    this.clampMap(); const f = floorAt(s, p.x, p.z, p.y + step, this.floor), was = this.ground; if (p.y <= f.y + 0.001 || (was && this.vy <= 0 && p.y - f.y < 0.6 && !this.swim)) { if (!was && this.vy < -2.5) { this.on("land", -this.vy); if (this.vy < -13.5 && !this.swim) this.hurt((-this.vy - 13.5) * 7); } p.y = f.y; if (this.vy < 0) this.vy = 0; this.ground = true; } else this.ground = false; this.speed = Math.hypot(this.vx, this.vz);
  }
  private vital(dt: number) {
    const s = this.sim, p = this.p, w = s.waterAt(p.x, p.z), eye = p.y + this.eye, was = this.under; this.under = w > eye; const max = this.airMax(), free = s.free || this.god; if (this.under) { s.stat("dived", dt); if (!free) p.air -= dt; const depth = w - p.y; if (depth > 34 && !this.has("druckanzug") && !free) this.hurt((depth - 34) * 0.35 * dt); if (p.air <= 0) { p.air = 0; this.hurt(9 * dt); } } else { if (was && p.air < 12) this.on("gasp"); p.air = Math.min(max, p.air + dt * max * 0.35); }
    if (p.air > max) p.air = max; this.regen += dt; if (this.regen > 0 && p.hp < this.hpMax()) p.hp = Math.min(this.hpMax(), p.hp + dt * 4); if (p.hp <= 0) { p.hp = 0; this.on("out"); }
  }
  // ---- zip line ----
  startZip(e: Ent, dirX: number, dirZ: number): boolean { const s = this.sim; let best = -0.2, to: Ent | null = null; for (const w of s.g.wires) { const o = w.a === e.id ? w.b : w.b === e.id ? w.a : 0; if (!o) continue; const q = s.ents.get(o)!; const dx = q.x - e.x, dz = q.z - e.z, l = Math.hypot(dx, dz), d = (dx * dirX + dz * dirZ) / l; if (d > best) { best = d; to = q; } } if (!to) return false; this.zip = { a: e, b: to, t: 0, len: Math.hypot(to.x - e.x, to.z - e.z, to.y - e.y), y0: e.y + 8.7, y1: to.y + 8.7 }; this.pose = "zip"; this.on("zip"); return true; }
  private slideLine(dt: number, m: Move) { const z = this.zip!, p = this.p, v = 15; z.t += (v * dt) / z.len; const t = Math.min(1, z.t); p.x = z.a.x + (z.b.x - z.a.x) * t; p.z = z.a.z + (z.b.z - z.a.z) * t; p.y = z.y0 + (z.y1 - z.y0) * t - 2.3 - Math.sin(Math.PI * t) * z.len * 0.02; this.pose = "zip"; this.under = false; const dx = (z.b.x - z.a.x) / z.len, dz = (z.b.z - z.a.z) / z.len; this.vx = dx * v; this.vz = dz * v; this.vy = 0; this.speed = v; if (m.jumpHit || m.crouchHit) { this.zip = null; this.vy = 3; this.pose = "stand"; return; } if (t >= 1) { const e = z.b; if (!this.startZip(e, dx, dz) || this.zip!.b === z.a) { this.zip = null; this.vx *= 0.3; this.vz *= 0.3; this.pose = "stand"; } } }
  // ---- vehicles ----
  enter(v: Vehicle) { this.ride = v; this.pose = "ride"; if (v.kind === "wagen") { v.state = "fahrer"; v.on = false; } this.crouched = false; }
  leave(): number[] | null { const v = this.ride; if (!v) return null; this.ride = null; this.pose = "stand"; const rec = this.recording; this.recording = null; if (v.kind === "wagen") { v.state = "halt"; v.speed = 0; } const a = (v.rot * Math.PI) / 180, p = this.p; p.x = v.x + Math.cos(a) * 2.4; p.z = v.z - Math.sin(a) * 2.4; p.y = floorAt(this.sim, p.x, p.z, v.y + 3).y + 0.1; this.vx = this.vy = this.vz = 0; return rec; }
  private drive(dt: number, m: Move, _yaw: number) {
    const v = this.ride!, s = this.sim, p = this.p; if (!s.g.vehicles.includes(v)) { this.leave(); return; } if (v.kind === "wagen") {
      const top = VEHICLES.wagen.speed * (m.sprint ? 1.35 : 1), wet = s.waterAt(v.x, v.z) - v.y > 1.2; v.speed += (m.y * top * (wet ? 0.3 : 1) * (m.y < 0 ? 0.5 : 1) - v.speed) * Math.min(1, dt * (m.y ? 1.4 : 2.2)); if (m.jump) v.speed *= Math.exp(-dt * 5); v.rot -= m.x * dt * 95 * Math.max(-1, Math.min(1, v.speed / 5)); const a = (v.rot * Math.PI) / 180, nx = v.x + Math.sin(a) * v.speed * dt, nz = v.z + Math.cos(a) * v.speed * dt, y = surface(s, nx, nz, v.y + 1.6); const c = { x: nx, y: y + 0.1, z: nz }; const hit = collide(s, c, 1.5, 1.6, 0.7).hit; if (y - v.y > Math.abs(v.speed) * dt * 1.5 + 0.03 || !inMap(nx, nz)) v.speed *= -0.25; else { v.x = hit ? c.x : nx; v.z = hit ? c.z : nz; if (hit) v.speed *= Math.exp(-dt * 6); }
      const g = surface(s, v.x, v.z, v.y + 1.6); v.y += (g - v.y) * Math.min(1, dt * 14); const f = 1.6, gy = surface(s, v.x + Math.sin(a) * f, v.z + Math.cos(a) * f, v.y + 2), gb = surface(s, v.x - Math.sin(a) * f, v.z - Math.cos(a) * f, v.y + 2); v.pitch += (Math.atan2(gy - gb, 2 * f) - v.pitch) * Math.min(1, dt * 8); v.dist += v.speed * dt; const r = this.recording; if (r) { const n = r.length; if (!n || Math.hypot(v.x - r[n - 2], v.z - r[n - 1]) > 2) r.push(Math.round(v.x * 100) / 100, Math.round(v.z * 100) / 100); }
    }
    p.x = v.x; p.z = v.z; p.y = v.y + (v.kind === "wagen" ? 0.9 : v.kind === "drachen" ? 1 : v.kind === "gondel" ? 0.3 : 1.2); this.speed = Math.abs(v.speed); this.under = s.waterAt(p.x, p.z) > p.y + 1.6; this.vital(dt);
  }
}
/** the player looks at something: the next thing along the view */
export const look = (sim: Sim, x: number, y: number, z: number, yaw: number, pitch: number, max: number, filter?: Parameters<typeof ray>[8]) => { const c = Math.cos(pitch); return ray(sim, x, y, z, -Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c, max, filter); };
void along; void track;
