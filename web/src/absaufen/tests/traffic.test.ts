// The traffic of the town: nobody walks or drives through a wall, and nothing new stands in front of what one needs.
import { newBody, stepBody } from "../shared/movement";
import { hasProc } from "../client/engine/kit";
import { describe, expect, it } from "vitest";
import { boardOf, CITY_DECOR, CITY_HOUSES, LANDMARKS, SOLIDS, STREET } from "../shared/city";
import { HIDES, PLACES } from "../shared/errands";
import { CART, cartAt, cartHits, CARTS, moverAt, onRoad, WALKS } from "../shared/traffic";
import { harbourLevel } from "../shared/level";

const level = harbourLevel();
const blocked = (x: number, z: number, r: number) => level.walls.filter((b) => b.y0 < 1.2 && b.y1 > 0.3 && !(b as { off?: boolean }).off && x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1);
describe("Verkehr in der Stadt", () => {
  it("Wagen fahren nie durch etwas Festes", () => {
    const bad = new Set<string>();
    for (let t = 0; t < 60; t += 0.2) for (let i = 0; i < CARTS.length; i++) { const c = cartAt(i, t); for (const b of blocked(c.x, c.z, CART.half)) bad.add(`${c.x.toFixed(1)},${c.z.toFixed(1)} ${JSON.stringify(b)}`); }
    expect([...bad].slice(0, 12)).toEqual([]);
  });
  it("Wagen bleiben immer ganz auf der Straße", () => {
    const bad = new Set<string>(); for (let t = 0; t < 60; t += 0.1) for (let i = 0; i < CARTS.length; i++) { const c = cartAt(i, t), s = Math.sin(c.yaw), k = Math.cos(c.yaw); for (const [a, b] of [[1.2, 0.7], [1.2, -0.7], [-1.2, 0.7], [-1.2, -0.7]]) if (!onRoad(c.x + s * a + k * b, c.z + k * a - s * b, 0.1)) bad.add(`${c.x.toFixed(1)},${c.z.toFixed(1)}`); } expect([...bad]).toEqual([]);
  });
  it("jeder Spazierweg hat jemanden, der ihn geht", () => { for (const [i] of WALKS.entries()) for (const part of ["walkbody", "walkarm"]) expect(hasProc(`${part}${i}`), `${part}${i}`).toBe(true); });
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
    for (const p of [...HIDES, ...Object.values(PLACES)]) for (const l of LANDMARKS) if (Math.abs(p.x - l.x) < l.w / 2 + 0.7 && Math.abs(p.z - l.z) < l.d / 2 + 0.7) bad.push(`${l.id}: ${p.x},${p.z}`);
    for (const h of CITY_HOUSES) for (const [m, x, z] of CITY_DECOR) if (m === "harbour_lamp" && Math.abs(x - (h.x0 + h.x1) / 2) < 1.6 && z > h.z1 && z < h.z1 + 3) bad.push(`Laterne vor ${h.id}`);
    for (const l of LANDMARKS) for (const s of [...CITY_HOUSES.map((h) => [h.x0, h.x1, h.z0, h.z1]), ...SOLIDS.filter((q) => q[0] !== l.x - l.w / 2)]) if (s[0] < l.x + l.w / 2 && s[1] > l.x - l.w / 2 && s[2] < l.z + l.d / 2 && s[3] > l.z - l.d / 2) bad.push(`${l.id} steckt in ${s}`);
    expect(bad).toEqual([]); expect(SOLIDS.length).toBeGreaterThan(STREET.length);
  });
  it("wer im Weg steht, hüpft zur Seite, sonst passiert nichts", () => {
    const c = cartAt(0, 10), to = cartHits(10, c.x, c.z, 0.35)!; expect(Math.hypot(to.x, to.z)).toBeCloseTo(1, 5);
    expect(cartHits(10, 0, 0, 0.35)).toBeNull();
  });
  it("durch Leute und Karusselltiere läuft niemand hindurch", () => {
    const l = harbourLevel(0), still = { mx: 0, yaw: 0, run: false, jump: false, crouch: false };
    for (const w of WALKS.slice(0, 6)) { let t = 40; const c0 = moverAt(w, t, w.offset), b = newBody(c0.x + 0.2, 0, c0.z + 1.4); let near = 9; for (let n = 0; n < 90; n++) { t += 1 / 60; const c = moverAt(w, t, w.offset); stepBody(l, b, { ...still, seq: n, mz: 1, yaw: Math.atan2(-(c.x - b.x), -(c.z - b.z)) }, { t, water: -1, boots: false, frozen: false, float: false }, 1 / 60); near = Math.min(near, Math.hypot(b.x - moverAt(w, t, w.offset).x, b.z - moverAt(w, t, w.offset).z)); } expect(near).toBeGreaterThan(0.42); }
  });
});
