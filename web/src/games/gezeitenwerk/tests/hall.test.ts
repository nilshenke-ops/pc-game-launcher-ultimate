// The works hall: 24 pieces one can stand on, walk through and build machines under.
import { describe, expect, it } from "vitest";
import { BUILD } from "../data/buildings";
import { HALLS } from "../data/hall";
import { STAGES } from "../data/progress";
import { collide, floorAt, ray } from "../player/space";
import { buildingModel } from "../render/models";
import { exec } from "../sim/commands";
import { must, put, rich, world } from "./kit";
const G = 9.5;
/** walks along z through a piece; how far one gets */
const walk = (s: ReturnType<typeof world>, x: number, from: number, to: number) => { const p = { x, y: G, z: from }, d = Math.sign(to - from) * 0.08; for (let i = 0; i < 400 && Math.abs(to - p.z) > 0.1; i++) { p.z += d; collide(s, p, 0.34, 1.75, 0.55); p.y = floorAt(s, p.x, p.z, p.y + 0.55).y; } return p.z; };
describe("Werkhalle", () => {
  it("hat 24 Teile, jedes mit Modell und Freischaltung", () => { expect(HALLS.length).toBe(24); const free = new Set(STAGES.flatMap((s) => [...s.start, ...s.orders.flatMap((o) => o.unlock)])); for (const d of HALLS) { expect(free.has(d.id), d.id).toBe(true); expect(BUILD[d.id], d.id).toBeDefined(); for (const m of [0, 1, 2, 3]) { const g = buildingModel(d.id, m, true).build(); expect(g.index!.count, d.id).toBeGreaterThan(100); g.dispose(); const l = buildingModel(d.id, m, false).build(); expect(l.index!.count).toBeLessThan(6000); l.dispose(); } } });
  it("lässt unter Spanten und Torbögen durch, neben der Öffnung nicht", () => { const s = rich(world()); put(s, "spant16", 0, 0); put(s, "bogentor", 40, 0); put(s, "hallenwand", 80, 0); expect(walk(s, 0, -4, 4)).toBeGreaterThan(3.5); expect(walk(s, 40, -4, 4)).toBeGreaterThan(3.5); expect(walk(s, 37, -4, 4)).toBeLessThan(0); expect(walk(s, 80, -4, 4)).toBeLessThan(0); });
  it("nimmt Maschinen unter dem großen Spant auf, aber nicht im Pfosten", () => { const s = rich(world()); put(s, "spant16", 0, 0); expect(exec(s, { t: "build", def: "ofen", x: 0, y: G, z: 0, rot: 0 }).ok).toBe(true); expect(exec(s, { t: "build", def: "ofen", x: 7.6, y: G, z: 0, rot: 0 }).ok).toBe(false); });
  it("öffnet die Schiebetür nur in der Mitte", () => { const s = rich(world()), d = put(s, "doppeltuer", 0, 0); expect(walk(s, 0, -4, 4)).toBeLessThan(0); must(s, { t: "set", id: d.id, key: "open", v: true }); expect(walk(s, 0, -4, 4)).toBeGreaterThan(3.5); expect(walk(s, 1.6, -4, 4)).toBeLessThan(0); });
  it("trägt auf Balkon und Glasdach und hält am Geländer", () => { const s = rich(world()); put(s, "balkon", 0, 0, 0, { y: G + 4 }); put(s, "glasflach", 40, 0, 0, { y: G + 4 }); expect(floorAt(s, 0, 0, G + 6).y).toBeCloseTo(G + 4.4, 2); expect(floorAt(s, 40, 0, G + 6).y).toBeCloseTo(G + 4.5, 2); const p = { x: 0, y: G + 4.4, z: 0 }; for (let i = 0; i < 60; i++) { p.z += 0.08; collide(s, p, 0.34, 1.75, 0.55); } expect(p.z).toBeLessThan(1.4); });
  it("hängt Lampen nur unter etwas", () => { const s = rich(world()); expect(exec(s, { t: "build", def: "haengelampe", x: 0, y: G + 2, z: 0, rot: 0 }).why).toBe("needceiling"); put(s, "glasflach", 0, 0, 0, { y: G + 4 }); expect(exec(s, { t: "build", def: "haengelampe", x: 0, y: G + 2, z: 0, rot: 0 }).ok).toBe(true); });
  it("trifft schräge Dächer von oben und von unten", () => { const s = rich(world()); put(s, "glasdach", 0, 0, 0, { y: G + 4 }); const a = ray(s, 0, G + 14, 0, 0, -1, 0, 30)!, b = ray(s, 0, G + 1, 0, 0, 1, 0, 30)!; expect(a.ent?.def).toBe("glasdach"); expect(b.ent?.def).toBe("glasdach"); expect(Math.abs(a.y - b.y)).toBeLessThan(0.8); });
});
