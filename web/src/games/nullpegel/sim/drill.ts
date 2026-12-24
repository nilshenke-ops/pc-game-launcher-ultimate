// Training aids on top of a running training match: own targets, repeating a throw, testing the reaction, watching the recoil.
import type { Game, Nade, Player } from "./game";
import { DRILL } from "./data";

export type Pose = "stand" | "duck" | "walk" | "strafe";
export const POSES: Pose[] = ["stand", "duck", "walk", "strafe"];
export interface React { n: number; state: "wait" | "show" | "done"; at: number; shots: number[]; hits: number[]; early: number; target: number }
export interface Spray { right: number; up: number; mouseRight: number; mouseUp: number }

export class Drill {
  /** Kind of the next target. */ pose: Pose = "stand";
  react: React | null = null; /** shots of the running burst: what the weapon did and what the mouse did against it, in degrees */ spray: Spray[] = [];
  private spot: { x: number; y: number; z: number; yaw: number; pitch: number } | null = null; private aim: [number, number] = [0, 0]; lastShot = -9;
  constructor(private g: Game, private me: Player) {}
  get own() { return this.g.players.filter((p) => p.drill && !p.fixed); }
  /** A target where the person looks, facing them. Not inside walls and not on top of somebody. */
  place(): boolean {
    const { g, me } = this, w = g.world, dx = -Math.sin(me.yaw) * Math.cos(me.pitch), dy = Math.sin(me.pitch), dz = -Math.cos(me.yaw) * Math.cos(me.pitch), far = Math.min(DRILL.reach, w.trace(me.x, me.eye, me.z, dx, dy, dz, DRILL.reach).dist);
    if (this.own.length >= DRILL.most) g.remove(this.own[0]);
    for (let d = far - 0.5; d > 1.5; d -= 0.4) { const x = me.x + dx * d, z = me.z + dz * d, y = w.top(x, z, me.eye + dy * d + 0.1); if (this.free(x, y, z)) { this.put(x, y, z, this.pose); return true; } }
    return false;
  }
  private free(x: number, y: number, z: number) { return y > -1.5 && this.g.world.room(x, z, 0.36, y, 1.85) && !this.g.players.some((p) => p.alive && Math.hypot(p.x - x, p.z - z) < 0.8 && Math.abs(p.y - y) < 1.8); }
  private put(x: number, y: number, z: number, pose: Pose | "react") { const p = this.g.addTarget(x, y, z, Math.atan2(-(this.me.x - x), -(this.me.z - z)), pose); return p; }
  clear() { for (const p of this.own) this.g.remove(p); this.react = null; }
  /** Remember where the last throw came from, also for going back there. */
  back(): { yaw: number; pitch: number } | null { const s = this.spot, m = this.me; if (!s) return null; m.x = m.px = s.x; m.y = m.py = s.y; m.z = m.pz = s.z; m.vx = m.vy = m.vz = 0; return s; }
  /** The last grenade once more: exactly the same start, whatever the person does meanwhile. */
  again(): Nade | null { return this.g.rethrow(); }
  /** Everything as at the beginning: targets, doors, grenades, hits. */
  reset() { this.clear(); this.spray = []; const g = this.g; for (const c of g.clouds) c.end = 0; g.nades = []; g.world.fire.fill(0); g.mend(); this.me.hp = 100; this.me.armor = 100; this.me.flashEnd = 0; }
  startReact() { for (const p of this.own) if (p.drill === "react") this.g.remove(p); this.react = { n: 0, state: "wait", at: this.g.time + DRILL.wait[0] + this.g.r() * (DRILL.wait[1] - DRILL.wait[0]), shots: [], hits: [], early: 0, target: -1 }; }
  /** Once per tick, before the events are handed on. */
  step() {
    const { g, me } = this;
    for (const e of g.events) {
      if (e.t === "throw" && e.id === me.id) this.spot = { x: me.x, y: me.y, z: me.z, yaw: me.yaw, pitch: me.pitch };
      if (e.t === "shot" && e.id === me.id) {
        if (g.time - this.lastShot > 0.45) { this.spray = []; this.aim = [me.yaw, me.pitch]; } this.lastShot = g.time;
        // the kick after this shot has already been added: what the next shot would be off without the mouse
        if (this.spray.length < 200) this.spray.push({ right: me.punchY * 2, up: me.punchP * 2, mouseRight: -Math.atan2(Math.sin(me.yaw - this.aim[0]), Math.cos(me.yaw - this.aim[0])) * 180 / Math.PI, mouseUp: (me.pitch - this.aim[1]) * 180 / Math.PI });
        const r = this.react; if (r?.state === "wait") r.early++; if (r?.state === "show" && r.shots.length === r.n) r.shots.push(g.time - r.at);
      }
      const r = this.react; if (r?.state === "show" && e.t === "hit" && e.attacker === me.id && e.victim === r.target) { if (r.shots.length === r.n) r.shots.push(g.time - r.at); r.hits.push(g.time - r.at); this.next(r); }
    }
    const r = this.react; if (!r || r.state === "done") return;
    if (r.state === "wait" && g.time >= r.at) {
      for (let i = 0; i < 24; i++) { const a = me.yaw + (g.r() - 0.5) * DRILL.fan, d = DRILL.near + g.r() * (DRILL.far - DRILL.near) * (1 - i / 30), x = me.x - Math.sin(a) * d, z = me.z - Math.cos(a) * d, y = g.world.top(x, z, me.y + 0.6); if (Math.abs(y - me.y) > 1.2 || !this.free(x, y, z) || !g.world.los(me.x, me.eye, me.z, x, y + 1.5, z)) continue; r.target = this.put(x, y, z, "react").id; r.state = "show"; r.at = g.time; return; }
      r.at = g.time + 0.3; // no free view here: look on
    } else if (r.state === "show" && g.time - r.at > DRILL.patience) { if (r.shots.length === r.n) r.shots.push(DRILL.patience); r.hits.push(DRILL.patience); this.next(r); }
  }
  private next(r: React) { const p = this.g.byId(r.target); if (p) this.g.remove(p); r.n++; r.state = r.n >= DRILL.rounds ? "done" : "wait"; r.at = this.g.time + DRILL.wait[0] + this.g.r() * (DRILL.wait[1] - DRILL.wait[0]); }
}
