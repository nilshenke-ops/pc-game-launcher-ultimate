import { describe, expect, it } from "vitest"; import { readFileSync } from "node:fs"; import { Kit } from "../render/kit"; import { Pools } from "../render/pool";
describe("Zeichenlisten", () => {
  it("stellt alles vorn an, was einen Schatten ins Bild wirft, und verliert dabei nichts", () => {
    const p = new Pools(); p.ex = 100; p.ez = 0; p.shade = 50; const m = p.get("t", () => { const k = new Kit(false); k.box(0, 0, 0, 1, 1, 1, "keramik" as never); return k; }, false); const xs = [500, 90, 700, 120, 149, 151, 60, 900, 101, 300, 95]; p.begin();
    xs.forEach((x, i) => { const a = new Float32Array(16); a[12] = x; p.push(m, false, a, null, null, x); expect(m.hi.m[m.hi.last * 16 + 12]).toBe(x); void i; }); p.end(); const l = m.hi; expect(l.n).toBe(xs.length); const got = xs.map((_, i) => l.m[i * 16 + 12]); expect([...got].sort()).toEqual([...xs].sort()); expect(xs.map((_, i) => l.a[i * 4])).toEqual(got); expect(l.near).toBe(xs.filter((x) => Math.abs(x - 100) < 50).length); expect(got.slice(0, l.near).every((x) => Math.abs(x - 100) < 50)).toBe(true);
    const q = l.mesh as unknown as { onBeforeShadow(): void; onAfterShadow(): void; count: number }; q.onBeforeShadow(); expect(q.count).toBe(l.near); q.onAfterShadow(); expect(q.count).toBe(l.n); p.dispose();
  });
  it("baut nach einem Stufenwechsel nicht noch einmal neu: nur das aktuelle Bild zählt als verloren", () => expect(readFileSync(new URL("../game.ts", import.meta.url), "utf8")).toMatch(/if \(own !== this\.canvas\) return; e\.preventDefault\(\)/));
});
