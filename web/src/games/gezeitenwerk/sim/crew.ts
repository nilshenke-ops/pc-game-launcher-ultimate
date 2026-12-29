// Several people in one world. Every machine runs the same simulation; what a person does arrives as a command with a name on it.
// The world (inside) only knows agreed values. What one person sees (outside) may run ahead: the own position, the cart being driven, the sky of a cut scene.
import { BUILD } from "../data/buildings";
import { RESEARCH } from "../data/progress";
import { exec, type Cmd, type Res } from "./commands";
import { dayAt } from "./env";
import type { Sim } from "./sim";
import type { GameState, Player, Rights, Vehicle } from "./types";

/** things only the host may put into the stream */
export type Op = Cmd | { t: "at"; x: number; y: number; z: number } | { t: "tally"; k: string; n: number } | { t: "join"; name: string; coat: number } | { t: "rights"; v: Rights };
export const MAX_CREW = 4;
const FIELDS = ["x", "y", "z", "rot", "pitch", "speed", "dist", "state", "on"] as const;
type Pos = Pick<Vehicle, (typeof FIELDS)[number]>;
const pos = (v: Vehicle) => Object.fromEntries(FIELDS.map((k) => [k, v[k]])) as unknown as Pos;

/** what a new person brings along */
export function newcomer(sim: Sim, at: Player): Player {
  let n = 24; for (const r of RESEARCH) if (sim.g.prog.research.includes(r.id)) n += r.effect.slots ?? 0;
  const inv: Player["inv"] = Array(n).fill(null); inv[0] = { i: "handpickel", n: 1 };
  return { x: at.x, y: at.y, z: at.z, yaw: at.yaw, pitch: 0, hp: 100, air: 40, inv, bar: ["handpickel", ...Array(9).fill(null)], suit: false };
}

export class Table {
  private lead: Player; private local: Player; private sky: { forced?: string; day0: number }; private tide: Sim["tide"]; private depth = 0;
  /** carts somebody steers: the agreed place, and the one shown here */ private carts = new Map<Vehicle, { real: Pos; shown: Pos }>(); mine: Vehicle | null = null;
  constructor(readonly sim: Sim, /** "" is the host */ readonly me: string) {
    const g = sim.g; this.lead = g.player; const own = me ? g.crew?.[me]?.p : g.player; if (!own) throw new Error("crew"); this.local = { ...own }; this.sky = { forced: g.weather.forced, day0: g.day0 }; this.tide = sim.tide; g.player = this.local; this.watch();
  }
  person(who: string): Player | undefined { return who ? this.sim.g.crew?.[who]?.p : this.lead; }
  /** runs with the agreed values only */
  inside<T>(f: () => T): T {
    if (this.depth) return f(); const { sim } = this, g = sim.g, seen = { forced: g.weather.forced, day0: g.day0 }, was = this.sky;
    this.depth = 1; g.player = this.lead; g.weather.forced = was.forced; g.day0 = was.day0; sim.tide = this.tide; for (const [v, c] of this.carts) { c.shown = pos(v); Object.assign(v, c.real); }
    try { return f(); } finally {
      this.depth = 0; g.player = this.local; this.sky = { forced: g.weather.forced, day0: g.day0 }; this.tide = sim.tide;
      if (seen.forced !== was.forced) g.weather.forced = seen.forced; if (seen.day0 !== was.day0) { g.day0 = seen.day0; sim.day = dayAt(sim.sec, g.day0); } this.watch();
    }
  }
  /** carts with somebody at the wheel are shown smoothly, not in the steps of the network */
  private watch() {
    for (const v of this.sim.g.vehicles) { const c = this.carts.get(v); if (v.state === "fahrer" || v === this.mine) { const real = pos(v); if (c) { c.real = real; Object.assign(v, c.shown); } else this.carts.set(v, { real, shown: { ...real } }); } else if (c) this.carts.delete(v); }
    for (const v of [...this.carts.keys()]) if (!this.sim.g.vehicles.includes(v)) this.carts.delete(v);
  }
  /** before the figure takes the wheel */
  drive(v: Vehicle) { this.mine = v; if (!this.carts.has(v)) this.carts.set(v, { real: pos(v), shown: pos(v) }); }
  /** is somebody else driving it? */
  taken(v: Vehicle) { return v !== this.mine && this.carts.get(v)?.real.state === "fahrer"; }
  smooth(dt: number) {
    const k = 1 - Math.exp(-dt * 9); for (const [v, c] of this.carts) { if (v === this.mine) continue; const r = c.real; if (Math.hypot(r.x - v.x, r.z - v.z) > 25) { Object.assign(v, r); continue; } for (const f of ["x", "y", "z", "pitch"] as const) v[f] += (r[f] - v[f]) * k; v.rot += (((((r.rot - v.rot) % 360) + 540) % 360) - 180) * k; v.speed = r.speed; v.state = r.state; v.on = r.on; v.dist += (r.dist - v.dist) * k; }
  }
  step() { this.inside(() => this.sim.step()); }
  apply(op: Op, who: string): Res {
    return this.inside(() => {
      const sim = this.sim, g = sim.g, lead = this.lead, c = who ? g.crew?.[who] : undefined;
      if (op.t === "join") { const l = (g.crew ??= {}); if (l[who]) { l[who].name = op.name; l[who].coat = op.coat; } else l[who] = { name: op.name, coat: op.coat, p: newcomer(sim, lead) }; return { ok: true }; }
      if (op.t === "rights") { g.rights = op.v; return { ok: true }; } if (who && !c) return { ok: false, why: "unknown" };
      const p = c ? c.p : lead; if (op.t === "at") { p.x = op.x; p.y = op.y; p.z = op.z; return { ok: true }; } if (op.t === "tally") { sim.stat(op.k, op.n); return { ok: true }; }
      g.player = p; const next = g.next; try {
        const r = exec(sim, op); if (op.t === "plant") sim.cover.fresh.push(op.key);
        if (who && g.next > next) { for (let i = next; i < g.next; i++) { const e = sim.ents.get(i); if (e) e.by = who; } for (const w of g.wires) if (w.id >= next) w.by = who; for (const v of g.vehicles) if (v.id >= next) v.by = who; } return r;
      } finally { g.player = lead; }
    });
  }
  /** takes over the agreed place, after fainting or a new start */
  settle() { const p = this.person(this.me); if (p) for (const k of ["x", "y", "z", "hp", "air"] as const) this.local[k] = p[k]; }
  /** the state as it should be stored: the host stands where they stand now */
  stored<T>(f: () => T): T { return this.inside(() => { const l = this.local, g = this.sim.g; if (this.me) return f(); g.player = { ...this.lead, x: l.x, y: l.y, z: l.z, yaw: l.yaw, pitch: l.pitch, hp: l.hp, air: l.air }; try { return f(); } finally { g.player = this.lead; } }); }
  /** back to playing alone */
  close() { this.inside(() => { for (const [v, c] of this.carts) if (v !== this.mine && c.real.state === "fahrer") { v.state = "halt"; v.speed = 0; } }); const { inv: _i, bar: _b, ...rest } = this.local; void _i; void _b; Object.assign(this.lead, rest); this.sim.g.player = this.lead; }
}

const mix = (h: number, s: string) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const r1 = (n: number) => Math.round(n * 10), sum = (o?: Record<string, number>) => { let n = 0; if (o) for (const k in o) n += o[k]; return Math.round(n); };
/** a short number for the whole world: the same on every machine while all is well. Small rounding differences between browsers do not count. */
export function mark(sim: Sim): number {
  const g: GameState = sim.g, { stats: _s, tutorial: _t, ...prog } = g.prog, part = Math.floor(g.tick / 200) % 8; void _s; void _t; let h = mix(2166136261, JSON.stringify([g.tick, g.rs, g.next, g.ents.length, g.wires.length, prog, g.weather, g.rights, g.markers.length, g.blueprints.length]));
  h = mix(h, JSON.stringify([Object.entries(g.depot).map(([k, n]) => [k, Math.round(n)]).sort(), sim.people().map((p) => p.inv.map((s) => (s ? s.i + s.n : ""))), g.buoys.map((b) => [b.id, b.inv.length]), g.vehicles.map((v) => [v.id, v.kind, v.stops.length, v.path?.length ?? 0])]));
  g.ents.forEach((e, i) => { if (i % 8 === part) h = mix(h, `${e.id}${e.def}${e.rec ?? ""}${e.on ? 1 : 0}${r1(e.x)},${r1(e.z)}`); if (i % 8 === part && !e.p && BUILD[e.def].kind === "storage") h = mix(h, `${sum(e.inv)}`); }); return h;
}
