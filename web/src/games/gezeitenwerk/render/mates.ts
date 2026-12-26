// The others in the same world: a pilot for each, a moment behind so that the way between two messages is smooth.
import type * as THREE from "three";
import type { Mate, Pose } from "../net/coop";
import type { Sim } from "../sim/sim";
import { Pilot, type PilotPose } from "./pilot";
const LATE = 160, turn = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** where somebody was at a given moment */
export function between(l: { t: number; p: Pose }[], t: number): Pose | null {
  if (!l.length) return null; let i = l.length - 1; while (i > 0 && l[i].t > t) i--; const a = l[i], b = l[i + 1]; if (!b || t <= a.t) return a.p; if (Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z) > 30) return b.p; const k = Math.min(1, (t - a.t) / Math.max(1, b.t - a.t)), m = (x: number, y: number) => x + (y - x) * k;
  return { ...b.p, x: m(a.p.x, b.p.x), y: m(a.p.y, b.p.y), z: m(a.p.z, b.p.z), vx: m(a.p.vx, b.p.vx), vz: m(a.p.vz, b.p.vz), yaw: turn(a.p.yaw, b.p.yaw, k), pitch: m(a.p.pitch, b.p.pitch) };
}
interface One { pilot: Pilot; walk: number; dip: number; air: number; at: Pose | null; swing: number }
export class Mates {
  private m = new Map<number, One>();
  constructor(private scene: THREE.Scene) {}
  /** the place somebody is shown at */
  where(seat: number): Pose | null { return this.m.get(seat)?.at ?? null; }
  update(dt: number, l: Mate[], sim: Sim) {
    for (const [s, o] of this.m) if (!l.some((q) => q.seat === s)) { o.pilot.dispose(); this.m.delete(s); } const t = performance.now() - LATE;
    for (const q of l) {
      let o = this.m.get(q.seat); if (!o) { o = { pilot: new Pilot(this.scene, q.coat), walk: 0, dip: 0, air: 0, at: null, swing: 0 }; this.m.set(q.seat, o); }
      let p = between(q.track, t); if (!p) { const c = sim.g.crew?.[q.id]?.p; if (!c || !q.id) { o.pilot.root.visible = false; continue; } p = { x: c.x, y: c.y, z: c.z, yaw: 0, pitch: 0, vx: 0, vy: 0, vz: 0, pose: "stand", ground: true, crouched: false, slide: 0, swing: 0, lamp: false, helmet: false }; }
      const still = t - (q.track.at(-1)?.t ?? 0) > 400, v = still ? 0 : Math.hypot(p.vx, p.vz); if (p.ground) { o.walk += v * dt; if (o.air < -3) o.dip = Math.min(1, -o.air / 12); o.air = 0; } else o.air = p.vy; o.dip = Math.max(0, o.dip - dt * 2.4); o.at = p; o.swing = p.swing > o.swing ? p.swing : Math.max(0, o.swing - dt * 3.2); o.pilot.dress(q.coat); o.pilot.root.visible = p.pose !== "tube";
      const ride = p.pose === "ride", cart = ride ? sim.g.vehicles.find((v) => v.kind === "wagen" && Math.hypot(v.x - p.x, v.z - p.z) < 3) : undefined, a = cart ? (cart.rot * Math.PI) / 180 : 0; /* behind the wheel */ o.pilot.update(dt, cart ? { x: cart.x + Math.sin(a) * 0.95, y: cart.y + 1.05, z: cart.z + Math.cos(a) * 0.95 } : p, { pose: (ride ? "stand" : p.pose) as PilotPose, speed: ride ? 0 : v, walk: o.walk, ground: p.ground || ride, vy: p.vy, crouched: ride || p.crouched, slide: p.slide, y: p.y, dip: o.dip, lamp: p.lamp, swing: o.swing }, ride ? 0 : p.vx, ride ? 0 : p.vz, cart ? a + Math.PI : p.yaw, p.pitch, p.helmet);
    }
  }
  dispose() { for (const o of this.m.values()) o.pilot.dispose(); this.m.clear(); }
}
