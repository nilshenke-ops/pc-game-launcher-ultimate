import { describe, expect, it } from "vitest";
import { Game } from "./game";
import { THROW, TIMES } from "./data";
import { helpCode, mapHelps, readHelps, ThrowLog } from "./helps";
import { Intro, LESSONS } from "./intro";
import type { MapId } from "./map";

const maps: MapId[] = ["siel", "werft", "speicher", "plattform", "leuchtfeuer", "zeche", "winterhafen"];
describe("Kartenhilfen", () => {
  it.each(maps)("%s: jede Stelle führt mit dem echten Wurf ans Ziel", (map) => {
    const g = new Game({ mode: "train", map, seed: 3 }), me = g.players[0], l = mapHelps(g); expect(l.length).toBeGreaterThanOrEqual(5);
    for (const h of l) {
      me.x = me.px = h.x; me.z = me.pz = h.z; me.y = me.py = h.y; me.vx = me.vz = me.vy = 0; me.yaw = h.yaw; me.pitch = h.pitch; expect(g.world.room(h.x, h.z, 0.3, h.y, 1.8), h.id).toBe(true);
      me.nades = [h.kind]; me.slot = 4; me.input = { ...me.input, yaw: h.yaw, pitch: h.pitch }; g.throwNade(me, h.kind, h.power); let hit: { x: number; z: number } | null = null; g.events.length = 0;
      for (let i = 0; i < 64 * 6 && !hit; i++) { g.step(); for (const e of g.events) if (e.t === "pop") hit = e; g.events.length = 0; }
      expect(hit, h.id).toBeTruthy(); expect(Math.hypot(hit!.x - h.to.x, hit!.z - h.to.z), h.id).toBeLessThan(0.6);
    }
  });
  it("eigener Wurf wird mitgeschrieben, als Text weitergegeben und wieder gelesen", () => {
    const g = new Game({ mode: "train", map: "siel", seed: 3 }), me = g.players[0], log = new ThrowLog(g, me), run = () => { g.step(); log.step(); g.events.length = 0; };
    me.pitch = me.input.pitch = 0.3; me.slot = 4; me.nade = "spreng"; for (let i = 0; i < 80; i++) run(); me.input.fire = true; me.input.alt = true; for (let i = 0; i < 20; i++) run(); me.input.fire = me.input.alt = false; for (let i = 0; i < 64 * 5; i++) run();
    expect(log.last).toMatchObject({ map: "siel", kind: "spreng", power: THROW.mid, jump: false }); expect(log.ran).toBe(false);
    const h = { ...log.last!, id: "a", name: "Über das <Dach>", en: "x", own: true }, r = readHelps(helpCode([h]))!; expect(r).toHaveLength(1); expect(r[0].name).toBe("Über das Dach"); expect(r[0].x).toBeCloseTo(h.x, 1); expect(r[0].yaw).toBeCloseTo(h.yaw, 3); expect(r[0].power).toBe(THROW.mid);
    expect(readHelps("quatsch")).toBeNull(); expect(readHelps("NPH1-AAAA")).toBeNull(); expect(readHelps(helpCode([{ ...h, map: "xy" as never }]))).toEqual([]);
  });
});
describe("Einführung", () => {
  it("alle sieben Aufgaben lassen sich mit echten Eingaben lösen", () => {
    const g = new Game({ mode: "train", map: "siel", seed: 3, school: true }), me = g.players[0], l = new Intro(g, me), i = me.input, seen: string[] = [];
    const aim = (x: number, y: number, z: number) => { i.yaw = Math.atan2(-(x - me.x), -(z - me.z)); i.pitch = Math.atan2(y - me.eye, Math.hypot(x - me.x, z - me.z)); };
    for (let n = 0; n < 64 * 150 && !l.done; n++) {
      if (l.face) { i.yaw = l.face.yaw; i.pitch = l.face.pitch; l.face = null; } i.fwd = i.right = 0; i.fire = i.use = false; const id = l.id, foe = g.players.find((p) => p.dummy), ph = n % 80; if (seen[seen.length - 1] !== id) seen.push(id);
      if (l.solved < 0) {
        if (id === "walk" && l.goal) { aim(l.goal.x, me.eye, l.goal.z); i.fwd = 1; }
        if (id === "stop" && foe) { aim(foe.x, foe.y + 1.3, foe.z); const way = (n / 80 | 0) % 2 ? 1 : -1; if (ph < 30) i.right = way; else if (ph < 35) i.right = -way; else i.fire = ph > 38 && ph < 42; }
        if (id === "recoil" && foe) { aim(foe.x, foe.y + 1.3, foe.z); i.yaw += me.punchY * -2 * 0; i.pitch -= me.punchP * 2 * Math.PI / 180; i.yaw += me.punchY * 2 * Math.PI / 180; i.fire = n % 200 < 110; }
        if (id === "nade" && l.help) { const h = l.help, d = Math.hypot(h.x - me.x, h.z - me.z); if (d > 0.15) { aim(h.x, me.eye, h.z); i.fwd = Math.min(1, d); } else { i.yaw = h.yaw; i.pitch = h.pitch; i.fire = h.power === THROW.far && ph < 40; i.alt = h.power === THROW.short && ph < 40; if (h.power === THROW.mid) i.fire = i.alt = ph < 40; } }
        if (id === "money") { expect(g.buy(me, "lotse")).toBe(true); expect(me.money).toBeLessThan(4600); g.buy(me, "vest"); }
        if (id === "plant" && l.goal) { const d = Math.hypot(l.goal.x - me.x, l.goal.z - me.z); aim(l.goal.x, me.eye, l.goal.z); if (d > 1) i.fwd = 1; else i.use = true; }
        if (id === "defuse") { aim(g.res.x, g.res.y + 0.15, g.res.z); if (Math.hypot(g.res.x - me.x, g.res.z - me.z) > 1.1) i.fwd = 1; else i.use = true; }
      }
      g.step(); l.step(); g.events.length = 0;
    }
    expect(seen).toEqual(LESSONS); expect(l.done).toBe(true); expect(l.skipped).toBe(0); void TIMES;
  });
});
