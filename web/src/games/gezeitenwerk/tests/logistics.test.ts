// Tank carts and tank barges, timetables and gates by the tide, the switching bell, drawn routes.
import { describe, expect, it } from "vitest";
import { capture, exec } from "../sim/commands";
import { reading, tideIs } from "../sim/rules";
import type { Sim } from "../sim/sim";
import { checkWay, defOf, thinWay } from "../sim/transport";
import type { TideRule } from "../sim/types";
import { decode, decodeBlueprint, encode, encodeBlueprint } from "../save/codec";
import { end, line, must, plug, put, rich, run, world } from "./kit";
/** turns the clock until the water is as wished */
const until = (s: Sim, w: TideRule) => { for (let i = 0; i < 2000 && !tideIs(s, w); i++) { s.g.tick += 200; run(s, 0.05); } expect(tideIs(s, w), w).toBe(true); };
const loop = [0, 9, 40, 12, 80, 9, 80, 25, 40, 30, 0, 25, 0, 9];
const pair = (def = "wagenstation") => { const s = rich(world()), a = put(s, def, 0, 0), b = put(s, def, 80, 0); plug(s, a, b); return { s, a, b }; };

describe("Flüssiges unterwegs", () => {
  it("bringt der Tankwagen Sole durch Rohre von Tank zu Tank und nimmt keine Kisten mit", () => {
    const { s, a, b } = pair(), t = put(s, "tank", 0, -24, 0), u = put(s, "tank", 83, 34, 0); a.inv = { draht: 500 }; t.fl = "sole"; t.fa = 1500; s.pipeDirty = true;
    const pi = 2, po = 3; line(s, "rohr1", t, 1, a, pi); must(s, { t: "line", def: "rohr1", a: end(b, po, 0), b: end(u, 0, 1) });
    const w = must(s, { t: "buyVehicle", at: a.id, kind: "tankwagen" }).id!, v = s.g.vehicles.find((q) => q.id === w)!; expect(v.kind).toBe("wagen"); expect(defOf(v).id).toBe("tankwagen");
    must(s, { t: "vehicle", id: w, v: { path: loop, stops: [{ ent: a.id, mode: "laden", wait: 8 }, { ent: b.id, mode: "entladen", wait: 8 }], on: true } }); run(s, 700); s.flushPipes();
    expect(u.fl).toBe("sole"); expect(u.fa!).toBeGreaterThan(300); expect(a.inv.draht).toBe(500); expect(b.inv?.draht ?? 0).toBe(0);
  });
  it("kauft ohne Angabe weiter den Wattwagen", () => { const { s, a } = pair(); const id = must(s, { t: "buyVehicle", at: a.id }).id, v = s.g.vehicles.find((q) => q.id === id)!; expect(defOf(v).id).toBe("wagen"); expect(v.tank).toBeUndefined(); });
});
describe("Tidenfahrplan", () => {
  it("lässt einen Wagen nur beim gewählten Wasserstand abfahren", () => {
    const { s, a, b } = pair(); a.inv = { draht: 400 }; until(s, "ebbe"); const w = must(s, { t: "buyVehicle", at: a.id }).id!, v = s.g.vehicles.find((q) => q.id === w)!;
    must(s, { t: "vehicle", id: w, v: { path: loop, stops: [{ ent: a.id, mode: "laden", wait: 3, tide: "flut" }, { ent: b.id, mode: "entladen", wait: 3 }], on: true } });
    run(s, 60); expect(v.state).toBe("tide"); expect(b.inv?.draht ?? 0).toBe(0); until(s, "flut"); run(s, 25); expect(v.state).not.toBe("tide"); expect(b.inv?.draht ?? 0).toBeGreaterThan(0);
  });
  it("öffnet und schließt ein Tor nach dem Wasser", () => {
    const s = rich(world()), g = put(s, "doppeltuer", 0, 0); must(s, { t: "set", id: g.id, key: "tide", v: "tief" }); until(s, "ebbe"); run(s, 1.5); expect(g.open).toBe(true); until(s, "flut"); run(s, 1.5); expect(g.open).toBe(false); must(s, { t: "set", id: g.id, key: "tide", v: "" }); expect(g.tide).toBeUndefined();
  });
});
describe("Schaltglocke", () => {
  const bell = () => { const s = rich(world()), k = put(s, "kiste", 0, 0), o = put(s, "torfkessel", 14, 0), b = put(s, "schaltglocke", 7, 8); must(s, { t: "set", id: b.id, key: "rule", v: { src: k.id, op: ">", val: 80, dst: o.id, act: "aus" } }); return { s, k, o, b }; };
  const fill = (s: Sim, k: ReturnType<typeof put>, f: number) => { for (let n = 0; n < 5000; n += 10) { k.inv = { blech: n }; if ((reading(s, k) ?? 0) >= f) return; } };
  it("schaltet den Kessel über 80 Prozent aus und darunter mit Abstand wieder ein", () => {
    const { s, k, o, b } = bell(); fill(s, k, 60); run(s, 2.5); expect(o.on).toBe(true); expect(b.st).toBe("wait"); fill(s, k, 84); run(s, 2.5); expect(o.on).toBe(false); expect(b.st).toBe("run"); fill(s, k, 77); run(s, 2.5); expect(o.on).toBe(false); fill(s, k, 60); run(s, 2.5); expect(o.on).toBe(true);
  });
  it("behält ihre Partner in Kopien, im Spielstand und nach dem Rückgängigmachen", () => {
    const { s, k, o, b } = bell(), bp = decodeBlueprint(encodeBlueprint(capture(s, [k.id, o.id, b.id], "Glocke")!))!; const ids = must(s, { t: "paste", bp, x: 60, y: 9.5, z: 0, rot: 90 }).ids!, l = ids.map((i) => s.ents.get(i)!), c = l.find((e) => e.def === "schaltglocke")!;
    expect(c.rule!.src).toBe(l.find((e) => e.def === "kiste")!.id); expect(c.rule!.dst).toBe(l.find((e) => e.def === "torfkessel")!.id); const { state } = decode(encode(s)), e = state.ents.find((q) => q.id === b.id)!; expect(e.rule).toMatchObject({ src: k.id, dst: o.id, val: 80, act: "aus" });
  });
  it("steht still, wenn ihr Ziel fehlt", () => { const { s, k, o, b } = bell(); fill(s, k, 90); must(s, { t: "remove", id: o.id }); run(s, 3); expect(b.st).toBe("idle"); });
});
describe("Wege zeichnen", () => {
  it("dünnt Aufzeichnungen aus, ohne die Form zu verlieren", () => { const p: number[] = []; for (let i = 0; i <= 200; i++) p.push(i * 0.5, i < 100 ? 0 : (i - 100) * 0.5); const q = thinWay(p); expect(q.length).toBeLessThan(16); expect(q.slice(0, 2)).toEqual([0, 0]); expect(q.slice(-2)).toEqual([100, 50]); });
  it("meldet versperrte Stellen und freie Wege", () => { const s = rich(world()), way = [0, 0, 60, 0, 60, 40, 0, 40]; expect(checkWay(s, way).every((q) => q.bad === 0)).toBe(true); put(s, "mischer", 30, 0); expect(checkWay(s, way).some((q) => q.bad === 2)).toBe(true); });
  it("fährt nach einer Änderung vom nächsten Punkt weiter", () => {
    const { s, a, b } = pair(); a.inv = { draht: 4000 }; const w = must(s, { t: "buyVehicle", at: a.id }).id!, v = s.g.vehicles.find((q) => q.id === w)!; must(s, { t: "vehicle", id: w, v: { path: loop, stops: [{ ent: a.id, mode: "laden", wait: 3 }, { ent: b.id, mode: "entladen", wait: 3 }], on: true } }); run(s, 12);
    const x = v.x, z = v.z; must(s, { t: "vehicle", id: w, v: { path: [0, 9, 40, 16, 80, 9, 80, 25, 40, 34, 0, 25, 0, 9] } }); run(s, 0.1); expect(Math.hypot(v.x - x, v.z - z)).toBeLessThan(9); run(s, 80); expect(b.inv?.draht ?? 0).toBeGreaterThan(300);
  });
  it("weist einen Weg aus weniger als zwei Punkten nicht als Absturz zurück", () => { const { s, a } = pair(); const w = must(s, { t: "buyVehicle", at: a.id }).id!; exec(s, { t: "vehicle", id: w, v: { path: [], on: true } }); expect(() => run(s, 3)).not.toThrow(); });
});
