import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { makeShapes } from "../sim/shapes";
import { World, whalePose, type Level } from "../sim/world";
import { Climber, DT, MOVE } from "../sim/climber";
import { possible, gravityAt, rides } from "../sim/runner";
const D = new URL("../../../../public/hoehenrausch/", import.meta.url), shapes = makeShapes(JSON.parse(readFileSync(new URL("col.json", D), "utf8"))), L = JSON.parse(readFileSync(new URL("level.json", D), "utf8")) as Level;
const still = { x: 0, z: 0, sprint: false, jump: false };
describe("Höhenrausch: Welt", () => {
  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])("jeder Sprung in Welt %i ist mit der echten Spielphysik zu schaffen", (b) => {
    const w = World.of(L, shapes), bad: string[] = [];
    for (const e of L.edges) { const A = L.pieces[e.a], B = L.pieces[e.b]; if (A.b !== b) continue; const ok = e.w === 4 ? L.lifts.some((l) => rides(w, e.a, e.b, l, 1)) : possible(w, e.a, e.b, gravityAt(A.y, L.bands)); if (!ok) bad.push(`${e.a}→${e.b} ${A.a}→${B.a} w${e.w}`); }
    expect(bad).toEqual([]);
  }, 120_000);
  it("der Hauptweg ist lückenlos: von jedem Feuer kommt man zum nächsten und bis auf den Mond", () => {
    const out = new Map<number, number[]>(); for (const e of L.edges) if (e.w === 0) (out.get(e.a) ?? out.set(e.a, []).get(e.a)!).push(e.b); const go = [...L.hubs, L.goal]; for (let i = 0; i + 1 < go.length; i++) { const seen = new Set([go[i]]), q = [go[i]]; while (q.length) for (const n of out.get(q.pop()!) ?? []) if (!seen.has(n)) { seen.add(n); q.push(n); } expect(seen.has(go[i + 1]), `Feuer ${i}`).toBe(true); }
  });
  it("jede Welt ab dem Wald hat bewegliche oder besondere Steine auf dem Hauptweg, und jede andere als die davor", () => {
    const kinds = (b: number) => new Set(L.edges.filter((e) => e.w === 0 && L.pieces[e.a].b === b).map((e) => L.pieces[e.a]).flatMap((p) => [p.k, p.ice && "ice" + p.ice]).filter(Boolean)); for (let b = 1; b < 9; b++) { expect(kinds(b).size, `Welt ${b}`).toBeGreaterThan(1); expect([...kinds(b)].sort()).not.toEqual([...kinds(b - 1)].sort()); }
    const first = L.hubs[1]; const early = L.edges.filter((e) => e.w === 0 && L.pieces[e.a].y < L.pieces[first].y); expect(early.every((e) => !L.pieces[e.a].k)).toBe(true); // nobody learns to jump on something that moves
  });
  it("jede Zeitprüfung ist mit dem Prüfläufer unter der Vorgabe zu schaffen", () => {
    const w = World.of(L, shapes); expect(L.trials.length).toBe(18); for (const t of L.trials) { const goal = L.hubs[t.to]; let at = L.hubs[t.from], s = 0; for (let n = 0; at !== goal && n < 60; n++) { const e = L.edges.find((x) => x.w === 0 && x.a === at)!; expect(possible(w, e.a, e.b, gravityAt(L.pieces[e.a].y, L.bands))).toBe(true); s += w.time; at = e.b; } expect(at).toBe(goal); expect(s, `Glocke an Feuer ${t.from}`).toBeLessThan(t.s); }
  }, 60_000);
  it("Abkürzungen verlangen mehr als der Hauptweg, in jedem Biom", () => {
    for (let b = 0; b < 9; b++) { const need = (w: number) => { const l = L.edges.filter((e) => e.w === w && L.pieces[e.a].b === b && !L.pieces[e.a].hub && !L.pieces[e.b].hub && !["bounce", "vent"].includes(L.pieces[e.a].k ?? "") && L.pieces[e.a].w === w && L.pieces[e.b].w === w).map((e) => { const A = L.pieces[e.a], B = L.pieces[e.b]; return Math.max(0, Math.hypot(A.x - B.x, A.z - B.z) - (shapes[A.a].r * A.s + shapes[B.a].r * B.s) * .8) + Math.max(0, B.y - A.y) * 1.5; }); return l.reduce((x, y) => x + y, 0) / l.length; }; expect(need(2), `Biom ${b}`).toBeGreaterThan(need(0) * 1.15); }
  });
  it("auf jeder Rastinsel kann man stehen, von unten bis oben, mit wachsender Höhe", () => {
    let y = -1; for (const h of L.hubs) { const p = L.pieces[h], w = World.of(L, shapes), c = new Climber(w); expect(p.y).toBeGreaterThan(y); y = p.y; c.put(p.x, p.y + 1, p.z); for (let i = 0; i < 1.5 / DT; i++) c.step(still); expect(c.mode).toBe("ground"); expect(c.on).toBe(h); }
  });
  it("Münzen sind selten und über alle Biome verteilt", () => { expect(L.coins.length).toBeLessThan(220); for (let b = 0; b < 9; b++) expect(L.coins.filter((c) => c.y >= L.bands[b] && c.y < (L.bands[b + 1] ?? 1e9)).length).toBeGreaterThan(4); });
  it("der Sternenwal trägt, wer auf seinem Rücken steht, nach oben", () => {
    const w = World.of(L, shapes), i = L.pieces.findIndex((p) => p.k === "whale"), p = L.pieces[i], c = new Climber(w); w.time = -p.p![0] + 2; const o = whalePose(p.p!, w.time, { x: 0, y: 0, z: 0, r: 0, off: false }); c.put(o.x, o.y + 1.2, o.z); const y0 = o.y; for (let t = 0; t < 56 / DT; t++) c.step(still); expect(c.on).toBe(i); expect(c.y - y0).toBeGreaterThan(40);
  });
});
describe("Höhenrausch: neue Mechaniken", () => {
  const one = (p: object) => { const w = new World(shapes); w.add({ a: "crate", x: 0, y: 0, z: 0, r: 0, s: 6, b: 0, w: 0, ...p } as never); const c = new Climber(w); c.put(0, .1, 0); return { w, c, run: (s: number, i = still) => { for (let n = 0; n < s / DT; n++) c.step(i); } }; };
  it("Schaukel nimmt mit", () => { const t = one({ k: "swing", p: [6, .35, 4, 0, 1, 0] }); let m = 0; for (let n = 0; n < 4 / DT; n++) { t.c.step(still); m = Math.max(m, Math.abs(t.c.x)); } expect(m).toBeGreaterThan(1.6); expect(t.c.on).toBe(0); });
  it("Aufzug trägt nach oben und wieder herunter", () => { const t = one({ k: "lift", p: [5, 10, 0] }); t.run(6); expect(t.c.y).toBeGreaterThan(4.8); t.run(5); expect(t.c.y).toBeLessThan(.3); expect(t.c.mode).toBe("ground"); });
  it("Förderband schiebt", () => { const t = one({ k: "belt", p: [2, 0] }); t.run(1); expect(t.c.x).toBeGreaterThan(1.4); });
  it("Zeitplatte ist da und dann weg", () => { const t = one({ k: "timed", p: [6, 0, .6] }); t.run(3); expect(t.c.mode).toBe("ground"); t.run(1.4); expect(t.c.y).toBeLessThan(-.5); });
  it("Sirup bremst, Butter rutscht", () => { const go = (ice?: number) => { const t = one({ ice }); t.run(.5, { ...still, x: 1 }); const v = Math.abs(t.c.vx); t.run(.35); return [v, Math.abs(t.c.vx)]; }; expect(go(2)[0]).toBeLessThan(go()[0] * .7); expect(go(3)[1]).toBeGreaterThan(go()[1] + .5); });
  it("Böen schieben nur in der Luft, Aufwind hebt", () => { const t = one({}); t.w.winds = [{ y0: -5, y1: 50, a: 0, f: 12, T: 7, ph: 0 }]; t.run(2); expect(Math.abs(t.c.x)).toBeLessThan(.05); const u = one({}); u.w.winds = t.w.winds; u.c.put(0, 20, 0); u.run(1.2); expect(u.c.x).toBeGreaterThan(1); const l = one({}); l.w.lifts = [{ x: 0, z: 0, y0: -1, y1: 12, r: 3, b: 0 }]; l.c.put(0, 3, 0); let m = 0; for (let n = 0; n < 5 / DT; n++) { l.c.step(still); m = Math.max(m, l.c.y); } expect(m).toBeGreaterThan(9); });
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
