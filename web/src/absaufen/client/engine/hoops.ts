// The big basketball court in the picture: the ball in the hand and in the air, the computer players, rings under the feet, the hoop
// one plays at. People come from the same positions as everywhere; the computer players are sent along with them.
import * as THREE from "three";
import { aimZ, flyAt, greenHalf, guardOf, HOOPS, type HoopMatch, type Team } from "../../shared/hoops";
import { INTERP_MS } from "../../shared/balance";
import { FLAG, lookOf } from "../../shared/protocol";
import type { Level as Quality } from "../graphics";
import { hoopOut, sportArm } from "../sportin";
import type { Assets } from "./assets";
import { Avatar } from "./avatar";
import { BOTS } from "./sport";

type Say = (name: string, x: number, y: number, z: number, gain?: number, rate?: number) => void;
interface Snap { t: number; x: number; y: number; z: number; yaw: number; vx: number; vz: number }
export const TEAM = ["#4FA3FF", "#FF6B57"] as const;
const turnTo = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export class BigCourt {
  root = new THREE.Group(); private ball: THREE.Mesh; private dark: THREE.Mesh; private feet: THREE.Mesh[] = []; private glow: THREE.Mesh; private arrow: THREE.Mesh; private own: (THREE.BufferGeometry | THREE.Material)[] = [];
  private bots = new Map<string, Avatar>(); private snaps = new Map<string, Snap[]>(); private was = { y: 0, by: -1, t0: -1, hop: 0 }; private reach = new Map<string, number>(); private from = new THREE.Vector3(); private mixAt = -9; private last = new THREE.Vector3();
  constructor(private assets: Assets, mat: THREE.Material, private quality: Quality, private say: Say) {
    this.root.position.set(HOOPS.x, 0, HOOPS.z); this.ball = new THREE.Mesh(assets.geometry("s_ball_basket"), mat); this.ball.castShadow = true;
    const ring = new THREE.RingGeometry(0.42, 0.54, 30).rotateX(-Math.PI / 2), disc = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), hoop = new THREE.TorusGeometry(0.36, 0.035, 8, 36).rotateX(Math.PI / 2), tip = new THREE.ConeGeometry(0.16, 0.3, 4).rotateX(Math.PI), flat = (c: string, o: number) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false, fog: false });
    this.own.push(ring, disc, hoop, tip); this.dark = new THREE.Mesh(disc, this.keep(flat("#1B0F2E", 0.4))); this.dark.renderOrder = 4; this.glow = new THREE.Mesh(hoop, this.keep(flat("#FFE08A", 0.9))); this.arrow = new THREE.Mesh(tip, this.keep(flat("#FFE08A", 0.95))); this.arrow.visible = false;
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(ring, this.keep(flat("#fff", 0.85))); m.renderOrder = 5; m.visible = false; this.feet.push(m); this.root.add(m); } this.root.add(this.ball, this.dark, this.glow, this.arrow);
  }
  private keep<T extends THREE.Material>(m: T) { this.own.push(m); return m; }
  rows(m: HoopMatch, now: number, rows: readonly number[][]) { for (const [i, x, y, z, yaw, vx, vz] of rows) { const s = m.seats[i]; if (!s) continue; let l = this.snaps.get(s.pid); if (!l) this.snaps.set(s.pid, l = []); if (!l.length || l[l.length - 1].t < now) l.push({ t: now, x, y, z, yaw, vx, vz }); if (l.length > 12) l.shift(); } }
  update(m: HoopMatch, now: number, dt: number, you: string, cam: THREE.Camera, figure: (pid: string) => Avatar | null) {
    const t = now - INTERP_MS / 1000, seats: { x: number; y: number; z: number; yaw: number; speed: number; team: Team; a: Avatar | null }[] = [], me = m.seats.findIndex((s) => s.pid === you), b = m.ball;
    for (const [id, a] of this.bots) if (!m.seats.some((s) => s.pid === id)) { a.root.removeFromParent(); a.dispose(); this.bots.delete(id); this.snaps.delete(id); }
    for (const s of m.seats) {
      let a = figure(s.pid), speed = 0;
      if (!a && s.bot !== undefined) { a = this.bots.get(s.pid) ?? null;
        if (!a) { const d = BOTS[s.bot % BOTS.length]; a = new Avatar(this.assets, this.quality, { ...lookOf(d.look), off: [], hat: true } as never, d.name); this.bots.set(s.pid, a); this.root.parent?.add(a.root); }
        const l = this.snaps.get(s.pid) ?? []; while (l.length > 2 && l[1].t <= t) l.shift(); const p = l[0], q = l[1] ?? p; a.root.visible = !!p; if (p) { const k = q.t > p.t ? Math.max(0, Math.min(1.25, (t - p.t) / (q.t - p.t))) : 0, yaw = p.yaw + turnTo(p.yaw, q.yaw) * Math.min(1, k), y = p.y + (q.y - p.y) * k; speed = Math.hypot(q.vx, q.vz); a.root.position.set(p.x + (q.x - p.x) * k, y, p.z + (q.z - p.z) * k); a.root.rotation.set(0, yaw + Math.PI, 0);
          a.update(dt, { speed: speed < 0.15 ? 0 : speed, flags: y < 0.05 ? FLAG.grounded : 0, emote: this.mood(m, s.team), pitch: 0, vy: q.t > p.t ? (q.y - p.y) / (q.t - p.t) : 0, vx: q.vx, vz: q.vz } as never); a.label.visible = a.root.position.distanceTo(cam.position) > 5.6; }
      }
      const r = a?.root; if (a && s.reach && this.reach.get(s.pid) !== s.reach) { this.reach.set(s.pid, s.reach); if (now - s.reach < 0.5) a.trigger("push"); }
      seats.push({ x: (r?.position.x ?? HOOPS.x) - HOOPS.x, y: r?.position.y ?? 0, z: (r?.position.z ?? HOOPS.z) - HOOPS.z, yaw: (r?.rotation.y ?? 0) - Math.PI, speed, team: s.team, a });
    }
    this.feet.forEach((f, i) => { const s = seats[i]; f.visible = !!s && m.phase === "play"; if (!s) return; f.position.set(s.x, 0.05, s.z); const c = (f.material as THREE.MeshBasicMaterial).color; if (i === me) c.set("#FFE08A"); else c.set(TEAM[s.team]); f.scale.setScalar(i === me ? 1.15 : 1); });
    if (me >= 0 && m.phase === "play") { sportArm.kind = "basket"; sportArm.ball = false; sportArm.gold = false; sportArm.draw = 0; } const team = me >= 0 ? m.seats[me].team : 0; this.glow.visible = m.phase === "play" && me >= 0; this.glow.position.set(0, HOOPS.rim + 0.02, aimZ(team)); this.glow.scale.setScalar(1 + Math.sin(now * 4) * 0.06);
    // the ball
    this.ball.visible = this.dark.visible = !!b; this.arrow.visible = false; hoopOut.has = false; hoopOut.mate = false; if (b) {
      const p = this.ball.position; let by = -1;
      if (b.k === "held") { const s = seats[b.by], h = m.seats[b.by]; by = b.by; if (s) { const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw), up = !!h.charge || s.y > 0.12; if (b.by === me) { const run = s.speed > 0.5 && !up; sportArm.ball = !run; sportArm.draw = h.charge || hoopOut.since ? Math.max(0.15, Math.min(1, (now - (hoopOut.since || h.charge || now)) / HOOPS.fill)) : 0; this.ball.visible = run; if (run) { const w = now * 4.6, hop = Math.abs(Math.cos(w)), n = Math.floor(w / Math.PI + 0.5); p.set(s.x + fx * 0.95 - fz * 0.24, HOOPS.ball + hop * 0.95, s.z + fz * 0.95 + fx * 0.24); if (n !== this.was.hop) { this.was.hop = n; this.say("sport_bounce", HOOPS.x + p.x, 0.1, HOOPS.z + p.z, 0.5, 1.15); } } else p.set(s.x + fx * 0.3, s.y + 1.3, s.z + fz * 0.3); } else if (up) p.set(s.x + fx * 0.22, s.y + 1.78, s.z + fz * 0.22); else { const w = now * 4.4, hop = Math.abs(Math.cos(w)), n = Math.floor(w / Math.PI + 0.5); p.set(s.x + fx * 0.42 - fz * 0.3, HOOPS.ball + hop * 0.72, s.z + fz * 0.42 + fx * 0.3); if (n !== this.was.hop) { this.was.hop = n; this.say("sport_bounce", HOOPS.x + p.x, 0.1, HOOPS.z + p.z, 0.5, 1.15); } } } }
      else { const q = flyAt(b, now - 0.03); p.set(q[0], q[1], q[2]); this.ball.rotation.x -= dt * (b.rest ? 0 : 7); if (b.t0 !== this.was.t0) { this.was.t0 = b.t0; if (b.by !== undefined && now - b.t0 < 0.6) seats[b.by]?.a?.trigger("throw"); } }
      if (by !== this.was.by) { this.was.by = by; this.from.copy(this.last); this.mixAt = now; } const k = (now - this.mixAt) / 0.11; if (k >= 0 && k < 1) p.lerpVectors(this.from, p.clone(), k); this.last.copy(p); this.dark.position.set(p.x, 0.048, p.z); this.dark.scale.setScalar(0.17 + p.y * 0.045);
      if (me >= 0 && m.phase === "play") { const s = seats[me]; hoopOut.has = b.k === "held" && b.by === me; hoopOut.ours = m.own === team; const d = Math.hypot(s.x, aimZ(team) - s.z); hoopOut.half = greenHalf(d, guardOf(s.x, s.z, s.team, seats), s.speed > 4.4); hoopOut.three = d > HOOPS.arc;
        if (hoopOut.has) { let best = -1, score = -9; seats.forEach((o, i) => { if (i === me || o.team !== team) return; const dx = o.x - s.x, dz = o.z - s.z, e = Math.hypot(dx, dz) || 1, v = (-Math.sin(hoopOut.yaw) * dx - Math.cos(hoopOut.yaw) * dz) / e - e * 0.012; if (v > score) { score = v; best = i; } }); if (best >= 0) { hoopOut.mate = true; this.arrow.visible = true; this.arrow.position.set(seats[best].x, seats[best].y + 2.35 + Math.sin(now * 6) * 0.06, seats[best].z); } } }
      hoopOut.ball.x = HOOPS.x + p.x; hoopOut.ball.z = HOOPS.z + p.z;
    }
  }
  private mood(m: HoopMatch, t: Team) { return m.phase !== "over" ? "" : (m.points[0] > m.points[1]) === (t === 0) ? "cheer" : "cry"; }
  dispose() { for (const a of this.bots.values()) { a.root.removeFromParent(); a.dispose(); } this.bots.clear(); this.root.removeFromParent(); for (const o of this.own) o.dispose(); }
}
