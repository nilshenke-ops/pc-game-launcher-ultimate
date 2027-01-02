// Ground floor of the game: players, till, messages out, positions. The other layers build on it:
// base → tables → deck (jobs, loose things, events) → items → harbour → room.
import { parked } from "../shared/vehicles";
import { firstWay, HALL_STAKES, VIP, wayLimit } from "../shared/ways";
import { riskOf, nice, plainBill,
  GAME_INFO, ITEMS, PLAYER, TICK_HZ, TIDE, TIMING, ampOf, tableLimit, type EventId, type GameId, type ItemId,
} from "../shared/balance";
import { hallOf, hallY, lobbyLevel, type Level } from "../shared/level";
import { AIR_LEFT, HEALTH } from "../shared/balance";
import { newBody, waterLevel, type Body, type Input, type MoveMods } from "../shared/movement";
import type { FeatId } from "../shared/quests";
import type { GameState, Note, PlayerState, SaveInfo, ServerMessage } from "../shared/protocol";
import { Ledger } from "./economy";
import { cryptoRng, type Rng } from "./rng";
import type { Table } from "./games/types";

export const DT = 1 / TICK_HZ;

export interface Player {
  id: string; token: string; /** random name of the browser, only to keep removed people out */ device: string; conn: string | null; order: number; pub: PlayerState;
  body: Body; yaw: number; pitch: number; input: Input; lastInputAt: number; budget: number; msgBudget: number;
  lastMsgAt: number; idle: boolean; ragdollUntil: number; /** seconds of breath used up */ breath: number; /** protected after a fall */ safeUntil: number; carriedSince: number; pulledSince: number; wriggles: number; jumped: boolean; /** who threw this person: they are not hit by the start of it */ thrownBy: string; floatUntil: number; bootsUntil: number; megaUntil: number; emote: string; emoteUntil: number; /** busy with a gesture for two */ duetUntil: number;
  carrying: string; goneAt: number;
  /** last loss (fishbone) and last win (shark tooth); used up after one use */
  lastLoss: number; lastWin: number;
  police: boolean; hook: boolean; free: boolean; fizzUntil: number; cameraUntil: number; singHit: number; ratAt: number;
  carriedBy: string[]; /** how often the gull took something this round */ robbed: number; /** chips won over all trips */ life: number; lifeKnown: boolean; wonTables: Set<string>; /** when the last thing that changes a payout was used */ usedAt: { police: number; hook: number; camera: number; fizz: number }; /** wins at each kind of table on this trip */ gameWins: Partial<Record<GameId, number>>; askedAt: number;
}
export interface Prop { /** the ride it lies on and since when */ ride?: number; at?: number; id: string; kind: string; item?: ItemId; x: number; y: number; z: number; vx: number; vy: number; vz: number; held: string; /** bites or sips left of a snack */ left?: number; /** ticks without moving */ still?: number }
export interface Snap { at: number; money: bigint; timeLeft: number; used: string[]; boosts: Record<string, number>; chips: string[] }

export interface RoomOptions {
  code: string;
  send(conn: string, msg: ServerMessage): void;
  rng?: Rng;
  /** tests: skip the "stand close enough" checks */
  noRange?: boolean;
  seed?: number;
  /** the practice trip: no feats, no clothes, no events, ends in the first harbour */
  tour?: boolean;
  /** ends one connection for good */
  hangUp?(conn: string): void;
  /** gives the founder of the trip a copy to keep (null = over) */
  /** stores the trip at once; false = there is no store */ keep?(): boolean;
  keepsake?(conn: string, run: unknown, info: SaveInfo | null): void;
}

/** No tags, no control characters, nothing invisible that turns the writing around; an emoji is never cut in half. */
export const clean = (s: string, max: number) => s.replace(/[\p{Cc}<>]/gu, " ").replace(/[\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "").replace(/\s+/g, " ").trim().slice(0, max).replace(/[\ud800-\udbff]$/, "").trim();

export abstract class RoomBase {
  readonly code: string;
  now = 0;
  protected opts: RoomOptions;
  protected rng: Rng;
  protected players = new Map<string, Player>();
  protected order = 0;
  protected dirty = true;
  readonly ledger = new Ledger();
  level: Level = lobbyLevel();
  protected tables: Table[] = [];
  protected props: Prop[] = [];
  protected st!: GameState;
  protected phaseUntil = 0;
  protected elapsed = 0;                       // seconds since the round began
  protected events: { at: number; id: EventId }[] = [];
  protected bellUntil = new Map<string, number>();
  protected itemsUsed = 0;
  protected history: Snap[] = [];
  protected serial = 0;

  constructor(opts: RoomOptions) { this.opts = opts; this.code = opts.code; this.rng = opts.rng ?? cryptoRng; }

  // ───────────────────────── people ─────────────────────────
  protected awakePlayers(): Player[] { return [...this.players.values()].filter((p) => p.conn !== null && !p.idle); }
  /** real people aboard, asleep or not */
  protected get crew() { let n = 0; for (const p of this.players.values()) if (!p.pub.bot) n++; return n; }
  protected awake(): string[] { return this.awakePlayers().map((p) => p.id); }
  protected everybody(list: string[]) { const a = this.awake().filter((id) => !this.players.get(id)?.pub.out); return a.length > 0 && a.every((id) => list.includes(id)); }
  protected near(p: Player, x: number, y: number, z: number, r: number) {
    return this.opts.noRange || (Math.hypot(p.body.x - x, p.body.z - z) <= r && Math.abs(p.body.y - y) < 2.2);
  }
  protected legless(p: Player): 0 | 1 | 2 { return p.pub.off.includes("legs") ? (p.pub.mild ? 2 : 1) : 0; }
  protected riding() { return !!this.st.departAt && this.now > this.st.departAt - TIMING.ride; }
  protected mods(p: Player): MoveMods {
    return {
      t: this.now, water: this.water(hallOf(p.body.y)), boots: p.bootsUntil > this.now, frozen: p.ragdollUntil > this.now || p.carriedBy.length > 0, boat: this.riding(), float: p.floatUntil > this.now,
      roll: this.legless(p), fizz: p.fizzUntil > this.now, slow: this.slowed(p), fast: this.st.event?.id === "band",
      ...(this.st.phase === "harbour" ? { parked: this.parkedNow(), wheels: this.driven(p.id) } : {}),
    };
  }
  private parks: { of: string; list: [number, number, number][] } = { of: "?", list: [] };
  /** The parked vehicles, worked out anew only when one has moved. */
  private parkedNow() { const l = this.st.vehicles, of = (l ?? []).map((v) => `${v.x},${v.z},${v.crew.length}`).join(); if (of !== this.parks.of) this.parks = { of, list: parked(l) }; return this.parks.list; }
  protected driven(pid: string) { return this.st.vehicles?.find((v) => v.crew[0] === pid)?.kind; }
  /** One person carries slowly; two are as quick as without a load. */
  protected slowed(p: Player) { for (const q of this.players.values()) if (q.carriedBy.length === 1 && q.carriedBy[0] === p.id) return true; return false; }

  /** Everybody gets their breath back and stands up again: a new place, a new try. */
  protected revived() { for (const p of this.players.values()) { if (p.pub.out) { p.ragdollUntil = 0; p.pub.hp = HEALTH.back; } p.breath = 0; delete p.pub.out; delete p.pub.air; } }
  /** Fewer or more points of health. Returns true when none are left. */
  protected health(p: Player, by: number): boolean {
    const at = Math.max(0, Math.min(HEALTH.full, (p.pub.hp ?? HEALTH.full) + by)), shown = Math.max(1, Math.round(at));
    if (at >= HEALTH.full) { if (p.pub.hp !== undefined) { delete p.pub.hp; this.dirty = true; } } else { if (Math.round(p.pub.hp ?? 100) !== shown) this.dirty = true; p.pub.hp = at || 0.01; }
    return at <= 0;
  }
  /** A drop from high up: some health, and a tumble. With none left one lies there for a while and gets up with a little. */
  protected landed(p: Player, vy: number) {
    if (vy > -HEALTH.safeFall || (this.st.phase !== "harbour" && this.st.phase !== "round") || this.st.rules.play || p.floatUntil > this.now) return;
    const gone = this.health(p, (vy + HEALTH.safeFall) * HEALTH.fall);
    this.knock(p, 0, 2, 0, true); this.fx("tumble", { pid: p.id });
    if (gone) { p.pub.hp = HEALTH.back; this.dirty = true; this.note("note.faint", { name: p.pub.name }, "bad"); }
  }
  /** Whoever keeps the head under water runs out of breath, then of health, and is out for the rest of the round. */
  protected breathe(dt: number) {
    let lost = false;
    for (const p of this.players.values()) {
      if (p.pub.out) { p.ragdollUntil = this.now + 60; continue; }
      const under = this.water(hallOf(p.body.y)) - p.body.y > AIR_LEFT.under && !p.pub.asleep, full = p.bootsUntil > this.now ? AIR_LEFT.boots : AIR_LEFT.seconds;
      p.breath = Math.max(0, p.breath + (under ? dt : -dt * AIR_LEFT.refill));
      const air = p.breath > 0 ? Math.max(0, Math.ceil((1 - p.breath / full) * 12) / 12) : undefined;
      if (air !== p.pub.air) { if (air === undefined) delete p.pub.air; else p.pub.air = air; this.dirty = true; }
      if (p.breath < full) continue;
      p.breath = full; if (!this.health(p, -HEALTH.drown * dt)) continue;
      this.release(p); this.drop(p); p.pub.out = true; delete p.pub.air; p.ragdollUntil = this.now + 60; p.emote = ""; lost = true;
      this.fx("tumble", { pid: p.id }); this.note("note.drowned", { name: p.pub.name }, "bad"); this.dirty = true;
    }
    return lost;
  }
  /** Water surface in one hall (world height). */
  water(hall = 0): number {
    if (this.st.phase === "round") return waterLevel(this.st.timeLeft, this.st.roundSeconds, hall, this.level.halls);
    if (this.st.phase === "harbour") return -1;
    return hallY(hall) + (this.st.phase === "payday" ? 0.6 : -1);
  }
  /** The first free place beside the others at the entrance, from the middle outwards: nobody ends up inside somebody else. */
  protected gap() {
    const s = this.level.spawn, taken = [...this.players.values()].filter((q) => Math.abs(q.body.z - s.z) < 0.8 && Math.abs(q.body.y - s.y) < 1.5).map((q) => q.body.x - s.x);
    const spots = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * 0.95);
    return spots.find((x) => taken.every((t) => Math.abs(t - x) > 0.6)) ?? 0;
  }
  protected place(p: Player, at: { x: number; y: number; z: number }) {
    const i = (p.order - 1) % 6;
    this.put(p, at.x + (i - 2.5) * 0.8, at.y, at.z);
  }
  protected put(p: Player, x: number, y: number, z: number) {
    Object.assign(p.body, newBody(x, y, z));
    this.opts.send(p.conn ?? "", { t: "fx", fx: "teleport", x, y, z, pid: p.id });
  }
  protected release(q: Player, throwIt = 0, yaw = 0) {
    if (!q.carriedBy.length) return;
    const c = this.players.get(q.carriedBy[0]);
    q.carriedBy = []; delete q.pub.carriedBy;
    if (c) { q.body.x = c.body.x - Math.sin(c.yaw) * 0.75; q.body.z = c.body.z - Math.cos(c.yaw) * 0.75; q.body.y = c.body.y + 0.2; }
    q.body.vx = -Math.sin(yaw) * throwIt; q.body.vz = -Math.cos(yaw) * throwIt; q.body.vy = throwIt ? 2.5 + throwIt * 0.25 : 0; q.body.grounded = false;
    this.dirty = true;
  }
  /** Impulse on a player; a hard hit makes them tumble. The client is told so its prediction follows. */
  protected knock(p: Player, vx: number, vy: number, vz: number, tumble: boolean) {
    this.release(p); this.letGo(p);
    p.body.vx = vx; p.body.vy = vy; p.body.vz = vz; p.body.grounded = false;
    if (tumble && this.now < p.safeUntil && p.ragdollUntil <= this.now) { p.body.vx *= 0.5; p.body.vz *= 0.5; return; }
    if (tumble) { p.ragdollUntil = this.now + PLAYER.ragdoll; p.safeUntil = p.ragdollUntil + PLAYER.safe; this.drop(p); this.fx("tumble", { pid: p.id }); this.loseHelmet(p); }
  }
  /** Lets go of everything: what was held stays in the room. */
  protected drop(p: Player) {
    const o = this.props.find((x) => x.id === p.carrying);
    if (o) o.held = "";
    p.carrying = "";
    for (const q of this.players.values()) if (q.carriedBy.includes(p.id)) { if (q.carriedBy.length > 1) { q.carriedBy = q.carriedBy.filter((x) => x !== p.id); q.pub.carriedBy = q.carriedBy; } else this.release(q); }
    for (const c of this.st?.chores ?? []) if (c.by === p.id) this.onRelease(p);
  }
  protected abstract onRelease(p: Player): void;
  protected abstract letGo(p: Player): void;
  protected abstract loseHelmet(p: Player): void;

  // ───────────────────────── money ─────────────────────────
  protected book(pid: string, reason: string, amount: number | bigint, id?: string): boolean {
    const ok = this.ledger.applyTransaction({ id: id ?? this.ledger.nextId(reason), pid, reason, amount });
    this.dirty = true; if (ok && this.st.phase === "round" && amount) this.flow.set(pid, (this.flow.get(pid) ?? 0) + Number(amount));
    return ok;
  }
  /** What everybody has put in or taken out since the last tick: it flies through the picture with the name. */
  private flow = new Map<string, number>();
  protected sendFlow() { if (!this.flow.size) return; for (const [pid, n] of this.flow) if (n) this.fx("cash", { pid, n }); this.flow.clear(); }
  protected get amp() { return ampOf(this.st.upgrades.amp); }
  /** sits at the table of the duel, see spice.ts */ protected fighting(_pid: string) { return false; }
  /** secret tasks listen here, see spice.ts */ protected spyItem(_p: Player) { /* nobody listens */ } protected spyJob(_pid: string) { /* nobody listens */ }
  /** what the crazy rule of the round does, see spice.ts */ protected crazyLimit() { return 1; } protected crazyPay(_p: Player | undefined, _game: GameId): { crazy?: number; back?: number } { return {}; }
  protected limitOf(t: Table) {
    if (this.st.rules.noLimit) return 0;
    return Math.round(nice(this.crazyLimit() * riskOf(this.st.rules).limit * HALL_STAKES[t.s.hall ?? 0].limit * (t.s.vip ? VIP.limit : 1) * wayLimit(t.s.game, t.s.way ?? t.s.desk?.way ?? firstWay(t.s.game, t.s.hall ?? 0)) * tableLimit(plainBill(this.st.bill, this.st.rules), t.s.game, this.st.rules.difficulty, this.crew, Math.max(0, this.level.halls - 1 - (this.level.tables.find((x) => x.id === t.s.id)?.deck ?? 0)))) * (1 + ITEMS.eelBonus * this.amp * t.s.boosts));
  }
  protected newTables(): Table[] {
    return this.level.tables.map((t) => {
      const table: Table = { s: { id: t.id, game: t.game, state: "idle", until: 0, startedAt: 0, flooded: false, bets: [], limit: 0, boosts: 0, hall: t.deck, ...(t.vip ? { vip: true } : {}) }, secret: {} };
      table.s.limit = this.limitOf(table);
      return table;
    });
  }
  protected isHigh(game: GameId) { return !!GAME_INFO[game].high; }

  // ───────────────────────── loose things ─────────────────────────
  protected prop(kind: string, x: number, y: number, z: number, id = `o${++this.serial}`): Prop { return { id, kind, x, y, z, vx: 0, vy: 0, vz: 0, held: "" }; }
  protected itemProp(item: ItemId, x: number, y: number, z: number): Prop { const o = this.prop(`i_${item}`, x, y, z); o.item = item; this.props.push(o); return o; }
  protected heldItem(p: Player): Prop | undefined { return this.props.find((o) => o.id === p.carrying); }

  // ───────────────────────── output ─────────────────────────
  protected broadcast(msg: ServerMessage) { for (const p of this.players.values()) if (p.conn !== null) this.opts.send(p.conn, msg); }
  protected note(key: string, p?: Note["p"], kind: "good" | "bad" | "info" = "info") { this.broadcast({ t: "note", n: { key, p }, kind }); }
  protected tell(p: Player, key: string, kind: "good" | "bad" | "info" = "bad", q?: Note["p"]) { if (p.conn) this.opts.send(p.conn, { t: "note", n: { key, p: q }, kind }); }
  protected fx(fx: string, extra?: { pid?: string; n?: number; table?: string; x?: number; y?: number; z?: number; to?: string; pair?: number[] }) { this.broadcast({ t: "fx", fx, ...extra }); }
  /** Medals live on the devices; the server only says when one is earned. */
  protected feat(id: FeatId, pid?: string) { if (this.opts.tour || this.st.rules.play) return; if (!pid) return this.broadcast({ t: "feat", id }); const p = this.players.get(pid); if (p?.conn) this.opts.send(p.conn, { t: "feat", id }); }

  /** Without a clock the round still has an inner length; stakes use it up instead of seconds. */
  protected roundLength() { return this.st.rules.minutes * 60 || TIDE.seconds; }
  protected get tide() { return this.st.rules.minutes === 0; }
  /** When the founder gets the next copy of the trip (0 = nothing planned) */
  protected keepAt = 0;
  protected keepSoon(wait = 1.5) { this.keepAt = this.keepAt ? Math.min(this.keepAt, this.now + wait) : this.now + wait; }
  protected tideTo = 0;
  /** One stake was placed: without a clock the water comes closer. */
  protected raiseTide() { if (this.tide) this.tideTo = Math.max(1, this.tideTo - this.st.roundSeconds / (TIDE.base + TIDE.stakes * Math.max(1, this.awake().length))); }
  protected get floodMarks() { return [this.st.roundSeconds * TIMING.flood1At, this.st.roundSeconds * TIMING.flood2At]; }
  protected get lateFlood() { return this.st.roundSeconds * TIMING.flood3At; }
}
