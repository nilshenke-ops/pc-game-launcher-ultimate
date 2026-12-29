// NULLPEGEL – bots. They only ever write the same Input a human produces, and they only know what they saw or heard.
import { HEAR, BLAST, BOT_LEVELS, GRENADES, MODE_EDGE, SIDE_EDGE, THROW, WEAPONS } from "./data";
import type { BotLevel, GrenadeId, WeaponId } from "./data";
import { findPath } from "./map";
import type { Way } from "./nav";
import { Game, emptyInput } from "./game";
import { Chatter } from "./chatter";
import { headOf } from "./skeleton";
import type { Player, Side } from "./game";

type V = { x: number; z: number; y?: number };
/** Distance on the floor; another storey is far away. */
const away = (p: { x: number; z: number; y: number }, v: V) => Math.hypot(p.x - v.x, p.z - v.z) + (v.y !== undefined && Math.abs(v.y - p.y) > 1.1 ? 12 : 0);
const mid = (v: V): V => ({ x: v.x + 0.5, z: v.z + 0.5, y: v.y });
type Role = "entry" | "support" | "awp" | "flank" | "anchor";
interface Memory { y?: number; x: number; z: number; t: number; seen: boolean }
type AttackPlan = "rushA" | "rushB" | "splitA" | "splitB" | "slowA" | "slowB" | "fakeA" | "fakeB";
type DefPlan = "212" | "stackA" | "stackB" | "push";

class Brain {
  p: Player; lvl: (typeof BOT_LEVELS)[BotLevel]; role: Role = "support";
  goal: V | null = null; goalKey = ""; lane: V[] = []; laneI = 0; path: Way[] = []; pi = 0; repathAt = 0;
  steerT = -9; stuckT = 0; stuckRef: V = { x: 0, z: 0 }; unstickUntil = 0; unstickDir = 1; jumpNext = false; climb: { x: number; z: number } | null = null;
  target = -1; reactEnd = 0; lastSeen = new Map<number, number>(); mem = new Map<number, Memory>();
  order: { x: number; z: number; until: number } | null = null;
  aimVY = 0; aimVP = 0; errY = 0; errP = 0; headShot = false; burst = 0; pauseUntil = 0; strafe = 1; strafeT = 0;
  hold: (V & { look: V }) | null = null; holdCrouch = false; gathered = false; lookAt: V | null = null; lookUntil = 0; pathLookT = -9; pathLookV: V | null = null;
  nadePlan: { kind: GrenadeId; from: V; to: V } | null = null; nadeStage = 0; nadeT = 0; nadeKind: GrenadeId = "nebel"; nadeAim: { yaw: number; pitch: number; power: number } | null = null;
  /** Throws still to be tried, the best one so far, how near it must come. */ lob: { kind: GrenadeId; to: V; yaw: number; tries: [number, number][]; best: { pitch: number; power: number; miss: number } | null; ok: number; /** Places a flash should be seen from. */ dazzle: V[] } | null = null;
  follow = -1; stay: "A" | "B" | null = null; hurt = 0; hp = 100; early = false; moved = 0; cleared: { x: number; z: number }[] = []; peekAt = 0;
  retreat = false; lastCall = 0; reloadWant = false; waitUntil = 0; scoped = false; listen = 0;
  constructor(p: Player, lvl: BotLevel) { this.p = p; this.lvl = BOT_LEVELS[lvl]; }
}

export class BotDirector {
  g: Game; brains = new Map<number, Brain>(); level: BotLevel; plans: { atk: AttackPlan; def: DefPlan; site: "A" | "B" } = { atk: "rushA", def: "212", site: "A" };
  /** Site the defending bots know the resonator to be at (heard or seen by one of them, then called out). */ private resAt = false; private resCall = 0;
  /** What each team knows by its own eyes and by radio (a call takes a moment). */ private calls: { squad: 0 | 1; id: number; x: number; z: number; y: number; at: number; res: boolean }[] = []; private known: [Map<number, { x: number; z: number; y: number; t: number }>, Map<number, { x: number; z: number; y: number; t: number }>] = [new Map(), new Map()];
  private wave = { at: 0, site: "", go: 0 }; private utilT = [0, 0]; private dead = new Set<number>(); private shifted = 0;
  private chat: Chatter | null = null;
  roundSeen = -1; bought = -1; liveSeen = -1; stats = { stuck: 0, repaths: 0 };
  constructor(g: Game, level: BotLevel) { this.g = g; this.level = level; for (const p of g.players) if (p.bot) this.brains.set(p.id, new Brain(p, level)); }

  /** Handicap of one bot: 1 = none. */
  private edge(p: Player) { const g = this.g; if (g.arena || g.cfg.mode === "train") return 1; const k = MODE_EDGE[g.cfg.mode]?.[g.cfg.map] ?? SIDE_EDGE[g.cfg.map][this.level === "einsteiger" ? "leicht" : this.level === "profi" ? "experte" : this.level]; return g.side(p) === g.goer ? 1 + k : 1 - k; }
  addBrain(p: Player) { this.brains.set(p.id, new Brain(p, this.level)); }
  /** Into a round that is already running (online, the host left): everybody gets a plan and a place, nobody buys again. */
  adopt() { const g = this.g; if (g.arena) return; this.roundSeen = g.round; this.newRound(); if (g.phase !== "buy") this.bought = g.round; }
  /** Bots with money to spare buy what a person of their team asks for. */
  private gifts() {
    const g = this.g; if (g.phase !== "buy" || g.tick % 32) return;
    for (const p of g.players) {
      if (!p.wish || !p.alive) continue; const w = p.wish, c = g.priceFor(p, w), rich = [...this.brains.values()].map((b) => b.p).filter((q) => q.alive && q !== p && q.squad === p.squad && q.money >= c + (q.primary ? 1000 : 4000)).sort((a, b) => b.money - a.money)[0];
      if (rich) { g.buy(rich, w, p.id); p.wish = null; }
    }
  }
  update() {
    this.gifts();
    const g = this.g;
    if (!g.arena && g.round !== this.roundSeen && g.phase === "buy") { this.roundSeen = g.round; this.newRound(); }
    if (g.phase === "buy" && this.bought !== g.round && g.time - g.roundStart > 1.2) { this.bought = g.round; this.buyAll(); }
    if (g.arena && this.bought !== 1) { this.bought = 1; for (const b of this.brains.values()) b.role = "entry"; }
    if (g.phase !== "planted") { this.resAt = false; this.resCall = 0; }
    else if (!this.resAt) {
      if (g.res.seen) this.resAt = true;
      else if (this.resCall) { if (g.time > this.resCall) this.resAt = true; }
      else { const h = [...this.brains.values()].find((b) => b.p.alive && g.side(b.p) === 0 && Math.hypot(b.p.x - g.res.x, b.p.z - g.res.z) < 26); if (h) { this.resCall = g.time + 0.8; g.radio(h.p, `Ich höre den Resonator bei ${g.res.site}!`, `I can hear the resonator at ${g.res.site}!`); } }
    }
    for (const o of g.orders.splice(0)) this.order(o);
    this.news(); this.chat ??= new Chatter(g); this.chat.update((p) => { const b = this.brains.get(p.id); return b ? g.players.filter((q) => q.alive && g.enemies(p, q) && g.time - (b.lastSeen.get(q.id) ?? -9) < 0.2) : []; }, this.plans.atk);
    for (const b of this.brains.values()) {
      const p = b.p;
      if (!p.alive) { b.order = null; p.input = { ...emptyInput(), yaw: p.yaw, pitch: p.pitch }; b.target = -1; b.path = []; continue; }
      this.think(b);
    }
  }

  // ---------- round planning ----------
  private newRound() {
    const g = this.g, r = g.r, tactics = this.brains.values().next().value?.lvl.tactics ?? 1;
    const atkPlans: AttackPlan[] = tactics >= 2 ? ["rushA", "rushB", "splitA", "splitB", "slowA", "slowB", "fakeA", "fakeB"] : tactics === 1 ? ["rushA", "rushB", "slowA", "slowB", "splitA", "splitB"] : ["rushA", "rushB", "splitA", "splitB", "splitA", "splitB"]; // beginners wander in on different ways
    const defPlans: DefPlan[] = tactics >= 2 ? ["212", "212", "stackA", "stackB", "push"] : ["212"];
    this.plans.atk = atkPlans[Math.floor(r() * atkPlans.length)]; this.plans.def = defPlans[Math.floor(r() * defPlans.length)];
    const only = g.world.m.sites.length === 1 ? g.world.m.sites[0].id : null; if (only) { this.plans.atk = this.plans.atk.replace(/[AB]$/, only).replace("fake", "split") as AttackPlan; this.plans.def = `stack${only}`; }
    this.plans.site = this.plans.atk.endsWith("A") ? "A" : "B"; this.bought = 0;
    const roles: Role[] = ["entry", "support", "awp", "flank", "anchor"];
    let i = 0;
    for (const b of this.brains.values()) {
      b.role = roles[i++ % 5]; b.target = -1; b.mem.clear(); b.lastSeen.clear(); b.path = []; b.goal = null; b.goalKey = ""; b.hold = null; b.retreat = false; b.gathered = false;
      b.nadePlan = null; b.nadeStage = 0; b.lane = []; b.laneI = 0; b.waitUntil = 0; b.scoped = false; b.listen = 0; b.order = null; b.errY = b.errP = 0;
      b.lob = null; b.follow = -1; b.stay = null; b.hurt = 0; b.hp = 100; b.early = false; b.moved = 0; b.cleared = []; b.peekAt = 0;
    }
    this.calls = []; this.known[0].clear(); this.known[1].clear(); this.wave = { at: 0, site: "", go: 0 }; this.utilT = [0, 0]; this.dead.clear(); this.shifted = 0;
    this.assign();
  }
  private assign() {
    if (this.g.storm) { // three ways to the tower, somebody else on each every round
      const g = this.g, q = g.plot!, turn = Math.floor(g.r() * 3); for (const s of [0, 1] as const) [...this.brains.values()].filter((b) => b.p.squad === s).forEach((b, i) => { b.lane = q.lanes[s][(i + turn) % 3].map((v) => ({ x: v.x, z: v.z, y: v.y })); }); return;
    }
    const g = this.g, atk = [...this.brains.values()].filter((b) => g.side(b.p) === g.goer), def = [...this.brains.values()].filter((b) => g.side(b.p) !== g.goer);
    const site = this.plans.site, other = site === "A" ? "B" : "A", plan = this.plans.atk, tactics = atk[0]?.lvl.tactics ?? 1;
    const lanesFor = (s: "A" | "B") => g.world.m.lanes[s];
    atk.forEach((b, i) => {
      let lane: V[];
      if (plan.startsWith("rush")) lane = lanesFor(site)[i % 2];
      else if (plan.startsWith("split")) lane = lanesFor(site)[i % (tactics ? 3 : lanesFor(site).length)];
      else if (plan.startsWith("slow")) lane = lanesFor(site)[i % 3];
      else lane = i < 2 ? lanesFor(other)[i % 2] : lanesFor(site)[i % 2]; // fake: two make noise at the other site
      b.lane = lane.map(mid); b.laneI = 0;
      if (plan.startsWith("slow")) b.waitUntil = g.phaseEnd + 14 + g.r() * 9; // lurk at the lane, then go
      else if (tactics < 2) b.waitUntil = g.phaseEnd + 4 + g.r() * (tactics ? 5 : 11); // beginners do not arrive as one
      const sp = g.world.m.nadeSpots.filter((n) => n.site === site);
      if (sp.length && g.r() < b.lvl.nades) { const n = sp[i % sp.length]; b.nadePlan = { kind: n.kind, from: mid(n.from), to: mid(n.to) }; }
    });
    const holds = g.world.m.holds, turn = Math.floor(g.r() * 12); // other posts every round
    const pick = (s: "A" | "B" | "mid", k: number) => { const hs = holds.filter((h) => h.site === s); return hs[(k + turn) % hs.length]; };
    const def212: ("A" | "B" | "mid")[] = this.plans.def === "stackA" ? ["A", "A", "A", "mid", "B"] : this.plans.def === "stackB" ? ["B", "B", "B", "mid", "A"] : ["A", "A", "mid", "B", "B"];
    const count: Record<string, number> = {};
    def.forEach((b, i) => { const s = def212[i % 5]; count[s] = (count[s] ?? 0) + 1; const h = pick(s, count[s] - 1); b.hold = { x: h.x, z: h.z, y: h.y, look: mid(h.look) }; const y = h.y ?? g.world.top(h.x, h.z), ly = g.world.top(h.look.x, h.look.z, y + 1); b.holdCrouch = g.r() < 0.3 && g.world.los(h.x + 0.001, y + 1.1, h.z + 0.001, h.look.x, ly + 1.4, h.look.z, false); });
    if (this.plans.def === "push" && def[2]) def[2].lane = g.world.m.push;
  }

  /** Somebody of the own team pointed at a place or an enemy. */
  private order(o: Game["orders"][number]) {
    const g = this.g, t = g.time, team = [...this.brains.values()].filter((b) => b.p.alive && b.p.squad === o.squad); if (o.say) { this.command(o, team); return; }
    const far = (b: Brain) => Math.hypot(b.p.x - o.x, b.p.z - o.z); if (!team.length || g.phase === "end" || g.phase === "over") return;
    if (o.foe >= 0) { for (const b of team) if (far(b) < 45) b.mem.set(o.foe, { x: o.x, z: o.z, y: o.y, t, seen: false }); return; }
    const goal = this.free(o.x, o.z, o.y), zn = g.world.zoneName(o.x, o.z, false, o.y), en = g.world.zoneName(o.x, o.z, true, o.y), say = (b: Brain) => g.radio(b.p, zn ? `Verstanden, unterwegs: ${zn}.` : "Verstanden, bin unterwegs.", `Copy, moving ${en ? "to " + en : "there"}.`);
    const site = g.arena ? undefined : g.world.m.sites.filter((s) => Math.hypot(s.center.x - o.x, s.center.z - o.z) < 9 && Math.abs((s.y ?? o.y) - o.y) < 2).sort((a, b) => Math.hypot(a.center.x - o.x, a.center.z - o.z) - Math.hypot(b.center.x - o.x, b.center.z - o.z))[0];
    if (site && g.side(team[0].p) === g.goer && g.phase !== "planted") { // the attack goes to the other station
      this.plans.site = site.id; this.plans.atk = `rush${site.id}` as AttackPlan;
      team.forEach((b, i) => { b.waitUntil = 0; b.nadePlan = null; b.order = null; b.laneI = 0; b.lane = g.phase === "buy" ? g.world.m.lanes[site.id][i % g.world.m.lanes[site.id].length].map(mid) : []; });
      say(team[0]); return;
    }
    const go = team.filter((b) => !b.p.resonator && b.p.carry < 0 && !b.p.defusing).sort((a, b) => far(a) - far(b)).slice(0, 2); for (const b of go) b.order = { ...goal, until: Math.max(t, g.phase === "buy" ? g.phaseEnd : 0) + 18 }; if (go.length) say(go[0]);
  }

  // ---------- economy ----------
  private buyAll() {
    const g = this.g;
    for (const side of [0, 1] as Side[]) {
      const team = [...this.brains.values()].filter((b) => g.side(b.p) === side);
      if (!team.length) continue;
      const humansMoney = g.players.filter((p) => !p.bot && g.side(p) === side).map((p) => p.money);
      const avg = (team.reduce((s, b) => s + b.p.money, 0) + humansMoney.reduce((s, m) => s + m, 0)) / (team.length + humansMoney.length);
      const pistolRound = g.round === 1 || g.round === g.half + 1 || team.every((b) => b.p.money <= 1000 && !b.p.primary);
      const eco = !pistolRound && avg < 3100 && team.filter((b) => !b.p.primary).length >= 3;
      const force = eco && g.loss[team[0].p.squad] >= 3 && avg > 2100;
      for (const b of team) this.buy(b, side, pistolRound, eco && !force, force);
    }
  }
  private buy(b: Brain, side: Side, pistol: boolean, eco: boolean, force: boolean) {
    const g = this.g, p = b.p, one = <T,>(l: T[]) => l[Math.floor(g.r() * l.length)];
    const rifle: WeaponId = side === 0 ? one<WeaponId>(["lotse", "lotse", "lotse", "lotse_s", "lotse_s", "sextant"]) : one<WeaponId>(["brecher", "brecher", "brecher", "brecher", "harpune"]);
    const cheap: WeaponId[] = side === 0 ? ["seeschwalbe", "seeschwalbe", "dorsch", "kescher", "schott", "barsch"] : ["stint", "stint", "dorsch", "kescher", "stummel", "barsch"], middle: WeaponId[] = side === 0 ? ["barkasse", "barkasse", "seeschwalbe", "barsch", "nebelkraehe", "schott", "qualle"] : ["kutter", "kutter", "stint", "barsch", "nebelkraehe", "brandungsbrecher", "qualle"];
    const nades = () => { for (const n of (["blitz", "nebel", "spreng", "brand"] as GrenadeId[])) if (g.r() < 0.25 + b.lvl.nades * 0.6 && p.money > 300) g.buy(p, n); };
    if (pistol) { if (g.r() < 0.55) g.buy(p, "vest"); else { g.buy(p, "blitz"); g.buy(p, "nebel"); } return; }
    if (eco) { if (p.money > 1700 && g.r() < 0.45) g.buy(p, one(side ? ["anker", "flunder", "lachs", "hering", "zwilling", "poller"] : ["anker", "aal", "lachs", "hering", "zwilling", "poller"])); return; }
    if (!p.primary) {
      if (force) { g.buy(p, one(cheap)); g.buy(p, "vest"); return; }
      if (b.role === "awp" && p.money >= 6200) g.buy(p, g.r() < 0.12 ? (side ? "sturmflut" : "deichgraf") : "leuchtturm");
      else if (b.role === "awp" && p.money >= 3300 && g.r() < 0.5) g.buy(p, "dorn");
      else if (p.money >= 3700) { if (!g.buy(p, g.r() < 0.06 && p.money > 6000 ? "walross" : g.r() < 0.06 ? "schwarm" : rifle)) g.buy(p, side ? "brecher" : "lotse"); }
      else if (p.money >= 2400) g.buy(p, g.r() < 0.05 ? "nebelhorn" : one(middle));
    }
    if (!p.primary && p.money < 2400 && g.r() < 0.5) g.wish(p, side ? "brecher" : "lotse"); // somebody with money may help
    if (p.money >= 1000) g.buy(p, "vestHelmet"); else if (p.money >= 650) g.buy(p, "vest");
    if (side === 0 && p.money >= 900 && g.r() < 0.7) g.buy(p, "kit");
    nades();
  }

  // ---------- per-tick thinking ----------
  private think(b: Brain) {
    const g = this.g, p = b.p, inp = { ...emptyInput(), yaw: p.input.yaw, pitch: p.input.pitch, slot: 0, nade: null as GrenadeId | null };
    const t = g.time;
    if (g.phase === "buy" || g.phase === "over") { p.input = inp; return; }
    // perception (every 3 ticks, staggered)
    if ((g.tick + p.id) % 3 === 0) this.perceive(b);
    const tgt = b.target >= 0 ? g.byId(b.target) : null;
    const visible = !!tgt && tgt.alive && (b.lastSeen.get(tgt.id) ?? -9) > t - 0.12;
    const wantSlot = this.pickSlot(b, visible, tgt);
    inp.slot = wantSlot;
    // grenade throwing sequence
    if (b.lob) this.solve(b);
    if (b.nadeStage > 0 && visible && tgt && Math.hypot(tgt.x - p.x, tgt.z - p.z) < 14 && b.nadeStage === 1) { b.nadeStage = 0; b.nadeAim = null; inp.slot = this.pickSlot(b, visible, tgt); } // no time for that now
    if (b.nadeStage > 0 && this.doNade(b, inp)) { this.heat(b, inp); p.input = inp; return; }
    if (p.hp < b.hp) b.hurt = t; b.hp = p.hp;
    b.climb = null; let moveTo: V | null = null, look: V | null = null, stop = false, down = -0.02;
    if (visible && tgt) {
      this.combat(b, tgt, inp);
      const d = Math.hypot(tgt.x - p.x, tgt.z - p.z);
      if (d < 9 && b.lvl.tactics >= 1 && p.slot !== 3) { // strafe while spraying up close
        if (t > b.strafeT) { b.strafe = -b.strafe; b.strafeT = t + 0.25 + g.r() * 0.45; }
        inp.right = b.strafe;
      }
      const f = d > 7 && t > b.reactEnd ? this.flashNear(b) : null; if (f) { this.turnTo(b, Math.atan2(-(f.x - p.x), -(f.z - p.z)), 0, inp, 12); inp.fire = false; }
      this.heat(b, inp); p.input = inp; this.after(b, inp); return;
    }
    // reload when safe
    const gun = p.gun();
    const calm = t - Math.max(...[...b.lastSeen.values(), -9]);
    if (p.reloading) inp.reload = p.relQuiet || (b.lvl.tactics >= 2 && t - p.relT < 0.3 && calm > 3 && [...b.mem.values()].some((m) => t - m.t < 6 && Math.hypot(m.x - p.x, m.z - p.z) < 16)); // somebody near who has not seen us: quietly
    else if (gun && WEAPONS[gun.id].mag > 0 && gun.ammo < WEAPONS[gun.id].mag * (WEAPONS[gun.id].shellReload ? 0.8 : 0.34) && gun.reserve > 0 && calm > 1.2 && !p.prevInput.reload) inp.reload = true; // the rest of the magazine is lost: only when it is nearly empty
    if (p.zoom && calm > 1.5 && !p.prevInput.alt) inp.alt = true; // telescope down
    // remembered enemy: pre-aim at it, sometimes go after it
    const recent = [...b.mem.entries()].filter(([, m]) => t - m.t < 5).sort((a, b2) => b2[1].t - a[1].t)[0];
    // objectives
    const side = g.side(p), res = g.res;
    const boss = b.follow >= 0 ? g.byId(b.follow) : null; if (boss && !boss.alive) b.follow = -1; const flee = this.save(b);
    if (flee) { moveTo = flee; if (away(p, flee) < 1) { stop = true; inp.crouch = true; look = this.sweep(b, { x: g.world.w / 2, z: g.world.d / 2 }); } }
    else if (boss?.alive && g.phase === "live" && !g.arena && !(p.resonator && g.world.site(p.x, p.z, p.y))) { const d = away(p, boss), gap = 2.2 + p.id % 4 * 1.1; moveTo = { x: boss.x, z: boss.z, y: boss.y }; if (d < gap) { stop = true; look = this.sweep(b, { x: boss.x - Math.sin(boss.yaw + (p.id % 3 - 1) * 0.9) * 12, z: boss.z - Math.cos(boss.yaw + (p.id % 3 - 1) * 0.9) * 12 }); inp.walk = true; } }
    else if (b.order && t < b.order.until && g.phase === "live" && !p.resonator && p.carry < 0) {
      moveTo = b.order; if (away(p, b.order) < 1.6) { stop = true; look = this.sweep(b, { x: g.world.w / 2, z: g.world.d / 2 }); }
    } else if (g.arena) { moveTo = this.dmRoam(b); }
    else if (g.storm) {
      const q = g.plot!, tw = g.tower, own = tw.owner === p.squad, team = g.players.filter((o) => o.alive && o.squad === p.squad), foes = g.players.some((o) => o.alive && o.squad !== p.squad), no = p.id % 3, spot = q.spots[p.squad ? (3 - no) % 3 : no], lane = this.laneGoal(b), left = g.phaseEnd - t;
      const first = [...team].filter((o) => o.bot).sort((u, v) => away(u, q.tower.center) - away(v, q.tower.center))[0] === p; // the nearest takes it, the others look out
      if (g.phase !== "live") { stop = true; }
      else if (!own && (!foes || left < 12 || g.onTower(p))) { moveTo = spot; if (away(p, spot) < 0.7) { stop = true; look = this.sweep(b, q.spawns[1 - p.squad][0]); inp.crouch = no !== 1; } }
      else if (own && q.keep !== p.squad && first || !own && !lane) { moveTo = spot; if (away(p, spot) < 0.7) { stop = true; look = this.sweep(b, q.spawns[1 - p.squad][0]); inp.crouch = no !== 1; } }
      else if (own && q.keep === p.squad && !first || own) { // hold the ways to the tower
        const l = q.keep === p.squad ? q.posts : [...q.posts].sort((u, v) => Math.hypot(u.x - q.spawns[p.squad][0].x, u.z - q.spawns[p.squad][0].z) - Math.hypot(v.x - q.spawns[p.squad][0].x, v.z - q.spawns[p.squad][0].z)), o = first && q.keep === p.squad ? { ...spot, look: q.spawns[1 - p.squad][0] } : l[no];
        if (tw.by >= 0 || tw.both) moveTo = spot; else { moveTo = { x: o.x, z: o.z, y: o.y }; if (away(p, o) < 0.8) { stop = true; look = this.sweep(b, o.look); inp.walk = true; } }
      } else moveTo = lane ?? spot;
    }
    else if (g.rescue) {
      const m = g.world.m, home = m.safe![0], safe = { x: (home.x0 + home.x1) / 2, z: (home.z0 + home.z1) / 2 }, carried = g.captives.find((c) => c.state === "carried"), lying = g.captives.find((c) => c.state === "dropped"), far = (q: { x: number; z: number }) => (o: { x: number; z: number }) => Math.hypot(o.x - q.x, o.z - q.z);
      if (side === 0) {
        const site = this.plans.site, c = lying ?? g.captives.find((q) => q.state === "wait" && q.seen && (q.site === site || away(p, q) < 9)), lane = c && c.state === "dropped" ? null : this.laneGoal(b);
        if (p.carry >= 0) { const l = m.safe!.map((r) => this.free((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2)).sort((u, v) => away(p, u) - away(p, v))[0]; moveTo = l; }
        else if (carried) { const q = g.byId(carried.carrier); moveTo = q && away(p, q) > 5 ? { x: q.x, z: q.z, y: q.y } : this.free(safe.x, safe.z); }
        else if (c && (!lane || away(p, c) < 9)) {
          const first = !g.players.some((o) => o !== p && o.alive && g.side(o) === 0 && o.bot && far(c)(o) < far(c)(p) - 0.2), d = away(p, c);
          if (first && d < 1.15 && (p.defusing > 0 || this.siteSafe(b))) { inp.use = true; stop = true; look = { x: c.x, z: c.z }; down = Math.atan2(c.y + 0.5 - p.eye, Math.max(0.3, d)); }
          else if (first) moveTo = { x: c.x, z: c.z, y: c.y };
          else { const spot = m.siteSpots[c.site][p.id % m.siteSpots[c.site].length]; moveTo = spot; if (away(p, spot) < 0.9) { stop = true; look = this.sweep(b, m.sites.find((s) => s.id === c.site)!.center); } }
        } else if (t < b.waitUntil && b.laneI >= 1 && lane) { stop = true; look = lane; }
        else { const l = m.captives![site], spot = l[(p.id + Math.floor(t / 6)) % l.length]; moveTo = lane ?? spot; if (moveTo === spot && away(p, spot) < 1.6) { stop = true; look = this.sweep(b, m.sites.find((s) => s.id === site)!.center); } }
      } else if (lying?.known) { const q = this.free(lying.x, lying.z, lying.y); moveTo = q; if (away(p, q) < 2.5 + p.id % 3) { stop = true; look = this.sweep(b, safe); } }
      else if ((carried || lying) && p.id % 3) { // everybody hears that somebody was picked up: off to the way home
        const l = m.cut ?? [], q = l[p.id % l.length]; if (q) { moveTo = q; if (away(p, q) < 1.2) { stop = true; look = this.sweep(b, q.look); inp.crouch = p.id % 2 === 0; } }
      } else if (b.lane.length && b.laneI < b.lane.length && t - g.roundStart < 40) moveTo = this.laneGoal(b);
      else if (b.hold) { // somebody of the own side fell next to the other room: help there
        const fell = g.players.filter((o) => g.side(o) === 1 && !o.alive && o.deadAt > g.roundStart).sort((u, v) => v.deadAt - u.deadAt)[0], near = (q: { x: number; z: number; y?: number }) => (o: { x: number; z: number; y: number }) => Math.hypot(o.x - q.x, o.z - q.z) + Math.abs(o.y - (q.y ?? o.y)) * 5;
        const hot = fell && [...m.sites].sort((u, v) => near(u.center)(fell) - near(v.center)(fell))[0], own = [...m.sites].sort((u, v) => near(u.center)({ ...b.hold!, y: b.hold!.y ?? p.y }) - near(v.center)({ ...b.hold!, y: b.hold!.y ?? p.y }))[0], l = hot && hot !== own && p.id % 2 && t - fell.deadAt > 2.5 ? m.postplant[hot.id] : null, h = l ? l[p.id % l.length] : b.hold; moveTo = { x: h.x, z: h.z, y: h.y }; if (away(p, h) < 0.9) { stop = true; look = this.sweep(b, h.look); inp.crouch = b.holdCrouch; inp.walk = true; } }
    }
    else if (side === 1) {
      if (p.resonator && g.phase === "live") {
        const site = this.plans.site, here = g.world.site(p.x, p.z, p.y);
        if (here) { if (this.siteSafe(b)) { inp.use = true; stop = true; inp.crouch = true; } else moveTo = this.laneGoal(b) ?? g.world.m.siteSpots[site][0]; }
        else moveTo = this.laneGoal(b) ?? g.world.m.siteSpots[site][(p.id) % 4];
      } else if (res.state === "dropped" && g.phase === "live") moveTo = { x: res.x, z: res.z, y: res.y };
      else if (g.phase === "planted" && res.site) { const pp = g.world.m.postplant[res.site][p.id % 4]; moveTo = { x: pp.x, z: pp.z, y: pp.y };
        // someone is audibly working on the resonator: go and stop them instead of waiting at the post
        const busy = b.lvl.tactics >= 1 && Math.hypot(p.x - res.x, p.z - res.z) < 24 && g.players.some((o) => o.alive && o.defusing > 0 && t - o.defusing > 0.6 + p.id % 3 * 0.4);
        if (busy) { moveTo = { x: res.x, z: res.z, y: res.y }; look = moveTo; } else if (away(p, pp) < 1.2) { look = pp.look; stop = true; inp.crouch = p.id % 2 === 0; } }
      else if (t < b.waitUntil && b.laneI >= 1) { stop = true; look = b.lane[Math.min(b.laneI, b.lane.length - 1)]; }
      else if (b.stay && b.hold && b.laneI >= b.lane.length) { const h = b.hold; moveTo = { x: h.x, z: h.z, y: h.y }; if (away(p, h) < 0.9) { stop = true; look = this.sweep(b, h.look); } }
      else if (t < this.wave.go && this.wave.site === this.plans.site + p.squad && !g.world.site(p.x, p.z, p.y) && away(p, { ...g.world.m.sites.find((s) => s.id === this.plans.site)!.center }) < 27 && !recent) { stop = true; look = this.laneGoal(b) ?? g.world.m.siteSpots[this.plans.site][0]; } // the grenades first
      else {
        const spot = g.world.m.siteSpots[this.plans.site][(p.id + 1) % 4]; moveTo = this.laneGoal(b) ?? spot;
        if (moveTo === spot && away(p, spot) < 0.9) { stop = true; look = this.sweep(b, { x: g.world.w / 2, z: 8 }); }
      }
    } else {
      if (g.phase === "planted" && !this.resAt) { // only the beeping helps: go and listen, the nearer site first
        const s = g.world.m.sites.length > 1 ? g.world.m.sites : [g.world.m.sites[0], g.world.m.sites[0]], far = (k: number) => Math.hypot(s[k].center.x - p.x, s[k].center.z - p.z) + (Math.abs((s[k].y ?? p.y) - p.y) > 1.8 ? 22 : 0); if (!b.listen) b.listen = far(0) < far(1) ? 1 : 2; if (far(b.listen - 1) < 20) b.listen = 3 - b.listen; moveTo = this.free(s[b.listen - 1].center.x, s[b.listen - 1].center.z, s[b.listen - 1].y);
      } else if (g.phase === "planted" && res.site) {
        const d = away(p, res);
        const threat = [...b.mem.values()].some((m) => t - m.t < 2.5 && Math.hypot(m.x - res.x, m.z - res.z) < 14);
        const mates = g.players.filter((o) => o.alive && g.side(o) === 0 && o !== p && Math.hypot(o.x - res.x, o.z - res.z) < 25).length;
        // retake together: gather out of sight and go in as a group, as long as the time allows it
        const left = g.players.filter((o) => o.alive && g.side(o) === 0 && o !== p), close = left.filter((o) => Math.hypot(o.x - p.x, o.z - p.z) < 10).length, meet = g.world.m.rally?.[res.site];
        if (meet && !b.gathered) { const m = away(p, meet); if (!left.length || d < 15 || res.fuseEnd - t < 21 || (m < 7 && close >= Math.min(2, left.length))) b.gathered = true; }
        if (meet && !b.gathered) { moveTo = { x: meet.x, z: meet.z, y: meet.y }; if (away(p, meet) < 2) { stop = true; look = { x: res.x, z: res.z }; } }
        else if (d < 1.2 && (!threat || res.fuseEnd - t < (p.kit ? 6 : 11))) { inp.use = true; inp.crouch = true; stop = true; look = { x: res.x, z: res.z }; down = Math.atan2(res.y + 0.15 - p.eye, Math.max(0.05, d)); }
        else if (!threat || mates >= 1 || res.fuseEnd - t < 15) moveTo = { x: res.x, z: res.z, y: res.y };
        else moveTo = this.free(res.x + (res.site === "A" ? 10 : -6), res.z + 8, res.y);
      } else if (b.lane.length && b.laneI < b.lane.length && t - g.roundStart < 40) moveTo = this.laneGoal(b);
      else if (b.hold) {
        // rotate if teammates call the other site
        // whoever was seen or hit does not stand at the same place again
        if (b.lvl.tactics >= 2 && b.hurt > b.moved && t - b.hurt > 1.5 && !recent) { b.moved = t; const at = b.hold, near = g.world.m.holds.filter((q) => Math.hypot(q.x - at.x, q.z - at.z) > 2 && Math.hypot(q.x - at.x, q.z - at.z) < 22); if (near.length) { const q = near[Math.floor(g.r() * near.length)]; b.hold = { x: q.x, z: q.z, y: q.y, look: mid(q.look) }; } }
        const h = b.hold; moveTo = { x: h.x, z: h.z, y: h.y };
        if (away(p, h) < 0.9) {
          // the first attackers are due: close the way with smoke or fire
          if (!b.early && t - g.roundStart > 5) { b.early = true; const D = Math.hypot(h.look.x - p.x, h.look.z - p.z), kind = (["brand", "nebel", "spreng"] as GrenadeId[]).find((k) => p.nades.includes(k)); if (kind && D > 9 && D < 26 && g.r() < b.lvl.nades * 0.7) this.startNade(b, kind, { x: h.look.x, z: h.look.z, y: g.world.top(h.look.x, h.look.z, (h.y ?? p.y) + 0.5) }); }
          stop = true; look = this.sweep(b, h.look); inp.crouch = b.holdCrouch; inp.walk = true;
          if (b.lvl.tactics >= 2 && !b.holdCrouch) { // a short look out and back
            if (t > b.peekAt + 0.9) b.peekAt = t + 3 + g.r() * 5; const k = t - b.peekAt; if (k > 0) { const way = p.id % 2 ? 1 : -1, c = Math.cos(p.yaw), n = Math.sin(p.yaw), dir = k < 0.4 ? way : k < 0.8 ? -way : 0; if (!dir || this.walkLine(p, { x: p.x + c * dir * 0.8, z: p.z - n * dir * 0.8 })) inp.right = dir; }
          }
        }
      }
    }
    // low health: back off towards teammates (unless we're the one planting/defusing)
    if (b.lvl.tactics >= 1 && p.hp < 30 && recent && !inp.use && p.carry < 0 && g.phase !== "planted") {
      const mate = g.players.filter((o) => o.alive && o !== p && !g.enemies(p, o) && !o.dummy).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0];
      if (mate && Math.hypot(mate.x - p.x, mate.z - p.z) > 4) moveTo = { x: mate.x, z: mate.z, y: mate.y };
    }
    // hunt a remembered enemy (attackers, aggressive roles) when nothing else is urgent
    if (recent && !stop && !inp.use) {
      const m = recent[1], d = Math.hypot(m.x - p.x, m.z - p.z);
      look = { x: m.x, z: m.z, y: m.y };
      if ((b.role === "entry" || b.role === "flank" || g.arena) && !(g.storm && g.phaseEnd - t < 12) && d < 25 && !p.resonator && p.carry < 0 && g.phase !== "planted") moveTo = { x: m.x, z: m.z, y: m.y };
      if (d < 18 && g.r() < b.lvl.nades * 0.006 && p.nades.includes("spreng") && !g.world.los(p.x, p.eye, p.z, m.x, (m.y ?? 0) + 1, m.z) && !g.players.some((q) => q.alive && q !== p && !g.enemies(p, q) && Math.hypot(q.x - m.x, q.z - m.z) < 6)) this.startNade(b, "spreng", m);
    }
    const flash = this.flashNear(b); if (flash && !inp.use) look = flash;
    if (b.nadePlan && !b.nadeStage && !b.lob && away(p, b.nadePlan.from) < 5 && p.nades.includes(b.nadePlan.kind) && g.phase === "live") { this.startNade(b, b.nadePlan.kind, b.nadePlan.to); b.nadePlan = null; }
    // movement
    if (moveTo && !stop) this.steer(b, moveTo, inp);
    // where to look: threat > hold > path ahead
    if (!look) look = this.pathLook(b);
    const climb = b.climb as { x: number; z: number } | null;
    if (climb) { this.turnTo(b, Math.atan2(-climb.x, -climb.z), 0.3, inp, 9); inp.fwd = 1; inp.right = 0; }
    else if (look) { const D = Math.hypot(look.x - p.x, look.z - p.z); if (down > -0.1 && look.y !== undefined && D > 1.5) down = Math.max(-0.7, Math.min(0.7, Math.atan2(look.y + 1.5 - p.eye, D))); this.turnTo(b, Math.atan2(-(look.x - p.x), -(look.z - p.z)), down, inp, down < -0.1 && inp.use ? 9 : 4.2); }
    if (inp.use && (side === 1 ? p.resonator : true)) { inp.fwd = 0; inp.right = 0; }
    this.heat(b, inp);
    p.input = inp; this.after(b, inp);
  }
  private after(b: Brain, inp: ReturnType<typeof emptyInput>) {
    const g = this.g;
    if (b.jumpNext) { inp.jump = true; b.jumpNext = false; }
    // radio callouts
    if (g.time - b.lastCall > 6) {
      const seen = [...b.mem.entries()].filter(([, m]) => m.seen && g.time - m.t < 0.5);
      if (seen.length >= 2) { const m = seen[0][1], zn = g.world.zoneName(m.x, m.z, false, m.y), en = g.world.zoneName(m.x, m.z, true, m.y); if (zn) { g.radio(b.p, `${seen.length === 2 ? "Zwei" : seen.length === 3 ? "Drei" : "Viele"} bei ${zn}!`, `${seen.length} at ${en}!`); b.lastCall = g.time; } }
    }
    if (g.res.state === "dropped" && g.time - b.lastCall > 8 && g.side(b.p) === 1 && g.r() < 0.01) { const zn = g.world.zoneName(g.res.x, g.res.z, false, g.res.y); g.radio(b.p, `Resonator liegt ${zn ? "bei " + zn : "am Boden"}.`, `Resonator is down ${zn ? "at " + g.world.zoneName(g.res.x, g.res.z, true, g.res.y) : ""}.`); b.lastCall = g.time; }
  }
  private pickSlot(b: Brain, visible: boolean, tgt: Player | null) {
    const p = b.p;
    if (b.nadeStage > 0) return 4;
    if (p.primary && (p.primary.ammo > 0 || p.primary.reserve > 0)) {
      if (visible && tgt && p.primary.ammo === 0 && p.secondary && p.secondary.ammo > 0) return 2; // switching is faster than reloading
      return 1;
    }
    if (p.secondary && (p.secondary.ammo > 0 || p.secondary.reserve > 0)) return 2;
    return 3;
  }

  // ---------- perception ----------
  private perceive(b: Brain) {
    const g = this.g, p = b.p, t = g.time;
    let best: Player | null = null, bd = 1e9;
    for (const o of g.players) {
      if (!o.alive || !g.enemies(p, o)) continue;
      const near = Math.hypot(o.x - p.x, o.z - p.z) < 2.2;
      if (g.canSee(p, o, near ? -1 : 0.2)) {
        const d = Math.hypot(o.x - p.x, o.z - p.z);
        const was = b.lastSeen.get(o.id) ?? -9;
        b.lastSeen.set(o.id, t); b.mem.set(o.id, { x: o.x, z: o.z, y: o.y, t, seen: true }); this.tell(b, o);
        const score = d - (o.id === b.target ? 6 : 0);
        if (score < bd) { bd = score; best = o; }
        if (t - was > 1.2 && o.id !== b.target) { /* fresh sighting – reaction handled on target switch */ }
      }
    }
    if (best && best.id !== b.target) {
      const fresh = t - (b.mem.get(best.id)?.t ?? -9) > 0 && (t - (b.lastSeen.get(best.id) ?? -9) < 0.2);
      const r = b.lvl.react, k = this.edge(p); b.target = best.id; b.reactEnd = t + (r[0] + g.r() * (r[1] - r[0]) * (fresh ? 1 : 0.5)) * k * (p.speed() < 0.6 && Math.abs(angDiff(Math.atan2(-(best.x - p.x), -(best.z - p.z)), p.yaw)) < 0.35 ? 0.7 + Math.min(3, b.lvl.tactics) * 0.1 : 1); // who stands still and watches exactly this corner is ready
      b.headShot = g.r() < 0.18 + b.lvl.tactics * 0.12;
      const e = b.lvl.aimErr * k * Math.PI / 180, d = Math.hypot(best.x - p.x, best.z - p.z);
      b.errY = (g.r() - 0.5) * 2 * e * (1.4 + 6 / (d + 2)); b.errP = (g.r() - 0.5) * e * (1.2 + 4 / (d + 2));
      b.burst = 0; b.pauseUntil = 0;
    } else if (!best && b.target >= 0 && t - (b.lastSeen.get(b.target) ?? -9) > 1.5) b.target = -1;
    // hearing: steps, shots, reloads – position is fuzzy
    for (const s of g.sounds) {
      if (t - s.t > 0.06 || s.id === p.id) continue;
      const src = s.id >= 0 ? g.byId(s.id) : null;
      if (src && !g.enemies(p, src)) continue;
      if (s.id === -3 && g.side(p) === 1) continue; // own resonator beeps
      const d = Math.hypot(s.x - p.x, s.z - p.z); const far = Math.min(s.r, HEAR.bots); if (d > far) continue;
      const fuzz = 1.5 + d * 0.12, key = s.id >= 0 ? s.id : -100 - Math.floor(s.x);
      const prev = b.mem.get(key);
      if (!prev || !prev.seen || t - prev.t > 0.5) b.mem.set(key, { x: s.x + (g.r() - 0.5) * fuzz, z: s.z + (g.r() - 0.5) * fuzz, t, seen: false });
      if (d < far * 0.7 && t > b.lookUntil && g.r() < 0.5) { b.lookAt = { x: s.x, z: s.z }; b.lookUntil = t + 1.2; }
    }
    for (const [k, m] of b.mem) if (t - m.t > 8) b.mem.delete(k);
  }
  private siteSafe(b: Brain) { const t = this.g.time; return ![...b.mem.values()].some((m) => m.seen && t - m.t < 1.5 && Math.hypot(m.x - b.p.x, m.z - b.p.z) < 20); }

  // ---------- aiming and shooting ----------
  private combat(b: Brain, o: Player, inp: ReturnType<typeof emptyInput>) {
    const g = this.g, p = b.p, t = g.time, dt = 1 / 64;
    const gun = p.gun(), d = gun ? WEAPONS[gun.id] : null;
    const dx = o.x - p.x, dz = o.z - p.z, dist = Math.hypot(dx, dz);
    const hd = b.headShot ? headOf(o) : null, aimY = hd ? hd[1] : o.y + o.height * 0.66;
    // lead a little, plus a slowly settling personal aim error
    const lead = 0.05 * (1 - b.lvl.tactics * 0.2);
    const tx = (hd ? hd[0] : o.x) + o.vx * lead, tz = (hd ? hd[2] : o.z) + o.vz * lead;
    b.errY *= Math.exp(-dt * (0.9 + b.lvl.tactics * 0.5)); b.errP *= Math.exp(-dt * (0.9 + b.lvl.tactics * 0.5));
    const moving = Math.hypot(o.vx, o.vz) > 2;
    const jitter = (b.lvl.aimErr * Math.PI / 180) * (moving ? 0.35 : 0.12) * 0.05;
    b.errY += (g.r() - 0.5) * jitter; b.errP += (g.r() - 0.5) * jitter;
    let yaw = Math.atan2(-(tx - p.x), -(tz - p.z)) + b.errY;
    let pitch = Math.atan2(aimY - p.eye, Math.hypot(tx - p.x, tz - p.z)) + b.errP;
    // partial recoil control
    const comp = Math.min(1, 0.35 + b.lvl.tactics * 0.18);
    pitch -= p.punchP * Math.PI / 180 * 2 * comp; yaw += p.punchY * Math.PI / 180 * 2 * comp;
    const reacting = t < b.reactEnd;
    this.turnTo(b, yaw, pitch, inp, reacting ? b.lvl.aimSpeed * 0.35 : b.lvl.aimSpeed);
    if (reacting || !d || !gun) return;
    if (d.kind === "knife") { if (dist > 1.1) this.steer(b, { x: o.x, z: o.z, y: o.y }, inp); inp.fire = dist < 1.75; return; }
    // stop before shooting at range (steer against the own movement)
    if (dist > 8 && d.kind !== "smg" && d.kind !== "shotgun") this.brake(b, inp);
    else if (d.kind === "shotgun" && dist > 5) { inp.fwd = 1; }
    if (d.scope && !p.prevInput.alt) { if (d.kind === "sniper" ? !p.zoom && !p.zoomNext : dist > 18 ? !p.zoom : dist < 11 && !!p.zoom) inp.alt = true; } // the small telescope of a rifle only for far targets
    const ey = angDiff(p.input.yaw, yaw), ep = p.input.pitch - pitch;
    const tol = Math.max(0.8 * Math.PI / 180, Math.atan2(0.22, dist)) * (dist < 6 ? 2.2 : 1);
    if (Math.abs(ey) > tol * 2.4 || Math.abs(ep) > tol * 2.4) return;
    if (d.scope && d.kind === "sniper" && (p.speed() > 1.2 || !p.zoom || t - p.zoomT < 0.16)) return;
    if (gun.ammo === 0) { inp.reload = true; return; }
    if (t < b.pauseUntil) return;
    const maxBurst = dist > 22 ? Math.max(2, b.lvl.burst - 2) : dist > 12 ? b.lvl.burst : 30;
    if (d.auto) {
      inp.fire = true; b.burst++;
      if (b.burst >= maxBurst * 2.2) { b.burst = 0; b.pauseUntil = t + 0.22 + g.r() * 0.18; }
    } else if (d.cock) inp.fire = true; // the hammer needs its time
    else {
      inp.fire = !p.prevInput.fire; // tap
      if (d.kind === "pistol" && dist > 15 && t - p.lastFire < 0.32) inp.fire = false;
    }
  }
  /** Stand still quickly: better bots steer against their own movement, beginners just let go. */
  private brake(b: Brain, inp: ReturnType<typeof emptyInput>) {
    const p = b.p, sp = p.speed(); inp.fwd = inp.right = 0; if (b.lvl.tactics < 1 || sp < 0.9 || !p.onGround) return;
    const s = Math.sin(p.input.yaw), c = Math.cos(p.input.yaw), x = -p.vx / sp, z = -p.vz / sp; inp.fwd = -s * x - c * z; inp.right = c * x - s * z;
  }
  /** Second-order (spring) view movement with slight overshoot – human-like flicks. */
  private turnTo(b: Brain, yaw: number, pitch: number, inp: ReturnType<typeof emptyInput>, speed: number) {
    const dt = 1 / 64, p = b.p, w = speed, zeta = 0.62;
    const ey = angDiff(yaw, p.input.yaw), ep = pitch - p.input.pitch;
    b.aimVY += (w * w * ey - 2 * zeta * w * b.aimVY) * dt; b.aimVP += (w * w * ep - 2 * zeta * w * b.aimVP) * dt;
    const maxV = 14; b.aimVY = Math.max(-maxV, Math.min(maxV, b.aimVY)); b.aimVP = Math.max(-maxV, Math.min(maxV, b.aimVP));
    inp.yaw = p.input.yaw + b.aimVY * dt; inp.pitch = Math.max(-1.3, Math.min(1.3, p.input.pitch + b.aimVP * dt));
  }
  private sweep(b: Brain, look: V): V {
    const p = b.p, t = this.g.time, base = Math.atan2(look.x - p.x, look.z - p.z), a = base + Math.sin(t * 0.6 + p.id) * 0.35;
    if (b.lookAt && t < b.lookUntil) return b.lookAt;
    return { x: p.x + Math.sin(a) * 10, z: p.z + Math.cos(a) * 10 };
  }

  // ---------- navigation ----------
  private laneGoal(b: Brain): V | null {
    const p = b.p;
    while (b.laneI < b.lane.length && away(p, b.lane[b.laneI]) < 2.5) b.laneI++;
    return b.laneI < b.lane.length ? b.lane[b.laneI] : null;
  }
  private dmRoam(b: Brain): V {
    const g = this.g, p = b.p, hs = g.world.m.holds;
    if (!b.goal || away(p, b.goal) < 2) { const extra = g.world.m.roam; const all = [...hs.map((h): V => ({ x: h.x, z: h.z, y: h.y })), ...extra]; b.goal = all[Math.floor(g.r() * all.length)]; }
    return b.goal;
  }
  private steer(b: Brain, to: V, inp: ReturnType<typeof emptyInput>) {
    const g = this.g, p = b.p, t = g.time;
    // standing still on purpose (waiting, fighting, buying) must not count as being stuck
    if (t - b.steerT > 0.1) { b.stuckT = t; b.stuckRef = { x: p.x, z: p.z }; } b.steerT = t;
    const key = `${Math.floor(to.x)},${Math.floor(to.z)},${Math.round((to.y ?? 0) / 2)}`;
    if (key !== b.goalKey || t > b.repathAt || !b.path.length) {
      b.goalKey = key; b.repathAt = t + 2.5;
      b.path = findPath(g.world, p.x, p.z, to.x, to.z, p.y, to.y) ?? []; b.pi = 0; this.stats.repaths++;
    }
    // skip reached waypoints and shortcut to the farthest visible one
    // (a corner waypoint only counts as reached once the next one can be walked to in a straight line)
    while (b.pi < b.path.length) { const q = b.path[b.pi], n = b.path[b.pi + 1], d = Math.hypot(q.x - p.x, q.z - p.z); if (Math.abs(q.y - p.y) < 0.8 && (d < 0.12 || (d < 0.55 && (!n || n.how !== "walk" || this.walkLine(p, n))))) b.pi++; else break; }
    let far = b.pi; while (far < b.path.length - 1 && far < b.pi + 4 && b.path[far].how === "walk" && b.path[far + 1].how === "walk") far++;
    for (let k = far; k > b.pi; k--) if (this.walkLine(p, b.path[k])) { b.pi = k; break; }
    const nx = b.path[b.pi]; const wp: V | null = nx ?? (Math.hypot(to.x - p.x, to.z - p.z) > 0.3 ? to : null);
    if (!wp) return;
    // stuck detection: no progress for 2 s → new path and a sidestep
    if (t - b.stuckT > 2) {
      if (Math.hypot(p.x - b.stuckRef.x, p.z - b.stuckRef.z) < 0.4 && Math.hypot(to.x - p.x, to.z - p.z) > 1.2 && !p.planting && !p.defusing) { b.repathAt = 0; b.unstickUntil = t + 0.6; b.unstickDir = g.r() < 0.5 ? -1 : 1; b.jumpNext = true; this.stats.stuck++; }
      b.stuckT = t; b.stuckRef = { x: p.x, z: p.z };
    }
    if (nx) {
      if (nx.low || (p.crouch > 0.5 && b.path[b.pi - 1]?.low)) inp.crouch = true;
      if (nx.how === "jump" && nx.y > p.y + 0.3 && Math.hypot(nx.x - p.x, nx.z - p.z) < 1.15) { if (p.onGround && !p.prevInput.jump) inp.jump = true; else inp.crouch = true; }
      if (nx.how === "ladder") { const l = g.world.m.ladders.find((q) => Math.hypot(q.x + 0.5 - p.x, q.z + 0.5 - p.z) < 0.8); if (l) { b.climb = g.world.ladderWall(l); b.stuckT = t; return; } }
    }
    const wy = Math.atan2(-(wp.x - p.x), -(wp.z - p.z)), rel = angDiff(wy, p.input.yaw);
    inp.fwd = Math.cos(rel); inp.right = -Math.sin(rel);
    if (t < b.unstickUntil) { inp.right = b.unstickDir; inp.fwd = 0.3; }
    // walk quietly when close to the enemy's area as an attacker on a slow plan
    if (this.plans.atk.startsWith("slow") && g.side(p) === 1 && g.world.site(p.x, p.z, p.y) === null && t - g.roundStart < 55 && b.lvl.tactics >= 2) inp.walk = true;
  }
  /** Nearest standing place to a wished position. */
  private free(x: number, z: number, y?: number): V { const n = this.g.world.nav, k = n.near(x, z, y); return k < 0 ? { x, z, y } : n.point(k); }
  /** Can somebody walk straight to a point without stepping up, falling or bumping into something? */
  private walkLine(p: Player, to: V) {
    const w = this.g.world, L = Math.hypot(to.x - p.x, to.z - p.z); let y = p.y;
    for (let s = 0.3; s < L + 0.29; s += 0.3) { const k = Math.min(1, s / L), x = p.x + (to.x - p.x) * k, z = p.z + (to.z - p.z) * k, o = w.obstacle(x, z, 0.36, y + 0.02, 1.8); if (o > y + 0.32) return false; const f = w.groundUnder(x, z, 0.36, y + 0.33); if (f < y - 0.4 || w.ground(x, z) < -1 && f < -1) return false; for (const [a, c] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) if (w.top(x + a, z + c, y + 0.33) < y - 0.5) return false; y = f; }
    return to.y === undefined || Math.abs(to.y - y) < 0.6;
  }
  private pathLook(b: Brain): V | null {
    const p = b.p, t = this.g.time;
    if (b.lookAt && t < b.lookUntil) return b.lookAt;
    // look down the way ahead: the farthest upcoming waypoint that is still in sight (not into the corner wall)
    if (t - b.pathLookT > 0.3) {
      b.pathLookT = t; b.pathLookV = null; const w = this.g.world;
      for (let k = Math.min(b.path.length - 1, b.pi + 10); k >= b.pi; k -= 2) { const q = b.path[k]; if (Math.hypot(q.x - p.x, q.z - p.z) > 1.5 && w.los(p.x, p.eye, p.z, q.x, q.y + 1.5, q.z, false)) { b.pathLookV = q; break; } }
      if (b.lvl.tactics >= 2 && !this.g.arena && this.g.phase === "live") { // where would I stand? look there first
        const way = b.pathLookV as V | null, goer = this.g.side(p) === this.g.goer; if (goer && way) { let bd = 24, bh: V | null = null; const ux = way.x - p.x, uz = way.z - p.z, ul = Math.hypot(ux, uz); for (const h of w.m.holds) { const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz); if (d > bd || d < 3 || (dx * ux + dz * uz) / (d * ul) < 0.25 || b.cleared.some((c) => c.x === h.x && c.z === h.z)) continue; const y = h.y ?? w.top(h.x, h.z); if (!w.los(p.x, p.eye, p.z, h.x, y + 1.5, h.z, false)) continue; if ((-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / d > 0.985) { b.cleared.push({ x: h.x, z: h.z }); continue; } bd = d; bh = { x: h.x, z: h.z, y }; } if (bh) b.pathLookV = bh; }
      }
      if (!b.pathLookV) { const q = b.path[Math.min(b.path.length - 1, b.pi + 2)]; b.pathLookV = q && Math.hypot(q.x - p.x, q.z - p.z) > 0.8 ? q : null; }
    }
    return b.pathLookV;
  }

  // ---------- grenades ----------
  /** Look for a throw that lands there: a few flights per tick, so nobody notices the thinking. */
  private startNade(b: Brain, kind: GrenadeId, to: V, dazzle: V[] = []) {
    const p = b.p, D = Math.hypot(to.x - p.x, to.z - p.z); if (b.nadeStage || b.lob || !p.nades.includes(kind) || D < (kind === "brand" ? 6.5 : kind === "spreng" ? 9 : 3)) return;
    const dy = (to.y ?? this.g.world.top(to.x, to.z, p.eye + 3)) - p.eye, tries: [number, number][] = [];
    for (const power of [THROW.short, THROW.mid, THROW.far]) {
      const v = THROW.base + THROW.span * power, v2 = v * v, gr = 9.81, disc = v2 * v2 - gr * (gr * D * D + 2 * dy * v2); if (disc < 0) { if (D < v2 / gr * 1.7) for (const q of [0.5, 0.7]) tries.push([power, q]); continue; }
      const low = Math.atan((v2 - Math.sqrt(disc)) / (gr * D)) - THROW.up, high = Math.atan((v2 + Math.sqrt(disc)) / (gr * D)) - THROW.up;
      // smoke rolls on after landing, a flash should still be in the air
      for (const q of kind === "nebel" ? [low, low - 0.07, low - 0.15, high, high + 0.06] : kind === "blitz" ? [low + 0.08, low + 0.2, low, high] : [low, low - 0.05, high]) if (q > -1.1 && q < 1.25) tries.push([power, q]);
    }
    b.lob = { kind, to, yaw: Math.atan2(-(to.x - p.x), -(to.z - p.z)), tries, best: null, dazzle, ok: kind === "blitz" ? 6 : kind === "spreng" ? 3.2 : 2.6 };
  }
  private solve(b: Brain) {
    const l = b.lob; if (!l) return; const g = this.g, p = b.p;
    for (let k = 0; k < 2 && l.tries.length; k++) { const [power, pitch] = l.tries.shift()!, e = g.lob(p, l.kind, power, l.yaw, pitch), miss = Math.hypot(e.x - l.to.x, e.z - l.to.z) + Math.abs(e.y - (l.to.y ?? e.y)) * (l.kind === "blitz" ? 0.2 : 1.2) + (l.dazzle.length ? 9 * (1 - l.dazzle.filter((q) => { const d = Math.hypot(q.x - e.x, q.z - e.z), y = (q.y ?? g.world.top(q.x, q.z, p.eye + 3)) + 1.5; return d < 13 && g.world.los(q.x, y, q.z, e.x, e.y + 0.15, e.z, true); }).length / l.dazzle.length) : 0); if (!l.best || miss < l.best.miss) l.best = { pitch, power, miss }; if (miss < 0.8) l.tries.length = 0; }
    if (l.tries.length) return; b.lob = null; const q = l.best; if (!q || q.miss > l.ok || !p.nades.includes(l.kind)) return;
    const e = b.lvl.aimErr * Math.PI / 180 * 0.8; b.nadeAim = { yaw: l.yaw + (g.r() - 0.5) * e, pitch: q.pitch + (g.r() - 0.5) * e, power: q.power }; b.nadeStage = 1; b.nadeT = g.time; b.nadeKind = l.kind; b.lastCall = g.time - 3;
  }
  private doNade(b: Brain, inp: ReturnType<typeof emptyInput>) {
    const g = this.g, p = b.p, a = b.nadeAim;
    if (!a || g.time - b.nadeT > 3 || !p.nades.includes(b.nadeKind)) { b.nadeStage = 0; b.nadeAim = null; return false; }
    inp.slot = 4; inp.nade = b.nadeKind; inp.fwd = 0; inp.right = 0;
    this.turnTo(b, a.yaw, a.pitch, inp, 9);
    const ok = Math.abs(angDiff(p.input.yaw, a.yaw)) < 0.03 && Math.abs(p.input.pitch - a.pitch) < 0.03 && p.speed() < 0.4;
    if (p.slot !== 4 || p.nade !== b.nadeKind || g.time < p.drawEnd) return true;
    if (b.nadeStage === 1 && ok) { b.nadeStage = 2; inp.fire = a.power > 0.5; inp.alt = a.power < 0.9; return true; }
    if (b.nadeStage === 2) { b.nadeStage = 0; b.nadeAim = null; return true; } // release → throw
    return true;
  }

  // ---------- playing together ----------
  private team(squad: number) { return [...this.brains.values()].filter((b) => b.p.alive && b.p.squad === squad); }
  /** Radio: what one sees the others know a moment later. Who falls tells from where. */
  private news() {
    const g = this.g, t = g.time;
    for (const c of this.calls) if (t >= c.at) { this.known[c.squad].set(c.id, { x: c.x, z: c.z, y: c.y, t }); for (const b of this.team(c.squad)) { const m = b.mem.get(c.id); if (Math.hypot(b.p.x - c.x, b.p.z - c.z) < 30 && (!m || t - m.t > 0.8)) b.mem.set(c.id, { x: c.x, z: c.z, y: c.y, t: t - 0.7, seen: false }); } }
    this.calls = this.calls.filter((c) => t < c.at); if (g.ffa) return;
    if (g.phase === "live" || g.phase === "planted") for (const p of g.players) {
      if (p.alive) { this.dead.delete(p.id); continue; } if (this.dead.has(p.id)) continue; this.dead.add(p.id); const k = p.nemesis >= 0 ? g.byId(p.nemesis) : null;
      if (k && k.alive && g.enemies(p, k) && this.level !== "einsteiger") this.calls.push({ squad: p.squad, id: k.id, x: k.x, z: k.z, y: k.y, at: t + 0.7, res: k.resonator });
    }
    if (!g.arena && !g.storm && g.tick % 16 === 0) { this.support(); this.shift(); }
  }
  private tell(b: Brain, o: Player) { const c = this.known[b.p.squad].get(o.id), t = this.g.time; if ((!c || t - c.t > 1.5) && !this.calls.some((q) => q.id === o.id && q.squad === b.p.squad)) this.calls.push({ squad: b.p.squad, id: o.id, x: o.x, z: o.z, y: o.y, at: t + 0.7, res: o.resonator }); }
  /** Grenades of one team: together before going in, against a group on its way, before a retake. */
  private support() {
    const g = this.g, t = g.time, m = g.world.m; if (g.rescue && g.phase !== "live") return;
    for (const squad of [0, 1] as const) {
      const team = this.team(squad); if (!team.length) continue; const lvl = team[0].lvl, goer = g.side(team[0].p) === g.goer, busy = (b: Brain) => b.nadeStage > 0 || !!b.lob || b.target >= 0 || b.p.resonator || b.p.carry >= 0 || b.p.defusing > 0;
      const give = (kinds: GrenadeId[], to: V, near = 26, dazzle: V[] = [to]) => { for (const kind of kinds) { const b = team.filter((q) => !busy(q) && q.p.nades.includes(kind) && away(q.p, to) < near && g.r() < 0.35 + q.lvl.nades).sort((u, v) => away(u.p, to) - away(v.p, to))[0]; if (b && !(kind === "brand" || kind === "spreng" ? team.some((q) => away(q.p, to) < 6) : false)) { this.startNade(b, kind, to, kind === "blitz" ? dazzle : []); return true; } } return false; };
      const site = g.phase === "planted" ? g.res.site : this.plans.site, s = m.sites.find((q) => q.id === site), c: V | null = s ? { ...s.center, y: s.y } : null;
      const back = g.phase === "planted" && !goer && this.resAt;
      if (c && site && ((goer && g.phase === "live") || back) && this.wave.site !== site + squad) {
        const close = team.filter((b) => away(b.p, c) < 27 && (back || b.laneI >= 1)); if (close.length < Math.min(lvl.tactics ? 3 : 1, team.length)) continue;
        this.wave = { at: t, site: site + squad, go: lvl.tactics && close.some((b) => b.p.nades.length) ? t + 2.6 : t };
        const posts: V[] = (back ? m.postplant[site] : m.holds.filter((h) => h.site === site)).map((h) => ({ x: h.x, z: h.z, y: h.y })), smokes = [...m.nadeSpots.filter((n) => n.site === site && n.kind === "nebel").map((n) => mid(n.to)), ...posts], k = Math.floor(g.r() * posts.length);
        if (posts.length) { for (let i = 0; i < 1 + (lvl.tactics > 1 ? 1 : 0); i++) give(["nebel"], back ? posts[(k + i) % posts.length] : smokes[(k + i) % smokes.length]); give(["brand", "spreng"], posts[(k + 1) % posts.length]); give(["spreng"], posts[(k + 2) % posts.length]); }
        give(["blitz"], c, 26, posts); if (lvl.tactics > 1) give(["blitz"], posts[k] ?? c, 26, posts); continue;
      }
      // several on their way: stop them with what is there
      if (t < this.utilT[squad]) continue; const near = [...this.known[squad].values()].filter((q) => t - q.t < 1.4), hot = near.find((q) => near.filter((o) => Math.hypot(o.x - q.x, o.z - q.z) < 7).length >= (lvl.tactics > 1 ? 1 : 2));
      if (hot && give(goer ? ["spreng", "blitz"] : ["brand", "spreng", "blitz", "nebel"], { x: hot.x, z: hot.z, y: hot.y }, 22)) this.utilT[squad] = t + 5;
    }
  }
  /** Defenders move over once the calls add up at one station; somebody always stays. */
  private shift() {
    const g = this.g, t = g.time, m = g.world.m; if (g.phase !== "live" || g.rescue || m.sites.length < 2 || t < this.shifted) return;
    const team = [...this.brains.values()].filter((b) => b.p.alive && g.side(b.p) !== g.goer); if (!team.length) return; const known = [...this.known[team[0].p.squad].values()].filter((q) => t - q.t < 7);
    for (const s of m.sites) {
      const there = known.filter((q) => Math.hypot(q.x - s.center.x, q.z - s.center.z) + (s.y !== undefined && Math.abs(q.y - s.y) > 2 ? 10 : 0) < 24).length, fell = g.players.some((o) => !o.alive && o.deadAt > g.roundStart && g.side(o) !== g.goer && Math.hypot(o.x - s.center.x, o.z - s.center.z) < 24 && Math.abs(o.y - (s.y ?? o.y)) < 3); if (there < (fell ? 2 : 3)) continue;
      const others = team.filter((b) => b.hold && !b.stay && b.follow < 0 && b.target < 0 && away(b.p, { ...s.center, y: s.y }) > 24).sort((u, v) => away(u.p, s.center) - away(v.p, s.center)), go = others.slice(0, Math.max(others.length ? 1 : 0, others.length - 1)), posts = m.holds.filter((h) => h.site === s.id); if (!go.length) return;
      const lost = !team.some((b) => away(b.p, { ...s.center, y: s.y }) < 20), meet = m.rally?.[s.id]; // nobody left there: together, not one by one
      go.forEach((b, i) => { const h = posts[(i + b.p.id) % posts.length]; b.hold = lost && meet ? { x: meet.x, z: meet.z, y: meet.y, look: s.center } : { x: h.x, z: h.z, y: h.y, look: mid(h.look) }; b.lane = []; }); g.radio(go[0].p, `Ich komme nach ${s.id}!`, `Rotating to ${s.id}!`); this.shifted = t + 12; return;
    }
  }
  /** Words of a person: follow, hold a station, throw a smoke where they look, or do as you like. */
  private command(o: Game["orders"][number], team: Brain[]) {
    const g = this.g; if (!team.length || g.phase === "end" || g.phase === "over") return; const say = (b: Brain, de: string, en: string) => g.radio(b.p, de, en);
    if (o.say === "smoke") {
      const at = { x: o.x, z: o.z, y: g.world.top(o.x, o.z, o.y + 0.3) }, l = team.filter((b) => b.p.nades.includes("nebel") && b.target < 0).sort((u, v) => away(u.p, at) - away(v.p, at)), b = l.find((q) => away(q.p, at) < 28);
      if (b) { this.startNade(b, "nebel", at); say(b, "Nebel kommt.", "Smoke on its way."); } else say(team[0], l.length ? "Zu weit weg für Nebel." : "Kein Nebel mehr.", l.length ? "Too far for a smoke." : "No smokes left."); return;
    }
    for (const b of team) { b.order = null; b.follow = -1; b.stay = null; }
    if (o.say === "free") { say(team[0], "Verstanden.", "Copy."); return; }
    if (o.say === "follow") { for (const b of team) { b.follow = o.by; b.waitUntil = 0; } say(team[0], "Bin hinter dir.", "Right behind you."); return; }
    const m = g.world.m, one = m.sites.length < 2, site = one ? m.sites[0].id : o.say === "holdA" ? "A" as const : "B" as const, posts = m.holds.filter((h) => h.site === site); if (!posts.length) return;
    if (g.side(team[0].p) === g.goer && g.phase === "live") { this.plans.site = site; this.plans.atk = `rush${site}` as AttackPlan; for (const b of team) { b.lane = []; b.laneI = 0; b.waitUntil = 0; } }
    team.forEach((b, i) => { const h = posts[i % posts.length]; b.stay = site; b.hold = { x: h.x, z: h.z, y: h.y, look: mid(h.look) }; }); say(team[0], one ? "Verstanden, wir halten die Station." : `Verstanden, wir halten ${site}.`, one ? "Copy, holding the station." : `Copy, holding ${site}.`);
  }
  /** Is it over? Then keep the weapon – and stay away from the resonator. */
  private save(b: Brain): V | null {
    const g = this.g, p = b.p, t = g.time, m = g.world.m; if (b.lvl.tactics < 1 || g.rescue || g.storm || p.defusing > 0 || p.planting > 0) return null;
    const mine = g.players.filter((o) => o.alive && o.squad === p.squad).length, theirs = g.players.filter((o) => o.alive && g.enemies(p, o)).length, res = g.res, goer = g.side(p) === g.goer; let out = false;
    if (g.phase === "planted") { const left = res.fuseEnd - t, d = away(p, res); out = goer ? left < 5.5 : left < (p.kit ? 5 : 10) + Math.max(0, d - 1) / 4.4 || (mine === 1 && theirs >= 3 && b.lvl.tactics > 1 && d > 14); if (out && d > BLAST.reach + 6) return { x: p.x, z: p.z, y: p.y }; }
    else if (g.phase === "live") { const left = g.phaseEnd - t; out = goer && !p.resonator && mine === 1 && theirs >= 3 && left < 25 && !!p.primary && b.lvl.tactics > 1; }
    if (!out) return null; const l = [...m.spawns[0].slice(0, 1), ...m.spawns[1].slice(0, 1), ...m.roam] as V[], from = g.phase === "planted" ? res : null;
    return l.filter((q) => !from || Math.hypot(q.x - from.x, q.z - from.z) > BLAST.reach + 4).sort((u, v) => away(p, u) - away(p, v))[0] ?? null;
  }
  /** Fire: out of it, and not into it. */
  private heat(b: Brain, inp: ReturnType<typeof emptyInput>) {
    const g = this.g, w = g.world, p = b.p, t = g.time; const fires = g.clouds.filter((c) => c.kind === "brand" && c.cells.length && Math.hypot(c.x - p.x, c.z - p.z) < 6.5); if (!fires.length) return;
    const s = Math.sin(inp.yaw), c = Math.cos(inp.yaw), hot = (x: number, z: number) => w.fireAt(x, p.y, z) > t || w.fireAt(x, p.y + 0.3, z) > t;
    if (hot(p.x, p.z)) { // the shortest way out that can be walked
      let best = 9, bx = 0, bz = 0; for (let a = 0; a < 12; a++) { const ux = Math.sin(a * Math.PI / 6), uz = Math.cos(a * Math.PI / 6); for (let d = 0.5; d < Math.min(best, 5); d += 0.5) { if (w.obstacle(p.x + ux * d, p.z + uz * d, 0.34, p.y + 0.05, 1.7) > p.y + 0.4) break; if (!hot(p.x + ux * d, p.z + uz * d)) { best = d; bx = ux; bz = uz; break; } } }
      if (best < 9) { inp.fwd = -bx * s - bz * c; inp.right = bx * c - bz * s; inp.walk = inp.crouch = false; inp.use = false; } return;
    }
    const mx = -inp.fwd * s + inp.right * c, mz = -inp.fwd * c - inp.right * s, l = Math.hypot(mx, mz); if (l > 0.1 && (hot(p.x + mx / l * 0.9, p.z + mz / l * 0.9) || hot(p.x + mx / l * 1.6, p.z + mz / l * 1.6)) && !(g.phase === "planted" && g.res.fuseEnd - t < 16)) { inp.fwd = inp.right = 0; b.stuckT = t; }
  }
  /** A flash in the air that can be seen: the own team knows of it, others need a moment. */
  private flashNear(b: Brain): V | null {
    const g = this.g, p = b.p, t = g.time; if (b.lvl.tactics < 1) return null;
    for (const n of g.nades) if (n.kind === "blitz") { const o = g.byId(n.owner), own = !!o && !g.enemies(p, o), age = t - n.t0; if (age < (own ? 0.15 : b.lvl.react[1] + 0.25) || Math.hypot(n.x - p.x, n.z - p.z) > GRENADES.blitz.radius) continue; if (own || g.world.los(p.x, p.eye, p.z, n.x, n.y, n.z, true)) return { x: 2 * p.x - n.x, z: 2 * p.z - n.z }; }
    return null;
  }
}
const angDiff = (a: number, b: number) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };

export { Game };
