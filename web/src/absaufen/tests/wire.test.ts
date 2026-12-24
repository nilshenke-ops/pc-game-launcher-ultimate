import { afterEach, describe, expect, it, vi } from "vitest";
import { seededRng, setup } from "./helpers";
import { RoomHost } from "../server/host";
import { CLOTH_KINDS, EMOTES, ITEM_IDS, PART_IDS } from "../shared/balance";
import { PROTOCOL } from "../shared/protocol";

describe("messages from the outside", () => {
  /** Four people hammer the server with everything the format knows, at the wrong time, in the wrong place, for other people. */
  it("whatever comes in: no crash, and the till stays whole, never negative and equal for all", { timeout: 60_000 }, () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const g = setup(4, { seed, level: seed * 31, noRange: false }), r = seededRng(seed * 77), phases = new Set<string>();
      const pick = <T>(a: readonly T[]) => a[r.int(a.length)], yes = () => r.int(2) === 0, big = () => pick([0, 1, 7, 100, 5_000, 1e9, 9e15]);
      const id = () => pick([...g.ids, "", "nobody"]), table = () => pick([...g.room.level.tables.map((t) => t.id), "x"]), yaw = () => (r.float() - 0.5) * pick([6, 1e12]), pitch = () => r.float() - 0.5;
      const spot = () => pick([...g.room.level.chores.map((c) => c.id), "lift", "bell", "hatch", "pump", "secret", "leak", "safe", "office", "till", "wardrobe", "press", "board", "boat", "x"]);
      const wild: (() => object)[] = [
        () => ({ t: "q", q: [[r.int(1e6), r.float() * 2 - 1, r.float() * 2 - 1, yaw(), 0, r.int(8)]] }), () => ({ t: "in", seq: r.int(1e6), mx: 1, mz: -1, yaw: yaw(), pitch: pitch(), run: true, jump: true, crouch: yes() }),
        () => ({ t: "ready", ready: yes() }), () => ({ t: "look", ...Object.fromEntries(CLOTH_KINDS.map((k) => [k, r.int(3)])) }), () => ({ t: "name", name: pick(["", "<b>x</b>", "\u202eabc", "a".repeat(64), "   ", "123456789012345😀"]) }),
        () => ({ t: "rules", minutes: r.int(20), difficulty: 1, money: 0, noLimit: yes(), endless: yes(), marks: r.int(50), harbour: 0 }), () => ({ t: "start" }),
        () => ({ t: "bet", table: table(), amount: big(), all: yes(), pick: r.int(101), nums: Array.from({ length: r.int(9) }, () => r.int(101)) }), () => ({ t: "bet", table: table(), amount: 10 + r.int(60), pick: r.int(3) }),
        () => ({ t: "act", table: table(), a: pick(["cashout", "auto", "hit", "stand", "double", "split", "open", "pass", "leave", "press", "step", "draw", "roll", "go"]), n: r.int(1000), nums: [r.int(5), r.int(5)] }),
        () => ({ t: "tap", table: table(), b: pick(["a1", "a2", "a3", "go", "dmax", "dh", "d7", "dc", "flap", "all", "f0", "f3", "o2", "c1", "roll", "pump", "x"]), i: r.int(1e6) }), () => ({ t: "tap", table: table(), b: "", i: -1 }),
        () => ({ t: "lever" }), () => ({ t: "vote", coin: yes() }), () => ({ t: "shelf", i: r.int(5) }), () => ({ t: "checkout" }), () => ({ t: "reroll", what: pick(["shop", "quest"]) }), () => ({ t: "quest", take: yes() }),
        () => ({ t: "wardrobe", kind: pick(CLOTH_KINDS), i: 1 + r.int(40) }), () => ({ t: "pawn", part: pick(PART_IDS) }), () => ({ t: "redeem", pid: id(), part: pick(PART_IDS) }), () => ({ t: "consent", yes: yes() }), () => ({ t: "boat", on: true }),
        () => ({ t: "mild", on: yes() }), () => ({ t: "use", slot: r.int(3), yaw: yaw(), pitch: pitch(), table: table() }), () => ({ t: "hand", slot: r.int(2) }), () => ({ t: "stow" }), () => ({ t: "sing", at: yaw() * 1e3 }),
        () => ({ t: "interact", target: pick([spot(), id(), pick(["ball", "b1", "i1"])]) }), () => ({ t: "release" }), () => ({ t: "work", k: r.int(5), at: big() }), () => ({ t: "throw", yaw: yaw(), pitch: pitch() }), () => ({ t: "push", yaw: yaw() }),
        () => ({ t: "emote", emote: pick(EMOTES) }), () => ({ t: "getup" }), () => ({ t: "ping", x: big(), y: -big(), z: 0 }), () => ({ t: "chat", text: pick(["hi", "x".repeat(400), "\u0000"]) }), () => ({ t: "rtc", to: id(), data: "x" }),
        () => ({ t: "voice", on: yes() }), () => ({ t: "again" }), () => ({ t: "lock", on: yes() }), () => ({ t: "captain", pid: id() }), () => ({ t: "life", won: big() }), () => ({ t: "hb", at: big(), away: r.int(9) === 0 }),
        // not in the format at all
        () => ({ t: "bet", table: table(), amount: -50 }), () => ({ t: "bet", table: table(), amount: 0.5 }), () => ({ t: "bet", table: table(), amount: Number.NaN }), () => ({ t: "money", amount: 1e6 }), () => ({ t: "__proto__" }), () => ({}),
      ];
      let lines = 0;
      for (let s = 0; s < 420; s++) {
        for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) g.send(i, pick(wild)());
        for (const junk of ["{", "null", "[]", "\"x\"", "9".repeat(20_000)]) g.room.message(g.conns[0], junk);
        if (g.room.state.phase === "round") {
          if (g.room.state.money < 200) g.setMoney(4000);
          if (s % 5 === 0) for (let i = 0; i < 4; i++) {
            const t = pick(g.room.level.tables), p = g.room.player(g.ids[i])!; Object.assign(p.body, { x: t.x, y: t.y, z: t.z + 1.4 }); p.pub.items = [pick(ITEM_IDS)];
            g.send(i, { t: "bet", table: t.id, amount: 10 + r.int(90), pick: 1 + r.int(3), nums: [1, 2, 3] });
          }
          if (s % 40 === 39) g.room.state.timeLeft = Math.min(g.room.state.timeLeft, 2);
        }
        g.run(1); phases.add(g.room.state.phase);
        const st = g.room.state, m = st.money;
        expect(Number.isSafeInteger(m) && m >= 0, `${seed}/${s}: ${m}`).toBe(true); expect(m).toBe(g.room.ledger.money); expect(Number.isSafeInteger(st.marks) && st.marks >= 0).toBe(true);
        for (const p of st.players) { expect(p.items.length).toBeLessThanOrEqual(2); expect(p.name.length).toBeLessThanOrEqual(16); expect(p.name).not.toMatch(/[<>\p{Cc}\p{Cf}]/u); }
        for (const id of g.ids) { const b = g.room.player(id)?.body; if (b) expect([b.x, b.y, b.z].every(Number.isFinite)).toBe(true); }
        // what one person receives in a second stays small
        const last = g.inbox.get(g.conns[0])!, size = JSON.stringify(last).length; expect(size, `${st.phase}`).toBeLessThan(400_000); lines += size; for (const c of g.conns) g.inbox.set(c, []);
      }
      expect(phases.has("round") && phases.has("harbour"), [...phases].join()).toBe(true); expect(lines / 420).toBeLessThan(90_000);
    }
  });
});

describe("copies in the store", () => {
  afterEach(() => { vi.useRealTimers(); });
  it("are rare: none in the lobby, one a minute while nothing of value changes, at most one in ten seconds", () => {
    vi.useFakeTimers(); let puts = 0, drops = 0;
    const host = new RoomHost("ABCDE", undefined, { store: (s) => { if (s) puts++; else drops++; } });
    const c = host.connect({ send: () => {}, close: () => {} }, { v: String(PROTOCOL), name: "A", create: "1" })!;
    const wait = (s: number) => { for (let i = 0; i < s; i++) { c.message(JSON.stringify({ t: "hb", at: 0 })); vi.advanceTimersByTime(1000); } };
    wait(120); expect([puts, drops]).toEqual([0, 0]);
    c.message(JSON.stringify({ t: "start" })); wait(11); expect(host.room!.state.phase).toBe("harbour"); expect(puts).toBe(1);
    wait(300); expect(puts).toBeLessThanOrEqual(7);
    c.message(JSON.stringify({ t: "boat", on: true })); wait(20); const n = puts; expect(host.room!.state.phase).toBe("round");
    for (let i = 0; i < 100; i++) { host.room!.ledger.applyTransaction({ id: `t${i}`, pid: "", reason: "test", amount: 1 }); wait(1); }
    expect(puts - n).toBeLessThanOrEqual(11); expect(puts - n).toBeGreaterThanOrEqual(8); expect(drops).toBe(0);
    host.stop();
  });
});
