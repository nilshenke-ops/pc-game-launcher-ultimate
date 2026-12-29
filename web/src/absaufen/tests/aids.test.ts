// Keys, text size, the map's memory and the practice trip.
import { beforeEach, describe, expect, it } from "vitest";
import { GameRoomCore } from "../server/room";
import { MAP_SIGHT, TIMING, TOUR } from "../shared/balance";
import { ACTS, actOf, KEYS, keyOf, padOf, PADS, setKey, setPad } from "../client/keys";
import { settings } from "../client/settings";
import { ROOM, scaled, zoomFor } from "../client/textsize";
import { seededRng, setup } from "./helpers";
import type { ServerMessage } from "../shared/protocol";

describe("keys", () => {
  beforeEach(() => settings().set({ keys: {}, pads: {} }));
  it("gives every action a key of its own", () => {
    expect(new Set(ACTS.map((a) => KEYS[a])).size).toBe(ACTS.length);
    const pads = ACTS.flatMap((a) => PADS[a] ?? []); expect(new Set(pads).size).toBe(pads.length);
  });
  it("swaps two actions instead of losing one", () => {
    const old = keyOf("use"), jump = keyOf("jump");
    expect(setKey("use", jump)).toBe(true);
    expect([keyOf("use"), keyOf("jump")]).toEqual([jump, old]);
    expect(actOf(jump)).toBe("use");
    expect(setKey("use", old)).toBe(true); expect(settings().keys).toEqual({}); // back to normal leaves nothing behind
  });
  it("refuses the keys of the menu and the browser", () => {
    for (const k of ["Escape", "F5", "MetaLeft"]) expect(setKey("use", k)).toBe(false);
    expect(setPad("use", 9)).toBe(false); expect(keyOf("use")).toBe(KEYS.use);
  });
  it("swaps controller buttons, too", () => {
    const a = padOf("use")!, b = padOf("jump")!;
    expect(setPad("use", b)).toBe(true); expect([padOf("use"), padOf("jump")]).toEqual([b, a]);
  });
});

describe("text size", () => {
  it("never makes the room for the interface too small", () => {
    for (const [w, h] of [[1920, 1080], [1366, 768], [1180, 820], [844, 390], [667, 375]]) for (const wish of [1, 1.2, 1.4]) {
      const z = zoomFor(wish, w, h); expect(z).toBeGreaterThanOrEqual(1); expect(z).toBeLessThanOrEqual(wish);
      if (z > 1) { expect(w / z).toBeGreaterThanOrEqual(ROOM.w - 1); expect(h / z).toBeGreaterThanOrEqual(ROOM.h - 1); }
    }
  });
  it("lets the rules for small screens start earlier", () => { expect(scaled("(max-width: 900px), (max-height: 560px)", 1.2)).toBe("(max-width: 1080px), (max-height: 672px)"); });
});

describe("map", () => {
  it("remembers only tables that somebody came close to, and forgets them with the next round", () => {
    const g = setup(2), crew = () => [...(g.room as unknown as { players: Map<string, { body: { x: number; y: number; z: number } }> }).players.values()]; g.startRound(); g.run(1);
    const known = [...g.room.state.found], far = g.room.level.tables.find((t) => !known.includes(t.id))!;
    for (const id of known) { const t = g.room.level.tables.find((x) => x.id === id)!; const near = crew().some((p) => Math.hypot(p.body.x - t.x, p.body.z - t.z) < MAP_SIGHT + 1); expect(near).toBe(true); }
    expect(known.length).toBeLessThan(g.room.state.tables.length);
    const p = crew()[1]; Object.assign(p.body, { x: far.x + 1.6, y: far.y, z: far.z }); g.run(1);
    expect(g.room.state.found).toContain(far.id);
    g.setMoney(1e5); g.payday(); g.run(40); expect(g.room.state.phase).toBe("harbour"); expect(g.room.state.found).toEqual([]);
  });
});

describe("practice trip", () => {
  const start = () => {
    const box: ServerMessage[] = [];
    const room = new GameRoomCore({ code: "ABCDE", noRange: true, seed: TOUR.seed, tour: true, rng: seededRng(3), send: (_, m) => { box.push(structuredClone(m)); } });
    room.join("a", "Neu"); room.message("a", { t: "start" });
    const run = (s: number) => { for (let i = 0; i < s * 30; i++) { if (i % 60 === 0) room.message("a", { t: "hb", at: 0 }); room.tick(); } };
    return { room, box, run };
  };
  it("starts on board at once, with a small bill and slots and a job near the start", () => {
    const { room, run } = start(); run(10);
    expect(room.state.phase).toBe("round"); expect(room.state.bill).toBe(TOUR.bill); expect(room.state.money).toBe(TOUR.money);
    const near = (list: { x: number; y: number; z: number }[]) => Math.min(...list.filter((t) => Math.abs(t.y - room.level.spawn.y) < 1).map((t) => Math.hypot(t.x - room.level.spawn.x, t.z - room.level.spawn.z)));
    expect(near(room.level.tables.filter((t) => t.game === "slots"))).toBeLessThan(9); expect(near(room.level.chores)).toBeLessThan(15);
  });
  it("leads through bill, order and shop to the boat without counting feats", () => {
    const { room, box, run } = start(); run(10);
    room.message("a", { t: "interact", target: "bell" }); run(8);
    expect(room.state.phase).toBe("payday"); room.message("a", { t: "lever" }); run(3 + TIMING.paid);
    for (let i = 0; i < 40 && room.state.phase !== "harbour"; i++) run(1);
    expect(room.state.phase).toBe("harbour"); expect(room.state.quest).toBeTruthy();
    room.message("a", { t: "quest", take: true }); expect(room.state.quest!.taken).toBe(true);
    const cheap = room.state.offers.map((o, i) => ({ ...o, i })).sort((a, b) => a.price - b.price)[0];
    expect(cheap.price).toBeLessThanOrEqual(room.state.marks);
    room.message("a", { t: "shelf", i: cheap.i }); room.message("a", { t: "checkout" }); expect(room.state.orders.length + Object.keys(room.state.upgrades).length).toBeGreaterThan(0);
    room.message("a", { t: "boat", on: true }); run(1); expect(room.state.departAt).toBeGreaterThan(0);
    expect(box.some((m) => m.t === "feat" || m.t === "save")).toBe(false);
  });
});
