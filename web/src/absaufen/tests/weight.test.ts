// The town must stay light enough for phones: an upper limit for what its houses, streets and figures weigh.
import { describe, expect, it } from "vitest";
import { FAR, proc, PROCS, softBox } from "../client/engine/kit";

const size = (name: string, hall: number) => { const g = proc(name, hall); return (g.index?.count ?? 0) / 3; };
const town = Object.keys(PROCS).filter((n) => /^(c_|ci_|l_|walker|buggy)/.test(n));
describe("Gewicht der Stadt", () => {
  it("kein Teil ist zu schwer, aus der Ferne bleibt wenig übrig", () => {
    expect(town.filter((n) => size(n, 0) > 70_000)).toEqual([]);
    expect(town.reduce((q, n) => q + size(n, FAR), 0)).toBeLessThan(300_000);
  }, 60_000);
  it("kleine Kanten brauchen wenige Dreiecke, große bleiben rund", () => {
    const n = (r: number) => softBox(1, 1, 1, r).index!.count / 3;
    expect(n(0.03)).toBeLessThan(100); expect(n(0.2)).toBeGreaterThan(200);
  });
});
