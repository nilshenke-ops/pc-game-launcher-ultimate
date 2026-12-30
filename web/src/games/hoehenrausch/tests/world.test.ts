import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { makeShapes } from "../sim/shapes";
import { World, whalePose, type Level } from "../sim/world";
import { Climber, DT, MOVE } from "../sim/climber";
import { possible, gravityAt } from "../sim/runner";
const D = new URL("../../../../public/hoehenrausch/", import.meta.url), shapes = makeShapes(JSON.parse(readFileSync(new URL("col.json", D), "utf8"))), L = JSON.parse(readFileSync(new URL("level.json", D), "utf8")) as Level;
const still = { x: 0, z: 0, sprint: false, jump: false };
describe("Höhenrausch: Welt", () => {
  it("jeder Sprung der fertigen Welt ist mit der echten Spielphysik zu schaffen", () => {
    const w = World.of(L, shapes), bad: string[] = [];
    for (const e of L.edges) {
      const A = L.pieces[e.a], B = L.pieces[e.b], ok = possible(w, e.a, e.b, gravityAt(A.y, L.bands));
      if (!ok) bad.push(`${e.a}→${e.b} ${A.a}→${B.a} w${e.w}`);
    }
    expect(bad).toEqual([]);
  }, 120_000);
  it("Abkürzungen verlangen mehr als der Hauptweg, in jedem Biom", () => {
    for (let b = 0; b < 8; b++) { const need = (w: number) => { const l = L.edges.filter((e) => e.w === w && L.pieces[e.a].b === b && !L.pieces[e.a].hub && !L.pieces[e.b].hub && !["bounce", "vent"].includes(L.pieces[e.a].k ?? "") && L.pieces[e.a].w === w && L.pieces[e.b].w === w).map((e) => { const A = L.pieces[e.a], B = L.pieces[e.b]; return Math.max(0, Math.hypot(A.x - B.x, A.z - B.z) - (shapes[A.a].r * A.s + shapes[B.a].r * B.s) * .8) + Math.max(0, B.y - A.y) * 1.5; }); return l.reduce((x, y) => x + y, 0) / l.length; }; expect(need(2), `Biom ${b}`).toBeGreaterThan(need(0) * 1.15); }
  });
  it("auf jeder Rastinsel kann man stehen, von unten bis oben, mit wachsender Höhe", () => {
    let y = -1; for (const h of L.hubs) { const p = L.pieces[h], w = World.of(L, shapes), c = new Climber(w); expect(p.y).toBeGreaterThan(y); y = p.y; c.put(p.x, p.y + 1, p.z); for (let i = 0; i < 1.5 / DT; i++) c.step(still); expect(c.mode).toBe("ground"); expect(c.on).toBe(h); }
  });
  it("Münzen sind selten und über alle Biome verteilt", () => { expect(L.coins.length).toBeLessThan(110); for (let b = 0; b < 8; b++) expect(L.coins.filter((c) => c.y >= L.bands[b] && c.y < (L.bands[b + 1] ?? 1e9)).length).toBeGreaterThan(4); });
  it("der Sternenwal trägt, wer auf seinem Rücken steht, nach oben", () => {
    const w = World.of(L, shapes), i = L.pieces.findIndex((p) => p.k === "whale"), p = L.pieces[i], c = new Climber(w); w.time = -p.p![0] + 2; const o = whalePose(p.p!, w.time, { x: 0, y: 0, z: 0, r: 0, off: false }); c.put(o.x, o.y + 1.2, o.z); const y0 = o.y; for (let t = 0; t < 56 / DT; t++) c.step(still); expect(c.on).toBe(i); expect(c.y - y0).toBeGreaterThan(40);
  });
});
describe("Höhenrausch: Figur", () => {
  const flat = () => { const w = new World(shapes); w.add({ a: "crate", x: 0, y: 0, z: 0, r: 0, s: 6, b: 0, w: 0 }); return w; };
  it("zieht sich hoch, wenn die Kante knapp zu hoch ist, und nicht, wenn sie weit weg ist", () => {
    for (const [h, up] of [[2.6, true], [3.1, true], [4.2, false]] as const) { const w = flat(); w.add({ a: "crate", x: 0, y: h, z: 6.5, r: 0, s: 4, b: 0, w: 0 }); const c = new Climber(w); c.put(0, .1, 2.6); let m = false; for (let i = 0; i < 3 / DT; i++) { c.step({ x: 0, z: m ? 0 : 1, sprint: false, jump: !m && i > 30 && i < 200 }); m ||= c.mode === "mantle"; } expect(m).toBe(up); if (up) expect(c.y).toBeGreaterThan(h - .1); }
  });
  it("Rettungsgriff hält einen schnellen Sturz auf, aber nur einmal", () => {
    const run = (n: number) => { const w = flat(); w.add({ a: "crate", x: 0, y: 40, z: 6.6, r: 0, s: 4, b: 0, w: 0 }); const c = new Climber(w); c.rescue = n; c.put(0, 62, 2); for (let i = 0; i < 4 / DT; i++) c.step({ x: 0, z: 0.25, sprint: false, jump: false, grab: true }); return c; };
    const a = run(1); expect(a.y).toBeGreaterThan(39); expect(a.rescue).toBe(0); expect(run(0).y).toBeLessThan(5);
  });
  it("kurzes Tippen springt niedriger als Halten", () => { const top = (n: number) => { const c = new Climber(flat()); c.put(0, .1, 0); let m = 0; for (let i = 0; i < 200; i++) { c.step({ ...still, jump: i >= 40 && i < 40 + n }); if (i > 40) m = Math.max(m, c.y); } return m; }; expect(top(60)).toBeGreaterThan(1.45); expect(top(4)).toBeLessThan(top(60) * .72); expect(MOVE.jump).toBeGreaterThan(0); });
});
