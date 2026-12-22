// The online rooms of the mini games (cloud-account-worker/src/play.js) with a stand-in for the Durable Object runtime.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS module of the worker
import { GameRoom, handlePlay, MAX_PLAYERS, RATE, ROOM_RX } from "../../../cloud-account-worker/src/play.js";

class FakeWs {
  att: unknown = null; sent: Record<string, unknown>[] = []; closed: number | null = null;
  serializeAttachment(a: unknown) { this.att = structuredClone(a); }
  deserializeAttachment() { return this.att; }
  send(s: string) { if (this.closed) throw new Error("closed"); this.sent.push(JSON.parse(s)); }
  close(code: number) { this.closed = code; }
  last() { return this.sent[this.sent.length - 1]; }
}
function room() {
  const socks: FakeWs[] = [];
  const ctx = { acceptWebSocket: (ws: FakeWs) => socks.push(ws), getWebSockets: () => socks.filter((s) => !s.closed) };
  const r = new GameRoom(ctx, {});
  const join = (name: string, game = "tictactoe", more: { key?: string; seat?: string } = {}) => { const ws = new FakeWs(); r.join(ws, { game, name, ...more }); return ws; };
  return { r, join, socks };
}

describe("Online-Spielräume", () => {
  it("vergibt Plätze und meldet Mitspieler", () => {
    const { join } = room();
    const a = join("Anna"), b = join("Ben");
    expect(a.sent[0]).toMatchObject({ t: "hello", seat: 0 });
    expect(b.sent[0]).toMatchObject({ t: "hello", seat: 1, peers: [{ seat: 0, name: "Anna" }, { seat: 1, name: "Ben" }] });
    expect(a.last()).toMatchObject({ t: "peers" });
  });
  it("leitet Züge nur an die anderen weiter", async () => {
    const { r, join } = room();
    const a = join("A"), b = join("B"), c = join("C");
    await r.webSocketMessage(a, JSON.stringify({ t: "msg", d: { move: 4 } }));
    expect(b.last()).toEqual({ t: "msg", from: 0, d: { move: 4 } });
    expect(c.last()).toEqual({ t: "msg", from: 0, d: { move: 4 } });
    expect(a.last().t).not.toBe("msg");
    await r.webSocketMessage(c, JSON.stringify({ t: "msg", d: "nur für A", to: 0 }));
    expect(a.last()).toEqual({ t: "msg", from: 2, d: "nur für A" });
    expect(b.last().d).toEqual({ move: 4 });
  });
  it("gibt einen frei gewordenen Platz wieder her", async () => {
    const { r, join } = room();
    const a = join("A"); const b = join("B");
    await r.webSocketClose(a); a.closed = 1000;
    expect(b.last()).toMatchObject({ t: "peers", peers: [{ seat: 1, name: "B" }] });
    expect(join("C").sent[0]).toMatchObject({ seat: 0 });
  });
  it("nach einem Abbruch: alter Platz zurück, auch wenn die alte Verbindung noch offen scheint", async () => {
    const { r, join } = room(), key = "ABCDEFGH23456789";
    const a = join("Anna", "tictactoe", { key }), b = join("Ben");
    const j = (b.last().peers as { j: number }[])[0].j;
    const a2 = join("Anna", "tictactoe", { key, seat: "0" });
    expect(a2.sent[0]).toMatchObject({ t: "hello", seat: 0 }); expect((a2.sent[0].peers as unknown[]).length).toBe(2);
    expect(a.closed).toBe(4001); await r.webSocketClose(a); // the late goodbye of the old connection changes nothing
    expect((b.last().peers as { seat: number; j: number }[]).map((p) => p.seat)).toEqual([0, 1]);
    expect((b.last().peers as { j: number }[])[0].j).not.toBe(j);
    await r.webSocketClose(a2); a2.closed = 1000; await r.webSocketClose(b); b.closed = 1000;
    expect(join("Ben", "tictactoe", { key: "ZZZZZZZZZZ", seat: "1" }).sent[0]).toMatchObject({ seat: 1 }); // back first into the empty room
    expect(join("Fremd", "tictactoe", { key: "YYYYYYYYYY", seat: "1" }).sent[0]).toMatchObject({ seat: 0 }); // taken: next free one
  });
  it("lehnt anderes Spiel, vollen Raum, zu große und zu viele Nachrichten ab", async () => {
    const { join } = room();
    join("A");
    expect(join("X", "vier-gewinnt").sent[0]).toMatchObject({ t: "error", code: "other-game" });
    for (let i = 1; i < MAX_PLAYERS; i++) join("P" + i);
    const full = join("zu viel");
    expect(full.sent[0]).toMatchObject({ code: "room-full" }); expect(full.closed).toBe(4400);
    const s = room();
    const a = s.join("A"); s.join("B");
    await s.r.webSocketMessage(a, "x".repeat(9000));
    expect(a.last()).toMatchObject({ code: "too-big" });
    const t = room(); const p = t.join("A"); t.join("B");
    for (let i = 0; i <= RATE.n; i++) await t.r.webSocketMessage(p, JSON.stringify({ t: "msg", d: i }));
    expect(p.last()).toMatchObject({ code: "too-fast" });
    expect(RATE.n).toBeGreaterThanOrEqual(900); // an action game sends 30–60 times a second for minutes
  });
  it("prüft Raumcode und Spiel vor dem Raum", async () => {
    expect(ROOM_RX.test("AB2CDE")).toBe(true);
    expect(ROOM_RX.test("ABO0E1")).toBe(false); // no look-alikes
    const env = { PLAY_ROOM: { idFromName: () => 1, get: () => ({ fetch: () => new Response("room") }) } };
    const req = (q: string, ws = true) => new Request("https://x/api/play/ws" + q, { headers: ws ? { Upgrade: "websocket" } : {} });
    expect((await handlePlay(req("?room=abc"), env, new URL("https://x/api/play/ws?room=abc"))).status).toBe(400);
    expect((await handlePlay(req("", false), env, new URL("https://x/api/play/ws?room=AB2CDE&game=memory"))).status).toBe(426);
    expect(await (await handlePlay(req(""), env, new URL("https://x/api/play/ws?room=ab2cde&game=memory"))).text()).toBe("room");
    expect((await handlePlay(req(""), {}, new URL("https://x/api/play/ws?room=AB2CDE&game=memory"))).status).toBe(503);
  });
});
