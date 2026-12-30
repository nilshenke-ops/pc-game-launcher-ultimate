// The climber: running, sprinting, jumping, pulling up, falling. Fixed steps, no graphics – the game and the test runner use the same code.
import { World, gust, type Pose } from "./world";
export const DT = 1 / 120;
export const MOVE = { walk: 4.4, sprint: 7.2, jump: 8.2, g: 21, r: 0.32, h: 1.75, reach: 1.8, coyote: 0.13, buffer: 0.14, maxFall: 46, grabFall: 15, rescueFall: 34, hard: 17 };
export interface Input { x: number; z: number; sprint: boolean; jump: boolean; /** rescue grip */ grab?: boolean; glide?: boolean }
export type Mode = "ground" | "air" | "mantle" | "stun";
export interface Fx { (e: "jump" | "land" | "bounce" | "mantle" | "vent" | "stun" | "rescue" | "crumble" | "double", v: number, i: number): void }
const BALLS = [0.32, 0.875, 1.43];
export class Climber {
  x = 0; y = 0; z = 0; vx = 0; vy = 0; vz = 0; yaw = 0; mode: Mode = "air"; on = -1; airT = 0; groundT = 0;
  /** seconds since the last jump press, held flag */ private press = 9; private held = false; private jumped = false;
  mt = 0; md = 0.6; mh = 0; private m0 = [0, 0, 0]; private m1 = [0, 0, 0]; private mi = -1; private mp: Pose = { x: 0, y: 0, z: 0, r: 0, off: false };
  stunT = 0; peak = 0;
  /** charges and perks from the shop */ rescue = 1; springs = 0; grip = 0; glide = 0; light = 0; speedT = 0;
  /** 1 = normal gravity */ grav = 1; ext = [0, 0, 0];
  fx: Fx = () => {};
  constructor(public w: World) {}
  put(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; this.vx = this.vy = this.vz = 0; this.mode = "air"; this.on = -1; this.airT = 0; this.peak = y; this.jumped = false; }
  private a: Pose = { x: 0, y: 0, z: 0, r: 0, off: false }; private b: Pose = { x: 0, y: 0, z: 0, r: 0, off: false };
  private carry(i: number, dt: number) {
    const p = this.w.pieces[i]; if (!p?.k || p.k === "bounce" || p.k === "vent") return; if (p.k === "belt") { this.x += p.p![0] * dt; this.z += p.p![1] * dt; return; } const a = this.w.pose(i, this.w.time - dt, this.a), b = this.w.pose(i, this.w.time, this.b);
    if (b.off) { this.on = -1; return; } const dr = b.r - a.r, dx = this.x - a.x, dz = this.z - a.z, c = Math.cos(dr), s = Math.sin(dr); this.x = b.x + dx * c + dz * s; this.z = b.z - dx * s + dz * c; this.y += b.y - a.y; this.yaw += dr;
  }
  step(inp: Input, dt = DT) {
    const w = this.w; w.time += dt; const press = inp.jump && !this.held; this.held = inp.jump; this.press = press ? 0 : this.press + dt; if (this.speedT > 0) this.speedT -= dt;
    if (this.mode === "mantle") return this.climb(dt);
    if (this.on >= 0) this.carry(this.on, dt);
    if (this.mode === "stun") { this.stunT -= dt; if (this.stunT <= 0) this.mode = "ground"; inp = { x: 0, z: 0, sprint: false, jump: false }; this.press = 9; }
    const il = Math.hypot(inp.x, inp.z), ix = il > 1 ? inp.x / il : inp.x, iz = il > 1 ? inp.z / il : inp.z, ground = this.mode !== "air";
    const surf = ground && this.on >= 0 && !this.grip ? w.pieces[this.on].ice ?? 0 : 0, ice = surf === 1 || surf === 3, top = (inp.sprint ? MOVE.sprint : MOVE.walk) * (this.speedT > 0 ? 1.18 : 1) * (surf === 2 ? 0.55 : 1), tx = ix * top, tz = iz * top;
    const acc = (ground ? (ice ? (il > 0.1 ? (surf === 3 ? 8 : 13) : surf === 3 ? 2 : 4.5) : il > 0.1 ? 58 : 52) : il > 0.1 ? 17 : 3) * dt, ex = tx - this.vx, ez = tz - this.vz, el = Math.hypot(ex, ez);
    if (el > 1e-6) { const k = Math.min(1, acc / el); this.vx += ex * k; this.vz += ez * k; }
    this.vx += this.ext[0] * dt; this.vy += this.ext[1] * dt; this.vz += this.ext[2] * dt;
    if (il > 0.1) { let d = Math.atan2(ix, iz) - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, (ground ? 14 : 7) * dt); }
    if (!ground) for (const q of w.winds) if (this.y > q.y0 && this.y < q.y1) { const f = q.f * gust(q, w.time) * dt; this.vx += Math.cos(q.a) * f; this.vz += Math.sin(q.a) * f; }
    let g = MOVE.g * this.grav; if (!ground && this.jumped && !inp.jump && this.vy > 3 * Math.sqrt(this.grav)) g *= 2.1; // short press = small jump
    let lift = 0; for (const l of w.lifts) if (this.y > l.y0 - 1 && this.y < l.y1 && (this.x - l.x) ** 2 + (this.z - l.z) ** 2 < l.r * l.r) lift = Math.min(1, (l.y1 - this.y) / 3);
    if (lift > 0) { this.vy += (9 * lift + 1 - this.vy) * Math.min(1, 3.2 * dt); if (ground) this.leave(); }
    else if (!ground) { this.vy -= g * dt; const mf = inp.glide && this.glide > 0 && this.vy < 0 ? 3.2 : MOVE.maxFall; if (this.vy < -mf) this.vy += (-mf - this.vy) * Math.min(1, 9 * dt); if (mf < 9) this.glide = Math.max(0, this.glide - dt); }
    // jump
    if (this.press < MOVE.buffer && this.mode !== "stun" && (ground || (this.airT < MOVE.coyote && !this.jumped))) this.jump(MOVE.jump * (surf === 2 ? 0.86 : 1), "jump");
    else if (press && !ground && this.springs > 0 && this.airT > 0.2 && !(this.tryLedge(ix, iz, false))) { this.springs--; this.jump(MOVE.jump * 0.95, "double"); }
    if (this.mode === "air") {
      this.airT += dt; if (this.y > this.peak) this.peak = this.y;
      const v = -this.vy; // pull up when moving towards a ledge or holding jump
      if (this.vy < 4.5 && this.airT > 0.08 && v < MOVE.grabFall && (il > 0.3 || inp.jump) && this.tryLedge(ix, iz, true)) return;
      if (inp.grab && this.rescue > 0 && v >= 3 && v < MOVE.rescueFall && this.tryLedge(ix, iz, true, 1.5)) { this.rescue--; this.fx("rescue", v, this.mi); return; }
    } else { this.groundT += dt; this.airT = 0; this.vy = Math.min(0, this.vy); }
    const was = this.mode, fall = -this.vy; this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt;
    this.solve(was !== "air", fall);
  }
  private leave() { this.mode = "air"; this.on = -1; this.airT = 0; this.groundT = 0; this.peak = this.y; this.jumped = false; }
  private jump(v: number, e: "jump" | "double") {
    if (this.on >= 0) { const a = this.w.pose(this.on, this.w.time - DT, this.a), b = this.w.pose(this.on, this.w.time, this.b); const pk = this.w.pieces[this.on]; if (pk.k === "belt") { this.vx += pk.p![0] * 0.7; this.vz += pk.p![1] * 0.7; } if (!b.off && (pk.k === "mv" || pk.k === "swing")) { this.vx += (b.x - a.x) / DT * 0.6; this.vz += (b.z - a.z) / DT * 0.6; } }
    this.leave(); this.jumped = true; this.vy = v; this.press = 9; this.airT = 0.0001; this.fx(e, v, -1);
  }
  private solve(ground: boolean, fall: number) {
    const w = this.w; let floor = -1, fy = 0;
    for (let it = 0; it < 4; it++) {
      let bx = 0, by = 0, bz = 0, bd = 0.0005, bi = -1, bb = 0; const L = w.near(this.x, this.y, this.z, 0.5);
      for (let q = 0; q < 3; q++) w.ball(this.x, this.y + BALLS[q], this.z, MOVE.r, L, (nx, ny, nz, d, i) => { if (q === 0 && ny > 0.42 && ny > fy) { fy = ny; floor = i; } if (d > bd) { bd = d; bx = nx; by = ny; bz = nz; bi = i; bb = q; } });
      if (bi < 0) break;
      if (bb === 0 && by > 0.42) { this.y += Math.min(bd / by, 0.4); if (this.vy < 0) this.vy = 0; }
      else { this.x += bx * bd; this.y += by * bd; this.z += bz * bd; const vn = this.vx * bx + this.vy * by + this.vz * bz; if (vn < 0) { this.vx -= bx * vn; this.vy -= by * vn; this.vz -= bz * vn; } }
    }
    if (floor < 0 && ground && this.mode !== "air") { // keep the feet on steps and slopes
      const o = { ny: 1, i: -1 }, h = w.down(this.x, this.z, this.y + 0.1, this.y - 0.32, o); if (h > -1e8 && o.ny > 0.5) { this.y = h; floor = o.i; }
    }
    if (floor >= 0 && (this.vy <= 0.01 || this.mode !== "air")) {
      const p = w.pieces[floor], air = this.mode === "air"; this.on = floor;
      if (air) {
        const drop = this.peak - this.y;
        if (p.k === "bounce" || (p.k === "vent" && ventOn(p.p!, w.time))) { this.leave(); this.vy = p.p![0]; this.jumped = false; this.airT = 0.2; this.fx(p.k, p.p![0], floor); return; }
        this.mode = "ground"; this.groundT = 0; this.jumped = false; this.vy = 0;
        if (fall > MOVE.hard && !this.light) { this.mode = "stun"; this.stunT = Math.min(1.9, 0.6 + (fall - MOVE.hard) * 0.05); this.vx *= 0.3; this.vz *= 0.3; this.fx("stun", fall, floor); } else this.fx("land", Math.max(fall, drop * 0.5), floor);
      } else if (p.k === "vent" && ventOn(p.p!, w.time)) { this.leave(); this.vy = p.p![0]; this.airT = 0.2; this.fx("vent", this.vy, floor); return; }
      if (p.k === "crumble" && !w.touched.has(floor)) { w.touched.set(floor, w.time); this.fx("crumble", 0, floor); }
    } else if (this.mode === "ground" || this.mode === "stun") { this.leave(); }
  }
  private o = { ny: 1, i: -1 };
  /** looks for an edge in front of the chest and, if `go`, starts pulling up */
  private tryLedge(ix: number, iz: number, go: boolean, far = 1): boolean {
    const l = Math.hypot(ix, iz), dx = l > 0.2 ? ix / l : Math.sin(this.yaw), dz = l > 0.2 ? iz / l : Math.cos(this.yaw), w = this.w;
    for (const d of far > 1 ? [0.45, 0.75, 1.05, 1.3] : [0.45, 0.72, 0.95]) {
      const x = this.x + dx * d, z = this.z + dz * d, h = w.down(x, z, this.y + MOVE.reach * (far > 1 ? 1.15 : 1), this.y + 0.3, this.o); if (h < -1e8 || this.o.ny < 0.72) continue;
      const i = this.o.i, p = w.pieces[i]; if (p.k === "bounce" || p.k === "vent") continue;
      if (this.blocked(x, h + 0.06, z) || this.blocked(this.x + dx * 0.05, h + 0.12, this.z + dz * 0.05, true)) continue;
      if (!go) return true;
      this.mode = "mantle"; this.mt = 0; this.mh = h - this.y; this.md = this.mh < 0.75 ? 0.26 : this.mh < 1.25 ? 0.5 : 0.78; this.m0 = [this.x, this.y, this.z]; this.m1 = [x, h, z]; this.mi = i; w.pose(i, w.time, this.mp); this.yaw = Math.atan2(dx, dz); this.fx("mantle", this.mh, i);
      if (p.k === "crumble" && !w.touched.has(i)) w.touched.set(i, w.time); return true;
    }
    return false;
  }
  private blocked(x: number, y: number, z: number, upper = false): boolean { let b = false; const L = this.w.near(x, y, z, 0.5); for (let q = upper ? 1 : 0; q < 3; q++) this.w.ball(x, y + BALLS[q], z, MOVE.r * 0.82, L, (_x, ny, _z, d) => { if (d > 0.08 && !(q === 0 && ny > 0.42)) b = true; }); return b; }
  private climb(dt: number) {
    this.mt += dt / this.md; const t = Math.min(1, this.mt), u = Math.min(1, t / 0.62), v = Math.max(0, (t - 0.5) / 0.5), up = u * u * (3 - 2 * u), fw = v * v * (3 - 2 * v), p = this.w.pose(this.mi, this.w.time, this.a), q = this.mp;
    if (p.off) { this.leave(); return; }
    const x = this.m0[0] + (this.m1[0] - this.m0[0]) * fw, z = this.m0[2] + (this.m1[2] - this.m0[2]) * fw, y = this.m0[1] + (this.m1[1] + 0.02 - this.m0[1]) * up, dr = p.r - q.r, c = Math.cos(dr), s = Math.sin(dr), rx = x - q.x, rz = z - q.z;
    this.x = p.x + rx * c + rz * s; this.z = p.z - rx * s + rz * c; this.y = y + p.y - q.y; this.vx = this.vy = this.vz = 0;
    if (t >= 1) { this.mode = "ground"; this.on = this.mi; this.groundT = 0; this.airT = 0; this.peak = this.y; this.jumped = false; this.vx = Math.sin(this.yaw) * 1.5; this.vz = Math.cos(this.yaw) * 1.5; }
  }
  /** 0…1 while pulling up */ get climbT() { return this.mode === "mantle" ? Math.min(1, this.mt) : 0; }
}
export const ventOn = (p: number[], t: number) => ((t / p[1] + p[2]) % 1 + 1) % 1 < 0.42;
