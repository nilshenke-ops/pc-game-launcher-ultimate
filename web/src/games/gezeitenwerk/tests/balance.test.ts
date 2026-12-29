import { describe, expect, it } from "vitest";
import { ITEMS } from "../data/items";
import { STAGES, needs } from "../data/progress";
import { oldNeeds } from "../data/plan3";
import { RECIPES } from "../data/recipes";
import { BUILDINGS, VEHICLES } from "../data/buildings";
import { decode, encode, checksum } from "../save/codec";
import { GOALS, KINDS, play } from "../sim/balance";
import { exec } from "../sim/commands";
import { stepProgress } from "../sim/progress";
import { must, plug, put, rich, run, world } from "./kit";

const NEW = ["faser", "tau", "segeltuch", "oeltuch", "takelage", "drachensegel", "glockenbronze", "klangschale", "stimmgabel", "glocke", "resonator", "glockenspiel", "klarglas", "spiegel", "lichtfaden", "stufenlinse", "leuchtglas", "scheinwerfer"], END = ["drachensegel", "glockenspiel", "scheinwerfer"];
/** a save as version 3 wrote it */
const asOld = (text: string, f: (g: { v: number; prog: Record<string, unknown> }) => void) => { const b = JSON.parse(text), g = JSON.parse(b.body); g.v = 3; delete g.prog.keep; f(g); b.v = 3; b.body = JSON.stringify(g); b.sum = checksum(b.body); return JSON.stringify(b); };
describe("Inhalt und Balance", () => {
  it("bringt 18 Waren mit je zwei Verwendungen und 24 Rezepte, alte Waren behalten ihren Platz", () => {
    expect(ITEMS.slice(-18).map((i) => i.id)).toEqual(NEW); expect(ITEMS[59].id).toBe("farbspritze"); expect(RECIPES.length).toBe(74);
    for (const id of NEW) { const n = RECIPES.filter((r) => r.in.some(([k]) => k === id)).length + STAGES.filter((s) => s.tower?.items.some(([k]) => k === id)).length + [...BUILDINGS, ...Object.values(VEHICLES)].filter((b) => b.cost.some(([k]) => k === id)).length; if (!END.includes(id)) expect(n, id).toBeGreaterThanOrEqual(2); }
  });
  it("trifft mit der mittleren Spielweise die geplante Zeit und Fabrikgröße", () => {
    const t = KINDS.map((k) => play(k)); GOALS.forEach((g, i) => { const min = t.map((l) => l[i * 2].min + l[i * 2 + 1].min), m = t[1][i * 2 + 1].machines; expect(min[1]).toBeGreaterThanOrEqual(g.min[0]); expect(min[1]).toBeLessThanOrEqual(g.min[1]); expect(m).toBeGreaterThanOrEqual(g.size[0]); expect(m).toBeLessThanOrEqual(g.size[1]); expect(min[0]).toBeGreaterThan(min[1]); expect(min[2]).toBeLessThan(min[1]); });
    for (const l of t[1]) { const parcels = l.stage >= 2 ? STAGES[l.stage].orders.length * 2 : 0, n = STAGES[l.stage].orders.length + (STAGES[l.stage].tower ? 1 : 0) + parcels; expect(l.min / n, `Stufe ${l.stage}`).toBeLessThanOrEqual(15); }
  });
  it("lässt laufende Aufträge alter Stände bei ihren Mengen", () => {
    const s = world("kampagne", false); s.g.prog.stage = 2; s.g.prog.done = ["s2a"]; s.g.prog.orders = { s2b: { zahnrad: 39, glas: 30 } };
    const g = decode(asOld(encode(s), () => {})).state, o = STAGES[2].orders; expect(g.prog.keep!.s2a).toBeUndefined(); expect(needs(g.prog, o[1])).toEqual([["zahnrad", 40], ["glas", 30]]); expect(needs(g.prog, STAGES[3].orders[2])).toEqual(STAGES[3].orders[2].items); expect(oldNeeds("t4")![0]).toEqual(["leuchtfeuerkern", 3]);
    s.g = g; expect(s.deliver("zahnrad", 5)).toBe(1); stepProgress(s); expect(g.prog.done).toContain("s2b"); const again = decode(encode(s)).state; expect(again.prog.keep).toEqual(g.prog.keep);
  });
  it("schickt nach jedem Drittel ein Paket, aber jedes nur einmal", () => {
    const s = world("kampagne", false); s.g.prog.stage = 2; const n = STAGES[2].orders[0].items[0][1], has = () => s.g.player.inv.reduce((a, q) => a + (q?.n ?? 0), 0); s.deliver("gehaeuse", Math.ceil(n / 3)); stepProgress(s); const a = has(); expect(a).toBeGreaterThan(0); stepProgress(s); expect(has()).toBe(a); s.deliver("gehaeuse", Math.ceil(n / 3)); stepProgress(s); expect(has()).toBeGreaterThan(a); expect(s.g.prog.parcels!.s2a).toBe(2);
  });
  it("lässt im Algengarten wachsen, was man wählt", () => {
    const s = rich(world()), e = put(s, "algengarten", 0, 0); plug(s, e); must(s, { t: "set", id: e.id, key: "crop", v: "seegras" }); run(s, 20); expect(e.out!.seegras).toBeGreaterThan(8); expect(e.out!.leuchtalgen).toBeUndefined(); expect(exec(s, { t: "set", id: e.id, key: "crop", v: "toString" }).ok).toBe(false);
  });
});
