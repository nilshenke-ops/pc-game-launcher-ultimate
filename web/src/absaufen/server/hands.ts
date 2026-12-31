// Playing with the hands: one message per press on something at a table. Which things there are, and what they do, is
// written in shared/spots.ts. The console of a table belongs to everybody who stands there.
import { kenoPick, nextWay } from "../shared/ways";
import { DEPTH, ITEMS, KENO, MINES, PLINKO } from "../shared/balance";
import type { ActionId, Desk } from "../shared/protocol";
import { ALONE, deskKey, FIELD_GAMES, newDesk, purse, spotsOf, stakeOf, type Do } from "../shared/spots";
import { MODULES } from "./games";
import { baseReset, type Table } from "./games/types";
import type { Player } from "./base";
import { RoomTables } from "./tables";

export abstract class RoomHands extends RoomTables {
  protected purseOf(t: Table) { return purse(this.ledger.money, this.limitOf(t), this.st.lockUntil > this.now, ITEMS.lockRatio, t.s.vip, t.s.hall); }
  private desk(t: Table): Desk { return (t.s.desk ??= newDesk(t.s.game, this.st.bill, this.ledger.money, t.s.hall)); }

  protected onTap(p: Player, tableId: string, b: string, i: number) {
    const t = this.find(tableId), deskBefore = t?.s.desk;
    if (!t) return;
    const d = this.desk(t); d.seen = { ...d.seen, [p.id]: i }; this.dirty = true; // counted in any case, so the page of this person knows what was decided
    if (!this.reach(p, tableId)) return;
    const s = spotsOf(t.s, this.st.bill).find((x) => x.id === b);
    if (!s) { if (t.s.state === "running" || t.s.state === "show") this.tell(p, "err.busy"); return; } // the button was gone a moment before
    const mine = t.s.bets.some((x) => x.pid === p.id), others = t.s.bets.some((x) => x.pid !== p.id), only = !!this.st.rules.own;
    if (only && others && !mine && ["desk", "clear"].includes(s.do.k) ) return this.tell(p, "err.notYours");
    if (this.perform(p, t, s.do, only)) { if (t.s.desk) t.s.desk.by = p.id; this.fx("tap", { pid: p.id, table: t.s.id, to: b }); }
    else if (!deskBefore && t.s.desk) t.s.desk.seen = { ...t.s.desk.seen, [p.id]: i };
  }

  /** True when something happened. */
  private perform(p: Player, t: Table, w: Do, only: boolean): boolean {
    const d = this.desk(t), g = t.s.game, set = (x: Partial<Desk>) => { t.s.desk = { ...this.desk(t), ...x }; return true; };
    switch (w.k) {
      case "desk":
        t.s.desk = deskKey(d, w.key, w.v ?? 0, this.purseOf(t));
        if (w.key === "all") this.fx("siren", { pid: p.id, table: t.s.id });
        return true;
      case "pick": return set({ pick: g === "depth" ? Math.max(DEPTH.min, Math.min(DEPTH.max, w.v)) : g === "mines" ? Math.max(MINES.min, Math.min(MINES.max, w.v)) : Math.max(1, Math.min(PLINKO.maxBalls, w.v)) });
      case "way": { // another way to play: only while nothing lies on the table
        if (t.s.bets.length || t.s.state !== "idle") return false;
        const way = nextWay(g, t.s.hall ?? 0, d.way ?? 0), o: Partial<Desk> = { way }; if (g === "keno") o.nums = (d.nums ?? []).slice(-kenoPick(way)); set(o); if (t.s.desk) delete t.s.desk.last; t.s.limit = this.limitOf(t); return true; }
      case "deep": return set({ deep: !d.deep });
      case "num": { const n = d.nums ?? []; return set({ nums: n.includes(w.v) ? n.filter((x) => x !== w.v) : [...n, w.v].slice(-kenoPick(d.way)) }); }
      case "lucky": return set({ nums: this.fill([], kenoPick(d.way)) });
      case "chip": return this.chip(p, t, w.pick, stakeOf(d, this.purseOf(t)), !!d.all);
      case "join": return this.chip(p, t, 0, stakeOf(d, this.purseOf(t)), !!d.all);
      case "climb": return this.climb(p, t);
      case "clear": return this.clear(p, t);
      case "start": return this.begins(p, t, only);
      case "act": return this.actFor(p, t, w.a, w.n, only);
    }
  }
  /** Different shells: what was chosen, the rest by chance. */
  private fill(n: number[], want: number): number[] {
    const out = n.slice(0, want);
    while (out.length < want) { const x = 1 + this.rng.int(KENO.fields); if (!out.includes(x)) out.push(x); }
    return out;
  }
  /** A stake on a field. The same field again: the pile grows. Another field where only one is allowed: the chips move. */
  private chip(p: Player, t: Table, pick: number, amount: number, all: boolean): boolean {
    const g = t.s.game, multi = g === "roulette" || g === "crabs" || g === "dice", mine = t.s.bets.filter((b) => b.pid === p.id && b.paid === undefined);
    const same = mine.find((b) => b.pick === pick);
    if (t.s.state === "betting" && same && !same.free) {
      const more = this.fair(p, t, amount, all, same.amount);
      if (!more || !this.book(p.id, g, -more, `bet:${t.s.id}:${p.id}:${pick}:${this.ledger.nextId("b")}`)) return false;
      same.amount += more; if (all) same.all = true;
      this.fx("chips", { pid: p.id, table: t.s.id }); this.dirty = true; return true;
    }
    if (t.s.state === "betting" && mine.length && !multi) { mine[0].pick = pick; this.fx("chips", { pid: p.id, table: t.s.id }); this.dirty = true; return true; }
    return this.onBet(p, t.s.id, amount, all, pick);
  }
  /** Who climbs into the barrel flies; whoever is carried there has no choice. */
  private climb(p: Player, t: Table): boolean {
    const load = [...this.players.values()].find((q) => q.carriedBy.includes(p.id));
    if (t.s.bets.length) t.s.turn = (load ?? p).id; else { this.desk(t); t.s.desk = { ...t.s.desk!, ball: (load ?? p).id }; }
    this.note("note.barrel", { name: (load ?? p).pub.name }, "info"); return true;
  }
  private clear(p: Player, t: Table): boolean {
    if (t.s.state !== "betting" || t.s.game === "allin") return false;
    const mine = t.s.bets.filter((b) => b.pid === p.id), away = mine.length ? mine : t.s.bets;
    for (const b of away) { if (b.free) { const q = this.players.get(b.pid); if (q) q.free = true; } else this.ctxAt(t.s.id).refund(t.s, b); }
    t.s.bets = t.s.bets.filter((b) => !away.includes(b));
    if (!t.s.bets.length) baseReset(t); else if (t.s.turn && !t.s.bets.some((b) => b.pid === t.s.turn) && t.s.game !== "cannon") t.s.turn = t.s.bets[0].pid;
    this.dirty = true; return true;
  }
  /** One press: stakes if nothing lies there yet, and the game begins at once. */
  private begins(p: Player, t: Table, only: boolean): boolean {
    const g = t.s.game, d = this.desk(t), pay = () => stakeOf(this.desk(t), this.purseOf(t));
    if (g === "allin") return t.s.state === "idle" && this.onBet(p, t.s.id, 0, true, 0);
    if (!t.s.bets.length) {
      if (FIELD_GAMES.includes(g)) {
        const last = d.last ?? [], own = last.filter((x) => x.pid === p.id), list = own.length ? own : last;
        if (!list.length) { this.tell(p, "err.pick"); return false; }
        let some = false;
        for (const x of list) some = this.chip(p, t, x.pick, x.n === undefined ? pay() : Math.min(x.n, this.purseOf(t).cap), !!d.all) || some;
        if (!some) return false;
      } else {
        const nums = g === "keno" ? this.fill(d.nums ?? [], kenoPick(d.way)) : g === "depth" ? [d.deep ? 1 : 0] : undefined;
        if (nums && g === "keno") t.s.desk = { ...d, nums };
        if (!this.onBet(p, t.s.id, pay(), !!d.all, d.pick, nums)) return false;
        if (ALONE.includes(g)) return true;
      }
      if (g === "cannon" && t.s.desk?.ball && this.players.has(t.s.desk.ball)) { t.s.turn = t.s.desk.ball; delete t.s.desk.ball; }
    } else if (only) { // with this rule everybody has to agree
      if (!t.s.bets.some((b) => b.pid === p.id)) { this.tell(p, "err.notYours"); return false; }
      this.onAct(p, t.s.id, "go", {}); return true;
    }
    if (t.s.state === "betting" && MODULES[g].window > 0) { t.s.until = this.now; this.begin(t); }
    return true;
  }
  /** Without the house rule anybody may press for the person whose turn it is. */
  private actFor(p: Player, t: Table, a: ActionId, n: number | undefined, only: boolean): boolean {
    let pid = p.id;
    if (!only) {
      if (t.s.turn) pid = t.s.turn;
      else if (t.s.game === "boiler" && !t.s.bets.some((b) => b.pid === p.id && b.out === undefined)) pid = t.s.bets.find((b) => b.out === undefined)?.pid ?? pid;
    } else if (t.s.turn && t.s.turn !== p.id) { this.tell(p, "err.notYours"); return false; }
    const was = t.s.state; MODULES[t.s.game].onAction(t, pid, a, this.ctxAt(t.s.id), { n });
    // whoever lifted the wrong lid gets a jolt: the mine throws you back, the arm of the kraken lets you hop
    if (was === "running" && t.s.result === -1 && (t.s.game === "mines" || t.s.game === "tower")) this.knock(p, this.rng.float() * 2 - 1, t.s.game === "mines" ? 4.5 : 3, t.s.game === "mines" ? 6 : 2.5, t.s.game === "mines");
    this.dirty = true; return true;
  }
}
