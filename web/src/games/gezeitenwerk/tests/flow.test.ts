// The stream of the factory: columns, what is short, and where it really sticks.
import { describe, expect, it } from "vitest";
import { exec } from "../sim/commands";
import { choke, flowOf, groupsOf, netName, peak, strain, worst } from "../sim/flow";
import { decode, encode } from "../save/codec";
import { line, must, plug, put, rich, run, world } from "./kit";
const shop = () => { const s = rich(world()); const a = put(s, "ofen", 0, 0), b = put(s, "presse", 0, 30), c = put(s, "presse", 30, 30); must(s, { t: "set", id: a.id, key: "rec", v: "rosteisen" }); must(s, { t: "set", id: b.id, key: "rec", v: "stab" }); must(s, { t: "set", id: c.id, key: "rec", v: "niete" }); const m = plug(s, a, b, c); return { s, a, b, c, m }; };
describe("flow", () => {
  it("puts ore on the left and finished goods on the right", () => { const { s } = shop(), f = flowOf(s), col = (id: string) => f.goods.find((o) => o.id === id)!.col; expect(col("rosterz")).toBe(0); expect(col("rosterz")).toBeLessThan(col("rosteisen")); expect(col("rosteisen")).toBeLessThan(col("stab")); expect(col("stab")).toBeLessThan(col("niete")); const spots = [...f.groups, ...f.goods].map((o) => `${o.col}/${o.row}`); expect(new Set(spots).size).toBe(spots.length); });
  it("follows a missing part up to its real cause", () => { const { s, a } = shop(); run(s, 2); const c = choke(s, "stab"); expect(c.trail).toEqual(["stab", "rosteisen", "rosterz"]); expect(c.why).toBe("none"); expect(c.item).toBe("rosterz"); expect(c.ents).toContain(a); expect(worst(s)).not.toBeNull(); });
  it("names the stopped machine, not the one that waits for it", () => { const { s, a, c } = shop(); must(s, { t: "set", id: a.id, key: "on", v: false }); run(s, 2); expect(c.st).toBe("wait"); const w = choke(s, "stab"); expect(w.why).toBe("off"); expect(w.ents).toEqual([a]); });
  it("sees goods that are made but do not arrive", () => { const { s, a } = shop(); a.inp = { rosterz: 0 }; a.out = { rosteisen: 9999 }; a.st = "full"; for (const e of s.ents.values()) if (e !== a && e.rec) e.st = "wait"; expect(choke(s, "rosteisen")).toMatchObject({ why: "way", ents: [a] }); });
  it("says that there are too few machines when all of them run", () => { const { s, a } = shop(); a.st = "run"; for (const e of s.ents.values()) if (e !== a && e.rec) e.st = "wait"; expect(choke(s, "rosteisen")).toMatchObject({ why: "slow", ents: [a] }); });
  it("survives goods that feed back into themselves", () => { const s = rich(world()); const f = flowOf(s); expect(f).toMatchObject({ groups: [], goods: [], rows: 0 }); expect(worst(s)).toBeNull(); expect(groupsOf(s)).toEqual([]); });
  it("remembers one hour and averages over the chosen time", () => { const s = world(); for (let i = 0; i < 400; i++) { s.make("blech", i < 394 ? 0 : 10); s.g.tick = i * 200 + 199; s.step(); } expect(s.hist.length).toBe(360); expect(s.rate("blech", "made", 6)).toBeCloseTo(60); expect(s.rate("blech", "made", 60)).toBeCloseTo(6); expect(s.rate("blech", "made", 360)).toBeCloseTo(1); });
});
describe("grids", () => {
  it("keep their name in a save and when machines join", async () => { const { s, a, m } = shop(); run(s, 0.2); must(s, { t: "set", id: a.id, key: "net", v: "  Hafen " }); expect(netName(s.netOf(m)!)).toBe("Hafen"); const n = put(s, "mast1", 10, 10); s.g.wires.push({ id: s.g.next++, a: m.id, ap: 0, b: n.id, bp: 0 }); s.powerDirty = true; run(s, 0.2); expect(netName(s.netOf(n)!)).toBe("Hafen"); const r = decode(encode(s)); expect(r.state.ents.find((e) => e.id === a.id)!.net).toBe("Hafen"); must(s, { t: "set", id: a.id, key: "net", v: "" }); expect(netName(s.netOf(m)!)).toBeUndefined(); });
  it("warn before the fuse blows", () => { const { s, a, b, c, m } = shop(); run(s, 0.2); const n = s.netOf(m)!; expect(strain({ ...n, demand: 5, cap: 10, fuse: false })).toBe("ok"); expect(strain({ ...n, demand: 9.5, cap: 10, fuse: false })).toBe("near"); expect(strain({ ...n, demand: 11, cap: 10, fuse: false })).toBe("over"); expect(strain({ ...n, demand: 11, cap: 10, fuse: true })).toBe("ok"); expect(peak(s, n)).toBeCloseTo([a, b, c].reduce((q, e) => q + s.recipeKw(e), 0)); });
  it("refuse a name where there is no grid", () => { const s = rich(world()), k = put(s, "kiste", 0, 0); run(s, 0.1); expect(exec(s, { t: "set", id: k.id, key: "net", v: "x" }).ok).toBe(false); });
});
void line;
