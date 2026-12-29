import { checksum, decode, encode } from "../save/codec";
import { beforeAll, describe, expect, it } from "vitest";
import { JUGS, PLACES, beam, mirrors, mixed, pairs, piped, pipes, pour, rings, turnPipe, turnRing } from "../data/riddles";
import { offers } from "../data/trades";
import { ITEM_INDEX } from "../data/items";
import { EBB, SPRING_EBB, tideAt } from "../sim/env";
import { exec } from "../sim/commands";
import { landmarks, places } from "../world/landmarks";
import { Geo } from "../world/geo";
import { quays } from "../world/harbour";
import { mixOre, sites } from "../world/sites";
import { Terrain } from "../world/terrain";
import { newState, Sim } from "../sim/sim";
import { run, world } from "./kit";

let geo: Geo; beforeAll(() => { geo = new Geo(new Terrain(Terrain.generate(sites().pads))); }, 90000);
describe("Schauplätze, Händler und Vorkommen", () => {
  it("findet für alle zwölf einen Platz, vier davon nur bei Springebbe trocken", () => {
    const s = world("kampagne", true, geo), l = places(s.geo); expect(l.map((p) => p.id)).toEqual(PLACES.map((p) => p.id)); expect(PLACES.filter((p) => p.spring).length).toBe(4);
    for (const p of l) { const d = PLACES[p.id]; if (d.spring) { expect(p.y).toBeLessThan(EBB - 0.5); expect(p.y).toBeGreaterThan(SPRING_EBB + 0.3); } else expect(p.y).toBeGreaterThan(2); }
    for (const p of l) for (const m of landmarks(s.geo)) if (m.kind !== "place") expect(Math.hypot(m.x - p.x, m.z - p.z), `${p.id} ${m.kind}`).toBeGreaterThan(4);
  });
  it("gibt den Fund nur, wenn das Wasser weg ist, und nur einmal", () => {
    const s = world("kampagne", false, geo), low = PLACES.findIndex((p) => p.spring); run(s, 1); expect(tideAt(0).level).toBe(EBB); expect(exec(s, { t: "find", kind: "places", id: low })).toMatchObject({ ok: false, why: "wet" });
    s.g.tick = Math.round((4 * 1440 + 200) * 20); run(s, 0.1); expect(s.tide.level).toBe(SPRING_EBB); expect(exec(s, { t: "find", kind: "places", id: low }).ok).toBe(true); expect(exec(s, { t: "find", kind: "places", id: low }).ok).toBe(false); expect(s.g.prog.places).toEqual([low]);
  });
  it("hat zu jedem Rätsel eine Lösung", () => {
    for (let seed = 1; seed < 60; seed++) {
      const r = rings(seed); let q = r.start; expect(q.some(Boolean)).toBe(true); r.moves.forEach((m, i) => { for (let k = 0; k < m; k++) q = turnRing(q, i); }); expect(q).toEqual([0, 0, 0]);
      const p = pipes(seed); expect(piped(p.solved)).toBe(true); expect(piped(p.start)).toBe(false); p.start.forEach((m, i) => expect([m, turnPipe(m), turnPipe(turnPipe(m)), turnPipe(turnPipe(turnPipe(m)))]).toContain(p.solved[i]));
      const m = mirrors(seed); expect(beam(m.solved, m.row).out).toBe(m.goal); expect(beam(m.start, m.row).out).not.toBe(m.goal); expect(m.start.map(Boolean)).toEqual(m.solved.map(Boolean));
      expect([...mixed(seed)].sort()).toEqual([0, 1, 2, 3, 4]); expect(mixed(seed)).not.toEqual([0, 1, 2, 3, 4]); expect(new Set(pairs(seed)).size).toBe(6);
    }
    for (const j of JUGS) { const seen = new Set<string>(), q = [[j.size[0], 0, 0]]; let ok = false; while (q.length && !ok) { const l = q.shift()!; if (l.includes(j.goal)) ok = true; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) { const n = pour(l, j.size, a, b); if (!seen.has(n.join())) { seen.add(n.join()); q.push(n); } } } expect(ok).toBe(true); }
  });
  it("findet an jedem Leuchtturm Platz für Stand und Leute und unten für Schiffe", () => {
    quays(geo).forEach((q, i) => { expect(q.folk.length, `Leute ${i}`).toBeGreaterThan(2); expect(q.stall.y, `Stand ${i}`).toBeGreaterThan(2.5); if (i < 4) expect(q.ships.length, `Schiffe ${i}`).toBeGreaterThan(0); });
  });
  it("tauscht beim Händler jedes Angebot einmal am Tag", () => {
    const s = world("kampagne", false), o = offers(0, 0)[1]; expect(exec(s, { t: "trade", tower: 0, k: 1 }).why).toBe("later"); s.g.prog.towers[0] = true; expect(exec(s, { t: "trade", tower: 0, k: 1 }).why).toBe("cost"); s.give(o.pay[0], o.pay[1]); const n = () => s.g.player.inv.reduce((a, q) => a + (q?.i === o.get[0] ? q.n : 0), 0), a = n(); expect(exec(s, { t: "trade", tower: 0, k: 1 }).ok).toBe(true); expect(n() - a).toBe(o.get[1]); expect(exec(s, { t: "trade", tower: 0, k: 1 }).why).toBe("sold");
    for (let i = 0; i < 5; i++) for (let d = 0; d < 40; d++) for (const q of offers(i, d)) { expect(ITEM_INDEX[q.pay[0]]).toBeDefined(); expect(ITEM_INDEX[q.get[0]]).toBeDefined(); expect(q.pay[1]).toBeLessThanOrEqual(200); }
  });
  it("mischt Vorkommen nur innerhalb einer Region und lässt den Start in Ruhe", () => {
    const s = world(), nodes = s.geo.sites.nodes, snap = () => nodes.map((n) => `${n.item}${n.purity}`), fix = snap(), regs = () => [0, 1, 2, 3, 4, 5, 6].map((r) => nodes.filter((n) => n.region === r).map((n) => n.item + n.purity).sort().join());
    const land = regs(); new Sim(s.geo, newState("kampagne", { ore: 5 })); const five = snap(); expect(five).not.toEqual(fix); expect(five.slice(0, 7)).toEqual(fix.slice(0, 7)); expect(regs()).toEqual(land); mixOre(s.geo.sites, 6); expect(snap()).not.toEqual(five); mixOre(s.geo.sites, 5); expect(snap()).toEqual(five); new Sim(s.geo, newState("kampagne")); expect(snap()).toEqual(fix);
  });
  it("lädt alte Stände ohne Schauplätze und behält gemischte Vorkommen", () => {
    const s = world("kampagne", true, geo), body = JSON.parse(JSON.stringify(s.g)); delete body.prog.places; delete body.opt.ore; const text = JSON.stringify(body), old = decode(JSON.stringify({ game: "gezeitenwerk", v: 4, sum: checksum(text), body: text })).state;
    expect(old.prog.places).toEqual([]); expect(old.opt.ore ?? 0).toBe(0); s.g.opt.ore = 77; s.g.prog.places = [3]; const again = decode(encode(s)).state; expect(again.opt.ore).toBe(77); expect(again.prog.places).toEqual([3]);
  });
});
