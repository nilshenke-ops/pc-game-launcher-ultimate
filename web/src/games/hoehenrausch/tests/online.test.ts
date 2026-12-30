import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Room } from "../server/room";
import { parse, type ToClient } from "../sim/protocol";
import { chainStep, links } from "../sim/chain";
import { makeShapes } from "../sim/shapes";
import { World } from "../sim/world";
import { Climber, DT } from "../sim/climber";
import { cleanSkin, allowed, DEFAULT_SKIN } from "../client/skin";
const sock = () => { const got: ToClient[] = []; return { got, closed: 0, send(s: string) { got.push(JSON.parse(s) as ToClient); }, close(c?: number) { this.closed = c ?? 1; } }; };
const last = (s: ReturnType<typeof sock>, t: string) => [...s.got].reverse().find((m) => m.t === t) as never as Record<string, unknown>;
const J = JSON.stringify, S = (x: number) => J({ t: "s", d: [x, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5] });
describe("Höhenrausch: Online", () => {
  it("gründen, beitreten, volle Runde, falscher Code", () => {
    const r = new Room("ABCDEF"), a = sock(), q = (dev: string, create = "") => ({ name: dev, dev, create, v: "1" }); expect(r.connect(sock(), q("x"))).toBeNull(); expect(r.connect(a, q("a", "1"))).toBeTruthy(); expect(last(a, "welcome").you).toBe(last(a, "welcome").host);
    for (const d of ["b", "c", "d"]) expect(r.connect(sock(), q(d))).toBeTruthy(); const f = sock(); expect(r.connect(f, q("e"))).toBeNull(); expect(last(f, "no").why).toBe("full"); const t = sock(); expect(r.connect(t, q("z", "1"))).toBeNull(); expect(last(t, "no").why).toBe("taken");
  });
  it("nur wer leitet, stellt ein und startet; danach sind die Regeln fest", () => {
    const r = new Room("ABCDEF"), a = sock(), b = sock(), A = r.connect(a, { name: "A", dev: "a", create: "1", v: "1" })!, B = r.connect(b, { name: "B", dev: "b", v: "1" })!; B.message(J({ t: "set", set: { chain: "ring" } })); expect(last(a, "set")).toBeUndefined(); A.message(J({ t: "set", set: { fires: false, chain: "open", len: 99 } })); expect(last(b, "set").set).toEqual({ fires: false, flood: false, chain: "open", len: 6 });
    B.message(J({ t: "go" })); expect(last(a, "go")).toBeUndefined(); A.message(J({ t: "go" })); expect(last(b, "go")).toBeTruthy(); const n = b.got.length; A.message(J({ t: "set", set: { chain: "none" } })); expect(b.got.length).toBe(n); A.message(J({ t: "tp", h: 0 })); expect(b.got.length).toBe(n);
  });
  it("Bewegungen kommen bei den anderen an, Unsinn nicht", () => {
    const r = new Room("ABCDEF"), a = sock(), b = sock(), A = r.connect(a, { name: "A", dev: "a", create: "1", v: "1" })!; r.connect(b, { name: "B", dev: "b", v: "1" }); A.message(S(3)); expect((last(b, "s").d as number[])[0]).toBe(3); expect(last(a, "s")).toBeUndefined(); const n = b.got.length; for (const x of ["{", J({ t: "s", d: [1] }), J({ t: "s", d: Array(13).fill(1e9) }), J({ t: "say", text: "   " }), "x".repeat(3000), J(null)]) A.message(x); expect(b.got.length).toBe(n); for (let i = 0; i < 300; i++) A.message(S(i)); expect(b.got.length - n).toBeLessThan(71);
  });
  it("wer die Verbindung verliert, bekommt seinen Platz zurück; die Leitung geht über", () => {
    const r = new Room("ABCDEF"), a = sock(), b = sock(), A = r.connect(a, { name: "A", dev: "a", create: "1", v: "1" })!; r.connect(b, { name: "B", dev: "b", v: "1" }); A.message(J({ t: "go" })); const id = last(a, "welcome").you; A.close(); expect(last(b, "who").host).toBe(last(b, "welcome").you); const a2 = sock(); expect(r.connect(a2, { name: "A", dev: "a", v: "1" })).toBeTruthy(); expect(last(a2, "welcome").you).toBe(id); expect(last(a2, "welcome").start).toBeGreaterThan(0);
  });
  it("prüft jede Nachricht", () => { expect(parse(J({ t: "hub", h: 3.7 }))).toEqual({ t: "hub", h: 3 }); expect(parse(J({ t: "hub", h: "3" }))).toBeNull(); expect(parse(J({ t: "x" }))).toBeNull(); });
});
describe("Höhenrausch: Kette", () => {
  const shapes = makeShapes(JSON.parse(readFileSync(new URL("../../../../public/hoehenrausch/col.json", import.meta.url), "utf8"))), still = { x: 0, z: 0, sprint: false, jump: false };
  it("offen in Reihe, geschlossen im Ring", () => { expect(links([4, 1, 2], 1, false)).toEqual([2]); expect(links([4, 1, 2], 2, false)).toEqual([1, 4]); expect(links([4, 1, 2], 1, true)).toEqual([2, 4]); expect(links([1, 2], 1, true)).toEqual([2]); });
  it("wer fällt, hängt an der Person oben, und Einholen zieht hoch", () => {
    const w = new World(shapes), c = new Climber(w), m = { x: 0, y: 20, z: 0, ground: true, pull: false }; c.put(1, 19.5, 0); for (let i = 0; i < 6 / DT; i++) { chainStep(c, [{ m, len: 6 }]); c.step(still); } expect(c.y).toBeGreaterThan(12.4); expect(c.y).toBeLessThan(14.6); expect(Math.abs(c.vy)).toBeLessThan(2.5); m.pull = true; let len = 6; for (let i = 0; i < 4 / DT; i++) { len = Math.max(2.1, len - 2.4 * DT); chainStep(c, [{ m, len }]); c.step(still); } expect(c.y).toBeGreaterThan(16.8);
  });
  it("wer sicher steht, wird vom Hängenden nicht sofort mitgerissen", () => { const w = new World(shapes); w.add({ a: "isle0", x: 0, y: 0, z: 0, r: 0, s: 1, b: 0, w: 0 }); const c = new Climber(w); c.put(0, 1, 0); for (let i = 0; i < 100; i++) c.step(still); const m = { x: 5, y: -3.2, z: 0, ground: false, pull: false }; for (let i = 0; i < 3 / DT; i++) { chainStep(c, [{ m, len: 5.4 }]); c.step(still); } expect(c.mode).toBe("ground"); expect(c.x).toBeLessThan(1.2); });
});
describe("Höhenrausch: Skin", () => { it("nimmt nur gültige Werte an und nur Verdientes", () => { expect(cleanSkin(null)).toEqual(DEFAULT_SKIN); const s = cleanSkin({ fig: "../x", top: "red", finish: "gold", tone: 9, acc: ["bag", "<b>"] }); expect(s.fig).toBe("lena"); expect(s.top).toBe(DEFAULT_SKIN.top); expect(s.tone).toBe(1); expect(s.acc).toEqual(["bag"]); expect(allowed(s, 2).finish).toBe("cloth"); expect(allowed(s, 6).finish).toBe("gold"); }); });
