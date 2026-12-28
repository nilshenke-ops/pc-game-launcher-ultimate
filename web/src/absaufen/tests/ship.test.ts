import { describe, expect, it } from "vitest";
import { setup } from "./helpers";
import { CHORE_IDS, CHORE_SECONDS, EVENT_IDS, EVENTS, FLOOD, JOBS, LIFT, bonusPay, wageNow, type ChoreId, type EventId } from "../shared/balance";
import { dealStep, jellies, judge, KEYS_OF, needle, pipeFits, tooLate } from "../shared/jobs";
import { buildLevel } from "../shared/halls";
import { CABIN, GALLERY, HALL_X, HALL_Z, HALL_STEP, hallY, inCabin, setGates, type LiftState } from "../shared/level";
import { floodAt, newBody, stepBody, waterLevel, type Body } from "../shared/movement";
import type { JobStep, ServerMessage } from "../shared/protocol";
import type { GameRoomCore } from "../server/room";
import type { Player, Prop } from "../server/base";

interface Inner { players: Map<string, Player>; props: Prop[]; startEvent(id: EventId): void; stow: Body | null; now: number; level: ReturnType<typeof buildLevel>; steps: Map<string, { step: JobStep }>; itemProp(item: string, x: number, y: number, z: number): Prop }
const inner = (r: GameRoomCore) => r as unknown as Inner;
type Game = ReturnType<typeof setup>;
const put = (g: Game, i: number, x: number, y: number, z: number) => { const b = inner(g.room).players.get(g.ids[i])!.body; Object.assign(b, newBody(x, y, z)); return b; };
const step = (g: Game, i = 0) => (g.inbox.get(g.conns[i])!.filter((m) => m.t === "job").at(-1) as Extract<ServerMessage, { t: "job" }> | undefined)?.step ?? null;
const inboat = { water: -9, boots: false, frozen: false, float: false };
/** Presses the right thing at the right time. */
function rightKey(kind: ChoreId, s: JobStep, now: number): number | null {
  switch (JOBS[kind].way) {
    case "beat": return Math.abs(needle(kind, s.from, now) - s.mid!) < JOBS[kind].zone! * 0.6 ? 4 : null;
    case "tilt": return s.want === 0 ? 2 : 0;
    case "turn": return 2;
    default: return s.want!;
  }
}
function workOn(g: Game, i: number, kind: ChoreId, limit = 60) {
  let t = 0;
  while (step(g, i) && t < limit) { const now = inner(g.room).now, s = step(g, i)!, k = now >= s.from ? rightKey(kind, s, now) : null; if (k !== null) g.send(i, { t: "work", k, at: now }); g.run(1 / 30); t += 1 / 30; }
  return t;
}
/** A round whose level has this job. */
function withJob(kind: ChoreId, players = 1) {
  for (let level = 1; level < 60; level++) { const g = setup(players, { level }); g.startRound({ minutes: 8 }); const c = g.room.state.chores.find((x) => x.kind === kind); if (c) return { g, c }; }
  // jobs of later sections
  for (let level = 1; level < 60; level++) { const g = setup(players, { level }); g.toHarbour({ minutes: 8 }); for (let r = 1; r < 4; r++) { g.sail(); g.setMoney(g.room.state.bill * 5); g.payday(); } g.sail(); const c = g.room.state.chores.find((x) => x.kind === kind); if (c) return { g, c }; }
  throw new Error(kind);
}

describe("jobs", () => {
  it("offers all eight jobs somewhere on the ship", () => {
    const seen = new Set<string>(); for (let s = 0; s < 4; s++) for (let i = 1; i < 60; i++) for (const c of buildLevel(i, s).chores) seen.add(c.kind);
    expect([...seen].sort()).toEqual([...CHORE_IDS].sort());
  });
  it("deals moves that can always be done, and judges them", () => {
    let x = 7; const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647);
    for (const kind of [...CHORE_IDS, "safe"] as ChoreId[]) for (let n = 0; n < 400; n++) {
      const j = JOBS[kind], s = dealStep(kind, n % j.n, 10, rnd);
      expect(judge(kind, s, 0, 9.9)).toBe("");
      if (j.way === "dir") { expect(KEYS_OF[j.keys!]).toContain(s.want); expect(judge(kind, s, s.want!, 11)).toBe("ok"); expect(judge(kind, s, KEYS_OF[j.keys!].find((k) => k !== s.want)!, 11)).toBe("slip"); }
      if (j.way === "beat") {
        let hit = 0; for (let t = 10; t < 10 + j.period!; t += 0.02) hit += judge(kind, s, 4, t) === "ok" ? 1 : 0;
        expect(hit * 0.02).toBeGreaterThan(0.2); expect(judge(kind, s, 0, 11)).toBe("");
      }
      if (j.way === "turn") { expect(pipeFits(s.want!, s.turn!)).toBe(false); let k = 0; while (judge(kind, s, 2, 11) === "more") k++; expect(k).toBeLessThan(4); }
      if (j.way === "tilt") { expect(judge(kind, s, s.want!, 11)).toBe("slip"); expect(tooLate(kind, s, 10 + j.limit!)).toBe(false); expect(tooLate(kind, s, 13)).toBe(true); }
      if (j.way === "crank") { expect(judge(kind, s, s.want!, 11)).toBe("ok"); expect(judge(kind, s, 2 - s.want!, 11)).toBe(""); }
    }
  });
  it.each(CHORE_IDS)("pays %s once after all its moves, without waiting for a held button", (kind) => {
    const { g, c } = withJob(kind), s = g.room.state, money = s.money, pay = wageNow(s);
    g.send(0, { t: "interact", target: `chore:${c.id}` }); expect(step(g)).toMatchObject({ n: 0, of: JOBS[kind].n });
    g.run(0.45); expect(g.room.state.chores.find((x) => x.id === c.id)!.until).toBeUndefined();
    const t = workOn(g, 0, kind); expect(t).toBeLessThan(22);
    expect(g.room.state.money - money).toBe(pay); expect(g.room.state.chores.find((x) => x.id === c.id)!.readyAt).toBeGreaterThan(g.room.state.now);
    g.send(0, { t: "work", k: 4, at: g.room.state.now }); g.run(1); expect(g.room.state.money - money).toBe(pay);
  }, 30_000);
  it("does not pay for wrong, early, invented or foreign moves", () => {
    const { g, c } = withJob("porthole", 2), money = g.room.state.money, now = () => inner(g.room).now;
    g.send(1, { t: "work", k: 0, at: now() }); g.send(0, { t: "interact", target: `chore:${c.id}` });
    for (let i = 0; i < 40; i++) g.send(0, { t: "work", k: step(g)!.want, at: now() + 99 }); // before the move has even been dealt out
    expect(step(g)!.n).toBe(0); g.run(0.5);
    g.send(1, { t: "work", k: step(g)!.want, at: now() }); expect(step(g)!.n).toBe(0);
    const wrong = [0, 1, 2, 3].find((k) => k !== step(g)!.want)!; g.send(0, { t: "work", k: wrong, at: now() });
    expect(step(g)!.slip).toBeTruthy(); g.send(0, { t: "work", k: step(g)!.want, at: now() }); expect(step(g)!.n).toBe(0);
    for (const k of [-1, 5, 1.5, "a", null]) g.send(0, { t: "work", k, at: now() }); expect(step(g)!.n).toBe(0);
    g.send(1, { t: "interact", target: `chore:${c.id}` }); expect(g.room.state.chores.find((x) => x.id === c.id)!.by).toBe(g.ids[0]);
    g.send(0, { t: "release" }); expect(step(g)).toBeNull(); expect(g.room.state.chores.find((x) => x.id === c.id)!.by).toBeUndefined(); expect(g.room.state.money).toBe(money);
  });
  it("lets the glasses slide when nobody pushes against it, and frees a forgotten job", () => {
    const { g, c } = withJob("glasses"); g.send(0, { t: "interact", target: `chore:${c.id}` }); g.run(0.5);
    g.send(0, { t: "work", k: 2 - step(g)!.want!, at: inner(g.room).now }); expect(step(g)!.n).toBe(1);
    g.run(JOBS.glasses.limit! + 0.8); expect(step(g)).toMatchObject({ n: 0 }); expect(step(g)!.slip).toBeTruthy();
    const o = withJob("bottles"); o.g.send(0, { t: "interact", target: `chore:${o.c.id}` }); o.g.run(16); expect(step(o.g)).toBeNull(); expect(o.g.room.state.chores.find((x) => x.id === o.c.id)!.by).toBeUndefined();
  });
  it("still has the easy way: hold one button", () => {
    const { g, c } = withJob("bottles"), money = g.room.state.money;
    g.send(0, { t: "interact", target: `chore:${c.id}:hold` }); g.run(CHORE_SECONDS.bottles - 0.5); expect(g.room.state.money).toBe(money); g.run(1); expect(g.room.state.money).toBeGreaterThan(money);
  });
});

describe("events", () => {
  const start = (id: EventId, players = 2, level = 7) => { const g = setup(players, { level }); g.startRound({ minutes: 8 }); inner(g.room).startEvent(id); return g; };
  it("knows ten of them, and each ends by itself and leaves nothing behind", () => {
    expect(EVENT_IDS).toHaveLength(10);
    for (const id of EVENT_IDS) {
      const g = start(id); (g.room as unknown as { events: unknown[] }).events = []; /* no other one that was drawn for this round may follow */ expect(g.room.state.event?.id, id).toBe(id); expect(g.notes(0)).toContain(`event.${id}`);
      g.run(EVENTS[id] + 1); expect(g.room.state.event, id).toBeUndefined(); expect(g.room.state.chores.some((c) => c.id.startsWith("event_")), id).toBe(false); expect(inner(g.room).level.chores.some((c) => c.id.startsWith("event_")), id).toBe(false); expect(inner(g.room).stow).toBeNull();
    }
  }, 30_000);
  it("safe: pays three jobs for hauling it in, only once", () => {
    const g = start("safe"), s = g.room.state, money = s.money; g.send(0, { t: "interact", target: "chore:event_safe" }); g.run(0.45); workOn(g, 0, "safe");
    expect(g.room.state.money - money).toBe(EVENTS.safePay * bonusPay(s.bill, s.round, s.rules.difficulty)); expect(g.room.state.event).toBeUndefined();
    g.send(1, { t: "interact", target: "chore:event_safe" }); g.run(1); expect(g.room.state.money - money).toBe(EVENTS.safePay * bonusPay(s.bill, s.round, s.rules.difficulty));
  });
  it("leak and safe never stand in front of the lift or inside the hidden room", () => {
    for (let level = 1; level < 40; level++) for (const id of ["leak", "safe"] as const) { const g = start(id, 1, level), c = g.room.state.chores.find((x) => x.id === `event_${id}`)!, l = inner(g.room).level; expect(l.spots!.some((q) => q.x === c.at![0] && q.z === c.at![2])).toBe(true); expect(l.walls.some((w) => c.at![0] > w.x0 && c.at![0] < w.x1 && w.z0 < c.at![2] + 0.6 && w.z1 > c.at![2] + 0.6 && w.y0 < c.at![1] + 1 && w.y1 > c.at![1])).toBe(false); }
  }, 30_000);
  it("moray: a good win at her table earns one mark, a small one none", () => {
    let good = 0, small = 0;
    for (let seed = 1; seed < 40 && !(good && small); seed++) for (const amount of [100, 10]) {
      const g = setup(1, { seed, level: seed }); g.startRound({ minutes: 8 }); g.setMoney(g.room.state.bill * 3);
      inner(g.room).startEvent("moray"); const ev = g.room.state.event!, home = inner(g.room).level.tables.find((x) => x.id === ev.table)!; expect(g.st(home.id).flooded).toBe(false); expect(home.y).toBeGreaterThan(1); expect(home.game).not.toBe("allin");
      const id = g.table("dice")!, marks = g.room.state.marks; ev.table = id; g.send(0, { t: "bet", table: id, amount, pick: 0 }); g.run(14);
      if (g.room.state.money <= g.room.state.bill * 3) continue;
      if (amount === 100) { good++; expect(g.room.state.marks).toBe(marks + 1); expect(g.room.state.event).toBeUndefined(); } else { small++; expect(g.room.state.marks).toBe(marks); }
    }
    expect(good && small).toBeTruthy();
  }, 40_000);
  it("jellyfish lift whoever touches them, then leave them alone for a while", () => {
    const g = start("jellies", 1), r = inner(g.room), p = r.players.get(g.ids[0])!, ev = g.room.state.event!;
    const j = jellies(ev.from, ev.deck!, EVENTS.jellyCount, r.now)[4]; put(g, 0, j.x, hallY(ev.deck!), j.z); g.run(0.1);
    expect(p.floatUntil).toBeGreaterThan(r.now); const until = p.floatUntil; g.run(0.5); expect(p.floatUntil).toBe(until);
    for (let t = 0; t < 30; t += 0.5) for (const q of jellies(ev.from, 2, EVENTS.jellyCount, ev.from + t)) { expect(Math.abs(q.x)).toBeLessThan(HALL_X - 0.5); expect(Math.abs(q.z)).toBeLessThan(11); }
  });
  it("band: everybody walks faster, and only while it plays", () => {
    const g = start("band", 1), b = put(g, 0, -3, 0, 1), l = inner(g.room).level, run = (fast: boolean) => { const c = newBody(b.x, b.y, 0); for (let i = 0; i < 15; i++) stepBody(l, c, { seq: i, mx: 1, mz: 0, yaw: 0, run: false, jump: false, crouch: false }, { ...inboat, fast }, 1 / 30); return Math.hypot(c.vx, c.vz); };
    expect(run(true) / run(false)).toBeCloseTo(EVENTS.bandSpeed, 1);
  });
  it("stowaway: runs about on the ship, can be caught once and pays its fare", () => {
    for (let level = 1; level < 12; level++) {
      const g = start("stowaway", 1, level), r = inner(g.room), at = { ...r.stow! }; let far = 0;
      for (let i = 0; i < 20; i++) { g.run(1); const s = r.stow!; far = Math.max(far, Math.hypot(s.x - at.x, s.z - at.z)); expect(Math.abs(s.x) < HALL_X && Math.abs(s.z) < HALL_Z && s.y > -0.5 && s.y < hallY(3) + 10, `${level}: ${s.x}/${s.y}/${s.z}`).toBe(true); }
      expect(far).toBeGreaterThan(1.5);
      const s = g.room.state, money = s.money; g.send(0, { t: "interact", target: "prop:stow" }); g.send(0, { t: "interact", target: "prop:stow" });
      expect(g.room.state.money - money).toBe(EVENTS.stowPay * bonusPay(s.bill, s.round, s.rules.difficulty)); expect(g.room.state.event).toBeUndefined();
    }
  }, 30_000);
});

describe("water", () => {
  it("rises with the length of the round, warns 30 seconds before and always leaves four tables dry", () => {
    for (const minutes of [3, 5, 8]) {
      const total = minutes * 60, at = floodAt(total); expect(waterLevel(at + 0.5, total)).toBeLessThan(FLOOD.depth); expect(waterLevel(at - 0.5, total)).toBeGreaterThan(FLOOD.depth - 0.01);
      const g = setup(1); g.startRound({ minutes }); let warned = -1, closed = -1;
      while (g.room.state.phase === "round" && g.room.state.timeLeft > 1) { g.run(1); if (warned < 0 && g.notes(0).includes("note.floodSoon")) warned = g.room.state.timeLeft; if (closed < 0 && g.room.state.tables.some((t) => t.flooded)) closed = g.room.state.timeLeft; }
      expect(warned - closed).toBeGreaterThan(FLOOD.warn - 3); expect(warned - closed).toBeLessThan(FLOOD.warn + 3); expect(g.notes(0).filter((n) => n === "note.floodSoon")).toHaveLength(1);
      expect(g.room.state.tables.filter((t) => !t.flooded).length).toBeGreaterThanOrEqual(4);
    }
  }, 60_000);
});

describe("lift", () => {
  const mid = (CABIN.z0 + CABIN.z1) / 2 + 0.2, H = hallY(2), front = CABIN.z0 - 0.8;
  const ready = (players = 1, level = 7, round = 7) => { const g = setup(players, { level, noRange: false }); g.toHarbour({ minutes: 8 }); g.room.state.round = round; g.sail(); return g; };
  const lift = (g: Game) => g.room.state.lift!;
  const press = (g: Game, i = 0) => g.send(i, { t: "interact", target: "lift" });
  const way = LIFT.close + LIFT.start + 2 * LIFT.perDeck + LIFT.stop + 0.3;
  it("opens one more hall in every section and starts in the newest", () => {
    for (const [round, n] of [[1, 1], [4, 2], [7, 3], [10, 4]]) { const g = ready(1, 7, round); expect(inner(g.room).level.halls).toBe(n); expect(lift(g).deck).toBe(n - 1); }
  }, 30_000);
  it("with one hall it closes, plays its tune and opens again", () => {
    const g = ready(1, 7, 1); put(g, 0, 0, 0, mid); press(g); g.run(1); expect(lift(g).to).toBe(0); g.run(way); expect(lift(g)).toMatchObject({ deck: 0 }); expect(lift(g).to).toBeUndefined();
  });
  it("takes people and things along, one hall further all round", () => {
    const g = ready(2), r = inner(g.room); put(g, 0, 0.5, H, mid); put(g, 1, -0.6, H, mid); const o = r.itemProp("crate", 0, H + 0.4, mid + 0.6);
    for (const to of [0, 1, 2]) { press(g); g.run(way); expect(lift(g)).toMatchObject({ deck: to }); expect(lift(g).to).toBeUndefined();
      for (const id of g.ids) { const b = r.players.get(id)!.body; expect(inCabin(b.x, b.y, b.z, to), `${id} ${b.x}/${b.y}/${b.z}`).toBe(true); } expect(inCabin(o.x, o.y, o.z, to), `${o.x}/${o.y}/${o.z}`).toBe(true); g.run(0.2); }
  });
  it("skips a hall when pressed again, and comes when it is called", () => {
    const g = ready(), l = () => lift(g); put(g, 0, 0, H, mid); press(g); expect(l().to).toBe(0); press(g); expect(l().to).toBe(1); press(g); expect(l().to).toBe(0);
    g.run(way); expect(l().deck).toBe(0); put(g, 0, 1.6, H, front); g.run(LIFT.stay); press(g); g.run(way + 1); expect(l()).toMatchObject({ deck: 2 });
    put(g, 0, -12, hallY(1), 0); press(g); g.run(1); expect(l().to).toBeUndefined(); // too far away
  });
  it("pushes nobody through a wall when the doors close on them, and takes a carried person along", () => {
    for (const z of [CABIN.z0 - 0.2, CABIN.z0, CABIN.z0 + 0.1, CABIN.z0 + 0.3]) {
      const g = ready(2), r = inner(g.room); put(g, 0, 0, H, mid); put(g, 1, 0.2, H, z); press(g); g.run(way);
      const b = r.players.get(g.ids[1])!.body, inside = inCabin(b.x, b.y, b.z, 0), outside = Math.abs(b.y - H) < 0.3 && b.z < CABIN.z0 + 0.05; expect(inside || outside, `${z}: ${b.x}/${b.y}/${b.z}`).toBe(true);
    }
    const g = ready(2), r = inner(g.room); put(g, 0, 0, H, mid); put(g, 1, 0.3, H, mid); g.room.leave(g.conns[1]); g.run(0.2); g.send(0, { t: "interact", target: `player:${g.ids[1]}` }); press(g); g.run(way);
    for (const id of g.ids) { const b = r.players.get(id)!.body; expect(b.y, id).toBeLessThan(HALL_STEP / 2); expect(b.y, id).toBeGreaterThan(-0.4); }
  }, 30_000);
  it("never sticks: after wild pressing from every hall it stands open again", () => {
    const g = ready(3), r = inner(g.room); let x = 3; const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 400; i++) { const k = Math.floor(rnd() * 3), deck = Math.floor(rnd() * 3); if (rnd() < 0.3) put(g, k, rnd() < 0.5 ? 0 : 1.6, hallY(deck), rnd() < 0.5 && lift(g).deck === deck && lift(g).to === undefined ? mid : front); press(g, k); g.run(rnd() * 0.6); }
    g.run(20); const l: LiftState = lift(g); expect(l.to).toBeUndefined(); expect(l.next).toBeUndefined(); expect(r.level.doors!.map((d) => !!d.off)).toEqual([0, 1, 2].map((d) => d === l.deck));
  }, 30_000);
  it("keeps the doors of the other halls shut", () => {
    const l = buildLevel(7, 3); setGates(l, { deck: 1 }, false, 0);
    for (let d = 0; d < 4; d++) { const b = newBody(0, hallY(d), front); for (let i = 0; i < 60; i++) stepBody(l, b, { seq: i, mx: 0, mz: -1, yaw: 0, run: true, jump: false, crouch: false }, inboat, 1 / 30); expect(b.z > CABIN.z0 + 0.4, `hall ${d}`).toBe(d === 1); }
  });
  it("floods from below: the promenade first, its gallery never, the engine hall at the very end", () => {
    for (const halls of [1, 2, 3, 4]) { let wet = 0; for (let left = 300; left >= 0; left--) { expect(waterLevel(left, 300, 0, halls)).toBeLessThan(GALLERY - 0.4); wet = Math.max(wet, waterLevel(left, 300, 1, halls) - hallY(1)); expect(waterLevel(left, 300, 2, halls)).toBeLessThan(hallY(2)); } expect(wet).toBeGreaterThan(0.4); }
  });
});

describe("hidden room", () => {
  it("exists once in every section, is closed until somebody pushes the wall, then open for good", () => {
    for (let section = 0; section < 4; section++) for (let seed = 1; seed <= 30; seed++) {
      const l = buildLevel(seed * 31, section), s = l.secret!;
      for (const open of [false, true]) { setGates(l, { deck: 1 }, open, 0); const b = newBody(s.clue.x, s.clue.y, -9.4); for (let i = 0; i < 40; i++) stepBody(l, b, { seq: i, mx: 0, mz: 1, yaw: 0, run: false, jump: false, crouch: false }, inboat, 1 / 30); expect(b.z < -11.6, `${section}/${seed}/${open} ${b.z}`).toBe(open); if (open) expect(Math.hypot(b.x - s.chest.x, b.z - s.chest.z)).toBeLessThan(1.9); }
    }
  });
  it("gives its treasure once per round and says nothing about it before", () => {
    const got = new Set<string>();
    for (let seed = 1; seed <= 25; seed++) {
      const g = setup(2, { seed }), s0 = () => g.room.state.secret!; g.startRound({ minutes: 8 }); expect(s0()).toEqual({});
      g.send(0, { t: "interact", target: "secret:chest" }); expect(s0()).toEqual({}); // the wall comes first
      g.send(0, { t: "interact", target: "secret:wall" }); expect(s0()).toEqual({ by: g.ids[0] });
      const before = { money: g.room.state.money, marks: g.room.state.marks, items: g.room.state.players[1].items.length }; g.send(1, { t: "interact", target: "secret:chest" }); const w = s0().what!; got.add(w);
      const s = g.room.state, d = { money: s.money - before.money, marks: s.marks - before.marks, items: s.players[1].items.length - before.items };
      expect(d).toEqual({ money: w === "chips" ? 2 * bonusPay(s.bill, s.round, s.rules.difficulty) : 0, marks: w === "mark" ? 1 : 0, items: w === "item" ? 1 : 0 });
      g.send(0, { t: "interact", target: "secret:chest" }); expect({ money: g.room.state.money, marks: g.room.state.marks }).toEqual({ money: s.money, marks: s.marks });
    }
    expect(got.size).toBe(3);
  });
});
