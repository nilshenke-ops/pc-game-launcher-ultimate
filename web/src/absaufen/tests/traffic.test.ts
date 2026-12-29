// The traffic of the town: nobody walks or drives through a wall, and nothing new stands in front of what one needs.
import { describe, expect, it } from "vitest";
import { boardOf, CITY_HOUSES, SOLIDS, STREET } from "../shared/city";
import { HIDES } from "../shared/errands";
import { CART, cartAt, cartHits, CARTS, moverAt, WALKS } from "../shared/traffic";
import { harbourLevel } from "../shared/level";

const level = harbourLevel();
const blocked = (x: number, z: number, r: number) => level.walls.filter((b) => b.y0 < 1.2 && b.y1 > 0.3 && !(b as { off?: boolean }).off && x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1);
describe("Verkehr in der Stadt", () => {
  it("Wagen fahren nie durch etwas Festes", () => {
    const bad = new Set<string>();
    for (let t = 0; t < 60; t += 0.2) for (let i = 0; i < CARTS.length; i++) { const c = cartAt(i, t); for (const b of blocked(c.x, c.z, CART.half)) bad.add(`${c.x.toFixed(1)},${c.z.toFixed(1)} ${JSON.stringify(b)}`); }
    expect([...bad].slice(0, 12)).toEqual([]);
  });
  it("Spaziergänger gehen nie durch etwas Festes", () => {
    const bad = new Set<string>();
    WALKS.forEach((w, i) => { for (let t = 0; t < 120; t += 0.25) { const c = moverAt(w, t, w.offset); for (const b of blocked(c.x, c.z, 0.25)) bad.add(`${i}: ${b.x0},${b.x1},${b.z0},${b.z1}`); } });
    expect([...bad]).toEqual([]);
  });
  it("Bretter, Türen und Fundstellen bleiben frei", () => {
    const near = (x: number, z: number, d: number) => STREET.filter((s) => Math.hypot(s[1] - x, s[2] - z) < d).map((s) => `${s[0]} ${s[1]},${s[2]}`);
    const bad: string[] = [];
    for (const h of CITY_HOUSES) { const b = boardOf(h); bad.push(...near(b.x, b.z, 1.3).map((s) => `${h.id} Brett: ${s}`), ...near((h.x0 + h.x1) / 2, h.z1 + 1, 1.8).map((s) => `${h.id} Tür: ${s}`)); }
    HIDES.forEach((h, i) => bad.push(...near(h.x, h.z, 1.1).map((s) => `Fund ${i}: ${s}`)));
    expect(bad).toEqual([]); expect(SOLIDS.length).toBeGreaterThan(STREET.length);
  });
  it("wer im Weg steht, hüpft zur Seite, sonst passiert nichts", () => {
    const c = cartAt(0, 10), to = cartHits(10, c.x, c.z, 0.35)!; expect(Math.hypot(to.x, to.z)).toBeCloseTo(1, 5);
    expect(cartHits(10, 0, 0, 0.35)).toBeNull();
  });
});
