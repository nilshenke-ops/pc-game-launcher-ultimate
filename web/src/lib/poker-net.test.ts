import { describe, expect, it } from "vitest";
import { pkActValid, pkViewValid, PkNet, type PkMsg, type PkPeer } from "./poker-net";
import { pkPot } from "./minigames5";

const rng = (a: number) => () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };

/** A room without a network: messages arrive in order, people come and go. */
class Fake {
  t = 1000; nets = new Map<number, PkNet>(); peers: PkPeer[] = []; q: [number, number | undefined, PkMsg][] = []; log: [number, PkMsg][] = []; j = 1; r = rng(5);
  join(seat: number, name: string, net?: PkNet, id = name) {
    const box = { seat }, n = net ?? new PkNet(id, (m, to) => this.q.push([box.seat, to, JSON.parse(JSON.stringify(m))]), () => undefined, () => this.t, this.r);
    this.nets.set(seat, n); this.peers = [...this.peers, { seat, name, j: this.j++ }]; this.tell(); return n;
  }
  leave(seat: number) { this.nets.delete(seat); this.peers = this.peers.filter((p) => p.seat !== seat); this.tell(); }
  tell() { for (const [s, n] of this.nets) n.peers(this.peers, s); this.flush(); }
  flush() { while (this.q.length) { const [from, to, m] = this.q.shift()!; for (const [s, n] of [...this.nets]) if (s !== from && (to === undefined || to === s)) { this.log.push([s, m]); n.message(m, from); } } }
  run(ms: number) { for (let k = 0; k < ms; k += 250) { this.t += 250; for (const n of [...this.nets.values()]) n.tick(); this.flush(); } }
}
const chips = (n: PkNet) => n.view!.s.players.reduce((a, p) => a + p.chips, 0) + (n.view!.s.street < 4 ? pkPot(n.view!.s) : 0);
function table(bots = 0) { const f = new Fake(), a = f.join(0, "Anna"), b = f.join(1, "Ben"), c = f.join(2, "Cem"); b.start(bots, "easy"); f.flush(); return { f, a, b, c }; }

describe("Poker online", () => {
  it("anyone can start, and everybody sees only their own cards", () => {
    const { f, a, b, c } = table();
    [a, b, c].forEach((n, i) => {
      expect(n.view!.you).toBe(i); expect(n.view!.s.deck).toEqual([]);
      n.view!.s.players.forEach((p, k) => { expect(p.cards).toHaveLength(2); expect(p.cards.every((x) => (k === i ? x.r >= 2 : x.r === 0))).toBe(true); });
    });
    for (const [to, m] of f.log) if (m.a === "view") { expect(m.s.deck).toEqual([]); m.s.players.forEach((p, k) => { if (k !== to) expect(p.cards.every((x) => x.r === 0)).toBe(true); }); }
  });
  it("only the player whose turn it is can act, and only once", () => {
    const { f, a, b, c } = table(), nets = [a, b, c], turn = a.view!.s.turn, other = nets[(turn + 1) % 3], v = a.view!.v;
    other.view!.s.turn = other.view!.you; other.act({ t: "fold" }); f.flush();
    expect(a.table!.v).toBe(v);
    nets[turn].act({ t: "call" }); f.flush(); expect(a.table!.v).toBe(v + 1); expect(b.view!.v).toBe(v + 1);
    expect(b.view!.s.players[turn].bet).toBe(20);
  });
  it("turn limit, next hand and computer players run by themselves, no chip gets lost", () => {
    const { f, a, b, c } = table(2);
    expect(a.view!.s.players.filter((p) => p.cpu)).toHaveLength(2);
    expect(new Set(a.view!.s.players.map((p) => p.name)).size).toBe(5); // no computer is called like one of the people
    for (let k = 0; k < 60; k++) { f.run(10_000); if (a.view!.over) break; for (const n of [a, b, c]) expect(chips(n)).toBe(5000); }
    expect(a.view!.s.hand).toBeGreaterThan(3); expect(c.view).toMatchObject({ v: a.view!.v });
  });
  it("people who go all-in see each other's cards at the end, folded cards stay hidden", () => {
    const { f, a, b, c } = table(), nets = [a, b, c];
    let folded = -1;
    for (let k = 0; k < 12 && a.view!.s.street < 4; k++) { const i = a.view!.s.turn; if (folded < 0) { folded = i; nets[i].act({ t: "fold" }); } else nets[i].act({ t: "raise", to: 1000 }); f.flush(); }
    expect(a.view!.s.result!.showdown).toBe(true);
    nets.forEach((n, i) => n.view!.s.players.forEach((p, k) => expect(p.cards.every((x) => x.r > 0)).toBe(k !== folded || i === folded)));
  });
  it("a player who comes back on another seat keeps the cards; a stranger on the old seat only watches", () => {
    const { f, a, b } = table(), cards = b.view!.s.players[1].cards;
    f.leave(1);
    const dora = f.join(1, "Dora"); expect(dora.view!.you).toBe(-1); expect(dora.view!.s.players.every((p) => p.cards.every((x) => x.r === 0))).toBe(true);
    const back = f.join(3, "Ben"); expect(back.view!.you).toBe(1); expect(back.view!.s.players[1].cards).toEqual(cards);
    expect(a.view!.over).toBe(false);
  });
  it("whoever leaves is folded and then out; the last one wins", () => {
    const { f, a } = table(); f.leave(1); f.run(60_000); f.leave(2); f.run(60_000);
    expect(a.view!.over).toBe(true); expect(a.view!.s.players.filter((p) => p.chips > 0).map((p) => p.name)).toEqual(["Anna"]);
  });
  it("the dealing device leaves: the next one deals again, all bets are given back", () => {
    const { f, b, c } = table(); f.leave(0); f.run(9000);
    expect(b.table).toBeTruthy(); expect(c.view!.host).toBe(1); expect(chips(b)).toBe(3000);
    f.run(4000); expect(c.view!.s.street).toBe(0); expect(c.view!.you).toBe(2); expect(c.view!.s.players[2].cards.every((x) => x.r > 0)).toBe(true); expect(c.view!.s.players[1].cards.every((x) => x.r === 0)).toBe(true);
  });
  it("the dealing page is loaded again: the game goes on with the next one and the player gets the place back", () => {
    const { f, b } = table(); f.leave(0); const again = f.join(0, "Anna"); f.run(1000);
    expect(b.table).toBeTruthy(); expect(again.table).toBeNull(); expect(again.view!.you).toBe(0); expect(again.view!.host).toBe(1);
  });
  it("a short break of the dealing device does not end anything", () => {
    const { f, a, b } = table(); f.leave(0); f.run(2000); f.join(0, "Anna", a); f.run(1000);
    expect(b.table).toBeNull(); expect(a.table).toBeTruthy(); expect(b.view!.host).toBe(0);
  });
  it("after the end anybody starts the next game", () => {
    const { f, a, c } = table(); f.leave(1); f.run(60_000); a.table!.over = true; c.view!.over = true; c.start(0, "easy"); f.flush();
    expect(c.view!.over).toBe(false); expect(c.view!.s.hand).toBe(1); expect(c.view!.s.players).toHaveLength(2);
  });
  it("refuses broken messages", () => {
    expect(pkActValid({ t: "raise" })).toBe(false); expect(pkActValid({ t: "raise", to: NaN })).toBe(false); expect(pkActValid(null)).toBe(false); expect(pkActValid({ t: "call" })).toBe(true);
    expect(pkViewValid({ a: "view" })).toBe(false); expect(pkViewValid(null)).toBe(false);
    const { a } = table(); expect(pkViewValid(a.view)).toBe(true); expect(pkViewValid({ ...a.view!, s: { ...a.view!.s, players: [] } })).toBe(false);
  });
});
