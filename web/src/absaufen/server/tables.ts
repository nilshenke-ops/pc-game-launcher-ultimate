// Betting, settling and everything that listens to results: tasks, orders of the creditor, medals, the cash book.
import { FIELD_ODDS, firstWay, kenoPick } from "../shared/ways";
import { leastOf } from "../shared/spots";
import { ITEMS, MARKS, MIN_BET, EVENTS, FLOOD, MOMENTS, ROULETTE_RED, SONG, UPGRADES, type GameId, type TaskId } from "../shared/balance";
import { CHIP_FEATS, GAME_WINS, gameFeat, questBet, questById, questFeat, questResult, RED } from "../shared/quests";
import { hallY, type TableSpot } from "../shared/level";
import { DAY_ENTRIES, type DayEntry, type ActionId, type BetInfo, type DayRow, type TableState } from "../shared/protocol";
import { MODULES } from "./games";
import { baseReset, type ActionData, type GameCtx, type Table } from "./games/types";
import { RoomBase, type Player } from "./base";
import { payout } from "./payout";

const DRAWN_FIRST = new Set<GameId>(["slots", "roulette", "helm", "cannon", "crabs", "dice", "baccarat", "plinko", "keno", "depth"]);
export abstract class RoomTables extends RoomBase {
  protected ctx(): GameCtx { return this.ctxAt(); }
  protected ctxAt(table?: string): GameCtx {
    return {
      now: this.now, rng: this.rng,
      awake: () => this.awake(),
      settle: (t, b, f, tags) => this.settle(t, b, f, tags ?? []),
      refund: (t, b) => { if (!b.free) this.book(b.pid, "refund", b.amount, `refund:${t.id}:${b.pid}:${b.pick}:${this.ledger.nextId("r")}`); b.paid = b.free ? 0 : b.amount; },
      raise: (t, b, amount) => {
        const p = this.players.get(b.pid);
        if (this.ledger.money < amount) { if (p) this.tell(p, "err.notEnough"); return false; }
        const ok = this.book(b.pid, t.game, -amount); if (ok) { this.st.stats.wagered += amount; this.questBet(t.game, amount); } return ok;
      },
      note: (key, p, kind) => this.note(key, p, kind),
      fx: (fx, extra) => this.fx(fx, { table, ...extra }),
      name: (pid) => this.players.get(pid)?.pub.name ?? "?",
    };
  }

  protected dist(a: Player, b: Player) { return Math.abs(a.body.y - b.body.y) > 2.2 ? 99 : Math.hypot(a.body.x - b.body.x, a.body.z - b.body.z); }
  /** How well somebody sings close by (0…1). */
  private song(p: Player): number {
    let best = 0;
    for (const a of this.st.auras) if (a.kind === "mic" && a.until > this.now) {
      const s = this.players.get(a.pid);
      if (s && (this.opts.noRange || this.dist(p, s) <= ITEMS.micRange)) best = Math.max(best, this.now - s.singHit < SONG.keep ? 1 : 0.5);
    }
    return best;
  }
  private shielded(p: Player) { return this.st.auras.some((a) => { const s = a.at ?? this.players.get(a.pid)?.body; return a.kind === "figure" && a.until > this.now && !!s && (this.opts.noRange || (Math.hypot(p.body.x - s.x, p.body.z - s.z) <= ITEMS.figureRange && Math.abs(p.body.y - s.y) < 3)); }); }

  /** For the figures at the end of the day. A long day is pressed together: the oldest entry goes into the next one of the same person. */
  protected tally(pid: string, n: number, what: DayEntry[3]) {
    if (!n) return;
    this.dayOf(pid); const day = this.st.day!, log = (day.log ??= []);
    log.push([Math.max(0, Math.round(this.now - (day.from ?? this.now))), pid, n, what]);
    if (log.length <= DAY_ENTRIES) return;
    for (let i = 0; i < log.length; i++) { const next = log.findIndex((e, j) => j > i && e[1] === log[i][1] && (e[3] === "job") === (log[i][3] === "job")); if (next > 0) { log[next] = [log[next][0], log[next][1], log[next][2] + log[i][2], log[next][3]]; log.splice(i, 1); return; } }
  }
  /** The line of a person in today's report. */
  protected dayOf(pid: string): DayRow {
    const day = (this.st.day ??= { round: this.st.round, rows: {} });
    return (day.rows[pid] ??= { bets: 0, net: 0, win: 0, winGame: "", loss: 0, lossGame: "", chores: 0 });
  }
  private brokeSaid = false;
  /** Nothing in the till and nothing on the tables: the whole crew hears it, once. */
  protected checkBroke() {
    if (this.ledger.money > 0) { this.brokeSaid = false; return; }
    if (this.brokeSaid || this.openStakes() > 0 || this.st.phase !== "round") return;
    this.brokeSaid = true; this.fx("broke"); this.note("note.broke", {}, "bad");
  }

  protected settle(t: TableState, bet: BetInfo, factor: number, tags: string[]) {
    const st = this.st, p = this.players.get(bet.pid), up = st.upgrades;
    // These games draw at the start, and the browsers are told so that wheel, reels and crabs run to the right place. Whatever is
    // used after that counts from the next game on: nobody can look first and insure afterwards.
    const inTime = (x: Player | undefined, k: keyof Player["usedAt"]) => !DRAWN_FIRST.has(t.game) || !x || x.usedAt[k] <= t.startedAt;
    const camera = p && [...this.players.values()].find((c) => c.cameraUntil > this.now && inTime(c, "camera") && (this.opts.noRange || this.dist(c, p) <= ITEMS.cameraRange));
    const r = payout(bet.amount, factor, {
      hook: p?.hook && inTime(p, "hook"), fizz: !!p && p.fizzUntil > this.now && inTime(p, "fizz"), camera: !!camera, hubris: up.hubris, amp: up.amp, mic: p ? this.song(p) : 0,
      happy: st.happyGame === t.id && st.happyUntil > this.now, figure: !!p && this.shielded(p), police: p?.police && inTime(p, "police"), insure: up.insure, free: bet.free, ...this.crazyPay(p, t.game),
    });
    bet.paid = r.paid;
    if (r.paid > 0) this.book(bet.pid, t.game, r.paid, `pay:${t.id}:${bet.pid}:${bet.pick}:${t.startedAt}:${this.ledger.nextId("p")}`);
    const name = p?.pub.name ?? "?", net = r.net;
    if (p && r.usedHook) { p.hook = false; this.note("note.hook", { name }, "good"); }
    if (p && r.usedPolice) { p.police = false; this.note("note.police", { name }, "info"); }
    if (camera && r.usedCamera) { camera.cameraUntil = 0; this.fx("photo", { pid: camera.id, table: t.id, n: Math.max(0, net) }); this.dayOf(camera.id); if (net > (st.day!.photo?.amount ?? 0)) st.day!.photo = { pid: camera.id, amount: net }; this.note("note.photo", { name: camera.pub.name }, "good"); }
    if (net > 0) {
      st.stats.won += net; for (const x of this.players.values()) this.chipFeats(x, net);
      if (net > st.stats.best) { st.stats.best = net; st.stats.bestName = name; st.stats.bestGame = t.game; }
      this.note("note.won", { name, amount: net, game: t.game }, "good");
      if (p) {
        p.lastWin = net; p.lastLoss = 0; p.wonTables.add(t.id);
        if ((p.gameWins[t.game] = (p.gameWins[t.game] ?? 0) + 1) === GAME_WINS) this.feat(gameFeat(t.game), p.id);
        this.task("tables3", new Set([...this.players.values()].flatMap((x) => [...x.wonTables])).size, true);
      }
      if (r.paid >= st.bill * 0.5) this.task("bigwin", 1);
      if (bet.all) this.task("allinbet", 1);
      if (net < st.bill * MOMENTS.win) this.fx("won", { pid: bet.pid, table: t.id, n: net });
      else this.fx(net >= st.bill * MOMENTS.jackpot ? "jackpot" : "bigwin", { pid: bet.pid, table: t.id, n: net });
      this.lucky(net);
      const ev = st.event;
      if (ev?.id === "moray" && ev.table === t.id && net >= st.bill * EVENTS.morayMin) { delete st.event; this.addMarks(1); this.taskMarks += 1; this.note("note.moray", { name }, "good"); this.fx("moray_claps", { table: t.id }); }
    } else if (net < 0) {
      st.stats.lost -= net;
      if (p) { p.lastLoss = -net; p.lastWin = 0; }
      this.note("note.lost", { name, amount: -net, game: t.game }, "bad");
      this.fx(-net >= st.bill * MOMENTS.loss ? "bigloss" : "lose", { pid: bet.pid, table: t.id, n: -net });
    }
    if (p) { const d = this.dayOf(p.id); this.tally(p.id, net, t.game); d.net += net; { const g = (d.games ??= {}), o = g[t.game] ?? [0, 0]; g[t.game] = [o[0] + 1, o[1] + net]; } if (net > d.win) { d.win = net; d.winGame = t.game; } if (-net > d.loss) { d.loss = -net; d.lossGame = t.game; } }
    if (r.saved > 0) this.note("note.saved", { name, amount: r.saved }, "info");
    if (p) { st.book = [{ n: (st.book[0]?.n ?? 0) + 1, name, game: t.game, net, at: Math.round(this.elapsed) }, ...st.book].slice(0, 24); st.sums[p.id] = (st.sums[p.id] ?? 0) + net; }
    this.questResult(t.game, bet, factor, net, tags);
    this.checkBroke();
  }

  /** Chips won over all trips: the device tells its old total once, everything after that is counted here. */
  protected chipFeats(p: Player, net: number) {
    const was = p.life; p.life = Math.min(9e15, was + net);
    for (const [id, goal] of CHIP_FEATS) if (was < goal && p.life >= goal) this.feat(id, p.id);
  }
  private lucky(net: number) {
    const st = this.st, n = st.upgrades.lucky ?? 0;
    if (!n || st.luckyMarks >= UPGRADES.luckyMax || net < st.bill * UPGRADES.luckyMin || this.rng.float() >= UPGRADES.luckyChance * n) return;
    st.luckyMarks++; this.addMarks(1); this.note("note.lucky", {}, "good"); this.fx("task");
  }
  protected addMarks(n: number) { this.st.marks += n; this.st.stats.earned += Math.max(0, n); this.dirty = true; }

  // ───────────────────────── orders ─────────────────────────
  private questBet(game: GameId, amount: number) { const q = this.st.quest; if (q?.taken) { q.progress = questBet(q, game, amount / this.st.bill); this.questCheck(); } }
  private questResult(game: GameId, bet: BetInfo, factor: number, profit: number, tags: string[]) {
    const q = this.st.quest;
    if (!q?.taken || q.done) return;
    const d = questById(q.id)!;
    // red on the wheel is remembered as a pick so the order can ask for it
    const pick = game === "roulette" && bet.pick <= 36 && ROULETTE_RED.includes(bet.pick) && d.picks?.includes(RED) ? RED : bet.pick;
    q.progress = questResult(q, { game, amount: bet.amount, factor, profit, pick, share: bet.amount / this.st.bill, tags });
    this.questCheck();
  }
  private questCheck() {
    const q = this.st.quest!, d = questById(q.id)!;
    this.dirty = true;
    if (q.done || q.progress < d.goal - 1e-9) return;
    q.done = true; q.progress = d.goal; this.st.stats.quests++;
    this.addMarks(q.reward);
    this.note("note.quest", { marks: q.reward }, "good"); this.fx("quest");
    this.feat(questFeat(q.id));
  }

  protected task(id: TaskId, progress: number, absolute = false) {
    const t = this.st.tasks.find((x) => x.id === id);
    if (!t || t.done) return;
    t.progress = Math.min(t.goal, absolute ? progress : t.progress + progress);
    if (t.progress >= t.goal) { t.done = true; this.addMarks(MARKS.task); this.taskMarks += MARKS.task; this.note("note.task", { task: id }, "good"); this.fx("task"); }
    this.dirty = true;
  }
  protected taskMarks = 0;

  // ───────────────────────── bets ─────────────────────────
  /** Tables the water never reaches. */
  protected dry(t: TableSpot) { return t.y > hallY(t.deck) + 1 || t.deck > 1 || (t.deck === 1 && this.level.halls < 3); }
  protected isFlooded(id: string) { const t = this.level.tables.find((x) => x.id === id); return !!t && this.water(t.deck) - t.y > FLOOD.depth && !((this.bellUntil.get(id) ?? 0) > this.now); }

  protected find(id: string) { return this.tables.find((x) => x.s.id === id); }
  /** May this person do anything at this table right now? Tells them why not. */
  protected reach(p: Player, id: string): TableSpot | null {
    const spot = this.level.tables.find((x) => x.id === id), no = (e: string) => { this.tell(p, e); return null; };
    if (!spot || !this.find(id)) return null;
    if (this.st.phase !== "round" || this.closing) return no("err.closed");
    if (p.ragdollUntil > this.now) return null;
    if (this.isFlooded(id)) return no("err.flooded");
    if (!this.near(p, spot.x, spot.y, spot.z, 4.2)) return no("err.tooFar");
    if (this.isHigh(spot.game) && this.legless(p) === 1 && !p.carriedBy.length) return no("err.tooHigh");
    return spot;
  }
  /** The stake as it may be booked, or 0 with a word about the reason. `on` = already lying there. */
  protected fair(p: Player, t: Table, wish: number, all: boolean, on = 0): number {
    const money = this.ledger.money, limit = this.limitOf(t), no = (e: string) => { this.tell(p, e); return 0; };
    let amount = wish;
    if (money <= 0) return no("err.empty");
    if (all) amount = limit ? Math.min(limit - on, money) : money;
    if (this.st.lockUntil > this.now) amount = Math.min(amount, Math.max(1, Math.floor(money * ITEMS.lockRatio)));
    if (limit && amount + on > limit || amount <= 0) return no("err.limit");
    if (amount > money) return no("err.notEnough");
    if (amount < MIN_BET && amount < money) return no("err.minBet");
    // whoever has less than that, or may not take more out of the till, stakes what there is
    const there = this.st.lockUntil > this.now ? Math.max(1, Math.floor(money * ITEMS.lockRatio)) : money;
    if (amount + on < Math.min(there, leastOf(limit, t.s.vip, t.s.hall))) return no(t.s.vip ? "err.vip" : "err.hall");
    return amount;
  }

  protected onBet(p: Player, tableId: string, wish: number, all: boolean, pick: number, nums?: number[]): boolean {
    const st = this.st, t = this.find(tableId), no = (e: string) => { this.tell(p, e); return false; };
    if (!t || !this.reach(p, tableId)) return false;
    if (t.s.state !== "idle" && t.s.state !== "betting") return no("err.busy");
    const mod = MODULES[t.s.game];
    if (t.s.state === "betting" && mod.window === 0) return no("err.busy");
    const money = this.ledger.money, limit = this.limitOf(t), free = p.free && t.s.game !== "allin";
    // the golden oyster stakes the table limit, with an amplifier even more
    const amount = free ? Math.round(Math.max(MIN_BET, limit || Math.round(st.bill * 0.6)) * this.amp) : this.fair(p, t, wish, all);
    if (!amount) return false;
    if (!t.s.bets.length) t.s.way = t.s.desk?.way ?? firstWay(t.s.game, t.s.hall ?? 0);
    if (FIELD_ODDS[t.s.game]) pick = (pick % 10) + 10 * t.s.way!; else if (t.s.game === "keno" && !t.s.desk && nums && !t.s.bets.length) t.s.way = Math.max(0, [0, 1, 2].findIndex((w) => kenoPick(w) === nums.length));
    const bet: BetInfo = { pid: p.id, amount, pick };
    if (nums) bet.nums = nums.slice();
    if (free) bet.free = true;
    if (all && amount >= Math.min(money, limit || money)) bet.all = true;
    const error = mod.placeBet(t, bet, this.ctxAt(t.s.id));
    if (error) return no(error);
    if (!free && !this.book(p.id, t.s.game, -amount, `bet:${t.s.id}:${p.id}:${pick}:${this.ledger.nextId("b")}`)) return no("err.empty");
    p.free = false;
    t.s.bets.push(bet);
    p.emote = "";
    this.note(all ? "note.betAll" : "note.bet", { name: p.pub.name, amount, game: t.s.game, pick }, "info");
    this.fx("chips", { pid: p.id, table: t.s.id });
    if (bet.all && !free && amount >= st.bill * MOMENTS.hush) this.fx("hush", { pid: p.id, table: t.s.id });
    if (t.s.state === "idle") {
      t.s.go = [];
      if (mod.window > 0) { t.s.state = "betting"; t.s.until = this.now + mod.window; t.s.startedAt = this.now; }
      else this.begin(t);
    }
    this.dirty = true;
    return true;
  }
  /** Now it counts: until here a stake could still be taken back. */
  protected begin(t: Table) {
    for (const b of t.s.bets) { this.st.stats.wagered += b.amount; this.dayOf(b.pid).bets++; this.raiseTide(); if (!b.free) this.questBet(t.s.game, b.amount); }
    if (t.s.desk) {
      t.s.desk.last = t.s.bets.map((b) => ({ pid: b.pid, pick: b.pick, n: b.amount }));
      if (t.s.desk.all) { delete t.s.desk.all; delete t.s.desk.flap; } // everything at once is a new decision every time
    }
    MODULES[t.s.game].start(t, this.ctxAt(t.s.id)); this.dirty = true;
  }
  /** No new bets: the clock has run out. */
  protected get closing() { return this.closed || this.st.timeLeft <= 0; }
  protected closed = false;

  protected onAct(p: Player, tableId: string, a: ActionId, data: ActionData) {
    const t = this.tables.find((x) => x.s.id === tableId);
    if (!t || this.st.phase !== "round") return;
    if (a === "go") { // everybody at the table is done betting: do not wait for the clock
      if (t.s.state !== "betting" || t.s.game === "allin" || !t.s.bets.some((b) => b.pid === p.id)) return;
      t.s.go = [...new Set([...(t.s.go ?? []), p.id])];
      const spot = this.level.tables.find((x) => x.id === tableId)!;
      const waiting = this.awakePlayers().filter((q) => t.s.bets.some((b) => b.pid === q.id) || (this.near(q, spot.x, spot.y, spot.z, 3) && !this.opts.noRange));
      if (waiting.every((q) => t.s.go!.includes(q.id) || !t.s.bets.some((b) => b.pid === q.id))) t.s.until = Math.min(t.s.until, this.now + 0.4);
      return;
    }
    MODULES[t.s.game].onAction(t, p.id, a, this.ctxAt(t.s.id), data);
  }

  protected updateTables() {
    for (const t of this.tables) {
      const mod = MODULES[t.s.game], was = t.s.state;
      if (was === "betting" && this.now >= t.s.until) this.begin(t);
      else if (was === "running") { const at = t.s.until, turn = t.s.turn; mod.update(t, this.ctxAt(t.s.id)); if (was !== (t.s.state as string) || at !== t.s.until || turn !== t.s.turn) this.dirty = true; }
      else if (was === "show" && this.now >= t.s.until) { mod.reset(t); this.dirty = true; }
      const flooded = this.isFlooded(t.s.id);
      if (flooded !== t.s.flooded) { t.s.flooded = flooded; this.dirty = true; }
    }
  }
  /** Calls every open game off without paying (the caller settles the till). */
  protected clearTables() { for (const t of this.tables) { baseReset(t); this.dirty = true; } }
  protected openStakes() { return this.tables.filter((t) => t.s.state === "betting" || t.s.state === "running").flatMap((t) => t.s.bets).filter((b) => b.paid === undefined && !b.free).reduce((n, b) => n + b.amount, 0); }
}
