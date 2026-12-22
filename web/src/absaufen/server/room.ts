// The authoritative game. Transport-free: the Cloudflare Durable Object (website) and the Node server
// (local, Docker) feed it messages and ticks and deliver what it sends.
import {
  ADVANCE_RATIO, BET_STEPS, CHORE_COOLDOWN, CHORE_MIN_PAY, CHORE_PAY_RATIO, CHORE_SECONDS, EVENTS, ITEMS, ITEM_IDS, ITEM_PRICES,
  MAX_PLAYERS, PLAYER, RICH_THRESHOLD, ROUNDS, SNAPSHOT_HZ, TICK_HZ, TIMING, betAmount, billFor,
  type ChoreId, type EventId, type ItemId, type TaskId,
} from "../shared/balance";
import { buildLevel, DECK_HEIGHT, HULL_Z, lobbyLevel, type Level } from "../shared/level";
import { newBody, stepBody, waterLevel, type Body, type Input, type MoveMods } from "../shared/movement";
import {
  clientMessage, FLAG, type BetInfo, type ClientMessage, type GameState, type Note, type PlayerState, type PosRow,
  type PropRow, type ServerMessage, type TableState,
} from "../shared/protocol";
import { Ledger } from "./economy";
import { cryptoRng, type Rng } from "./rng";
import { MODULES } from "./games";
import { baseReset, type GameCtx, type Table } from "./games/types";

const DT = 1 / TICK_HZ;
const IDLE_AFTER = 20, DEAD_AFTER = 90; // seconds without any message

interface Player {
  id: string; token: string; conn: string | null; order: number; pub: PlayerState;
  body: Body; yaw: number; pitch: number; input: Input; lastInputAt: number; budget: number; msgBudget: number;
  lastMsgAt: number; idle: boolean; ragdollUntil: number; floatUntil: number; bootsUntil: number; megaUntil: number; emote: string; emoteUntil: number;
  carrying: string; goneAt: number; lastLoss: number; police: boolean; hook: boolean; bellTables: number;
  wonTables: Set<string>;
}
interface Prop { id: string; kind: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; held: string }

export interface RoomOptions {
  code: string;
  send(conn: string, msg: ServerMessage): void;
  rng?: Rng;
  /** tests: skip the "stand close enough" checks */
  noRange?: boolean;
  seed?: number;
}

const clean = (s: string, max: number) => s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]/g, "").trim().slice(0, max);

/** Everything needed to continue a run after the server process was replaced (each publication restarts it). */
export interface RoomSave {
  v: 1; now: number; money: number; order: number; st: Omit<GameState, "tables" | "players">; used: string[];
  phaseUntil: number; lifebuoyUsed: boolean; events: { at: number; id: EventId }[]; pumpUsed: boolean; itemsUsed: number; bells: [string, number][];
  players: { id: string; token: string; order: number; pub: PlayerState; at: [number, number, number]; police: boolean; hook: boolean; bells: number; won: string[] }[];
}

export class GameRoomCore {
  readonly code: string;
  now = 0;
  private opts: RoomOptions;
  private rng: Rng;
  private players = new Map<string, Player>();
  private order = 0;
  private dirty = true;
  private stateAt = 0;
  private posAt = 0;
  readonly ledger = new Ledger();
  level: Level = lobbyLevel();
  private tables: Table[] = [];
  private props: Prop[] = [];
  private st!: GameState;
  private phaseUntil = 0;
  private overtimeUntil = 0;
  private lifebuoyUsed = false;
  private events: { at: number; id: EventId }[] = [];
  private taskTimer = 0;
  private bellUntil = new Map<string, number>();
  private pumpUsed = false;
  private itemsUsed = 0;
  private payAt = 0;

  constructor(opts: RoomOptions) {
    this.opts = opts;
    this.code = opts.code;
    this.rng = opts.rng ?? cryptoRng;
    this.toLobby();
  }

  // ───────────────────────── saving ─────────────────────────
  /** Open bets are handed back: their games cannot be continued elsewhere. */
  save(): RoomSave {
    const { tables: _t, players: _p, ...st } = this.snapshotState();
    const open = this.tables.filter((t) => t.s.state === "betting" || t.s.state === "running").flatMap((t) => t.s.bets).filter((b) => b.out === undefined);
    return {
      v: 1, now: this.now, money: this.ledger.money + open.reduce((n, b) => n + b.amount, 0), order: this.order, st, used: this.tables.filter((t) => t.s.used).map((t) => t.s.id),
      phaseUntil: this.phaseUntil, lifebuoyUsed: this.lifebuoyUsed, events: this.events, pumpUsed: this.pumpUsed, itemsUsed: this.itemsUsed, bells: [...this.bellUntil],
      players: [...this.players.values()].map((p) => ({ id: p.id, token: p.token, order: p.order, pub: p.pub, at: [p.body.x, p.body.y, p.body.z], police: p.police, hook: p.hook, bells: p.bellTables, won: [...p.wonTables] })),
    };
  }
  /** Everybody is asleep at first; the clock stands still until the first one is back. */
  static restore(opts: RoomOptions, s: RoomSave): GameRoomCore | null {
    if (s?.v !== 1 || !s.players?.length) return null;
    const r = new GameRoomCore(opts);
    r.now = s.now; r.order = s.order;
    r.st = { ...s.st, tables: [], players: [] };
    if (s.money > 0) r.ledger.applyTransaction({ id: "restore#1", pid: "", reason: "restore", amount: s.money });
    if (r.st.phase !== "lobby") {
      r.level = buildLevel(r.st.seed);
      r.tables = r.newTables();
      for (const t of r.tables) t.s.used = s.used.includes(t.s.id);
      r.props = r.roundProps();
    }
    r.phaseUntil = s.phaseUntil; r.lifebuoyUsed = s.lifebuoyUsed; r.events = s.events; r.pumpUsed = s.pumpUsed; r.itemsUsed = s.itemsUsed; r.bellUntil = new Map(s.bells);
    r.stateAt = r.posAt = r.now;
    for (const p of s.players) r.players.set(p.id, {
      ...r.blankPlayer(p.id, p.token, p.order), pub: { ...p.pub, asleep: true, voice: false }, body: newBody(...p.at), goneAt: r.now,
      police: p.police, hook: p.hook, bellTables: p.bells, wonTables: new Set(p.won),
    });
    return r;
  }
  private blankPlayer(id: string, token: string, order: number): Omit<Player, "pub" | "body"> {
    return {
      id, token, order, conn: null, yaw: 0, pitch: 0, input: { seq: 0, mx: 0, mz: 0, yaw: 0, run: false, jump: false, crouch: false },
      lastInputAt: 0, budget: 30, msgBudget: 60, lastMsgAt: this.now, idle: false, ragdollUntil: 0, floatUntil: 0, bootsUntil: 0, megaUntil: 0,
      emote: "", emoteUntil: 0, carrying: "", goneAt: 0, lastLoss: 0, police: false, hook: false, bellTables: 0, wonTables: new Set(),
    };
  }
  private newTables(): Table[] {
    return this.level.tables.map((t) => ({ s: { id: t.game, game: t.game, state: "idle", until: 0, startedAt: 0, flooded: false, bets: [] }, secret: {} }));
  }
  /** Loose things to throw, in the doorways where no furniture stands. */
  private roundProps(): Prop[] {
    return [this.prop("b1", "bottle", -6.2, 0.3, -2), this.prop("b2", "bottle", 6.3, 0.3, -1.8), this.prop("c1", "crate", 6, 0.4, 1.5),
      this.prop("c2", "crate", -6, 0.4, 1), this.prop("ball", "ball", 5.8, 3.9, 0), this.prop("b3", "bottle", -6, 3.7, 1)];
  }

  // ───────────────────────── connections ─────────────────────────
  get isEmpty() { return this.players.size === 0; }
  get connectedCount() { return this.awake().length; }
  get state(): GameState { return this.snapshotState(); }
  playerByConn(conn: string) { for (const p of this.players.values()) if (p.conn === conn) return p; return undefined; }
  player(id: string) { return this.players.get(id); }
  private awake(): string[] { return this.awakePlayers().map((p) => p.id); }
  private awakePlayers(): Player[] { return [...this.players.values()].filter((p) => p.conn !== null && !p.idle); }

  join(conn: string, name: string, token?: string): string | null {
    let p = token ? [...this.players.values()].find((x) => x.token === token) : undefined;
    if (p) {
      p.conn = conn; p.goneAt = 0; p.pub.asleep = p.idle = false; p.lastMsgAt = this.now;
      p.input.seq = 0; // a new connection counts its input steps from zero again
      this.note("note.back", { name: p.pub.name }, "info");
    } else {
      if (this.players.size >= MAX_PLAYERS) { this.opts.send(conn, { t: "error", code: "full" }); return null; }
      const id = `p${++this.order}`;
      const color = (this.order - 1) % 8;
      p = {
        ...this.blankPlayer(id, this.token(), this.order), conn,
        pub: { id, name: clean(name, 16) || `Gast ${this.order}`, host: false, ready: false, asleep: false, items: [], voice: false, hat: true, color, helmet: color % 8, back: color % 8, pattern: color % 6 },
        body: newBody(this.level.spawn.x + ((this.order % 3) - 1) * 1.1, this.level.spawn.y, this.level.spawn.z),
      };
      this.players.set(id, p);
      this.note("note.joined", { name: p.pub.name }, "info");
    }
    this.assignHost();
    this.opts.send(conn, { t: "welcome", you: p.id, token: p.token, code: this.code });
    this.dirty = true;
    this.sendState(conn);
    return p.id;
  }

  private token(): string { return Array.from({ length: 4 }, () => this.rng.int(0x7fffffff).toString(36)).join(""); }

  leave(conn: string) {
    const p = this.playerByConn(conn);
    if (!p) return;
    const silent = p.idle;
    p.conn = null; p.idle = false; p.goneAt = this.now; p.pub.asleep = true; p.pub.voice = false;
    p.input = { ...p.input, mx: 0, mz: 0, run: false, jump: false, crouch: false };
    this.drop(p);
    if (!silent) this.note("note.asleep", { name: p.pub.name }, "info");
    this.assignHost();
    this.dirty = true;
  }

  private doze(p: Player) {
    p.idle = p.pub.asleep = true; p.input = { ...p.input, mx: 0, mz: 0, run: false, jump: false, crouch: false };
    this.drop(p); this.note("note.asleep", { name: p.pub.name }, "info"); this.assignHost(); this.dirty = true;
  }

  private assignHost() {
    const list = [...this.players.values()].sort((a, b) => a.order - b.order);
    const here = (p: Player) => p.conn !== null && !p.idle;
    const next = list.find((p) => p.pub.host && here(p)) ?? list.find(here) ?? list[0];
    for (const p of list) p.pub.host = p === next;
  }

  // ───────────────────────── messages ─────────────────────────
  message(conn: string, raw: unknown) {
    const p = this.playerByConn(conn);
    if (!p) return;
    if (p.msgBudget < 1) return;
    p.msgBudget -= 1;
    let data: unknown = raw;
    if (typeof raw === "string") { if (raw.length > 14000) return; try { data = JSON.parse(raw); } catch { return; } }
    const parsed = clientMessage.safeParse(data);
    if (!parsed.success) return;
    p.lastMsgAt = this.now;
    // a hidden tab reports "away": the figure sleeps, but the connection stays
    const away = parsed.data.t === "hb" && parsed.data.away === true;
    if (away !== p.idle) { if (away) this.doze(p); else { p.idle = p.pub.asleep = false; this.assignHost(); this.dirty = true; } }
    this.handle(p, parsed.data);
  }

  private handle(p: Player, m: ClientMessage) {
    switch (m.t) {
      case "in": return this.onInput(p, m);
      case "q":
        for (const [seq, mx, mz, yaw, pitch, b] of m.q) this.onInput(p, { t: "in", seq, mx, mz, yaw, pitch, run: (b & 1) > 0, jump: (b & 2) > 0, crouch: (b & 4) > 0 });
        return;
      case "hb": return this.opts.send(p.conn!, { t: "hb", at: m.at, now: this.now });
      case "ready": p.pub.ready = m.ready; break;
      case "look": p.pub.color = m.color; p.pub.helmet = m.helmet; p.pub.back = m.back; p.pub.pattern = m.pattern; break;
      case "name": { const n = clean(m.name, 16); if (n && this.st.phase === "lobby") p.pub.name = n; break; }
      case "start": this.onStart(p); break;
      case "again": if (this.st.phase === "result" && p.pub.host) this.toLobby(); break;
      case "bet": this.onBet(p, m.table, m.step, m.pick ?? 0); break;
      case "act": this.onAct(p, m.table, m.a); break;
      case "lever": this.onLever(p); break;
      case "buy": this.onBuy(p, m.item); break;
      case "shopDone": if (this.st.phase === "shop" && !this.st.levers.includes(p.id)) this.st.levers.push(p.id); break;
      case "use": this.onUse(p, m.slot, m.yaw, m.pitch); break;
      case "interact": this.onInteract(p, m.target); break;
      case "release": this.onRelease(p); break;
      case "throw": this.onThrow(p, m.yaw, m.pitch); break;
      case "push": this.onPush(p, m.yaw); break;
      case "emote": p.emote = m.emote; p.emoteUntil = this.now + 2.5; break;
      case "ping": this.broadcast({ t: "fx", fx: "ping", x: m.x, y: m.y, z: m.z, pid: p.id }); return;
      case "chat": { const text = clean(m.text, 200); if (text) this.broadcast({ t: "chat", from: p.pub.name, text }); return; }
      case "rtc": {
        const to = this.players.get(m.to);
        if (to?.conn) this.opts.send(to.conn, { t: "rtc", from: p.id, data: m.data });
        return;
      }
      case "voice": p.pub.voice = m.on; break;
    }
    this.dirty = true;
  }

  private onInput(p: Player, m: Extract<ClientMessage, { t: "in" }>) {
    if (p.budget < 1 || m.seq <= p.input.seq) return; // speed hack and replay protection
    p.budget -= 1;
    p.input = { seq: m.seq, mx: m.mx, mz: m.mz, yaw: m.yaw, run: m.run, jump: m.jump, crouch: m.crouch };
    p.yaw = m.yaw; p.pitch = m.pitch; p.lastInputAt = this.now;
    if (m.mx || m.mz || m.jump) p.emote = "";
    stepBody(this.level, p.body, p.input, this.mods(p), DT);
  }

  private mods(p: Player): MoveMods {
    return { water: this.water(), boots: p.bootsUntil > this.now, frozen: p.ragdollUntil > this.now, float: p.floatUntil > this.now };
  }

  water(): number {
    if (this.st.phase === "round") return waterLevel(this.st.timeLeft);
    if (this.st.phase === "payday") return 0.9;
    return -1;
  }

  // ───────────────────────── phases ─────────────────────────
  private blankState(): GameState {
    return {
      phase: "lobby", round: 0, money: 0, bill: 0, marks: 0, timeLeft: 0, now: this.now, seed: 0, lifebuoy: true, lockUntil: 0, happyUntil: 0,
      phaseUntil: 0, players: [], tables: [], chores: [], tasks: [], offers: [], levers: [], stats: { wagered: 0, won: 0, chores: 0 },
    };
  }

  private toLobby() {
    this.st = this.blankState();
    this.level = lobbyLevel();
    this.tables = [];
    this.ledger.reset();
    this.lifebuoyUsed = false;
    this.events = [];
    this.bellUntil.clear();
    this.props = [
      this.prop("ball", "ball", 0, 0.5, 0), this.prop("b1", "bottle", -3, 0.3, 2), this.prop("b2", "bottle", 3, 0.3, 2),
    ];
    for (const p of this.players.values()) {
      p.pub.ready = false; p.pub.items = []; p.pub.hat = true; p.carrying = ""; p.wonTables.clear(); p.police = p.hook = false;
      this.place(p, this.level.spawn);
    }
    this.dirty = true;
  }

  private prop(id: string, kind: string, x: number, y: number, z: number): Prop {
    return { id, kind, x, y, z, vx: 0, vy: 0, vz: 0, held: "" };
  }

  private place(p: Player, at: { x: number; y: number; z: number }) {
    const i = (p.order - 1) % 6;
    Object.assign(p.body, newBody(at.x + (i - 2.5) * 0.8, at.y, at.z));
    this.opts.send(p.conn ?? "", { t: "fx", fx: "teleport", x: p.body.x, y: p.body.y, z: p.body.z, pid: p.id });
  }

  private onStart(p: Player) {
    if (this.st.phase !== "lobby" || !p.pub.host) return;
    if (this.awakePlayers().some((x) => x !== p && !x.pub.ready)) { this.opts.send(p.conn!, { t: "note", n: { key: "err.notReady" }, kind: "bad" }); return; }
    this.st.seed = this.opts.seed ?? this.rng.int(0x7fffffff);
    this.level = buildLevel(this.st.seed);
    this.tables = this.newTables();
    for (const x of this.players.values()) this.place(x, this.level.spawn);
    this.briefing();
  }

  private briefing() {
    const st = this.st;
    st.phase = "briefing";
    st.round += 1;
    st.bill = billFor(st.round, Math.max(1, this.awake().length));
    st.timeLeft = TIMING.round;
    this.phaseUntil = this.now + TIMING.briefing;
    st.levers = []; st.offers = []; delete st.event; delete st.lastBill;
    this.book("", "advance", Math.round(st.bill * ADVANCE_RATIO));
    for (const t of this.tables) { baseReset(t); t.s.used = false; t.s.flooded = false; }
    st.chores = this.level.chores.map((c) => ({ id: c.id, kind: c.kind, readyAt: 0 }));
    const pool: TaskId[] = ["tables3", "deck2", "chores3", "allinbet", "bigwin", "items"];
    if (!this.players.size || [...this.players.values()].every((p) => !p.pub.items.length)) pool.splice(pool.indexOf("items"), 1);
    st.tasks = [0, 1].map(() => {
      const id = pool.splice(this.rng.int(pool.length), 1)[0];
      return { id, done: false, progress: 0, goal: id === "tables3" || id === "chores3" ? 3 : id === "items" ? 2 : 1 };
    });
    const ids: EventId[] = ["blackout", "leak", "seagull", "tilt", "happy"];
    this.events = [];
    const count = 1 + this.rng.int(2);
    for (let i = 0; i < count; i++) this.events.push({ at: TIMING.round - 40 - i * 130 - this.rng.int(90), id: ids.splice(this.rng.int(ids.length), 1)[0] });
    this.pumpUsed = false; this.itemsUsed = 0; this.taskTimer = 0;
    this.props = this.roundProps();
    for (const p of this.players.values()) { p.pub.hat = true; p.wonTables.clear(); p.carrying = ""; p.lastLoss = 0; }
    this.fx("bell");
  }

  private startRound() {
    this.st.phase = "round";
    this.fx("round_start");
    this.dirty = true;
  }

  private endRound() {
    const st = this.st;
    st.phase = "payday";
    st.levers = [];
    delete st.event;
    this.phaseUntil = this.now + TIMING.payday;
    this.payAt = 0;
    this.fx("payday");
  }

  private onLever(p: Player) {
    const st = this.st;
    if (st.phase !== "payday" && st.phase !== "finale") return;
    if (!st.levers.includes(p.id)) { st.levers.push(p.id); this.fx("lever", { pid: p.id }); }
  }

  private payBill() {
    const st = this.st;
    const amount = st.bill;
    if (this.ledger.money >= amount) {
      this.book("", "bill", -amount);
      st.marks += ITEMS.marksPerBill;
      st.lastBill = { paid: true, buoy: false, amount };
      this.fx("paid");
      if (st.round >= ROUNDS) return this.startFinale();
    } else if (!this.lifebuoyUsed) {
      this.book("", "lifebuoy", -this.ledger.money);
      this.lifebuoyUsed = true; st.lifebuoy = false;
      st.lastBill = { paid: false, buoy: true, amount };
      this.fx("lifebuoy");
      this.note("note.lifebuoy", {}, "bad");
      if (st.round >= ROUNDS) return this.end("saved");
    } else {
      st.lastBill = { paid: false, buoy: false, amount };
      this.fx("sink");
      return this.end("sunk");
    }
    st.phase = "shop";
    st.levers = [];
    this.phaseUntil = this.now + TIMING.shop;
    const pool = ITEM_IDS.slice();
    st.offers = Array.from({ length: ITEMS.shopOffers }, () => pool.splice(this.rng.int(pool.length), 1)[0]);
  }

  private startFinale() {
    const st = this.st;
    st.phase = "finale";
    st.levers = [];
    this.phaseUntil = this.now + TIMING.finale;
    this.payAt = 0;
    for (const p of this.players.values()) { this.drop(p); this.place(p, this.level.finaleSpawn); }
    this.fx("finale");
  }

  private resolveFinale(all: boolean) {
    const money = this.ledger.money;
    if (all && money > 0) {
      if (this.rng.float() < 0.5) { this.book("", "finale", money); return this.end("secret"); }
      this.book("", "finale", -money);
      return this.end("saved");
    }
    this.end(money > RICH_THRESHOLD ? "rich" : "saved");
  }

  private end(ending: GameState["ending"]) {
    this.st.phase = "result";
    this.st.ending = ending;
    // the crew lines up for the last picture; on a sinking ship everybody stays where they are
    if (ending !== "sunk") [...this.players.values()].sort((a, b) => a.order - b.order).forEach((p, i, all) => {
      const s = this.level.finaleSpawn;
      this.drop(p); Object.assign(p.body, newBody(s.x + (i - (all.length - 1) / 2) * 1.25, s.y, s.z));
    });
    this.fx(ending === "sunk" ? "sink" : "victory");
    this.dirty = true;
  }

  // ───────────────────────── money and tables ─────────────────────────
  private book(pid: string, reason: string, amount: number, id?: string): boolean {
    const ok = this.ledger.applyTransaction({ id: id ?? this.ledger.nextId(reason), pid, reason, amount });
    this.dirty = true;
    return ok;
  }

  private ctx(): GameCtx {
    return {
      now: this.now, rng: this.rng,
      awake: () => this.awake(),
      settle: (t, b, f) => this.settle(t, b, f),
      refund: (t, b) => { this.book(b.pid, "refund", b.amount, `refund:${t.id}:${b.pid}:${b.pick}:${t.startedAt || t.until}`); },
      note: (key, p, kind) => this.note(key, p, kind),
      fx: (fx, extra) => this.fx(fx, extra),
      name: (pid) => this.players.get(pid)?.pub.name ?? "?",
    };
  }

  private settle(t: TableState, bet: BetInfo, factor: number) {
    const st = this.st;
    const p = this.players.get(bet.pid);
    let payout = Math.floor(bet.amount * factor + 1e-6);
    if (payout > bet.amount) {
      if (st.happyGame === t.game && st.happyUntil > this.now) payout += Math.floor((payout - bet.amount) * EVENTS.happyBonus);
      if (p?.hook) { payout += Math.floor((payout - bet.amount) * ITEMS.hookBonus); p.hook = false; this.note("note.hook", { name: p.pub.name }, "good"); }
    } else if (payout < bet.amount && p?.police) {
      payout += Math.floor((bet.amount - payout) / 2); p.police = false;
      this.note("note.police", { name: p.pub.name }, "info");
    }
    if (payout > 0) this.book(bet.pid, t.game, payout, `pay:${t.id}:${bet.pid}:${bet.pick}:${t.startedAt}`);
    const name = p?.pub.name ?? "?";
    const net = payout - bet.amount;
    if (net > 0) {
      st.stats.won += net;
      this.note("note.won", { name, amount: net, game: t.game }, "good");
      if (p) {
        p.wonTables.add(t.id);
        this.task("tables3", new Set([...this.players.values()].flatMap((x) => [...x.wonTables])).size, true);
      }
      if (payout >= st.bill * 0.5) this.task("bigwin", 1);
      if ((bet as BetInfo & { all?: boolean }).all) this.task("allinbet", 1);
    } else if (net < 0) {
      if (p) p.lastLoss = -net;
      this.note("note.lost", { name, amount: -net, game: t.game }, "bad");
      this.fx("lose", { pid: bet.pid });
    }
  }

  private near(p: Player, x: number, y: number, z: number, r: number) {
    return this.opts.noRange || (Math.hypot(p.body.x - x, p.body.z - z) <= r && Math.abs(p.body.y - y) < 2.2);
  }

  private onBet(p: Player, tableId: string, step: (typeof BET_STEPS)[number], pick: number) {
    const st = this.st;
    const fail = (key: string) => this.opts.send(p.conn!, { t: "note", n: { key }, kind: "bad" });
    const t = this.tables.find((x) => x.s.id === tableId);
    const spot = this.level.tables.find((x) => x.game === tableId);
    if (!t || !spot) return;
    if (st.phase !== "round" || st.timeLeft <= 0) return fail("err.closed");
    if (t.s.flooded && !((this.bellUntil.get(t.s.id) ?? 0) > this.now)) return fail("err.flooded");
    if (!this.near(p, spot.x, spot.y, spot.z, 4.8)) return fail("err.tooFar");
    if (t.s.state !== "idle" && t.s.state !== "betting") return fail("err.busy");
    const mod = MODULES[t.s.game];
    if (t.s.state === "betting" && mod.window === 0) return fail("err.busy");
    let amount = betAmount(step, this.ledger.money);
    if (st.lockUntil > this.now) amount = Math.min(amount, Math.floor(this.ledger.money * ITEMS.lockRatio));
    if (this.ledger.money <= 0) return fail("err.empty");
    if (amount <= 0 || amount > this.ledger.money) return fail("err.notEnough");
    const error = mod.placeBet(t, p.id, pick, this.ctx());
    if (error) return fail(error);
    const bet: BetInfo & { all?: boolean } = { pid: p.id, amount, pick };
    if (step === "all") bet.all = true;
    const id = `bet:${t.s.id}:${p.id}:${pick}:${this.ledger.nextId("b")}`;
    if (!this.book(p.id, t.s.game, -amount, id)) return fail("err.empty");
    t.s.bets.push(bet);
    st.stats.wagered += amount;
    p.emote = "";
    this.note(step === "all" ? "note.betAll" : "note.bet", { name: p.pub.name, amount, game: t.s.game, pick }, "info");
    this.fx("chips", { pid: p.id });
    if (t.s.state === "idle") {
      if (mod.window > 0) { t.s.state = "betting"; t.s.until = this.now + mod.window; t.s.startedAt = this.now; }
      else mod.start(t, this.ctx());
    }
    this.dirty = true;
  }

  private onAct(p: Player, tableId: string, a: string) {
    const t = this.tables.find((x) => x.s.id === tableId);
    if (!t || (this.st.phase !== "round")) return;
    MODULES[t.s.game].onAction(t, p.id, a, this.ctx());
  }

  private updateTables() {
    const ctx = this.ctx();
    for (const t of this.tables) {
      const mod = MODULES[t.s.game];
      if (t.s.state === "betting" && this.now >= t.s.until) { mod.start(t, ctx); this.dirty = true; }
      else if (t.s.state === "running") {
        const before = t.s.state;
        mod.update(t, ctx);
        if (before !== (t.s.state as string)) this.dirty = true;
      } else if (t.s.state === "show" && this.now >= t.s.until) { mod.reset(t); this.dirty = true; }
      const spot = this.level.tables.find((x) => x.game === t.s.game)!;
      const flooded = spot.deck === 0 && this.water() > 1.4 && !((this.bellUntil.get(t.s.id) ?? 0) > this.now);
      if (flooded !== t.s.flooded) { t.s.flooded = flooded; this.dirty = true; }
    }
  }

  // ───────────────────────── chores, props, items ─────────────────────────
  private onInteract(p: Player, target: string) {
    if (p.ragdollUntil > this.now) return;
    if (target === "horn" && this.st.phase === "lobby") { this.fx("horn", { pid: p.id }); return; }
    const [kind, id] = target.split(":");
    if (kind === "prop") {
      const o = this.props.find((x) => x.id === id);
      if (!o || o.held || p.carrying || !this.near(p, o.x, o.y - 0.3, o.z, 2.2)) return;
      o.held = p.id; p.carrying = o.id; this.fx("pickup", { pid: p.id });
    } else if (kind === "chore" && this.st.phase === "round") {
      const c = this.st.chores.find((x) => x.id === id);
      const spot = this.level.chores.find((x) => x.id === id);
      if (!c || !spot || c.by || c.readyAt > this.now || !this.near(p, spot.x, spot.y, spot.z, 2.4)) return;
      if (this.st.chores.some((x) => x.by === p.id)) return;
      c.by = p.id; c.until = this.now + CHORE_SECONDS[c.kind];
      this.fx("chore_start", { pid: p.id });
    }
  }

  private onRelease(p: Player) {
    for (const c of this.st.chores) if (c.by === p.id) { delete c.by; delete c.until; }
  }

  private updateChores() {
    const st = this.st;
    for (const c of st.chores) {
      if (!c.by) continue;
      const p = this.players.get(c.by);
      const spot = this.level.chores.find((x) => x.id === c.id)!;
      if (!p || p.conn === null || !this.near(p, spot.x, spot.y, spot.z, 2.8)) { delete c.by; delete c.until; this.dirty = true; continue; }
      if (this.now < c.until!) continue;
      const leakEvent = c.id === "event_leak";
      const pay = Math.max(CHORE_MIN_PAY, Math.round(st.bill * CHORE_PAY_RATIO)) * (leakEvent ? 2 : 1);
      this.book(c.by, "chore", pay);
      st.stats.chores += 1;
      this.note("note.chore", { name: p.pub.name, amount: pay, chore: c.kind }, "good");
      this.fx("coin", { pid: p.id });
      delete c.by; delete c.until;
      if (leakEvent) { st.chores = st.chores.filter((x) => x !== c); if (st.event?.id === "leak") delete st.event; }
      else c.readyAt = this.now + CHORE_COOLDOWN;
      this.task("chores3", st.tasks.find((t) => t.id === "chores3")?.progress! + 1, true);
    }
  }

  private task(id: TaskId, progress: number, absolute = false) {
    const t = this.st.tasks.find((x) => x.id === id);
    if (!t || t.done) return;
    t.progress = Math.min(t.goal, absolute ? progress : t.progress + progress);
    if (t.progress >= t.goal) {
      t.done = true; this.st.marks += ITEMS.marksPerTask;
      this.note("note.task", { task: id }, "good");
      this.fx("task");
    }
    this.dirty = true;
  }

  private drop(p: Player) {
    const o = this.props.find((x) => x.id === p.carrying);
    if (o) o.held = "";
    p.carrying = "";
    for (const c of this.st?.chores ?? []) if (c.by === p.id) { delete c.by; delete c.until; }
  }

  private onThrow(p: Player, yaw: number, pitch: number) {
    const o = this.props.find((x) => x.id === p.carrying);
    if (!o) return;
    const speed = 9;
    o.held = ""; p.carrying = "";
    o.vx = -Math.sin(yaw) * Math.cos(pitch) * speed; o.vz = -Math.cos(yaw) * Math.cos(pitch) * speed; o.vy = Math.sin(pitch) * speed + 2;
    this.fx("throw", { pid: p.id });
  }

  private onPush(p: Player, yaw: number) {
    if (p.ragdollUntil > this.now) return;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    for (const q of this.players.values()) {
      if (q === p) continue;
      const dx = q.body.x - p.body.x, dz = q.body.z - p.body.z, d = Math.hypot(dx, dz);
      if (d > 1.7 || Math.abs(q.body.y - p.body.y) > 1.2 || (dx * fx + dz * fz) / (d || 1) < 0.4) continue;
      this.knock(q, fx * 7, 2.5, fz * 7, p.input.run && this.rng.float() < 0.6);
      this.fx("push", { pid: q.id });
      return;
    }
  }

  /** Impulse on a player; a hard hit makes them tumble. The client is told so its prediction follows. */
  private knock(p: Player, vx: number, vy: number, vz: number, tumble: boolean) {
    p.body.vx = vx; p.body.vy = vy; p.body.vz = vz; p.body.grounded = false;
    if (tumble) { p.ragdollUntil = this.now + PLAYER.ragdoll; this.drop(p); this.fx("tumble", { pid: p.id }); }
  }

  private onBuy(p: Player, item: ItemId) {
    const st = this.st;
    const price = ITEM_PRICES[item];
    if (st.phase !== "shop" || !st.offers.includes(item) || p.pub.items.length >= ITEMS.slots || st.marks < price) return;
    st.marks -= price;
    p.pub.items.push(item);
    this.fx("buy", { pid: p.id });
    this.note("note.bought", { name: p.pub.name, item }, "info");
  }

  private aimTarget(p: Player, yaw: number, range: number): Player | undefined {
    let best: Player | undefined, score = 0.8;
    for (const q of this.players.values()) {
      if (q === p) continue;
      const dx = q.body.x - p.body.x, dz = q.body.z - p.body.z, d = Math.hypot(dx, dz);
      if (d > range) continue;
      const dot = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (d || 1);
      if (dot > score) { score = dot; best = q; }
    }
    return best;
  }

  private onUse(p: Player, slot: number, yaw: number, _pitch: number) {
    const st = this.st;
    const item = p.pub.items[slot];
    if (!item || (st.phase !== "round" && st.phase !== "briefing") || p.ragdollUntil > this.now) return;
    const fail = (key: string) => this.opts.send(p.conn!, { t: "note", n: { key }, kind: "bad" });
    switch (item) {
      case "grate": {
        const back = Math.min(p.lastLoss, Math.floor(st.bill * ITEMS.grateMaxRatio));
        if (back <= 0) return fail("err.noLoss");
        this.book(p.id, "grate", back); p.lastLoss = 0;
        this.note("note.grate", { name: p.pub.name, amount: back }, "good");
        break;
      }
      case "pump":
        if (this.pumpUsed || st.phase !== "round") return fail("err.oncePerRound");
        this.pumpUsed = true; st.timeLeft += ITEMS.pumpSeconds;
        break;
      case "police": if (p.police) return fail("err.active"); p.police = true; break;
      case "hook": if (p.hook) return fail("err.active"); p.hook = true; break;
      case "lock": st.lockUntil = this.now + ITEMS.lockSeconds; break;
      case "whistle": this.broadcast({ t: "fx", fx: "ping", x: p.body.x, y: p.body.y + 2, z: p.body.z, pid: p.id }); break;
      case "megaphone": p.megaUntil = this.now + ITEMS.megaphoneSeconds; break;
      case "glove": {
        const q = this.aimTarget(p, yaw, ITEMS.gloveRange);
        if (q) {
          const dx = p.body.x - q.body.x, dz = p.body.z - q.body.z, d = Math.hypot(dx, dz) || 1;
          this.knock(q, (dx / d) * 11, 4, (dz / d) * 11, false);
        } else {
          const o = this.props.find((x) => !x.held && Math.hypot(x.x - p.body.x, x.z - p.body.z) < ITEMS.gloveRange && Math.abs(x.y - p.body.y) < 2);
          if (!o || p.carrying) return fail("err.noTarget");
          o.held = p.id; p.carrying = o.id;
        }
        break;
      }
      case "boots": p.bootsUntil = this.now + ITEMS.bootsSeconds; break;
      case "bell": {
        const spot = this.level.tables.find((t) => t.deck === 0 && this.near(p, t.x, t.y, t.z, 6));
        if (!spot) return fail("err.noTable");
        this.bellUntil.set(spot.game, this.now + ITEMS.bellSeconds);
        break;
      }
      case "bubble": {
        const q = this.aimTarget(p, yaw, 8);
        if (!q) return fail("err.noTarget");
        q.floatUntil = this.now + ITEMS.bubbleSeconds;
        this.fx("bubble", { pid: q.id });
        break;
      }
      case "hat": this.note("note.announce", { name: p.pub.name }, "info"); this.fx("salute"); break;
    }
    p.pub.items.splice(slot, 1);
    this.itemsUsed += 1;
    this.task("items", this.itemsUsed, true);
    this.note("note.used", { name: p.pub.name, item }, "info");
    this.fx("item", { pid: p.id });
    this.dirty = true;
  }

  private startEvent(id: EventId) {
    const st = this.st;
    st.event = { id, until: this.now + EVENTS[id] };
    if (id === "leak") {
      const deck = this.water() > 1.4 ? 1 : this.rng.int(2);
      const spot = { id: "event_leak", kind: "leak" as ChoreId, x: (this.rng.int(3) - 1) * 15, y: deck * DECK_HEIGHT, z: HULL_Z, deck };
      this.level.chores = this.level.chores.filter((c) => c.id !== "event_leak").concat(spot);
      st.chores = st.chores.filter((c) => c.id !== "event_leak").concat({ id: spot.id, kind: "leak", readyAt: 0, at: [spot.x, spot.y, spot.z] });
      this.broadcast({ t: "fx", fx: "leak_at", x: spot.x, y: spot.y, z: spot.z });
    }
    if (id === "seagull") for (const p of this.players.values()) p.pub.hat = false;
    if (id === "happy") {
      const t = this.level.tables.filter((x) => x.deck > 0);
      st.happyGame = t[this.rng.int(t.length)].game; st.happyUntil = st.event.until;
    }
    this.note(`event.${id}`, id === "happy" ? { game: st.happyGame! } : {}, "info");
    this.fx(`event_${id}`);
    if (id === "tilt") for (const o of this.props) { o.vx += 2.5; o.vy += 1; }
    this.dirty = true;
  }

  private updateProps() {
    const water = this.water();
    for (const o of this.props) {
      if (o.held) {
        const p = this.players.get(o.held)!;
        o.x = p.body.x - Math.sin(p.yaw) * 0.8; o.z = p.body.z - Math.cos(p.yaw) * 0.8; o.y = p.body.y + 1.0;
        o.vx = o.vy = o.vz = 0;
        continue;
      }
      const floating = water > o.y - 0.1;
      if (floating) { o.vy += (water - o.y) * 12 * DT; o.vy *= 0.92; o.vx *= 0.98; o.vz *= 0.98; }
      o.vy -= (floating ? 2 : 14) * DT;
      const speed = Math.hypot(o.vx, o.vz);
      if (speed > 5.5) for (const q of this.players.values()) {
        if (Math.hypot(q.body.x - o.x, q.body.z - o.z) < 0.6 && o.y - q.body.y > 0 && o.y - q.body.y < 1.8 && q.carrying !== o.id && q.ragdollUntil < this.now - 1) {
          if (Math.hypot(q.body.x - o.x, q.body.z - o.z) < 0.55 && this.thrownAway(o, q)) {
            this.knock(q, o.vx * 0.5, 3, o.vz * 0.5, true); o.vx *= -0.3; o.vz *= -0.3; this.fx("bonk", { pid: q.id });
          }
        }
      }
      const nx = o.x + o.vx * DT, nz = o.z + o.vz * DT;
      if (this.level.walls.some((w) => nx > w.x0 - 0.2 && nx < w.x1 + 0.2 && nz > w.z0 - 0.2 && nz < w.z1 + 0.2 && o.y > w.y0 && o.y < w.y1)) { o.vx *= -0.5; o.vz *= -0.5; }
      else { o.x = nx; o.z = nz; }
      const prevY = o.y;
      o.y += o.vy * DT;
      let floor = -0.2;
      for (const pl of this.level.platforms) if (o.x >= pl.x0 && o.x <= pl.x1 && o.z >= pl.z0 && o.z <= pl.z1 && pl.y <= prevY && pl.y > floor) floor = pl.y;
      if (o.y < floor + 0.2) { o.y = floor + 0.2; o.vy = Math.abs(o.vy) > 2 ? -o.vy * 0.45 : 0; o.vx *= 0.9; o.vz *= 0.9; }
      // walking into the ball kicks it
      if (o.kind === "ball") for (const q of this.players.values()) {
        const dx = o.x - q.body.x, dz = o.z - q.body.z, d = Math.hypot(dx, dz);
        if (d < 0.65 && Math.abs(o.y - q.body.y) < 1.2) { o.vx = (dx / (d || 1)) * 4.5; o.vz = (dz / (d || 1)) * 4.5; o.vy = 2.5; }
      }
    }
  }
  private thrownAway(o: Prop, q: Player) { return (q.body.x - o.x) * o.vx + (q.body.z - o.z) * o.vz > 0; }

  // ───────────────────────── tick ─────────────────────────
  tick(dt = DT) {
    this.now += dt;
    const st = this.st;
    for (const p of this.players.values()) {
      p.budget = Math.min(45, p.budget + dt * 36);
      p.msgBudget = Math.min(90, p.msgBudget + dt * 60);
      if (p.conn !== null && !p.idle && this.now - p.lastMsgAt > IDLE_AFTER) {
        this.doze(p);
      }
      if (p.conn !== null && this.now - p.lastMsgAt > DEAD_AFTER) this.leave(p.conn);
      if (p.conn === null && this.now - p.goneAt > TIMING.reconnect) {
        this.players.delete(p.id); this.assignHost(); this.dirty = true;
        continue;
      }
      // Somebody who walks keeps sending. A gap then only means a late packet: wait for it instead of braking,
      // otherwise their screen would have to be corrected afterwards.
      const i = p.input, moving = i.mx !== 0 || i.mz !== 0 || i.run || i.jump || i.crouch || Math.abs(p.body.vx) + Math.abs(p.body.vz) > 0.1 || !p.body.grounded;
      if (this.now - p.lastInputAt > (moving && p.conn !== null ? 0.6 : 0.15)) stepBody(this.level, p.body, { ...p.input, mx: 0, mz: 0, run: false, jump: false, crouch: false }, this.mods(p), dt);
      if (p.emote && this.now > p.emoteUntil) p.emote = "";
    }
    const awake = this.awake();
    const allIn = (list: string[]) => awake.length > 0 && awake.every((id) => list.includes(id));

    if (awake.length > 0) {
      if (st.phase === "briefing" && this.now >= this.phaseUntil) this.startRound();
      else if (st.phase === "round") this.tickRound(dt);
      else if (st.phase === "payday") {
        if (allIn(st.levers) && !this.payAt) this.payAt = this.now + 1.5;
        if ((this.payAt && this.now >= this.payAt) || this.now >= this.phaseUntil) this.payBill();
      } else if (st.phase === "shop" && (this.now >= this.phaseUntil || allIn(st.levers))) this.briefing();
      else if (st.phase === "finale") {
        if (this.payAt) { if (this.now >= this.payAt) this.resolveFinale(true); }
        else if (allIn(st.levers)) { this.payAt = this.now + 4; this.fx("allin_wave"); this.dirty = true; }
        else if (this.now >= this.phaseUntil) this.resolveFinale(false);
      }
    } else if (this.phaseUntil) this.phaseUntil += dt; // nobody there: freeze the clock
    this.updateProps();

    if (this.dirty || this.now - this.stateAt > 0.5) this.sendState();
    if (this.now - this.posAt >= 1 / SNAPSHOT_HZ - 0.001) this.sendPositions();
  }

  private tickRound(dt: number) {
    const st = this.st;
    if (st.timeLeft > 0) {
      const before = st.timeLeft;
      st.timeLeft = Math.max(0, st.timeLeft - dt);
      for (const mark of [240, 120]) if (before > mark && st.timeLeft <= mark) { this.fx(mark === 240 ? "flood1" : "flood2"); this.note(mark === 240 ? "note.flood1" : "note.flood2", {}, "bad"); }
      if (before > 10 && st.timeLeft <= 10) this.fx("countdown");
      const ev = this.events.find((e) => st.timeLeft <= e.at);
      if (ev) { this.events.splice(this.events.indexOf(ev), 1); this.startEvent(ev.id); }
      if (st.timeLeft === 0) { this.overtimeUntil = this.now + 40; this.note("note.lastGames", {}, "info"); }
    }
    if (st.event && this.now >= st.event.until) {
      if (st.event.id === "leak") {
        st.chores = st.chores.filter((c) => c.id !== "event_leak");
        this.level.chores = this.level.chores.filter((c) => c.id !== "event_leak");
        st.timeLeft = Math.max(1, st.timeLeft - 15);
        this.note("note.leakFailed", {}, "bad");
      }
      delete st.event; this.dirty = true;
    }
    this.updateTables();
    this.updateChores();
    const deck2 = this.awakePlayers();
    if (deck2.every((p) => p.body.y > 2.6 && p.body.y < 4.2)) { this.taskTimer += dt; if (this.taskTimer > 5 && st.timeLeft < TIMING.round - 20) this.task("deck2", 1); }
    else this.taskTimer = 0;
    if (st.timeLeft === 0 && (this.tables.every((t) => t.s.state === "idle") || this.now > this.overtimeUntil)) this.endRound();
  }

  // ───────────────────────── output ─────────────────────────
  private snapshotState(): GameState {
    const st = this.st;
    st.money = this.ledger.money;
    st.now = this.now;
    st.phaseUntil = this.phaseUntil;
    st.players = [...this.players.values()].map((p) => p.pub);
    st.tables = this.tables.map((t) => t.s);
    return st;
  }
  private sendState(only?: string) {
    const msg: ServerMessage = { t: "state", s: this.snapshotState() };
    if (only) return this.opts.send(only, msg);
    this.broadcast(msg);
    this.dirty = false;
    this.stateAt = this.now;
  }
  private sendPositions() {
    this.posAt = this.now;
    const r = (v: number) => Math.round(v * 100) / 100;
    const rows: PosRow[] = [];
    for (const p of this.players.values()) {
      const b = p.body;
      const flags = (b.grounded ? FLAG.grounded : 0) | (b.swimming ? FLAG.swimming : 0) | (b.crouching ? FLAG.crouching : 0) |
        (p.ragdollUntil > this.now ? FLAG.ragdoll : 0) | (p.carrying ? FLAG.carrying : 0) | (p.pub.asleep ? FLAG.asleep : 0) |
        (p.floatUntil > this.now ? FLAG.float : 0) | (p.bootsUntil > this.now ? FLAG.boots : 0) | (p.megaUntil > this.now ? FLAG.talking : 0);
      rows.push([p.id, r(b.x), r(b.y), r(b.z), r(p.yaw), r(p.pitch), flags, p.emote, p.input.seq, r(b.vx), r(b.vy), r(b.vz)]);
    }
    const props: PropRow[] = this.props.map((o) => [o.id, o.kind, r(o.x), r(o.y), r(o.z), o.held]);
    this.broadcast({ t: "pos", now: Math.round(this.now * 1000) / 1000, water: r(this.water()), p: rows, o: props });
  }
  private broadcast(msg: ServerMessage) { for (const p of this.players.values()) if (p.conn !== null) this.opts.send(p.conn, msg); }
  private note(key: string, p?: Note["p"], kind: "good" | "bad" | "info" = "info") { this.broadcast({ t: "note", n: { key, p }, kind }); }
  private fx(fx: string, extra?: { pid?: string; n?: number }) { this.broadcast({ t: "fx", fx, ...extra }); }
}
