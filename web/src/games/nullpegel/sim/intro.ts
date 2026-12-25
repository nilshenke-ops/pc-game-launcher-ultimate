// The lesson: seven small tasks on a real map, everything is checked against what the game itself measures.
import type { Game, Player } from "./game";
import { TIMES, WEAPONS } from "./data";
import { mapHelps, type Help } from "./helps";

export type LessonId = "walk" | "stop" | "recoil" | "nade" | "money" | "plant" | "defuse";
export const LESSONS: LessonId[] = ["walk", "stop", "recoil", "nade", "money", "plant", "defuse"];
/** Thresholds of the tasks. */
export const INTRO = { near: 1, fast: 3.4, still: 1.3, window: 0.6, stops: 3, burst: 10, hits: 6, smoke: 4, budget: 4600, keep: 300, pause: 1.4, range: 11 };
export type Note = "" | "tooFast" | "notMoved" | "missed" | "short" | "wide" | "smokeOff" | "noVest" | "noGun" | "boomed" | "good";

export class Intro {
  at = 0; /** steps of the running task: how many of how many */ have = 0; need = 1; note: Note = ""; noteT = -9; done = false; /** time the task was solved, the next one follows shortly after */ solved = -1;
  /** ring on the ground the person should go to */ goal: { x: number; y: number; z: number } | null = null; help: Help | null = null; /** look this way now (set once after moving the person) */ face: { yaw: number; pitch: number } | null = null;
  skipped = 0; readonly started: number; private fastT = -9; private shots = 0; private hits = 0; private shotT = -9; private spots: { x: number; y: number; z: number }[] = []; private nadeId = -1;
  constructor(private g: Game, private me: Player) { this.started = g.time; this.begin(); }
  get id(): LessonId { return LESSONS[Math.min(this.at, LESSONS.length - 1)]; }
  skip() { if (this.done) return; if (this.solved < 0) this.skipped++; this.next(); }
  private next() { this.at++; if (this.at >= LESSONS.length) { this.done = true; this.goal = null; this.help = null; this.clear(); } else this.begin(); }
  private say(n: Note) { this.note = n; this.noteT = this.g.time; }
  private win() { if (this.solved >= 0) return; this.solved = this.g.time; this.have = this.need; this.say("good"); }
  private clear() { for (const p of this.g.players.filter((q) => q.dummy)) this.g.remove(p); }
  private put(x: number, z: number, y: number, to: { x: number; z: number }) {
    const m = this.me; m.x = m.px = x; m.z = m.pz = z; m.y = m.py = this.g.world.top(x, z, y + 0.6); m.vx = m.vy = m.vz = 0; this.face = { yaw: Math.atan2(-(to.x - x), -(to.z - z)), pitch: 0 };
  }
  /** A place in front of the person with a free view, about this far away. */
  private ahead(far: number, side = 0) {
    const { g, me } = this, w = g.world, yaw = this.face?.yaw ?? me.yaw; let best: { x: number; y: number; z: number } | null = null, off = 1e9;
    for (let a = -0.9; a <= 0.9; a += 0.1) for (let d = far - 4; d <= far + 4; d += 1) {
      const x = me.x - Math.sin(yaw + a + side) * d, z = me.z - Math.cos(yaw + a + side) * d, y = w.top(x, z, me.y + 0.6); if (Math.abs(y - me.y) > 0.6 || y <= w.waterAt(x, z) || !w.room(x, z, 0.4, y, 1.85) || !w.los(me.x, me.eye, me.z, x, y + 1.4, z)) continue;
      const o = Math.abs(d - far) + Math.abs(a) * 6; if (o < off) { off = o; best = { x, y, z }; }
    }
    return best ?? { x: me.x - Math.sin(yaw) * 5, y: me.y, z: me.z - Math.cos(yaw) * 5 };
  }
  private target() { const q = this.ahead(INTRO.range); this.g.addTarget(q.x, q.y, q.z, Math.atan2(-(this.me.x - q.x), -(this.me.z - q.z)), "stand"); }
  private begin() {
    const { g, me } = this, m = g.world.m, s = m.start ?? m.spawns[1][0]; this.solved = -1; this.have = 0; this.need = 1; this.note = ""; this.goal = null; this.help = null; this.shots = this.hits = 0; this.clear(); me.hp = 100; me.squad = 0; me.resonator = false; g.nades = []; const id = this.id;
    if (id === "walk") { me.nades = []; this.put(s.x, s.z, s.y ?? 0, m.aim); this.spots = [this.ahead(6, 0.5), this.ahead(9, -0.5), this.ahead(5)]; this.need = 3; this.goal = this.spots[0]; }
    if (id === "stop" || id === "recoil") { this.put(s.x, s.z, s.y ?? 0, m.aim); this.arm(); this.target(); this.need = id === "stop" ? INTRO.stops : INTRO.hits; }
    if (id === "nade") { const h = mapHelps(g).find((q) => q.kind === "nebel"); if (!h) { this.next(); return; } this.help = h; const c = this.beside(h); this.put(c.x, c.z, h.y, h.to); me.nades = ["nebel"]; me.nade = "nebel"; me.slot = 4; this.goal = { x: h.x, y: h.y, z: h.z }; }
    if (id === "money") { this.put(s.x, s.z, s.y ?? 0, m.aim); me.primary = null; me.nades = []; me.armor = 0; me.helmet = false; me.kit = false; me.bought = []; me.money = INTRO.budget; me.slot = 2; this.need = 2; }
    if (id === "plant") { const q = m.sites[0], c = q.center, f = this.entry(c, q.y ?? 0); me.squad = 1; this.put(f.x, f.z, f.y, c); if (!me.primary) this.arm(); me.resonator = true; g.res = { state: "carried", carrier: me.id, x: me.x, y: me.y, z: me.z, site: null, fuseEnd: 0, beep: 0, plantedBy: -1, seen: false }; g.phase = "live"; this.goal = { x: c.x, y: g.world.top(c.x, c.z, (q.y ?? 0) + 0.6), z: c.z }; }
    if (id === "defuse") this.arrive();
  }
  private arm() { const { g, me } = this; me.primary = g.newGun("lotse", me); me.slot = 1; }
  private beside(h: Help) { for (const [dx, dz] of [[0, 2.5], [2, 1], [-2, 1], [0, -2], [1, 0]]) if (this.g.world.room(h.x + dx, h.z + dz, 0.4, h.y, 1.85)) return { x: h.x + dx, z: h.z + dz }; return h; }
  /** Somewhere in the open about nine metres from here, with a view of it. */
  private entry(c: { x: number; z: number }, y: number) { const w = this.g.world, cy = w.top(c.x, c.z, y + 0.6); let best = { x: c.x, y: cy, z: c.z }, off = 1e9; for (let a = 0; a < 6.28; a += 0.2) for (const d of [7, 8, 9, 10, 6, 5, 4]) { const x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d, h = w.top(x, z, cy + 0.6), o = Math.abs(d - 9); if (o < off && Math.abs(h - cy) < 0.5 && h > w.waterAt(x, z) && w.room(x, z, 0.4, h, 1.85) && w.los(x, h + 1.5, z, c.x, cy + 0.4, c.z)) { off = o; best = { x, y: h, z }; } } return best; }
  /** Defence side: the resonator is ticking, with a tool roll it takes half the time. If the last task was skipped it is put there now. */
  private arrive() {
    const { g, me } = this, m = g.world.m, q = m.sites[0], r = g.res, own = r.state === "planted", x = own ? r.x : q.center.x, z = own ? r.z : q.center.z, y = g.world.top(x, z, (own ? r.y : q.y ?? 0) + 0.6), f = this.entry({ x, z }, y);
    g.res = { state: "planted", carrier: -1, x, y, z, site: q.id, fuseEnd: g.time + g.rules.fuse, beep: g.time, plantedBy: -1, seen: true }; g.phase = "planted"; me.squad = 0; me.kit = true; if (me.slot === 5) me.slot = me.primary ? 1 : 2; this.put(f.x, f.z, f.y, { x, z }); this.goal = { x, y, z };
  }
  /** Once per tick after the game, before the events are handed on. */
  step() {
    const { g, me } = this; if (this.done) return; const id = this.id, t = g.time, v = Math.hypot(me.vx, me.vz); if (v > INTRO.fast) this.fastT = t;
    if (!me.alive) { me.alive = true; me.hp = 100; } for (const p of g.players) if (p.dummy && p.alive) p.hp = 1000;
    if (this.solved >= 0) { if (t - this.solved > INTRO.pause) this.next(); return; }
    if (this.goal && id === "walk" && Math.hypot(me.x - this.goal.x, me.z - this.goal.z) < INTRO.near) { this.have++; if (this.have >= this.need) { this.goal = null; this.win(); } else this.goal = this.spots[this.have]; }
    if (id === "recoil" && this.shots && t - this.shotT > 0.45) { if (this.shots < INTRO.burst) this.say("short"); else if (this.hits >= INTRO.hits) this.win(); else this.say("wide"); this.shots = this.hits = 0; if (this.solved < 0) this.have = 0; }
    if (id === "money") { const gun = me.primary && WEAPONS[me.primary.id].slot === "primary", vest = me.armor > 0; this.have = (gun ? 1 : 0) + (vest ? 1 : 0); if (gun && vest) this.win(); }
    if (id === "nade" && !me.nades.length && !g.nades.length && this.nadeId < 0 && t - this.shotT > 0.5) { me.nades = ["nebel"]; me.nade = "nebel"; me.slot = 4; }
    if (id === "defuse" && g.res.state === "planted" && g.res.fuseEnd - t < 1) { this.say("boomed"); g.res.fuseEnd = t + g.rules.fuse; }
    let shot = false;
    for (const e of g.events) {
      if (e.t === "shot" && e.id === me.id) {
        shot = true; if (id === "recoil") { if (!this.shots) this.hits = 0; this.shots++; this.shotT = t; this.need = INTRO.hits; }
        if (id === "stop") { if (v > INTRO.still) this.say("tooFast"); else if (t - this.fastT > INTRO.window) this.say("notMoved"); else this.say("missed"); }
      }
      if (e.t === "hit" && e.attacker === me.id) { if (id === "recoil") { this.hits++; this.have = Math.min(this.need, this.hits); } if (id === "stop" && (shot || this.note === "missed") && this.note === "missed") { this.have++; this.fastT = -9; this.say("good"); if (this.have >= this.need) this.win(); } }
      if (e.t === "throw" && e.id === me.id) this.nadeId = 1;
      if (e.t === "pop" && id === "nade" && this.help) { const h = this.help.to; this.nadeId = -1; this.shotT = t; if (Math.hypot(e.x - h.x, e.z - h.z) < INTRO.smoke) this.win(); else this.say("smokeOff"); }
      if (e.t === "plant" && id === "plant") { g.res.seen = true; this.win(); }
      if (e.t === "defused" && id === "defuse") this.win();
    }
  }
  get seconds() { return Math.round(this.g.time - this.started); }
  get left() { return this.id === "defuse" && this.g.res.state === "planted" ? this.g.res.fuseEnd - this.g.time : 0; }
  static readonly plantTime = TIMES.plant;
}
