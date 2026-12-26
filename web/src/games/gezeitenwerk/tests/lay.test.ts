import { describe, expect, it } from "vitest";
import { BUILD } from "../data/buildings";
import { ITEM_INDEX } from "../data/items";
import { capture, exec, type End } from "../sim/commands";
import { joints, route, strand } from "../sim/lay";
import { portAt } from "../sim/geom";
import { History } from "../build/history";
import { decode, encode } from "../save/codec";
import { end, line, must, now, put, rich, run, world } from "./kit";
const E = (x: number, z: number, a = 0, y = 10.5): End => ({ x, y, z, a });
describe("laying lines", () => {
  it("builds every shape without gaps and carries goods to the end", () => {
    const s = rich(world()), A = put(s, "kiste", 0, 0), n = s.ents.size; let k = 0;
    for (const [shape, x, z, rot] of [["gerade", 0, 70, 0], ["winkel", 14, 30, 90], ["winkel", 9, 22, 0], ["winkel", -14, 30, 270]] as const) {
      const X = 200 * ++k, a = put(s, "kiste", X, 0), b = put(s, "kiste", X + x, z, rot), pts = route(s, BUILD.band2, end(a, 1, 0), end(b, 0, 1), shape), r = must(s, { t: "chain", def: "band2", pts }); expect(r.ids!.length).toBe(pts.length - 1);
      a.inv = { blech: 20 }; run(s, 60); expect(b.inv?.blech, `${shape} ${x} ${z}`).toBe(20);
    } expect(s.ents.size).toBeGreaterThan(n + 8); void A;
  });
  it("keeps a straight line straight and cuts long ways into buildable pieces", () => {
    const s = rich(world()), a = put(s, "kiste", 0, 0), pts = route(s, BUILD.band1, end(a, 1, 0), E(3, 130), "gerade"); expect(pts.length).toBeGreaterThan(2); for (const p of pts) expect(Math.abs(p.x)).toBeLessThan(0.01); must(s, { t: "chain", def: "band1", pts });
    const free = route(s, BUILD.band1, E(50, 0), E(60, 20), "winkel"); expect(free.length).toBe(4); expect(free[3].a % 360).toBeCloseTo(90);
  });
  it("leads pipes along the ground", () => { const s = rich(world()), pts = route(s, BUILD.rohr1, E(0, 0, 0, 13), E(0, 40, 0, 13), "boden"); expect(pts.length).toBe(8); for (const p of pts.slice(1, -1)) expect(p.y).toBeCloseTo(10.25); must(s, { t: "chain", def: "rohr1", pts }); });
  it("costs nothing when a piece does not fit", () => { const s = rich(world()), n = s.ents.size; expect(exec(s, { t: "chain", def: "band1", pts: [E(0, 0), E(0, 10), E(0.5, 10.5, 180)] }).ok).toBe(false); expect(s.ents.size).toBe(n); });
});
describe("junctions in a line", () => {
  for (const kind of ["belt", "lift"] as const) it(`splits a running ${kind} without losing goods and can be undone`, () => {
    const s = rich(world()), h = new History(() => s), a = put(s, "kiste", 0, 0); let e;
    if (kind === "belt") e = line(s, "band1", a, 1, put(s, "kiste", 0, 30), 0); else { const p = portAt(a, 1); e = s.ents.get(must(s, { t: "line", def: "lift1", a: end(a, 1, 0), b: { x: p.x, y: p.y + 12, z: p.z + 2, a: 0 } }).id!)!; }
    a.inv = { blech: 10 }; run(s, 9); const iron = ITEM_INDEX.blech, all = () => [...s.ents.values()].reduce((n, q) => n + (q.it?.filter((i) => i === iron).length ?? 0) + (q.buf?.filter((i) => i === iron).length ?? 0) + (q.inv?.blech ?? 0), 0) + s.g.player.inv.reduce((n, q) => n + (q?.i === "blech" ? q.n : 0), 0); expect(all()).toBe(10); const id = e.id, mid = e.len! / 2;
    const r = now((q) => h.split(id, "teiler", mid, q)); expect(r.ok, r.why).toBe(true); expect(s.ents.has(id)).toBe(false); expect(all()).toBe(10); const j = s.ents.get(r.id!)!; expect(j.links![0]).toBeTruthy(); expect(j.links![2]).toBeTruthy(); expect(j.links![1]).toBeFalsy();
    if (kind === "lift") { const q = put(s, "kiste", j.x + 8, j.z, 90, { y: 9.5 }); void q; } run(s, 40); expect(all()).toBe(10);
    const n = s.ents.size; expect(now((q) => h.undo(q)).ok).toBe(true); expect(s.ents.size).toBe(n - 2); const back = a.links![1]; expect(back && BUILD[s.ents.get(back[0])!.def].kind).toBe(kind); expect(now((q) => h.redo(q)).ok).toBe(true); expect(s.ents.size).toBe(n);
  });
  it("refuses places too close to the end", () => { const s = rich(world()), e = line(s, "band1", put(s, "kiste", 0, 0), 1, put(s, "kiste", 0, 30), 0); expect(exec(s, { t: "split", id: e.id, def: "teiler", s: 1.8 }).why).toBe("short"); expect(exec(s, { t: "split", id: e.id, def: "kiste", s: 9 }).ok).toBe(false); });
});
describe("whole lines", () => {
  it("upgrades everything that hangs together and takes it back", () => {
    const s = rich(world()), h = new History(() => s), a = put(s, "kiste", 0, 0), b = put(s, "kiste", 20, 80, 90), r = must(s, { t: "chain", def: "band1", pts: route(s, BUILD.band1, end(a, 1, 0), end(b, 0, 1), "winkel") }), other = line(s, "band1", put(s, "kiste", 80, 0), 1, put(s, "kiste", 80, 20), 0);
    const l = strand(s, r.ids![0]).map((e) => e.id); expect(l.sort()).toEqual([...r.ids!].sort()); expect(now((q) => h.upgrade(l, "band3", q)).ok).toBe(true); for (const id of l) expect(s.ents.get(id)!.def).toBe("band3"); expect(other.def).toBe("band1"); expect(now((q) => h.undo(q)).ok).toBe(true); for (const id of l) expect(s.ents.get(id)!.def).toBe("band1"); expect(now((q) => h.redo(q)).ok).toBe(true); expect(s.ents.get(l[0])!.def).toBe("band3");
  });
});
describe("blueprints find their neighbours", () => {
  it("connects belts, pipes and cables, and only where the direction fits", () => {
    const s = rich(world()), k = put(s, "kiste", 0, 0), t = put(s, "tank", 10, 0), m = put(s, "mast1", 5, 5); line(s, "band1", k, 1, put(s, "kiste", 0, 12), 0); const bp = capture(s, [k.id, t.id, m.id], "x")!;
    const at = { x: 100, y: 9.5, z: 0, rot: 0 }, src = put(s, "kiste", 95, -11, 0), sink = put(s, "tank", 105, 11), pole = put(s, "mast1", 112, 20); const l = joints(s, bp, at); expect(l.map((j) => j.t).sort()).toEqual(["line", "line", "wire"]);
    const n = s.g.wires.length, r = must(s, { t: "paste", bp, ...at, join: true }); expect(r.ids!.length).toBe(5); expect(s.g.wires.length).toBe(n + 1); expect(s.g.wires[n].b).toBe(pole.id); const kn = s.ents.get(r.ids![0])!; expect(src.links![1]).toBeTruthy(); expect(kn.links![0]).toBeTruthy(); expect(kn.links![1]).toBeFalsy(); expect(sink.links![0]).toBeTruthy();
    src.inv = { blech: 5 }; run(s, 25); expect(kn.inv?.blech).toBe(5); expect(must(s, { t: "paste", bp, x: 300, y: 9.5, z: 0, rot: 90 }).ids!.length).toBe(3);
  });
});
describe("gauges", () => {
  it("count what a belt carries per minute", () => {
    const s = rich(world()), a = put(s, "kiste", 0, 0), e = line(s, "band1", a, 1, put(s, "kiste", 0, 30), 0); a.inv = { blech: 400 }; const g = put(s, "pegelmesser", 1, 15, 90, { y: 10.5 }); run(s, 60); expect(s.gauges.get(g.id)!.line).toBe(e); const q = s.gauge(g.id); expect(q.max).toBe(60); expect(q.rate).toBeGreaterThan(55); expect(q.rate).toBeLessThanOrEqual(62);
    expect(exec(s, { t: "build", def: "pegelmesser", x: 40, y: 10.5, z: 40, rot: 0 }).why).toBe("needline"); must(s, { t: "remove", id: e.id }); run(s, 1); expect(s.gauges.get(g.id)!.line).toBe(null);
  });
  it("old saves get what finished orders bring today", () => { const s = world("kampagne", false); s.g.prog.stage = 3; s.g.prog.unlocked = []; const l = decode(encode(s)).state.prog.unlocked; expect(l).toContain("pegelmesser"); expect(l).toContain("mischer"); expect(l).not.toContain("bohr2"); });
});
