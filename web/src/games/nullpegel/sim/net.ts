// NULLPEGEL online: one device runs the match (host), the others see it without waiting (guests). Pure logic, no sockets.
//
// Guests send what they press, many ticks per packet, so a lost packet costs nothing. The host counts exactly one input per
// tick and says how far it got. The guest computes its own player ahead with the same rules and repeats the inputs the host
// has not counted yet; everybody else is drawn a moment in the past, smoothly between two packets. When a guest fires, the
// host looks up where the others stood in the picture that guest had on the screen.
import { cleanWear, noWear } from "./look";
import type { Wear } from "./look";
import { GRENADES, BOT_LEVELS, TIMES, WEAPONS, cleanLoadout } from "./data";
import type { GrenadeId, WeaponId } from "./data";
import { Game, Player, emptyInput } from "./game";
import { turn } from "./skeleton";
import { RATED, RULES, cleanRules } from "./rules";
import type { Rules } from "./rules";
import type { Captive, Act, Vote, BuyItem, Cloud, Config, Drop, Ev, Gun, Input, Mode, Nade, Phase, Res, Seat, Stats } from "./game";
import { BotDirector } from "./bots";
import { MAPS, fits } from "./map";
import type { MapId } from "./map";
import type { BotLevel } from "./data";

const NADES: GrenadeId[] = ["nebel", "blitz", "spreng", "brand", "koeder"];
const r2 = (v: number) => Math.round(v * 100) / 100, r3 = (v: number) => Math.round(v * 1000) / 1000, r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const num = (v: unknown, lo: number, hi: number, d = 0) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);

// ---------- messages ----------
export type InRow = number[]; // tick number, forward, right, yaw, pitch, buttons, slot, grenade
export interface Snap { k: "s"; t: number; a: Record<number, number>; p: number[][]; o: number[][]; n: number[][]; e: Ev[]; /** light things on the move: number, place */ l?: number[][] }
const isItem = (x: unknown): x is BuyItem => typeof x === "string" && (Object.hasOwn(WEAPONS, x) || (NADES as string[]).includes(x) || ["vest", "vestHelmet", "kit"].includes(x));
interface SlowPlayer { /** step of the arms race, points, ready, sets for the retake */ ru?: number; pt?: number; rd?: 1; ca?: [number[], number]; /** wish */ wi?: BuyItem | null; i: number; n: string; q: 0 | 1; s: number; b: 0 | 1; g1: GunRow; g2: GunRow; /** shock device: 0 none, 1 loaded, else the moment it is loaded again */ g3?: number; m: number; st: number[]; bo: { item: BuyItem; price: number; forId: number }[]; nd: number[] | null }
const squadOf = (n: number): -1 | 0 | 1 => (n === 0 || n === 1 ? n : -1);
export interface Slow { k: "w"; /** storm run: front, holder of the tower, who takes it, how far, both on it, fallen fortress */ tw?: number[]; /** warm-up, time-outs left, end of the running one, vote, bonus weapon, given up */ wa?: 1; to: [number, number]; pa: number; vt: Vote | null; bn: Game["bonus"]; gu: Game["gaveUp"]; t: number; ph: Phase; pe: number; rd: number; sc: [number, number]; sw: boolean; ot: number; nd: number; rs: Res; /** rescue: the hostages */ ho?: Captive[]; fl: number; hi: Game["history"]; /** loss bonus, overtime round, start of the round: only needed by the one who takes the match over */ lo?: [number, number]; /** movable parts that are not as they began, and where the light things lie */ mv?: number[]; ls?: number[][]; or?: number; rt?: number; p: SlowPlayer[]; d: Drop[]; c: { id: number; kind: Cloud["kind"]; x: number; y: number; z: number; end: number; owner: number }[] }
export interface NetCfg { mode: Mode; map: MapId; level: BotLevel; seed: number; rules?: Partial<Rules>; warmup?: boolean; rate?: Config["rate"] }
/** A start message from another device: known mode and map, sensible rules. */
export function cleanCfg(c: unknown): NetCfg | null { const x = c as NetCfg; if (!x || typeof x !== "object" || !Object.hasOwn(RULES, x.mode) || x.mode === "train" || !Object.hasOwn(MAPS, x.map) || !fits(x.map, x.mode) || !Object.hasOwn(BOT_LEVELS, x.level)) return null; return { mode: x.mode, map: x.map, level: x.level, seed: num(x.seed, 0, 1e9), warmup: !!x.warmup, ...(x.mode === "custom" ? { rules: cleanRules(x.rules) } : RATED.includes(x.mode) && x.rules?.flood === false ? { rules: { flood: false } } : {}), ...(Array.isArray(x.rate) && x.rate.length === 4 ? { rate: [num(x.rate[0], 0, 1e5), num(x.rate[1], 0, 1e5), num(x.rate[2], 0, 5), num(x.rate[3], 0, 5)] as [number, number, number, number] } : {}) }; }
const ACTS: Act[] = ["ready", "bonus", "timeout", "giveUp", "kick", "yes", "no", "card", "takeover", "order", "say", "spray"];
export type HostMsg = Snap | Slow | { k: "e"; t: number; e: Ev[] } | { k: "c"; id: number; cells: number[] } | { k: "go"; cfg: NetCfg; id: number } | { k: "wr"; id: number; w: Wear };
export type GuestMsg = { k: "i"; v: number; i: InRow[] } | { k: "buy"; item: BuyItem; forId: number; sell?: boolean } | { k: "wish"; item: BuyItem | null } | { k: "do"; a: Act; n: number } | { k: "ping"; x: number; y: number; z: number; foe: number };

/** Seen and heard in the moment: may get lost. Everything else about an event must arrive. */
const LOOSE = new Set<Ev["t"]>(["mag", "zoom", "fn", "shot", "step", "jump", "land", "reload", "draw", "empty", "knife", "inspect", "pickup", "throw", "bounce", "kick", "beep", "decoy"]);
/** What a guest already showed by itself for its own player. */
const OWN = new Set<Ev["t"]>(["shot", "step", "jump", "land", "reload", "draw", "empty", "knife", "inspect", "throw"]);
const STAT: (keyof Stats)[] = ["kills", "deaths", "assists", "damage", "mvp", "hs", "plants", "defuses"];

const BITS = ["jump", "crouch", "walk", "fire", "alt", "reload", "use", "drop", "inspect"] as const;
export const packInput = (n: number, i: Input): InRow => [n, r2(i.fwd), r2(i.right), r4(i.yaw), r4(i.pitch), BITS.reduce((s, b, k) => s | (i[b] ? 1 << k : 0), 0), i.slot, i.nade ? NADES.indexOf(i.nade) + 1 : 0, ...(i.shotYaw === undefined ? [] : [r4(i.shotYaw), r4(i.shotPitch ?? i.pitch), r2(i.shotAt ?? 1)])];
export function readInput(r: unknown): { n: number; i: Input } | null {
  if (!Array.isArray(r) || r.length < 8 || !r.every((v) => typeof v === "number" && Number.isFinite(v))) return null;
  const i = emptyInput(), b = r[5] | 0; i.fwd = num(r[1], -1, 1); i.right = num(r[2], -1, 1); i.yaw = num(r[3], -1e4, 1e4); i.pitch = num(r[4], -1.5, 1.5);
  BITS.forEach((k, j) => { i[k] = !!(b & (1 << j)); }); i.slot = num(r[6], 0, 6) | 0; i.nade = NADES[(r[7] | 0) - 1] ?? null; if (r.length > 10) { i.shotYaw = num(r[8], -1e4, 1e4); i.shotPitch = num(r[9], -1.5, 1.5); i.shotAt = num(r[10], 0, 1); } return { n: r[0], i };
}
const F = { alive: 1, ground: 2, ladder: 4, reload: 8, helmet: 16, kit: 32, res: 64, fire: 128, alt: 256, plant: 512, defuse: 1024, fn: 2048, quiet: 4096, zoom: 8192 };
type GunRow = [WeaponId, number, number] | 0;
const gunOf = (g: Gun | null): GunRow => (g ? [g.id, g.skin, g.by ?? -1] : 0);
const cut = (e: Ev): Ev => { const o = { ...e } as Record<string, unknown>; for (const k in o) if (typeof o[k] === "number") o[k] = r2(o[k] as number); return o as unknown as Ev; };

// ---------- host ----------
interface Line { q: { n: number; i: Input; v: number }[]; ack: number; last: Input; quiet: number; v: number }
export class NetHost {
  private lines = new Map<number, Line>(); private loose: Ev[] = []; private firm: Ev[] = []; private key = ""; private slowAt = 0; private force = true; private clouds = new Set<number>(); private left = new Map<number, number>();
  private dressed = new Map<number, string>();
  /** Ticks between two packets: 3 = 21 per second, 5 when everything runs through the room on the internet. */
  every = 3;
  constructor(public g: Game, public bots: BotDirector, private mine: number, private fast: (m: HostMsg) => void, private send: (m: HostMsg, to?: number) => void, here?: number[], /** only writes the match down */ private tape = false) {
    if (tape) { this.every = 5; for (const p of g.players) this.dressed.set(p.id, ""); return; }
    if (here) for (const p of g.players) if (p.seat >= 0 && !here.includes(p.seat)) this.drop(p.seat); // taken over: whoever is gone becomes a bot
    for (const p of g.players) if (p.seat >= 0 && p.seat !== mine) this.line(p.seat);
    for (const s of this.lines.keys()) this.greet(s);
  }
  private line(seat: number) { const l: Line = { q: [], ack: 0, last: emptyInput(), quiet: 0, v: 0 }; this.lines.set(seat, l); return l; }
  private bySeat(seat: number) { return this.g.players.find((p) => p.seat === seat) ?? null; }
  get cfg(): NetCfg { const c = this.g.cfg; return { mode: c.mode, map: c.map, level: c.level, seed: c.seed, rules: c.rules, warmup: c.warmup, rate: c.rate }; }
  /** Everything a guest needs to get into the running match. */
  greet(seat: number) {
    const p = this.bySeat(seat); if (!p) return; this.send({ k: "go", cfg: this.cfg, id: p.id }, seat); this.send(this.slow(), seat); for (const q of this.g.players) if (q.seat >= 0 && q !== p) this.send({ k: "wr", id: q.id, w: q.wear }, seat); this.send({ k: "wr", id: p.id, w: p.wear });
    for (const c of this.g.clouds) if (c.cells.length) this.send({ k: "c", id: c.id, cells: c.cells }, seat); this.force = true;
  }
  /** Somebody who only watches: gets the whole match, but no player and no say. */
  watching = new Set<number>();
  watch(seat: number) {
    this.lines.delete(seat); this.watching.add(seat); this.send({ k: "go", cfg: this.cfg, id: -1 }, seat); this.send(this.slow(), seat); for (const q of this.g.players) if (q.seat >= 0) this.send({ k: "wr", id: q.id, w: q.wear }, seat);
    for (const c of this.g.clouds) if (c.cells.length) this.send({ k: "c", id: c.id, cells: c.cells }, seat); this.force = true;
  }
  /** Somebody comes (back): takes the old player, else a bot of the wanted team. False when all ten are people. */
  add(s: Seat): boolean {
    this.watching.delete(s.seat);
    const have = this.bySeat(s.seat); if (have) { const l = this.lines.get(s.seat) ?? this.line(s.seat); l.q = []; l.ack = 0; this.greet(s.seat); return true; }
    const g = this.g, was = this.left.get(s.seat), bots = g.players.filter((p) => p.bot && !p.dummy), p = bots.find((b) => b.id === was) ?? bots.find((b) => b.squad === s.squad) ?? bots[0]; if (!p) return false;
    p.bot = false; p.name = s.name; p.seat = s.seat; p.wear = s.wear ?? noWear(); if (s.load) p.load = cleanLoadout(s.load); this.bots.brains.delete(p.id); this.line(s.seat); this.left.delete(s.seat); this.greet(s.seat); return true;
  }
  /** Somebody is gone: a bot plays on with the same player. */
  drop(seat: number) { const p = this.bySeat(seat); this.lines.delete(seat); if (!p) return; this.left.set(seat, p.id); p.seat = -1; p.bot = true; p.viewT = 0; p.input = { ...emptyInput(), yaw: p.yaw, pitch: p.pitch }; this.bots.addBrain(p); this.force = true; }
  seats() { return [...this.lines.keys()]; }

  message(seat: number, m: GuestMsg) {
    const l = this.lines.get(seat), p = this.bySeat(seat); if (!l || !p) return;
    if (m.k === "i" && Array.isArray(m.i)) {
      l.v = num(m.v, 0, 1e7); const newest = m.i.reduce((a, r) => Math.max(a, Array.isArray(r) && Number.isFinite(r[0]) ? r[0] : 0), 0);
      for (const row of m.i.slice(-16)) { const x = readInput(row); if (x && x.n > l.ack && (!l.ack || x.n < l.ack + 2000) && !l.q.some((y) => y.n === x.n)) l.q.push({ ...x, v: l.v - (newest - x.n) * TIMES.tick }); }
      l.q.sort((a, b) => a.n - b.n);
      if (!l.ack && l.q.length > 2) l.q.splice(0, l.q.length - 2); // first packet: start with the newest, else the old ones stay as delay for the whole match
    } else if (m.k === "ping") this.g.ping(p, num(m.x, 0, 999), num(m.y, -9, 99), num(m.z, 0, 999), num(m.foe, -1, 1e6, -1));
    else if (m.k === "do") { if (ACTS.includes(m.a) && this.g.act(p, m.a, num(m.n, 0, 1e6))) this.force = true; }
    else if (m.k === "wish") { if (m.item === null || isItem(m.item)) { this.g.wish(p, m.item); this.force = true; } }
    else if (m.k === "buy" && typeof m.item === "string") {
      if (!isItem(m.item)) return;
      if (m.sell) this.g.sell(p, m.item, num(m.forId, -1, 1e6, -1)); else this.g.buy(p, m.item, num(m.forId, -1, 1e6, -1)); this.force = true;
    }
  }
  /** Before each tick: exactly one input per person. */
  before() {
    for (const [seat, l] of this.lines) {
      const p = this.bySeat(seat); if (!p) continue;
      // a guest that is far ahead (its packets were stuck) catches up; what was pressed in between still counts
      while (l.q.length > 12) { const a = l.q.shift()!, b = l.q[0].i; for (const k of ["jump", "fire", "reload", "use", "drop"] as const) b[k] = b[k] || a.i[k]; b.slot = b.slot || a.i.slot; l.ack = a.n; }
      const x = l.q.shift();
      if (x) { l.ack = x.n; l.last = x.i; l.quiet = 0; p.input = { ...x.i }; }
      else { l.quiet++; p.input = l.quiet > 24 ? { ...emptyInput(), yaw: l.last.yaw, pitch: l.last.pitch } : { ...l.last, slot: 0 }; }
      // the picture that was on the screen: one tick older than the input, and for a click the exact share of a tick
      const shown = x ? x.v - TIMES.tick * (x.i.shotAt === undefined ? 1 : 2 - x.i.shotAt) : l.v; p.viewT = l.v > 0 ? Math.max(this.g.time - 0.45, Math.min(this.g.time, shown)) : 0;
    }
  }
  /** After each tick, before the events are used up. */
  after() {
    const g = this.g; if (!this.lines.size && !this.watching.size && !this.tape) { this.loose.length = this.firm.length = 0; return; }
    for (const e of g.events) if (LOOSE.has(e.t)) this.loose.push(cut(e)); else this.firm.push(cut(e));
    if (g.tick % this.every) return;
    const key = JSON.stringify([g.warm, g.timeouts, g.vote, g.bonus, g.phase, g.round, g.captives.map((c) => c.state + c.carrier + c.seen + c.known), g.front, g.tower.owner, g.tower.by, g.tower.both, g.res.state, g.res.carrier, g.res.seen, g.players.map((p) => p.nades.length), g.drops.map((d) => d.id), g.world.state, g.clouds.map((c) => c.id), g.players.map((p) => [p.primary?.id, p.primary?.skin, p.primary?.by, p.secondary?.id, p.shock?.ammo, p.wish, p.ready, p.card, p.rung, p.points, p.money, p.stats.kills, p.stats.deaths, p.stats.damage, p.seat])]), now = g.time;
    const phase = this.firm.some((e) => e.t === "phase" || e.t === "half" || e.t === "overtime"); // the frame of the match goes first
    if (phase || this.force || (key !== this.key && now - this.slowAt > 0.15) || now - this.slowAt > (this.tape ? 4 : 1)) { this.key = key; this.slowAt = now; this.force = false; this.send(this.slow()); if (this.tape) for (const p of g.players) { const w = JSON.stringify(p.wear); if (this.dressed.get(p.id) !== w) { this.dressed.set(p.id, w); this.send({ k: "wr", id: p.id, w: p.wear }); } } }
    for (const c of g.clouds) if (!this.clouds.has(c.id)) { this.clouds.add(c.id); if (c.cells.length) this.send({ k: "c", id: c.id, cells: c.cells }); }
    if (this.firm.length) { this.send({ k: "e", t: r3(now), e: this.firm }); this.firm = []; }
    this.fast(this.snap());
  }
  private slow(): Slow {
    const g = this.g;
    return { k: "w", wa: g.warm ? 1 : undefined, to: g.timeouts, pa: r3(g.pauseEnd), vt: g.vote, bn: g.bonus, gu: g.gaveUp, t: r3(g.time), ph: g.phase, pe: Number.isFinite(g.phaseEnd) ? r3(g.phaseEnd) : 0, rd: g.round, sc: g.score, sw: g.swapped, ot: g.overtime, nd: g.needed, rs: { ...g.res, x: r2(g.res.x), y: r2(g.res.y), z: r2(g.res.z), fuseEnd: r3(g.res.fuseEnd), beep: 0 }, ho: g.captives.length ? g.captives.map((c) => ({ ...c, x: r2(c.x), y: r2(c.y), z: r2(c.z), yaw: r2(c.yaw) })) : undefined, tw: g.storm ? [g.front, g.tower.owner, g.tower.by, r2(g.tower.take), g.tower.both ? 1 : 0, g.taken] : undefined, fl: r3(g.floodLevel), hi: g.history.map((h) => ({ winner: h.winner, reason: h.reason, side: h.side })), lo: g.loss, mv: g.world.state.flatMap((s, i) => (s ? [i] : [])), ls: g.loose.map((l) => [r2(l.x), r2(l.y), r2(l.z)]), or: g.otRound, rt: r3(g.roundStart),
      p: g.players.map((p) => ({ i: p.id, n: p.name, q: p.squad, s: p.seat, b: p.bot ? 1 : 0, g1: gunOf(p.primary), g2: gunOf(p.secondary), wi: p.wish ?? undefined, ru: p.rung || undefined, pt: p.points || undefined, rd: p.ready ? 1 : undefined, ca: p.cards.length ? [p.cards, p.card] : undefined, g3: p.shock ? p.shock.ammo ? 1 : r3(p.shock.part ?? 2) : 0, m: p.money, st: STAT.map((k) => Math.round(p.stats[k])), bo: p.seat >= 0 ? p.bought.map((b) => ({ item: b.item, price: b.price, forId: b.forId })) : [], nd: this.tape || g.phase === "buy" || g.lateBuy(p) ? p.nades.map((n) => NADES.indexOf(n)) : null })),
      d: g.drops.slice(-24).map((d) => ({ ...d, x: r2(d.x), y: r2(d.y), z: r2(d.z), vy: r2(d.vy), t: r2(d.t) })), c: g.clouds.filter((c) => c.cells.length).map((c) => ({ id: c.id, kind: c.kind, x: r2(c.x), y: r2(c.y), z: r2(c.z), end: r3(c.end), owner: c.owner })) };
  }
  private snap(): Snap {
    const g = this.g, a: Snap["a"] = {}; for (const [s, l] of this.lines) a[s] = l.ack;
    const p = g.players.map((q) => [q.id, r3(q.x), r3(q.y), r3(q.z), r3(q.vx), r3(q.vy), r3(q.vz), r3(q.yaw), r3(q.pitch), Math.round(q.crouch * 100),
      (q.alive ? F.alive : 0) | (q.onGround ? F.ground : 0) | (q.ladder ? F.ladder : 0) | (q.reloading ? F.reload : 0) | (q.helmet ? F.helmet : 0) | (q.kit ? F.kit : 0) | (q.resonator ? F.res : 0) | (q.input.fire ? F.fire : 0) | (q.input.alt ? F.alt : 0) | (q.planting > 0 ? F.plant : 0) | (q.defusing > 0 ? F.defuse : 0) | (q.gun()?.fn ? F.fn : 0) | (q.relQuiet ? F.quiet : 0) | (q.zoom ? F.zoom : 0),
      q.slot, Math.round(q.hp), Math.round(q.armor), q.nade ? NADES.indexOf(q.nade) + 1 : 0, r2(q.gait), r2(q.rel)]);
    const o = this.tape ? g.players.map((q) => [q.id, q.primary?.ammo ?? 0, q.primary?.reserve ?? 0, q.secondary?.ammo ?? 0, q.secondary?.reserve ?? 0, r3(q.planting), r3(q.defusing), r3(q.punchP), r3(q.punchY)]) : g.players.filter((q) => q.seat >= 0 && q.seat !== this.mine).map((q) => [q.id, q.primary?.ammo ?? 0, q.primary?.reserve ?? 0, q.secondary?.ammo ?? 0, q.secondary?.reserve ?? 0, r3(q.planting), r3(q.defusing), r3(q.flashStart), r3(q.flashEnd), r2(q.flashPower), r3(q.tagEnd), r3(q.airTop), r2(q.stamina), r3(q.duckTired), r3(q.landT), r2(q.tagK), r3(q.ladT), ...q.nades.map((n) => NADES.indexOf(n) + 1)]);
    const e = this.loose.slice(-24); this.loose = [];
    return { k: "s", t: r3(g.time), a, p, o, n: g.nades.map((n) => [n.id, NADES.indexOf(n.kind), r2(n.x), r2(n.y), r2(n.z), n.rest ? 1 : 0, n.owner]), e, l: g.loose.flatMap((l, i) => (l.moving ? [[i, r2(l.x), r2(l.y), r2(l.z)]] : [])) };
  }
}

// ---------- guest ----------
export class NetGuest {
  g: Game; me: Player | null = null; /** set when the host turned the player around (a new round) */ turn: number | null = null;
  /** The own picture glides over small corrections. */ off = { x: 0, y: 0, z: 0 }; clock = 0; delay = 0.1; heard = 0; fixes = 0;
  /** round trip of an own input in seconds */ rtt = 0; private sentAt: [number, number][] = [];
  private snaps: Snap[] = []; private n = 0; private log: { n: number; i: Input }[] = []; private base: Input = emptyInput(); private lead = 0; private gap = 0.05; private ownT = -9; private deadT = new Map<number, number>(); private cells = new Map<number, number[]>(); private evs: { t: number; e: Ev[] }[] = [];
  constructor(cfg: NetCfg, private id: number, private seat: number, private fast: (m: GuestMsg) => void, private send: (m: GuestMsg) => void) {
    const c: Partial<Config> = { ...cfg, humans: 0 }; this.g = new Game(c); this.g.puppet = true; this.g.events.length = 0; this.g.players = []; this.g.drops = [];
    const g = this.g; g.buy = (_p, item, forId = -1) => { if (g.buyable(_p, item, forId)) return false; this.send({ k: "buy", item, forId }); return true; };
    g.ping = (_p, x, y, z, foe = -1) => { if (g.ffa || !_p.alive || g.time < _p.pingAt) return false; _p.pingAt = g.time + 0.7; this.send({ k: "ping", x: r2(x), y: r2(y), z: r2(z), foe }); return true; };
    g.act = (_p, a, n = 0) => { this.send({ k: "do", a, n }); return true; };
    g.wish = (_p, item) => { this.send({ k: "wish", item: item && _p.wish !== item ? item : null }); };
    g.sell = (_p, item, forId = -1) => { if (g.refundable(_p, item, forId) < 0) return false; this.send({ k: "buy", item, forId, sell: true }); return true; };
  }
  /** `now` in seconds, any clock that only goes forward. */
  message(m: HostMsg, now: number) {
    if (m.k === "w") this.slow(m);
    else if (m.k === "wr") { const p = this.g.byId(m.id); if (p) p.wear = cleanWear(m.w, (x) => x === "res" || Object.hasOwn(WEAPONS, x)); }
    else if (m.k === "c") { this.cells.set(m.id, m.cells); this.fill(); }
    else if (m.k === "e") { for (const e of m.e) this.event(e, m.t); }
    else if (m.k === "s") {
      const last = this.snaps[this.snaps.length - 1]; if (last && m.t <= last.t) return;
      const lead = m.t - now; if (!last || Math.abs(lead - this.lead) > 0.6) this.lead = lead; else this.lead += (lead - this.lead) * (lead > this.lead ? 0.25 : 0.04);
      if (last) { this.gap += (Math.min(0.4, now - this.heard) - this.gap) * 0.1; this.delay += (Math.max(0.07, Math.min(0.28, this.gap * 2.1)) - this.delay) * 0.05; }
      this.heard = now; this.snaps.push(m); while (this.snaps.length > 3 && this.snaps[1].t < m.t - 0.8) this.snaps.shift();
      for (const e of m.e) { const own = this.me && "id" in e && e.id === this.me.id; if (!(own && OWN.has(e.t))) this.evs.push({ t: m.t, e: [e] }); }
      if (this.evs.length > 80) this.evs.splice(0, this.evs.length - 80); if (this.g.events.length > 60) this.g.events.splice(0, this.g.events.length - 60); // a hidden tab does not pile up old news
      this.own(m);
    }
  }
  /** The host is gone and this device goes on: the copy becomes the real match, from the last picture that arrived. */
  promote(): Game {
    const g = this.g, last = this.snaps[this.snaps.length - 1]; delete (g as Partial<Game>).buy; delete (g as Partial<Game>).sell; delete (g as Partial<Game>).ping; delete (g as Partial<Game>).wish; delete (g as Partial<Game>).act; g.puppet = false; g.events.length = 0; this.evs = [];
    for (const r of last?.p ?? []) { const p = g.byId(r[0]); if (!p) continue; if (p !== this.me) { p.x = r[1]; p.y = r[2]; p.z = r[3]; p.nades = []; } p.planting = 0; p.defusing = 0; p.reloading = false; p.rel = 0; p.burst = 0; p.input = { ...emptyInput(), yaw: p.yaw, pitch: p.pitch }; p.prevInput = { ...p.input }; p.px = p.x; p.py = p.y; p.pz = p.z; }
    for (const n of g.nades) n.t0 = g.time - 0.5; g.res.beep = g.time; if (g.res.state === "carried" && !g.byId(g.res.carrier)?.alive) g.res.state = "dropped";
    g.nextId = 1 + Math.max(0, ...[...g.players, ...g.drops, ...g.nades, ...g.clouds].map((x) => x.id)); return g;
  }
  quiet(now: number) { return this.heard ? now - this.heard : 0; }

  private slow(m: Slow) {
    const g = this.g; g.phase = m.ph; g.phaseEnd = m.pe; g.round = m.rd; g.score = m.sc; g.swapped = m.sw; g.overtime = m.ot; g.needed = m.nd; g.res = m.rs; g.captives = m.ho ?? []; if (m.tw && g.storm) { const [f, o, y, k, b, v] = m.tw; if (g.row[f] !== undefined) g.front = f; g.tower = { owner: squadOf(o), by: squadOf(y), take: Math.max(0, Math.min(1, k)), both: !!b }; g.taken = squadOf(v); } g.history = m.hi; g.loss = m.lo ?? g.loss; g.otRound = m.or ?? 0; g.roundStart = m.rt ?? 0; g.warm = !!m.wa; g.timeouts = m.to ?? [0, 0]; g.pauseEnd = m.pa ?? 0; g.vote = m.vt ?? null; g.bonus = m.bn && Object.hasOwn(WEAPONS, m.bn.id) ? m.bn : null; g.gaveUp = m.gu ?? -1;
    if (Math.abs(g.floodLevel - m.fl) > 0.03) g.floodLevel = g.world.flood = m.fl;
    const gone = new Set(m.mv ?? []); g.world.state.forEach((_, i) => { if (g.time > (g.pushed.get(i) ?? -1)) g.world.setPart(i, gone.has(i) ? 1 : 0); });
    (m.ls ?? []).forEach((q, i) => { const l = g.loose[i]; if (l && q.every(Number.isFinite) && Math.hypot(l.x - q[0], l.z - q[2]) > 0.4) [l.x, l.y, l.z] = q; });
    const ids = new Set(m.p.map((p) => p.i)); g.players = g.players.filter((p) => ids.has(p.id));
    for (const s of m.p) {
      let p = g.byId(s.i); if (!p) { p = new Player(s.i, s.n, s.q, true); p.x = p.px = -50; g.players.push(p); }
      p.name = s.n; p.squad = s.q; p.seat = s.s; p.bot = !!s.b; p.money = s.m; p.bought = s.bo; p.wish = s.wi && isItem(s.wi) ? s.wi : null; p.rung = s.ru ?? 0; p.points = s.pt ?? 0; p.ready = !!s.rd; p.cards = s.ca?.[0] ?? []; p.card = s.ca?.[1] ?? -1; if (s.nd && s.i !== this.id) p.nades = s.nd.map((i) => NADES[i]).filter(Boolean); STAT.forEach((k, i) => { p.stats[k] = s.st[i] ?? 0; });
      if (!s.g3) p.shock = null; else { p.shock ??= g.newGun("zitterrochen"); p.shock.ammo = s.g3 === 1 ? 1 : 0; if (s.g3 !== 1) p.shock.part = s.g3; }
      for (const [k, w] of [["primary", s.g1], ["secondary", s.g2]] as const) if (!w) p[k] = null; else if (w[0] in WEAPONS && p[k]?.id !== w[0]) { p[k] = { ...g.newGun(w[0]), skin: w[1], by: w[2] }; if (p.id === this.id) this.ownT = -9; } else if (p[k]) { p[k]!.skin = w[1]; p[k]!.by = w[2]; }
    }
    for (const p of g.players) p.carry = g.captives.findIndex((c) => c.state === "carried" && c.carrier === p.id);
    g.players.sort((a, b) => a.id - b.id); this.me = g.byId(this.id);
    const old = new Map(g.drops.map((d) => [d.id, d])); g.drops = m.d.map((d) => { const o = old.get(d.id); return o ? { ...d, y: o.y, vy: o.vy } : d; });
    for (const c of g.clouds) if (!m.c.some((x) => x.id === c.id)) c.end = 0;
    for (const c of m.c) if (!g.clouds.some((x) => x.id === c.id)) g.clouds.push({ ...c, cells: [] });
    this.fill();
  }
  private fill() {
    const g = this.g, w = g.world;
    for (const c of g.clouds) { const cells = this.cells.get(c.id); if (!cells || c.cells.length || c.end <= g.time) continue; c.cells = cells.filter((i) => i >= 0 && i < w.smoke.length); for (const i of c.cells) if (c.kind === "nebel") { w.smoke[i] = c.id; w.fire[i] = 0; } else w.fire[i] = c.end; }
    if (this.cells.size > 40) for (const id of this.cells.keys()) { if (this.cells.size <= 20) break; this.cells.delete(id); }
  }
  private event(e: Ev, t: number) {
    const g = this.g;
    if (e.t === "door" || e.t === "break") { if (e.t === "door" && g.time < (g.pushed.get(e.i) ?? -1) && g.world.state[e.i] === e.open) return; g.world.setPart(e.i, e.t === "break" ? 1 : e.open); }
    if (e.t === "kill") { const v = g.byId(e.victim); if (v) { v.alive = false; v.hp = 0; v.deadAt = g.time; this.deadT.set(v.id, t); } }
    else if (e.t === "spawn") { this.deadT.delete(e.id); if (e.id === this.id) { this.turn = e.yaw; this.ownT = -9; } }
    else if (e.t === "phase") { g.phase = e.phase; if (e.phase === "buy") { for (const c of g.clouds) c.end = 0; g.smokeHoles.clear(); this.g.nades = []; } }
    if (e.t === "flash" && e.id !== this.id) { const p = g.byId(e.id); if (p) { p.flashStart = g.time; p.flashPower = e.power; p.flashEnd = g.time + 0.4 + GRENADES.blitz.duration * 1.6 * e.power; } }
    if (e.t === "pop" && e.kind === "spreng") g.ripSmoke(e.x, e.y, e.z);
    g.events.push(e);
  }
  /** Take over the host's word on the own player and repeat what it has not counted yet. */
  private own(m: Snap) {
    const me = this.me, r = me && m.p.find((x) => x[0] === me.id), g = this.g; if (!me || !r) return; const f = r[10], alive = !!(f & F.alive) && !(m.t <= (this.deadT.get(me.id) ?? -1)), born = alive && !me.alive;
    me.alive = alive; me.hp = r[12]; me.armor = r[13]; me.helmet = !!(f & F.helmet); me.kit = !!(f & F.kit); me.resonator = !!(f & F.res); if (!alive) { me.x = me.px = r[1]; me.y = me.py = r[2]; me.z = me.pz = r[3]; this.log = []; return; }
    const ack = m.a[this.seat] ?? 0; let at = 0; while (this.sentAt.length && this.sentAt[0][0] <= ack) at = this.sentAt.shift()![1]; if (at) { const d = this.heard - at; this.rtt += (d - this.rtt) * (this.rtt ? 0.1 : 1); } while (this.log.length && this.log[0].n <= ack) this.base = this.log.shift()!.i;
    const o = m.o.find((x) => x[0] === me.id), quiet = g.time - this.ownT > this.log.length * TIMES.tick + 0.25;
    if (o) {
      me.planting = o[5]; me.defusing = o[6]; me.flashStart = o[7]; me.flashEnd = o[8]; me.flashPower = o[9]; me.tagEnd = o[10];
      if (quiet || born) { if (me.primary) { me.primary.ammo = o[1]; me.primary.reserve = o[2]; } if (me.secondary) { me.secondary.ammo = o[3]; me.secondary.reserve = o[4]; } me.nades = o.slice(17).map((i) => NADES[i - 1]).filter(Boolean); if (me.slot !== r[11]) { me.slot = r[11]; me.reloading = false; me.shots = 0; } me.nade = NADES[r[14] - 1] ?? null; if (me.reloading && !(f & F.reload)) { me.reloading = false; me.rel = 0; } const gun = me.gun(); if (gun && gun.id !== "messer") gun.fn = f & F.fn ? 1 : 0; if (!me.zoomNext && !!me.zoom !== !!(f & F.zoom)) me.zoom = f & F.zoom ? 1 : 0; }
    }
    const bx = me.x, by = me.y, bz = me.z, pp = [me.px, me.py, me.pz], pitch = me.pitch, yaw = me.yaw;
    me.x = r[1]; me.y = r[2]; me.z = r[3]; me.vx = r[4]; me.vy = r[5]; me.vz = r[6]; me.crouch = r[9] / 100; me.onGround = !!(f & F.ground); me.ladder = !!(f & F.ladder); me.airTop = o?.[11] ?? me.y; if (o) { me.stamina = o[12]; me.duckTired = o[13]; me.landT = o[14]; me.tagK = o[15]; me.ladT = o[16]; }
    let before = this.base; for (const x of this.log) { g.replay(me, x.i, before); before = x.i; } me.yaw = yaw; me.pitch = pitch;
    const dx = me.x - bx, dy = me.y - by, dz = me.z - bz, d = Math.hypot(dx, dy, dz);
    if (born || d > 2.5) { me.px = me.x; me.py = me.y; me.pz = me.z; this.off = { x: 0, y: 0, z: 0 }; }
    else { me.px = pp[0] + dx; me.py = pp[1] + dy; me.pz = pp[2] + dz; if (d > 0.002) { this.fixes++; this.off.x -= dx; this.off.y -= dy; this.off.z -= dz; } }
  }
  /** One tick on this device. */
  tick(inp: Input, now: number) {
    const g = this.g, dt = TIMES.tick; if (!this.snaps.length) return;
    const want = now + this.lead; g.time = Math.abs(want - g.time) > 0.5 ? want : g.time + dt + Math.max(-dt * 0.3, Math.min(dt * 0.3, want - g.time - dt)); this.clock = g.time;
    const k = Math.exp(-dt * 12); this.off.x *= k; this.off.y *= k; this.off.z *= k;
    this.others(g.time - this.delay);
    const me = this.me;
    if (me) {
      const prev = me.input; me.input = inp; me.prevInput = prev; this.n++;
      if (me.alive) { const gun = me.gun(), a0 = gun?.ammo, s0 = me.slot, r0 = me.reloading, n0 = me.nades.length, z0 = me.zoom, f0 = gun?.fn; this.sentAt.push([this.n, now]); if (this.sentAt.length > 200) this.sentAt.shift(); this.log.push({ n: this.n, i: { ...inp } }); if (this.log.length > 90) this.log.shift(); g.predict(me); me.input = inp; if (me.gun()?.ammo !== a0 || me.slot !== s0 || me.reloading !== r0 || me.nades.length !== n0 || me.zoom !== z0 || me.gun()?.fn !== f0 || me.fnEnd) this.ownT = g.time; }
      else { g.predict(me); this.log = [{ n: this.n, i: { ...inp } }]; }
      this.sent.push(packInput(this.n, inp)); if (this.sent.length > 8) this.sent.shift(); if (this.n % 2 === 0) this.fast({ k: "i", v: r3(g.time - this.delay), i: this.sent });
    }
    // what others do is shown at the moment their picture shows it
    while (this.evs.length && this.evs[0].t <= g.time - this.delay + 0.02) for (const e of this.evs.shift()!.e) { if (e.t === "shot" || e.t === "knife") { const p = g.byId(e.id); if (p) p[e.t === "shot" ? "lastFire" : "knifeSwing"] = g.time; } if (e.t === "shot" && e.id >= 0) { const d = Math.hypot(e.ex - e.x, e.ey - e.y, e.ez - e.z) || 1; g.tearSmoke(e.x, e.y, e.z, (e.ex - e.x) / d, (e.ey - e.y) / d, (e.ez - e.z) / d, Math.min(40, d)); } g.events.push(e); }
    if (this.evs.length > 60) this.evs.splice(0, this.evs.length - 60);
  }
  private sent: InRow[] = [];
  private others(t: number) {
    const s = this.snaps, g = this.g; let i = s.length - 1; while (i > 0 && s[i].t > t) i--; const a = s[i], b = s[i + 1], k = b ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0, late = b ? 0 : Math.max(0, Math.min(0.12, t - a.t));
    for (const r of a.p) {
      const p = g.byId(r[0]); if (!p || p.id === this.id) continue; const q = b?.p.find((x) => x[0] === r[0]) ?? r, f = r[10], jump = Math.hypot(q[1] - r[1], q[3] - r[3]) > 3, l = (n: number) => (jump ? r[n] : r[n] + (q[n] - r[n]) * k); p.px = p.x; p.py = p.y; p.pz = p.z;
      const alive = !!(f & F.alive) && !(a.t <= (this.deadT.get(p.id) ?? -1)), born = alive && !p.alive; if (!alive && p.alive) p.deadAt = g.time; p.alive = alive; if (!alive && r[1] !== undefined && p.x > -40) { p.px = p.x; p.py = p.y; p.pz = p.z; p.hp = 0; continue; }
      p.x = l(1) + r[4] * late; p.y = l(2); p.z = l(3) + r[6] * late; if (born || jump || Math.hypot(p.x - p.px, p.z - p.pz) > 2) { p.px = p.x; p.py = p.y; p.pz = p.z; }
      p.vx = r[4]; p.vy = r[5]; p.vz = r[6]; let dy = (q[7] - r[7]) % (Math.PI * 2); if (dy > Math.PI) dy -= Math.PI * 2; else if (dy < -Math.PI) dy += Math.PI * 2; p.yaw = r[7] + dy * k; p.pitch = l(8); p.crouch = l(9) / 100;
      p.onGround = !!(f & F.ground); p.ladder = !!(f & F.ladder); p.reloading = !!(f & F.reload); p.helmet = !!(f & F.helmet); p.kit = !!(f & F.kit); p.resonator = !!(f & F.res); p.input.fire = !!(f & F.fire); p.input.alt = !!(f & F.alt); p.planting = f & F.plant ? g.time : 0; p.defusing = f & F.defuse ? g.time : 0; p.slot = r[11]; p.hp = r[12]; p.armor = r[13]; p.nade = NADES[r[14] - 1] ?? null; p.gait = turn(r[15] ?? 0, q[15] ?? r[15] ?? 0, k); p.rel = r[16] ?? 0; const gun = p.gun(); if (gun && gun.id !== "messer") gun.fn = f & F.fn ? 1 : 0; p.zoom = f & F.zoom ? 1 : 0; p.relQuiet = !!(f & F.quiet);
    }
    if (this.id < 0) for (const r of a.o) { const p = g.byId(r[0]); if (!p) continue; if (p.primary) { p.primary.ammo = r[1]; p.primary.reserve = r[2]; } if (p.secondary) { p.secondary.ammo = r[3]; p.secondary.reserve = r[4]; } p.planting = r[5]; p.defusing = r[6]; p.punchP = r[7] ?? 0; p.punchY = r[8] ?? 0; } // somebody who only watches sees through everybody's eyes
    for (const r of (b ?? a).l ?? []) { const l = g.loose[r[0]]; if (l && r.every(Number.isFinite)) { const e = Math.hypot(r[1] - l.x, r[3] - l.z) > 2 ? 1 : 0.35; l.x += (r[1] - l.x) * e; l.y += (r[2] - l.y) * e; l.z += (r[3] - l.z) * e; } }
    const near = b ?? a; g.nades = near.n.map((r): Nade => { const o = g.nades.find((x) => x.id === r[0]), e = 0.3; return { id: r[0], kind: NADES[r[1]] ?? "nebel", owner: r[6], x: o ? o.x + (r[2] - o.x) * e : r[2], y: o ? o.y + (r[3] - o.y) * e : r[3], z: o ? o.z + (r[4] - o.z) * e : r[4], vx: 0, vy: 0, vz: 0, t0: 0, rest: !!r[5], restT: 0, done: false }; });
    if (g.storm) g.guestTower();
    for (const h of g.captives) if (h.state === "carried") { const c = g.byId(h.carrier); if (c) { h.x = c.x; h.y = c.y; h.z = c.z; h.yaw = c.yaw; } }
    if (g.res.state === "carried") { const c = g.byId(g.res.carrier); if (c) { g.res.x = c.x; g.res.y = c.y; g.res.z = c.z; } }
  }
}
