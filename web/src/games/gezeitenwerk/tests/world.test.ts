import { describe, expect, it } from "vitest";
import { cellHeights, regionAt, spillLevels, Terrain } from "../world/terrain";
import { sites } from "../world/sites";

describe("Welt", () => {
  const s = sites(), t = new Terrain(Terrain.generate(s.pads));
  it("setzt alle Orte und Rohstoffe auf ebenen Grund", () => {
    const n: Record<string, number> = {}; for (const x of s.nodes) n[x.item] = (n[x.item] ?? 0) + 1;
    for (const i of ["rosterz", "gruenspat", "muschelkalk", "quarzsand", "schwarztorf", "salzkristall", "mondsilbererz", "sole", "schieferoel", "glutgas"]) expect(n[i], i).toBeGreaterThanOrEqual(4);
    expect(s.bottles.length).toBe(60); expect(s.wrecks.length).toBe(24); expect(s.pages.length).toBe(30); expect(s.ruins.length).toBe(7); expect(s.views.length).toBe(12);
    expect(s.nodes.filter((x) => t.slope(x.x, x.z, 4) > 0.15).map((x) => `${x.item} ${x.x},${x.z} ${t.slope(x.x, x.z, 4)}`)).toEqual([]);
  });
  it("hat den verlangten Höhenbereich und alle Regionen", () => {
    let lo = 1e9, hi = -1e9; for (const v of t.h) { if (v < lo) lo = v; if (v > hi) hi = v; }
    expect(lo).toBeGreaterThan(-85); expect(lo).toBeLessThan(-65); expect(hi).toBeGreaterThan(170); expect(hi).toBeLessThan(240);
    const seen = new Set<number>(); for (let x = -1300; x < 1300; x += 50) for (let z = -1300; z < 1300; z += 50) seen.add(regionAt(x, z)); expect(seen.size).toBe(7);
  });
  it("kennt Becken: Wasser kommt nur über den Rand", () => {
    const g = cellHeights(t), sp = spillLevels(g, null);
    let pools = 0, bad = 0; for (let i = 0; i < g.length; i++) { if (sp[i] < g[i] - 1e-3) bad++; if (sp[i] > g[i] + 0.3 && sp[i] < 7) pools++; }
    expect(bad).toBe(0); expect(pools).toBeGreaterThan(100);
  });
});
