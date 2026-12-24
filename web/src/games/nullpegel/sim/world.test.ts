import { describe, expect, it } from "vitest";
import { Kit } from "./build";
import { MOVE } from "./data";
import { Game, emptyInput } from "./game";
import { MAPS, World } from "./map";
import type { Cell, MapDef } from "./map";

/** Test house on a flat field: 10 × 10 m, two storeys, door to the south, window to the east, stairs inside, thatched roof. */
function field(kit: Kit, deep: [number, number, number, number] | null = null): MapDef {
  const base = MAPS.siel(), w = 40, d = 40, cells: Cell[] = Array.from({ length: w * d }, (_, i) => { const x = i % w, z = Math.floor(i / w); return x < 1 || z < 1 || x > 38 || z > 38 ? { top: 6, mat: "concrete", ch: "#" } : deep && x >= deep[0] && z >= deep[1] && x < deep[2] && z < deep[3] ? { top: -2.4, mat: "concrete", ch: "~" } : { top: 0, mat: "concrete", ch: "." }; });
  return { ...base, w, d, cells, solids: kit.s, ladders: [], flood: [], parts: undefined, loose: [], spawns: [base.spawns[0].map((_, i) => ({ x: 4.5 + i * 2, z: 3.5 })), base.spawns[1].map((_, i) => ({ x: 4.5 + i * 2, z: 36.5 }))] };
}
const houseKit = () => new Kit()
  .wall(10, 10, 20, 10, 0, 6, "brick", "brick").wall(10, 20, 20, 20, 0, 6, "brick", "brick", [[14, 16, 0, 2.2]]).wall(10, 10, 10, 20, 0, 6, "brick", "brick").wall(20, 10, 20, 20, 0, 6, "brick", "brick", [[14, 16, 4, 5.2]])
  .box(10, 10, 18, 20, 2.75, 3, "wood", "planks").box(18, 17, 20, 20, 2.75, 3, "wood", "planks").box(18, 10, 20, 11, 2.75, 3, "wood", "planks").ramp(18, 11, 20, 17, "z", 0, 3, "wood", "stairs").gable(10, 10, 20, 20, 6, 3, "x", "wood", "thatch");
const T = 1 / 64;
/** A game on the test field with one lonely player under control. */
function solo(m: MapDef) { const g = new Game({ mode: "match", seed: 3, humans: 0 }); g.world = new World(m); const p = g.players[0]; for (const q of g.players) if (q !== p) q.alive = false; g.phase = "live"; return { g, p, run: (s: number, inp: Partial<ReturnType<typeof emptyInput>>) => { for (let i = 0; i < s / T; i++) { p.input = { ...emptyInput(), ...inp }; g["move"](p, T); } } }; }

describe("nullpegel world of solids", () => {
  const m = field(houseKit()), w = new World(m);
  it("rays meet walls, ceilings, slopes and pass through doors and windows", () => {
    expect(w.trace(15, 1, 30, 0, 0, -1, 40).dist).toBeCloseTo(30 - 10.15, 2); // in through the door, stopped by the far wall
    expect(w.trace(12, 1, 30, 0, 0, -1, 40)).toMatchObject({ mat: "brick", normal: [0, 0, 1] }); expect(w.trace(12, 1, 30, 0, 0, -1, 40).dist).toBeCloseTo(9.85, 2);
    expect(w.trace(14, 1, 15, 0, 1, 0, 9).dist).toBeCloseTo(1.75, 3); expect(w.trace(14, 5, 15, 0, -1, 0, 9).dist).toBeCloseTo(2, 3);
    expect(w.trace(30, 4.5, 15, -1, 0, 0, 40).dist).toBeCloseTo(19.85, 2); expect(w.trace(30, 3.5, 15, -1, 0, 0, 40).dist).toBeCloseTo(9.85, 2);
    const r = w.trace(15, 20, 12, 0, -1, 0, 30); expect(r.dist).toBeCloseTo(20 - (6 + 3 * (12 - 9.55) / 5.45), 2); expect(r.normal[1]).toBeGreaterThan(0.8); expect(r.normal[2]).toBeLessThan(0);
    const s = w.trace(19, 1.5, 11.5, 0, 0, 1, 9); expect(s.dist).toBeCloseTo(2.5, 2); expect(s.normal[2]).toBeLessThan(0); // slope of the stairs
  });
  it("the storeys are told apart: floor, ceiling, material", () => {
    expect(w.top(14, 15, 1)).toBe(0); expect(w.top(14, 15, 4)).toBe(3); expect(w.matAt(14, 15, 3)).toBe("wood"); expect(w.matAt(14, 15, 0)).toBe("concrete"); expect(w.ceiling(14, 15, 0.3, 1.5)).toBe(2.75); expect(w.nav.of(14, 15)).toHaveLength(2);
    expect(w.room(14, 15, 0.3, 0, MOVE.height)).toBe(true); expect(w.room(14, 15, 0.3, 1.2, MOVE.height)).toBe(false);
  });
  it("bots find the way upstairs through the door", () => {
    const p = w.nav.path(4.5, 30.5, 0, 14.5, 13.5, 3)!; expect(p[p.length - 1].y).toBe(3); expect(p.some((q) => Math.abs(q.x - 15) <= 1 && Math.abs(q.z - 20) <= 1)).toBe(true); expect(p.some((q) => q.x > 18 && q.y > 0.9 && q.y < 2.1)).toBe(true); expect(p.every((q) => q.how === "walk")).toBe(true);
  });
  it("walks up the stairs, stops at walls and hits the head on the ceiling", () => {
    const { p, run } = solo(m); p.x = 19; p.z = 10.6; p.y = 0; p.vx = p.vy = p.vz = 0; run(2.5, { fwd: 1, yaw: Math.PI }); expect(p.y).toBeCloseTo(3, 1); expect(p.z).toBeGreaterThan(17); expect(p.z).toBeLessThan(19.86 - MOVE.radius + 0.02);
    p.x = 13; p.z = 14; p.y = 0; p.vy = 0; let top = 0; for (let i = 0; i < 64; i++) { run(T, { jump: i < 3 }); top = Math.max(top, p.y); } expect(top).toBeGreaterThan(0.5); expect(top + p.height).toBeLessThanOrEqual(2.751); expect(p.y).toBeCloseTo(0, 2);
  });
  it("smoke fills a room, leaves by the door and does not come through floor and walls", () => {
    const s = new World(m), c = s.fillSmoke(14, 0, 14, 4.2, 7); expect(c.length).toBeGreaterThan(120); expect(s.smokeAt(14, 1, 14)).toBe(true); expect(s.smokeAt(11.5, 1, 11.5)).toBe(true); expect(s.smokeAt(14, 1, 8.5)).toBe(false); expect(s.smokeAt(8.5, 1, 14)).toBe(false); expect(s.smokeAt(12, 4, 13)).toBe(false);
    const d = new World(m); d.fillSmoke(15, 0, 18.5, 4.2, 8); expect(d.smokeAt(15, 1, 21)).toBe(true); expect(d.smokeAt(12, 1, 21.5)).toBe(d.smokeAt(17, 1, 21.5)); d.clearSmoke(c, 8); expect(d.los(14, 1.5, 12, 14, 1.5, 16)).toBe(true);
  });
  it("bridges carry and hide the way below", () => {
    const k = new Kit().box(10, 18, 30, 22, -0.3, 0, "concrete", "concrete").ramp(16, 13, 24, 18, "z", 0, -2.4, "concrete", "stairs", -2.6).ramp(16, 22, 24, 27, "z", -2.4, 0, "concrete", "stairs", -2.6), b = field(k, [16, 13, 24, 27]), v = new World(b);
    expect(v.nav.of(20, 20)).toHaveLength(2); expect(v.top(20, 20, 1)).toBe(0); expect(v.top(20, 20, -0.5)).toBe(-2.4); expect(v.los(20, 1.6, 20, 20, -1, 20)).toBe(false);
    const under = v.nav.path(20.5, 10.5, 0, 20.5, 20.5, -2.4)!; expect(under[under.length - 1].y).toBe(-2.4); const over = v.nav.path(12.5, 20.5, 0, 28.5, 20.5, 0)!; expect(over.every((q) => q.y === 0)).toBe(true);
    const { p, run } = solo(b); p.x = 20; p.z = 12; p.y = 0; p.vx = p.vy = p.vz = 0; run(1.6, { fwd: 1, yaw: Math.PI }); expect(p.y).toBeLessThan(-2.2); expect(p.z).toBeGreaterThan(18);
  });
  it("barriers hold only what they are meant for", () => {
    const v = new World(field(new Kit().bar(10, 10, 12, 12, 0, 3, "body").bar(20, 10, 22, 12, 0, 3, "nade").rail(28, 10, 32, 10, 0)));
    expect(v.touches(11, 1, 11)).toBe(false); expect(v.obstacle(11, 11, 0.3, 0, 1.8)).toBe(3); expect(v.touches(21, 1, 11)).toBe(true); expect(v.obstacle(21, 11, 0.3, 0, 1.8)).toBe(0); expect(v.trace(30, 0.5, 8, 0, 0, 1, 6).mat).toBeNull(); expect(v.obstacle(30, 10, 0.3, 0, 1.8)).toBeCloseTo(1.02);
  });
  it("no ray slips through a wall seam (5000 random rays inside the house)", () => {
    const k = field(new Kit().wall(10, 10, 20, 10, 0, 6, "brick", "").wall(10, 20, 20, 20, 0, 6, "brick", "").wall(10, 10, 10, 20, 0, 6, "brick", "").wall(20, 10, 20, 20, 0, 6, "brick", "").box(10, 10, 20, 20, 6, 6.3, "wood", "")), v = new World(k); let r = 5; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5000; i++) { const a = rnd() * 6.283, u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u), x = 10.3 + rnd() * 9.4, z = 10.3 + rnd() * 9.4, h = v.trace(x, 0.1 + rnd() * 5.8, z, Math.cos(a) * q, u, Math.sin(a) * q, 60); expect(h.dist).toBeLessThan(18); }
  });
});
