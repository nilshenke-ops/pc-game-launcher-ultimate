// Saved trips, the captain's rights in the room, and rounds without a clock.
import { describe, expect, it, vi } from "vitest";
import { RoomHost, type Connection } from "../server/host";
import { GameRoomCore, type RoomSave } from "../server/room";
import { makeSealer } from "../server/seal";
import { AbsaufenRoom, handleAbsaufen } from "../server/worker";
import { firstBill, TIDE, TIMING } from "../shared/balance";
import { PROTOCOL, SAVE_MAX, type ServerMessage } from "../shared/protocol";
import { setup } from "./helpers";
import OLD from "./data/saves-3.231.json";

const V = String(PROTOCOL), key = makeSealer("one long secret for these tests"), sealer = () => key;
function dial(host: RoomHost, q: Record<string, string>) {
  const got: ServerMessage[] = []; let closed = false;
  const conn = host.connect({ send: (d) => { got.push(JSON.parse(d)); }, close: () => { closed = true; } }, { v: V, ...q });
  const find = <T extends ServerMessage["t"]>(t: T) => got.filter((m) => m.t === t).at(-1) as Extract<ServerMessage, { t: T }> | undefined;
  return { conn: conn as Connection, got, find, get closed() { return closed; }, say: (m: object) => conn!.message(JSON.stringify(m)), error: () => find("error")?.code };
}
const until = (f: () => unknown) => vi.waitFor(() => { if (!f()) throw new Error("not yet"); }, { timeout: 4000, interval: 10 });
/** A trip in the first harbour and the file its founder got. */
async function founded() {
  const host = new RoomHost("ABCDE", undefined, { sealer }), a = dial(host, { name: "Mia", create: "1", device: "browser-a" }), b = dial(host, { name: "Jonas", device: "browser-b" });
  b.say({ t: "ready", ready: true }); a.say({ t: "start" });
  for (let i = 0; i < 30; i++) host.room!.tick();
  await until(() => a.find("save"));
  return { host, a, b, file: a.find("save")!.file, token: a.find("welcome")!.token };
}

describe("saved trips", () => {
  it("continue in every phase with the same money, marks and people", () => {
    const g = setup(2), seen: string[] = [];
    const check = () => {
      const s = g.room.state, save = JSON.parse(JSON.stringify(g.room.save())) as RoomSave, back = GameRoomCore.restore({ code: "ABCDE", send: () => undefined }, save)!;
      seen.push(s.phase);
      expect(back.state).toMatchObject({ phase: s.phase, round: s.round, bill: s.bill, marks: s.marks, seed: s.seed, rules: s.rules, orders: s.orders, upgrades: s.upgrades });
      expect(back.state.money).toBe(save.money); expect(back.state.players.map((p) => p.name)).toEqual(["Bot0", "Bot1"]);
      expect(back.level.tables.map((t) => t.id)).toEqual(g.room.level.tables.map((t) => t.id));
      const tokens = save.players.map((p) => p.token); expect(back.join("x", "Bot0", tokens[0])).toBe(g.ids[0]); expect(back.join("y", "Bot1", tokens[1])).toBe(g.ids[1]);
      for (let i = 0; i < 90; i++) back.tick();
      expect(back.state.money).toBeGreaterThanOrEqual(0);
    };
    g.toHarbour({ minutes: 3 }); check();
    g.each({ t: "boat", on: true }); g.run(14); expect(g.room.state.phase).toBe("briefing"); check();
    g.run(9.4); expect(g.room.state.phase).toBe("round"); check();
    g.setMoney(g.room.state.bill * 3); g.each({ t: "interact", target: "bell" }); for (let i = 0; i < 60 && g.room.state.phase === "round"; i++) g.run(1);
    expect(g.room.state.phase).toBe("payday"); check(); g.each({ t: "lever" }); g.run(1.8 + TIMING.paid);
    for (let r = 2; r <= 12; r++) { g.sail(); g.setMoney(g.room.state.bill * 2); g.payday(); }
    expect(g.room.state.phase).toBe("finale"); check();
    g.each({ t: "vote", coin: true }); g.run(0.2); expect(g.room.state.phase).toBe("coin"); check();
    expect(seen).toEqual(["harbour", "briefing", "round", "payday", "finale", "coin"]);
  });

  it("of the ship with three decks (3.231) go on in the four halls, with the same till, bill, things and pawned parts", () => {
    for (const [name, was] of Object.entries(OLD)) {
      const save = was.save as unknown as RoomSave, back = GameRoomCore.restore({ code: "ABCDE", send: () => undefined }, structuredClone(save))!;
      expect([name, back.state.phase, back.state.round, back.state.money, back.state.bill]).toEqual([name, was.phase, was.round, was.money, was.bill]);
      const ids = save.players.map((p, i) => back.join(`c${i}`, "", p.token)!); expect(ids.every(Boolean)).toBe(true);
      for (const p of back.state.players) { expect(p.items).toEqual(["eel", "hat"]); expect(p.off).toEqual(["legs"]); }
      const run = (sec: number) => { for (let i = 0; i < sec * 30; i++) { if (i % 60 === 0) ids.forEach((_, k) => back.message(`c${k}`, { t: "hb", at: 0 })); back.tick(); } };
      run(2); if (back.state.phase === "harbour") { ids.forEach((_, k) => back.message(`c${k}`, { t: "boat", on: true })); run(45); }
      expect([name, back.state.phase]).toEqual([name, "round"]); expect(back.level.tables.length).toBeGreaterThan(5);
    }
  });
  it("come to the founder sealed, open on another server process and nowhere else", async () => {
    const { host, b, file, token } = await founded();
    expect(b.find("save")).toBeUndefined(); // only the founder keeps it
    expect(file.length).toBeLessThan(SAVE_MAX); expect(file).not.toContain(token);
    host.stop();
    const next = new RoomHost("ABCDE", undefined, { sealer }), a = dial(next, { name: "Mia", token, load: "1" });
    a.say({ t: "load", file }); a.say({ t: "hb", at: 1 });
    await until(() => a.find("state"));
    expect(a.find("state")!.s).toMatchObject({ phase: "harbour", round: 1, money: 0 }); expect(a.find("welcome")!.token).toBe(token);
    const other = dial(next, { name: "Jonas", token: b.find("welcome")!.token }); expect(other.find("state")!.s.players).toHaveLength(2);
    next.stop();
  });

  it("are refused when somebody changed them or another server sealed them", async () => {
    const { host, file, token } = await founded(); host.stop();
    const at = Math.floor(file.length / 2), changed = file.slice(0, at) + (file[at] === "A" ? "B" : "A") + file.slice(at + 1);
    const foreign = await (await makeSealer("somebody else")).seal(await (await key).open(file) ?? "");
    for (const f of [changed, foreign, "Z", "", file.slice(0, -8), JSON.stringify({ v: 2, money: 1e12 })]) {
      const left = vi.fn(), next = new RoomHost("ABCDE", left, { sealer }), a = dial(next, { name: "Mia", token, load: "1" });
      a.say({ t: "load", file: f }); await until(() => a.closed);
      expect(a.error()).toBe("badsave"); expect(next.room).toBeNull(); expect(left).toHaveBeenCalledWith(false);
    }
  });

  it("never replace a running trip: its people join it, strangers are turned away", async () => {
    const { host, file, token, a } = await founded(), money = 555;
    host.room!.ledger.applyTransaction({ id: "t", pid: "", reason: "test", amount: money });
    a.conn.close();
    const again = dial(host, { name: "Mia", token, load: "1" }); again.say({ t: "load", file });
    expect(again.find("state")!.s.money).toBe(money);
    expect(dial(host, { name: "Eve", token: "made-up", load: "1" }).error()).toBe("exists");
    host.stop();
  });

  it("are stored at once when the founder asks for it, also in the middle of a round, and only for the founder", async () => {
    const kept: (RoomSave | null)[] = [], host = new RoomHost("ABCDE", undefined, { sealer, store: (r) => kept.push(r) });
    const a = dial(host, { name: "Mia", create: "1" }), b = dial(host, { name: "Jonas" });
    a.say({ t: "save" }); expect(a.find("saved")).toBeUndefined(); // nothing to save in the lobby
    b.say({ t: "ready", ready: true }); a.say({ t: "start" });
    for (let i = 0; i < 30; i++) host.room!.tick();
    (host.room as unknown as { st: { phase: string } }).st.phase = "round";
    host.room!.ledger.applyTransaction({ id: "t", pid: "", reason: "test", amount: 777 });
    const n = kept.length;
    b.say({ t: "save" }); expect(kept).toHaveLength(n); expect(b.find("saved")).toBeUndefined();
    a.say({ t: "save" }); expect(kept).toHaveLength(n + 1); expect(a.find("saved")).toEqual({ t: "saved" });
    a.say({ t: "save" }); expect(kept).toHaveLength(n + 1); // not more often than every two seconds
    const next = new RoomHost("ABCDE", undefined, { sealer, saved: JSON.parse(JSON.stringify(kept.at(-1))) }), again = dial(next, { name: "Mia", token: a.find("welcome")!.token });
    expect(again.find("state")!.s).toMatchObject({ phase: "round", money: 777 });
    host.stop(); next.stop();
  });

  it("tell the founder when the trip is over", async () => {
    const { host, a } = await founded(), r = host.room as unknown as { end(e: string): void };
    r.end("sunk"); host.room!.tick(); expect(a.find("save")).toEqual({ t: "save", file: "" }); host.stop();
  });

  it("refuse pages of another version instead of mixing them", () => {
    const host = new RoomHost("ABCDE");
    expect(dial(host, { name: "Mia", create: "1", v: "1" }).error()).toBe("version"); expect(host.connect({ send: () => undefined, close: () => undefined }, { name: "old", create: "1" })).toBeNull();
    expect(host.room).toBeNull();
  });
});

describe("the captain and the room", () => {
  it("locks the door for new people only", async () => {
    const { host, a, b } = await founded();
    b.say({ t: "lock", on: true }); expect(host.room!.state.locked).toBeUndefined();
    a.say({ t: "lock", on: true }); expect(host.room!.state.locked).toBe(true);
    expect(dial(host, { name: "Lea" }).error()).toBe("locked");
    const token = b.find("welcome")!.token; b.conn.close(); expect(dial(host, { name: "Jonas", token }).error()).toBeUndefined();
    a.say({ t: "lock", on: false }); expect(dial(host, { name: "Lea" }).find("state")!.s.players).toHaveLength(3);
    host.stop();
  });
  it("sends people off for good, with ticket and browser, and keeps their things aboard", async () => {
    const { host, a, b } = await founded(), room = host.room!, id = b.find("welcome")!.you;
    room.player(id)!.pub.items = ["hook"];
    b.say({ t: "kick", pid: a.find("welcome")!.you }); expect(room.state.players).toHaveLength(2);
    a.say({ t: "kick", pid: id });
    expect(b.error()).toBe("kicked"); expect(b.closed).toBe(true); expect(room.state.players.map((p) => p.name)).toEqual(["Mia"]); expect(room.state.orders).toContain("hook");
    expect(dial(host, { name: "Jonas", token: b.find("welcome")!.token }).error()).toBe("kicked");
    expect(dial(host, { name: "Someone", device: "browser-b" }).error()).toBe("kicked");
    // it still counts after the trip was saved and continued
    const back = GameRoomCore.restore({ code: "ABCDE", send: () => undefined }, JSON.parse(JSON.stringify(room.save())) as RoomSave)!;
    expect(back.join("z", "Jonas", undefined, "browser-b")).toBeNull(); expect(back.join("y", "Lea", undefined, "browser-c")).not.toBeNull();
    host.stop();
  });
  it("hands over the hat, but the saved trip stays with its founder", async () => {
    const { host, a, b } = await founded(), room = host.room!, id = b.find("welcome")!.you;
    a.say({ t: "captain", pid: id }); expect(room.state.players.find((p) => p.host)!.name).toBe("Jonas");
    a.say({ t: "kick", pid: id }); expect(room.state.players).toHaveLength(2);
    const n = a.got.filter((m) => m.t === "save").length; room.state.marks = 90; b.say({ t: "reroll", what: "shop" });
    for (let i = 0; i < 60; i++) room.tick();
    await until(() => a.got.filter((m) => m.t === "save").length > n); expect(b.find("save")).toBeUndefined();
    host.stop();
  });
});

describe("rules of a trip", () => {
  it("start with the chosen money", () => {
    for (const money of [0, 0.5, 1]) { const g = setup(2); g.toHarbour({ money }); expect(g.room.state.money).toBe(Math.round(firstBill(2) * money)); }
  });
  it("without a clock the water rises with the stakes, not with the time", () => {
    const g = setup(2); g.startRound({ minutes: 0 }); g.setMoney(50_000); g.run(120); const s = () => g.room.state;
    expect(s().timeLeft).toBe(s().roundSeconds); const slots = g.room.level.tables.find((t) => t.game === "slots" && !t.vip)!.id; // the golden table takes no small change
    let stakes = 0, last = s().timeLeft;
    for (let i = 0; i < 400 && s().timeLeft > 1; i++) {
      const t = g.st(slots); if (t.state === "idle" && !t.flooded) { g.send(i % 2, { t: "bet", table: slots, amount: 10 }); if (g.st(slots).bets.length) stakes++; }
      g.run(1); expect(s().timeLeft).toBeLessThanOrEqual(last); last = s().timeLeft;
      if (g.st(slots).flooded) break;
    }
    expect(stakes).toBeGreaterThan(5); expect(stakes).toBeLessThanOrEqual(TIDE.base + 2 * TIDE.stakes + 1); expect(s().phase).toBe("round");
    g.each({ t: "interact", target: "bell" }); for (let i = 0; i < 50 && s().phase === "round"; i++) g.run(1); expect(s().phase).toBe("payday");
  });
});

describe("the key for saved trips on Cloudflare", () => {
  const object = (env: object) => { const data = new Map<string, unknown>(); return new AbsaufenRoom({ storage: { get: async (k) => data.get(k), put: async (k, v) => { data.set(k, v); }, deleteAll: async () => data.clear(), setAlarm: async () => undefined, deleteAlarm: async () => undefined }, blockConcurrencyWhile: (f) => { void f(); } }, env); };
  it("is made once, shared by all rooms and never handed out by the website", async () => {
    const rooms = new Map<string, AbsaufenRoom>(), env = { ABSAUFEN_ROOM: { idFromName: (n: string) => n, get: (id: unknown) => { const n = String(id); if (!rooms.has(n)) rooms.set(n, object(env)); return rooms.get(n)!; } } };
    type Inner = { sealer(): Promise<{ seal(t: string): Promise<string>; open(f: string): Promise<string | null> }> };
    const a = object(env) as unknown as Inner, b = object(env) as unknown as Inner;
    expect(await (await b.sealer()).open(await (await a.sealer()).seal("trip"))).toBe("trip"); expect([...rooms.keys()]).toEqual(["absaufen#key"]);
    const ask = (path: string) => { const u = new URL("https://site.example" + path); return handleAbsaufen(new Request(u, { headers: { Upgrade: "websocket" } }), env as never, u); };
    expect((await ask("/api/absaufen/key")).status).toBe(404); expect((await ask("/api/absaufen/ws?room=%23KEY")).status).toBe(400);
    const own = object({ ...env, ABSAUFEN_SAVE_KEY: "set by hand" }) as unknown as Inner;
    expect(await (await own.sealer()).open(await (await a.sealer()).seal("trip"))).toBeNull();
  });
});
