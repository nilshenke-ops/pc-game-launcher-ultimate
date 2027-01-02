import { leastOf } from "../shared/spots";
import { firstWay, kenoPick } from "../shared/ways";
import { WRECK } from "../shared/wreck";
import { describe, expect, it } from "vitest";
import { levelWith, setup } from "./helpers";
import { BIG_ITEMS, CREW_ITEMS, GAME_IDS, GAME_INFO, ITEM_IDS, KEEP_ITEMS, MARKS, PLAYER, ROUNDS, SECTION_GAMES, sectionOf, SONG, isUpgrade, type GameClass, type GameId, type ItemId } from "../shared/balance";
import { buildLevel } from "../shared/halls";
import { CANS, HARBOUR, hallY, harbourLevel, inBoat, lobbyLevel, onSeat, type Level } from "../shared/level";
import { guestAt, guestsOf } from "../shared/guests";
import { newBody, stepBody } from "../shared/movement";
import { CHIP_FEATS, FEATS, isSecret, QUESTS, questBet, questResult, type Result } from "../shared/quests";

describe("levels", () => {
  /** Flood fill with the real movement rules, starting where the lift stops in every hall. */
  const reach = (l: Level) => {
    const seen = new Set<string>(), q: [number, number, number][] = l.halls ? Array.from({ length: l.halls }, (_, h) => [0, hallY(h), l.spawn.z]) : [[l.spawn.x, l.spawn.y, l.spawn.z]], S = 0.5, key = (x: number, y: number, z: number) => `${Math.round(x / S)}|${Math.round(y / 1.2)}|${Math.round(z / S)}`;
    const at: [number, number, number][] = [];
    while (q.length) {
      const [x, y, z] = q.pop()!; const k = key(x, y, z); if (seen.has(k)) continue; seen.add(k); at.push([x, y, z]);
      for (const [mx, mz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const b = newBody(x, y, z); for (let i = 0; i < 6; i++) stepBody(l, b, { seq: 0, mx, mz, yaw: 0, run: true, jump: false, crouch: false }, { water: -9, boots: false, frozen: false, float: false }, 1 / 30);
        if (!seen.has(key(b.x, b.y, b.z))) q.push([b.x, b.y, b.z]);
      }
    }
    return at;
  };
  it("has the promised mix of tables and only reachable ones in every section", { timeout: 60_000 }, () => {
    for (let section = 0; section < 4; section++) for (let seed = 1; seed <= 400; seed++) {
      const l = buildLevel(seed * 7919, section), games = l.tables.map((t) => t.game), kinds = new Set(games);
      expect(l.tables.length).toBeGreaterThanOrEqual(8); expect(new Set(l.tables.map((t) => t.id)).size).toBe(l.tables.length);
      for (const c of ["simple", "shared", "risky"] as GameClass[]) expect([...kinds].filter((g) => GAME_INFO[g].is.includes(c)).length, `${section}/${seed}/${c}`).toBeGreaterThanOrEqual(2);
      for (const g of kinds) { expect(games.filter((x) => x === g).length).toBeLessThanOrEqual(3 * (section + 1)); expect([...SECTION_GAMES.slice(0, section + 1).flat(), "dice", "allin"]).toContain(g); }
      for (let hall = 0; hall <= section; hall++) for (const t of l.tables.filter((x) => x.deck === hall)) expect([...SECTION_GAMES[hall], "dice", ...(hall === section ? ["allin"] : [])]).toContain(t.game);
      expect(games.filter((g) => g === "allin").length).toBeLessThanOrEqual(1);
      if (seed > 3) continue; // a thousand more ships of every section are walked through in level.test.ts
      const at = reach(l);
      for (const t of [...l.tables, ...l.chores, { id: "lift", ...l.lift }, { id: "bell", ...l.bell }]) expect(at.some(([x, y, z]) => Math.hypot(x - t.x, z - t.z) < 2.3 && Math.abs(y - t.y) < 1), `${section}/${seed}/${t.id}`).toBe(true);
    }
    expect(new Set(SECTION_GAMES.flat()).size + 2).toBe(GAME_IDS.length);
  });
  it("lets people reach everything in the harbour, the slide included", () => {
    const at = reach(harbourLevel(0)), H = HARBOUR;
    for (const s of [H.office, H.till, H.wardrobe, H.press, H.board, { x: 10, z: 22, r: 1 }, { x: -13, z: 13.6, r: 0.7 }]) expect(at.some(([x, , z]) => Math.hypot(x - s.x, z - s.z) < s.r), JSON.stringify(s)).toBe(true);
    expect(at.some(([, y]) => y > 1.9)).toBe(true); 
    // nobody gets out to sea, except on the slide that comes back from the wreck course; whoever is in the water is put back by the server (wreckroom.test.ts)
    const S = WRECK.slide; expect(at.filter(([x, y, z]) => y >= WRECK.sea && !(Math.abs(x) <= H.half.x && z < H.boat.z1) && !(x >= S.x0 && x <= S.x1 && z <= S.z1))).toEqual([]);
    expect(reach(lobbyLevel()).length).toBeGreaterThan(50);
  }, 30_000); // the whole world on foot
});

const wishes: Record<GameId, object> = Object.fromEntries(GAME_IDS.map((g) => [g, g === "keno" ? { nums: [1, 2, 3, 4, 5] } : g === "depth" ? { pick: 50, nums: [1] } : g === "plinko" || g === "mines" ? { pick: 3 } : {}])) as Record<GameId, object>;

describe("whole trip", () => {
  it("goes through twelve rounds and four sections, plays all tables and reaches a finale", { timeout: 60_000 }, () => {
    const g = setup(3, { seed: 3 }); g.toHarbour({ minutes: 3 });
    const played = new Set<string>(), sections = new Set<number>(); let bill = g.room.state.bill;
    for (let round = 1; round <= ROUNDS; round++) {
      expect(g.room.state).toMatchObject({ phase: "harbour", round }); sections.add(sectionOf(round));
      expect(g.room.state.offers).toHaveLength(5); expect(g.room.state.quest).toBeTruthy();
      if (round > 1) expect(g.room.state.bill).toBeGreaterThan(bill); bill = g.room.state.bill;
      g.send(1, { t: "quest", take: true }); g.sail(); expect(g.room.state.phase).toBe("round"); expect(g.room.level.section).toBe(sectionOf(round));
      g.setMoney(bill * 8);
      for (const t of g.room.level.tables) { g.send(0, { t: "bet", table: t.id, amount: Math.max(100, leastOf(g.st(t.id).limit, t.vip, t.deck)), ...wishes[t.game], ...(t.game === "keno" ? { nums: Array.from({ length: kenoPick(firstWay("keno", t.deck)) }, (_, i) => i + 1) } : {}) }); expect(g.st(t.id).state, t.id).not.toBe("idle"); played.add(t.game); }
      g.run(2.9); const allin = g.table("allin"); if (allin) { g.each({ t: "act", table: allin, a: "press" }); }
      g.run(4); for (const t of g.room.level.tables) for (const a of ["cashout", "stand", "open", "step", "leave", "draw", "roll"]) g.send(0, { t: "act", table: t.id, a, n: 1, nums: [0] });
      for (let i = 0; i < 70; i++) { g.run(1); for (const t of g.room.level.tables) if (t.game === "craps") g.send(0, { t: "act", table: t.id, a: "roll" }); } expect(g.room.state.tables.every((t) => t.state === "idle"), JSON.stringify(g.room.state.tables.filter((t) => t.state !== "idle"))).toBe(true);
      g.setMoney(bill * 1.3); g.payday();
    }
    expect(played.size).toBeGreaterThanOrEqual(18); expect(sections.size).toBe(4);
    expect(g.room.state.phase).toBe("finale");
    const money = g.room.state.money; g.each({ t: "vote", coin: true }); g.run(1); expect(g.room.state.phase).toBe("coin"); expect(g.room.state.coin!.result).toBeUndefined();
    g.run(6.5); expect(g.room.state.coin!.result).toBeTypeOf("boolean"); expect(g.room.state.money).toBe(g.room.state.coin!.result ? money * 2 : 0);
    g.run(4); expect(g.room.state.phase).toBe("result"); expect(["secret", "saved"]).toContain(g.room.state.ending);
  });

  it("ends saved or rich when the crew just pays and leaves", { timeout: 30_000 }, () => {
    for (const [left, ending] of [[0.2, "saved"], [0.8, "rich"]] as const) {
      const g = setup(2); g.toHarbour({ minutes: 3 });
      for (let r = 1; r <= ROUNDS; r++) { g.sail(); g.setMoney(Math.round(g.room.state.bill * (1 + left))); g.payday(); }
      g.each({ t: "vote", coin: false }); g.run(0.2); expect(g.room.state.ending).toBe(ending);
    }
  });
  it("needs everybody for the coin and leaves by itself otherwise", () => {
    const g = setup(2); g.toHarbour({ minutes: 3 }); for (let r = 1; r <= ROUNDS; r++) { g.sail(); g.setMoney(g.room.state.bill * 2); g.payday(); }
    g.send(0, { t: "vote", coin: true }); g.send(1, { t: "vote", coin: false }); g.run(30); expect(g.room.state.phase).toBe("finale"); g.run(32); expect(g.room.state.phase).toBe("result");
  });
  it("goes on forever in endless mode with whole safe numbers", { timeout: 40_000 }, () => {
    const g = setup(1); g.toHarbour({ endless: true, minutes: 3 });
    for (let r = 1; r <= 26; r++) { expect(g.room.state.round).toBe(r); g.sail(); expect(g.room.level.section).toBe(sectionOf(r)); g.setMoney(Math.min(9e15, g.room.state.bill * 2)); g.payday(); expect(Number.isSafeInteger(g.room.state.bill)).toBe(true); }
    expect(g.room.state.phase).toBe("harbour");
  });
  it("runs without a clock until everybody rings the closing bell", () => {
    const g = setup(2); g.startRound({ minutes: 0 }); g.run(400); expect(g.room.state.phase).toBe("round"); expect(g.room.water()).toBeLessThan(0);
    g.send(0, { t: "interact", target: "bell" }); g.run(2); expect(g.room.state.phase).toBe("round"); g.send(1, { t: "interact", target: "bell" }); g.run(2); expect(g.room.state.phase).toBe("payday");
  });
  it("only accepts the rules the menu offers, only from the captain, only in the lobby", () => {
    const g = setup(2); g.send(0, { t: "rules", minutes: 1, difficulty: 0.5, money: 0.2, noLimit: true, endless: false, marks: 50, harbour: 1 });
    expect(g.room.state.rules).toMatchObject({ minutes: 5, difficulty: 1, money: 0, noLimit: true, marks: 4, harbour: 0 });
    g.send(1, { t: "rules", minutes: 3, difficulty: 1, money: 0, noLimit: false, endless: true, marks: 0, harbour: 0 }); expect(g.room.state.rules.endless).toBe(false);
  });
  it("locks tables on the flooded floor until the diving bell is used", () => {
    const level = [...Array(200).keys()].find((s) => buildLevel(s, 0).tables.some((t) => t.y < 1 && t.game === "helm"))!, g = setup(1, { level }); g.startRound(); g.run(230);
    const t = g.room.level.tables.find((x) => x.y < 1 && x.game === "helm")!; expect(g.st(t.id).flooded).toBe(true);
    g.send(0, { t: "bet", table: t.id, amount: 10 }); expect(g.st(t.id).bets).toHaveLength(0);
    const p = g.room.player(g.ids[0])!; Object.assign(p.body, { x: t.x, y: 0, z: t.z + 1 }); p.pub.items = ["bell"]; g.send(0, { t: "use", slot: 0, yaw: 0, pitch: 0 }); g.run(0.1);
    expect(g.st(t.id).flooded).toBe(false); g.send(0, { t: "bet", table: t.id, amount: 10 }); expect(g.st(t.id).bets).toHaveLength(1);
  });
  it("enforces standing next to the table", () => {
    const g = setup(1, { noRange: false }); g.startRound(); const t = g.room.level.tables.find((x) => x.deck === 0)!;
    g.send(0, { t: "bet", table: t.id, amount: 10, ...wishes[t.game] }); expect(g.st(t.id).bets).toHaveLength(0); expect(g.notes(0)).toContain("err.tooFar");
  });
  it("never lets the happy hour hit a table that cannot be used", () => {
    for (let seed = 0; seed < 60; seed++) { const g = setup(1, { seed, level: seed }); g.startRound(); (g.room as unknown as { startEvent(e: string): void }).startEvent("happy"); const t = g.room.level.tables.find((x) => x.id === g.room.state.happyGame)!; expect(t.y).toBeGreaterThan(1); expect(t.game).not.toBe("allin"); }
  });
  it("sends the crew to a meeting point that is not the start", () => {
    let seen = 0;
    for (let seed = 0; seed < 60 && seen < 5; seed++) {
      const g = setup(1, { seed }); g.startRound(); const t = g.room.state.tasks.find((x) => x.id === "meet"); if (!t) continue; seen++;
      g.run(20); expect(g.room.state.tasks.find((x) => x.id === "meet")!.done).toBe(false);
      const [deck, , id] = t.at!.split(":"), at = g.room.level.zones.find((z) => z.deck === Number(deck) && z.id === id)!; Object.assign(g.room.player(g.ids[0])!.body, { x: at.x, y: at.y, z: at.z }); g.run(4); expect(g.room.state.tasks.find((q) => q.id === "meet")!.done).toBe(true);
    }
    expect(seen).toBeGreaterThan(2);
  });
});

describe("harbour", () => {
  it("sells from the shelf over the till, lets things be put back and delivers them at the hatch", () => {
    const g = setup(2); g.toHarbour({ marks: 12 }); const o = () => g.room.state.offers, small = o().map((x, i) => ({ ...x, i })).sort((a, b) => a.price - b.price)[0];
    g.send(0, { t: "shelf", i: small.i }); expect(o()[small.i].state).toBe("cart"); g.send(1, { t: "shelf", i: small.i }); expect(o()[small.i].state).toBe("shelf");
    g.send(0, { t: "checkout" }); expect(g.room.state.marks).toBe(12);
    g.send(0, { t: "shelf", i: small.i }); g.send(1, { t: "checkout" }); expect(g.room.state.marks).toBe(12 - small.price); expect(o()[small.i].state).toBe("sold");
    g.send(0, { t: "reroll", what: "shop" }); g.send(0, { t: "reroll", what: "shop" }); expect(g.room.state.marks).toBe(12 - small.price - 2 - 3); expect(o()[small.i].state).toBe("sold"); expect(o()).toHaveLength(5);
    if (isUpgrade(small.id)) return; expect(g.room.state.orders).toEqual([small.id]); g.sail(); expect(g.room.state.orders).toEqual([]);
    const pos = g.inbox.get("c0")!.filter((m) => m.t === "pos" && m.all).at(-1) as unknown as { o: [string, string][] }; expect(pos.o.some((x) => x[1] === `i_${small.id}`)).toBe(true);
    g.setMoney(g.room.state.bill); g.payday(); expect(g.room.state.orders).toEqual([small.id]); // nobody fetched it: it comes again
  });
  it("offers nothing useless to somebody alone", () => {
    for (let seed = 0; seed < 80; seed++) { const g = setup(1, { seed }); g.toHarbour(); for (const o of g.room.state.offers) expect(CREW_ITEMS).not.toContain(o.id as ItemId); }
  });
  it("offers only orders that can be done, and pays them", () => {
    for (let seed = 0; seed < 60; seed++) { const g = setup(1, { seed, level: seed * 13 }); g.toHarbour(); const q = QUESTS.find((x) => x.id === g.room.state.quest!.id)!, l = buildLevel(g.room.state.seed, 0); if (q.games) expect(q.games.some((x) => l.tables.some((t) => t.game === x))).toBe(true); }
    const lv = levelWith(buildLevel, 0, ["roulette"]), g = setup(1, { level: lv }); g.toHarbour(); g.room.state.quest!.id = "redtide"; const marks = g.room.state.marks, reward = g.room.state.quest!.reward;
    g.send(0, { t: "quest", take: true }); g.sail(); g.setMoney(1e6); const id = g.table("roulette");
    for (let i = 0; i < 16 && !g.room.state.quest!.done; i++) { g.send(0, { t: "bet", table: id, amount: 100, pick: 37 }); g.run(21.5); }
    expect(g.room.state.quest!.done).toBe(true); expect(g.room.state.marks - marks).toBeGreaterThanOrEqual(reward);
  });
  it("shows every source of marks on its own", () => {
    const g = setup(1); g.startRound(); g.setMoney(Math.round(g.room.state.bill * 1.5)); const before = g.room.state.marks; g.payday(); const m = g.room.state.lastBill!.marks;
    expect(m).toMatchObject({ base: MARKS.base[0], surplus: 3 }); expect(g.room.state.marks - before).toBe(m.base + m.surplus);
  });
  it("puts people into the pawn press, but only they themselves say yes", () => {
    const g = setup(2); g.toHarbour(); const [a, b] = g.ids.map((id) => g.room.player(id)!), sits = (p: typeof a) => onSeat(p.body.x, p.body.y, p.body.z);
    Object.assign(a.body, { x: 9.8, y: 0, z: -5.4 }); Object.assign(b.body, { x: 9.8, y: 0, z: -4.6 }); g.send(0, { t: "interact", target: `player:${g.ids[1]}` }); g.run(0.2); expect(b.carriedBy).toEqual([g.ids[0]]);
    g.send(0, { t: "interact", target: "press" }); g.run(0.5); expect(sits(b)).toBe(true); expect(b.carriedBy).toEqual([]); expect(b.pub.off).toEqual([]);
    g.send(0, { t: "interact", target: "press" }); g.run(0.2); expect(sits(a)).toBe(false); // taken
    g.send(1, { t: "pawn", part: "mouth" }); expect(b.pub.off).toEqual(["mouth"]); expect(a.pub.off).toEqual([]);
  });
  it("knocks the helmet off on the pier: it counts as a ball and comes back", () => {
    const g = setup(2); g.toHarbour(); const [a, b] = g.ids.map((id) => g.room.player(id)!), props = () => (g.room as unknown as { props: { id: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; held: string }[] }).props;
    (g.room as unknown as { knock(p: unknown, x: number, y: number, z: number, t: boolean): void }).knock(a, 0, 3, 0, true); expect(a.pub.bare).toBe(true); const helm = props().find((o) => o.id === `helm-${a.id}`)!; expect(helm).toBeTruthy();
    const h = HARBOUR.hoop; Object.assign(helm, { x: h.x, y: h.y + 0.6, z: h.z, vx: 0, vy: 0, vz: 0 }); g.run(0.6); expect(g.room.state.hoops).toBe(1);
    g.run(4); Object.assign(b.body, { x: helm.x + 1, y: 0, z: helm.z }); g.send(1, { t: "interact", target: `prop:${helm.id}` }); g.run(0.1); expect(helm.held).toBe(b.id);
    g.send(1, { t: "throw", yaw: 0, pitch: 0, soft: true }); g.run(1); Object.assign(a.body, { x: helm.x, y: 0, z: helm.z }); g.run(0.3); expect(a.pub.bare).toBeUndefined(); expect(props().some((o) => o.id === `helm-${a.id}`)).toBe(false);
  });
  it("walks hand in hand until somebody lets go", () => {
    const g = setup(2); g.startRound(); const [a, b] = g.ids.map((id) => g.room.player(id)!); Object.assign(a.body, { x: 0, y: 0, z: 9 }); Object.assign(b.body, { x: 0, y: 0, z: 10 });
    g.send(0, { t: "interact", target: `player:${b.id}:hand` }); expect(b.pub.pulledBy).toBe(a.id);
    for (let i = 0; i < 60; i++) { a.body.z -= 0.08; g.run(0.034); } expect(b.body.z).toBeLessThan(7.5); expect(Math.hypot(a.body.x - b.body.x, a.body.z - b.body.z)).toBeLessThan(2.5);
    g.send(0, { t: "interact", target: `player:${b.id}:hand` }); expect(b.pub.pulledBy).toBeUndefined();
  });
  it("stacks crates, hands out popcorn and puts a thrown hat on somebody", () => {
    const g = setup(2); g.startRound(); type O = { id: string; kind: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; held: string };
    const [a, b] = g.ids.map((id) => g.room.player(id)!), props = () => (g.room as unknown as { props: O[] }).props, still = { vx: 0, vy: 0, vz: 0 }, crate = props().find((o) => o.kind === "crate")!, chair = props().find((o) => o.kind === "chair")!, hat = props().find((o) => o.kind === "tophat")!;
    Object.assign(crate, still, { x: 0, y: 0.2, z: 4 }); Object.assign(chair, still, { x: 0.05, y: 1.4, z: 4 }); g.run(2); expect(crate.y).toBeCloseTo(0.2, 1); expect(chair.y).toBeCloseTo(0.95, 1);
    const l = g.room.level, i = l.decor.findIndex((d) => d.model === "x_popcorn"), d = l.decor[i];
    for (let n = 0; n < 12; n++) { Object.assign(a.body, { x: d.x, y: d.y, z: d.z + 1.2 }); g.send(0, { t: "interact", target: `popcorn:${i}` }); expect(a.carrying).not.toBe(""); g.send(0, { t: "throw", yaw: 0, pitch: 0.4 }); g.run(0.3); } expect(props().filter((o) => o.kind === "popbag").length).toBe(8);
    Object.assign(b.body, { x: 0, y: 0, z: 8 }); Object.assign(hat, { x: 0, y: 1.4, z: 9, vx: 0, vy: 1, vz: -9 }); g.run(0.3); expect(b.pub.topper).toBeGreaterThan(0); expect(props().includes(hat)).toBe(false);
  });
  it("lets you eat and drink what the cart, the counter and the buffet hand out, bite by bite", () => {
    for (const [model, kind, bites] of [["x_popcorn", "popbag", 5], ["bar_counter", "soda", 4]] as const) {
      const g = setup(1); g.startRound(); const a = g.room.player(g.ids[0])!, i = g.room.level.decor.findIndex((d) => d.model === model), d = g.room.level.decor[i], props = () => (g.room as unknown as { props: { kind: string; left?: number }[] }).props;
      Object.assign(a.body, { x: d.x, y: d.y, z: d.z + 1.2 }); g.send(0, { t: "interact", target: `popcorn:${i}` }); expect(props().find((o) => o.kind === kind)?.left).toBe(bites);
      const money = g.room.state.money;
      g.send(0, { t: "consume" }); g.send(0, { t: "consume" }); expect(props().find((o) => o.kind === kind)?.left, "one bite at a time").toBe(bites - 1);
      for (let n = 1; n < bites; n++) { g.run(0.7); g.send(0, { t: "consume" }); }
      expect(props().some((o) => o.kind === kind)).toBe(false); expect(props().some((o) => o.kind === `${kind}_0`), "the empty one stays").toBe(true); g.run(2); expect(a.carrying, "hands free again").toBe(""); expect(props().some((o) => o.kind === `${kind}_0`)).toBe(true); expect(g.room.state.money, "costs nothing").toEqual(money);
    }
  });
  it("lets others take what somebody holds out", () => {
    const g = setup(2); g.startRound(); const [a, b] = g.ids.map((id) => g.room.player(id)!); a.pub.items = ["whistle"]; g.send(0, { t: "hand", slot: 0 }); g.run(0.2); expect(a.carrying).not.toBe("");
    Object.assign(b.body, { x: a.body.x + 1, y: a.body.y, z: a.body.z }); g.send(1, { t: "interact", target: `player:${g.ids[0]}` }); g.run(0.1); expect(a.carrying).toBe(""); expect(b.pub.items).toEqual(["whistle"]);
  });
  it("leaves only when everybody sits in the boat", () => {
    const g = setup(2); g.toHarbour(); g.send(0, { t: "boat", on: true }); g.run(8); expect(g.room.state.phase).toBe("harbour"); expect(g.room.state.levers).toEqual([g.ids[0]]);
    g.send(1, { t: "boat", on: true }); g.run(0.5); expect(g.room.state.departAt).toBeTruthy(); g.send(1, { t: "boat", on: false }); g.run(0.2); expect(g.room.state.departAt).toBeUndefined();
    g.send(1, { t: "boat", on: true }); g.run(5); expect(g.room.state.phase).toBe("harbour"); // under way: one can walk about, but nobody falls out
    const b = g.room.player(g.ids[0])!.body; for (let i = 0; i < 40; i++) { b.vz = -9; b.vx = -9; g.run(0.05); } expect(inBoat(b.x, b.z)).toBe(true);
    g.run(7.5); expect(g.room.state.phase).toBe("briefing");
  });
  it("pays marks for parts of the suit and makes them matter", () => {
    const lv = levelWith(buildLevel, 0, ["helm", "roulette"]), g = setup(2, { level: lv }); g.toHarbour(); g.each({ t: "pawn", part: "legs" }); g.send(0, { t: "pawn", part: "mouth" }); g.send(0, { t: "pawn", part: "legs" });
    expect(g.room.state.marks).toBe(4 + 25); g.send(1, { t: "mild", on: true }); g.sail();
    g.send(0, { t: "chat", text: "Hallo ihr da" }); expect(g.inbox.get("c1")!.filter((m) => m.t === "chat").at(-1)).toMatchObject({ text: "Blubb Blubb Blubb" });
    const high = g.table("helm"); g.send(0, { t: "bet", table: high, amount: 10 }); expect(g.notes(0)).toContain("err.tooHigh"); g.send(1, { t: "bet", table: high, amount: 10 }); expect(g.st(high).bets).toHaveLength(1);
    g.send(0, { t: "bet", table: g.table("roulette"), amount: 10, pick: 40 }); expect(g.st(g.table("roulette")).bets).toHaveLength(1);
  });
  it("lets people be carried, play from the shoulders and get free again", () => {
    const lv = levelWith(buildLevel, 0, ["helm"]), g = setup(3, { level: lv }); g.toHarbour({ grab: false }); g.send(0, { t: "interact", target: `player:${g.ids[1]}` }); expect(g.notes(0)).toContain("err.walks");
    g.send(1, { t: "pawn", part: "legs" }); g.sail(); g.send(0, { t: "interact", target: `player:${g.ids[1]}` }); g.run(0.1); const q = g.room.player(g.ids[1])!, c = g.room.player(g.ids[0])!;
    expect(q.pub.carriedBy).toEqual([g.ids[0]]); expect(q.body.y).toBeGreaterThan(c.body.y + 0.9); g.send(1, { t: "bet", table: g.table("helm"), amount: 10 }); expect(g.st(g.table("helm")).bets).toHaveLength(1);
    Object.assign(g.room.player(g.ids[2])!.body, { x: c.body.x + 0.8, y: c.body.y, z: c.body.z }); g.send(2, { t: "interact", target: `player:${g.ids[1]}` }); expect(q.pub.carriedBy).toHaveLength(2);
    g.send(1, { t: "in", seq: 9, mx: 0, mz: 0, yaw: 0, pitch: 0, run: false, jump: true, crouch: false }); expect(q.pub.carriedBy).toBeUndefined();
  });
  it("lets healthy friends be grabbed, stacked and thrown, for five seconds at most, and nobody is knocked over twice in a row", () => {
    const g = setup(3); g.toHarbour(); const [a, b, c] = g.ids.map((id) => g.room.player(id)!), put = () => [a, b, c].forEach((p, i) => { Object.assign(p.body, { x: i * 0.6, y: 0, z: 3, vx: 0, vy: 0, vz: 0 }); }), lift = (i: number, j: number) => g.send(i, { t: "interact", target: `player:${g.ids[j]}` });
    const jump = (i: number, seq: number, on: boolean) => g.send(i, { t: "in", seq, mx: 0, mz: 0, yaw: 0, pitch: 0, run: false, jump: on, crouch: false });
    put(); lift(0, 1); expect(b.pub.carriedBy).toEqual([a.id]); lift(1, 2); g.run(0.1); expect(c.pub.carriedBy).toEqual([b.id]); expect(c.body.y).toBeGreaterThan(b.body.y + 0.9); lift(2, 0); expect(a.pub.carriedBy ?? []).toHaveLength(0);
    for (let i = 0; i < PLAYER.wriggle; i++) { expect(b.pub.carriedBy).toEqual([a.id]); jump(1, 100 + i * 2, true); jump(1, 101 + i * 2, false); } expect(b.pub.carriedBy).toBeUndefined(); g.run(PLAYER.safe + 1);
    put(); lift(0, 1); g.run(PLAYER.carryMax - 0.3); expect(b.pub.carriedBy).toEqual([a.id]); g.run(0.6); expect(b.pub.carriedBy).toBeUndefined(); put(); lift(0, 1); expect(b.pub.carriedBy).toBeUndefined(); g.run(PLAYER.safe + 0.1);
    put(); Object.assign(c.body, { x: 9 }); lift(0, 1); g.send(0, { t: "throw", yaw: 0, pitch: 0 }); expect(b.ragdollUntil).toBeGreaterThan(0); const z = b.body.z; g.run(1); expect(z - b.body.z).toBeGreaterThan(3); g.run(PLAYER.ragdoll); expect(b.ragdollUntil).toBeLessThan((g.room as unknown as { now: number }).now);
    const until = b.ragdollUntil; (g.room as unknown as { knock: (p: unknown, x: number, y: number, z: number, t: boolean) => void }).knock(b, 3, 2, 0, true); expect(b.ragdollUntil).toBe(until);
  });
  it("lets guests be robbed of their hats, lifted, thrown and pushed; the bouncers have the last word", () => {
    const g = setup(1); g.toHarbour(); g.sail(); const p = g.room.player(g.ids[0])!, room = g.room as unknown as { level: Level; now: number; props: { id: string; kind: string; held: string }[] }, all = guestsOf(room.level, 0, g.room.state.seed), to = (id: string) => { const at = guestAt(all.find((x) => x.id === id)!, room.now); Object.assign(p.body, { x: at.x, y: at.y, z: at.z + 0.9, vx: 0, vz: 0 }); };
    const one = all.find((x) => !x.staff && x.hat)!; to(one.id); g.send(0, { t: "interact", target: `guest:${one.id}` }); expect(g.room.state.robbed).toEqual([one.id]); expect(p.pub.topper).toBe(one.hat); expect(room.props.some((o) => o.id === one.id)).toBe(false);
    g.send(0, { t: "interact", target: `guest:${one.id}` }); expect(p.carrying).toBe(one.id); g.send(0, { t: "throw", yaw: 0, pitch: 0.2 }); expect(p.carrying).toBe(""); expect(room.props.find((o) => o.id === one.id)?.held).toBe(""); g.run(14); expect(room.props.some((o) => o.id === one.id)).toBe(false);
    const staff = all.find((x) => x.staff === "guard")!; to(staff.id); for (let i = 0; i < 8; i++) { g.run(0.4); to(staff.id); g.send(0, { t: "interact", target: `guest:${staff.id}` }); } expect(p.carrying).toBe(""); g.run(2.2); expect(p.ragdollUntil).toBeGreaterThan(room.now); expect(g.notes(0)).toContain("note.bouncer");
    g.send(0, { t: "interact", target: "guest:g9n99" }); g.send(0, { t: "interact", target: "guest:__proto__" });
  });
  it("knocks cans off the stall and puts them up again", () => {
    const g = setup(1); g.toHarbour(); g.run(1.5);
    const props = (g.room as unknown as { props: { id: string; kind: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; still?: number }[] }).props;
    const cans = props.filter((o) => o.kind === "can"), home = (o: (typeof cans)[number]) => { const c = CANS[Number(o.id.slice(3))]; return Math.hypot(o.x - c.x, o.y - c.y, o.z - c.z) < 0.15; };
    expect(cans.length).toBe(6); expect(cans.every(home)).toBe(true); // they stand as they were put up
    const ball = props.find((o) => o.id === "ball3")!; Object.assign(ball, { x: CANS[1].x + 1.2, y: CANS[1].y + 0.15, z: CANS[1].z, vx: -8, vy: 1, vz: 0, still: 0 }); g.run(1);
    expect(cans.filter(home).length).toBeLessThan(4); g.run(10); expect(cans.every(home)).toBe(true);
  });
  it("lets you fish when the float dips and not before", () => {
    const g = setup(1, { noRange: false }); g.toHarbour(); const p = g.room.player(g.ids[0])!, at = HARBOUR.fishing;
    const fish = () => g.send(0, { t: "interact", target: "fish" }), count = (re: RegExp) => g.notes(0).filter((k) => re.test(k)).length, lines = (g.room as unknown as { lines: Map<string, object> }).lines;
    fish(); expect(lines.size).toBe(0); // too far from the water
    Object.assign(p.body, { x: at.x, y: 0, z: at.z - 0.5 });
    fish(); expect(lines.size).toBe(1); fish(); expect(g.notes(0)).toContain("note.fishEarly"); expect(lines.size).toBe(0);
    g.run(1); fish(); g.run(5.2); fish(); // by now it has bitten: caught in time, or the bait is gone
    expect(count(/^note\.fish\d$/) + count(/^note\.fishGone$/)).toBe(1);
  });
  it("sends a gull after the hat of somebody who stands about", () => {
    const g = setup(1); g.toHarbour(); const p = g.room.player(g.ids[0])!;
    let taken = false; for (let i = 0; i < 60 && !taken; i++) { g.run(1); taken = !p.pub.hat; }
    expect(taken).toBe(true); expect(g.notes(0)).toContain("note.gull"); g.run(13); expect(p.pub.hat).toBe(true);
  });
  it("counts baskets", () => {
    const g = setup(1); g.toHarbour(); const H = HARBOUR.hoop, props = (g.room as unknown as { props: { id: string; x: number; y: number; z: number; vy: number; vx: number; vz: number }[] }).props, b = props.find((o) => o.id === "ball")!;
    Object.assign(b, { x: H.x, y: H.y + 0.5, z: H.z, vx: 0, vy: 0, vz: 0 }); g.run(0.6); expect(g.room.state.hoops).toBe(1);
  });
});

describe("items", () => {
  const prep = (item: ItemId, seed = 11) => {
    const lv = levelWith(buildLevel, 0, ["helm", "roulette"]), g = setup(2, { seed, level: lv }); g.startRound(); const me = g.room.player(g.ids[0])!, other = g.room.player(g.ids[1])!;
    Object.assign(me.body, { x: 0, z: 3 }); Object.assign(other.body, { x: 0, z: 1, y: me.body.y }); me.lastLoss = 50; me.lastWin = 40;
    const room = g.room as unknown as { itemProp(i: ItemId, x: number, y: number, z: number): { held: string; id: string } };
    if (BIG_ITEMS.includes(item)) { const o = room.itemProp(item, 0, 4, 3); o.held = me.id; me.carrying = o.id; } else me.pub.items = [item];
    return { g, me, other, slot: BIG_ITEMS.includes(item) ? 2 : 0 };
  };
  it("every item can be used and is gone afterwards", () => {
    for (const item of ITEM_IDS) {
      const { g, me, slot } = prep(item); g.send(0, { t: "use", slot, yaw: 0, pitch: 0 }); if (item === "harpoon") g.send(1, { t: "consent", yes: true });
      const has = me.pub.items.includes(item) || (g.room as unknown as { props: { held: string; item?: string }[] }).props.some((o) => o.held === me.id && o.item === item);
      expect(has, item).toBe(KEEP_ITEMS.includes(item));
    }
  });
  it("turns the hourglass back once: till, clock and tables", () => {
    const { g, slot } = prep("hourglass"); g.run(70); g.setMoney(5000); g.run(61); const left = g.room.state.timeLeft; g.setMoney(900); g.send(0, { t: "bet", table: g.table("roulette"), amount: 100, pick: 37 });
    g.send(0, { t: "use", slot, yaw: 0, pitch: 0 }); expect(g.room.state.money).toBe(5000); expect(g.room.state.timeLeft).toBeGreaterThan(left + 55); expect(g.room.state.tables.every((t) => t.state === "idle")).toBe(true); expect(g.room.state.rewound).toBe(true);
    g.run(20); expect(g.room.state.money).toBe(5000); // the called-off bet pays nothing later
  });
  it("asks before the harpoon takes anything and never covers more than the bill", () => {
    const { g, other, slot } = prep("harpoon"); g.setMoney(g.room.state.bill - 100); g.send(0, { t: "use", slot, yaw: 0, pitch: 0 }); expect(other.pub.off).toEqual([]); expect(g.room.state.ask).toMatchObject({ to: other.id }); g.send(0, { t: "consent", yes: true }); expect(other.pub.off).toEqual([]);
    g.send(1, { t: "consent", yes: true }); expect(other.pub.off).toHaveLength(1); expect(g.room.state.money).toBe(g.room.state.bill);
  });
  it("counts the shanty key only in time with the beat, also over a slow line", () => {
    const { g, me, slot } = prep("mic"); g.send(0, { t: "use", slot, yaw: 0, pitch: 0 }); const a = g.room.state.auras.find((x) => x.kind === "mic")!, hits = () => g.inbox.get("c0")!.flatMap((m) => (m.t === "fx" && m.fx === "sing" ? [m.n] : []));
    expect(a.pid).toBe(me.id); g.run(3);
    const age = () => SONG.beat - ((a.until - g.room.state.now) % SONG.beat); while (age() > 0.05) g.run(1 / 30); // shortly after a beat
    const beat = g.room.state.now - age(); g.send(0, { t: "sing", at: beat }); g.send(0, { t: "sing", at: beat - 0.25 });
    expect(hits()).toEqual([1, 0]);
  });
  it("raises a table limit at most twice", () => {
    const { g, me } = prep("eel"); const id = g.table("roulette"), was = g.st(id).limit;
    for (let i = 0; i < 3; i++) { me.pub.items = ["eel"]; g.send(0, { t: "use", slot: 0, yaw: 0, pitch: 0, table: id }); } expect(g.st(id).limit).toBe(was * 2); expect(me.pub.items).toEqual(["eel"]);
  });
  it("hands things over and keeps them when somebody drops out", () => {
    const { g, me, other } = prep("hook"); g.send(0, { t: "hand", slot: 0 }); expect(me.pub.items).toEqual([]); g.send(0, { t: "interact", target: `player:${other.id}` }); expect(other.pub.items).toEqual(["hook"]);
    g.send(1, { t: "hand", slot: 0 }); g.room.leave("c1"); g.run(1); const props = (g.room as unknown as { props: { item?: string; held: string }[] }).props; expect(props.find((o) => o.item === "hook")).toMatchObject({ held: "" });
  });
});

describe("orders", () => {
  const r = (o: Partial<Result>): Result => ({ game: "roulette", amount: 100, factor: 2, profit: 100, pick: 37, share: 0.1, tags: [], ...o });
  it("has 42 orders, 10 / 9 / 10 / 13 per section, each with a table that can stand there", () => {
    expect([0, 1, 2, 3].map((x) => QUESTS.filter((d) => d.section === x).length)).toEqual([10, 9, 10, 13]); expect(new Set(QUESTS.map((x) => x.id)).size).toBe(42);
    for (const d of QUESTS) if (d.games) expect(d.games.some((x) => SECTION_GAMES[d.section].includes(x)), d.id).toBe(true);
  });
  it("counts wins, streaks, losses and stakes", () => {
    expect(questResult({ id: "redtide", progress: 0, done: false }, r({ share: 0.12 }))).toBe(1); expect(questResult({ id: "redtide", progress: 0, done: false }, r({ share: 0.11 }))).toBe(0); expect(questResult({ id: "redtide", progress: 0, done: false }, r({ pick: 38, share: 0.12 }))).toBe(0);
    expect(questResult({ id: "tailwind", progress: 2, done: false }, r({ factor: 0 }))).toBe(0); expect(questResult({ id: "tailwind", progress: 2, done: false }, r({ factor: 1 }))).toBe(2); expect(questResult({ id: "tailwind", progress: 2, done: false }, r({}))).toBe(3);
    expect(questResult({ id: "tailwind4", progress: 2, done: false }, r({ share: 0.01 }))).toBe(2); expect(questResult({ id: "tailwind4", progress: 2, done: false }, r({ factor: 0, share: 0.01 }))).toBe(2); // tiny stakes neither help nor hurt
    expect(questResult({ id: "armwrestling", progress: 1, done: false }, r({ game: "tower", factor: 0 }))).toBe(2); expect(questResult({ id: "newcards", progress: 0, done: false }, r({ game: "poker", factor: 2, tags: ["nohold"] }))).toBe(1); expect(questResult({ id: "newcards", progress: 0, done: false }, r({ game: "poker", factor: 1, tags: ["nohold"] }))).toBe(0);
    expect(questResult({ id: "krakenbroke", progress: 20, done: false }, r({ game: "blackjack", profit: 100, share: 0.1 }))).toBe(30);
    expect(questBet({ id: "generous", progress: 140, done: false }, "slots", 0.2)).toBe(150); expect(questBet({ id: "bigfish3", progress: 0, done: false }, "slots", 0.34)).toBe(0); expect(questBet({ id: "bigfish3", progress: 0, done: false }, "slots", 0.35)).toBe(1); expect(questBet({ id: "spinner", progress: 0, done: false }, "slots", 0.35)).toBe(0);
  });
});

describe("feats", () => {
  const got = (g: ReturnType<typeof setup>, i = 0) => g.inbox.get(g.conns[i])!.flatMap((m) => (m.t === "feat" ? [m.id] : []));
  it("has 75 of them: 19 tables, 42 orders, 5 for chips, 4 endings, 5 secrets", () => {
    expect(FEATS).toHaveLength(75); expect(new Set(FEATS).size).toBe(75); expect(FEATS.filter((x) => x.startsWith("quest:"))).toHaveLength(42); expect(CHIP_FEATS.map(([, n]) => n)).toEqual([1e6, 1e7, 1e8, 1e9, 1e10]); expect(FEATS.filter(isSecret)).toHaveLength(5);
  });
  it("confirms an order that was done, and only then", () => {
    const g = setup(2, { level: levelWith(buildLevel, 0, ["roulette"]) }); g.toHarbour(); g.room.state.quest!.id = "bigfish2"; g.send(0, { t: "quest", take: true }); g.sail(); g.setMoney(1e6); const stake = Math.ceil(g.room.state.bill * 0.3);
    for (let i = 0; i < 3; i++) { expect(got(g)).toEqual([]); g.send(0, { t: "bet", table: g.table("roulette"), amount: stake, pick: 37 }); g.run(21.5); }
    expect(got(g)).toEqual(["quest:bigfish2"]); expect(got(g, 1)).toEqual(["quest:bigfish2"]);
  });
  it("adds up the chips of all trips from what the device brings along, once", () => {
    const g = setup(2, { level: levelWith(buildLevel, 0, ["roulette"]) }); g.send(0, { t: "life", won: 999_990 }); g.send(0, { t: "life", won: 5e9 }); expect(got(g)).toEqual([]); g.startRound(); g.setMoney(1e5);
    for (let i = 0; i < 8 && !got(g).length; i++) { g.send(1, { t: "bet", table: g.table("roulette"), amount: 100, pick: 37 }); g.run(21.5); }
    expect(got(g)).toEqual(["chips1"]); expect(got(g, 1)).toEqual([]);
  });
  it("knows the secrets", () => {
    const dry = setup(1); dry.startRound({}); /* without the last chance */ dry.room.state.lifebuoy = false; dry.setMoney(0); dry.payday(); dry.run(12); expect(got(dry)).toEqual(["sunk", "dry"]);
    const zero = setup(1); zero.startRound(); zero.setMoney(zero.room.state.bill); zero.payday(); expect(got(zero)).toEqual(["zero"]);
    const pawn = setup(2); pawn.toHarbour(); for (const part of ["eye", "mouth", "legs"]) pawn.each({ t: "pawn", part }); expect(got(pawn)).toEqual(["pawnCrew"]);
    const dance = setup(6); dance.startRound(); for (let i = 0; i < 5; i++) dance.send(i, { t: "emote", emote: "dance" }); expect(got(dance)).toEqual([]); dance.send(5, { t: "emote", emote: "dance" }); expect(got(dance)).toEqual(["dance6"]);
    const gull = setup(1); gull.startRound(); const room = gull.room as unknown as { events: { at: number; id: string }[]; elapsed: number };
    room.events = [{ at: room.elapsed + 1, id: "seagull" }, { at: room.elapsed + 55, id: "seagull" }]; gull.run(15); expect(gull.room.state.players[0].hat).toBe(false); gull.run(32); expect(gull.room.state.players[0].hat).toBe(true); expect(got(gull)).toEqual([]); gull.run(25); expect(got(gull)).toEqual(["gull2"]);
  });
});
