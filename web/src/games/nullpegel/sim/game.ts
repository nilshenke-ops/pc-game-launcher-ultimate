// NULLPEGEL – the simulation. Pure logic, fixed 64 ticks/s, no DOM and no rendering: the client and the tests drive it.
import { lookFor, noWear } from "./look";
import type { Wear } from "./look";
import { HEAR, RESCUE, STORM, BLAST, BOT_LEVELS, ECON, EQUIP, FN, DRILL, GRENADES, OIL, THROW, MATCH, MAX_GRENADES, MOVE, PIERCE, RELOAD, SCOPE, SHOCK, FAN, SOLID, STARTERS, LOADOUT, cleanLoadout, TAG, TIMES, WEAPONS, ZONES, DUO_SITE, LADDER, kickOf } from "./data";
import type { Pose } from "./drill";
import type { BotLevel, GrenadeId, Kind, Loadout, WeaponId, Zone } from "./data";
import { CARDS, RULES, STORM_CARDS } from "./rules";
import type { Card, Rules } from "./rules";
import { CALLS } from "./chatter";
import { MAPS, World } from "./map";
import { LOOSE, PARTS, middle } from "./parts";
import type { Loose, LooseKind, PartDef } from "./parts";
import type { MapDef, MapId, Plot, Pt } from "./map";
import type { Mat } from "./map";
import { between, hitBody, stanceOf } from "./skeleton";
import type { Stance } from "./skeleton";

export type Side = 0 | 1; // 0 = Deichwacht (defence), 1 = Brandung (attack)
export type Mode = "match" | "premier" | "short" | "casual" | "duo" | "retake" | "dm" | "heads" | "team" | "ladder" | "train" | "rescue" | "storm" | "custom";
/** Things people do besides playing. */
export type Act = "ready" | "bonus" | "timeout" | "giveUp" | "kick" | "yes" | "no" | "card" | "takeover" | "order" | "say" | "spray";
/** What somebody can tell the bots of the team. */
export const ORDERS = ["follow", "holdA", "holdB", "smoke", "free"] as const; export type Order = (typeof ORDERS)[number];
export interface Vote { kind: "giveUp" | "kick"; squad: 0 | 1; by: number; target: number; yes: number[]; no: number[]; end: number }
export type Phase = "warmup" | "buy" | "live" | "planted" | "end" | "over";
export type BuyItem = WeaponId | GrenadeId | "vest" | "vestHelmet" | "kit";

/** The one input structure for humans and bots (absolute view angles in radians). */
export interface Input {
  fwd: number; right: number; yaw: number; pitch: number;
  jump: boolean; crouch: boolean; walk: boolean; fire: boolean; alt: boolean; reload: boolean; use: boolean; drop: boolean; inspect: boolean;
  slot: number; // 1 primary, 2 secondary, 3 knife, 4 grenade, 5 resonator, 6 shock device (also by pressing 3 twice)
  /** the view and the share of the tick at the moment of the click */ shotYaw?: number; shotPitch?: number; shotAt?: number;
  nade: GrenadeId | null; // which grenade to hold when slot = 4
}
export const emptyInput = (): Input => ({ fwd: 0, right: 0, yaw: 0, pitch: 0, jump: false, crouch: false, walk: false, fire: false, alt: false, reload: false, use: false, drop: false, inspect: false, slot: 0, nade: null });

/** `part`: how far an interrupted reload had got; `fn`: second function (1 = silencer off, bursts). */
export interface Gun { id: WeaponId; ammo: number; reserve: number; /** look, see sim/look.ts */ skin: number; /** whose weapon it was first: looks and things on it stay when somebody else picks it up */ by?: number; part?: number; fn?: 0 | 1 }
/** A purchase remembers what was there before, so that giving it back restores exactly that. */
export interface Bought { item: BuyItem; price: number; forId: number; armor?: number; helmet?: boolean; old?: Gun | null; drop?: number; slot?: number }
export interface Stats { kills: number; deaths: number; assists: number; damage: number; mvp: number; hs: number; plants: number; defuses: number }

export class Player {
  id: number; name: string; squad: 0 | 1; bot: boolean; dummy = false; /** came with the map */ fixed = false; /** target set up by the training person, and how it behaves */ drill: Pose | "react" | null = null;
  alive = false; hp = 100; armor = 0; helmet = false; kit = false; money: number = ECON.start; /** weapon ladder: own step */ rung = 0; /** free for all: points */ points = 0; /** retake: three sets to choose from, the chosen one */ cards: number[] = []; card = -1; ready = false;
  x = 0; y = 0; z = 0; vx = 0; vy = 0; vz = 0; px = 0; py = 0; pz = 0; // p* = previous tick (render interpolation)
  yaw = 0; pitch = 0; crouch = 0; onGround = true; airTop = 0; ladder = false; /** last jump off the ground: when and from what height */ jumpT = -9; jumpY = 0;
  primary: Gun | null = null; secondary: Gun | null = null; /** what this person asks the team for */ wish: BuyItem | null = null; /** shock device; `part` = moment it is loaded again */ shock: Gun | null = null; nades: GrenadeId[] = []; resonator = false; /** rescue: number of the hostage on the shoulder */ carry = -1; /** own selection for the buy menu, per side */ load: Loadout = LOADOUT; /** hammer goes back since (0 = at rest) */ cockT = 0;
  slot = 2; nade: GrenadeId | null = null; drawEnd = 0; reloading = false; /** progress 0 … 1, held back = quiet, moment it began */ rel = 0; relQuiet = false; relT = 0; relEmpty = false; /** telescope: 0 off, 1, 2, and since when */ zoom: 0 | 1 | 2 = 0; zoomT = -9; zoomNext: 0 | 1 | 2 = 0; /** shots left in a burst, changing the silencer until */ burst = 0; fnEnd = 0; /** phase of the steps, drives legs and hit zones */ gait = 0; nextFire = 0; lastFire = -9; triggerHeld = false; altHeld = false;
  shots = 0; punchP = 0; punchY = 0; spreadFire = 0; inspectEnd = 0; knifeSwing = 0;
  tagEnd = 0; flashEnd = 0; flashStart = 0; flashPower = 0; /** who blinded this person last / who took them out last */ flashBy = -1; nemesis = -1; stepDist = 0; deadAt = 0; spawnProt = 0;
  planting = 0; defusing = 0; useHeld = false; lastHurtBy = -1; hurtBy = new Map<number, number>();
  stats: Stats = { kills: 0, deaths: 0, assists: 0, damage: 0, mvp: 0, hs: 0, plants: 0, defuses: 0 };
  roundKills = 0; roundDamage = 0; bought: Bought[] = [];
  /** Tiredness from jumping (0 = fresh … 80), from hammering the crouch key (0 … 1), and the moment of the last hard landing. */ stamina = 0; duckTired = 0; landT = -9; tagK = 0; ladT = -9;
  input: Input = emptyInput(); prevInput: Input = emptyInput();
  /** looks: never change a value of play */ wear: Wear = noWear();
  /** online: seat in the room (-1 = nobody), and the moment this player saw when the input was made (0 = now). */
  seat = -1; viewT = 0; pingAt = 0; sprayAt = 0; /** goes on in the body of this bot until the round is over (-1 = own body) */ took = -1;
  constructor(id: number, name: string, squad: 0 | 1, bot: boolean) { this.id = id; this.name = name; this.squad = squad; this.bot = bot; }
  gun(): Gun | null { return this.slot === 1 ? this.primary : this.slot === 2 ? this.secondary : this.slot === 3 ? KNIFE : this.slot === 6 ? this.shock : null; }
  get eye() { return this.y + MOVE.eye - (MOVE.eye - MOVE.eyeCrouch) * this.crouch; }
  get height() { return MOVE.height - (MOVE.height - MOVE.heightCrouch) * this.crouch; }
  speed() { return Math.hypot(this.vx, this.vz); }
  maxSpeed() { const g = this.gun(); return (g ? WEAPONS[g.id].moveSpeed : 6.0) * (this.carry >= 0 ? RESCUE.slow : 1); }
}
/** Everything that belongs to the body and not to the person in it. */
const BODY_KEYS: (keyof Player)[] = ["alive", "hp", "armor", "helmet", "kit", "x", "y", "z", "vx", "vy", "vz", "px", "py", "pz", "yaw", "pitch", "crouch", "onGround", "airTop", "ladder", "jumpT", "jumpY", "primary", "secondary", "shock", "nades", "resonator", "carry", "cockT", "slot", "nade", "drawEnd", "reloading", "rel", "relQuiet", "relT", "relEmpty", "zoom", "zoomT", "zoomNext", "burst", "fnEnd", "shots", "punchP", "punchY", "spreadFire", "inspectEnd", "knifeSwing", "tagEnd", "tagK", "flashEnd", "flashStart", "flashPower", "flashBy", "deadAt", "lastHurtBy", "hurtBy", "stamina", "duckTired", "landT", "ladT", "stepDist"];
const KNIFE: Gun = { id: "messer", ammo: 0, reserve: 0, skin: 0 };

export type Ev =
  | { t: "shot"; id: number; w: WeaponId; x: number; y: number; z: number; ex: number; ey: number; ez: number; mat: Mat | "smoke" | "body" | null; nx: number; ny: number; nz: number; silent: boolean }
  | { t: "hit"; victim: number; attacker: number; dmg: number; zone: Zone; x: number; y: number; z: number; killed: boolean; armor: boolean; w: WeaponId | GrenadeId | "fall" | "boom" }
  | { t: "kill"; killer: number; victim: number; w: WeaponId | GrenadeId | "fall" | "boom"; head: boolean; wall: boolean; /** HOW bits: smoke, blind, in the air, no scope, helped by a flash, payback */ how: number; assist: number }
  | { t: "step"; id: number; x: number; y: number; z: number; mat: Mat | "water" }
  | { t: "jump" | "land" | "reload" | "draw" | "empty" | "knife" | "inspect" | "pickup"; id: number; w?: WeaponId; hard?: number }
  | { t: "mag"; id: number; step: 0 | 1 | 2; quiet: 0 | 1 }
  | { t: "zoom"; id: number; z: 0 | 1 | 2 }
  | { t: "fn"; id: number; w: WeaponId; on: 0 | 1 }
  | { t: "throw"; id: number; kind: GrenadeId }
  /** Something of the movable world: a door moves, a pane or cover breaks, a light thing is hit. */
  | { t: "door"; i: number; open: 0 | 1; loud: 0 | 1; x: number; y: number; z: number }
  | { t: "break"; i: number; k: PartDef["k"]; x: number; y: number; z: number; dx: number; dz: number }
  | { t: "kick"; k: LooseKind; x: number; y: number; z: number; v: number }
  | { t: "bounce"; x: number; y: number; z: number; kind: GrenadeId }
  | { t: "pop"; kind: GrenadeId; x: number; y: number; z: number; id: number }
  | { t: "flash"; id: number; power: number; /** who threw it */ by: number }
  | { t: "plant" | "defused" | "plantStart" | "defuseStart"; id: number; site?: "A" | "B" }
  | { t: "taken" | "home"; id: number; /** seconds added to the clock */ more?: number }
  | { t: "boom"; x: number; y: number; z: number }
  | { t: "beep"; x: number; y: number; z: number; rate: number }
  | { t: "round"; winner: 0 | 1; side: Side; reason: "elim" | "time" | "boom" | "defuse" | "home"; mvp: number }
  | { t: "phase"; phase: Phase }
  | { t: "half" | "overtime" | "matchEnd" }
  | { t: "radio"; id: number; text: string; en: string }
  | { t: "cock" | "pin"; id: number }
  /** The knife met something: "body" or the material of the wall. */
  | { t: "stab"; id: number; mat: Mat | "body"; x: number; y: number; z: number; nx: number; ny: number; nz: number; back: boolean }
  | { t: "buy"; id: number; item: BuyItem; /** bought for somebody else */ to?: number }
  | { t: "wish"; id: number; item: BuyItem }
  | { t: "vote"; kind: Vote["kind"]; id: number; target: number }
  | { t: "voted"; kind: Vote["kind"]; ok: boolean; target: number }
  | { t: "timeout"; id: number }
  | { t: "bonus"; w: WeaponId }
  | { t: "tower"; squad: 0 | 1 }
  | { t: "kicked"; id: number }
  | { t: "ping"; id: number; x: number; y: number; z: number; foe: number }
  | { t: "spray"; id: number; e: number; x: number; y: number; z: number; nx: number; ny: number; nz: number }
  | { t: "decoy"; x: number; y: number; z: number; w: WeaponId }
  | { t: "spawn"; id: number; yaw: number };

export interface Sound { x: number; z: number; t: number; side: Side; id: number; r: number; kind: "step" | "shot" | "reload" | "res" | "nade" | "land" | "door" | "glass" | "kick" }
export const HOW = { smoke: 1, blind: 2, air: 4, noscope: 8, flash: 16, payback: 32 } as const;
export interface Nade { id: number; kind: GrenadeId; owner: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; t0: number; rest: boolean; restT: number; done: boolean }
export interface Cloud { id: number; kind: "nebel" | "brand"; x: number; z: number; y: number; cells: number[]; end: number; owner: number }
export interface Drop { id: number; gun: Gun | null; res: boolean; nade?: GrenadeId; kit?: boolean; x: number; y: number; z: number; vy: number; t: number }
export interface Res { state: "none" | "carried" | "dropped" | "planted" | "defused" | "exploded"; carrier: number; x: number; y: number; z: number; site: "A" | "B" | null; fuseEnd: number; beep: number; plantedBy: number; /** somebody of the defence has seen it lying there */ seen: boolean }
/** Somebody to be rescued: waits at a place, is carried on a shoulder, lies where the carrier fell, or is home. `seen` = the rescuers know the place, `known` = the guards know where the dropped one lies. */
export interface Captive { site: "A" | "B"; x: number; y: number; z: number; yaw: number; state: "wait" | "carried" | "dropped" | "home"; carrier: number; seen: boolean; known: boolean }
/** Tower of the storm run: who holds it, who is taking it and how far, and whether both sides stand on it. */
export interface Tower { owner: -1 | 0 | 1; by: -1 | 0 | 1; take: number; both: boolean }
export interface Config { mode: Mode; map: MapId; level: BotLevel; seed: number; humanSide: Side; humans: number; bots: boolean; friendlyFire: boolean; infiniteAmmo: boolean; /** the lesson: training where buying costs money and the resonator works */ school?: boolean; /** changes to the rules of the mode */ rules?: Partial<Rules>; /** play freely until everybody is ready */ warmup?: boolean; /** online: who sits on which seat; bots fill the rest */ roster?: Seat[]; /** counted matches: mean rating and number of people of both teams at the start */ rate?: [number, number, number, number] }
/** A person in an online match. */
export interface Seat { seat: number; name: string; squad: 0 | 1; wear?: Wear; load?: Loadout }

export const sideName = (s: Side) => (s === 0 ? "Deichwacht" : "Brandung");
const rad = Math.PI / 180;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export function rng(seed: number) { let a = seed >>> 0 || 1; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const BOT_NAMES = ["Hauke", "Wiebke", "Momme", "Tjark", "Imke", "Ocko", "Swantje", "Fenna", "Jelto", "Ubbo", "Gesche", "Lüder", "Tamme", "Rieke", "Eilert"];

export class Game {
  /** Copy on a guest's device: only the own player is computed ahead, nothing here hurts anybody. `mute` keeps repeated steps silent. */
  puppet = false; mute = false; private past: { t: number; p: Map<number, Stance> }[] = [];
  world: World; cfg: Config; r: () => number;
  players: Player[] = []; time = 0; tick = 0; phase: Phase = "warmup"; phaseEnd = 0; round = 0;
  score: [number, number] = [0, 0]; swapped = false; loss: [number, number] = [0, 0]; overtime = 0; otRound = 0; needed: number = MATCH.long;
  res: Res = { state: "none", carrier: -1, x: 0, y: 0, z: 0, site: null, fuseEnd: 0, beep: 0, plantedBy: -1, seen: false };
  /** Rescue mode */ captives: Captive[] = []; private saver = -1; private extended = false;
  /** Storm run: arenas from the own fortress of squad 0 to that of squad 1, where the front stands, and the tower there. `take` runs from 0 to 1 for the squad `by`; `won` = whose fortress has not fallen. */ row: number[] = []; front = 0; tower: Tower = { owner: -1, by: -1, take: 0, both: false }; taken: 0 | 1 | -1 = -1;
  nades: Nade[] = []; clouds: Cloud[] = []; drops: Drop[] = []; events: Ev[] = []; sounds: Sound[] = []; smokeHoles = new Map<number, number>();
  history: { winner: 0 | 1; reason: string; side: Side }[] = []; lastRound: Extract<Ev, { t: "round" }> | null = null;
  /** What people pointed at, for the bots to pick up. */ orders: { by: number; squad: 0 | 1; x: number; z: number; foe: number; y: number; say?: Order }[] = [];
  rules: Rules = RULES.match; /** warm-up: everybody comes back at once and buys for free */ warm = false; /** time-outs left */ timeouts: [number, number] = [3, 3]; /** taken outside the buy phase: counts from the next one */ private wantBreak = false; pauseEnd = 0; vote: Vote | null = null; gaveUp: 0 | 1 | -1 = -1;
  /** Free for all: a weapon that gives extra points for a while. */ bonus: { id: WeaponId; until: number } | null = null; private bonusAt = 45;
  nextId = 1; floodLevel = -9; dmLimit = 30; planTag = 0; roundStart = 0;
  constructor(cfg: Partial<Config> = {}) {
    this.cfg = { mode: "match", map: "siel", level: "normal", seed: (Math.random() * 1e9) | 0, humanSide: 0, humans: 1, bots: true, friendlyFire: false, infiniteAmmo: false, ...cfg };
    this.r = rng(this.cfg.seed); this.world = new World(MAPS[this.cfg.map]());
    this.rules = { ...RULES[this.cfg.mode], ...this.cfg.rules }; this.needed = this.rules.target; if (this.rules.ammo) this.cfg.infiniteAmmo = true; if (this.rules.friendly) this.cfg.friendlyFire = true;
    if (this.cfg.mode === "duo") this.rules.sites = DUO_SITE[this.cfg.map];
    if (this.rules.sites !== "AB") this.world.m = { ...this.world.m, sites: this.world.m.sites.filter((s) => s.id === this.rules.sites) }; this.setLoose();
    if (this.cfg.mode === "ladder") this.dmLimit = LADDER.length; if (this.cfg.mode === "team") this.dmLimit = MATCH.team; if (this.cfg.mode === "dm" || this.cfg.mode === "heads") this.dmLimit = Infinity;
    this.setup();
  }
  /** No rounds: whoever falls is back after a moment. */
  get arena() { const m = this.cfg.mode; return this.warm || m === "dm" || m === "heads" || m === "team" || m === "ladder"; }
  /** Seven to seven: the last round has an arena of its own. */
  get final() { return this.storm && this.round > (this.needed - 1) * 2; }
  get storm() { return this.cfg.mode === "storm"; }
  /** The sets of the storm run or the retake instead of buying. */
  get sets() { return this.storm || this.cfg.mode === "retake"; }
  setsOf(p: Player): Card[] { return this.storm ? STORM_CARDS : CARDS[this.side(p)]; }
  /** Arena the round is played in. */
  get plot(): Plot | null { return this.storm ? this.world.m.plots![this.final ? 14 : this.row[this.front]] : null; }
  get rescue() { return this.cfg.mode === "rescue"; }
  /** The side that has to come: the one with the resonator, or the rescuers. */
  get goer(): Side { return this.rescue ? 0 : 1; }
  /** Everybody against everybody. */
  get ffa() { const m = this.cfg.mode; return m === "dm" || m === "heads" || m === "ladder"; }
  /** Step on the weapon ladder: one hit per weapon, the knife last. */
  stage(p: Player) { return Math.min(LADDER.length - 1, p.rung); }
  /** What counts for the place in a free for all. */
  tally(p: Player) { const m = this.cfg.mode; return m === "ladder" ? p.rung : m === "dm" || m === "heads" ? p.points : p.stats.kills; }
  place(p: Player) { return 1 + this.players.filter((o) => !o.dummy && this.tally(o) > this.tally(p)).length; }
  won(p: Player) { return this.gaveUp >= 0 ? p.squad !== this.gaveUp : this.ffa ? this.place(p) === 1 && this.tally(p) > 0 : this.score[p.squad] > this.score[1 - p.squad]; }
  get half() { return this.rules.half; }
  side(p: Player): Side { return (p.squad ^ (this.swapped ? 1 : 0)) as Side; }
  enemies(a: Player, b: Player) { return a !== b && (this.ffa || a.squad !== b.squad); }
  human() { return this.players.find((p) => !p.bot && !p.dummy) ?? null; }
  emit(e: Ev) { if (!this.mute) this.events.push(e); }
  sound(p: Player | null, x: number, z: number, r: number, kind: Sound["kind"]) { this.sounds.push({ x, z, r, kind, t: this.time, side: p ? this.side(p) : 0, id: p ? p.id : -1 }); }
  radio(p: Player, text: string, en: string) { this.emit({ t: "radio", id: p.id, text, en }); }

  private setup() {
    const humanSquad: 0 | 1 = this.cfg.humanSide === 0 ? 0 : 1; // squad 0 starts on defence
    let n = 0;
    const names = [...BOT_NAMES].sort(() => this.r() - 0.5);
    if (this.cfg.mode === "train") {
      const me = new Player(this.nextId++, "Du", 0, false); this.players.push(me);
      if (!this.cfg.school) for (const s of this.practice()) { const d = new Player(this.nextId++, `Ziel ${++n}`, 1, false); d.dummy = d.fixed = true; d.x = s.x; d.z = s.z; d.y = s.y ?? 0; d.drill = s.drill ?? null; this.players.push(d); }
      this.cfg.infiniteAmmo = true;
    } else {
      const size = [this.rules.def, this.rules.att], first = size[humanSquad], total = size[0] + size[1], humans = Math.min(this.cfg.humans, total), seats = this.cfg.roster;
      if (seats) for (const squad of [0, 1] as const) {
        const own = (this.ffa ? seats.filter((_, i) => i % 2 === squad) : seats.filter((x) => x.squad === squad)).slice(0, 5);
        for (let i = 0; i < Math.max(size[squad], own.length); i++) { const o = own[i], p = new Player(this.nextId++, o ? o.name : names[n++ % names.length], squad, !o); if (o) { p.seat = o.seat; if (o.wear) p.wear = o.wear; if (o.load) p.load = cleanLoadout(o.load); } this.players.push(p); }
      } else      for (let i = 0; i < total; i++) {
        const squad: 0 | 1 = this.ffa ? ((i % 2) as 0 | 1) : i < first ? humanSquad : ((1 - humanSquad) as 0 | 1);
        const human = i < humans;
        this.players.push(new Player(this.nextId++, human ? "Du" : names[n++ % names.length], squad, !human));
      }
    }
    for (const p of this.players) p.money = this.rules.start;
    if (this.cfg.warmup && !this.arena && this.cfg.mode !== "train" && !this.sets) this.warm = true;
    if (this.storm) this.drawRow();
    if (this.arena) { for (const p of this.players) p.money = 16000; this.startDm(); } else if (this.cfg.mode === "train") this.startTrain(); else this.startRound();
  }

  // ---------- rounds ----------
  private startRound() {
    for (const p of this.players) this.giveBack(p);
    this.round++; this.phase = "buy"; this.phaseEnd = this.time + this.rules.buy; this.pauseEnd = 0; if (this.wantBreak) { this.wantBreak = false; this.phaseEnd += TIMES.pause; this.pauseEnd = this.phaseEnd - this.rules.buy; } this.roundStart = this.time;
    this.nades = []; for (const c of this.clouds) this.world.clearSmoke(c.cells, c.id); this.clouds = []; this.world.fire.fill(0); this.drops = []; this.smokeHoles.clear(); this.world.resetParts(); this.setLoose();
    this.floodLevel = -9; this.world.flood = -9; this.planTag++;
    this.res = { state: "none", carrier: -1, x: 0, y: 0, z: 0, site: null, fuseEnd: 0, beep: 0, plantedBy: -1, seen: false };
    const counters: [number, number] = [0, 0];
    for (const p of this.players) {
      const s = this.side(p), spot = (this.plot ?? this.world.m).spawns[s][counters[s]++ % 5];
      if (!p.alive) { p.primary = null; p.armor = 0; p.helmet = false; p.kit = false; p.nades = []; }
      if (!p.secondary || WEAPONS[p.secondary.id].team !== undefined && WEAPONS[p.secondary.id].team !== s) p.secondary = this.newGun(p.load[s][0][0], p); if (p.shock) p.shock.ammo = 1;
      if (s === 0 && !p.alive) p.kit = false;
      for (const g of [p.primary, p.secondary]) if (g) { g.ammo = WEAPONS[g.id].mag; g.reserve = WEAPONS[g.id].reserve; g.part = 0; } // every round starts with full magazines
      p.resonator = false; p.carry = -1; p.alive = true; p.hp = 100; p.x = p.px = spot.x; p.z = p.pz = spot.z; p.y = p.py = this.world.top(spot.x, spot.z, (spot.y ?? 0.6) + 0.3);
      p.vx = p.vy = p.vz = 0; p.yaw = this.plot ? (s === 0 ? Math.PI : 0) : s !== this.goer ? Math.PI + (spot.x - this.world.w / 2) * -0.03 : Math.atan2(spot.x - this.world.m.aim.x, spot.z - this.world.m.aim.z); p.pitch = 0; p.input.yaw = p.yaw; p.input.pitch = 0; p.crouch = 0;
      p.slot = p.primary ? 1 : 2; p.reloading = false; p.zoom = p.zoomNext = 0; p.burst = 0; p.fnEnd = 0; p.planting = p.defusing = 0; p.flashEnd = 0; p.hurtBy.clear(); p.roundKills = 0; p.roundDamage = 0; p.bought = []; p.wish = null; p.shots = 0; p.punchP = p.punchY = 0;
      if (s !== 0) p.kit = false; if (this.rules.armour) { p.armor = 100; p.helmet = true; p.kit = s === 0; }
    }
    for (const p of this.players) this.emit({ t: "spawn", id: p.id, yaw: p.yaw });
    const att = this.players.filter((p) => this.side(p) === 1);
    this.captives = []; this.saver = -1; this.extended = false;
    if (this.rescue) for (const s of this.world.m.sites) { const l = this.world.m.captives?.[s.id] ?? [s.center], q = l[Math.floor(this.r() * l.length)]; this.captives.push({ site: s.id, x: q.x, z: q.z, y: this.world.top(q.x, q.z, (q.y ?? s.y ?? 0.6) + 0.3), yaw: this.r() * 6.28, state: "wait", carrier: -1, seen: false, known: true }); }
    else if (this.storm) { const k = this.plot!.keep; this.tower = { owner: k ?? -1, by: -1, take: 0, both: false }; this.deal(); }
    else if (this.cfg.mode === "retake") this.retake(att); else if (att.length) { const c = att[Math.floor(this.r() * att.length)]; c.resonator = true; this.res.state = "carried"; this.res.carrier = c.id; }
    this.emit({ t: "phase", phase: "buy" });
  }
  /** Retake: the resonator already runs, a few hold it, the others come from outside. */
  private retake(att: Player[]) {
    const w = this.world, id = w.m.sites[Math.floor(this.r() * w.m.sites.length)].id, site = w.m.sites.find((s) => s.id === id)!, posts = w.m.postplant[id], turn = Math.floor(this.r() * 8), put = (p: Player, x: number, z: number, y: number | undefined, yaw: number) => { p.x = p.px = x; p.z = p.pz = z; p.y = p.py = w.top(x, z, (y ?? 0.6) + 0.3); p.yaw = p.input.yaw = yaw; };
    att.forEach((p, i) => { const o = posts[(i + turn) % posts.length]; put(p, o.x, o.z, o.y, Math.atan2(o.x - o.look.x, o.z - o.look.z)); });
    const at = w.m.siteSpots[id][turn % w.m.siteSpots[id].length], y = w.top(at.x, at.z, (at.y ?? site.y ?? 0.6) + 0.3);
    this.res = { state: "planted", carrier: -1, x: at.x, y, z: at.z, site: id, fuseEnd: this.phaseEnd + this.rules.fuse, beep: this.phaseEnd, plantedBy: -2, seen: true };
    const far = (q: Pt) => Math.hypot(q.x - at.x, q.z - at.z), dark = (q: Pt) => att.every((p) => !w.los(p.x, p.y + 1.6, p.z, q.x, w.top(q.x, q.z, (q.y ?? 0.6) + 0.3) + 1.5, q.z, false));
    // all from one direction, now and then two pairs from two
    const both = this.r() < 0.25;
    const pool: Pt[] = [...w.m.holds.map((h): Pt => ({ x: h.x, z: h.z, y: h.y })), ...w.m.roam, ...w.m.spawns[0]].filter((q) => far(q) > 15 && far(q) < 48 && dark(q)), a = pool[Math.floor(this.r() * pool.length)] ?? w.m.spawns[0][0], other = [...pool].sort((p, q) => Math.hypot(q.x - a.x, q.z - a.z) - Math.hypot(p.x - a.x, p.z - a.z))[0] ?? a, took: Pt[] = [];
    for (const [i, p] of this.players.filter((q) => this.side(q) === 0).entries()) { const c = i % 2 && both ? other : a, near = [...pool].sort((p, q) => Math.hypot(p.x - c.x, p.z - c.z) - Math.hypot(q.x - c.x, q.z - c.z)), q = near.find((o) => took.every((t) => Math.hypot(t.x - o.x, t.z - o.z) > 0.9)) ?? w.m.spawns[0][took.length % 5]; took.push(q); put(p, q.x, q.z, q.y, Math.atan2(q.x - at.x, q.z - at.z)); }
    this.deal();
  }
  private deal() {
    for (const p of this.players) { const all = this.setsOf(p).map((_, i) => i); p.cards = []; while (p.cards.length < 3) p.cards.push(all.splice(Math.floor(this.r() * all.length), 1)[0]); p.card = -1; if (p.bot) this.take(p, Math.floor(this.r() * 3)); }
  }
  /** The chosen set, instead of buying. */
  private take(p: Player, n: number) {
    const c: Card | undefined = this.setsOf(p)[p.cards[n]]; if (!c || p.card === n) return; p.card = n; p.primary = c.w ? this.newGun(c.w, p) : null; p.secondary = this.newGun(c.s ?? p.load[this.side(p)][0][0], p); p.nades = [...c.n]; p.kit = !!c.kit; p.armor = 100; p.helmet = true; p.slot = p.primary ? 1 : 2; this.emit({ t: "draw", id: p.id, w: p.gun()?.id });
  }
  private startDm() { this.phase = "live"; this.phaseEnd = this.time + (this.warm ? TIMES.warm : this.rules.round); this.round = 1; for (const p of this.players) this.respawnDm(p); this.emit({ t: "phase", phase: "live" }); }
  /** Targets of the training: what the map brings along, otherwise the places bots like, well spread and never right at the start. */
  private practice() {
    const m = this.world.m, s = this.start(), out: NonNullable<MapDef["targets"]> = []; if (m.targets) return m.targets;
    for (const q of [...m.holds, ...m.roam]) { if (out.length > 13) break; const y = q.y ?? this.world.top(q.x, q.z, 0.6); if (Math.hypot(q.x - s.x, q.z - s.z) < 9 || out.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 7) || !this.world.room(q.x, q.z, 0.36, y, 1.85)) continue; out.push({ x: q.x, z: q.z, y, drill: out.length % 5 === 4 ? "duck" : undefined }); }
    return out;
  }
  private start() { return this.world.m.start ?? this.world.m.spawns[1][0]; }
  private startTrain() {
    const s = this.start(), aim = this.world.m.aim;
    this.phase = "live"; this.phaseEnd = Infinity; this.round = 1;
    for (const p of this.players) {
      p.alive = true; p.hp = 100; p.px = p.x; p.pz = p.z;
      if (!p.dummy) { p.x = p.px = s.x; p.z = p.pz = s.z; p.y = s.y ?? 0; p.yaw = Math.atan2(s.x - aim.x, s.z - aim.z); p.money = 16000; p.secondary = this.newGun("moewe", p); p.primary = this.newGun("lotse", p); p.slot = 1; p.nades = ["nebel", "blitz", "spreng", "brand"]; p.armor = 100; p.helmet = true; }
      else { p.yaw = p.input.yaw = Math.atan2(p.x - s.x, p.z - s.z); p.armor = p.id % 2 ? 100 : 0; p.helmet = p.id % 3 === 0; }
      p.y = p.py = this.world.top(p.x, p.z, p.y + 0.3);
    }
  }
  /** Training: one more target / take it away / doors, glass and light things as at the start / the last own grenade once more. */
  addTarget(x: number, y: number, z: number, yaw: number, drill: Pose | "react") { const p = new Player(this.nextId++, "Ziel", 1, false); p.dummy = true; p.drill = drill; p.x = p.px = x; p.y = p.py = y; p.z = p.pz = z; p.yaw = p.input.yaw = yaw; p.hp = 100; p.alive = true; this.players.push(p); return p; }
  remove(p: Player) { if (p.dummy) this.players = this.players.filter((o) => o !== p); }
  mend() { this.world.resetParts(); this.setLoose(); }
  private lastNade: Nade | null = null; /** how strong the newest grenade was thrown */ lastThrow: { id: number; power: number } | null = null;
  readonly eyeHeight = MOVE.eye;
  /** Everything free: arenas and the training, but not the lesson, where money counts. */
  private get gratis() { return this.arena || this.cfg.mode === "train" && !this.cfg.school; }
  rethrow(): Nade | null { const l = this.lastNade; if (!l || this.cfg.mode !== "train" || this.nades.length > 8) return null; const n = { ...l, id: this.nextId++, t0: this.time }; this.nades.push(n); return n; }
  /** Direction with the longest free view, so nobody spawns facing a wall. */
  private openYaw(x: number, z: number, h = 0.9) {
    let yaw = 0, far = -1; const off = this.r() * Math.PI, y = this.world.top(x, z, h + 0.3) + 1.6;
    for (let i = 0; i < 16; i++) { const a = off + i * Math.PI / 8; let d = 1; while (d < 30 && this.world.los(x, y, z, x - Math.sin(a) * d, y, z - Math.cos(a) * d, false)) d++; if (d > far) { far = d; yaw = a; } }
    return yaw;
  }
  private respawnDm(p: Player) {
    const pts = [...this.world.m.spawns[0], ...this.world.m.spawns[1], ...this.world.m.holds.map((h): Pt => ({ x: h.x, z: h.z, y: h.y })), ...this.world.m.roam];
    // farthest-from-enemies spawn among a few random picks
    let best = pts[0], bd = -1;
    for (let i = 0; i < 6; i++) { const c = pts[Math.floor(this.r() * pts.length)]; let d = 1e9; for (const o of this.players) if (o.alive && this.enemies(p, o)) d = Math.min(d, Math.hypot(o.x - c.x, o.z - c.z)); if (d > bd) { bd = d; best = c; } }
    p.alive = true; p.hp = 100; p.armor = 100; p.helmet = true; p.x = p.px = best.x; p.z = p.pz = best.z; p.y = p.py = this.world.top(best.x, best.z, (best.y ?? 0.6) + 0.3); p.vx = p.vy = p.vz = 0;
    p.spawnProt = this.time + 1.5; p.yaw = this.openYaw(best.x, best.z, best.y); p.input.yaw = p.yaw;
    if (this.bonus && p.bot && this.r() < 0.3) { const k = WEAPONS[this.bonus.id].slot === "primary" ? "primary" : "secondary"; p[k] = this.newGun(this.bonus.id, p); }
    if (this.cfg.mode === "ladder") { this.arm(p); p.reloading = false; p.flashEnd = 0; this.emit({ t: "spawn", id: p.id, yaw: p.yaw }); return; }
    if (!p.secondary) p.secondary = this.newGun(p.load[p.squad][0][0], p);
    if (!p.primary) { const pool: WeaponId[] = p.bot ? ["lotse", "brecher", "stint", "dorn", "kescher", "lotse", "brecher", "seeschwalbe", "barsch", "schwarm", "kutter", "barkasse", "lotse_s", "harpune", "sextant", "schott", "dorsch"] : ["lotse"]; p.primary = this.newGun(pool[Math.floor(this.r() * pool.length)], p); }
    else { p.primary.ammo = WEAPONS[p.primary.id].mag; p.primary.reserve = WEAPONS[p.primary.id].reserve; }
    p.secondary.ammo = WEAPONS[p.secondary.id].mag; p.slot = 1; p.reloading = false; p.flashEnd = 0; this.emit({ t: "spawn", id: p.id, yaw: p.yaw });
  }
  /** Weapon of the current step on the ladder. */
  private arm(p: Player) {
    const id = LADDER[this.stage(p)], w = WEAPONS[id]; p.primary = w.slot === "primary" ? this.newGun(id, p) : null; p.secondary = w.slot === "secondary" ? this.newGun(id, p) : null; p.nades = [];
    p.reloading = false; this.setSlot(p, w.slot === "primary" ? 1 : w.slot === "secondary" ? 2 : 3);
  }
  newGun(id: WeaponId, owner?: Player): Gun { const d = WEAPONS[id]; return { id, ammo: d.mag, reserve: d.reserve, skin: owner ? lookFor(owner.wear.skins, this.side(owner), id) ?? 0 : 0, by: owner?.id }; }

  private endRound(winSide: Side, reason: "elim" | "time" | "boom" | "defuse" | "home") {
    if (this.phase === "end" || this.phase === "over") return;
    const winSquad = this.players.find((p) => this.side(p) === winSide)?.squad ?? (winSide as 0 | 1);
    const loseSquad = (1 - winSquad) as 0 | 1;
    this.score[winSquad]++; this.history.push({ winner: winSquad, reason, side: winSide });
    this.loss[winSquad] = Math.max(0, this.loss[winSquad] - 1); this.loss[loseSquad] = Math.min(this.loss[loseSquad] + 1, 5);
    const winMoney = reason === "boom" || reason === "defuse" || reason === "home" ? this.rules.winGoal : this.rules.win;
    const lossMoney = this.lossBonus(this.loss[loseSquad]);
    for (const p of this.players) {
      if (p.squad === winSquad) p.money += winMoney;
      else {
        // attackers that survive a lost round on time get no loss bonus
        if (reason === "time" && !this.rescue && this.side(p) === 1 && p.alive) continue;
        p.money += lossMoney + (this.side(p) === 1 && this.res.plantedBy >= 0 && !this.rules.armour ? ECON.plantLossBonus : 0);
      }
      p.money = Math.min(p.money, this.rules.max);
    }
    // MVP: objective player of the winning side, else most kills / damage
    const winners = this.players.filter((p) => p.squad === winSquad);
    let mvp = winners.find((p) => (reason === "boom" && p.id === this.res.plantedBy) || (reason === "home" && p.id === this.saver) || (reason === "defuse" && p.defusing < 0)) ?? null;
    if (!mvp) mvp = winners.sort((a, b) => b.roundKills - a.roundKills || b.roundDamage - a.roundDamage)[0] ?? null;
    if (mvp) mvp.stats.mvp++;
    if (this.storm && !this.final && this.plot!.keep === loseSquad) this.taken = loseSquad;
    this.phase = "end"; this.phaseEnd = this.time + TIMES.end;
    const ev = { t: "round" as const, winner: winSquad, side: winSide, reason, mvp: mvp?.id ?? -1 }; this.lastRound = ev; this.emit(ev);
    const radioWin = { elim: ["Alle ausgeschaltet.", "All down."], time: this.storm ? ["Zeit abgelaufen – der Turm gehört uns.", "Time's up – the tower is ours."] : this.rescue ? ["Zeit abgelaufen – die Geiseln bleiben hier.", "Time's up – the hostages stay."] : ["Zeit abgelaufen – die Deichwacht hält.", "Time's up – the wardens hold."], home: ["Geisel in Sicherheit!", "Hostage is safe!"], boom: ["Resonator ausgelöst!", "Resonator triggered!"], defuse: ["Resonator abgeschaltet!", "Resonator shut down!"] }[reason];
    if (mvp) this.radio(mvp, radioWin[0], radioWin[1]);
  }
  private lossBonus(n: number) { const r = this.rules; return Math.min(r.loss + r.lossStep * Math.max(0, n - 1), r.lossMax); }
  /** What this person has at least in the next round, even if this one is lost. 0 = nothing carried over (half time, end). */
  minNext(p: Player) {
    const n = this.score[0] + this.score[1] + 1; if (this.arena || (this.overtime === 0 && (n === this.half || n >= this.half * 2)) || this.overtime > 0) return 0;
    return Math.min(this.rules.max, p.money + this.lossBonus(Math.min(this.loss[p.squad] + 1, 5)));
  }
  private nextRound() {
    const s0 = this.score[0], s1 = this.score[1], played = s0 + s1;
    if (this.storm && !this.final) this.front += this.lastRound!.winner === 0 ? 1 : -1;
    if (s0 >= this.needed || s1 >= this.needed || this.taken >= 0) { this.phase = "over"; this.emit({ t: "matchEnd" }); this.emit({ t: "phase", phase: "over" }); return; }
    const reg = this.half * 2, target = this.rules.target;
    if (this.rules.even === "draw" && reg && played >= reg && s0 === s1) { this.phase = "over"; this.emit({ t: "matchEnd" }); this.emit({ t: "phase", phase: "over" }); return; }
    let reset = false;
    if (this.overtime === 0 && this.half && played === this.half) { this.swapped = !this.swapped; reset = true; this.emit({ t: "half" }); }
    else if (this.rules.even === "overtime" && this.overtime === 0 && reg && played === reg && s0 === target - 1 && s1 === target - 1) { this.overtime = 1; this.otRound = 0; this.needed = target - 1 + MATCH.overtimeRounds / 2 + 1; this.swapped = !this.swapped; reset = true; this.emit({ t: "overtime" }); }
    else if (this.overtime > 0) {
      this.otRound++;
      if (this.otRound === MATCH.overtimeRounds / 2) { this.swapped = !this.swapped; this.emit({ t: "half" }); for (const p of this.players) this.strip(p, true); }
      if (this.otRound === MATCH.overtimeRounds) { this.overtime++; this.otRound = 0; this.needed += MATCH.overtimeRounds / 2; reset = true; this.emit({ t: "overtime" }); }
    }
    if (reset) for (const p of this.players) { this.strip(p, false); p.money = this.overtime ? MATCH.overtimeMoney : this.rules.start; this.loss = [0, 0]; }
    this.startRound();
  }
  private strip(p: Player, keepMoney: boolean) { p.primary = null; p.secondary = null; p.shock = null; p.nades = []; p.armor = 0; p.helmet = false; p.kit = false; p.alive = false; p.wish = null; if (!keepMoney) p.money = this.rules.start; }

  // ---------- console helpers ----------
  addBot(squad: 0 | 1): Player | null {
    if (this.cfg.mode === "train" || this.players.filter((p) => !p.dummy).length >= 16) return null;
    const used = new Set(this.players.map((p) => p.name)), name = BOT_NAMES.find((n) => !used.has(n)) ?? `Bot ${this.nextId}`;
    const p = new Player(this.nextId++, name, squad, true); p.money = this.arena ? 16000 : this.rules.start; p.alive = false; this.players.push(p);
    if (this.arena) this.respawnDm(p);
    return p;
  }
  kickBot(): Player | null { const i = this.players.map((p) => p.bot).lastIndexOf(true); if (i < 0) return null; const [p] = this.players.splice(i, 1); if (this.res.carrier === p.id) this.res.carrier = -1; return p; }
  restartRound() { if (this.arena || this.cfg.mode === "train") { for (const p of this.players) if (!p.dummy) this.respawnDm(p); return; } this.round--; for (const p of this.players) p.alive = true; this.startRound(); }

  // ---------- around the match ----------
  /** Ready, time-out, giving up, throwing somebody out, bonus weapon, choice of set. False = not possible now. */
  /** The bot this person could go on as: `want` if it fits, otherwise any of the own side. */
  canTake(p: Player, want = -1): Player | null {
    if (!this.rules.takeover || p.bot || p.alive || this.arena || this.warm || (this.phase !== "live" && this.phase !== "planted")) return null;
    const l = this.players.filter((o) => o.bot && o.alive && !o.dummy && o.squad === p.squad); return l.find((o) => o.id === want) ?? l[0] ?? null;
  }
  /** Two players trade bodies: place, health and everything carried. Names, money and results stay with the person. */
  private trade(a: Player, b: Player) {
    const x = a as unknown as Record<string, unknown>, y = b as unknown as Record<string, unknown>; for (const k of BODY_KEYS) { const v = x[k]; x[k] = y[k]; y[k] = v; }
    if (this.res.carrier === a.id) this.res.carrier = b.id; else if (this.res.carrier === b.id) this.res.carrier = a.id;
    for (const c of this.captives) if (c.state === "carried") c.carrier = c.carrier === a.id ? b.id : c.carrier === b.id ? a.id : c.carrier;
    for (const p of [a, b]) { p.planting = p.defusing = 0; p.input = { ...emptyInput(), yaw: p.yaw, pitch: p.pitch }; p.prevInput = { ...p.input }; }
  }
  /** Bodies go back to their owners, so a bot keeps the weapon somebody saved for it. */
  private giveBack(p: Player) { const b = p.took >= 0 ? this.byId(p.took) : null; p.took = -1; if (b) this.trade(p, b); }
  /** A picture on the wall in front: only on a flat piece within reach, once every 15 seconds. Changes nothing else. */
  private spray(p: Player): boolean {
    if (!p.alive || this.time < p.sprayAt) return false; const c = Math.cos(p.pitch), d = [-Math.sin(p.yaw) * c, Math.sin(p.pitch), -Math.cos(p.yaw) * c], h = this.world.trace(p.x, p.eye, p.z, d[0], d[1], d[2], 2.6); if (!h.mat || h.mat === "water" || h.mat === "smoke" || h.mat === "glass" || h.dist >= 2.6 || h.solid?.part !== undefined) return false;
    const x = p.x + d[0] * h.dist, y = p.eye + d[1] * h.dist, z = p.z + d[2] * h.dist, [nx, ny, nz] = h.normal, up = Math.abs(ny) > 0.5, u = up ? [1, 0, 0] : [nz, 0, -nx], v = up ? [0, 0, 1] : [0, 1, 0], R = 0.42;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = this.world.trace(x + (u[0] * a + v[0] * b) * R + nx * 0.3, y + (u[1] * a + v[1] * b) * R + ny * 0.3, z + (u[2] * a + v[2] * b) * R + nz * 0.3, -nx, -ny, -nz, 0.5); if (Math.abs(q.dist - 0.3) > 0.03) return false; }
    p.sprayAt = this.time + 15; this.emit({ t: "spray", id: p.id, e: p.wear.spray, x, y, z, nx, ny, nz }); return true;
  }
  act(p: Player, a: Act, n = 0): boolean {
    if (a === "takeover") { if (!this.canTake(p, n)) return false; this.giveBack(p); const b = this.canTake(p, n); if (!b) return false; this.trade(p, b); p.took = b.id; this.emit({ t: "spawn", id: p.id, yaw: p.yaw }); this.emit({ t: "draw", id: p.id }); this.radio(p, `Ich mache für ${b.name} weiter.`, `I go on for ${b.name}.`); return true; }
    const people = this.players.filter((o) => !o.bot && !o.dummy), rounds = !this.arena && this.cfg.mode !== "train" && this.phase !== "over";
    if (a === "order") {
      const say = ORDERS[n]; if (!say || this.arena || this.storm || this.cfg.mode === "train" || this.time < p.pingAt || (!p.alive && say !== "holdA" && say !== "holdB")) return false; p.pingAt = this.time + 0.7;
      if (say === "holdB" && this.world.m.sites.length < 2) return false; const c = Math.cos(p.pitch), h = this.world.trace(p.x, p.eye, p.z, -Math.sin(p.yaw) * c, Math.sin(p.pitch), -Math.cos(p.yaw) * c, 60), k = Math.max(0, h.dist - 0.3);
      const at = say === "smoke" ? { x: p.x - Math.sin(p.yaw) * c * k, y: p.eye + Math.sin(p.pitch) * k, z: p.z - Math.cos(p.yaw) * c * k } : { x: p.x, y: p.y, z: p.z }, text: Record<Order, [string, string]> = { follow: ["Folgt mir!", "Follow me!"], holdA: this.world.m.sites.length < 2 ? ["Haltet die Station!", "Hold the station!"] : ["Haltet A!", "Hold A!"], holdB: ["Haltet B!", "Hold B!"], smoke: ["Werft Nebel!", "Throw a smoke!"], free: ["Macht euer Ding.", "Do your own thing."] };
      this.radio(p, text[say][0], text[say][1]); this.orders.push({ by: p.id, squad: p.squad, ...at, foe: -1, say }); return true;
    }
    if (a === "say") { const c = CALLS[n]; if (!c || this.ffa || this.phase === "over" || this.time < p.pingAt) return false; p.pingAt = this.time + 1.2; this.radio(p, c[0], c[1]); return true; }
    if (a === "spray") return this.spray(p);
    if (a === "ready") { if (!this.warm) return false; p.ready = !p.ready; if (people.every((o) => o.ready)) this.phaseEnd = Math.min(this.phaseEnd, this.time + 3); return true; }
    if (a === "card") { if (!this.sets || this.phase !== "buy" || !(n in p.cards)) return false; this.take(p, n); return true; }
    if (a === "bonus") { const b = this.bonus; if (!b || !p.alive || this.time > b.until) return false; const k = WEAPONS[b.id].slot === "primary" ? "primary" : "secondary"; if (p[k]?.id !== b.id) { p[k] = this.newGun(b.id, p); this.emit({ t: "draw", id: p.id, w: b.id }); } this.setSlot(p, k === "primary" ? 1 : 2); return true; }
    if (a === "timeout") { if (!rounds || this.timeouts[p.squad] < 1 || this.pauseEnd > this.time || this.wantBreak) return false; this.timeouts[p.squad]--; if (this.phase === "buy") { this.phaseEnd += TIMES.pause; this.pauseEnd = this.phaseEnd - this.rules.buy; } else this.wantBreak = true; this.emit({ t: "timeout", id: p.id }); return true; }
    if (a === "giveUp" || a === "kick") {
      if (this.vote || (a === "giveUp" && !rounds)) return false; const o = a === "kick" ? this.byId(n) : null; if (a === "kick" && (!o || o === p || o.bot || o.seat < 0 || o.squad !== p.squad)) return false;
      this.vote = { kind: a, squad: p.squad, by: p.id, target: o?.id ?? -1, yes: [p.id], no: [], end: this.time + 20 }; this.emit({ t: "vote", kind: a, id: p.id, target: this.vote.target }); this.count(); return true;
    }
    if (a === "yes" || a === "no") { const v = this.vote; if (!v || v.squad !== p.squad || p.bot || v.yes.includes(p.id) || v.no.includes(p.id) || v.target === p.id) return false; v[a].push(p.id); this.count(); return true; }
    return false;
  }
  /** Only people vote; giving up needs everybody, throwing out more than half. */
  private count() {
    const v = this.vote; if (!v) return; const who = this.players.filter((o) => !o.bot && !o.dummy && o.squad === v.squad && o.id !== v.target), need = v.kind === "giveUp" ? who.length : Math.floor(who.length / 2) + 1, ok = v.yes.length >= need;
    if (!ok && this.time < v.end && v.no.length <= who.length - need) return; this.vote = null; this.emit({ t: "voted", kind: v.kind, ok, target: v.target }); if (!ok) return;
    if (v.kind === "giveUp") { this.gaveUp = v.squad; this.phase = "over"; this.emit({ t: "matchEnd" }); this.emit({ t: "phase", phase: "over" }); } else this.emit({ t: "kicked", id: v.target });
  }
  private endWarm() { this.warm = false; for (const p of this.players) { this.strip(p, false); p.ready = false; p.stats = { kills: 0, deaths: 0, assists: 0, damage: 0, mvp: 0, hs: 0, plants: 0, defuses: 0 }; } this.round = 0; this.startRound(); }
  private updateBonus() {
    if (this.cfg.mode !== "dm" && this.cfg.mode !== "heads") return; if (this.bonus) { if (this.time > this.bonus.until) this.bonus = null; return; } if (this.time < this.bonusAt || this.phase !== "live") return;
    const all = (Object.keys(WEAPONS) as WeaponId[]).filter((w) => WEAPONS[w].slot === "primary" || WEAPONS[w].slot === "secondary"); this.bonus = { id: all[Math.floor(this.r() * all.length)], until: this.time + 30 }; this.bonusAt = this.time + 90; this.emit({ t: "bonus", w: this.bonus.id });
  }

  // ---------- buying ----------
  /** Point at a place or an enemy for the own team. Bots of the team listen. */
  ping(p: Player, x: number, y: number, z: number, foe = -1): boolean {
    if (this.ffa || this.cfg.mode === "train" || !p.alive || this.time < p.pingAt) return false; p.pingAt = this.time + 0.7;
    const o = foe >= 0 ? this.byId(foe) : null, f = o && o.alive && this.enemies(p, o) && this.canSee(p, o, 0.3) ? o : null;
    if (f) { x = f.x; y = f.y + f.height * 0.6; z = f.z; } else { x = clamp(x, 0, this.world.w - 0.01); z = clamp(z, 0, this.world.d - 0.01); y = clamp(y, -4, 20); }
    this.emit({ t: "ping", id: p.id, x, y, z, foe: f ? f.id : -1 }); this.orders.push({ by: p.id, squad: p.squad, x, y, z, foe: f ? f.id : -1 }); if (this.orders.length > 8) this.orders.shift(); return true;
  }
  /** Ask the team for something („can somebody buy me …"); the same again takes it back. */
  wish(p: Player, item: BuyItem | null) { if (this.arena || this.cfg.mode === "train" || (this.phase !== "buy" && !this.lateBuy(p))) return; p.wish = item && p.wish !== item && !(item in GRENADES && p.nades.length >= MAX_GRENADES) ? item : null; if (p.wish) this.emit({ t: "wish", id: p.id, item: p.wish }); }
  canBuy(p: Player) { if (this.cfg.mode === "ladder" || this.sets) return false; if (this.arena || this.cfg.mode === "train") return p.alive; return p.alive && (this.phase === "buy" || this.lateBuy(p)); }
  /** The first seconds of the round: buying goes on where the team started. */
  lateBuy(p: Player) { return this.phase === "live" && this.buyLeft() > 0 && this.world.m.spawns[this.side(p)].some((s) => Math.hypot(s.x - p.x, s.z - p.z) < TIMES.buyArea); }
  buyLeft() { return this.arena ? 0 : this.phase === "buy" ? this.phaseEnd - this.time + TIMES.buyLate : this.phase === "live" ? this.phaseEnd - this.time - this.rules.round + TIMES.buyLate : 0; }
  price(item: BuyItem) { return item in WEAPONS ? WEAPONS[item as WeaponId].price : item in GRENADES ? GRENADES[item as GrenadeId].price : EQUIP[item as "vest" | "vestHelmet" | "kit"]; }
  /** Who gets the goods: a living team mate, else the buyer. */
  private buyFor(p: Player, forId: number) { return forId >= 0 && !this.arena && this.cfg.mode !== "train" ? this.players.find((o) => o.id === forId && o.alive && o.squad === p.squad && !o.dummy) ?? p : p; }
  /** Price for this person: whoever has a full vest only pays for the helmet. */
  priceFor(t: Player, item: BuyItem) { return item === "vestHelmet" && t.armor >= 100 ? EQUIP.vestHelmet - EQUIP.vest : item === "brand" ? OIL[this.side(t)].price : this.price(item); }
  buyable(p: Player, item: BuyItem, forId = -1): string | null {
    if (!this.canBuy(p)) return "Kaufphase vorbei";
    const t = this.buyFor(p, forId), s = this.side(t), free = this.gratis;
    if (item in WEAPONS) { const w = WEAPONS[item as WeaponId]; if (w.team !== undefined && w.team !== s && !free) return "Andere Fraktion"; if (w.slot === "knife") return "Immer dabei"; if (w.slot === "shock" ? !!t.shock : !free && (t.primary?.id === item || t.secondary?.id === item)) return "Schon vorhanden"; if (!free && !p.bot && w.slot !== "shock" && !(t !== p && t.wish === item) && !p.load[this.side(p)].some((l) => l.includes(w.id))) return "Nicht in deiner Auswahl"; }
    if (item === "kit" && s !== 0) return "Nur Deichwacht";
    if (item === "vest" && t.armor >= 100) return "Schon vorhanden";
    if (item === "vestHelmet" && t.armor >= 100 && t.helmet) return "Schon vorhanden";
    if (item === "kit" && t.kit) return "Schon vorhanden";
    if (item in GRENADES) { if (t.nades.length >= MAX_GRENADES) return "Maximal 4 Bojen"; const lim = item === "blitz" ? 2 : 1; if (t.nades.filter((n) => n === item).length >= lim) return "Schon vorhanden"; }
    if (!free && p.money < this.priceFor(t, item)) return "Zu wenig Geld";
    return null;
  }
  buy(p: Player, item: BuyItem, forId = -1): boolean {
    if (this.buyable(p, item, forId)) return false;
    const free = this.gratis, t = this.buyFor(p, forId), price = this.priceFor(t, item), b: Bought = { item, price, forId: t.id };
    if (!free) p.money -= price;
    if (item === "zitterrochen") t.shock = this.newGun(item, t);
    else if (item in WEAPONS) {
      const k = WEAPONS[item as WeaponId].slot === "primary" ? "primary" : "secondary", old = t[k]; b.old = old; b.slot = t.slot;
      if (old) { this.dropGun(t, old); b.drop = this.nextId - 1; }
      t[k] = this.newGun(item as WeaponId, t); if (k === "primary") t.slot = 1; else if (!t.primary) t.slot = 2;
    } else if (item in GRENADES) t.nades.push(item as GrenadeId);
    else if (item === "kit") t.kit = true;
    else { b.armor = t.armor; b.helmet = t.helmet; t.armor = 100; if (item === "vestHelmet") t.helmet = true; }
    if (!free) p.bought.push(b);
    if (t.wish === item || (t.wish && t.wish in WEAPONS && item in WEAPONS && WEAPONS[t.wish as WeaponId].slot === WEAPONS[item as WeaponId].slot)) t.wish = null;
    this.emit({ t: "buy", id: p.id, item, to: t === p ? undefined : t.id });
    return true;
  }
  /** Everything sensible for the money at hand: weapon of the side, protection, tool, then grenades. Leaves the rest for the next round if it is not enough for a real weapon. */
  autoBuy(p: Player) {
    const s = this.side(p), W = (id: WeaponId) => WEAPONS[id].price, armour = this.priceFor(p, "vestHelmet"), all: BuyItem[] = [], mine = (want: WeaponId[], g: number) => [...want, ...p.load[s][g].filter((w) => WEAPONS[w].kind === "rifle" || WEAPONS[w].kind === "smg").sort((a, b) => W(b) - W(a))].filter((w) => p.load[s][g].includes(w));
    if (!p.primary) { const rifle = mine(s ? ["brecher"] : ["lotse", "lotse_s"], 2).find((w) => p.money >= W(w) + armour), small = mine([], 1).filter((w) => W(w) < 2000).find((w) => p.money >= W(w) + EQUIP.vest); if (rifle) all.push(rifle); else if (small) all.push(small); }
    all.push("vestHelmet", "vest"); if (s === 0) all.push("kit"); all.push("nebel", "blitz", "spreng", "brand", "blitz"); let n = 0; for (const it of all) if (this.buy(p, it)) n++; return n;
  }
  /** Which purchase „give back" would undo (-1 = none). Weapons only while they are still in the hands of that person. */
  refundable(p: Player, item: BuyItem, forId = -1): number {
    if (this.phase !== "buy" && !this.lateBuy(p)) return -1; const t = this.buyFor(p, forId).id;
    for (let i = p.bought.length - 1; i >= 0; i--) {
      const b = p.bought[i]; if (b.item !== item || b.forId !== t) continue; const o = this.byId(b.forId); if (!o?.alive) return -1;
      if (item === "zitterrochen") return o.shock?.ammo ? i : -1;
      if (item in WEAPONS) return o[WEAPONS[item as WeaponId].slot === "primary" ? "primary" : "secondary"]?.id === item && !this.used(o, item as WeaponId) ? i : -1;
      if (item in GRENADES) return o.nades.includes(item as GrenadeId) ? i : -1;
      if (item === "kit") return o.kit ? i : -1;
      if (!this.puppet && b.armor === undefined) return -1; // match taken over from another device: the state before is not known
      return i;
    }
    return -1;
  }
  /** A weapon that has fired is no longer taken back. */
  private used(o: Player, id: WeaponId) { const g = WEAPONS[id].slot === "primary" ? o.primary : o.secondary; return !!g && (g.ammo < WEAPONS[id].mag || g.reserve < WEAPONS[id].reserve); }
  /** Return a purchase during the buy phase: full price back, and the person has exactly what was there before. */
  sell(p: Player, item: BuyItem, forId = -1): boolean {
    const i = this.refundable(p, item, forId); if (i < 0) return false;
    const b = p.bought[i], t = this.byId(b.forId)!;
    if (item === "zitterrochen") { t.shock = null; if (t.slot === 6) t.slot = 3; }
    else if (item in WEAPONS) {
      const k = WEAPONS[item as WeaponId].slot === "primary" ? "primary" : "secondary", lies = this.drops.findIndex((d) => d.id === b.drop);
      // the old weapon comes back unless somebody has picked it up meanwhile
      if (b.old && lies >= 0) { this.drops.splice(lies, 1); t[k] = b.old; } else t[k] = k === "secondary" ? this.newGun(t.load[this.side(t)][0][0], t) : null;
      t.slot = b.slot === 1 && !t.primary ? 2 : b.slot ?? t.slot;
    } else if (item in GRENADES) { t.nades.splice(t.nades.lastIndexOf(item as GrenadeId), 1); if (t.slot === 4 && !t.nades.length) t.slot = t.primary ? 1 : 2; }
    else if (item === "kit") t.kit = false;
    else {
      // a helmet bought on top of this vest goes back with it
      for (let j = p.bought.length - 1; j > i; j--) { const c = p.bought[j]; if (c.forId === b.forId && c.item === "vestHelmet") { p.money += c.price; p.bought.splice(j, 1); } }
      t.armor = b.armor ?? 0; t.helmet = !!b.helmet;
    }
    p.money += b.price; p.bought.splice(i, 1); return true;
  }

  // ---------- main step ----------
  step() {
    const dt = TIMES.tick; this.time += dt; this.tick++;
    this.sounds = this.sounds.filter((s) => this.time - s.t < 3);
    for (const [cell, end] of this.smokeHoles) if (end <= this.time) this.smokeHoles.delete(cell);
    // phase timers
    if (this.phase === "buy" && this.time >= this.phaseEnd && this.cfg.mode === "retake") { for (const p of this.players) if (p.card < 0) this.take(p, Math.floor(this.r() * 3)); this.phase = "planted"; this.res.fuseEnd = this.time + this.rules.fuse; this.emit({ t: "phase", phase: "planted" }); }
    else if (this.phase === "buy" && this.time >= this.phaseEnd) { if (this.storm) for (const p of this.players) if (p.card < 0) this.take(p, Math.floor(this.r() * 3)); this.phase = "live"; this.phaseEnd = this.time + (this.plot?.keep !== undefined ? STORM.keep : this.rules.round); this.emit({ t: "phase", phase: "live" }); for (const p of this.players) if (p.bot && this.side(p) === 1 && p.resonator) this.radio(p, "Ich habe den Resonator.", "I've got the resonator."); }
    else if (this.phase === "end" && this.time >= this.phaseEnd) this.nextRound();
    else if (this.phase === "live" && this.time >= this.phaseEnd) { if (this.warm) this.endWarm(); else if (this.arena) { this.phase = "over"; this.emit({ t: "matchEnd" }); } else if (this.storm) this.endRound(this.holder(), "time"); else this.endRound(this.rescue ? 1 : 0, "time"); }
    else if (this.phase === "planted" && this.time >= this.res.fuseEnd) this.detonate();
    this.updateFlood(dt); this.updateBonus(); if (this.vote) this.count();
    for (const p of this.players) { p.px = p.x; p.py = p.y; p.pz = p.z; }
    for (const p of this.players) if (p.alive) this.updatePlayer(p, dt); else if (this.arena && this.phase === "live" && this.time - p.deadAt > TIMES.dmRespawn) this.respawnDm(p); else if (this.cfg.mode === "train" && p.dummy && this.time - p.deadAt > 1.5) { p.alive = true; p.hp = 100; p.armor = p.id % 2 ? 100 : 0; }
    this.separate();
    this.updateNades(dt); this.updateLoose(dt); this.updateClouds(); this.updateDrops(dt); this.updateCaptives(); this.updateTower(dt); this.updateResonator(); this.updateBlast();
    if (this.phase === "live" || this.phase === "planted") this.checkElimination();
    if (this.arena && !this.warm && this.phase === "live" && (this.cfg.mode === "team" ? Math.max(...this.score) >= this.dmLimit : this.players.some((p) => this.tally(p) >= this.dmLimit))) { this.phase = "over"; this.emit({ t: "matchEnd" }); }
    for (const p of this.players) p.prevInput = { ...p.input };
    if (this.cfg.roster) { this.past.push({ t: this.time, p: new Map(this.players.map((p) => [p.id, stanceOf(p, this.time)])) }); if (this.past.length > 32) this.past.shift(); }
  }
  /** Where `o` stood in the picture that `by` had on the screen when firing (online, at most half a second back). */
  private seen(o: Player, by: Player): Stance {
    if (!by.viewT || by.viewT >= this.time || !this.past.length) return stanceOf(o, this.time);
    let i = this.past.length - 1; while (i > 0 && this.past[i].t > by.viewT) i--;
    const a = this.past[i].p.get(o.id), n = this.past[i + 1], b = n?.p.get(o.id); if (!a) return stanceOf(o, this.time); if (!b || Math.hypot(a.x - b.x, a.z - b.z) > 1) return a;
    const k = clamp((by.viewT - this.past[i].t) / (n.t - this.past[i].t), 0, 1); return between(a, b, k);
  }
  // ---------- guest device: own player ahead of the host ----------
  /** One tick of the own player with all its weapons – effects at once, the host decides what they do. */
  predict(p: Player) {
    const dt = TIMES.tick; this.tick++; this.sounds.length = 0; p.px = p.x; p.py = p.y; p.pz = p.z; for (const [cell, end] of this.smokeHoles) if (end <= this.time) this.smokeHoles.delete(cell);
    if (p.alive) this.updatePlayer(p, dt); p.prevInput = { ...p.input };
    this.updateFlood(dt); this.updateLoose(dt); this.updateClouds(); for (const d of this.drops) { const g = this.world.top(d.x, d.z, d.y + 0.05); if (d.y > g) { d.vy -= 9.81 * dt; d.y = Math.max(g, d.y + d.vy * dt); } }
  }
  /** Repeat only the movement of an input the host has not counted yet. */
  replay(p: Player, input: Input, before: Input) { const i = p.input, q = p.prevInput; p.input = input; p.prevInput = before; this.mute = true; this.move(p, TIMES.tick); this.mute = false; p.input = i; p.prevInput = q; }
  private updateFlood(dt: number) {
    if (this.cfg.mode === "train" || !this.rules.flood) return;
    const left = this.phase === "live" ? this.phaseEnd - this.time : this.phase === "planted" ? 0 : Infinity;
    const rising = this.arena ? (this.time % 180) > 135 : left <= TIMES.flood;
    const top = this.world.m.floodTop, floor = top - 0.45 - 0.05;
    if (rising) this.floodLevel = this.floodLevel < floor ? floor : Math.min(top, this.floodLevel + dt * 0.45 / 15);
    else if (this.arena) this.floodLevel = this.floodLevel < floor ? -9 : this.floodLevel - dt * 0.05;
    this.world.flood = this.floodLevel;
  }
  /** Seconds of a time-out that are left. */
  breakLeft() { return this.phase === "buy" ? Math.max(0, this.phaseEnd - this.rules.buy - this.time) : 0; }
  frozen() { return this.phase === "buy" || this.phase === "over" || this.phase === "warmup"; }

  private move(p: Player, dt: number) {
    const inp = p.input, w = this.world;
    p.yaw = inp.yaw; p.pitch = clamp(inp.pitch, -1.5, 1.5);
    if (p.dummy) {
      p.input.fwd = 0; p.crouch = p.drill === "duck" ? 1 : 0; if (p.drill !== "walk" && p.drill !== "strafe") return this.physics(p, dt, 0, 0, false);
      const s = (Math.floor((this.time + p.id * 0.37) / DRILL.beat) % 2 ? 1 : -1) * DRILL.speed, c = Math.cos(p.yaw), n = Math.sin(p.yaw), x = p.x, z = p.z; this.physics(p, dt, (p.drill === "strafe" ? c : -n) * s, (p.drill === "strafe" ? -n : -c) * s, false);
      if (p.y < this.world.top(x, z, p.y + 0.1) - 1) { p.x = x; p.z = z; } return;
    }
    const frozen = this.frozen() || p.planting > 0 || p.defusing > 0;
    // crouch
    const wantC = inp.crouch ? 1 : 0; if (inp.crouch && !p.prevInput.crouch) p.duckTired = Math.min(1, p.duckTired + MOVE.duckCost); else p.duckTired = Math.max(0, p.duckTired - dt * MOVE.duckRest);
    const ct = MOVE.crouchTime * (1 + p.duckTired * p.duckTired * MOVE.duckSlow); p.crouch += clamp(wantC - p.crouch, -dt / ct, dt / ct); p.stamina = Math.max(0, p.stamina - MOVE.staminaRest * dt);
    if (!inp.crouch && p.crouch > 0 && !w.room(p.x, p.z, MOVE.radius * 0.9, p.y, MOVE.height - (MOVE.height - MOVE.heightCrouch) * Math.max(0, p.crouch - dt / ct))) p.crouch = Math.min(1, p.crouch + dt / ct);
    // movement wish
    let fx = 0, fz = 0;
    if (!frozen) {
      const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
      fx = -s * inp.fwd + c * inp.right; fz = -c * inp.fwd - s * inp.right;
      const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
    }
    let max = p.maxSpeed();
    if (p.zoom) max *= WEAPONS[p.gun()?.id ?? "messer"].kind === "rifle" ? 0.75 : 0.55; // scoped
    if (inp.walk) max *= MOVE.walkShare; if (p.crouch > 0.5) max *= MOVE.crouchShare / (inp.walk ? MOVE.walkShare : 1);
    if (this.time < p.tagEnd) max *= 1 - p.tagK * Math.min(1, (p.tagEnd - this.time) / (MOVE.tagTime * 0.6)); // the hit wears off softly
    max *= 1 - p.stamina / 100;
    if (w.waterAt(p.x, p.z) > p.y + 0.15) max *= MOVE.waterSlow;
    this.physics(p, dt, fx * max, fz * max, !frozen && inp.jump && !p.prevInput.jump);
  }
  private updatePlayer(p: Player, dt: number) {
    const inp = p.input, w = this.world; this.move(p, dt); p.gait = (p.gait + dt * p.speed() * 2.1) % (Math.PI * 2); if (p.dummy) return;
    // footsteps (walking quietly and crouching are silent)
    const sp = p.speed();
    if (p.onGround && sp > 0.5) {
      p.stepDist += sp * dt;
      const quiet = (inp.walk || p.crouch > 0.5) && w.waterAt(p.x, p.z) <= p.y + 0.1;
      if (p.stepDist > (quiet ? 1.2 : 1.65)) {
        p.stepDist = 0;
        if (!quiet) { const water = w.waterAt(p.x, p.z) > p.y + 0.05; const mat = water ? "water" : w.matAt(p.x, p.z, p.y); this.emit({ t: "step", id: p.id, x: p.x, y: p.y, z: p.z, mat }); this.sound(p, p.x, p.z, water ? HEAR.water : HEAR.step, "step"); }
      }
    }
    if (!p.alive) return;
    // fire in a burning cell
    const fc = this.tick % 8 === 0 ? w.vox(p.x, w.top(p.x, p.z, p.y + 0.1) + 0.3, p.z) : -1;
    if (fc >= 0 && w.fireAt(p.x, p.y, p.z) > this.time) { const c = this.clouds.find((k) => k.kind === "brand" && k.cells.includes(fc)); this.damage(p, c ? this.byId(c.owner) : null, 5, "legs", "brand", false, p.x, p.y + 0.2, p.z); if (!p.alive) return; }
    if (this.frozen()) { this.switchSlot(p); return; }
    if (!this.puppet) this.useAction(p);
    if (p.planting > 0 || p.defusing > 0) return;
    this.switchSlot(p);
    this.weaponLogic(p, dt);
    if (inp.drop && !p.prevInput.drop && !this.puppet) this.dropCurrent(p);
    if (inp.inspect && !p.prevInput.inspect && p.drawEnd < this.time && !p.reloading) { p.inspectEnd = this.time + 2.4; this.emit({ t: "inspect", id: p.id }); }
  }
  /** Highest head or shoulder of somebody else right below (standing on each other). */
  private mateTop(p: Player, maxTop: number) { let top = -Infinity; for (const o of this.players) { if (o === p || !o.alive) continue; const h = o.y + o.height; if (h <= maxTop && h > top && Math.hypot(o.x - p.x, o.z - p.z) < MOVE.radius * 1.5) top = h; } return top; }
  /** Ground friction and acceleration, air steering, step-up, ladders, height-field collision. Letting go rolls out softly, steering against stops at once. */
  private physics(p: Player, dt: number, wx: number, wz: number, jump: boolean) {
    const w = this.world, r = MOVE.radius;
    // ladder: touching a ladder cell and pushing forward climbs
    const lad = w.m.ladders.find((l) => p.y > (l.base ?? 0) - 0.6 && Math.abs(p.x - (l.x + 0.5)) < 0.9 && Math.abs(p.z - (l.z + 0.5)) < 0.9);
    const inp = p.input, on = !!lad && p.y < lad.top + 0.05 && this.time > p.ladT, wall = lad ? w.ladderWall(lad) : { x: 0, z: 0 }, at = -Math.sin(p.yaw) * wall.x - Math.cos(p.yaw) * wall.z > 0.3;
    p.ladder = on && (p.ladder ? !p.onGround || (inp.fwd > 0.1 && at) : at && (inp.fwd > 0.1 || (!p.onGround && p.y > (lad?.base ?? 0) + 0.1 && p.vy < 3))) && !(jump && !p.onGround);
    if (on && jump && !p.onGround && !p.ladder && lad) { // jump off: away from the wall
      p.vx = -wall.x * 3.2 + wx * 0.4; p.vz = -wall.z * 3.2 + wz * 0.4; p.vy = 2.4; p.ladT = this.time + 0.4; p.airTop = p.y; this.emit({ t: "jump", id: p.id });
    }
    if (p.ladder && lad) {
      // looking down turns „forward" into climbing down; sideways and standing still work too
      const dir = inp.fwd * (p.pitch < -0.7 ? -1 : 1), v = MOVE.climb * (inp.walk || p.crouch > 0.5 ? 0.5 : 1), side = inp.right * v * 0.45, y0 = p.y, s = Math.sin(p.yaw), c = Math.cos(p.yaw);
      p.vy = dir * v; p.vx = c * side; p.vz = -s * side; p.y = clamp(p.y + p.vy * dt, w.top(p.x, p.z, p.y + 0.1), lad.top + 0.06);
      this.tryMove(p, p.vx * dt, 0, false); this.tryMove(p, 0, p.vz * dt, false);
      if (Math.floor(y0 / 0.55) !== Math.floor(p.y / 0.55) && !inp.walk && p.crouch < 0.5) { this.emit({ t: "step", id: p.id, x: p.x, y: p.y, z: p.z, mat: "metal" }); this.sound(p, p.x, p.z, HEAR.ladder, "step"); }
      if (p.y >= lad.top + 0.05) this.tryMove(p, wall.x * 0.9, wall.z * 0.9, true); // step off the top
      p.onGround = p.y <= w.top(p.x, p.z, p.y + 0.1) + 0.01; p.airTop = p.y; return;
    }
    const wish = Math.hypot(wx, wz), ux = wish > 1e-4 ? wx / wish : 0, uz = wish > 1e-4 ? wz / wish : 0;
    if (p.onGround && jump) {
      // nobody jumps faster than running: rows of jumps bring no lasting gain
      const sp = Math.hypot(p.vx, p.vz), lim = p.maxSpeed() * MOVE.jumpCap; if (sp > lim) { p.vx *= lim / sp; p.vz *= lim / sp; }
      p.jumpT = this.time; p.jumpY = p.y; p.vy = MOVE.jumpVel * (1 - p.stamina / 100); p.stamina = Math.min(80, p.stamina + MOVE.jumpCost); p.onGround = false; p.airTop = p.y; this.emit({ t: "jump", id: p.id }); if (!p.input.walk) this.sound(p, p.x, p.z, HEAR.jump, "step");
    }
    if (p.onGround) {
      const sp = Math.hypot(p.vx, p.vz);
      if (sp > 0) { const n = Math.max(0, sp - Math.max(sp, MOVE.stopSpeed) * MOVE.friction * dt) / sp; p.vx *= n; p.vz *= n; if (!wish && sp * n < 0.06) p.vx = p.vz = 0; }
      const add = wish - (p.vx * ux + p.vz * uz); if (add > 0 && wish > 0) { const k = Math.min(add, MOVE.accel * dt); p.vx += ux * k; p.vz += uz * k; }
      // slower weapon or walking: glide down to the new top speed, never above it
      const n = Math.hypot(p.vx, p.vz); if (wish > 0 && n > wish && sp <= n) { const k = Math.max(wish, sp * (1 - MOVE.friction * dt)) / n; p.vx *= k; p.vz *= k; }
    } else {
      // in the air only a little speed can be added in the wished direction – turning the view along with a side key bends the jump
      const add = Math.min(wish, MOVE.airWish) - (p.vx * ux + p.vz * uz); if (add > 0 && wish > 0) { const k = Math.min(add, MOVE.airAccel * wish * dt); p.vx += ux * k; p.vz += uz * k; }
      p.vy -= MOVE.gravity * dt * 0.5;
    }
    this.tryMove(p, p.vx * dt, 0, false); this.tryMove(p, 0, p.vz * dt, false);
    // vertical
    const ground = Math.max(w.groundUnder(p.x, p.z, r * 0.7, p.y + 0.05 + (p.onGround ? MOVE.step : 0)), this.mateTop(p, p.y + 0.12));
    if (p.onGround) {
      if (ground < p.y - 0.06) { p.onGround = false; p.vy = 0; p.airTop = p.y; } // walked off an edge
      else p.y = ground; // includes stepping down small steps
    }
    if (!p.onGround) {
      if (p.vy > 0) { const c = w.ceiling(p.x, p.z, r * 0.7, p.y + p.height * 0.7); if (p.y + p.height + p.vy * dt > c) { p.y = Math.max(p.y, c - p.height); p.vy = 0; } } // head against a ceiling
      p.y += p.vy * dt; p.vy -= MOVE.gravity * dt * 0.5; p.airTop = Math.max(p.airTop, p.y);
      const g = Math.max(w.groundUnder(p.x, p.z, r * 0.7, p.y + 0.2), this.mateTop(p, p.y + 0.3));
      if (p.y <= g && p.vy <= 0) {
        const fall = p.airTop - g; p.y = g; p.vy = 0; p.onGround = true; if (fall > 0.3) { p.landT = this.time; p.stamina = Math.min(80, p.stamina + MOVE.landCost * Math.min(2, Math.sqrt(fall))); }
        this.emit({ t: "land", id: p.id, hard: fall }); if (fall > 1.2) this.sound(p, p.x, p.z, HEAR.land, "land");
        if (fall > MOVE.fallSafe) this.damage(p, null, (fall - MOVE.fallSafe) * MOVE.fallDmgPerM * 2.2, "legs", "fall", false, p.x, p.y, p.z);
      }
    }
  }
  private tryMove(p: Player, dx: number, dz: number, force: boolean) {
    if (!dx && !dz) return;
    const nx = p.x + dx, nz = p.z + dz;
    // highest obstacle under the new footprint
    const top = this.world.obstacle(nx, nz, MOVE.radius, p.y + 0.001, p.height);
    const climb = p.onGround ? MOVE.step : p.crouch > 0.5 ? MOVE.duckLift : 0.08; // crouch-jump pulls the legs up
    if ((top <= p.y + climb && (top <= p.y + 0.002 || this.world.room(nx, nz, MOVE.radius, top, p.height))) || force) {
      p.x = nx; p.z = nz;
      if (top > p.y && (p.onGround || p.vy <= 0.5)) { p.y = top; if (!p.onGround) { p.onGround = true; p.vy = 0; } }
    } else if (this.shove(p, nx, nz)) return; else { if (dx) p.vx = 0; if (dz) p.vz = 0; }
  }
  private separate() {
    const ps = this.players.filter((p) => p.alive);
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), min = MOVE.radius * 2;
      if (d < min && a.y < b.y + b.height - 0.15 && b.y < a.y + a.height - 0.15) {
        const push = (min - d) / 2 + 0.001, ux = d > 1e-4 ? dx / d : 1, uz = d > 1e-4 ? dz / d : 0;
        this.nudge(a, -ux * push, -uz * push); this.nudge(b, ux * push, uz * push);
      }
    }
  }
  /** Push players apart, one axis at a time, and never into a wall (that used to wedge people in corners). */
  private nudge(p: Player, dx: number, dz: number) { if (p.dummy) return; const w = this.world, lim = p.y + MOVE.step, r = MOVE.radius, y = p.y + 0.001; if (w.obstacle(p.x + dx, p.z, r, y, p.height) <= lim) p.x += dx; if (w.obstacle(p.x, p.z + dz, r, y, p.height) <= lim) p.z += dz; }

  // ---------- weapons ----------
  private switchSlot(p: Player) {
    const inp = p.input; let want = inp.slot; if (want === 3 && p.slot === 3 && p.shock) want = 6; // the same key goes on to the shock device
    if (want === 4 && inp.nade && p.nades.includes(inp.nade) && (p.slot !== 4 || p.nade !== inp.nade)) { p.nade = inp.nade; this.setSlot(p, 4); return; }
    if (!want || want === p.slot) return;
    if (want === 1 && !p.primary) return; if (want === 2 && !p.secondary) return; if (want === 4 && !p.nades.length) return; if (want === 5 && !p.resonator) return; if (want === 6 && !p.shock) return;
    if (want === 4) p.nade = p.nades[0];
    this.setSlot(p, want);
  }
  private setSlot(p: Player, s: number) {
    this.stopReload(p); p.zoom = p.zoomNext = 0; p.burst = 0; p.fnEnd = 0; p.cockT = 0;
    p.slot = s; p.inspectEnd = 0; p.shots = 0;
    const g = p.gun(); p.drawEnd = this.time + (g ? WEAPONS[g.id].draw : 0.45); this.emit({ t: "draw", id: p.id, w: g?.id });
  }
  inaccuracy(p: Player): number {
    const g = p.gun(); if (!g) return 0; const d = WEAPONS[g.id];
    const sp = p.speed(), max = d.moveSpeed, moveF = clamp((sp - max * 0.34) / (max * 0.66), 0, 1);
    let a = d.spread.base + d.spread.move * moveF + p.spreadFire;
    if (p.ladder) a += d.spread.move * 0.8; else if (!p.onGround) a += d.spread.air; else if (this.time - p.landT < MOVE.landTime) a += d.spread.move * (1 - (this.time - p.landT) / MOVE.landTime);
    if (p.crouch > 0.5 && p.onGround) a *= d.spread.crouch;
    if (g.fn) a *= d.fn === "burst" ? FN.burst.spread : FN.silencer.spread;
    if (d.scope && d.kind === "rifle") { if (p.zoom) a *= SCOPE.rifle; }
    else if (d.scope) a += SCOPE.hip * (p.zoom ? Math.max(0, 1 - (this.time - p.zoomT) / SCOPE.settle) : 1);
    return a;
  }
  /** Loud or not: with the silencer on (or never off) a shot carries less far. */
  quietGun(g: Gun) { const d = WEAPONS[g.id]; return !!d.silent && !(d.fn === "silencer" && g.fn); }
  private stopReload(p: Player) { const g = p.gun(); if (p.reloading && g && WEAPONS[g.id].mag && !WEAPONS[g.id].shellReload) g.part = p.rel < WEAPONS[g.id].reloadAt && p.rel >= RELOAD.out ? RELOAD.out : 0; p.reloading = false; p.rel = 0; p.relQuiet = false; }
  /** Magazine out (its rest is lost), new one in, bolt. Holding the key does it quietly and more slowly; letting go or tapping again goes on fast. */
  private reload(p: Player, g: Gun, dt: number) {
    const d = WEAPONS[g.id], t = this.time, was = p.rel, held = p.input.reload && t - p.relT > RELOAD.hold;
    if (t - p.relT > RELOAD.hold) p.relQuiet = held;
    p.rel += dt / d.reload * (p.relQuiet ? RELOAD.quiet : 1);
    const noise = (step: 0 | 1 | 2) => { this.emit({ t: "mag", id: p.id, step, quiet: p.relQuiet ? 1 : 0 }); this.sound(p, p.x, p.z, p.relQuiet ? RELOAD.quietHear : RELOAD.loudHear, "reload"); }, past = (k: number) => was < k && p.rel >= k;
    if (d.shellReload) {
      if (p.input.fire && g.ammo > 0) return this.stopReload(p);
      if (p.rel < 1) return; p.rel = 0; noise(1); g.ammo++; if (!this.cfg.infiniteAmmo) g.reserve--; if (g.ammo >= d.mag || g.reserve <= 0) this.stopReload(p); return;
    }
    if (past(RELOAD.out)) { p.relEmpty = g.ammo === 0; if (!this.cfg.infiniteAmmo) g.ammo = 0; noise(0); }
    if (past(d.reloadAt)) { g.ammo = this.cfg.infiniteAmmo ? d.mag : Math.min(d.mag, g.reserve); if (!this.cfg.infiniteAmmo) g.reserve -= g.ammo; noise(1); }
    if (past(0.9) && p.relEmpty) noise(2);
    if (p.rel >= 1) { p.reloading = false; p.rel = 0; p.relQuiet = false; g.part = 0; }
  }
  private setZoom(p: Player, z: 0 | 1 | 2) { if (p.zoom === z) return; if (!p.zoom && z) p.zoomT = this.time; if (!p.zoom) this.sound(p, p.x, p.z, HEAR.scope, "reload"); p.zoom = z; this.emit({ t: "zoom", id: p.id, z }); }
  private weaponLogic(p: Player, dt: number) {
    const inp = p.input, g = p.gun(), t = this.time; if (p.shock && !p.shock.ammo && t >= (p.shock.part ?? 0)) p.shock.ammo = 1;
    p.spreadFire = g ? p.spreadFire * Math.exp(-WEAPONS[g.id].spread.recover * dt) : 0;
    const firing = inp.fire || p.burst > 0;
    if (!firing || t - p.lastFire > 0.45) { p.punchP *= Math.exp(-dt * 6.5); p.punchY *= Math.exp(-dt * 6.5); if (t - p.lastFire > 0.3) p.shots = Math.max(0, p.shots - dt * 24); }
    if (!g || !WEAPONS[g.id].scope || p.ladder) { p.zoom = 0; p.zoomNext = 0; }
    if (p.slot === 4) return this.grenadeLogic(p);
    if (p.slot === 5) { if (inp.fire) p.input.use = true; return; }
    if (!g) return;
    const d = WEAPONS[g.id], alt = inp.alt && !p.prevInput.alt;
    if (t < p.drawEnd) return;
    if (p.reloading) { this.reload(p, g, dt); if (p.reloading) return; }
    if (p.fnEnd) { if (t < p.fnEnd) return; p.fnEnd = 0; g.fn = g.fn ? 0 : 1; }
    const wantReload = (inp.reload && !p.prevInput.reload) || (g.ammo === 0 && inp.fire && d.mag > 0 && !p.burst);
    if (wantReload && d.kind !== "shock" && d.mag > 0 && g.ammo < d.mag && (g.reserve > 0 || this.cfg.infiniteAmmo)) {
      p.reloading = true; p.rel = g.ammo ? 0 : g.part ?? 0; p.relT = t; p.relQuiet = false; p.relEmpty = g.ammo === 0; p.inspectEnd = 0; p.shots = 0; p.burst = 0; this.setZoom(p, 0); p.zoomNext = 0;
      this.emit({ t: "reload", id: p.id, w: g.id }); return;
    }
    // knife
    if (d.kind === "knife") {
      if (t >= p.nextFire && (inp.fire || inp.alt)) { const heavy = inp.alt && !inp.fire; p.nextFire = t + (heavy ? 1.0 : 0.45); p.knifeSwing = t; p.inspectEnd = 0; this.emit({ t: "knife", id: p.id, hard: heavy ? 1 : 0 }); this.knife(p, heavy); }
      return;
    }
    // revolver: the hammer has to go back first; the second key pulls it over with the free hand, at once but wild
    if (d.cock && g.ammo > 0) {
      if (inp.alt && t >= p.nextFire) { p.cockT = 0; p.inspectEnd = 0; this.fire(p, g, FAN.spread); p.nextFire = Math.max(p.nextFire, t - dt) + 60 / FAN.rpm; return; }
      if (!inp.fire) { p.cockT = 0; return; }
      if (!p.cockT) { if (t >= p.nextFire - d.cock) { p.cockT = t; this.emit({ t: "cock", id: p.id }); } return; }
      if (t < p.nextFire || t - p.cockT < d.cock) return;
      p.cockT = 0; p.inspectEnd = 0; this.fire(p, g); p.nextFire = Math.max(p.nextFire, t - dt) + 60 / d.rpm; return;
    }
    // telescope: off → near → far → off; after a shot with a bolt it comes back by itself
    if (d.scope) { if (p.zoomNext && t >= p.nextFire - 0.15) { this.setZoom(p, p.zoomNext); p.zoomNext = 0; } else if (alt) { if (p.zoomNext) p.zoomNext = 0; else this.setZoom(p, ((p.zoom + 1) % (d.scope.length + 1)) as 0 | 1 | 2); } }
    else if (alt && d.fn && !p.burst) { p.inspectEnd = 0; if (d.fn === "burst") g.fn = g.fn ? 0 : 1; else { p.fnEnd = t + FN.silencer.time; } this.emit({ t: "fn", id: p.id, w: g.id, on: g.fn ? 1 : 0 }); if (p.fnEnd) return; }
    const edge = inp.fire && !p.prevInput.fire, burst = d.fn === "burst" && !!g.fn;
    if (p.burst > 0) { if (g.ammo <= 0) p.burst = 0; else if (t >= p.nextFire) { p.burst--; this.fire(p, g); p.nextFire = Math.max(p.nextFire, t - dt) + (p.burst ? FN.burst.gap : FN.burst.pause); } }
    else if (inp.fire && t >= p.nextFire && (d.auto || edge || (p.triggerHeld === false))) {
      if (g.ammo <= 0) { if (edge) this.emit({ t: "empty", id: p.id, w: g.id }); return; }
      if (!d.auto) p.triggerHeld = true;
      this.fire(p, g); p.nextFire = Math.max(p.nextFire, t - dt) + 60 / d.rpm; p.inspectEnd = 0; // the rest of the tick counts: 600 a minute are 600, not 549
      if (burst) { p.burst = FN.burst.shots - 1; p.nextFire = t + FN.burst.gap; }
      if (d.bolt && p.zoom) { p.zoomNext = p.zoom; this.setZoom(p, 0); }
    }
    if (!inp.fire) p.triggerHeld = false;
  }
  private fire(p: Player, g: Gun, wild = 0) {
    const d = WEAPONS[g.id], inp = p.input;
    if (d.kind === "shock") { g.ammo = 0; g.part = this.time + SHOCK.recharge; } else if (!this.cfg.infiniteAmmo) g.ammo--; else if (g.ammo > 1) g.ammo--;
    const spread = (this.inaccuracy(p) + wild) * rad, loud = d.fn === "silencer" && g.fn ? FN.silencer.kick : 1;
    const pat = kickOf(d, Math.floor(p.shots));
    // where the view was at the very moment of the click, not at the end of the tick
    const lookY = inp.shotYaw ?? p.yaw, lookP = inp.shotPitch ?? p.pitch, shotP = lookP + p.punchP * rad * 2, shotY = lookY - p.punchY * rad * 2, back = inp.shotYaw === undefined ? 0 : clamp(inp.shotAt ?? 0, 0, 1) - 1;
    const ox = p.x + (p.x - p.px) * back, oz = p.z + (p.z - p.pz) * back;
    for (let k = 0; k < d.pellets; k++) {
      const a = this.r() * Math.PI * 2, m = Math.sqrt(this.r()) * spread * (d.pellets > 1 ? 1 : 0.5 + this.r() * 0.5);
      const pp = shotP + Math.sin(a) * m, yy = shotY + Math.cos(a) * m;
      const cp = Math.cos(pp), dx = -Math.sin(yy) * cp, dy = Math.sin(pp), dz = -Math.cos(yy) * cp;
      this.bullet(p, g.id, ox, p.eye, oz, dx, dy, dz, k === 0);
    }
    p.punchP += pat[0] * d.kick * 0.5 * loud + (this.r() - 0.5) * d.recoilRandom; p.punchY += pat[1] * 0.5 * loud + (this.r() - 0.5) * d.recoilRandom;
    p.shots++; p.spreadFire += d.spread.fire; p.lastFire = this.time;
    this.sound(p, p.x, p.z, d.kind === "shock" ? HEAR.shock : this.quietGun(g) ? HEAR.shotQuiet : HEAR.shot, "shot");
  }
  /** Way through the solid from an entry point: length and what is behind, or null when it is thicker than `max`. */
  private through(x: number, y: number, z: number, dx: number, dy: number, dz: number, max: number): number | null {
    const w = this.world, s = 0.02; for (let t = s; t <= max + s; t += s) if (!w.inside(x + dx * t, y + dy * t, z + dz * t)) return t;
    return null;
  }
  /** Hitscan with distance falloff, armour, walls by material and thickness, and hit zones. */
  bullet(p: Player, w: WeaponId, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, emitShot: boolean) {
    const d = WEAPONS[w], gun = p.gun(), silent = gun?.id === w ? this.quietGun(gun) : !!d.silent; let force = d.penetration, mult = 1, sx = ox, sy = oy, sz = oz, travelled = 0, wall = false;
    const hitDone = new Set<number>();
    for (let seg = 0; seg < 9; seg++) {
      const hit = this.world.trace(sx, sy, sz, dx, dy, dz, (d.reach ?? 140) - travelled);
      // smoke holes along the ray
      if (seg === 0) this.tearSmoke(sx, sy, sz, dx, dy, dz, Math.min(hit.dist, 40)); this.knock(sx, sy, sz, dx, dy, dz, hit.dist);
      // players in front of the wall
      let best: { p: Player; t: number; zone: Zone } | null = null;
      for (const o of this.players) {
        if (!o.alive || o === p || hitDone.has(o.id)) continue;
        const h = hitBody(this.seen(o, p), sx, sy, sz, dx, dy, dz); if (h && h.t < hit.dist && (!best || h.t < best.t)) best = { p: o, t: h.t, zone: h.zone };
      }
      if (best) {
        const dist = travelled + best.t, fall = dist > d.range ? Math.max(0.25, 1 - ((dist - d.range) / 10) * d.falloff) : 1;
        const hx = sx + dx * best.t, hy = sy + dy * best.t, hz = sz + dz * best.t;
        if (emitShot) this.emit({ t: "shot", id: p.id, w, x: ox, y: oy, z: oz, ex: hx, ey: hy, ez: hz, mat: "body", nx: -dx, ny: -dy, nz: -dz, silent });
        emitShot = false;
        if (this.enemies(p, best.p) || this.cfg.friendlyFire) this.damage(best.p, p, d.damage * fall * mult, best.zone, w, wall, hx, hy, hz);
        hitDone.add(best.p.id); mult *= PIERCE.flesh; // a body absorbs a bit, the bullet continues
        continue;
      }
      const ex = sx + dx * hit.dist, ey = sy + dy * hit.dist, ez = sz + dz * hit.dist, n = hit.normal;
      if (emitShot) { this.emit({ t: "shot", id: p.id, w, x: ox, y: oy, z: oz, ex, ey, ez, mat: hit.mat, nx: n[0], ny: n[1], nz: n[2], silent }); emitShot = false; }
      else if (hit.mat) this.emit({ t: "shot", id: -1, w, x: ex, y: ey, z: ez, ex, ey, ez, mat: hit.mat, nx: n[0], ny: n[1], nz: n[2], silent: true });
      if (!hit.mat || hit.cell < 0 || hit.mat === "smoke") return;
      const part = hit.solid?.part; if (part !== undefined && this.world.m.parts![part].k !== "door") { this.shatter(part, dx * 4, dz * 4, null); const t = hit.dist + 0.06; travelled += t; sx += dx * t; sy += dy * t; sz += dz * t; continue; } // glass and thin covers give way and cost nothing
      const depth = SOLID[hit.mat], th = this.through(ex, ey, ez, dx, dy, dz, depth * force); if (th === null) return;
      const share = th / (depth * d.penetration); force -= d.penetration * Math.max(PIERCE.cost, share); mult *= 1 - PIERCE.entry - PIERCE.depth * Math.min(1, share); wall = true;
      const t = hit.dist + th; travelled += t; sx += dx * t; sy += dy * t; sz += dz * t;
      this.emit({ t: "shot", id: -1, w, x: sx, y: sy, z: sz, ex: sx, ey: sy, ez: sz, mat: hit.mat, nx: dx, ny: dy, nz: dz, silent: true }); // the hole on the far side
      if (force <= 0.02) return;
    }
  }
  /** Holes that a bullet drills into smoke along its way (also for guests, who only see the shot). */
  tearSmoke(x: number, y: number, z: number, dx: number, dy: number, dz: number, L: number) {
    const w = this.world; if (!this.clouds.length) return;
    for (let s = 0.5; s < L; s += 0.7) { const c = w.vox(x + dx * s, y + dy * s, z + dz * s); if (c >= 0 && w.smoke[c] > 0) this.smokeHoles.set(c, this.time + 0.5); }
  }
  /** An explosion tears smoke open; after about two seconds it has closed again. */
  ripSmoke(x: number, y: number, z: number) { for (const c of this.clouds) if (c.kind === "nebel") for (const cell of c.cells) { const [cx, cy, cz] = this.world.mid(cell); if (Math.hypot(cx - x, cy - y, cz - z) < 3.4) this.smokeHoles.set(cell, this.time + 1.8); } }
  smokeBlocks(ax: number, ay: number, az: number, bx: number, by: number, bz: number) {
    const w = this.world, L = Math.hypot(bx - ax, by - ay, bz - az); let thick = 0; if (!this.clouds.length) return false;
    for (let s = 0.4; s < L; s += 0.5) { const f = s / L, x = ax + (bx - ax) * f, z = az + (bz - az) * f, y = ay + (by - ay) * f; const c = w.vox(x, y, z); if (c >= 0 && w.smoke[c] > 0 && !this.smokeHoles.has(c)) { thick += 0.5; if (thick > 0.9) return true; } }
    return false;
  }
  private knife(p: Player, heavy: boolean) {
    const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
    let best: Player | null = null, bd = 1.7;
    for (const o of this.players) {
      if (!o.alive || o === p || !this.enemies(p, o)) continue;
      const at = this.seen(o, p), dx = at.x - p.x, dz = at.z - p.z, d = Math.hypot(dx, dz); if (d > bd || Math.abs(at.y - p.y) > 1.2) continue;
      if ((dx * fx + dz * fz) / (d || 1) < 0.55) continue;
      if (!this.world.los(p.x, p.eye, p.z, at.x, at.y + 1.1, at.z, false, false)) continue;
      best = o; bd = d;
    }
    if (!best) { const cp = Math.cos(p.pitch), h = this.world.trace(p.x, p.eye, p.z, fx * cp, Math.sin(p.pitch), fz * cp, 1.5); if (h.solid?.part !== undefined) this.shatter(h.solid.part, fx * 3, fz * 3, p); if (h.mat && h.mat !== "smoke" && h.dist < 1.5) this.emit({ t: "stab", id: p.id, mat: h.mat, x: p.x + fx * cp * h.dist, y: p.eye + Math.sin(p.pitch) * h.dist, z: p.z + fz * cp * h.dist, nx: h.normal[0], ny: h.normal[1], nz: h.normal[2], back: false }); return; }
    const back = (-Math.sin(best.yaw) * fx + -Math.cos(best.yaw) * fz) > 0.45; // victim looks the same way → hit from behind
    const dmg = heavy ? (back ? 180 : 65) : back ? 90 : 35;
    this.emit({ t: "stab", id: p.id, mat: "body", x: best.x, y: best.y + 1.2, z: best.z, nx: 0, ny: 1, nz: 0, back });
    this.damage(best, p, dmg, "chest", "messer", false, best.x, best.y + 1.2, best.z);
  }
  damage(v: Player, a: Player | null, raw: number, zone: Zone, w: WeaponId | GrenadeId | "fall" | "boom", wall: boolean, x: number, y: number, z: number) {
    if (this.puppet || !v.alive || this.phase === "over") return;
    if (this.time < v.spawnProt) return;
    if (this.rules.headOnly && a && a !== v && (w in WEAPONS ? zone !== "head" && w !== "messer" : w !== "fall" && w !== "boom")) return;
    let dmg = raw * (w in WEAPONS ? ZONES[zone] : 1), armorHit = false;
    const wd = w in WEAPONS ? WEAPONS[w as WeaponId] : null;
    const armored = zone === "head" ? v.helmet : zone !== "legs" && v.armor > 0;
    if (armored && w !== "fall" && w !== "brand") {
      let pen = wd ? wd.armorPen : 0.55;
      if (zone === "head" && wd?.headOneShotHelmet) pen = 1;
      const toHp = dmg * pen; v.armor = Math.max(0, v.armor - (dmg - toHp) * 0.5); dmg = toHp; armorHit = true; if (v.armor <= 0) v.helmet = false;
    }
    if (wd?.bodyLethal && zone !== "arm" && zone !== "legs") dmg = Math.max(dmg, 150);
    dmg = Math.round(dmg);
    const real = Math.min(dmg, v.hp);
    v.hp -= dmg; const tag = wd ? TAG[wd.kind] * (armorHit ? 0.8 : 1) : MOVE.tagSlow; v.tagK = v.tagEnd > this.time ? Math.max(tag, v.tagK) : tag; v.tagEnd = this.time + MOVE.tagTime; v.vx *= 1 - tag * 0.7; v.vz *= 1 - tag * 0.7;
    if (a && a !== v) { v.hurtBy.set(a.id, (v.hurtBy.get(a.id) ?? 0) + real); v.lastHurtBy = a.id; a.stats.damage += real; a.roundDamage += real; }
    const killed = v.hp <= 0;
    this.emit({ t: "hit", victim: v.id, attacker: a?.id ?? -1, dmg: real, zone, x, y, z, killed, armor: armorHit, w });
    if (killed) this.kill(v, a, w, zone === "head", wall);
  }
  private kill(v: Player, a: Player | null, w: WeaponId | GrenadeId | "fall" | "boom", head: boolean, wall: boolean) {
    v.alive = false; v.hp = 0; v.deadAt = this.time; v.stats.deaths++; v.planting = 0; v.defusing = 0;
    if (!a && v.lastHurtBy >= 0 && w === "fall") a = this.byId(v.lastHurtBy);
    let assist = -1;
    { let most = 40, by: Player | undefined; for (const [id, d] of v.hurtBy) if (d >= most && id !== a?.id) { const o = this.byId(id); if (o && o.squad !== v.squad) { most = d; by = o; } } if (by) { by.stats.assists++; assist = by.id; } } // one person: who hurt the most
    let how = 0;
    if (a && a !== v && this.enemies(a, v)) {
      if (w in WEAPONS && w !== "messer") { const c = this.world; if (!wall && c.los(a.x, a.eye, a.z, v.x, v.eye, v.z, false) && !c.los(a.x, a.eye, a.z, v.x, v.eye, v.z)) how |= HOW.smoke; if (a.flashEnd - this.time > 0.6) how |= HOW.blind; if (!a.onGround && !a.ladder) how |= HOW.air; if (WEAPONS[w as WeaponId].kind === "sniper" && !a.zoom) how |= HOW.noscope; }
      const f = v.flashEnd - this.time > 0.2 ? this.byId(v.flashBy) : undefined; if (f && f !== a && f.squad !== v.squad && this.enemies(f, v)) { how |= HOW.flash; if (assist < 0) { assist = f.id; f.stats.assists++; } }
      if (a.nemesis === v.id) { how |= HOW.payback; a.nemesis = -1; } v.nemesis = a.id;
    }
    if (a && a !== v) {
      if (this.enemies(a, v)) { a.stats.kills++; a.roundKills++; if (this.cfg.mode === "team") this.score[a.squad]++; a.points += this.bonus?.id === w ? 15 : 10; if (this.cfg.mode === "ladder") { if (w === "messer") v.rung = Math.max(0, v.rung - 1); a.rung++; if (a.alive && a.rung < LADDER.length) this.arm(a); } if (head) a.stats.hs++; const rew = w in WEAPONS ? WEAPONS[w as WeaponId].killReward : 300; if (!this.arena) a.money = Math.min(this.rules.max, a.money + Math.round(rew * this.rules.reward)); if (!this.arena && !this.rescue && this.side(v) === 1 && this.rules.reward === 1) for (const o of this.players) if (this.side(o) === 0) o.money = Math.min(this.rules.max, o.money + ECON.defenceKill); }
      else if (!this.arena) { a.stats.kills--; a.money = Math.max(0, a.money - 300); }
    }
    this.emit({ t: "kill", killer: a?.id ?? -1, victim: v.id, w, head, wall, how, assist });
    if (this.cfg.mode === "train") return;
    // drop the best weapon and the resonator
    if (this.cfg.mode === "ladder") { v.primary = v.secondary = null; v.nades = []; return; }
    const g = v.primary ?? (v.secondary && ![...STARTERS[0], ...STARTERS[1]].includes(v.secondary.id) ? v.secondary : null);
    if (g) this.drops.push({ id: this.nextId++, gun: { ...g }, res: false, x: v.x, y: v.y + 1, z: v.z, vy: 0, t: this.time });
    if (v.resonator) { v.resonator = false; this.res.state = "dropped"; this.res.carrier = -1; this.drops.push({ id: this.nextId++, gun: null, res: true, x: v.x, y: v.y + 1, z: v.z, vy: 0, t: this.time }); }
    if (!this.arena) { // the dearest grenade and the tool roll stay behind as well, a little apart
      const n = [...v.nades].sort((x, y) => GRENADES[y].price - GRENADES[x].price)[0]; if (n) this.lay(v, { nade: n }, 1); if (v.kit) this.lay(v, { kit: true }, -1);
    }
    v.primary = null; v.shock = null; v.nades = [];
    if (!this.arena) { v.secondary = null; v.armor = 0; v.helmet = false; v.kit = false; }
    // teammates call it out
    const mate = this.players.find((o) => o.alive && o.bot && o.squad === v.squad);
    if (mate && a && this.r() < 0.6) { const zn = this.world.zoneName(a.x, a.z, false, a.y), en = this.world.zoneName(a.x, a.z, true, a.y); this.radio(mate, `${v.name === "Du" ? "Mitspieler" : v.name} ist gefallen – Gegner ${zn ? "bei " + zn : "in der Nähe"}.`, `${v.name === "Du" ? "Teammate" : v.name} is down – enemy ${en ? "at " + en : "close"}.`); }
  }
  private lay(p: Player, what: { nade?: GrenadeId; kit?: boolean }, side: number) { const x = p.x + Math.cos(p.yaw) * 0.45 * side, z = p.z - Math.sin(p.yaw) * 0.45 * side, free = this.world.room(x, z, 0.1, p.y + 0.6, 0.6); this.drops.push({ id: this.nextId++, gun: null, res: false, ...what, x: free ? x : p.x, y: p.y + 1, z: free ? z : p.z, vy: 0, t: this.time }); }
  private canCarry(p: Player, n: GrenadeId) { return p.nades.length < MAX_GRENADES && p.nades.filter((x) => x === n).length < (n === "blitz" ? 2 : 1); }
  private dropGun(p: Player, g: Gun) { this.drops.push({ id: this.nextId++, gun: { ...g }, res: false, x: p.x - Math.sin(p.yaw) * 0.8, y: p.eye, z: p.z - Math.cos(p.yaw) * 0.8, vy: 1.5, t: this.time }); }
  private dropCurrent(p: Player) { if (this.cfg.mode === "ladder") return;
    if (p.slot === 1 && p.primary) { this.dropGun(p, p.primary); p.primary = null; this.setSlot(p, 2); }
    else if (p.slot === 2 && p.secondary && p.primary) { this.dropGun(p, p.secondary); p.secondary = null; this.setSlot(p, 1); }
    else if (p.slot === 4 && p.nade && p.nades.includes(p.nade) && !this.arena) { // pass a grenade on
      const n = p.nade; p.nades.splice(p.nades.indexOf(n), 1); p.nade = null; this.drops.push({ id: this.nextId++, gun: null, res: false, nade: n, x: p.x - Math.sin(p.yaw) * 1.1, y: p.eye, z: p.z - Math.cos(p.yaw) * 1.1, vy: 1.5, t: this.time }); if (!p.nades.length) this.setSlot(p, p.primary ? 1 : 2);
    }
    else if (p.slot === 5 && p.resonator) { p.resonator = false; this.res.state = "dropped"; this.res.carrier = -1; this.drops.push({ id: this.nextId++, gun: null, res: true, x: p.x - Math.sin(p.yaw), y: p.eye, z: p.z - Math.cos(p.yaw), vy: 1, t: this.time }); this.setSlot(p, p.primary ? 1 : 2); }
  }
  private updateDrops(dt: number) {
    for (const d of this.drops) {
      const g = this.world.top(d.x, d.z, d.y + 0.05); if (d.y > g) { d.vy -= 9.81 * dt; d.y = Math.max(g, d.y + d.vy * dt); }
      if (this.time - d.t < 0.6) continue;
      for (const p of this.players) {
        if (!p.alive || p.dummy || Math.hypot(p.x - d.x, p.z - d.z) > 0.9 || Math.abs(p.y - d.y) > 1.5) continue;
        if (d.res) { if (this.side(p) === 1 && !this.arena) { p.resonator = true; this.res.state = "carried"; this.res.carrier = p.id; d.t = Infinity; this.emit({ t: "pickup", id: p.id }); if (p.bot) this.radio(p, "Resonator aufgenommen.", "Picked up the resonator."); } continue; }
        if (d.nade) { if (this.canCarry(p, d.nade)) { p.nades.push(d.nade); d.t = Infinity; this.emit({ t: "pickup", id: p.id }); break; } continue; }
        if (d.kit) { if (this.side(p) === 0 && !p.kit) { p.kit = true; d.t = Infinity; this.emit({ t: "pickup", id: p.id }); break; } continue; }
        if (!d.gun) continue;
        const ws = WEAPONS[d.gun.id].slot, use = p.input.use && !p.prevInput.use;
        if (ws === "primary" && (!p.primary || use)) { if (p.primary) this.dropGun(p, p.primary); p.primary = d.gun; d.t = Infinity; if (p.slot !== 4) this.setSlot(p, 1); this.emit({ t: "pickup", id: p.id, w: d.gun.id }); }
        else if (ws === "secondary" && (!p.secondary || use)) { if (p.secondary) this.dropGun(p, p.secondary); p.secondary = d.gun; d.t = Infinity; this.emit({ t: "pickup", id: p.id, w: d.gun.id }); }
        if (d.t === Infinity) break;
      }
    }
    this.drops = this.drops.filter((d) => d.t !== Infinity);
  }

  // ---------- grenades ----------
  private grenadeLogic(p: Player) {
    const inp = p.input;
    if (!p.nade || !p.nades.includes(p.nade)) { p.nade = p.nades[0] ?? null; if (!p.nade) { this.setSlot(p, p.primary ? 1 : 2); return; } }
    if (this.time < p.drawEnd) return;
    // throw on release: left = far, right = short, both = medium
    const was = p.prevInput.fire || p.prevInput.alt, now = inp.fire || inp.alt;
    if (now) { if (!was) this.emit({ t: "pin", id: p.id }); p.triggerHeld = p.triggerHeld || inp.fire; p.altHeld = p.altHeld || inp.alt; return; }
    if (was && !now) {
      const power = p.triggerHeld && p.altHeld ? THROW.mid : p.triggerHeld ? THROW.far : THROW.short;
      p.triggerHeld = p.altHeld = false;
      this.throwNade(p, p.nade, power);
    }
  }
  throwNade(p: Player, kind: GrenadeId, power: number) {
    const i = p.nades.indexOf(kind); if (i < 0) return; p.nades.splice(i, 1);
    const sp = THROW.base + THROW.span * power, pitch = p.pitch + THROW.up, cp = Math.cos(pitch);
    const dx = -Math.sin(p.yaw) * cp, dy = Math.sin(pitch), dz = -Math.cos(p.yaw) * cp;
    let y = p.eye, vy = p.vy; if (!p.onGround && this.time - p.jumpT < THROW.jumpFrom) { const t = THROW.jumpAt; y += p.jumpY + MOVE.jumpVel * t - MOVE.gravity * t * t / 2 - p.y; vy = MOVE.jumpVel - MOVE.gravity * t; } // jump throw: the same every time
    if (!this.puppet) this.nades.push({ id: this.nextId++, kind, owner: p.id, x: p.x + dx * 0.4, y: y - 0.1, z: p.z + dz * 0.4, vx: dx * sp + p.vx * 0.6, vy: dy * sp + vy * 0.4, vz: dz * sp + p.vz * 0.6, t0: this.time, rest: false, restT: 0, done: false });
    this.lastThrow = { id: p.id, power }; if (this.cfg.mode === "train" && this.nades.length) this.lastNade = { ...this.nades[this.nades.length - 1] };
    this.emit({ t: "throw", id: p.id, kind }); p.nextFire = this.time + 0.4;
    const names: Record<GrenadeId, [string, string]> = { nebel: ["Nebel raus!", "Smoke out!"], blitz: ["Blitz!", "Flash out!"], spreng: ["Sprengboje!", "Frag out!"], brand: ["Brandöl!", "Fire out!"], koeder: ["Köder liegt.", "Decoy out."] };
    if (p.bot && this.r() < 0.5) this.radio(p, names[kind][0], names[kind][1]);
    p.nade = p.nades[0] ?? null;
    if (!p.nade) this.setSlot(p, p.primary ? 1 : 2); else p.drawEnd = this.time + 0.5;
  }
  /** Ballistic simulation of a throw (used for the training trajectory preview). */
  predictThrow(p: Player, power: number) {
    const pts: [number, number, number][] = []; const sp = THROW.base + THROW.span * power, pitch = p.pitch + THROW.up, cp = Math.cos(pitch);
    const n: Nade = { id: 0, kind: "spreng", owner: p.id, x: p.x - Math.sin(p.yaw) * cp * 0.4, y: p.eye - 0.1, z: p.z - Math.cos(p.yaw) * cp * 0.4, vx: -Math.sin(p.yaw) * cp * sp, vy: Math.sin(pitch) * sp, vz: -Math.cos(p.yaw) * cp * sp, t0: 0, rest: false, restT: 0, done: false };
    for (let i = 0; i < 64 * 3 && !n.rest; i++) { this.moveNade(n, TIMES.tick, false); if (i % 3 === 0) pts.push([n.x, n.y, n.z]); }
    return pts;
  }
  /** Where a grenade thrown like this would do its work: the same flight as the real one, for bots that know their throws. */
  lob(p: { x: number; z: number; eye: number }, kind: GrenadeId, power: number, yaw: number, pitch: number) {
    const sp = THROW.base + THROW.span * power, up = pitch + THROW.up, cp = Math.cos(up), dx = -Math.sin(yaw) * cp, dz = -Math.cos(yaw) * cp, w = this.world;
    const n: Nade = { id: 0, kind, owner: -1, x: p.x + dx * 0.4, y: p.eye - 0.1, z: p.z + dz * 0.4, vx: dx * sp, vy: Math.sin(up) * sp, vz: dz * sp, t0: 0, rest: false, restT: 0, done: false };
    for (let i = 1; i < 64 * 4; i++) { this.moveNade(n, TIMES.tick, false); const age = i * TIMES.tick; if (kind === "nebel" ? n.rest : kind === "brand" ? (n.rest || n.vy < 0 && n.y < w.top(n.x, n.z, n.y + 0.1) + 0.15) && age > 0.3 || age > GRENADES.brand.fuse : age > GRENADES[kind].fuse) return { x: n.x, y: n.y, z: n.z, t: age }; }
    return { x: n.x, y: n.y, z: n.z, t: 4 };
  }
  private moveNade(n: Nade, dt: number, emit: boolean) {
    if (n.rest) return; const w = this.world;
    n.vy -= 9.81 * dt; const sub = 3;
    for (let s = 0; s < sub; s++) {
      const h = dt / sub, nx = n.x + n.vx * h, ny = n.y + n.vy * h, nz = n.z + n.vz * h;
      const g = w.state.length ? w.partAt(nx, ny, nz, 0.06, "glass") : -1; if (g >= 0) { if (emit) { this.shatter(g, n.vx, n.vz, this.byId(n.owner)); if (!this.puppet) { n.vx *= PARTS.nade; n.vz *= PARTS.nade; } } else { n.x = nx; n.y = ny; n.z = nz; continue; } }
      if (w.touches(nx, ny, nz)) {
        // which way is it blocked? floors and ceilings first, then the walls
        const py = w.touches(n.x, ny, n.z), px = w.touches(nx, n.y, n.z), pz = w.touches(n.x, n.y, nz);
        if (py || (!px && !pz)) { n.vy = -n.vy * 0.38; n.vx *= 0.72; n.vz *= 0.72; if (n.vy >= 0) n.y = Math.max(n.y, w.top(n.x, n.z, n.y + 0.02) + 0.001); }
        if (px) n.vx = -n.vx * 0.45; if (pz) n.vz = -n.vz * 0.45; if (!px && !py && !pz) { n.vx = -n.vx * 0.45; n.vz = -n.vz * 0.45; }
        if (emit && Math.hypot(n.vx, n.vy, n.vz) > 1.4) this.emit({ t: "bounce", x: n.x, y: n.y, z: n.z, kind: n.kind });
        if (Math.abs(n.vy) < 0.6 && Math.hypot(n.vx, n.vz) < 0.5 && n.y <= w.top(n.x, n.z, n.y + 0.1) + 0.03) { n.rest = true; n.vx = n.vy = n.vz = 0; return; }
        continue;
      }
      n.x = nx; n.y = ny; n.z = nz;
      // brand oil hitting the ground (falling) pops instantly
    }
  }
  private updateNades(dt: number) {
    for (const n of this.nades) {
      this.moveNade(n, dt, true);
      if (n.rest && !n.restT) n.restT = this.time;
      const g = GRENADES[n.kind], age = this.time - n.t0;
      const go = n.kind === "nebel" ? (n.rest && this.time - n.restT > 0.4) || age > 4 : n.kind === "brand" ? (n.rest || (n.vy < 0 && n.y < this.world.top(n.x, n.z, n.y + 0.1) + 0.15)) && age > 0.3 || age > g.fuse : age > g.fuse;
      if (go) { n.done = true; this.pop(n); }
    }
    this.nades = this.nades.filter((n) => !n.done);
  }
  private pop(n: Nade) {
    const w = this.world, owner = this.byId(n.owner);
    this.emit({ t: "pop", kind: n.kind, x: n.x, y: n.y, z: n.z, id: n.id }); this.sound(owner, n.x, n.z, HEAR.nade, "nade");
    if (n.kind === "nebel") {
      const cells = w.fillSmoke(n.x, n.y, n.z, GRENADES.nebel.radius, n.id % 60000 + 1);
      this.clouds.push({ id: n.id % 60000 + 1, kind: "nebel", x: n.x, y: n.y, z: n.z, cells, end: this.time + GRENADES.nebel.duration, owner: n.owner });
      for (const c of cells) w.fire[c] = 0; // smoke extinguishes fire
    } else if (n.kind === "brand") {
      // burning oil runs over the floor and down steps; smoke and water keep it out
      const cells = w.nav.around(n.x, n.z, n.y, GRENADES.brand.radius).map((k) => w.nav.point(k)).filter((q) => q.y > w.waterAt(q.x, q.z) && !w.smokeAt(q.x, q.y + 0.3, q.z)).map((q) => w.vox(q.x, q.y + 0.3, q.z)).filter((i) => i >= 0);
      for (const c of cells) w.fire[c] = this.time + GRENADES.brand.duration;
      this.clouds.push({ id: n.id, kind: "brand", x: n.x, y: n.y, z: n.z, cells, end: this.time + GRENADES.brand.duration, owner: n.owner });
    } else if (n.kind === "spreng") {
      this.gust(n.x, n.y, n.z, PARTS.blast, owner);
      for (const p of this.players) {
        if (!p.alive) continue; const d = Math.hypot(p.x - n.x, p.y + 1 - n.y, p.z - n.z); if (d > GRENADES.spreng.radius) continue;
        if (!w.los(n.x, n.y + 0.3, n.z, p.x, p.y + 1.0, p.z, false) && !w.los(n.x, n.y + 0.3, n.z, p.x, p.eye, p.z, false)) continue;
        const dmg = 98 * Math.pow(1 - d / GRENADES.spreng.radius, 1.4);
        if (owner && !this.enemies(owner, p) && owner !== p && !this.cfg.friendlyFire) continue;
        this.damage(p, owner, p.armor > 0 ? dmg * 0.6 : dmg, "chest", "spreng", false, p.x, p.y + 1, p.z);
      }
      // blast pushes smoke apart for a moment
      this.ripSmoke(n.x, n.y, n.z);
    } else if (n.kind === "blitz") {
      for (const p of this.players) {
        if (!p.alive) continue; const dx = n.x - p.x, dy = n.y + 0.1 - p.eye, dz = n.z - p.z, d = Math.hypot(dx, dy, dz);
        if (d > GRENADES.blitz.radius || !w.los(p.x, p.eye, p.z, n.x, n.y + 0.15, n.z, true)) continue;
        const cp = Math.cos(p.pitch), fx = -Math.sin(p.yaw) * cp, fy = Math.sin(p.pitch), fz = -Math.cos(p.yaw) * cp;
        const dot = (dx * fx + dy * fy + dz * fz) / (d || 1);
        const ang = dot > 0.5 ? 1 : dot > 0 ? 0.55 : dot > -0.4 ? 0.18 : 0.06;
        const power = Math.min(1, ang * (1 - d / GRENADES.blitz.radius) * 1.6);
        if (power < 0.05) continue;
        p.flashStart = this.time; p.flashEnd = this.time + 0.4 + GRENADES.blitz.duration * 1.6 * power; p.flashPower = power; p.flashBy = n.owner;
        this.emit({ t: "flash", id: p.id, power, by: n.owner });
      }
    } else if (n.kind === "koeder") {
      const w0 = owner?.primary?.id ?? owner?.secondary?.id ?? "krabbe";
      this.clouds.push({ id: n.id, kind: "brand", x: n.x, y: n.y, z: n.z, cells: [], end: this.time, owner: n.owner }); // no area
      const decoy = { x: n.x, y: n.y, z: n.z, w: w0, until: this.time + GRENADES.koeder.duration, next: this.time };
      this.decoys.push(decoy);
    }
  }
  // ---------- movable world ----------
  loose: Loose[] = []; /** Guest: doors pushed open here before the host knew; until then its older word does not shut them again. */ pushed = new Map<number, number>();
  private setLoose() { this.loose = (this.world.m.loose ?? []).map((l) => ({ ...l, y: this.world.top(l.x, l.z, l.y + 0.3) + LOOSE[l.k].r, vx: 0, vy: 0, vz: 0, moving: false })); }
  /** Open or shut a door. Nobody gets squeezed: it stays open while somebody stands in it. */
  swing(i: number, open: 0 | 1, loud: 0 | 1, by: Player | null) {
    const w = this.world, d = w.m.parts?.[i]; if (!d || d.k !== "door" || w.state[i] === open) return false;
    if (!open) { const near = (p: Player) => { const u = d.x ? p.z : p.x, v = (d.x ? p.x : p.z) - d.at; return p.alive && u > d.from - 0.4 && u < d.to + 0.4 && Math.abs(v) < 0.65 && p.y < d.y1 && p.y + p.height > d.y0; }; if (this.players.some(near)) return false; }
    if (this.puppet) this.pushed.set(i, this.time + 0.6); w.setPart(i, open); const [x, y, z] = middle(d); this.emit({ t: "door", i, open, loud, x, y, z }); if (by) this.sound(by, x, z, loud ? PARTS.loud : PARTS.quiet, "door"); return true;
  }
  /** A pane or a cover goes; the push says where the pieces fly. */
  shatter(i: number, dx: number, dz: number, by: Player | null) {
    const w = this.world, d = w.m.parts?.[i]; if (!d || d.k === "door" || this.puppet || !w.setPart(i, 1)) return; const [x, y, z] = middle(d); this.emit({ t: "break", i, k: d.k, x, y, z, dx, dz }); if (by) this.sound(by, x, z, PARTS.glass, "glass");
  }
  /** A body runs into a part: quick ones push a door open and go through glass, slow ones stop. */
  private shove(p: Player, x: number, z: number) {
    const w = this.world; if (!w.state.length) return false; let i = -1; for (const h of [0.5, 1.3]) if (i < 0) i = w.partAt(x, p.y + h * p.height / 1.8, z, MOVE.radius + 0.02);
    if (i < 0) return false; const v = Math.hypot(p.vx, p.vz), door = w.m.parts![i].k === "door"; if (v < PARTS.shove && !p.bot) return false;
    if (door) return this.swing(i, 1, v < PARTS.shove ? 0 : 1, p); this.shatter(i, p.vx, p.vz, p); return !this.puppet;
  }
  /** Door the hand reaches: the one in the middle of the view. */
  doorAt(p: Player) {
    const w = this.world; let best = -1, bd: number = PARTS.reach; (w.m.parts ?? []).forEach((d, i) => {
      if (d.k !== "door" || p.y > d.y1 || p.y + 1 < d.y0) return; const u = Math.max(d.from, Math.min(d.to, d.x ? p.z : p.x)), v = Math.abs((d.x ? p.x : p.z) - d.at), q = Math.hypot(u - (d.x ? p.z : p.x), v); if (q >= bd) return;
      const s = w.state[i] ? d.t / 2 * d.side : 0; for (let k = d.from - (w.state[i] ? 0.8 : 0); k <= d.to + (w.state[i] ? 0.8 : 0); k += 0.4) if (this.looksAt(p, d.x ? d.at + s : k, p.eye, d.x ? k : d.at + s, 0.75)) { best = i; bd = q; return; }
    }); return best;
  }
  private updateLoose(dt: number) {
    if (this.puppet) return; const w = this.world; for (const l of this.loose) {
      const c = LOOSE[l.k]; for (const p of this.players) if (p.alive) { const dx = l.x - p.x, dz = l.z - p.z, q = Math.hypot(dx, dz), min = MOVE.radius * 0.8 + c.r, v = Math.hypot(p.vx, p.vz); if (q < min && v > 0.4 && l.y > p.y - 0.1 && l.y < p.y + 1) { const f = v * 1.15 * c.light, ux = (dx / (q || 1)) * 0.6 + (p.vx / v) * 0.6, uz = (dz / (q || 1)) * 0.6 + (p.vz / v) * 0.6; if (Math.hypot(l.vx, l.vz) < v * 0.8) { l.vx = ux * f; l.vz = uz * f; l.vy = Math.max(l.vy, v * 0.22); l.moving = true; if (v > MOVE.radius + 1.5) this.clatter(l, v, p); } } }
      if (!l.moving) continue; l.vy -= 9.81 * dt; const hit = (x: number, y: number, z: number) => w.touches(x, y - c.r + 0.02, z, c.r * 0.7) || w.touches(x, y, z, c.r * 0.7);
      const nx = l.x + l.vx * dt, nz = l.z + l.vz * dt; if (hit(nx, l.y + 0.03, l.z)) { if (Math.abs(l.vx) > 2) this.clatter(l, Math.abs(l.vx), null); l.vx *= -c.bounce; } else l.x = nx; if (hit(l.x, l.y + 0.03, nz)) { if (Math.abs(l.vz) > 2) this.clatter(l, Math.abs(l.vz), null); l.vz *= -c.bounce; } else l.z = nz;
      l.y += l.vy * dt; const g = w.top(l.x, l.z, l.y + 0.1) + c.r; if (l.y <= g) { l.y = g; if (l.vy < -1.6) { this.clatter(l, -l.vy, null); l.vy *= -c.bounce; } else l.vy = 0; const k = Math.pow(c.roll, dt); l.vx *= k; l.vz *= k; if (l.vy === 0 && Math.hypot(l.vx, l.vz) < 0.12) { l.vx = l.vz = 0; l.moving = false; } }
      if (l.y < -8) l.moving = false;
    }
  }
  private clatterAt = 0;
  private clatter(l: Loose, v: number, by: Player | null) { if (this.time < this.clatterAt) return; this.clatterAt = this.time + 0.08; this.emit({ t: "kick", k: l.k, x: l.x, y: l.y, z: l.z, v: Math.min(9, v) }); if (by && v > PARTS.shove) this.sound(by, l.x, l.z, PARTS.kick, "kick"); }
  /** A bullet on its way knocks light things about without losing force. */
  private knock(x: number, y: number, z: number, dx: number, dy: number, dz: number, L: number) {
    if (!this.puppet) for (const l of this.loose) { const r = LOOSE[l.k].r, t = (l.x - x) * dx + (l.y - y) * dy + (l.z - z) * dz; if (t < 0 || t > L || (x + dx * t - l.x) ** 2 + (y + dy * t - l.y) ** 2 + (z + dz * t - l.z) ** 2 > r * r) continue; const f = 4.5 * LOOSE[l.k].light; l.vx += dx * f; l.vz += dz * f; l.vy += 2 + dy * f * 0.3; l.moving = true; this.clatter(l, 5, null); }
  }
  /** An explosion throws doors open, breaks panes and sends light things flying. */
  private gust(x: number, y: number, z: number, r: number, by: Player | null) {
    (this.world.m.parts ?? []).forEach((d, i) => { const [a, b, c] = middle(d), q = Math.hypot(a - x, b - y, c - z); if (q > r) return; if (d.k === "door") this.swing(i, 1, 1, by); else this.shatter(i, (a - x) / (q || 1) * 6, (c - z) / (q || 1) * 6, by); });
    for (const l of this.loose) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, q = Math.hypot(dx, dy, dz); if (q > r) continue; const f = 9 * (1 - q / r) * LOOSE[l.k].light / (q || 1); l.vx += dx * f; l.vz += dz * f; l.vy += 2 + 5 * (1 - q / r); l.moving = true; }
  }
  decoys: { x: number; y: number; z: number; w: WeaponId; until: number; next: number }[] = [];
  private updateClouds() {
    const w = this.world;
    for (const c of this.clouds) if (c.end <= this.time) { if (c.kind === "nebel") w.clearSmoke(c.cells, c.id); else for (const cell of c.cells) if (w.fire[cell] <= this.time + 0.01) w.fire[cell] = 0; }
    this.clouds = this.clouds.filter((c) => c.end > this.time);
    // smoke landing on fire: put out the fire under the smoke
    for (const c of this.clouds) if (c.kind === "brand") { c.cells = c.cells.filter((cell) => { if (w.smoke[cell] > 0) { w.fire[cell] = 0; return false; } return true; }); if (!c.cells.length) c.end = this.time; }
    for (const d of this.decoys) if (this.time >= d.next && this.time < d.until) { d.next = this.time + 0.18 + this.r() * (this.r() < 0.3 ? 0.9 : 0.25); this.emit({ t: "decoy", x: d.x, y: d.y, z: d.z, w: d.w }); this.sounds.push({ x: d.x, z: d.z, t: this.time, side: 0, id: -2, r: 45, kind: "shot" }); }
    this.decoys = this.decoys.filter((d) => d.until > this.time);
  }

  // ---------- resonator ----------
  private useAction(p: Player) {
    const inp = p.input, s = this.side(p), t = this.time;
    const door = inp.use && !p.prevInput.use && this.phase !== "buy" && !this.puppet ? this.doorAt(p) : -1; if (door >= 0 && !p.planting && !(p.defusing > 0) && !(this.res.state === "planted" && s === 0 && Math.hypot(p.x - this.res.x, p.z - this.res.z) < 1.4) && !this.captiveAt(p)) this.swing(door, this.world.state[door] ? 0 : 1, 0, p);
    if (this.arena || this.cfg.mode === "train" && !this.cfg.school) return;
    if (this.rescue) { this.pickUp(p); return; }
    const want = inp.use || (p.slot === 5 && inp.fire);
    // plant
    if (s === 1 && p.resonator && this.phase === "live") {
      const site = this.world.site(p.x, p.z, p.y);
      if (want && site && p.onGround) {
        if (!p.planting) { p.planting = t; this.emit({ t: "plantStart", id: p.id, site }); this.sound(p, p.x, p.z, HEAR.bomb, "res"); }
        p.vx = p.vz = 0;
        if (t - p.planting >= TIMES.plant) {
          p.planting = 0; p.resonator = false; p.stats.plants++; p.money = Math.min(this.rules.max, p.money + ECON.plantDefuse);
          this.res = { state: "planted", carrier: -1, x: p.x, y: p.y, z: p.z, site, fuseEnd: t + this.rules.fuse, beep: t, plantedBy: p.id, seen: false };
          this.phase = "planted"; this.emit({ t: "plant", id: p.id, site }); this.emit({ t: "phase", phase: "planted" });
          this.radio(p, `Resonator sitzt an ${site}!`, `Resonator planted at ${site}!`);
          if (p.slot === 5) this.setSlot(p, p.primary ? 1 : 2);
        }
        return;
      }
      p.planting = 0;
    } else p.planting = 0;
    // defuse
    if (s === 0 && this.phase === "planted" && this.res.state === "planted") {
      const d = Math.hypot(p.x - this.res.x, p.z - this.res.z);
      if (want && d < 1.4 && Math.abs(p.y - this.res.y) < 1.2 && this.looksAt(p, this.res.x, this.res.y + 0.15, this.res.z)) {
        if (!p.defusing) { p.defusing = t; this.emit({ t: "defuseStart", id: p.id }); this.sound(p, p.x, p.z, HEAR.bomb, "res"); if (p.bot) this.radio(p, "Ich schalte ab – deckt mich!", "Shutting it down – cover me!"); }
        p.vx = p.vz = 0;
        if (t - p.defusing >= (p.kit ? TIMES.defuseKit : TIMES.defuse) && t < this.res.fuseEnd) {
          p.defusing = -1; p.stats.defuses++; p.money = Math.min(this.rules.max, p.money + ECON.plantDefuse);
          this.res.state = "defused"; this.emit({ t: "defused", id: p.id }); if (this.cfg.school) { p.defusing = 0; this.phase = "live"; this.phaseEnd = Infinity; return; } this.endRound(0, "defuse"); p.defusing = -1; return;
        }
        return;
      }
    }
    if (p.defusing > 0) p.defusing = 0;
  }
  // ---------- rescue ----------
  /** The hostage this person could pick up now. */
  captiveAt(p: Player): Captive | null {
    if (!this.rescue || this.side(p) !== 0 || this.phase !== "live" || !p.alive || p.carry >= 0) return null;
    return this.captives.find((c) => (c.state === "wait" || c.state === "dropped") && Math.hypot(p.x - c.x, p.z - c.z) < RESCUE.reach && Math.abs(p.y - c.y) < 1.2 && this.looksAt(p, c.x, c.y + 0.5, c.z, 0.7)) ?? null;
  }
  private pickUp(p: Player) {
    const c = p.input.use && p.onGround ? this.captiveAt(p) : null, t = this.time; if (!c) { p.defusing = 0; return; }
    if (!p.defusing) { p.defusing = t; this.sound(p, p.x, p.z, HEAR.bomb, "res"); if (p.bot) this.radio(p, "Ich nehme die Geisel auf – deckt mich!", "Picking up the hostage – cover me!"); }
    p.vx = p.vz = 0; if (t - p.defusing < (p.kit ? RESCUE.takeKit : RESCUE.take)) return;
    p.defusing = 0; p.carry = this.captives.indexOf(c); c.state = "carried"; c.carrier = p.id; c.seen = true; p.money = Math.min(this.rules.max, p.money + RESCUE.pay);
    const more = this.extended ? 0 : RESCUE.bonus; this.extended = true; this.phaseEnd += more; this.emit({ t: "taken", id: p.id, more });
  }
  /** Seven of the twelve open arenas by lot between the two fortresses; the front starts in the middle. */
  private drawRow() { const r = rng(this.cfg.seed ^ 0x5707), open = this.world.m.plots!.map((_, i) => i).filter((i) => i < 12), row: number[] = []; while (row.length < STORM.draw) row.push(open.splice(Math.floor(r() * open.length), 1)[0]); this.row = [12, ...row, 13]; this.front = (this.row.length - 1) / 2; }
  /** Who gets the round when the time is up: the holder of the tower, else those with more people, more health, less ground. */
  private holder(): Side {
    const o = this.tower.owner; if (o >= 0) return o as Side; const n = [0, 0], hp = [0, 0]; for (const p of this.players) if (p.alive) { n[p.squad]++; hp[p.squad] += p.hp; }
    return (n[0] !== n[1] ? n[0] > n[1] ? 0 : 1 : hp[0] !== hp[1] ? hp[0] > hp[1] ? 0 : 1 : this.front <= (this.row.length - 1) / 2 ? 0 : 1) as Side;
  }
  onTower(p: { x: number; y: number; z: number }) { const t = this.plot?.tower; return !!t && p.x > t.rect.x0 && p.x < t.rect.x1 && p.z > t.rect.z0 && p.z < t.rect.z1 && Math.abs(p.y - t.y) < 1.1; }
  /** On a guest's device the bar runs on between two messages. */
  guestTower() { this.updateTower(TIMES.tick); }
  private updateTower(dt: number) {
    if (!this.storm || this.phase !== "live") return; const t = this.tower;
    if (!this.puppet) { const on = [0, 0]; for (const p of this.players) if (p.alive && this.onTower(p)) on[p.squad]++; t.both = on[0] > 0 && on[1] > 0; const by = t.both ? t.by : on[0] ? 0 : on[1] ? 1 : -1; if (by >= 0 && by !== t.by) { if (by === t.owner) t.take = 0; else if (t.by >= 0) t.take = 0; } t.by = by === t.owner ? -1 : by; }
    if (t.both) return; if (t.by < 0) { t.take = Math.max(0, t.take - dt / STORM.take); return; } t.take += dt / STORM.take; if (t.take < 1) return; if (this.puppet) { t.take = 0.99; return; }
    t.owner = t.by as 0 | 1; t.by = -1; t.take = 0; for (const p of this.players) if (p.alive && p.squad === t.owner && this.onTower(p)) p.stats.plants++; this.emit({ t: "tower", squad: t.owner as 0 | 1 });
  }
  private updateCaptives() {
    for (const [i, c] of this.captives.entries()) {
      if (c.state === "carried") {
        const p = this.byId(c.carrier);
        if (p?.alive) {
          c.x = p.x; c.y = p.y; c.z = p.z; c.yaw = p.yaw; if (this.puppet || this.phase !== "live" || !this.world.m.safe?.some((r) => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1)) continue;
          c.state = "home"; c.carrier = -1; p.carry = -1; this.saver = p.id; p.money = Math.min(this.rules.max, p.money + RESCUE.home); this.emit({ t: "home", id: p.id }); this.endRound(0, "home"); return;
        }
        if (this.puppet) continue; if (p) p.carry = -1; c.state = "dropped"; c.carrier = -1; c.known = false; c.y = this.world.groundUnder(c.x, c.z, 0.3, c.y + 0.33);
      }
      if (this.puppet || this.tick % 8 !== i || c.state === "home") continue;
      for (const s of [0, 1] as const) if (!(s ? c.known : c.seen) && this.players.some((p) => p.alive && this.side(p) === s && this.canSeeAt(p, c.x, c.y + 0.6, c.z))) if (s) c.known = true; else c.seen = true;
    }
  }
  /** Is this point near the middle of the view? */
  looksAt(p: Player, x: number, y: number, z: number, cos = 0.8) { const dx = x - p.x, dy = y - p.eye, dz = z - p.z, l = Math.hypot(dx, dy, dz) || 1, c = Math.cos(p.pitch); return (-Math.sin(p.yaw) * c * dx + Math.sin(p.pitch) * dy - Math.cos(p.yaw) * c * dz) / l > cos; }
  private updateResonator() {
    const r = this.res;
    if (r.state === "carried") { const c = this.byId(r.carrier); if (c) { r.x = c.x; r.y = c.y; r.z = c.z; } }
    if (r.state === "dropped") { const d = this.drops.find((x) => x.res); if (d) { r.x = d.x; r.y = d.y; r.z = d.z; } }
    if ((r.state === "planted" || r.state === "dropped") && !r.seen && !this.puppet && this.tick % 8 === 0) r.seen = this.players.some((p) => p.alive && this.side(p) === 0 && this.canSeeAt(p, r.x, r.y + 0.25, r.z));
    if (r.state === "carried") r.seen = false;
    if (r.state === "planted") {
      const left = r.fuseEnd - this.time, rate = left > 20 ? 1 : left > 10 ? 2 : left > 5 ? 4 : 8;
      if (this.time >= r.beep) { r.beep = this.time + 1 / rate; this.emit({ t: "beep", x: r.x, y: r.y, z: r.z, rate }); this.sounds.push({ x: r.x, z: r.z, t: this.time, side: 1, id: -3, r: 30, kind: "res" }); }
    }
  }
  private detonate() {
    const r = this.res; r.state = "exploded"; this.emit({ t: "boom", x: r.x, y: r.y, z: r.z });
    this.gust(r.x, r.y, r.z, PARTS.blast * 5, null); this.blast = { t: this.time, x: r.x, z: r.z, way: this.world.flow(r.x, r.y + 0.5, r.z, BLAST.reach), hit: new Set() };
    this.endRound(1, "boom");
  }
  /** The pressure wave runs outwards; what counts is the way through the open, not the straight line. */
  private blast: { t: number; x: number; z: number; way: Map<number, number>; hit: Set<number> } | null = null;
  private updateBlast() {
    const b = this.blast; if (!b) return; const at = (this.time - b.t) * BLAST.speed; if (at > BLAST.reach + 2) { this.blast = null; return; }
    for (const p of this.players) {
      if (!p.alive || b.hit.has(p.id)) continue; const d = b.way.get(this.world.vox(p.x, p.y + 0.9, p.z)); if (d === undefined || d > at) continue; b.hit.add(p.id);
      const dmg = blastDamage(d) * (this.world.los(b.x, this.res.y + 0.6, b.z, p.x, p.y + p.height * 0.6, p.z, false) ? 1 : BLAST.behind); if (dmg >= 1) this.damage(p, null, dmg, "chest", "boom", false, p.x, p.y + 1, p.z);
    }
  }
  private checkElimination() {
    if (this.arena || this.cfg.mode === "train") return;
    if (this.storm) { // the tower decides: who has beaten the others still has to hold it
      const up = ([0, 1] as const).map((s) => this.players.some((p) => p.alive && p.squad === s)), o = this.tower.owner;
      if (!up[0] && !up[1]) this.endRound(this.holder(), "elim"); else if (o >= 0 && up[o] && !up[1 - o]) this.endRound(o as Side, "elim"); return;
    }
    const aliveA = this.players.some((p) => p.alive && this.side(p) === 1), aliveD = this.players.some((p) => p.alive && this.side(p) === 0);
    if (!aliveD) this.endRound(1, "elim");
    else if (!aliveA && this.phase === "live") this.endRound(0, "elim");
  }

  // ---------- helpers for bots and client ----------
  byId(id: number) { return this.players.find((p) => p.id === id) ?? null; }
  /** Does this person see a spot (a thing on the ground)? */
  canSeeAt(a: Player, x: number, y: number, z: number, fovCos = 0.45) {
    if (this.time < a.flashEnd - 0.3) return false; const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz);
    if (d > 1.2 && (-dx * Math.sin(a.yaw) - dz * Math.cos(a.yaw)) / d < fovCos) return false;
    return this.world.los(a.x, a.eye, a.z, x, y, z, false) && !this.smokeBlocks(a.x, a.eye, a.z, x, y, z);
  }
  /** Can a see b? Field of view, line of sight to several body points, smoke and blindness all count. */
  canSee(a: Player, b: Player, fovCos = 0.25) {
    if (!b.alive || this.time < a.flashEnd - 0.3) return false;
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < 0.01) return true;
    const fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw);
    if ((dx * fx + dz * fz) / d < fovCos && d > 2.5) return false;
    const pts = [b.y + b.height - 0.12, b.y + b.height * 0.62, b.y + 0.35];
    for (const py of pts) if (this.world.los(a.x, a.eye, a.z, b.x, py, b.z, false) && !this.smokeBlocks(a.x, a.eye, a.z, b.x, py, b.z)) return true;
    return false;
  }
}
export const blastDamage = (d: number) => d >= BLAST.reach ? 0 : BLAST.damage * Math.pow(1 - Math.max(0, d - BLAST.full) / (BLAST.reach - BLAST.full), 1.6);

export const KIND_LABEL: Record<Kind, [string, string]> = { pistol: ["Pistole", "Pistol"], smg: ["Maschinenpistole", "SMG"], shotgun: ["Schrotflinte", "Shotgun"], rifle: ["Sturmgewehr", "Rifle"], sniper: ["Scharfschützengewehr", "Sniper rifle"], mg: ["Maschinengewehr", "Machine gun"], knife: ["Nahkampf", "Melee"], shock: ["Elektroschocker", "Shock device"] };
export const levelSpec = (l: BotLevel) => BOT_LEVELS[l];
