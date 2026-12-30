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
    const r = new Room("ABCDEF"), a = sock(), q = (dev: string, create = "") => ({ name: dev, dev, create, v: "2" }); expect(r.connect(sock(), q("x"))).toBeNull(); expect(r.connect(a, q("a", "1"))).toBeTruthy(); expect(last(a, "welcome").you).toBe(last(a, "welcome").host);
    for (const d of ["b", "c", "d"]) expect(r.connect(sock(), q(d))).toBeTruthy(); const f = sock(); expect(r.connect(f, q("e"))).toBeNull(); expect(last(f, "no").why).toBe("full"); const t = sock(); expect(r.connect(t, q("z", "1"))).toBeNull(); expect(last(t, "no").why).toBe("taken");
  });
  it("nur wer leitet, stellt ein und startet; danach sind die Regeln fest", () => {
    const r = new Room("ABCDEF"), a = sock(), b = sock(), A = r.connect(a, { name: "A", dev: "a", create: "1", v: "2" })!, B = r.connect(b, { name: "B", dev: "b", v: "2" })!; B.message(J({ t: "set", set: { chain: "ring" } })); expect(last(a, "set")).toBeUndefined(); A.message(J({ t: "set", set: { fires: false, chain: "open", len: 99 } })); expect(last(b, "set").set).toEqual({ fires: false, flood: false, chain: "open", len: 6 });
    B.message(J({ t: "go" })); expect(last(a, "go")).toBeUndefined(); A.message(J({ t: "go" })); expect(last(b, "go")).toBeTruthy(); const n = b.got.length; A.message(J({ t: "set", set: { chain: "none" } })); expect(b.got.length).toBe(n); A.message(J({ t: "tp", h: 0 })); expect(b.got.length).toBe(n);
  });
  it("Bewegungen kommen bei den anderen an, Unsinn nicht", () => {
    const r = new Room("ABCDEF"), a = sock(), b = sock(), A = r.connect(a, { name: "A", dev: "a", create: "1", v: "2" })!; r.connect(b, { name: "B", dev: "b", v: "2" }); A.message(S(3)); expect((last(b, "s").d as number[])[0]).toBe(3); expect(last(a, "s")).toBeUndefined(); const n = b.got.length; for (const x of ["{", J({ t: "s", d: [1] }), J({ t: "s", d: Array(13).fill(1e9) }), J({ t: "say", text: "   " }), "x".repeat(3000), J(null)]) A.message(x); expect(b.got.length).toBe(n); for (let i = 0; i < 300; i++) A.message(S(i)); expect(b.got.length - n).toBeLessThan(71);
  });
  it("wer die Verbindung verliert, bekommt seinen Platz zurück; die Leitung geht über", () => {
    const r = new Room("ABCDEF"), a = sock(), b = sock(), A = r.connect(a, { name: "A", dev: "a", create: "1", v: "2" })!; r.connect(b, { name: "B", dev: "b", v: "2" }); A.message(J({ t: "go" })); const id = last(a, "welcome").you; A.close(); expect(last(b, "who").host).toBe(last(b, "welcome").you); const a2 = sock(); expect(r.connect(a2, { name: "A", dev: "a", v: "2" })).toBeTruthy(); expect(last(a2, "welcome").you).toBe(id); expect(last(a2, "welcome").start).toBeGreaterThan(0);
  });
  it("prüft jede Nachricht", () => { expect(parse(J({ t: "hub", h: 3.7 }))).toEqual({ t: "hub", h: 3 }); expect(parse(J({ t: "hub", h: "3" }))).toBeNull(); expect(parse(J({ t: "x" }))).toBeNull(); });
});
describe("Höhenrausch: zu dritt und zu viert", () => {
  const crew = (n: number, chain = "ring") => { const r = new Room("ABCDEF"), s = Array.from({ length: n }, sock), c = s.map((x, i) => r.connect(x, { name: "P" + i, dev: "d" + i, create: i ? "" : "1", v: "2" })!), id = s.map((x) => last(x, "welcome").you as number); c[0].message(J({ t: "set", set: { chain } })); c[0].message(J({ t: "go" })); return { r, s, c, id }; };
  it.each([3, 4])("zu %i sehen sich alle, niemand bekommt die eigene Bewegung", (n) => { const { s, c, id } = crew(n); c.forEach((x, i) => x.message(S(10 + i))); s.forEach((x, i) => { const from = x.got.filter((m) => m.t === "s").map((m) => (m as { id: number }).id).sort(); expect(from).toEqual(id.filter((_, k) => k !== i).sort()); }); expect(new Set(id).size).toBe(n); });
  it.each([3, 4])("zu %i hat im Ring jeder genau zwei Nachbarn, in der Reihe haben die Enden einen", (n) => { const ids = Array.from({ length: n }, (_, i) => i + 1); for (const i of ids) expect(links(ids, i, true)).toHaveLength(2); expect(ids.map((i) => links(ids, i, false).length)).toEqual([1, ...Array<number>(n - 2).fill(2), 1]); });
  it("zwei erreichen im selben Moment ein Feuer: das höhere gilt für alle", () => { const { s, c } = crew(4); c[1].message(J({ t: "hub", h: 5 })); c[2].message(J({ t: "hub", h: 4 })); expect(s[0].got.filter((m) => m.t === "hub")).toHaveLength(2); expect(s[3].got.filter((m) => m.t === "hub")).toHaveLength(2); });
  it("wer nach einem Abbruch zurückkommt, bekommt den höchsten Stand und denselben Platz", () => { const { r, s, c, id } = crew(4); c[1].message(J({ t: "hub", h: 5 })); c[2].message(J({ t: "hub", h: 4 })); c[3].close(); expect((last(s[0], "who").who as { here: boolean }[]).filter((w) => w.here)).toHaveLength(3); const b = sock(); expect(r.connect(b, { name: "P3", dev: "d3", v: "2" })).toBeTruthy(); expect(last(b, "welcome").hub).toBe(5); expect(last(b, "welcome").you).toBe(id[3]); });
  it("Sturz an der Kette: das Zurücksetzen erreicht alle vier", () => { const { s, c } = crew(4); c[0].message(J({ t: "hub", h: 3 })); c[2].message(J({ t: "tp", h: 3 })); expect(s.filter((x) => last(x, "tp")).length).toBeGreaterThanOrEqual(3); });
  it("leitet nacheinander jeder, wenn einer nach dem anderen geht", () => { const { s, c, id } = crew(4); for (let i = 0; i < 3; i++) { c[i].close(); expect(id.slice(i + 1)).toContain(last(s[3], "who").host); } expect(last(s[3], "who").host).toBe(id[3]); });
  it.each([3, 4])("zu %i im Ring: einer fällt, die Kette hält ihn und reißt niemanden ins Nichts", (n) => {
    const sh = makeShapes(JSON.parse(readFileSync(new URL("../../../../public/hoehenrausch/col.json", import.meta.url), "utf8"))), w = new World(sh); w.add({ a: "isle0", x: 0, y: 0, z: 0, r: 0, s: 1, b: 0, w: 0 }); const c = Array.from({ length: n }, (_, i) => { const x = new Climber(w); if (i) x.put(Math.cos(i) * 1.2, 1, Math.sin(i) * 1.2); else x.put(9, 0, 0); return x; }), z = { x: 0, z: 0, sprint: false, jump: false };
    for (let t = 0; t < 8 / DT; t++) { const p = c.map((q) => ({ x: q.x, y: q.y, z: q.z, ground: q.mode === "ground", pull: false })); c.forEach((q, i) => { chainStep(q, links(c.map((_, k) => k), i, true).map((k) => ({ m: p[k], len: 6 }))); q.step(z); }); } for (const q of c) { expect(Number.isFinite(q.x + q.y + q.z)).toBe(true); expect(q.y).toBeGreaterThan(-8); }
  });
});
describe("Höhenrausch: Kette", () => {
  const shapes = makeShapes(JSON.parse(readFileSync(new URL("../../../../public/hoehenrausch/col.json", import.meta.url), "utf8"))), still = { x: 0, z: 0, sprint: false, jump: false };
  it("offen in Reihe, geschlossen im Ring", () => { expect(links([4, 1, 2], 1, false)).toEqual([2]); expect(links([4, 1, 2], 2, false)).toEqual([1, 4]); expect(links([4, 1, 2], 1, true)).toEqual([2, 4]); expect(links([1, 2], 1, true)).toEqual([2]); });
  it("wer fällt, hängt an der Person oben, und Einholen zieht hoch", () => {
    const w = new World(shapes), c = new Climber(w), m = { x: 0, y: 20, z: 0, ground: true, pull: false }; c.put(1, 19.5, 0); for (let i = 0; i < 6 / DT; i++) { chainStep(c, [{ m, len: 6 }]); c.step(still); } expect(c.y).toBeGreaterThan(12.4); expect(c.y).toBeLessThan(14.6); expect(Math.abs(c.vy)).toBeLessThan(2.5); m.pull = true; let len = 6; for (let i = 0; i < 4 / DT; i++) { len = Math.max(2.1, len - 2.4 * DT); chainStep(c, [{ m, len }]); c.step(still); } expect(c.y).toBeGreaterThan(16.8);
  });
  it("wer sicher steht, wird vom Hängenden nicht sofort mitgerissen", () => { const w = new World(shapes); w.add({ a: "isle0", x: 0, y: 0, z: 0, r: 0, s: 1, b: 0, w: 0 }); const c = new Climber(w); c.put(0, 1, 0); for (let i = 0; i < 100; i++) c.step(still); const m = { x: 5, y: -3.2, z: 0, ground: false, pull: false }; for (let i = 0; i < 3 / DT; i++) { chainStep(c, [{ m, len: 5.4 }]); c.step(still); } expect(c.mode).toBe("ground"); expect(c.x).toBeLessThan(1.2); });
});
describe("Höhenrausch: Skin", () => { it("nimmt nur gültige Werte an und nur Verdientes", () => { expect(cleanSkin(null)).toEqual(DEFAULT_SKIN); const s = cleanSkin({ fig: "../x", top: "red", finish: "gold", tone: 9, acc: ["bag", "<b>"] }); expect(s.fig).toBe("lena"); expect(s.top).toBe(DEFAULT_SKIN.top); expect(s.tone).toBe(1); expect(s.acc).toEqual(["bag"]); expect(allowed(s, 2).finish).toBe("cloth"); expect(allowed(s, 7).finish).toBe("gold"); const c = cleanSkin({ finish: "aurora", pattern: "zebra" }); expect(allowed(c, 8)).toMatchObject({ finish: "cloth", pattern: "none" }); expect(allowed(c, 0, ["finish:aurora", "pattern:zebra"])).toMatchObject({ finish: "aurora", pattern: "zebra" }); }); });
