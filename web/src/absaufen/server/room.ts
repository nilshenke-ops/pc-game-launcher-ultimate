// The authoritative game. Transport-free: the Cloudflare Durable Object (website), the Node server
// (local, Docker) and the page itself (playing alone) feed it messages and ticks and deliver what it sends.
import { aboard } from "../shared/vehicles";
import { riskOf, plainBill, nice,
  EMOTE_TIME, isDuet, PLAYER, type DuetId, MARKS, MAX_PLAYERS, RICH_RATIO, ROUNDS, RULE_CHOICES, RULES, SNAPSHOT_HZ, MAP_SIGHT, TIDE, TOUR, listing, TIMING, advanceFor, firstBill, nextBill, paidMarks, sectionOf, surplusMarks,
  type EventId, type GameId, type ItemId, type Rules, type TaskId, EVENT_IDS, EVENTS, ITEM_IDS, MAX_MONEY } from "../shared/balance";
import { buildLevel } from "../shared/halls";
import { GROTTO, FINALE_Y, CANS, HARBOUR, harbourLevel, lobbyLevel, makeBeds } from "../shared/level";
import { carriedAlong, floodAt, newBody, stepBody } from "../shared/movement";
import { clientMessage, FLAG, type ClientMessage, type GameState, type PlayerState, type PosRow, type ErrorCode, type ServerMessage, lookOf } from "../shared/protocol";
import { baseReset } from "./games/types";
import { clean, DT, type Player, type RoomOptions } from "./base";
import { crazyOf } from "../shared/spice";
import { RoomSpice, type SpiceSave } from "./spice";

const IDLE_AFTER = 20, DEAD_AFTER = 90; // seconds without any message

interface SavedPlayer { gameWins?: Partial<Record<GameId, number>>; id: string; token: string; device?: string; order: number; pub: PlayerState; at: [number, number, number]; police: boolean; hook: boolean; free: boolean; won: string[]; held?: ItemId }
/** Everything needed to continue a run after a restart of the server or days later. */
export interface RoomSave {
  v: 2; now: number; money: number; /** every digit, once the till is bigger than a safe whole number */ bank?: string; order: number; st: Omit<GameState, "tables" | "players">; used: string[]; boosts: Record<string, number>; logs: Record<string, number[]>;
  phaseUntil: number; elapsed: number; events: { at: number; id: EventId }[]; itemsUsed: number; bells: [string, number][]; players: SavedPlayer[]; absent: SavedPlayer[];
  things: { item: ItemId; at: [number, number, number] }[]; seen: string[]; errands?: string[]; taskMarks: number; payAt: number;
  /** who founded the trip and keeps it */ owner: string; banned: string[]; tideTo: number; spice?: SpiceSave;
}

export class GameRoomCore extends RoomSpice {
  private stateAt = 0;
  private posAt = 0;
  private overtimeUntil = 0;
  private taskTimer = 0;
  private payAt = 0;
  /** People who have been away for more than a minute; their pockets wait for them. */
  private absent = new Map<string, SavedPlayer>();
  /** Token of the person who founded the trip: the saved trip belongs to them, whoever is captain. */
  private owner = "";
  /** nobody can make the server write more often than this */ private saveAt = 0;
  /** Tokens and browsers of people who were sent off. */
  private banned = new Set<string>();

  constructor(opts: RoomOptions) { super(opts); this.toLobby(); }

  // ───────────────────────── saving ─────────────────────────
  /** Is there a run worth keeping? */
  get running() { return !this.st.rules.play && this.st.phase !== "lobby" && this.st.phase !== "result" && this.st.phase !== "sinking"; }
  /** Changes whenever a copy of the trip would be missed. */
  get worth() { const s = this.st; return [s.phase, s.round, s.money, s.marks, s.players.map((p) => p.id + p.items + p.off).join(), s.orders.length].join("|"); }
  private savePlayer(p: Player): SavedPlayer {
    return { gameWins: p.gameWins, id: p.id, token: p.token, device: p.device, order: p.order, pub: { ...p.pub, carriedBy: undefined, pulledBy: undefined, bare: undefined }, at: [p.body.x, p.body.y, p.body.z], police: p.police, hook: p.hook, free: p.free, won: [...p.wonTables], held: this.heldItem(p)?.item };
  }
  private bankOf(all: bigint): { bank?: string } { return all > BigInt(MAX_MONEY) ? { bank: String(all) } : {}; }
  /** Open bets are handed back: their games cannot be continued elsewhere. */
  save(): RoomSave {
    const { tables: _t, players: _p, ...st } = this.snapshotState();
    return {
      v: 2, now: this.now, money: Math.min(MAX_MONEY, this.ledger.money + this.openStakes()), ...this.bankOf(this.ledger.exact + BigInt(this.openStakes())), order: this.order, st, used: this.tables.filter((t) => t.s.used).map((t) => t.s.id),
      boosts: Object.fromEntries(this.tables.filter((t) => t.s.boosts).map((t) => [t.s.id, t.s.boosts])), logs: Object.fromEntries(this.tables.filter((t) => t.s.log).map((t) => [t.s.id, t.s.log!])),
      phaseUntil: this.phaseUntil, elapsed: this.elapsed, events: this.events, itemsUsed: this.itemsUsed, bells: [...this.bellUntil],
      players: [...this.players.values()].filter((p) => !p.pub.bot).map((p) => this.savePlayer(p)), absent: [...this.absent.values()],
      things: this.props.filter((o) => o.item && !o.held).map((o) => ({ item: o.item!, at: [o.x, o.y, o.z] })), seen: this.questsSeen, errands: this.errandsSeen, taskMarks: this.taskMarks, payAt: this.payAt,
      owner: this.owner, banned: [...this.banned], tideTo: this.tideTo, spice: this.spiceSave(),
    };
  }
  /** Everybody is asleep at first; the clock stands still until the first one is back. */
  static restore(opts: RoomOptions, s: RoomSave): GameRoomCore | null {
    if (s?.v !== 2 || !s.players) return null;
    const r = new GameRoomCore(opts);
    r.now = s.now; r.order = s.order;
    delete (s.st as Partial<GameState>).bank; r.st = { ...s.st, found: s.st.found ?? [], robbed: [], tables: [], players: [] };
    { const all = /^\d{1,400}$/.test(s.bank ?? "") ? BigInt(s.bank!) : BigInt(Math.max(0, s.money)); if (all > 0n) r.ledger.applyTransaction({ id: "restore#1", pid: "", reason: "restore", amount: all }); }
    const phase = r.st.phase, section = sectionOf(r.st.round);
    if (phase === "harbour") { r.level = harbourLevel(section); r.props = r.harbourProps(); }
    else if (phase !== "lobby") {
      r.level = buildLevel(r.st.seed, section);
      r.tables = r.newTables();
      for (const t of r.tables) { t.s.used = s.used.includes(t.s.id); t.s.boosts = s.boosts[t.s.id] ?? 0; t.s.limit = r.limitOf(t); if (s.logs[t.s.id]) t.s.log = s.logs[t.s.id]; }
      r.props = r.roundProps(); r.settleLift(); r.settleChores(); if (r.st.event?.id === "stowaway") r.hideStow();
    }
    r.phaseUntil = s.phaseUntil; r.elapsed = s.elapsed; r.events = s.events; r.itemsUsed = s.itemsUsed; r.bellUntil = new Map(s.bells); r.questsSeen = s.seen; r.errandsSeen = s.errands ?? []; if (r.st.errand?.state === "run") r.st.errand.state = "failed"; if (phase === "harbour" && (!r.st.errand?.offers || !r.st.wares)) r.newErrands(); /* the parcel did not survive the pause */ r.taskMarks = s.taskMarks; r.payAt = s.payAt; r.owner = s.owner ?? ""; r.banned = new Set(s.banned ?? []); r.tideTo = s.tideTo ?? s.st.timeLeft; r.st.rules = cleanRules(r.st.rules); r.spiceLoad(s.spice);
    r.stateAt = r.posAt = r.now;
    for (const o of s.things) r.itemProp(o.item, ...o.at);
    for (const p of s.players) r.revive(p, null);
    for (const p of s.absent) r.absent.set(p.token, p);
    return r;
  }
  private revive(s: SavedPlayer, conn: string | null): Player {
    const p: Player = {
      ...this.blankPlayer(s.id, s.token, s.order, s.device), conn, pub: { ...s.pub, ...lookOf(s.pub), asleep: conn === null, voice: false }, body: newBody(...s.at), goneAt: this.now,
      police: s.police, hook: s.hook, free: s.free, wonTables: new Set(s.won), gameWins: { ...s.gameWins },
    };
    delete p.pub.carriedBy;
    this.players.set(p.id, p);
    if (s.held) this.take(p, this.itemProp(s.held, ...s.at));
    return p;
  }
  protected blankPlayer(id: string, token: string, order: number, device = ""): Omit<Player, "pub" | "body"> {
    return {
      id, token, order, device, conn: null, yaw: 0, pitch: 0, input: { seq: 0, mx: 0, mz: 0, yaw: 0, run: false, jump: false, crouch: false },
      lastInputAt: 0, budget: 30, msgBudget: 60, lastMsgAt: this.now, idle: false, ragdollUntil: 0, breath: 0, safeUntil: 0, carriedSince: 0, pulledSince: 0, wriggles: 0, jumped: false, thrownBy: "", floatUntil: 0, bootsUntil: 0, megaUntil: 0,
      emote: "", emoteUntil: 0, duetUntil: 0, carrying: "", goneAt: 0, lastLoss: 0, lastWin: 0, police: false, hook: false, free: false, fizzUntil: 0, cameraUntil: 0, singHit: -9, ratAt: 0,
      carriedBy: [], robbed: 0, life: 0, lifeKnown: false, wonTables: new Set(), gameWins: {}, usedAt: { police: -1, hook: -1, camera: -1, fizz: -1 }, askedAt: 0,
    };
  }
  private harbourProps() { return [this.prop("ball", 4.6, 0.5, 11, "ball"), this.prop("ball", 7.6, 0.5, 12, "ball2"), this.prop("bottle", -12.6, 0.3, 3, "b1"), this.prop("crate", 12.6, 0.4, 10, "c1"), this.prop("squeaky", 5.6, 0.5, 10, "sq1"),
    this.prop("ball", HARBOUR.cans.x + 1.6, 0.5, HARBOUR.cans.z - 0.5, "ball3"), this.prop("ball", HARBOUR.cans.x + 1.9, 0.5, HARBOUR.cans.z + 0.6, "ball4"), ...CANS.map((c, i) => this.prop("can", c.x, c.y, c.z, `can${i}`))]; }

  // ───────────────────────── connections ─────────────────────────
  get isEmpty() { return this.crew === 0; }
  get connectedCount() { return this.awake().length; }
  get state(): GameState { return this.snapshotState(); }
  playerByConn(conn: string) { for (const p of this.players.values()) if (p.conn === conn) return p; return undefined; }
  player(id: string) { return this.players.get(id); }

  /** Does this ticket belong to somebody of this trip? */
  knows(token: string) { return !!token && (this.absent.has(token) || [...this.players.values()].some((p) => p.token === token)); }

  join(conn: string, name: string, token?: string, device = ""): string | null {
    const no = (code: ErrorCode) => { this.opts.send(conn, { t: "error", code }); return null; };
    if ((token && this.banned.has(token)) || (device && this.banned.has(device))) return no("kicked");
    let p = token ? [...this.players.values()].find((x) => x.token === token) : undefined;
    const waiting = token ? this.absent.get(token) : undefined;
    if (p) {
      p.conn = conn; p.goneAt = 0; p.pub.asleep = p.idle = false; p.lastMsgAt = this.now;
      p.input.seq = 0; // a new connection counts its input steps from zero again
      this.note("note.back", { name: p.pub.name }, "info");
    } else {
      if (this.st.locked && !waiting) return no("locked");
      if (this.crew >= MAX_PLAYERS) return no("full");
      if (waiting) {
        this.absent.delete(waiting.token);
        p = this.revive(waiting, conn); this.place(p, this.level.spawn);
        this.note("note.back", { name: p.pub.name }, "info");
      } else {
        const id = `p${++this.order}`, color = (this.order - 1) % 8;
        p = {
          ...this.blankPlayer(id, this.token(), this.order, device), conn,
          pub: { id, name: clean(name, 16) || `Gast ${this.order}`, host: false, ready: false, asleep: false, items: [], voice: false, hat: true, ...lookOf({ color, helmet: color, back: color, pattern: color % 6 }), off: [], mild: false, pets: [], armed: [] },
          body: newBody(this.level.spawn.x + this.gap(), this.level.spawn.y, this.level.spawn.z),
        };
        this.players.set(id, p);
        this.note("note.joined", { name: p.pub.name }, "info");
      }
    }
    p.device = device || p.device;
    this.assignHost();
    this.opts.send(conn, { t: "welcome", you: p.id, token: p.token, code: this.code });
    this.dirty = true;
    this.sendState(conn); this.sendMine(p);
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
    const list = [...this.players.values()].filter((p) => !p.pub.bot).sort((a, b) => a.order - b.order);
    const here = (p: Player) => p.conn !== null && !p.idle;
    const next = list.find((p) => p.pub.host && here(p)) ?? list.find(here) ?? list[0];
    const before = list.find((p) => p.pub.host);
    for (const p of list) p.pub.host = p === next;
    if (before && next && before !== next && here(next)) this.note("note.captain", { name: next.pub.name }, "info");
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

  /** High five, hug and rock-paper-scissors start when two people close to each other offer the same. */
  private duet(p: Player, kind: DuetId) {
    let best: Player | null = null, near: number = EMOTE_TIME.near;
    for (const q of this.players.values()) {
      const d = Math.hypot(q.body.x - p.body.x, q.body.z - p.body.z);
      if (q !== p && q.emote === kind && q.emoteUntil > this.now && q.duetUntil <= this.now && !q.pub.asleep && Math.abs(q.body.y - p.body.y) < 1 && d <= near) { best = q; near = d; }
    }
    if (!best) return;
    for (const q of [p, best]) { q.emoteUntil = q.duetUntil = this.now + EMOTE_TIME.both; }
    this.fx(`duet_${kind}`, { pid: best.id, to: p.id, ...(kind === "rps" ? { pair: [this.rng.int(3), this.rng.int(3)] } : {}) });
  }
  private handle(p: Player, m: ClientMessage) {
    const st = this.st;
    switch (m.t) {
      case "in": return this.onInput(p, m);
      case "q":
        for (const [seq, mx, mz, yaw, pitch, b, at] of m.q) this.onInput(p, { t: "in", seq, mx, mz, yaw, pitch, at, run: (b & 1) > 0, jump: (b & 2) > 0, crouch: (b & 4) > 0 });
        return;
      case "hb": return this.opts.send(p.conn!, { t: "hb", at: m.at, now: this.now });
      case "ready": p.pub.ready = m.ready; break;
      case "look":
        Object.assign(p.pub, lookOf(m));
        break;
      case "name": { const n = clean(m.name, 16); if (n && st.phase === "lobby") p.pub.name = n; break; }
      case "rules": if (st.phase === "lobby" && p.pub.host) st.rules = cleanRules(m); break;
      case "lock": if (p.pub.host) { if (m.on) st.locked = true; else delete st.locked; this.note(m.on ? "note.locked" : "note.unlocked", {}, "info"); } break;
      case "kick": this.onKick(p, m.pid); break;
      case "captain": { const q = this.players.get(m.pid); if (!p.pub.host || !q || q === p || q.pub.asleep || q.pub.bot) return; p.pub.host = false; q.pub.host = true; this.note("note.captain", { name: q.pub.name }, "info"); break; }
      case "start": this.onStart(p); break;
      case "save": if (p.token === this.owner && this.running && p.conn && this.now >= this.saveAt) { this.saveAt = this.now + 2; this.keepsake(); if (this.opts.keep?.()) this.opts.send(p.conn, { t: "saved" }); } break;
      case "again": if (st.phase === "result" && p.pub.host) this.toLobby(); break;
      case "bet": this.onBet(p, m.table, m.amount, m.all === true, m.pick ?? 0, m.nums); break;
      case "tap": this.onTap(p, m.table, m.b, m.i); break;
      case "act": this.onAct(p, m.table, m.a, { n: m.n, nums: m.nums }); break;
      case "lever": this.onLever(p); break;
      case "vote": if (st.phase === "finale") this.onVote(p, m.coin); break;
      case "shelf": this.onShelf(p, m.i); break;
      case "checkout": this.onCheckout(p); break;
      case "reroll": this.onReroll(p, m.what); break;
      case "quest": this.onQuest(p, m.take); break;
      case "errand": this.onErrand(p, m.id); break;
      case "sport": this.onSport(p, m); return;
      case "spice": this.onSpice(p, m); break;
      case "wardrobe": this.onWardrobe(p, m.kind, m.i); break;
      case "pawn": this.onPawn(p, m.part); break;
      case "redeem": this.onRedeem(p, m.pid, m.part); break;
      case "consent": this.onConsent(p, m.yes); break;
      case "boat": this.onBoat(p, m.on); break;
      case "mild": p.pub.mild = m.on; break;
      case "use": this.onUse(p, m.slot, m.yaw, m.table); break;
      case "hand": this.onHand(p, m.slot); break;
      case "stow": this.onStow(p); break;
      case "sing": this.onSing(p, m.at); return;
      case "interact": this.onInteract(p, m.target); break;
      case "release": this.onRelease(p); break;
      case "work": this.onWork(p, m.k, m.at); return;
      case "throw": this.onThrow(p, m.yaw, m.pitch, m.soft === true); break;
      case "consume": this.onConsume(p); break;
      case "push": this.onPush(p, m.yaw); break;
      case "emote":
        if (p.ragdollUntil > this.now || p.carriedBy.length || p.duetUntil > this.now) return;
        p.emote = m.emote; p.emoteUntil = this.now + (isDuet(m.emote) ? EMOTE_TIME.wait : m.emote === "sit" ? EMOTE_TIME.sit : EMOTE_TIME.one);
        if (m.emote === "dance") this.spyDance(p);
        if (isDuet(m.emote)) this.duet(p, m.emote);
        if (m.emote === "wave") this.callBack();
        if (m.emote === "dance" && this.players.size === MAX_PLAYERS && [...this.players.values()].every((x) => x.emote === "dance" && x.emoteUntil > this.now)) this.feat("dance6");
        break;
      case "getup": if (!p.pub.out && p.ragdollUntil > this.now && p.ragdollUntil - this.now < PLAYER.ragdoll - PLAYER.ragdollMin) { p.ragdollUntil = this.now; p.safeUntil = this.now + PLAYER.safe; } return;
      case "life": if (!p.lifeKnown) { p.lifeKnown = true; p.life = 0; this.chipFeats(p, m.won); } return;
      case "ping": this.broadcast({ t: "fx", fx: "ping", x: m.x, y: m.y, z: m.z, pid: p.id }); this.call(p, m.x, m.y, m.z); return;
      case "mates": this.onMates(m.on, m.n); break;
      case "tool": this.onTool(p, m); break;
      case "chat": {
        let text = clean(m.text, 200);
        if (p.pub.off.includes("mouth")) text = text.replace(/\S+/g, "Blubb"); // no speaking tube, no words
        if (text) this.broadcast({ t: "chat", from: p.pub.name, text });
        return;
      }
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
    if (p.carriedBy.length) { if (m.jump && !p.jumped && ++p.wriggles >= (this.weak(p) ? 1 : PLAYER.wriggle)) { this.release(p); p.body.vy = 3; p.safeUntil = this.now + PLAYER.safe; this.note("note.free", { name: p.pub.name }, "info"); } p.jumped = m.jump; return; }
    if (this.atSport(p) && !this.atHoops(p)) { p.jumped = m.jump; return; } // on the court the match moves everybody
    if (this.st.phase === "harbour" && (aboard(this.st.vehicles, p.id)?.crew.indexOf(p.id) ?? 0) > 0) { p.jumped = m.jump; return; } // a passenger looks around, the driver drives
    if (p.pub.pulledBy && m.jump && !p.jumped && ++p.wriggles >= 2) this.letGo(p);
    p.jumped = m.jump;
    const falling = p.body.vy < -1, vy = p.body.vy;
    const mods = this.mods(p); if (m.at !== undefined) mods.t = Math.max(this.now - 0.8, Math.min(this.now + 0.5, m.at)); // rafts stand where that browser saw them
    if (this.gliding(p)) mods.glide = true;
    if (this.atHoops(p)) mods.keep = this.keepFor(p);
    stepBody(this.level, p.body, p.input, mods, DT);
    if (falling && p.body.grounded && this.st.phase === "harbour") this.updateSeesaw([p]);
    if (falling && p.body.grounded) this.landed(p, vy);
  }

  // ───────────────────────── phases ─────────────────────────
  private blankState(): GameState {
    return {
      found: [], phase: "lobby", round: 0, money: 0, bill: 0, marks: 0, timeLeft: 0, now: this.now, seed: 0, robbed: [], rules: this.st?.rules ?? { ...RULES }, roundSeconds: 0, lifebuoy: true, lockUntil: 0, happyUntil: 0,
      phaseUntil: 0, players: [], tables: [], chores: [], tasks: [], offers: [], rerolls: 0, line: 0, questRerolls: 0, orders: [], upgrades: {}, luckyMarks: 0, levers: [], votes: {}, jobs: 0, advance: 0, pumpUsed: false, rewound: false, auras: [],
      hoops: 0, bestHoops: 0, book: [], sums: {}, stats: { wagered: 0, won: 0, lost: 0, chores: 0, best: 0, bestName: "", bestGame: "", quests: 0, paid: 0, earned: 0 },
    };
  }

  private toLobby() {
    this.st = this.blankState();
    this.level = lobbyLevel();
    this.tables = []; this.events = []; this.history = [];
    this.ledger.reset();
    this.revived(); this.spiceReset(); this.bellUntil.clear(); this.absent.clear(); this.questsSeen = []; this.errandsSeen = []; delete this.st.errand;
    this.phaseUntil = 0; for (const p of this.players.values()) p.ragdollUntil = 0;
    this.setProps([this.prop("ball", 0, 0.5, 0, "ball"), this.prop("bottle", -3, 0.3, 2, "b1"), this.prop("bottle", 3, 0.3, 2, "b2")]);
    for (const p of this.players.values()) {
      Object.assign(p.pub, { ready: false, items: [], hat: true, off: [], pets: [] }); delete p.pub.carriedBy;
      Object.assign(p, { carrying: "", police: false, hook: false, free: false, carriedBy: [], gameWins: {} }); p.wonTables.clear();
      this.place(p, this.level.spawn);
    }
    this.dirty = true;
  }

  /** Sent off: the pockets stay aboard, and neither the ticket nor the browser gets in again. */
  private onKick(p: Player, pid: string) {
    const q = this.players.get(pid);
    if (!p.pub.host || !q || q === p || q.pub.bot) return;
    this.release(q); this.drop(q);
    this.banned.add(q.token); if (q.device && q.device !== p.device) this.banned.add(q.device);
    for (const item of q.pub.items) if (this.st.phase === "round" || this.st.phase === "briefing") this.itemProp(item, q.body.x, q.body.y + 0.6, q.body.z); else if (this.running) this.st.orders.push(item);
    q.pub.items = [];
    this.players.delete(q.id); delete this.st.votes[q.id]; this.st.levers = this.st.levers.filter((x) => x !== q.id);
    this.note("note.kicked", { name: q.pub.name }, "info");
    if (q.conn) { this.opts.send(q.conn, { t: "error", code: "kicked" }); this.opts.hangUp?.(q.conn); }
    this.keepSoon();
  }

  // ───────────────────────── the trip as a file ─────────────────────────
  private keepsake() {
    this.keepAt = 0;
    const st = this.st, o = [...this.players.values()].find((p) => p.token === this.owner);
    if (!o?.conn) return;
    if (!this.running) return this.opts.keepsake?.(o.conn, null, null);
    // only quiet moments are kept: the harbour and the captain's hall
    if (st.phase !== "harbour" && st.phase !== "finale") return;
    this.opts.keepsake?.(o.conn, this.save(), { round: st.round, money: this.ledger.money, marks: st.marks, bill: st.bill, endless: st.rules.endless, finale: st.phase === "finale", names: [...this.players.values()].filter((p) => p !== o).map((p) => p.pub.name).concat([...this.absent.values()].filter((p) => p.token !== this.owner).map((p) => p.pub.name)).slice(0, 8) });
  }

  private onStart(p: Player) {
    const st = this.st;
    if (st.phase !== "lobby" || !p.pub.host) return;
    if (this.awakePlayers().some((x) => x !== p && !x.pub.ready)) return this.tell(p, "err.notReady");
    st.marks = st.rules.marks;
    st.bill = nice(firstBill(this.crewSize()) * riskOf(st.rules).bill); this.owner = p.token;
    if (this.opts.tour) {
      st.rules = { ...RULES }; st.marks = TOUR.marks; st.bill = TOUR.bill; this.book("", "start", TOUR.money);
      this.toHarbour(1); delete st.quest; this.briefing(); this.events = []; st.tasks = [];
      return;
    }
    if (st.rules.play) { this.book("", "start", st.bill * 4); this.openHall(0); return; }
    if (st.rules.money) this.book("", "start", Math.round(st.bill * st.rules.money));
    this.toHarbour(1);
  }

  // ───────────────────────── the playground ─────────────────────────
  /** Straight into a hall, without harbour and introduction; the clock stands still. */
  private openHall(hall: number) {
    this.toHarbour(hall * 3 + 1); { let b = nice(firstBill(this.crew) * riskOf(this.st.rules).bill); for (let k = 1; k < this.st.round; k++) b = nextBill(b, 0, k + 1); this.st.bill = b; }
    this.briefing(); this.events = []; this.startRound(); this.st.frozen = true; this.dirty = true;
  }
  /** The toolbox: only there, and only in the playground. */
  private onTool(p: Player, m: Extract<ClientMessage, { t: "tool" }>) {
    const st = this.st, n = m.n ?? 0; if (!st.rules.play || st.phase === "lobby") return;
    const round = st.phase === "round";
    switch (m.do) {
      case "item": { const id = m.id as ItemId; if (!ITEM_IDS.includes(id)) return; const a = p.yaw; this.itemProp(id, p.body.x - Math.sin(a) * 1.1, p.body.y + 1, p.body.z - Math.cos(a) * 1.1); this.fx("pickup", { pid: p.id }); break; }
      case "money": this.book("", "tool", BigInt(n) - this.ledger.exact); break;
      case "marks": st.marks = Math.min(999, n); break;
      case "hall": if (n < ROUNDS / 3) this.openHall(n); break;
      case "harbour": if (st.phase === "round") this.toHarbour(st.round); break;
      case "clock": if (round) { if (n) { st.timeLeft = this.tideTo = Math.min(st.roundSeconds, n); delete st.frozen; } else if (st.frozen) delete st.frozen; else st.frozen = true; } break;
      case "event": if (round && EVENT_IDS.includes(m.id as EventId)) { if (st.event) st.event.until = this.now; else this.startEvent(m.id as EventId); } break;
      case "heal": p.pub.off = []; p.pub.hat = true; p.ragdollUntil = 0; break;
      case "go": {
        const t = this.level.tables.find((x) => x.id === m.id), l = this.level, z = l.zones.find((x) => `z${x.deck}${x.id}` === m.id);
        const spot = m.id?.startsWith("at:") ? m.id.slice(3).split(",").map(Number) : null;
        const at = spot && spot.every(Number.isFinite) ? { x: spot[0], y: l.spawn.y, z: spot[1] } : t ? { x: t.x + Math.sin(t.rot) * 2.1, y: t.y, z: t.z + Math.cos(t.rot) * 2.1 } : z ? { x: z.x, y: z.y, z: z.z } : m.id === "lift" ? { x: l.lift.x, y: l.lift.y, z: l.lift.z - 1.2 } : m.id === "start" ? l.spawn : null;
        if (at) { this.release(p); this.drop(p); this.put(p, at.x, at.y, at.z); } break;
      }
    }
    this.dirty = true;
  }

  /** The harbour already belongs to the coming round: its bill, its ship and its order are known here. */
  private toHarbour(round: number) {
    const st = this.st, section = sectionOf(round);
    st.phase = "harbour"; st.round = round; st.seed = this.opts.seed !== undefined ? this.opts.seed + round - 1 : this.rng.int(0x7fffffff);
    delete st.frozen; st.levers = []; delete st.departAt; delete st.slept; delete st.nightUntil; this.cast = false; delete st.event; delete st.ask; delete st.lift; delete st.secret; this.clearVisitors(); st.auras = []; st.tasks = []; st.chores = []; st.found = [];
    st.upgrades = {}; st.rerolls = 0; st.questRerolls = 0; st.hoops = 0; st.line = this.rng.int(1000);
    this.collectItems();
    this.tables = [];
    this.level = harbourLevel(section);
    this.setProps(this.harbourProps());
    st.offers = this.newOffers();
    this.parkWheels(); this.freshSport(); this.freshExplore(); delete st.quest; this.newQuest(); this.newErrands(); this.freshWreck(); this.freshSpice();
    this.phaseUntil = st.rules.harbour ? this.now + st.rules.harbour : 0;
    for (const p of this.players.values()) { p.fizzUntil = p.floatUntil = p.ragdollUntil = 0; p.lastLoss = p.lastWin = 0; this.drop(p); this.place(p, this.level.spawn); }
    this.fx("harbour");
    this.keepSoon(0.4);
    this.dirty = true;
  }

  private briefing() {
    const st = this.st, section = sectionOf(st.round);
    st.phase = "briefing"; this.seasonRound();
    st.roundSeconds = st.timeLeft = this.tideTo = this.roundLength();
    this.phaseUntil = this.now + TIMING.briefing;
    st.levers = []; delete st.departAt; delete st.lastBill; delete st.happyGame; st.happyUntil = st.lockUntil = 0;
    if (st.quest && !st.quest.taken) delete st.quest;
    st.luckyMarks = 0; st.jobs = 0; this.taskMarks = 0; st.pumpUsed = st.rewound = false; this.itemsUsed = 0; this.taskTimer = 0; this.elapsed = 0; this.closed = false; this.history = []; st.book = [];
    this.bellUntil.clear(); this.hatsBackAt = 0;
    st.advance = advanceFor(plainBill(st.bill, st.rules), this.ledger.money, st.rules.difficulty, this.crew);
    if (st.advance) this.book("", "advance", st.advance);
    this.level = buildLevel(st.seed, section); st.found = [];
    st.lift = { deck: section }; st.secret = {}; this.gates(); this.clearVisitors(); this.resetWarning();
    this.drawFavourite(this.level.tables); this.tables = this.newTables();
    st.chores = this.level.chores.map((c) => ({ id: c.id, kind: c.kind, readyAt: 0 }));
    const pool: TaskId[] = ["tables3", "meet", "chores3", "allinbet", "bigwin", "items"];
    if (!st.orders.length && [...this.players.values()].every((p) => !p.pub.items.length)) pool.splice(pool.indexOf("items"), 1);
    st.tasks = [0, 1].map(() => {
      const id = pool.splice(this.rng.int(pool.length), 1)[0];
      const task: GameState["tasks"][number] = { id, done: false, progress: 0, goal: id === "tables3" || id === "chores3" ? 3 : id === "items" ? Math.min(2, st.orders.length + [...this.players.values()].reduce((n, p) => n + p.pub.items.length, 0)) : 1 };
      if (id === "meet") { const z = this.level.zones, r = z[this.rng.int(z.length)]; task.at = `${r.deck}:${r.x}:${r.id}`; }
      return task;
    });
    const ids = [...EVENT_IDS], span = st.roundSeconds;
    this.events = [0, 1].slice(0, 1 + this.rng.int(2)).map((i) => ({ at: span * (0.12 + i * 0.38 + this.rng.float() * 0.26), id: ids.splice(this.rng.int(ids.length), 1)[0] }));
    if (crazyOf(st).events && !this.opts.tour) { const more = EVENT_IDS.filter((id) => !this.events.some((e) => e.id === id)); for (const at of [0.32, 0.72]) this.events.push({ at: span * (at + this.rng.float() * 0.1), id: more.splice(this.rng.int(more.length), 1)[0] }); this.events.sort((a, b) => a.at - b.at); }
    const gull = this.events.find((e) => e.id === "seagull"); // sometimes the gull is not done yet
    if (gull && this.rng.float() < EVENTS.gullAgain) this.events = [...this.events, { at: gull.at + EVENTS.hatsBack + 8, id: "seagull" as EventId }].sort((a, b) => a.at - b.at);
    this.setProps(this.roundProps()); this.clearCrowd();
    // Barnabas brings the orders to the hatch
    const l = this.level.lift;
    st.orders.forEach((item, i) => this.itemProp(item, l.x - 0.9 + (i % 4) * 0.55, l.y + 0.4, l.z - 0.5 - Math.floor(i / 4) * 0.5));
    if (st.orders.length) this.note("note.delivery", { n: st.orders.length }, "good");
    st.orders = [];
    for (const p of this.players.values()) { p.pub.hat = true; p.robbed = 0; p.wonTables.clear(); p.lastLoss = p.lastWin = 0; p.carrying = ""; p.ratAt = this.now + TIMING.briefing + 20; this.place(p, this.level.spawn); }
    this.fx("bell");
    this.dirty = true;
  }

  private startRound() { this.st.day = { round: this.st.round, rows: {}, from: this.now, log: [] }; this.st.phase = "round"; this.phaseUntil = 0; this.fx("round_start"); this.dirty = true; }

  private lookAt = 0;
  /** Whatever somebody walks past goes on the map of the whole crew. */
  private lookAround() {
    if (this.now < this.lookAt) return;
    this.lookAt = this.now + 0.4;
    for (const t of this.level.tables) if (!this.st.found.includes(t.id) && this.awakePlayers().some((p) => Math.abs(p.body.y - t.y) < 1.6 && Math.hypot(p.body.x - t.x, p.body.z - t.z) < MAP_SIGHT)) { this.st.found.push(t.id); this.dirty = true; }
  }

  protected closeEarly() { this.st.timeLeft = Math.min(this.st.timeLeft, 0.01); this.tideTo = 0; this.closed = true; this.overtimeUntil = this.now + 40; this.note("note.lastGames", {}, "info"); }

  /** a moment to see what has happened */ private drownedUntil = 0;
  private endRound() {
    const st = this.st;
    this.revived();
    st.phase = "payday";
    st.levers = [];
    for (const p of this.players.values()) this.onRelease(p);
    for (const id of ["event_leak", "event_safe"]) this.dropEventChore(id);
    this.clearVisitors(); delete st.event; st.auras = []; this.closeDay();
    this.phaseUntil = this.now + TIMING.payday;
    this.payAt = 0; delete st.paidAt;
    for (const p of this.players.values()) { this.drop(p); this.place(p, this.level.finaleSpawn); }
    this.fx("payday");
  }

  private onLever(p: Player) {
    const st = this.st;
    if (st.phase !== "payday" || st.paidAt || st.last?.at !== undefined || st.levers.includes(p.id)) return;
    st.levers.push(p.id); this.fx("lever", { pid: p.id });
  }

  private payBill() {
    const st = this.st, amount = st.bill, money = this.ledger.money, section = sectionOf(st.round), paid = money >= amount;
    delete st.ask;
    const marks = { base: 0, surplus: 0, tasks: this.taskMarks, quest: st.quest?.done ? st.quest.reward : 0, lucky: st.luckyMarks, press: 0 };
    if (paid) {
      this.book("", "bill", -amount);
      { const pay = (n: number) => paidMarks(n, st.rules.difficulty, this.crew), own = MARKS.base[section]; marks.base = pay(own); marks.surplus = pay(own + surplusMarks(money, amount, section)) - marks.base; }
      const extra = crazyOf(st).marks ?? 0; if (extra) Object.assign(marks, { crazy: extra }); this.addMarks(marks.base + marks.surplus + extra); this.payPearls(); st.stats.paid += amount;
      this.fx("paid");
      if (!this.ledger.money) this.feat("zero");
    } else if (st.lifebuoy) {
      if (money) this.book("", "lifebuoy", -this.ledger.exact);
      st.lifebuoy = false;
      this.fx("lifebuoy");
      this.note("note.lifebuoy", {}, "bad");
    } else if (!st.last && this.offerLast()) return;
    else {
      st.lastBill = { paid: false, buoy: false, amount, surplus: 0, marks };
      this.keepSoon(0); st.phase = "sinking"; this.phaseUntil = this.now + TIMING.sinking;
      this.fx("sink"); this.dirty = true;
      return;
    }
    const surplus = this.ledger.money;
    st.lastBill = { paid, buoy: !paid, amount, surplus, marks };
    st.paidAt = this.now; this.phaseUntil = this.now + TIMING.paid; this.dirty = true;
  }
  /** After the confetti: on to the next round, to the last decision or to the end. */
  private moveOn() {
    const st = this.st, { paid, amount, surplus } = st.lastBill!;
    delete st.paidAt; delete st.last;
    if (st.round >= ROUNDS && !st.rules.endless) return paid ? this.startFinale() : this.end("saved");
    st.bill = nextBill(amount, surplus, st.round + 1, st.rules.difficulty);
    this.toHarbour(st.round + 1);
  }

  private startFinale() {
    const st = this.st;
    st.phase = "finale";
    st.levers = []; st.votes = {}; delete st.coin; delete st.paidAt;
    this.phaseUntil = this.now + TIMING.finale;
    for (const p of this.players.values()) { this.drop(p); this.place(p, this.level.finaleSpawn); }
    this.fx("finale"); this.keepSoon(0.4);
  }
  /** A vote is where you stand: the two buttons on the floor, or the two on the screen, which carry you there. */
  private onVote(p: Player, coin: boolean) {
    const at = GROTTO.plates[coin ? 1 : 0];
    this.drop(p); this.put(p, at.x + (((p.order - 1) % 3) - 1) * 0.55, FINALE_Y, at.z + (p.order > 3 ? 0.45 : -0.15));
    this.st.votes[p.id] = coin; this.fx("lever", { pid: p.id });
  }
  private standOnPlates() {
    for (const p of this.players.values()) {
      const at = GROTTO.plates.find((g) => Math.hypot(p.body.x - g.x, p.body.z - g.z) < GROTTO.plate && Math.abs(p.body.y - FINALE_Y) < 0.4);
      if (at && this.st.votes[p.id] !== at.coin && !p.carriedBy.length) { this.st.votes[p.id] = at.coin; this.fx("lever", { pid: p.id }); this.dirty = true; }
    }
  }
  private tickFinale() {
    this.standOnPlates();
    const st = this.st, awake = this.awake(), voted = awake.filter((id) => id in st.votes);
    const coin = voted.length === awake.length && voted.every((id) => st.votes[id]) && this.ledger.money > 0;
    const go = voted.length === awake.length && voted.every((id) => !st.votes[id]);
    if (coin) { st.phase = "coin"; st.coin = { at: this.now }; this.phaseUntil = this.now + TIMING.coin + TIMING.coinShow; this.fx("coin_flip"); this.dirty = true; }
    else if (go || this.now >= this.phaseUntil) this.end(this.ledger.money > st.bill * RICH_RATIO ? "rich" : "saved");
  }
  private tickCoin() {
    const st = this.st, c = st.coin!;
    if (c.result === undefined && this.now >= c.at + TIMING.coin) { // decided only now, so nobody can read it earlier
      const all = this.ledger.exact;
      c.result = this.rng.float() < 0.5;
      this.book("", "finale", c.result ? all : -all);
      this.fx(c.result ? "coin_won" : "coin_lost"); this.dirty = true;
    }
    if (this.now >= this.phaseUntil) this.end(c.result ? "secret" : "saved");
  }

  private end(ending: NonNullable<GameState["ending"]>) {
    const st = this.st;
    this.keepSoon(0); st.phase = "result"; st.ending = ending; this.award(); this.phaseUntil = 0;
    // the crew lines up for the last picture; on a sinking ship everybody stays where they are
    if (ending !== "sunk") [...this.players.values()].sort((a, b) => a.order - b.order).forEach((p, i, all) => {
      const s = this.level.finaleSpawn;
      this.drop(p); Object.assign(p.body, newBody(s.x + (i - (all.length - 1) / 2) * 1.25, s.y, s.z));
    });
    for (const p of this.players.values()) p.pub.off = []; // every new trip starts with a whole suit
    this.feat(ending); if (ending === "sunk" && !st.stats.wagered) this.feat("dry");
    if (ending === "sunk") for (const p of this.players.values()) { this.release(p); this.drop(p); p.pub.out = true; p.ragdollUntil = this.now + 1e6; } // the figures drift, nobody walks about down there
    this.fx(ending === "sunk" ? "sunk" : "victory");
    this.dirty = true;
  }

  // ───────────────────────── tick ─────────────────────────
  tick(dt = DT) {
    this.now += dt;
    const st = this.st;
    for (const p of this.players.values()) {
      p.budget = Math.min(45, p.budget + dt * 36);
      p.msgBudget = Math.min(90, p.msgBudget + dt * 60);
      if (p.pub.bot) { if (p.emote && this.now > p.emoteUntil) p.emote = ""; continue; }
      if (p.conn !== null && !p.idle && this.now - p.lastMsgAt > IDLE_AFTER) this.doze(p);
      if (p.conn !== null && this.now - p.lastMsgAt > DEAD_AFTER) this.leave(p.conn);
      if (p.conn === null && this.now - p.goneAt > TIMING.reconnect) {
        this.release(p); this.absent.set(p.token, this.savePlayer(p)); if (this.absent.size > 24) this.absent.delete(this.absent.keys().next().value!);
        this.players.delete(p.id); this.assignHost(); this.dirty = true;
        continue;
      }
      // Somebody who walks keeps sending. A gap then only means a late packet: wait for it instead of braking,
      // otherwise their screen would have to be corrected afterwards.
      const i = p.input, moving = i.mx !== 0 || i.mz !== 0 || i.run || i.jump || i.crouch || Math.abs(p.body.vx) + Math.abs(p.body.vz) > 0.1 || !p.body.grounded;
      if (!p.carriedBy.length && !this.atSport(p) && !(st.phase === "harbour" && (aboard(st.vehicles, p.id)?.crew.indexOf(p.id) ?? 0) > 0) && this.now - p.lastInputAt > (p.conn !== null && carriedAlong(this.level, p.body) ? 1.5 /* on a raft both sides would move them on */ : moving && p.conn !== null ? 0.6 : 0.15)) stepBody(this.level, p.body, { ...p.input, mx: 0, mz: 0, run: false, jump: false, crouch: p.conn === null || p.idle }, this.mods(p), dt);
      if (p.emote && this.now > p.emoteUntil) p.emote = "";
    }
    if (this.awake().length > 0) {
      this.updateItems();
      if (st.phase === "briefing" && this.now >= this.phaseUntil) this.startRound();
      else if (st.phase === "round") this.tickRound(dt);
      else if (st.phase === "payday") {
        if (st.paidAt) { if (this.now >= this.phaseUntil) this.moveOn(); }
        else if (st.last) { const r = this.tickLast(); if (r !== "wait") this.payBill(); }
        else {
          if (this.everybody(st.levers) && !this.payAt) this.payAt = this.now + 1.5;
          if ((this.payAt && this.now >= this.payAt) || this.now >= this.phaseUntil) this.payBill();
        }
      } else if (st.phase === "harbour") { makeBeds(this.level, this.players.size); this.moveWheels(); this.updateSport(); this.updateExplore(); this.updateToys(); this.updateTraffic(); this.updateWreck(); this.updateErrand(); this.updateNight(); this.updateDuel(); if (this.updateBoat()) this.briefing(); }
      else if (st.phase === "finale") this.tickFinale();
      else if (st.phase === "coin") this.tickCoin();
      else if (st.phase === "sinking" && this.now >= this.phaseUntil) this.end("sunk");
    } else { // nobody there: freeze the clock
      if (this.phaseUntil) this.phaseUntil += dt;
      if (st.departAt) st.departAt += dt;
    }
    this.updateMates();
    this.updateLift();
    this.updateCarried(); this.updateFlights();
    this.updateProps(); this.updateCrowd(); this.sendFlow();

    if (this.keepAt && this.now >= this.keepAt) this.keepsake();
    if (this.dirty || this.now - this.stateAt > 0.5) this.sendState();
    if (this.now - this.posAt >= 1 / SNAPSHOT_HZ - 0.001) this.sendPositions();
  }

  private tickRound(dt: number) {
    const st = this.st;
    if (!this.closed && !st.frozen) {
      this.elapsed += dt;
      this.remember();
      {
        const before = st.timeLeft, [one, two] = this.floodMarks;
        st.timeLeft = this.tide ? Math.max(Math.min(before, this.tideTo), before - dt * TIDE.flow) : Math.max(0, before - dt);
        this.warnFlood(st.timeLeft, floodAt(st.roundSeconds));
        if (this.level.halls > 1 && before > this.lateFlood && st.timeLeft <= this.lateFlood) { this.fx("flood1", { n: 1 }); this.note("note.flood3", {}, "bad"); }
        for (const mark of [one, two]) if (before > mark && st.timeLeft <= mark) { this.fx(mark === one ? "flood1" : "flood2"); this.note(mark === one ? "note.flood1" : "note.flood2", {}, "bad"); }
        if (!this.tide && before > 10 && st.timeLeft <= 10) this.fx("countdown");
        if (before > TIMING.callAt && st.timeLeft <= TIMING.callAt && st.money < st.bill) { this.fx("phone"); this.note("note.morayCall", { amount: st.bill - st.money }, "bad"); }
        // the last minute: the ship lists from side to side and everything that is loose slides along
        if (st.timeLeft > 0 && st.timeLeft < TIMING.lastMinute && Math.floor(before / 2.4) !== Math.floor(st.timeLeft / 2.4)) { const side = listing(this.now); for (const o of this.props) if (!o.held && o.kind !== "guest") { o.vx += side * 3.2; o.vy += 0.8; } }
        if (st.timeLeft === 0) { this.closed = true; this.overtimeUntil = this.now + 40; this.note("note.lastGames", {}, "info"); }
      }
      if (this.hatsBackAt && this.now >= this.hatsBackAt) { this.hatsBackAt = 0; for (const p of this.players.values()) p.pub.hat = true; this.note("note.hatsBack", {}, "info"); this.dirty = true; }
      const ev = this.events.find((e) => this.elapsed >= e.at);
      if (ev && !st.event) { this.events.splice(this.events.indexOf(ev), 1); if (this.tide || st.timeLeft > 15) this.startEvent(ev.id); }
    }
    if (st.event && this.now >= st.event.until) {
      const gone = st.event.id;
      if (gone === "safe") { this.dropEventChore("event_safe"); this.note("note.safeGone", {}, "info"); }
      if (gone === "stowaway") this.note("note.stowGone", {}, "info");
      if (gone === "leak") {
        this.dropEventChore("event_leak");
        if (!this.closed) { this.tideTo = Math.max(1, this.tideTo - 15); if (!this.tide) st.timeLeft = Math.max(1, st.timeLeft - 15); this.note("note.leakFailed", {}, "bad"); }
      }
      delete st.event; this.dirty = true;
    }
    // nobody real is left on their feet: the round is over, whatever is in the till counts
    if (this.breathe(dt) && !this.closed && this.awakePlayers().filter((p) => !p.pub.bot).every((p) => p.pub.out)) { delete st.frozen; st.timeLeft = 0; this.closed = true; this.overtimeUntil = this.now + 40; this.drownedUntil = this.now + 3.5; this.note("note.allDrowned", {}, "bad"); }
    this.updateTables();
    this.updateChores();
    this.updateVisitors();
    this.lookAround();
    const meet = st.tasks.find((t) => t.id === "meet" && !t.done);
    if (meet?.at) {
      const [deck, , id] = meet.at.split(":"), z = this.level.zones.find((m) => m.deck === Number(deck) && m.id === id);
      if (z && this.awakePlayers().every((p) => Math.abs(p.body.y - z.y) < 1 && Math.hypot(p.body.x - z.x, p.body.z - z.z) < z.r)) { this.taskTimer += dt; if (this.taskTimer > 3) this.task("meet", 1); } else this.taskTimer = 0;
    }
    if (this.closed && this.now > this.drownedUntil && (this.tables.every((t) => t.s.state === "idle") || this.now > this.overtimeUntil)) {
      for (const t of this.tables) if (t.s.state === "betting" || t.s.state === "running") { for (const b of t.s.bets) if (b.paid === undefined && !b.free) this.book(b.pid, "refund", b.amount); baseReset(t); }
      this.endRound();
    }
  }

  // ───────────────────────── output ─────────────────────────
  private snapshotState(): GameState {
    const st = this.st;
    st.money = this.ledger.money; delete st.bank; Object.assign(st, this.bankOf(this.ledger.exact));
    st.now = this.now;
    st.phaseUntil = this.phaseUntil;
    this.syncArmed();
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
    const st = this.st;
    this.posAt = this.now;
    const r = (v: number) => Math.round(v * 100) / 100;
    const rows: PosRow[] = [];
    for (const p of this.players.values()) {
      const b = p.body, on = (x: boolean, f: number) => (x ? f : 0);
      const flags = on(b.grounded, FLAG.grounded) | on(b.swimming, FLAG.swimming) | on(b.crouching, FLAG.crouching) | on(p.ragdollUntil > this.now, FLAG.ragdoll) | on(!!p.carrying, FLAG.carrying) | on(p.pub.asleep, FLAG.asleep) |
        on(p.floatUntil > this.now, FLAG.float) | on(p.bootsUntil > this.now, FLAG.boots) | on(p.megaUntil > this.now, FLAG.talking) | on(p.pub.off.includes("legs"), FLAG.legless) | on(p.fizzUntil > this.now, FLAG.fizz) |
        on(p.carriedBy.length > 0, FLAG.carried) | on(this.slowed(p), FLAG.slow) | on(this.st.auras.some((a) => a.pid === p.id && a.kind === "mic"), FLAG.singing) | on(this.st.auras.some((a) => a.pid === p.id && a.kind === "figure"), FLAG.shield) | on(st.event?.id === "band", FLAG.fast) | on(this.gliding(p), FLAG.glide);
      rows.push([p.id, r(b.x), r(b.y), r(b.z), r(p.yaw), r(p.pitch), flags, p.emote, p.input.seq, r(b.vx), r(b.vy), r(b.vz)]);
    }
    const hoop = this.hoopRows(), props = this.propRows(), stow = this.stowRow(); if (stow) props.o.push(stow);
    this.broadcast({ t: "pos", now: Math.round(this.now * 1000) / 1000, water: r(this.water()), p: rows, ...props, ...(hoop ? { h: hoop } : {}) });
  }
}

/** Only values the menu offers: a run cannot be started with invented rules. */
function cleanRules(m: Rules): Rules {
  const c = RULE_CHOICES, one = (list: number[], v: number, d: number) => (list.includes(v) ? v : d);
  return { minutes: one(c.minutes, m.minutes, RULES.minutes), difficulty: one(c.difficulty, m.difficulty, 1), risk: one(c.risk, m.risk ?? 0, 0), money: one(c.money, m.money, 0), noLimit: m.noLimit, endless: m.endless, marks: one(c.marks, m.marks, RULES.marks), harbour: one(c.harbour, m.harbour, 0), own: m.own === true, grab: m.grab !== false, play: m.play === true, crazy: one(c.crazy, m.crazy ?? 0, 0), last: m.last === true, spy: m.spy === true };
}
