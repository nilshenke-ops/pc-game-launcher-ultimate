import { beforeAll, expect, it } from "vitest";
import { BALCONY, HOUSE, STAIR, landmarks } from "../world/landmarks";
import { SHAFTS, stairEnd } from "../world/solids";
import { collide, floorAt } from "../player/space";
import type { Sim } from "../sim/sim";
import { Geo } from "../world/geo";
import { sites } from "../world/sites";
import { CN, Terrain } from "../world/terrain";
import { Kit } from "../render/kit";
import { markKey, markModel } from "../render/landmarks";
import { TOWER } from "../render/towers";
import { world } from "./kit";
const TAU = Math.PI * 2; let s: Sim;
beforeAll(() => { const none = new Float32Array(CN * CN).fill(-50); s = world("kampagne", true, new Geo(new Terrain(Terrain.generate(sites().pads)), none, none)); }, 60000);
/** walks to a point the way the feet do: small steps, pushed by walls, up steps of at most 0.55 m */
function walk(s: Sim, p: { x: number; y: number; z: number }, x: number, z: number): number {
  for (let i = 0; i < 4000; i++) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.12) return 0; const l = Math.min(0.08, d); p.x += (dx / d) * l; p.z += (dz / d) * l; collide(s, p, 0.34, 1.75, 0.55); p.y = floorAt(s, p.x, p.z, p.y + 0.55).y; }
  return Math.hypot(x - p.x, z - p.z);
}
it("lässt jeden Leuchtturm zu Fuß bis auf die Galerie besteigen", () => {
  s.geo.sites.towers.forEach((t, i) => {
    const h = SHAFTS[i], a0 = stairEnd(h) - h.turns * TAU, p = { x: t.x, y: 0, z: t.z + 17 }; p.y = floorAt(s, p.x, p.z, 1e9).y; expect(walk(s, p, t.x, t.z + 2.5), `Tür ${i}`).toBe(0); expect(p.y, `Boden ${i}`).toBeCloseTo(t.y + h.y0, 1);
    const n = h.turns * 40; for (let q = 1; q < n; q++) { const a = a0 + (q / n) * h.turns * TAU, r = 1.1; expect(walk(s, p, t.x + Math.sin(a) * r, t.z + Math.cos(a) * r), `Stufe ${i}/${q}`).toBe(0); }
    expect(p.y, `oben ${i}`).toBeGreaterThan(t.y + h.y1 - 0.4); const e = stairEnd(h) + 0.5; expect(walk(s, p, t.x + Math.sin(e) * 1.3, t.z + Math.cos(e) * 1.3)).toBe(0);
    for (let a = e; a < Math.PI; a += 0.3) walk(s, p, t.x + Math.sin(a) * 1.3, t.z + Math.cos(a) * 1.3); expect(walk(s, p, t.x, t.z - 1.4)).toBe(0); expect(walk(s, p, t.x, t.z - h.deck + 0.7), `Galerie ${i}`).toBe(0); expect(p.y).toBeCloseTo(t.y + h.y1, 1);
    walk(s, p, t.x, t.z - h.deck - 3); expect(t.z - p.z, `Geländer ${i}`).toBeLessThan(h.deck); });
});
it("stellt Rippen, Wrack, Becken und bewohnte Korallen auf, ohne alte Orte zu treffen", () => {
  const l = landmarks(s.geo), n = (k: string) => l.filter((m) => m.kind === k).length; void (["rib", "ship", "basin", "house", "plaza", "bridge", "vent", "glow"].map((k) => `${k} ${n(k)}`).join(", "));
  expect(n("rib")).toBeGreaterThan(20); expect(n("ship")).toBe(1); expect(n("basin")).toBeGreaterThan(30); expect(n("house")).toBeGreaterThan(9); expect(n("bridge")).toBeGreaterThan(4); expect(n("vent")).toBeGreaterThan(10); expect(n("glow")).toBeGreaterThan(20);
  for (const m of l) if (m.kind !== "bridge") for (const o of [...s.geo.sites.nodes, ...s.geo.sites.bottles, ...s.geo.sites.pages]) expect(Math.hypot(m.x - o.x, m.z - o.z)).toBeGreaterThan(m.kind === "ship" ? 14 : 2);
});
it("lässt die Balkone der Korallenhäuser über die Treppe erreichen", () => {
  for (const m of landmarks(s.geo).filter((q) => q.kind === "house")) { const R = HOUSE[m.v % 3].R + 0.75, a0 = (m.rot * Math.PI) / 180 + 0.6, p = { x: m.x + Math.sin(a0 - 0.5) * (R + 0.4), y: 0, z: m.z + Math.cos(a0 - 0.5) * (R + 0.4) }; p.y = floorAt(s, p.x, p.z, 1e9).y; if (p.y > m.y + 2) p.y = s.groundAt(p.x, p.z);
    for (let q = 0; q <= 60; q++) { const a = a0 + (q / 60) * (STAIR * TAU + 0.5); walk(s, p, m.x + Math.sin(a) * R, m.z + Math.cos(a) * R); } expect(p.y, `Haus ${m.x.toFixed()},${m.z.toFixed()}`).toBeCloseTo(m.y + BALCONY, 1); }
});
it("baut jedes Modell der Landschaft, nah und fern", () => {
  const seen = new Map<string, string>(); for (const m of landmarks(s.geo)) { const key = markKey(m); if (seen.has(key)) continue; const n = [true, false].map((hi) => { const k = new Kit(hi); markModel(m)(k); expect(k.P.every(Number.isFinite) && k.Nn.every(Number.isFinite), key).toBe(true); expect(k.parts.length, key).toBeLessThanOrEqual(16); return k.I.length / 3; }); if (m.kind !== "bridge") seen.set(key, n.join("/")); }
  TOWER.forEach((f, i) => { for (const lit of [false, true]) { const n = [true, false].map((hi) => { const k = new Kit(hi); f(k, lit); expect(k.P.every(Number.isFinite), `Turm ${i}`).toBe(true); return k.I.length / 3; }); seen.set(`Turm ${i} ${lit}`, n.join("/")); } }); if (process.env.SHOW) console.log([...seen].map((q) => q.join(" ")).join("\n"));
});
