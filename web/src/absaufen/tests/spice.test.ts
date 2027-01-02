import { describe, expect, it } from "vitest";
import { chosen, CRAZY, CRAZY_IDS, DUEL, DUEL_AT, gripOf, HOUSE, LAST, lastChance, needle, PEARLS, pearlsOf, prizes, SPY_IDS, tipWinners, type Duel } from "../shared/spice";
import { cityHouse, standAt } from "../shared/city";
import { MARKS, RULES, TIMING } from "../shared/balance";
import { payout } from "../server/payout";
import type { GameRoomCore } from "../server/room";
import type { ServerMessage } from "../shared/protocol";
import { setup } from "./helpers";
import { measure, STYLES } from "./trip";

type Inner = { now: number; players: Map<string, { body: { x: number; y: number; z: number }; pub: { bot?: boolean } }>; spies: Map<string, { id: string; n: number; done: boolean }>; rng: { float: () => number; int: (n: number) => number }; lampAt: number };
const inner = (r: GameRoomCore) => r as unknown as Inner;
type G = ReturnType<typeof setup>;
const spice = (g: G, i: number, m: object) => g.send(i, { t: "spice", ...m });
const mine = (g: G, i: number) => (g.inbox.get(g.conns[i])!.filter((m) => m.t === "mine").at(-1) as Extract<ServerMessage, { t: "mine" }>)?.m;
const on = { crazy: 1, last: true, spy: true };
/** Nothing but the boat: nobody votes, nobody bets. */
const day = (g: G) => { g.sail(); };

describe("verrückte Regeln", () => {
  it("sind voreingestellt, abschaltbar, und ohne Stimme bleibt es ein normaler Tag", () => {
    expect(RULES).toMatchObject({ crazy: 1, last: true, spy: true });
    const g = setup(2); g.toHarbour({ ...on, crazy: 0 }); expect(g.room.state.crazy).toBeUndefined();
    const h = setup(2); h.toHarbour(on); expect(new Set(h.room.state.crazy!.cards).size).toBe(3); day(h); expect(h.room.state.phase).toBe("round"); expect(h.room.state.crazy!.rule).toBeUndefined(); expect(h.room.state.roundSeconds).toBe(300);
  });
  it("die Mehrheit entscheidet, eine Stimme lässt sich zurücknehmen", () => {
    const g = setup(3); g.toHarbour(on); spice(g, 0, { do: "card", n: 2 }); spice(g, 1, { do: "card", n: 2 }); spice(g, 2, { do: "card", n: 0 }); const card = g.room.state.crazy!.cards[2]; day(g); expect(g.room.state.crazy!.rule).toBe(card);
    const h = setup(1); h.toHarbour(on); spice(h, 0, { do: "card", n: 1 }); spice(h, 0, { do: "card", n: 1 }); expect(h.room.state.crazy!.votes).toEqual({}); spice(h, 0, { do: "card", n: 7 }); expect(h.room.state.crazy!.votes).toEqual({});
    expect(chosen({ cards: ["moon", "turbo", "party"], votes: { a: 0, b: 1 } }, () => 1)).toBe("turbo");
  });
  it("per Zufall zieht der Server eine der drei Karten", () => { const g = setup(1); g.toHarbour({ ...on, crazy: 2 }); spice(g, 0, { do: "card", n: 1 }); expect(g.room.state.crazy!.votes).toEqual({}); const cards = [...g.room.state.crazy!.cards]; day(g); expect(cards).toContain(g.room.state.crazy!.rule); });
  it.each(CRAZY_IDS.filter((id) => id !== "together"))("%s ändert genau, was auf der Karte steht", (id) => {
    const plain = setup(2, { seed: 4 }); plain.toHarbour({ ...on, crazy: 0 }); day(plain); const g = setup(2, { seed: 4 }); g.toHarbour(on); g.room.state.crazy!.cards = [id, "moon", "party"]; spice(g, 0, { do: "card", n: 0 }); day(g);
    const s = g.room.state, p = plain.room.state, c = CRAZY[id]; expect(s.crazy!.rule).toBe(id); expect(s.roundSeconds).toBe(Math.round(300 * (c.time ?? 1)));
    for (const t of s.tables) { const q = p.tables.find((x) => x.id === t.id)!; expect(t.limit / q.limit).toBeGreaterThan((c.limit ?? 1) * 0.93); expect(t.limit / q.limit).toBeLessThan((c.limit ?? 1) * 1.07); }
    if (c.one) expect(s.tables.some((t) => t.game === s.crazy!.game)).toBe(true);
  });
  it("Gewinne steigen nur um den gezeigten Anteil, und das Kissen gibt den gezeigten Teil zurück", () => {
    expect(payout(100, 2, { crazy: 0.25 }).net).toBe(125); expect(payout(100, 0, { back: 0.15 }).net).toBe(-85); expect(payout(100, 0, { crazy: 0.25 }).net).toBe(-100);
  });
  it("keine Karte gewinnt von allein, und keine ist verschenkt: ganze Fahrten mit immer derselben Regel", () => {
    const base = measure(STYLES.daring, 3, 1, 260).wins, bad = CRAZY_IDS.map((id) => [id, measure(STYLES.daring, 3, 1, 260, 2, 0, CRAZY[id]).wins] as const).filter(([, w]) => w < base * 0.55 || w > base * 1.9); expect(bad).toEqual([]); const last = measure(STYLES.daring, 3, 1, 260, 1, 0, {}, true).wins; expect(last).toBeGreaterThanOrEqual(base); expect(last).toBeLessThan(base + 0.2);
  }, 60_000);
  it("im nächsten Hafen ist die Regel vorbei, neue Karten liegen da", () => {
    const g = setup(1); g.toHarbour(on); g.room.state.crazy!.cards = ["storm", "moon", "party"]; spice(g, 0, { do: "card", n: 0 }); day(g); g.give(5000); const marks = g.room.state.marks; g.payday();
    expect(g.room.state.phase).toBe("harbour"); expect(g.room.state.lastBill!.marks.crazy).toBe(3); expect(g.room.state.marks).toBeGreaterThanOrEqual(marks + MARKS.base[0] + 3); expect(g.room.state.crazy!.rule).toBeUndefined();
  });
});

describe("die letzte Chance", () => {
  const broke = (g: G, money: number) => { g.room.state.lifebuoy = false; g.setMoney(money); g.each({ t: "interact", target: "bell" }); for (let i = 0; i < 60 && g.room.state.phase === "round"; i++) g.run(1); g.setMoney(money); g.each({ t: "lever" }); g.run(1.7); };
  it("zeigt die echte Chance, zieht erst nach dem Hebel und rettet genau so oft, wie dransteht", () => {
    let won = 0; const n = 60;
    for (let i = 0; i < n; i++) {
      const g = setup(1, { seed: i + 1 }); g.startRound({ ...on, spy: false }); const bill = g.room.state.bill; broke(g, Math.round(bill * 0.6)); const l = () => g.room.state.last;
      expect(g.room.state.phase).toBe("payday"); expect(l()!.chance).toBe(0.51); expect(l()!.stop).toBeUndefined(); g.send(0, { t: "lever" }); g.run(0.2); expect(l()!.at).toBeDefined(); expect(l()!.stop).toBeUndefined(); g.run(LAST.spin); const ok = l()!.won!; expect(ok).toBe(l()!.stop! < 0.51); if (ok) won++;
      g.run(LAST.show + 0.5); if (ok) { expect(g.room.state.lastBill!.paid).toBe(true); g.run(TIMING.paid + 0.5); expect(g.room.state.phase).toBe("harbour"); expect(g.room.state.last).toBeUndefined(); } else { expect(g.room.state.phase).toBe("sinking"); expect(g.room.ledger.money).toBe(0); }
    }
    expect(won / n).toBeGreaterThan(0.3); expect(won / n).toBeLessThan(0.72);
  }, 30_000);
  it("gibt es nur einmal je Fahrt, nur mit der Regel, und wer nicht zieht, sinkt", () => {
    const off = setup(1); off.startRound({ ...on, last: false }); broke(off, 10); expect(off.room.state.phase).toBe("sinking");
    const g = setup(2); g.startRound(on); broke(g, 10); expect(g.room.state.last!.chance).toBe(LAST.least); g.send(0, { t: "lever" }); g.run(3); expect(g.room.state.last!.at).toBeUndefined(); g.run(LAST.wait); expect(g.room.state.last!.at).toBeDefined(); // one hand is enough in the end
    const h = setup(1); h.startRound(on); broke(h, 10); h.run(LAST.wait + 0.5); expect(h.room.state.phase).toBe("sinking"); const again = setup(1); again.startRound(on); again.room.state.lastUsed = true; broke(again, 10); expect(again.room.state.phase).toBe("sinking");
  });
  it("rechnet die Chance aus der Kasse", () => { expect(lastChance(0, 800)).toBe(0.05); expect(lastChance(400, 800)).toBe(0.43); expect(lastChance(799, 800)).toBe(0.85); });
});

describe("Geheimaufträge", () => {
  it("sieht nur, wem er gehört; am Abend wird aufgedeckt und mit Perlen belohnt", () => {
    const g = setup(2); g.startRound(on); const a = mine(g, 0).spy!, b = mine(g, 1).spy!; expect(SPY_IDS).toContain(a.id); expect(b).toBeDefined(); expect(JSON.stringify(g.inbox.get("c0")!.filter((m) => m.t === "state"))).not.toMatch(/"spies":\[\{|"spy":\{/);
    inner(g.room).spies.set(g.ids[0], { id: "dance2", n: 0, done: false }); g.send(0, { t: "emote", emote: "dance" }); g.send(0, { t: "emote", emote: "dance" }); expect(mine(g, 0).spy).toEqual({ id: "dance2", n: 2, done: true }); inner(g.room).spies.set(g.ids[1], { id: "jobs2", n: 1, done: false });
    const was = pearlsOf(g.room.state, g.ids[0]); g.give(5000); g.payday(); expect(g.room.state.reveal!.spies).toEqual([{ pid: g.ids[0], id: "dance2", done: true }, { pid: g.ids[1], id: "jobs2", done: false }]);
    expect(g.room.state.pearls![g.ids[0]]).toBe(was + PEARLS.spy + PEARLS.paid); expect(g.room.state.pearls![g.ids[1]]).toBe(PEARLS.start + PEARLS.paid); expect(mine(g, 0).spy).toBeUndefined();
  });
  it("aus heißt aus", () => { const g = setup(1); g.startRound({ ...on, spy: false }); expect(mine(g, 0).spy).toBeUndefined(); });
  it("zählt Niederlagen in Folge aus echten Spielen", () => { const g = setup(1, { level: 7 }); g.startRound(on); inner(g.room).spies.set(g.ids[0], { id: "games3", n: 0, done: false }); const r = g.room as unknown as { settle: (t: object, b: object, f: number, x: string[]) => void }; for (const game of ["slots", "slots", "dice", "keno"]) r.settle({ id: "x", game, startedAt: 0 }, { pid: g.ids[0], amount: 10, pick: 0 }, 0, []); expect(inner(g.room).spies.get(g.ids[0])!.done).toBe(true); });
});

describe("Wett-Laden", () => {
  it("eine Wette auf Freunde bleibt geheim, kostet Perlen und zahlt am Abend", () => {
    const g = setup(3); g.toHarbour(on); g.room.state.tip!.q = "plus"; spice(g, 0, { do: "tip", who: g.ids[0], n: 2 }); expect(g.room.state.tip!.in).toEqual([]); // not on oneself
    spice(g, 0, { do: "tip", who: g.ids[1], n: 2 }); spice(g, 2, { do: "tip", who: g.ids[0], n: 1 }); spice(g, 0, { do: "tip", who: g.ids[1], n: 2 }); expect(g.room.state.pearls![g.ids[0]]).toBe(3); expect(g.room.state.tip).toEqual({ q: "plus", in: [g.ids[0], g.ids[2]] }); expect(mine(g, 0).tip).toEqual({ who: g.ids[1], n: 2 }); expect(mine(g, 1).tip).toBeUndefined();
    day(g); g.room.state.day!.rows[g.ids[1]] = { bets: 3, net: 50, win: 60, winGame: "slots", loss: 10, lossGame: "slots", chores: 0 }; g.give(5000); g.payday(); const r = g.room.state.reveal!; expect(r.winners).toEqual([g.ids[1]]); expect(r.tips).toEqual([{ pid: g.ids[0], who: g.ids[1], n: 2, paid: 6 }, { pid: g.ids[2], who: g.ids[0], n: 1, paid: 0 }]);
  });
  it("ist niemand richtig, kommt der Einsatz zurück; allein wettet man auf sich selbst", () => {
    const g = setup(2); g.toHarbour(on); g.room.state.tip!.q = "busy"; spice(g, 0, { do: "tip", who: g.ids[1], n: 3 }); day(g); g.give(5000); g.payday(); expect(g.room.state.reveal!.tips[0].paid).toBe(3);
    const rows = { a: { net: 5, win: 9, loss: 4, chores: 0, bets: 2 } }; expect(tipWinners("plus", rows, ["a"], 100)).toEqual(["a"]); expect(tipWinners("win", rows, ["a"], 100)).toEqual([]); expect(tipWinners("plus", rows, ["a", "b"], 100)).toEqual(["a"]);
  });
  it("fünf Perlen werden eine Marke für alle, zweimal je Hafen; weit weg geht nichts", () => {
    const g = setup(1); g.toHarbour(on); g.room.state.pearls![g.ids[0]] = 17; const m = g.room.state.marks; for (let i = 0; i < 4; i++) spice(g, 0, { do: "swap" }); expect(g.room.state.marks).toBe(m + 2); expect(g.room.state.pearls![g.ids[0]]).toBe(7);
    const far = setup(1, { noRange: false }); far.toHarbour(on); far.room.state.pearls![far.ids[0]] = 9; spice(far, 0, { do: "swap" }); expect(far.room.state.pearls![far.ids[0]]).toBe(9); const c = standAt(cityHouse("bets")); Object.assign(inner(far.room).players.get(far.ids[0])!.body, { x: c.x, y: 0, z: c.z }); spice(far, 0, { do: "swap" }); expect(far.room.state.pearls![far.ids[0]]).toBe(4);
  });
});

describe("Duell-Laden", () => {
  const duel = (g: G) => g.room.state.duel!, start = (kind: Duel["kind"], players = 2, stake = 2) => { const g = setup(players); g.toHarbour(on); spice(g, 0, { do: "duel", kind, n: stake }); if (players > 1) spice(g, 1, { do: "join" }); return g; };
  it("Blitzlampe: die schnellere Hand punktet, zu früh ist ein Punkt für den anderen", () => {
    const g = start("quick"); expect(g.room.state.pearls).toMatchObject({ [g.ids[0]]: 3, [g.ids[1]]: 3 }); const seat = inner(g.room).players.get(g.ids[0])!.body; expect(Math.abs(seat.x - DUEL_AT.x)).toBeCloseTo(DUEL_AT.side); g.run(DUEL.count + 0.1); expect(duel(g).phase).toBe("calm");
    spice(g, 1, { do: "hit" }); expect(duel(g)).toMatchObject({ phase: "show", a: { won: 1 }, b: { foul: true } }); g.run(DUEL.show + DUEL.count + 0.1); for (let i = 0; i < 400 && duel(g).phase === "calm"; i++) g.run(1 / 30); expect(duel(g).phase).toBe("play");
    g.run(0.4); spice(g, 1, { do: "hit", ms: 380 }); g.run(0.1); spice(g, 0, { do: "hit", ms: 310 }); g.run(0.1); expect(duel(g).a).toMatchObject({ ms: 310, won: 2 }); g.run(DUEL.show + 0.1); expect(duel(g)).toMatchObject({ phase: "over", winner: g.ids[0] }); expect(g.room.state.pearls).toMatchObject({ [g.ids[0]]: 7, [g.ids[1]]: 3 }); expect(g.room.state.champ).toBe(g.ids[0]); expect(g.room.state.trip![g.ids[0]].duels).toBe(1); g.run(DUEL.over + 0.1); expect(g.room.state.duel).toBeUndefined();
  });
  it("wann die Lampe angeht, steht nirgends im Zustand, und niemand ist schneller als ein Mensch", () => { const g = start("quick"); g.run(DUEL.count + 0.2); const s = JSON.stringify(g.room.state); expect(s).not.toContain("lampAt"); expect(s).not.toContain(String(inner(g.room).lampAt)); for (let i = 0; i < 400 && duel(g).phase === "calm"; i++) g.run(1 / 30); g.run(0.3); spice(g, 0, { do: "hit", ms: 1 }); expect(duel(g).a.ms).toBeGreaterThanOrEqual(DUEL.human); });
  it("Armdrücken: wer den Takt trifft, drückt den anderen nieder", () => {
    const g = start("arm"); g.run(DUEL.count + 0.1); const now = () => inner(g.room).now; for (let i = 0; i < 900 && duel(g).phase === "play"; i++) { g.run(1 / 30); if (gripOf(now() - duel(g).at) > 0.9) spice(g, 0, { do: "hit", at: now() }); else if (i % 9 === 0 && gripOf(now() - duel(g).at) < 0.2) spice(g, 1, { do: "hit", at: now() }); } expect(duel(g).tilt).toBe(-1); g.run(DUEL.show + 0.2); expect(duel(g).winner).toBe(g.ids[0]); expect(needle(0)).toBe(0); expect(needle(DUEL.beat)).toBe(1);
  });
  it("Würfeln: der Server würfelt, zwei Punkte entscheiden", () => { const g = start("dice"); for (let i = 0; i < 60 && duel(g)?.phase !== "over"; i++) { spice(g, 0, { do: "hit" }); spice(g, 1, { do: "hit" }); g.run(0.5); } expect(duel(g).phase).toBe("over"); const w = duel(g).winner!; expect(g.room.state.pearls![w]).toBe(7); });
  it("allein spielt die Wirtin mit, dreimal je Hafen; jedes Duell geht zu Ende", () => { const g = start("dice", 1, 1); for (let k = 0; k < 4; k++) { if (k) spice(g, 0, { do: "duel", kind: (["quick", "arm", "dice"] as const)[k % 3], n: 1 }); g.room.state.pearls![g.ids[0]] = 9; spice(g, 0, { do: "house" }); if (k === 3) { expect(duel(g).phase).toBe("wait"); break; } expect(duel(g).b!.pid).toBe(HOUSE); for (let i = 0; i < 160 && g.room.state.duel; i++) g.run(0.5); expect(g.room.state.duel).toBeUndefined(); } });
  it("wer geht, verliert; legt das Boot ab, bekommen beide ihren Einsatz zurück", () => { const g = start("arm"); g.run(DUEL.count + 1); spice(g, 1, { do: "leave" }); expect(duel(g).winner).toBe(g.ids[0]); const h = start("arm"); h.run(1); (h.room as unknown as { callOff: () => void }).callOff(); expect(h.room.state.pearls).toMatchObject({ [h.ids[0]]: 5, [h.ids[1]]: 5 }); const q = start("dice"); q.room.leave("c1"); q.run(0.2); expect(duel(q).winner).toBe(q.ids[0]); });
  it("niemand setzt Perlen, die er nicht hat", () => { const g = setup(2); g.toHarbour(on); g.room.state.pearls![g.ids[0]] = 1; spice(g, 0, { do: "duel", kind: "arm", n: 3 }); expect(g.room.state.duel).toBeUndefined(); g.room.state.pearls![g.ids[0]] = 5; spice(g, 0, { do: "duel", kind: "arm", n: 3 }); g.room.state.pearls![g.ids[1]] = 2; spice(g, 1, { do: "join" }); expect(duel(g).phase).toBe("wait"); });
});

describe("Preise am Ende", () => {
  it("kommen erst beim Untergang oder beim Sieg, und niemand geht leer aus", () => {
    const g = setup(3); g.startRound({ ...on, last: false }); g.give(5000); g.payday(); expect(g.room.state.prizes).toBeUndefined(); g.sail(); g.room.state.lifebuoy = false; g.setMoney(0); g.payday(); g.run(10); expect(g.room.state.phase).toBe("result"); expect(new Set(g.room.state.prizes!.map((p) => p.pid))).toEqual(new Set(g.ids));
    const row = (x: object) => ({ net: 0, win: 0, loss: 0, chores: 0, bets: 0, duels: 0, spies: 0, falls: 0, ...x }); expect(prizes([{ id: "a" }, { id: "b" }, { id: "c" }], { a: row({ net: 90, win: 50, chores: 9 }), b: row({ net: -80, loss: 60 }) }, {})).toEqual([{ id: "gold", pid: "a", n: 90 }, { id: "sinker", pid: "b", n: 60 }, { id: "soul", pid: "c", n: 0 }]);
    expect(prizes([{ id: "a" }], { a: row({ net: 90, win: 50, chores: 9, bets: 4 }) }, {})).toHaveLength(3);
  });
});

it("die Spielwiese und die Übungsfahrt bleiben ohne Würze; ein gespeicherter Hafen kennt alles wieder", async () => {
  const g = setup(1); g.toHarbour({ ...on, play: true }); expect(g.room.state.crazy).toBeUndefined();
  const { GameRoomCore } = await import("../server/room"); const h = setup(2); h.toHarbour(on); spice(h, 0, { do: "card", n: 1 }); spice(h, 0, { do: "tip", who: h.ids[1], n: 2 }); spice(h, 1, { do: "duel", kind: "arm", n: 1 }); spice(h, 0, { do: "join" }); const file = JSON.parse(JSON.stringify(h.room.save())); const r = GameRoomCore.restore({ code: "ABCDE", send: () => undefined }, file)!;
  expect(r.state.crazy!.votes[h.ids[0]]).toBe(1); expect(r.state.duel).toBeUndefined(); expect(r.state.pearls).toMatchObject({ [h.ids[0]]: 3, [h.ids[1]]: 5 }); expect(JSON.stringify(r.state)).not.toContain('"who"');
});
