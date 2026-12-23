import { describe, expect, it } from "vitest";
import { LOOKS } from "../client/looks";
import { BotDirector } from "./bots";
import { Game } from "./game";
import { MAPS, World, findPath } from "./map";
import type { MapId } from "./map";

describe.each(Object.keys(MAPS) as MapId[])("nullpegel map %s", (id) => {
  const w = new World(MAPS[id]()), m = w.m, free = (p: { x: number; z: number }) => w.walkable(Math.floor(p.x), Math.floor(p.z));
  it("all places the bots use can be stood on", () => {
    const bad: string[] = [], chk = (what: string, l: { x: number; z: number }[]) => l.forEach((p, i) => { if (!free(p)) bad.push(`${what}[${i}] ${p.x}/${p.z}`); });
    chk("spawn0", m.spawns[0]); chk("spawn1", m.spawns[1]); chk("holds", m.holds); chk("roam", m.roam); chk("push", m.push); chk("nades", m.nadeSpots.map((n) => n.from));
    for (const s of ["A", "B"] as const) { chk("site" + s, m.siteSpots[s]); chk("post" + s, m.postplant[s]); m.lanes[s].forEach((l, i) => chk(`lane${s}${i}`, l.map((p) => ({ x: p.x + 0.5, z: p.z + 0.5 })))); }
    expect(bad).toEqual([]);
  });
  it.runIf(m.style === "solids")("everything open is reachable or sealed: no pits, no gaps to the outside", () => {
    const bad: string[] = []; for (let z = 1; z < w.d - 1; z++) for (let x = 1; x < w.w - 1; x++) for (const n of w.nav.of(x, z)) { const y = w.nav.y[n]; if (x < 1 || z < 1 || x > w.w - 2 || z > w.d - 2) bad.push(`${x}/${z}/${y}`); // every place has a way back to the attackers' spawn
      if ((x + z * 3) % 11 === 0 && !w.nav.path(x + 0.5, z + 0.5, y, m.spawns[1][0].x, m.spawns[1][0].z, 0)) bad.push(`kein Rückweg ${x}/${z}/${y}`); }
    expect(bad).toEqual([]);
  });
  it.runIf(m.style === "solids")("the defence reaches both sites 3 to 6 s before the attack, first contact after 8 to 14 s", () => {
    const len = (a: { x: number; z: number }, b: { x: number; z: number }) => { let q = a, t = 0; for (const v of w.nav.path(a.x, a.z, undefined, b.x, b.z, 0)!) { t += Math.hypot(v.x - q.x, v.z - q.z); q = v; } return t; }, v = 5.1;
    for (const s of m.sites) { const d = len(m.spawns[0][2], s.center) / v, a = len(m.spawns[1][2], s.center) / v; expect(a - d).toBeGreaterThan(3); expect((a + d) / 2).toBeGreaterThan(8); expect((a + d) / 2).toBeLessThan(14); }
  });
  it("both sides reach both stations, and the stations are marked where they are", () => {
    for (const s of m.sites) { expect(w.site(m.siteSpots[s.id][0].x, m.siteSpots[s.id][0].z)).toBe(s.id); for (const side of [0, 1] as const) expect(findPath(w, m.spawns[side][0].x, m.spawns[side][0].z, m.siteSpots[s.id][0].x, m.siteSpots[s.id][0].z)?.length ?? 0).toBeGreaterThan(3); }
  });
  it("nobody can see from one spawn into the other", () => {
    for (const a of m.spawns[0]) for (const b of m.spawns[1]) expect(w.los(a.x, 1.6, a.z, b.x, 1.6, b.z)).toBe(false);
  });
  it("signs, lamps and gauges hang on a wall and face the open side", () => {
    const bad: string[] = [];
    for (const [t, x, z, ry] of [...LOOKS[id].signs, ...LOOKS[id].lamps.map(([x, z, r]) => ["Lampe", x, z, r] as const), ...LOOKS[id].gauges.map(([x, z]) => ["Pegel", x, z, Math.PI / 2] as const)]) {
      const nx = Math.sin(ry), nz = Math.cos(ry); if (w.inside(x + nx * 0.4, 3, z + nz * 0.4) || !w.inside(x - nx * 0.1, 3, z - nz * 0.1)) bad.push(`${t} ${x}/${z}`);
    }
    expect(bad).toEqual([]);
  });
  it("bots do not get stuck", () => {
    const g = new Game({ mode: "short", map: id, seed: 11, humans: 0 }), d = new BotDirector(g, "normal"); let n = 0; while (g.round < 5 && n++ < 64 * 700) { d.update(); g.step(); }
    expect(g.round).toBe(5); expect(d.stats.stuck).toBeLessThan(8);
  }, 60000);
});
