import { describe, expect, it } from "vitest";
import { BUILD, BUILDINGS } from "../data/buildings";
import { STONES } from "../data/plants";
import { History } from "../build/history";
import { decode, encode } from "../save/codec";
import { capture, exec } from "../sim/commands";
import { isLine } from "../sim/geom";
import { count } from "../sim/inventory";
import { Sim } from "../sim/sim";
import { plantsNear, type Grown } from "../world/flora";
import { under } from "../world/cover";
import { must, now, plain, put, rich, world } from "./kit";

const all = () => true, seen = (s: Sim, x = 0, z = 300, r = 40) => plantsNear(s.geo, x, z, r, s.g.prog.plants, s.sec, all, s.cover);
/** every plant still showing inside any building */
const inside = (s: Sim) => [...s.ents.values()].flatMap((e) => under(s.geo, e)).filter((g) => seen(s, g.x, g.z, 1).some((q) => q.key === g.key));
const keys = (l: Grown[]) => l.map((g) => g.key).sort(), tree = (s: Sim) => seen(s, 0, 0, 500).find((g) => g.def.id === "schwammbaum")!;

describe("Bauplatz räumt Pflanzen", () => {
  it("legt die Ernte in den Rucksack, lässt nichts nachwachsen, und Rückgängig stellt alles her", () => {
    const s = rich(world()), h = new History(() => s), g = tree(s), before = keys(seen(s, g.x, g.z)); expect(g).toBeTruthy();
    const e = put(s, "ofen", g.x, g.z); h.added([e.id]); expect(inside(s)).toEqual([]); expect(before.length).toBeGreaterThan(seen(s, g.x, g.z).length); expect(count(s.g.player.inv, "schwammholz")).toBeGreaterThanOrEqual(12);
    s.g.tick += 20 * 5000; expect(inside(s)).toEqual([]); expect(now((q) => h.undo(q)).ok).toBe(true); expect(keys(seen(s, g.x, g.z))).toEqual(before); expect(count(s.g.player.inv, "schwammholz")).toBe(0);
    expect(now((q) => h.redo(q)).ok).toBe(true); expect(inside(s)).toEqual([]);
  });
  it("lässt nach dem Abriss erst mit der Zeit wieder wachsen", () => {
    const s = rich(world()), g = tree(s), e = put(s, "ofen", g.x, g.z); s.g.tick += 20 * 5000; must(s, { t: "remove", id: e.id }); expect(seen(s, g.x, g.z, 2).some((q) => q.key === g.key)).toBe(false); s.g.tick += 20 * 1000; expect(seen(s, g.x, g.z, 2).some((q) => q.key === g.key)).toBe(true);
  });
  it("erntet nur einmal, auch wenn das Holz schon verbraucht ist", () => {
    const s = rich(world()), h = new History(() => s), g = tree(s), e = put(s, "ofen", g.x, g.z); h.added([e.id]); s.g.player.inv.fill(null); s.g.depot.schwammholz = 0; h.undo(); expect(seen(s, g.x, g.z, 2).some((q) => q.key === g.key)).toBe(false);
    must(s, { t: "build", def: "ofen", x: g.x, y: 9.5, z: g.z, rot: 0 }); expect(count(s.g.player.inv, "schwammholz")).toBe(0);
  });
  it("gilt für alle Gebäude, Bänder, Rohre, Schienen, Versetzen und Baupläne", () => {
    const s = rich(world()), g = tree(s); let x = g.x, n = 0;
    for (const d of BUILDINGS) { if (isLine(d) || d.hidden || d.kind === "extractor") continue; const r = exec(s, { t: "build", def: d.id, x: x += d.w + 6, y: 9.5, z: g.z, rot: 30 }); if (r.ok) n++; } expect(n).toBeGreaterThan(40);
    for (const [i, d] of BUILDINGS.filter((q) => isLine(q) && q.kind !== "lift").entries()) must(s, { t: "line", def: d.id, a: { x: g.x - 12, y: 10, z: g.z - 30 - i * 4, a: 90 }, b: { x: g.x + 12, y: 10, z: g.z - 30 - i * 4, a: 90 } });
    expect(inside(s)).toEqual([]); const k = put(s, "ofen", g.x - 60, g.z), bp = capture(s, [k.id], "x")!; const m = seen(s, g.x + 250, g.z + 150, 120).find((q) => q.def.solid)!; must(s, { t: "move", id: k.id, x: m.x, y: 9.5, z: m.z, rot: 0 }); const q = seen(s, g.x - 250, g.z + 150, 120).find((v) => v.def.solid)!; must(s, { t: "paste", bp, x: q.x, y: 9.5, z: q.z, rot: 0 }); expect(bp.ents[0].cl).toBeUndefined(); expect(inside(s)).toEqual([]);
  });
  it("räumt in alten Spielständen schon beim Laden", () => {
    const s = rich(world()), g = tree(s); put(s, "ofen", g.x, g.z); for (const e of s.g.ents) delete e.cl; s.g.prog.plants = {}; const t = new Sim(plain(), decode(encode(s)).state); expect(t.cover.has(g.key)).toBe(true); expect(inside(t)).toEqual([]);
  });
  it("lässt stehen, was weit unter einem Dach liegt", () => {
    const s = rich(world()), st = seen(s, 0, 0, 300).find((q) => STONES.includes(q.def) && q.def.id === "brocken")!; const d = BUILD.fundament ? "fundament" : BUILDINGS.find((b) => b.deck)!.id; s.g.mode = "frei"; must(s, { t: "build", def: d, x: st.x, y: 22, z: st.z, rot: 0 }); expect(s.cover.has(st.key)).toBe(false);
  });
});
