// Playing together. The host's world counts: it checks and orders every command and hands out the time.
// Guests run the same simulation a blink behind; a check number shows when they drift apart, then they get the world anew.
import { decode, encode } from "../save/codec";
import type { Cmd, Res } from "../sim/commands";
import { mark, MAX_CREW, Table, type Op } from "../sim/crew";
import { Sim } from "../sim/sim";
import { DT, type Rights, type Vehicle } from "../sim/types";
import type { Geo } from "../world/geo";
import { check } from "./guard";
import { pack, publicId, unpack, type Link, type RoomPeer } from "./line";

/** both sides must speak the same language */ export const PROTOCOL = 1;
export interface Pose { x: number; y: number; z: number; yaw: number; pitch: number; vx: number; vy: number; vz: number; pose: string; ground: boolean; crouched: boolean; slide: number; swing: number; lamp: boolean; helmet: boolean }
export interface Mate { seat: number; id: string; name: string; coat: number; here: boolean; /** newest places, oldest first */ track: { t: number; p: Pose }[] }
export interface CoopEvents {
  /** a line for the screen: key and what goes in */ say: (key: string, kind: "ok" | "bad" | "info", ...a: (string | number)[]) => void;
  /** a guest got a world, the first or a corrected one */ world: (sim: Sim, first: boolean) => void; /** it is over */ over: (why: string) => void; /** list of people changed */ people: () => void; ping: (name: string, x: number, y: number, z: number) => void; /** after every step and every command from outside */ drain: () => void; /** own cart was refused */ thrown: () => void;
}
type Logged = [tick: number, who: string, q: number, ok: 0 | 1, op: Op];
interface Beat { k: "t"; s: number; n: number; c?: Logged[]; h?: [number, number] }
interface Snap { k: "snap"; s: number; me: string; name: string; people: [number, string, string, number][]; z: string }
type FromGuest = { k: "hi"; v: number; app: string; key: string; name: string; coat: number } | { k: "c"; q: number; op: Cmd } | { k: "tally"; l: Record<string, number> } | { k: "sync" };
type Any = Beat | Snap | FromGuest | { k: "p"; p: unknown[] } | { k: "m"; x: number; y: number; z: number } | { k: "no"; q: number; why: string } | { k: "bye"; why: string } | { k: "who"; l: [number, string, string, number][] };
const POSES = ["stand", "swim", "fly", "glide", "climb", "zip", "ride", "tube", "rope", "mantle"], r2 = (n: number) => Math.round(n * 100) / 100, fin = (v: unknown, m = 3000): v is number => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= m;
const flat = (p: Pose): unknown[] => [r2(p.x), r2(p.y), r2(p.z), r2(p.yaw), r2(p.pitch), r2(p.vx), r2(p.vy), r2(p.vz), POSES.indexOf(p.pose), (p.ground ? 1 : 0) + (p.crouched ? 2 : 0) + (p.lamp ? 4 : 0) + (p.helmet ? 8 : 0), r2(p.slide), r2(p.swing)];
function unflat(a: unknown): Pose | null { if (!Array.isArray(a) || a.length !== 12 || !a.every((v) => fin(v))) return null; const n = a as number[], f = n[9]; return { x: n[0], y: n[1], z: n[2], yaw: n[3], pitch: n[4], vx: n[5], vy: n[6], vz: n[7], pose: POSES[n[8]] ?? "stand", ground: !!(f & 1), crouched: !!(f & 2), lamp: !!(f & 4), helmet: !!(f & 8), slide: n[10], swing: n[11] }; }
const label = (s: unknown) => [...String(s ?? "")].filter((c) => c >= " " && !"<>".includes(c)).join("").trim().slice(0, 24) || "?";
const TALLY = new Set(["walked", "dived", "glided", "photos"]);

abstract class Coop {
  tab!: Table; mates = new Map<number, Mate>(); link!: Link; seat = -1; protected clock = 0; private postT = 0; private driveT = 0; protected counted: Record<string, number> = {}; protected ride: Vehicle | null = null;
  constructor(protected on: CoopEvents) {}
  /** the cart being driven */ get riding() { return this.ride; }
  abstract readonly host: boolean; abstract run(c: Cmd, done?: (r: Res) => void): void; abstract advance(dt: number): void; abstract message(d: unknown, from: number): void; protected abstract flushTally(l: Record<string, number>): void;
  get list() { return [...this.mates.values()].filter((m) => m.here); }
  tally(k: string, n: number) { this.counted[k] = (this.counted[k] ?? 0) + n; }
  /** where the own figure is; sent about twelve times a second */
  place(dt: number, p: Pose) { this.postT += dt; if (this.postT >= 0.08 && this.list.length) { this.postT = 0; this.link.send({ k: "p", p: flat(p) }); } if (this.ride) { this.driveT += dt; if (this.driveT >= 0.1) { this.driveT = 0; this.steer(this.ride, "fahrer"); } } if (this.tab) this.tab.smooth(dt); }
  protected heard(from: number, a: unknown): Pose | null { const m = this.mates.get(from), p = unflat(a); if (!m || !p) return null; m.track.push({ t: performance.now(), p }); if (m.track.length > 12) m.track.shift(); return p; }
  point(x: number, y: number, z: number) { this.link.send({ k: "m", x: r2(x), y: r2(y), z: r2(z) }); }
  protected pointed(from: number, d: { x: unknown; y: unknown; z: unknown }) { const m = this.mates.get(from); if (m && fin(d.x) && fin(d.y) && fin(d.z)) this.on.ping(m.name, d.x, d.y, d.z); }
  // ---- carts ----
  drive(v: Vehicle) { if (v.kind !== "wagen") return; if (this.ride && this.ride !== v) this.park(); this.tab.drive(v); this.ride = v; this.run({ t: "vehicle", id: v.id, v: { state: "fahrer", on: false } }, (r) => { if (!r.ok && this.ride === v) { this.ride = null; this.tab.mine = null; this.on.thrown(); } }); }
  park() { const v = this.ride; if (!v) return; this.ride = null; this.steer(v, "halt", () => { if (this.ride !== v && this.tab.mine === v) this.tab.mine = null; }); }
  private steer(v: Vehicle, state: Vehicle["state"], done?: () => void) { const o = { x: r2(v.x), y: r2(v.y), z: r2(v.z), rot: r2(v.rot), dist: r2(v.dist), pitch: r2(v.pitch), speed: state === "halt" ? 0 : r2(v.speed), state, on: false }; this.run({ t: "vehicle", id: v.id, v: o }, done && (() => done())); }
}

export class Host extends Coop {
  readonly host = true; private log: Logged[] = []; private s = 0; private hash: [number, number] | undefined; private ids = new Map<number, string>(); private banned = new Set<string>(); private driver = new Map<number, string>(); private budget = new Map<number, { t: number; n: number }>(); private at = 0; private sync = new Map<number, number>();
  constructor(sim: Sim, private name: string, private coat: number, private app: string, on: CoopEvents) { super(on); this.tab = new Table(sim, ""); if (!sim.g.rights) sim.g.rights = "all"; }
  private exec(op: Op, who: string, q = 0): Res { const text = JSON.stringify(op), r = this.tab.apply(op, who); this.log.push([this.tab.sim.g.tick, who, q, r.ok ? 1 : 0, JSON.parse(text)]); return r; }
  /** the agreed place of somebody, only when it matters */
  private moved(who: string, p: { x: number; y: number; z: number }) { const c = this.tab.person(who); if (c && Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z) > 0.4) this.exec({ t: "at", x: r2(p.x), y: r2(p.y), z: r2(p.z) }, who); }
  run(c: Cmd, done?: (r: Res) => void) {
    if (c.t === "vehicle") { const d = this.driver.get(c.id); if (d !== undefined && d !== "") { done?.({ ok: false, why: "driven" }); return; } if (c.v.state === "fahrer") this.driver.set(c.id, ""); else if (c.v.state) this.driver.delete(c.id); } else if (c.t !== "bar" && c.t !== "set") this.moved("", this.tab.sim.g.player);
    const r = this.exec(c, ""); if (c.t === "faint" && r.ok) this.tab.settle(); done?.(r);
  }
  rights(v: Rights) { this.exec({ t: "rights", v }, ""); this.on.people(); }
  advance(dt: number, most = 6) { this.clock += dt; let n = 0; while (this.clock >= DT && n++ < most) { this.clock -= DT; this.tick(); } if (this.clock > DT * most) this.clock = 0; }
  /** share of the step under way, for smooth pictures */ get part() { return Math.min(1, this.clock / DT); }
  tick() {
    const { sim } = this.tab; this.tab.step(); const t = sim.g.tick; if (t % 200 === 0) this.hash = [t, this.tab.inside(() => mark(sim))];
    if (++this.at >= 20) { this.at = 0; this.moved("", sim.g.player); for (const [seat, id] of this.ids) { const p = this.mates.get(seat)?.track.at(-1)?.p; if (p) this.moved(id, p); } this.flushTally(this.counted); this.counted = {}; }
    this.on.drain(); if (t % 2 === 0) this.flush();
  }
  protected flushTally(l: Record<string, number>) { for (const k in l) if (l[k]) this.exec({ t: "tally", k, n: r2(l[k]) }, ""); }
  private flush() { const b: Beat = { k: "t", s: ++this.s, n: this.tab.sim.g.tick }; if (this.log.length) b.c = this.log; if (this.hash) b.h = this.hash; this.log = []; this.hash = undefined; if (this.ids.size) this.link.send(b); }
  private people(): [number, string, string, number][] { return [[this.seat, "", this.name, this.coat], ...[...this.ids].map(([s, id]) => { const c = this.tab.sim.g.crew![id]; return [s, id, c.name, c.coat] as [number, string, string, number]; })]; }
  message(raw: unknown, from: number) {
    const d = raw as Any; if (!d || typeof d !== "object") return; const id = this.ids.get(from);
    if (d.k === "hi") { void this.welcome(d, from); return; } if (!id) return;
    if (d.k === "p") { this.heard(from, d.p); return; } if (d.k === "m") { this.pointed(from, d); return; }
    if (d.k === "sync") { const n = performance.now(), wait = Math.max(0, (this.sync.get(from) ?? -1e9) + 8000 - n); if (wait > 8000) return; this.sync.set(from, n + wait); if (wait) setTimeout(() => { if (this.ids.get(from) === id) void this.snapshot(from, id); }, wait); else void this.snapshot(from, id); return; }
    if (d.k === "tally") { for (const k in d.l) if (TALLY.has(k) && fin(d.l[k], 200) && d.l[k] > 0) this.exec({ t: "tally", k, n: r2(d.l[k]) }, id); return; }
    if (d.k === "c") {
      const no = (why: string) => this.link.send({ k: "no", q: d.q, why }, from), now = performance.now(), b = this.budget.get(from) ?? { t: now, n: 200 }; if (typeof d.q !== "number") return; b.n = Math.min(400, b.n + ((now - b.t) / 1000) * 60); b.t = now; this.budget.set(from, b); if (b.n < 1) { no("fast"); return; } b.n--;
      const p = this.mates.get(from)?.track.at(-1)?.p; if (p) this.moved(id, p); const v = check(this.tab, id, d.op, this.driver); if ("why" in v) { no(v.why); return; } const c = v.cmd;
      if (c.t === "vehicle") { if (c.v.state === "fahrer") this.driver.set(c.id, id); else if (c.v.state) this.driver.delete(c.id); } this.exec(c, id, d.q); this.on.drain();
    }
  }
  private async welcome(d: Extract<FromGuest, { k: "hi" }>, from: number) {
    if (d.v !== PROTOCOL || d.app !== this.app) { this.link.send({ k: "bye", why: "version" }, from); return; } if (typeof d.key !== "string" || d.key.length < 12 || d.key.length > 60) return; const id = await publicId(d.key);
    if (this.banned.has(id)) { this.link.send({ k: "bye", why: "kicked" }, from); return; } for (const [s, i] of this.ids) if (i === id && s !== from) this.gone(s, true); if (!this.ids.has(from) && this.ids.size >= MAX_CREW - 1) { this.link.send({ k: "bye", why: "roomfull" }, from); return; }
    const back = !!this.tab.sim.g.crew?.[id], again = this.ids.get(from) === id, name = label(d.name), coat = Number.isInteger(d.coat) && d.coat >= 0 && d.coat < 12 ? d.coat : 0; this.ids.set(from, id); this.mates.set(from, { seat: from, id, name, coat, here: true, track: [] }); this.exec({ t: "join", name, coat }, id); this.on.drain();
    this.link.send({ k: "who", l: this.people() }); this.on.people(); if (!again) this.on.say(back ? "coop.back" : "coop.joined", "ok", name); await this.snapshot(from, id);
  }
  /** the whole world as it is right now; what happens meanwhile reaches the guest behind it */
  private async snapshot(to: number, id: string) { this.flush(); const s = this.s, text = this.tab.stored(() => encode(this.tab.sim)), z = await pack(text); if (this.ids.get(to) !== id) return; this.link.bulk({ k: "snap", s, me: id, name: this.name, people: this.people(), z } satisfies Snap, to); }
  peers(l: RoomPeer[]) { for (const s of [...this.ids.keys()]) if (!l.some((q) => q.seat === s)) this.gone(s); }
  private gone(seat: number, quiet = false) { const id = this.ids.get(seat); if (id === undefined) return; this.ids.delete(seat); const m = this.mates.get(seat); this.mates.delete(seat); for (const [v, who] of this.driver) if (who === id) { this.driver.delete(v); this.exec({ t: "vehicle", id: v, v: { state: "halt", on: false } }, id); } this.on.drain(); this.link.send({ k: "who", l: this.people() }); this.on.people(); if (!quiet && m) this.on.say("coop.left", "info", m.name); }
  kick(seat: number) { const id = this.ids.get(seat); if (!id) return; this.banned.add(id); this.link.send({ k: "bye", why: "kicked" }, seat); this.gone(seat); }
  close() { this.link.send({ k: "bye", why: "ended" }); this.link.close(); this.tab.close(); }
  save(): string { return this.tab.stored(() => encode(this.tab.sim)); }
}

export class Guest extends Coop {
  readonly host = false; private queue: Logged[] = []; private marks: [number, number][] = []; private s = -1; private until = 0; private hold: Beat[] = []; private asked = new Map<number, (r: Res) => void>(); private q = 0; private waiting = true; private syncT = -1e9; private gap = 15000; private tallyT = 0; private askT = 0; /** is a big message on its way? */ arriving: () => boolean = () => false; hostName = ""; /** how often the world had to be fetched again */ fixes = 0; lost = false; private heardT = performance.now();
  constructor(private geo: Geo, private key: string, private name: string, private coat: number, private app: string, on: CoopEvents) { super(on); }
  /** ready to play? */ get ready() { return !!this.tab; }
  /** seconds without a sign from the host */ get silent() { return (performance.now() - this.heardT) / 1000; }
  hello() { this.waiting = true; this.askT = 0; this.hold = []; this.heardT = performance.now(); this.link.send({ k: "hi", v: PROTOCOL, app: this.app, key: this.key, name: this.name, coat: this.coat }, 0); }
  run(c: Cmd, done?: (r: Res) => void) { if (this.lost || !this.tab) { done?.({ ok: false, why: "offline" }); return; } const q = ++this.q; if (done) this.asked.set(q, done); this.link.send({ k: "c", q, op: c }, 0); }
  protected flushTally(l: Record<string, number>) { const m: Record<string, number> = {}; for (const k in l) if (l[k] > 0) m[k] = Math.min(200, r2(l[k])); if (Object.keys(m).length) this.link.send({ k: "tally", l: m }, 0); }
  message(raw: unknown, from: number) {
    const d = raw as Any; if (!d || typeof d !== "object") return; if (d.k === "p") { this.heard(from, d.p); return; } if (d.k === "m") { this.pointed(from, d); return; } if (from !== 0) return; this.heardT = performance.now();
    if (d.k === "t") { if (this.waiting) { this.hold.push(d); if (this.hold.length > 6000) this.hold.shift(); } else this.beat(d); } else if (d.k === "snap") void this.receive(d); else if (d.k === "who") this.crew(d.l); else if (d.k === "bye") this.on.over(String(d.why)); else if (d.k === "no") { const f = this.asked.get(d.q); this.asked.delete(d.q); if (f) f({ ok: false, why: String(d.why) }); }
  }
  private crew(l: [number, string, string, number][]) { const was = this.mates; this.mates = new Map(); for (const [seat, id, name, coat] of l) { if (seat === this.seat) continue; const o = was.get(seat); this.mates.set(seat, { seat, id, name: label(name), coat, here: true, track: o?.id === id ? o.track : [] }); if (id !== "" && this.tab && !was.has(seat)) this.on.say("coop.joined", "ok", label(name)); } if (this.tab) for (const [s, m] of was) if (!this.mates.has(s) && m.id !== "") this.on.say("coop.left", "info", m.name); this.hostName = l.find((q) => q[1] === "")?.[2] ?? this.hostName; this.on.people(); }
  private async receive(d: Snap) {
    let sim: Sim; try { const { state } = decode(await unpack(d.z), true); sim = new Sim(this.geo, state); if (!state.crew?.[d.me]) throw new Error("crew"); } catch (e) { console.error(e); this.on.over("broken"); return; }
    const first = !this.tab, before = this.tab?.sim.g.player, ride = this.ride?.id; this.tab = new Table(sim, d.me); if (before) for (const k of ["x", "y", "z", "yaw", "pitch", "hp", "air"] as const) sim.g.player[k] = before[k]; if (ride !== undefined) { const v = sim.g.vehicles.find((q) => q.id === ride); this.ride = null; if (v) { this.tab.drive(v); this.ride = v; } }
    this.seat = d.people.find((p) => p[1] === d.me)?.[0] ?? this.seat; this.hostName = label(d.name); this.queue = []; this.marks = []; this.s = d.s; this.until = sim.g.tick; this.waiting = false; this.clock = 0; const old = [...this.asked.values()]; this.asked.clear(); for (const f of old) f({ ok: false, why: "offline" }); this.crew(d.people); const h = this.hold; this.hold = []; for (const b of h) if (b.s > d.s) this.beat(b); if (!first) this.fixes++; this.on.world(sim, first);
  }
  private beat(b: Beat) { if (b.s <= this.s) return; if (b.s !== this.s + 1) { this.resync(true); return; } this.s = b.s; this.until = b.n; if (b.c) this.queue.push(...b.c); if (b.h) this.marks.push(b.h); }
  /** asks for the world again, but not over and over */
  private resync(now = false) { const t = performance.now(); if (now ? this.waiting : t - this.syncT < this.gap) return; if (!now) this.gap = Math.min(240000, this.gap * 2); this.syncT = t; if (now) { this.waiting = true; this.hold = []; } this.link.send({ k: "sync" }, 0); if (!now) { this.waiting = true; this.hold = []; } }
  private apply() { const { sim } = this.tab; while (this.queue[0] && this.queue[0][0] <= sim.g.tick) { const [, who, q, ok, op] = this.queue.shift()!, r = this.tab.apply(op, who); if (r.ok !== !!ok) { console.warn("gezeitenwerk: other result", op.t, r.why); this.resync(); } if (who === this.tab.me) { if (op.t === "faint" && r.ok) this.tab.settle(); const f = this.asked.get(q); this.asked.delete(q); f?.(r); } this.on.drain(); } }
  private step() { const { sim } = this.tab; this.apply(); if (sim.g.tick >= this.until) return false; this.tab.step(); const m = this.marks[0]; if (m && m[0] <= sim.g.tick) { this.marks.shift(); if (m[0] === sim.g.tick && m[1] !== this.tab.inside(() => mark(sim))) { console.warn("gezeitenwerk: worlds differ, tick", m[0]); this.resync(); } } this.on.drain(); return true; }
  get part() { return Math.min(1, this.clock / DT); } get behind() { return this.tab ? this.until - this.tab.sim.g.tick : 0; }
  advance(dt: number) {
    if (this.waiting && !this.lost && (this.askT += dt) > 45 && !this.arriving()) this.hello(); if (!this.tab) return; const b = this.behind; if (b > 1200 && !this.waiting) { this.resync(true); }
    if (b > 12) { const t0 = performance.now(); while (performance.now() - t0 < 14 && this.behind > 4 && this.step()) { /* catching up */ } this.clock = 0; }
    else { this.clock += dt * (b > 7 ? 1.15 : b < 2 ? 0.92 : 1); let n = 0; while (this.clock >= DT && n++ < 6) { if (!this.step()) { this.clock = DT; break; } this.clock -= DT; } this.apply(); }
    this.tallyT += dt; if (this.tallyT > 2) { this.tallyT = 0; this.flushTally(this.counted); this.counted = {}; }
  }
  peers(l: RoomPeer[]) { const was = this.lost; this.lost = !l.some((p) => p.seat === 0); if (this.lost !== was) { this.on.say(this.lost ? "coop.hostgone" : "coop.hostback", this.lost ? "bad" : "ok"); if (!this.lost) this.hello(); else this.fail(); } }
  /** nothing comes back any more: whoever waits must know */
  fail() { this.lost = true; const old = [...this.asked.values()]; this.asked.clear(); for (const f of old) f({ ok: false, why: "offline" }); }
  close() { this.link.close(); }
}
