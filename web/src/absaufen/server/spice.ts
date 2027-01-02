// The crazy rule of a round, secret tasks, pearls, bets on friends, duels, the last chance and the prizes. The numbers are in shared/spice.ts.
import { type GameId } from "../shared/balance";
import { cityHouse } from "../shared/city";
import type { MoveMods } from "../shared/movement";
import { inBoat, type TableSpot } from "../shared/level";
import type { BetInfo, ClientMessage, TableState } from "../shared/protocol";
import { blankTrip, CARDS, chosen, CRAZY_IDS, crazyOf, CREW_CARDS, DUEL, DUEL_AT, gripOf, HOUSE, LAST, lastChance, PEARLS, pearlsOf, prizes, pushOf, SPY_CREW, SPY_GOAL, SPY_IDS, TIP_IDS, tipFactor, tipWinners, type DuelSide, type Mine, type SpyId, type SpyState } from "../shared/spice";
import type { Player } from "./base";
import { RoomMates } from "./mates";

/** What only the server knows; it goes into the sealed file of the trip. */
export interface SpiceSave { spies: [string, SpyState][]; tips: [string, { who: string; n: number }][]; swaps: number; house: number }

export abstract class RoomSpice extends RoomMates {
  private spies = new Map<string, SpyState>();
  private tips = new Map<string, { who: string; n: number }>();
  private swaps = 0; private housed = 0;
  /** wins and losses in a row, for the secret tasks */ private row = new Map<string, number>();
  /** quick: when the lamp goes on; nobody is told */ private lampAt = 0; private closeAt = 0; private botAt = 0;

  protected get plainTrip() { return !this.opts.tour && !this.st.rules.play; }
  protected spiceSave(): SpiceSave { return { spies: [...this.spies], tips: [...this.tips], swaps: this.swaps, house: this.housed }; }
  protected spiceLoad(s?: SpiceSave) { if (!s) return; this.spies = new Map(s.spies); this.tips = new Map(s.tips); this.swaps = s.swaps; this.housed = s.house; if (this.st.duel) { this.refund(); delete this.st.duel; } }
  protected spiceReset() { this.spies.clear(); this.tips.clear(); this.row.clear(); this.swaps = this.housed = 0; }
  /** Each person gets the own secrets and nobody else's. */
  protected sendMine(p: Player) { if (!p.conn) return; const mine: Mine = {}, spy = this.spies.get(p.id), tip = this.tips.get(p.id); if (spy) mine.spy = { ...spy }; if (tip) mine.tip = { ...tip }; this.opts.send(p.conn, { t: "mine", m: mine }); }
  private allMine() { for (const p of this.players.values()) this.sendMine(p); }
  private get aboardAll() { return [...this.players.values()].filter((p) => p.pub.bot || p.conn !== null); }
  private purse(pid: string, by = 0) { if (pid === HOUSE) return 99; const l = (this.st.pearls ??= {}); l[pid] = Math.max(0, pearlsOf(this.st, pid) + by); this.dirty = true; return l[pid]; }
  private tripOf(pid: string) { const t = (this.st.trip ??= {}); return (t[pid] ??= blankTrip()); }

  // ───────────────────────── the harbour before a round ─────────────────────────
  protected freshSpice() {
    const st = this.st; delete st.crazy; delete st.tip; delete st.duel; delete st.last; this.swaps = this.housed = 0; this.tips.clear(); this.spies.clear(); this.row.clear(); if (!this.plainTrip) return;
    const alone = this.players.size < 2;
    if (st.rules.crazy) { const pool = CRAZY_IDS.filter((id) => !(alone && CREW_CARDS.includes(id)) && !(id === "bigfish" && st.rules.noLimit)), cards = Array.from({ length: CARDS }, () => pool.splice(this.rng.int(pool.length), 1)[0]); st.crazy = { cards, votes: {} }; }
    st.tip = { q: TIP_IDS[this.rng.int(TIP_IDS.length)], in: [] }; for (const p of this.players.values()) this.purse(p.id); this.allMine();
  }
  /** The boat has landed: now the rule counts, and everybody gets a secret. */
  protected seasonRound() {
    const st = this.st; this.callOff(); delete st.reveal; if (!this.plainTrip) return; const c = st.crazy;
    if (c) {
      const rule = st.rules.crazy === 2 ? c.cards[this.rng.int(c.cards.length)] : chosen(c, (n) => this.rng.int(n)); if (rule) c.rule = rule;
      if (rule) this.note("note.crazy", { crazy: rule }, "info");
    }
    if (st.rules.spy) for (const p of this.players.values()) if (!p.pub.bot) this.deal(p);
    this.allMine();
  }
  /** The favourite table is drawn from what really stands in the halls. */
  protected drawFavourite(tables: TableSpot[]) { const c = this.st.crazy; if (c?.rule !== "favourite") return; const games = [...new Set(tables.filter((t) => t.game !== "allin").map((t) => t.game))]; c.game = games[this.rng.int(games.length)]; }
  private deal(p: Player) { const pool = SPY_IDS.filter((id) => !(this.players.size < 2 && SPY_CREW.includes(id)) && !(id === "allin" && this.st.rules.noLimit)); this.spies.set(p.id, { id: pool[this.rng.int(pool.length)], n: 0, done: false }); }

  // ───────────────────────── what a rule changes ─────────────────────────
  protected override roundLength() { return Math.round(super.roundLength() * (crazyOf(this.st).time ?? 1)); }
  protected override crazyLimit() { return crazyOf(this.st).limit ?? 1; }
  protected override mods(p: Player): MoveMods { const m = super.mods(p), c = this.st.phase === "harbour" ? {} : crazyOf(this.st); if (c.moon) m.moon = true; if (c.fast) m.fast = true; if (this.fighting(p.id)) m.frozen = true; return m; }
  /** Share on top of a win at this table, and the share of a loss that comes back. */
  protected override crazyPay(p: Player | undefined, game: GameId): { crazy?: number; back?: number } {
    const c = crazyOf(this.st); let win = c.win ?? 0;
    if (c.near && !(p && [...this.players.values()].some((q) => q !== p && !q.pub.asleep && (this.opts.noRange || this.dist(p, q) <= c.near!)))) win = 0;
    if (c.one && game !== this.st.crazy?.game) win = 0;
    return { crazy: win, back: c.back };
  }

  // ───────────────────────── secret tasks ─────────────────────────
  private spyOn(pid: string, id: SpyId, n = 1, reset = false) {
    const s = this.spies.get(pid); if (!s || s.id !== id || s.done || this.st.phase !== "round") return;
    s.n = reset ? n : s.n + n; if (s.n >= SPY_GOAL[id]) { s.n = SPY_GOAL[id]; s.done = true; const p = this.players.get(pid); if (p) this.tell(p, "note.spyDone", "good"); } const p = this.players.get(pid); if (p) this.sendMine(p);
  }
  protected override settle(t: TableState, bet: BetInfo, factor: number, tags: string[]) {
    super.settle(t, bet, factor, tags); if (!this.players.has(bet.pid)) return;
    const net = (bet.paid ?? 0) - (bet.free ? 0 : bet.amount), was = this.row.get(bet.pid) ?? 0, now = net > 0 ? Math.max(0, was) + 1 : net < 0 ? Math.min(0, was) - 1 : was; this.row.set(bet.pid, now);
    this.spyOn(bet.pid, "loss3", Math.max(0, -now), true); this.spyOn(bet.pid, "win2", Math.max(0, now), true); this.spyOn(bet.pid, "games3", Object.keys(this.dayOf(bet.pid).games ?? {}).length, true);
    if (net >= this.st.bill * 0.2) this.spyOn(bet.pid, "bigwin"); if (bet.all) this.spyOn(bet.pid, "allin");
  }
  protected override knock(p: Player, vx: number, vy: number, vz: number, tumble: boolean) { const down = p.ragdollUntil > this.now; super.knock(p, vx, vy, vz, tumble); if (tumble && !down && p.ragdollUntil > this.now && this.st.phase === "round") { this.tripOf(p.id).falls++; this.spyOn(p.id, "fall2"); } }
  protected override onPush(p: Player, yaw: number, force = 7) { const hit = (q: Player) => q !== p && Math.hypot(q.body.x - p.body.x, q.body.z - p.body.z) < 2.4, was = [...this.players.values()].filter(hit).map((q) => [q, q.body.vx, q.body.vz] as const); super.onPush(p, yaw, force); if (was.some(([q, x, z]) => q.body.vx !== x || q.body.vz !== z)) this.spyOn(p.id, "shove2"); }
  protected spyDance(p: Player) { this.spyOn(p.id, "dance2"); }
  protected override spyItem(p: Player) { this.spyOn(p.id, "item"); }
  protected override spyJob(pid: string) { this.spyOn(pid, "jobs2"); }

  /** The round is over: secrets come to light, bets are paid, and the day goes into the book of the trip. */
  protected closeDay() {
    const st = this.st, rows = st.day?.rows ?? {}; if (!this.plainTrip) return;
    for (const [pid, r] of Object.entries(rows)) { const t = this.tripOf(pid); t.net += r.net; t.bets += r.bets; t.chores += r.chores; t.win = Math.max(t.win, r.win); t.loss = Math.max(t.loss, r.loss); }
    for (const [pid, s] of this.spies) if (!s.done) { const net = rows[pid]?.net ?? 0; if ((s.id === "plus" && net > 0) || (s.id === "minus" && net < 0)) { s.n = 1; s.done = true; } }
    const crew = [...this.players.keys()], q = st.tip?.q, winners = q ? tipWinners(q, rows, crew, st.bill) : [], back = tipFactor(crew.length);
    const tips = [...this.tips].map(([pid, t]) => { const gone = !this.players.has(t.who), paid = gone || (!winners.length && crew.length > 1) ? t.n : winners.includes(t.who) ? t.n * back : 0; /* nobody is right: the stake comes back */ if (paid) this.purse(pid, paid); return { pid, ...t, paid }; });
    const spies = [...this.spies].map(([pid, s]) => { if (s.done) { this.purse(pid, PEARLS.spy); this.tripOf(pid).spies++; } return { pid, id: s.id, done: s.done }; });
    st.reveal = { round: st.round, ...(tips.length && q ? { q } : {}), winners, tips, spies }; this.tips.clear(); this.spies.clear(); this.row.clear(); this.allMine();
  }
  protected payPearls() { if (this.plainTrip) for (const p of this.players.values()) this.purse(p.id, PEARLS.paid); }
  protected award() { if (this.plainTrip) this.st.prizes = prizes([...this.players.values()].filter((p) => p.pub.bot || p.conn !== null || this.st.trip?.[p.id]).map((p) => p.pub), this.st.trip ?? {}, this.st.pearls ?? {}); }

  // ───────────────────────── the last chance ─────────────────────────
  /** True if the wheel takes over; only once on a trip. */
  protected offerLast(): boolean {
    const st = this.st; if (!st.rules.last || st.lastUsed || !this.plainTrip) return false;
    st.lastUsed = true; st.levers = []; st.last = { chance: lastChance(this.ledger.money, st.bill) }; this.phaseUntil = this.now + LAST.wait; this.fx("last_open"); this.dirty = true; return true;
  }
  /** "wait" = it goes on, otherwise how it ended. */
  protected tickLast(): "wait" | "won" | "lost" {
    const st = this.st, l = st.last!;
    if (l.at === undefined) {
      if (this.everybody(st.levers) || (this.now >= this.phaseUntil && st.levers.length)) { l.at = this.now; this.phaseUntil = this.now + LAST.spin + LAST.show; this.fx("last_spin"); this.dirty = true; }
      else if (this.now >= this.phaseUntil) return "lost"; // nobody dared
      return "wait";
    }
    if (l.stop === undefined && this.now >= l.at + LAST.spin - 3) { // drawn while the wheel already turns; the browsers need it to let it run out in the right place
      l.stop = this.rng.float(); this.dirty = true;
    }
    if (l.won === undefined && this.now >= l.at + LAST.spin) { l.won = l.stop! < l.chance; const all = this.ledger.exact; if (l.won) this.book("", "last", st.bill - this.ledger.money); else if (all > 0n) this.book("", "last", -all); this.fx(l.won ? "last_won" : "last_lost"); this.dirty = true; }
    return this.now < this.phaseUntil ? "wait" : l.won ? "won" : "lost";
  }

  // ───────────────────────── the shops ─────────────────────────
  private inShop(p: Player, id: "bets" | "duel") { const h = cityHouse(id); return !!this.opts.noRange || (p.body.x > h.x0 - 1 && p.body.x < h.x1 + 1 && p.body.z > h.z0 && p.body.z < h.z1 + 2.5); }
  protected onSpice(p: Player, m: Extract<ClientMessage, { t: "spice" }>) {
    const st = this.st; if (!this.plainTrip || st.phase !== "harbour") return; const n = m.n ?? 0;
    switch (m.do) {
      case "card": { const c = st.crazy; if (!c || st.rules.crazy !== 1 || n >= c.cards.length || this.riding()) return; if (c.votes[p.id] === n) delete c.votes[p.id]; else c.votes[p.id] = n; this.fx("card", { pid: p.id }); this.keepSoon(); return; }
      case "swap": { if (!this.inShop(p, "bets")) return this.tell(p, "err.tooFar"); if (this.swaps >= PEARLS.swaps) return this.tell(p, "err.swaps"); if (this.purse(p.id) < PEARLS.swap) return this.tell(p, "err.pearls"); this.swaps++; this.purse(p.id, -PEARLS.swap); this.addMarks(1); this.note("note.swap", { name: p.pub.name }, "good"); this.fx("buy", { pid: p.id }); this.keepSoon(); return; }
      case "tip": {
        const who = m.who ?? "", stake = n; if (!st.tip || !this.inShop(p, "bets")) return this.tell(p, "err.tooFar"); if (this.tips.has(p.id) || this.riding()) return;
        if (!this.players.has(who) || (who === p.id && this.players.size > 1)) return this.tell(p, "err.pick"); if (!(PEARLS.stakes as readonly number[]).includes(stake)) return; if (this.purse(p.id) < stake) return this.tell(p, "err.pearls");
        this.purse(p.id, -stake); this.tips.set(p.id, { who, n: stake }); st.tip.in.push(p.id); this.sendMine(p); this.note("note.tip", { name: p.pub.name, n: stake }, "info"); this.fx("stamp", { pid: p.id }); this.keepSoon(); return;
      }
      case "duel": {
        if (st.duel && st.duel.phase !== "over") return this.tell(p, "err.busy"); if (!this.inShop(p, "duel")) return this.tell(p, "err.tooFar"); if (!m.kind || !(PEARLS.stakes as readonly number[]).includes(n) || this.riding()) return; if (this.purse(p.id) < n) return this.tell(p, "err.pearls");
        st.duel = { kind: m.kind, stake: n, a: { pid: p.id, won: 0 }, phase: "wait", at: this.now, tilt: 0, go: 1 }; this.seatAt(p, -1); this.note("note.duel", { name: p.pub.name, n }, "info"); this.fx("duel_open", { pid: p.id }); this.dirty = true; return;
      }
      case "join": case "house": {
        const d = st.duel; if (!d || d.phase !== "wait") return; let who = p.id;
        if (m.do === "house") { if (d.a.pid !== p.id) return; const mate = this.aboardAll.find((q) => q.pub.bot && this.purse(q.id) >= d.stake); if (!mate && this.housed >= DUEL.house) return this.tell(p, "err.house"); if (mate) { who = mate.id; this.seatAt(mate, 1); } else { who = HOUSE; this.housed++; } }
        else { if (d.a.pid === p.id) return; if (!this.inShop(p, "duel")) return this.tell(p, "err.tooFar"); if (this.purse(p.id) < d.stake) return this.tell(p, "err.pearls"); this.seatAt(p, 1); }
        if (this.purse(d.a.pid) < d.stake) { delete st.duel; return; }
        this.purse(d.a.pid, -d.stake); if (who !== HOUSE) this.purse(who, -d.stake); d.b = { pid: who, won: 0 }; this.nextGo(); this.fx("duel_start"); return;
      }
      case "leave": { const d = st.duel, side = d && [d.a, d.b].find((x) => x?.pid === p.id); if (!d || !side) return; if (d.phase === "wait" || d.phase === "over") { delete st.duel; this.dirty = true; return; } this.win(side === d.a ? d.b! : d.a); return; }
      case "hit": this.onHit(p.id, m.at, m.ms);
    }
  }
  private seatAt(p: Player, side: -1 | 1) { this.release(p); this.drop(p); this.put(p, DUEL_AT.x + side * DUEL_AT.side, 0, DUEL_AT.z); p.yaw = side < 0 ? -Math.PI / 2 : Math.PI / 2; }
  /** Both hands are on the table: nobody walks away. */
  protected override fighting(pid: string) { const d = this.st.duel; return !!d?.b && d.phase !== "over" && d.phase !== "wait" && (d.a.pid === pid || d.b.pid === pid); }
  private refund() { const d = this.st.duel; if (d?.b && d.phase !== "over") { this.purse(d.a.pid, d.stake); if (d.b.pid !== HOUSE) this.purse(d.b.pid, d.stake); } }
  /** The boat leaves in the middle of it: everybody gets the stake back. */
  private callOff() { this.refund(); delete this.st.duel; }
  private nextGo() { const d = this.st.duel!; d.phase = "count"; d.at = this.now + DUEL.count; d.tilt = 0; for (const s of [d.a, d.b!]) { delete s.ms; delete s.foul; delete s.dice; delete s.q; delete s.at; } this.dirty = true; }
  private win(s: DuelSide) {
    const st = this.st, d = st.duel!; d.phase = "over"; d.at = this.now; d.winner = s.pid; if (s.pid !== HOUSE) { this.purse(s.pid, d.stake * 2); this.tripOf(s.pid).duels++; st.champ = s.pid; }
    const name = (id: string) => this.players.get(id)?.pub.name ?? "", lost = s === d.a ? d.b! : d.a; if (s.pid === HOUSE) this.note("note.duelHouse", { name: name(lost.pid) }, "bad"); else this.note("note.duelWon", { name: name(s.pid), n: d.stake * 2 }, "good"); this.fx("duel_won", { pid: s.pid }); this.keepSoon(); this.dirty = true;
  }
  /** One go is decided: a point, or nothing if both were level. */
  private goDone(s: DuelSide | null) { const d = this.st.duel!; if (s) s.won++; d.phase = "show"; d.at = this.now; this.fx(s ? "duel_point" : "duel_level", { pid: s?.pid }); this.dirty = true; }
  private other(s: DuelSide) { const d = this.st.duel!; return s === d.a ? d.b! : d.a; }

  private onHit(pid: string, at?: number, ms?: number) {
    const d = this.st.duel, s = d && [d.a, d.b].find((x) => x?.pid === pid); if (!d?.b || !s) return;
    if (d.kind === "quick") {
      if (d.phase === "calm" && s.ms === undefined) { if (this.now >= this.lampAt) return; s.foul = true; return this.goDone(this.other(s)); }
      if (d.phase !== "play" || s.ms !== undefined) return; const since = (this.now - d.at) * 1000; // the browser measures from the moment it showed the lamp; the line may only explain part of the rest
      s.ms = Math.round(Math.max(DUEL.human, Math.min(since, Math.max(since - 600, ms ?? since)))); this.fx("duel_hit", { pid }); if (!this.closeAt) this.closeAt = this.now + DUEL.grace; this.dirty = true;
    } else if (d.kind === "arm") {
      if (d.phase !== "play") return; const t = Math.max(this.now - 0.4, Math.min(this.now, at ?? this.now)); if (s.at !== undefined && t - s.at < DUEL.rest) return;
      s.q = Math.round(gripOf(t - d.at) * 100) / 100; s.at = t; d.tilt = Math.max(-1, Math.min(1, d.tilt + (s === d.a ? -1 : 1) * pushOf(s.q))); this.fx("duel_push", { pid, n: Math.round(s.q * 100) }); this.dirty = true;
    } else if (d.phase === "play" && !s.dice) { s.dice = [1 + this.rng.int(6), 1 + this.rng.int(6)]; s.at = this.now; this.fx("duel_roll", { pid }); this.dirty = true; }
  }
  /** Every tick in the harbour. */
  protected updateDuel() {
    const st = this.st, d = st.duel; if (!d) return; const a = this.players.get(d.a.pid), b = d.b && this.players.get(d.b.pid);
    if (d.phase === "wait") { if (!a || a.pub.asleep || inBoat(a.body.x, a.body.z) || Math.hypot(a.body.x - DUEL_AT.x, a.body.z - DUEL_AT.z) > 6) { delete st.duel; this.dirty = true; } return; }
    if (d.phase === "over") { if (this.now > d.at + DUEL.over) { delete st.duel; this.dirty = true; } return; }
    const sides = [d.a, d.b!]; if (!a || a.pub.asleep) return this.win(d.b!); if (d.b!.pid !== HOUSE && (!b || b.pub.asleep)) return this.win(d.a); const bot = sides.find((s) => s.pid === HOUSE || this.players.get(s.pid)?.pub.bot);
    if (d.phase === "count") {
      if (this.now < d.at) return; this.closeAt = 0; this.dirty = true;
      if (d.kind === "quick") { d.phase = "calm"; d.at = this.now; this.lampAt = this.now + DUEL.calm[0] + this.rng.float() * (DUEL.calm[1] - DUEL.calm[0]); } else { d.phase = "play"; d.at = this.now; this.botAt = this.now + 0.6 + this.rng.float(); }
    } else if (d.phase === "calm") { if (this.now >= this.lampAt) { d.phase = "play"; d.at = this.now; this.botAt = this.now + 0.26 + this.rng.float() * 0.3; this.fx("duel_lamp"); this.dirty = true; } }
    else if (d.phase === "play") {
      if (d.kind === "quick") {
        if (bot && this.now >= this.botAt && bot.ms === undefined) this.onHit(bot.pid, undefined, (this.botAt - d.at) * 1000);
        if ((this.closeAt && this.now >= this.closeAt) || sides.every((s) => s.ms !== undefined)) { const [x, y] = sides.map((s) => s.ms ?? 1e9); this.goDone(x === y ? null : x < y ? d.a : d.b!); } else if (this.now > d.at + DUEL.sleep) this.goDone(null);
      } else if (d.kind === "arm") {
        if (bot && this.now >= this.botAt) { const good = gripOf(this.now - d.at); if (good > 0.5 + this.rng.float() * 0.5) { this.onHit(bot.pid, this.now); this.botAt = this.now + DUEL.rest + 0.25 + this.rng.float() * 0.75; } }
        if (Math.abs(d.tilt) >= 1) { const s = d.tilt < 0 ? d.a : d.b!; s.won = DUEL.need; this.goDone(s); s.won = DUEL.need; } else if (this.now > d.at + DUEL.long) { const s = d.tilt < 0 ? d.a : d.tilt > 0 ? d.b! : null; this.goDone(s); if (s) s.won = DUEL.need; }
      } else {
        if (bot && this.now >= this.botAt && !bot.dice) this.onHit(bot.pid); if (this.now > d.at + 12) for (const s of sides) if (!s.dice) this.onHit(s.pid);
        if (sides.every((s) => s.dice && this.now > s.at! + 1.1)) { const [x, y] = sides.map((s) => s.dice![0] + s.dice![1]); this.goDone(x === y ? null : x > y ? d.a : d.b!); }
      }
    } else if (this.now > d.at + DUEL.show) { const s = sides.find((x) => x.won >= DUEL.need); if (s) this.win(s); else { d.go++; this.nextGo(); } }
  }
}
