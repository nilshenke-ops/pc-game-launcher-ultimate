// Poker online (3.217): one device deals and keeps the deck; everybody else only ever receives what they may see – their own two
// cards, the board and the bets. Moves go to the dealing device, which checks whose turn it is. When it leaves, the next one takes
// over: the running hand is given back and dealt again. No network code here – the page hands in `send`.
import { pkAct, pkAi, pkDeal, pkGameOver, pkNew, pkOptions, type Pk, type PkAction } from "./minigames5";
import type { Lvl } from "./minigames2";

export const PK_MAX = 6, PK_TURN_MS = 40_000;
const BOT_MS = 1000, SHOW_MS = 8000, NEXT_MS = 4500, GONE_TURN_MS = 6000, GONE_OUT_MS = 10_000, TAKE_MS = 8000;
const BOTS = ["Ada", "Ben", "Cleo", "Dario", "Ella", "Finn", "Greta", "Hugo", "Ida", "Jon"];

export interface PkPeer { seat: number; name: string; j?: number }
/** What one player may know. `you`: own place at the table (-1 = watching), `left`: milliseconds until the turn runs out. */
export interface PkView { a: "view"; e: number; v: number; host: number; s: Pk; seats: number[]; you: number; left: number; over: boolean }
export type PkMsg = PkView | { a: "host"; e: number } | { a: "me"; id: string } | { a: "start"; bots: number; level: Lvl } | { a: "act"; e: number; v: number; act: PkAction };
export interface PkTable { e: number; v: number; s: Pk; who: { seat: number; id: string }[]; over: boolean; until: number }

/** The state as player `i` may see it: no deck, and other people's cards only when they are turned over at the end. */
export function pkRedact(s: Pk, i: number): Pk {
  const open = s.street === 4 && !!s.result?.showdown;
  return { ...s, deck: [], players: s.players.map((p, k) => (k === i || (open && !p.folded) ? p : { ...p, cards: p.cards.map(() => ({ r: 0, s: 0 })) })) };
}
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);
export function pkActValid(a: unknown): a is PkAction {
  const x = a as { t?: unknown; to?: unknown } | null;
  return !!x && (x.t === "fold" || x.t === "check" || x.t === "call" || (x.t === "raise" && num(x.to)));
}
export function pkViewValid(d: unknown): d is PkView {
  const x = d as PkView, s = x?.s;
  if (!x || ![x.e, x.v, x.host, x.you, x.left].every(num) || !Array.isArray(x.seats) || !s || !Array.isArray(s.players) || !Array.isArray(s.board) || s.board.length > 5) return false;
  if (s.players.length < 2 || s.players.length > PK_MAX || x.seats.length !== s.players.length || x.you >= s.players.length) return false;
  if (![s.street, s.turn, s.dealer, s.sb, s.bb, s.curBet, s.minRaise, s.hand].every(num) || s.turn >= s.players.length) return false;
  if (s.result && !(Array.isArray(s.result.wins) && s.result.wins.every((w) => num(w.amount) && !!s.players[w.i]))) return false;
  const card = (c: unknown) => !!c && num((c as { r: unknown }).r) && num((c as { s: unknown }).s);
  return s.board.every(card) && s.players.every((p) => typeof p.name === "string" && [p.chips, p.bet, p.total].every(num) && Array.isArray(p.cards) && p.cards.length <= 2 && p.cards.every(card));
}
/** The dealing device is gone: everybody gets the bets of the open hand back, the next hand starts from there. */
export function pkRescue(s: Pk): Pk {
  const open = s.street < 4;
  return { ...s, deck: [], board: [], street: 4, turn: -1, curBet: 0, last: null, result: null, hand: open ? Math.max(0, s.hand - 1) : s.hand, dealer: s.dealer,
    players: s.players.map((p) => ({ ...p, chips: p.chips + (open ? p.total : 0), cards: [], bet: 0, total: 0, allIn: false, acted: false, folded: p.out })) };
}

export class PkNet {
  table: PkTable | null = null; view: PkView | null = null; endsAt = 0;
  private peerList: PkPeer[] = []; private me = -1; private ids = new Map<number, string>(); private gone = new Map<number, number>(); private hostGone = 0; private hostLost = false;
  constructor(private id: string, private send: (m: PkMsg, to?: number) => void, private changed: () => void, private now: () => number = Date.now, private rng: () => number = Math.random) {}

  private here(seat: number) { return this.peerList.some((p) => p.seat === seat); }
  private lowest() { return this.peerList.reduce((a, p) => Math.min(a, p.seat), 99); }
  hostSeat() { return this.table ? this.me : this.view && this.here(this.view.host) && !this.hostLost ? this.view.host : this.lowest(); }
  private isHost() { return this.me >= 0 && this.hostSeat() === this.me && (!!this.table || !this.view || this.view.over); }
  reset() { this.table = this.view = null; this.peerList = []; this.me = -1; this.ids.clear(); this.gone.clear(); this.hostGone = 0; this.hostLost = false; this.changed(); }

  peers(list: PkPeer[], me: number) {
    for (const [seat] of this.ids) { const was = this.peerList.find((p) => p.seat === seat), is = list.find((p) => p.seat === seat); if (!is || was?.j !== is.j) this.ids.delete(seat); }
    this.peerList = list; this.me = me; this.ids.set(me, this.id);
    if (this.table) {
      const mine = this.table.who.find((w) => w.id === this.id); if (mine) mine.seat = me; // back in the room on another seat
      if (this.table.s.turn >= 0) this.table.until = Math.max(this.table.until, this.now() + 3000);
    }
    if (this.isHost()) this.send({ a: "host", e: this.table?.e ?? 0 });
    this.changed();
  }

  message(d: PkMsg, from: number) {
    if (!d || typeof d !== "object" || from === this.me) return;
    if (d.a === "host" && num(d.e)) {
      if (this.table) { if (!this.outranked(d.e, from)) return; this.table = null; }
      if (this.view && from === this.view.host && d.e < this.view.e && !this.view.over) this.hostLost = true; // that page was loaded again and knows nothing any more
      this.send({ a: "me", id: this.id }, from);
    } else if (d.a === "me" && typeof d.id === "string" && d.id.length <= 40) {
      if (!this.isHost()) return;
      this.ids.set(from, d.id); const tb = this.table; if (!tb) return;
      const known = d.id ? tb.who.find((w) => w.id === d.id) : undefined, there = tb.who.find((w) => w.seat === from);
      if (known) { if (there && there !== known) there.seat = -1; known.seat = from; }
      else if (there && !there.id) there.id = d.id;
      else if (there) there.seat = -1; // somebody new sits on the seat of a player who left: only watches
      this.send(this.viewFor(from), from);
    } else if (d.a === "view") {
      if (!pkViewValid(d)) return;
      if (this.table) { if (!this.outranked(d.e, from)) return; this.table = null; }
      const v = this.view; if (v && !(d.e > v.e || (d.e === v.e && from === v.host && d.v >= v.v))) return;
      this.view = { ...d, host: from }; this.endsAt = this.now() + d.left; this.hostGone = 0; this.hostLost = false; this.changed();
    } else if (d.a === "start") this.begin(d.bots, d.level);
    else if (d.a === "act") {
      const tb = this.table; if (!tb || d.e !== tb.e || d.v !== tb.v || !pkActValid(d.act)) return;
      const i = this.placeOf(from); if (i >= 0 && i === tb.s.turn) this.step(pkAct(tb.s, d.act, this.rng));
    }
  }
  private outranked(e: number, from: number) { const t = this.table!; return e > t.e || (e === t.e && from < this.me); }
  private placeOf(seat: number) { return this.table ? this.table.who.findIndex((w) => w.seat === seat && seat >= 0 && (!w.id || w.id === this.ids.get(seat))) : -1; }

  /** Anyone may start; the dealing device sets the table up with the people who are in the room right now. */
  start(bots: number, level: Lvl) { if (this.isHost()) this.begin(bots, level); else this.send({ a: "start", bots, level }, this.hostSeat()); }
  act(a: PkAction) {
    const v = this.view; if (!v || v.you < 0 || v.s.turn !== v.you) return;
    if (this.table) this.step(pkAct(this.table.s, a, this.rng)); else this.send({ a: "act", e: v.e, v: v.v, act: a }, v.host);
  }
  private begin(bots: number, level: Lvl) {
    if (!this.isHost() || (this.table && !this.table.over) || this.peerList.length < 2) return;
    const people = [...this.peerList].sort((a, b) => a.seat - b.seat).slice(0, PK_MAX), lvl: Lvl = level === "easy" || level === "hard" ? level : "normal";
    const n = Math.max(0, Math.min(PK_MAX - people.length, Math.floor(Number(bots)) || 0));
    const free = BOTS.filter((b) => !people.some((p) => p.name.trim().toLowerCase() === b.toLowerCase()));
    const s = pkNew([...people.map((p) => ({ name: p.name, cpu: null })), ...free.slice(0, n).map((name) => ({ name, cpu: lvl }))]);
    this.gone.clear();
    this.table = { e: Math.max(this.table?.e ?? 0, this.view?.e ?? 0) + 1, v: 0, s, who: [...people.map((p) => ({ seat: p.seat, id: this.ids.get(p.seat) ?? "" })), ...Array.from({ length: n }, () => ({ seat: -1, id: "" }))], over: false, until: 0 };
    this.step(pkDeal(s, this.rng));
  }
  private step(s: Pk) {
    const tb = this.table!; tb.s = s; tb.over = pkGameOver(s);
    tb.until = this.now() + (s.street === 4 ? (s.result?.showdown ? SHOW_MS : NEXT_MS) : s.players[s.turn]?.cpu ? BOT_MS : PK_TURN_MS);
    this.publish();
  }
  private viewFor(seat: number): PkView {
    const tb = this.table!, you = this.placeOf(seat);
    return { a: "view", e: tb.e, v: tb.v, host: this.me, s: pkRedact(tb.s, you), seats: tb.who.map((w) => w.seat), you, left: Math.max(0, tb.until - this.now()), over: tb.over };
  }
  private publish() {
    const tb = this.table!; tb.v++;
    // whoever just came back says who they are first ("me") and gets the view then
    for (const p of this.peerList) if (p.seat !== this.me && (this.ids.has(p.seat) || tb.who.some((w) => w.seat === p.seat && !w.id))) this.send(this.viewFor(p.seat), p.seat);
    this.view = this.viewFor(this.me); this.endsAt = tb.until; this.changed();
  }

  /** Called a few times a second while the room is open: computer players, the turn limit, the next hand, taking over. */
  tick() {
    const now = this.now(), tb = this.table;
    if (!tb) return this.watchHost(now);
    if (tb.over) return;
    tb.who.forEach((w, i) => { if (tb.s.players[i].cpu) return; if (w.seat >= 0 && this.here(w.seat)) this.gone.delete(i); else if (!this.gone.has(i)) this.gone.set(i, now); });
    const s = tb.s, away = (i: number, ms: number) => this.gone.has(i) && now - this.gone.get(i)! >= ms;
    if (s.street === 4) {
      if (now < tb.until) return;
      const players = s.players.map((p, i) => (away(i, GONE_OUT_MS) && p.chips > 0 ? { ...p, chips: 0, out: true, folded: true } : p)), next = { ...s, players };
      const inGame = players.filter((p) => p.chips > 0);
      if (inGame.length <= 1 || !inGame.some((p) => !p.cpu)) { tb.s = next; tb.over = true; this.publish(); } else this.step(pkDeal(next, this.rng));
      return;
    }
    const i = s.turn, p = s.players[i]; if (!p) return;
    if (p.cpu) { if (now >= tb.until) this.step(pkAct(s, pkAi(s, this.rng), this.rng)); }
    else if (now >= tb.until || away(i, GONE_TURN_MS)) this.step(pkAct(s, { t: pkOptions(s).canCheck ? "check" : "fold" }, this.rng));
  }
  private watchHost(now: number) {
    const v = this.view; if (!v || v.over || this.me < 0) return;
    if (this.here(v.host) && !this.hostLost) { this.hostGone = 0; return; }
    if (!this.hostGone) this.hostGone = now;
    if (!this.hostLost && now - this.hostGone < TAKE_MS) return;
    // the lowest seat of those who still sit at the table goes on dealing
    const next = v.seats.filter((q, i) => q >= 0 && this.here(q) && !v.s.players[i].cpu && !(this.hostLost && q === v.host)).sort((a, b) => a - b)[0];
    if (next !== this.me || v.you < 0) return;
    this.gone.clear(); this.hostLost = false; this.hostGone = 0;
    this.table = { e: v.e + 1, v: 0, s: pkRescue(v.s), who: v.seats.map((seat, i) => ({ seat, id: i === v.you ? this.id : "" })), over: false, until: now + 2500 };
    this.publish(); this.send({ a: "host", e: this.table.e });
  }
}
