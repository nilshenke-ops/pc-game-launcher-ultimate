import { describe, expect, it } from "vitest";
import { LOOKS } from "../client/looks";
import { BotDirector } from "./bots";
import { Game } from "./game";
import { ARENAS, GROUND, MAPS, RESCUES, SMALL, World, findPath } from "./map";
import type { MapId, Pt } from "./map";

describe.each(Object.keys(MAPS) as MapId[])("nullpegel map %s", (id) => {
  const w = new World(MAPS[id]()), m = w.m, free = (p: { x: number; z: number; y?: number }) => p.y === undefined ? w.walkable(Math.floor(p.x), Math.floor(p.z)) : w.nav.of(Math.floor(p.x), Math.floor(p.z)).some((n) => Math.abs(w.nav.y[n] - p.y!) < 0.5);
  it("all places the bots use can be stood on", () => {
    const bad: string[] = [], chk = (what: string, l: { x: number; z: number; y?: number }[]) => l.forEach((p, i) => { if (!free(p)) bad.push(`${what}[${i}] ${p.x}/${p.z}`); });
    chk("spawn0", m.spawns[0]); chk("spawn1", m.spawns[1]); chk("holds", m.holds); chk("roam", m.roam); chk("push", m.push); chk("nades", m.nadeSpots.map((n) => n.from));
    for (const s of ["A", "B"] as const) { chk("site" + s, m.siteSpots[s]); chk("post" + s, m.postplant[s]); m.lanes[s].forEach((l, i) => chk(`lane${s}${i}`, l.map((p) => ({ x: p.x + 0.5, z: p.z + 0.5, y: p.y })))); }
    expect(bad).toEqual([]);
  });
  it.runIf(m.style === "solids")("everything open is reachable or sealed: no pits, no gaps to the outside", () => {
    const bad: string[] = []; for (let z = 1; z < w.d - 1; z++) for (let x = 1; x < w.w - 1; x++) for (const n of w.nav.of(x, z)) { const y = w.nav.y[n]; const home = (m.plots?.find((p) => x >= p.rect.x0 && x < p.rect.x1 && z >= p.rect.z0 && z < p.rect.z1)?.spawns ?? m.spawns)[1][0]; if (x < 1 || z < 1 || x > w.w - 2 || z > w.d - 2) bad.push(`${x}/${z}/${y}`); // every place has a way back to the attackers' spawn
      if ((x + z * 3) % 11 === 0 && !w.nav.path(x + 0.5, z + 0.5, y, home.x, home.z, 0)) bad.push(`kein Rückweg ${x}/${z}/${y}`); }
    expect(bad).toEqual([]);
  });
  it.runIf(m.style === "solids")("whoever holds the sites reaches them 3 to 6 s before the others, first contact after 8 to 14 s", () => {
    const len = (a: { x: number; z: number }, b: { x: number; z: number; y?: number }) => { let q = a, t = 0; for (const v of w.nav.path(a.x, a.z, undefined, b.x, b.z, b.y ?? 0)!) { t += Math.hypot(v.x - q.x, v.z - q.z); q = v; } return t; }, v = 5.1;
    for (const s of m.sites) { const r = RESCUES.includes(id) ? 1 : 0, d = len(m.spawns[r][2], s.center) / v, a = len(m.spawns[1 - r][2], s.center) / v; expect(a - d).toBeGreaterThan(3); expect((a + d) / 2).toBeGreaterThan(SMALL.includes(id) ? 6 : 8); expect((a + d) / 2).toBeLessThan(14); }
  });
  it("both sides reach both stations, and the stations are marked where they are", () => {
    for (const s of m.sites) { const q = m.siteSpots[s.id][0]; expect(w.site(q.x, q.z, q.y)).toBe(s.id); for (const side of [0, 1] as const) expect(findPath(w, m.spawns[side][0].x, m.spawns[side][0].z, q.x, q.z, q.y)?.length ?? 0).toBeGreaterThan(3); }
  });
  it("nobody can see from one spawn into the other", () => {
    for (const a of m.spawns[0]) for (const b of m.spawns[1]) expect(w.los(a.x, 1.6, a.z, b.x, 1.6, b.z)).toBe(false);
  });
  it.runIf(!!m.plots)("every arena: all places reachable, no view from start to start, the tower as far for both", () => {
    const bad: string[] = [], len = (a: Pt, b: Pt) => { let q: Pt = a, t = 0; for (const v of w.nav.path(a.x, a.z, undefined, b.x, b.z, b.y ?? 0) ?? [{ x: 999, z: 0 }]) { t += Math.hypot(v.x - q.x, v.z - q.z); q = v; } return t; };
    for (const p of m.plots!) {
      for (const [what, l] of Object.entries({ start: p.spawns.flat(), way: p.lanes.flat(2), spot: p.spots, post: p.posts as Pt[] })) for (const q of l) if (!free({ ...q, y: q.y ?? 0 })) bad.push(`${p.name} ${what} ${q.x - p.rect.x0}/${q.z - p.rect.z0}`);
      for (const a of p.spawns[0]) for (const b of p.spawns[1]) if (w.los(a.x, 1.6, a.z, b.x, 1.6, b.z)) bad.push(`${p.name} Blick`);
      const t = [0, 1].map((s) => len(p.spawns[s][0], p.spots[0]) / 5.1); if (Math.max(...t) > 8) bad.push(`${p.name} Weg ${t}`); if (p.keep === undefined ? Math.abs(t[0] - t[1]) > 1.6 : t[1 - p.keep] - t[p.keep] < 3) bad.push(`${p.name} Abstand ${t}`);
      for (const s of p.spots) if (s.x < p.tower.rect.x0 || s.x > p.tower.rect.x1 || s.z < p.tower.rect.z0 || s.z > p.tower.rect.z1) bad.push(`${p.name} neben dem Turm`);
    }
    expect(m.plots!.length).toBe(15); expect(bad).toEqual([]);
  });
  it("signs, lamps and gauges hang on a wall and face the open side", () => {
    const bad: string[] = [];
    for (const [t, x, z, ry, y = 3] of [...LOOKS[id].signs, ...LOOKS[id].lamps.map(([x, z, r]) => ["Lampe", x, z, r] as const), ...LOOKS[id].gauges.map(([x, z]) => ["Pegel", x, z, Math.PI / 2] as const)]) {
      const nx = Math.sin(ry), nz = Math.cos(ry); if (w.inside(x + nx * 0.4, y, z + nz * 0.4) || !w.inside(x - nx * 0.1, y, z - nz * 0.1)) bad.push(`${t} ${x}/${z}`);
    }
    expect(bad).toEqual([]);
  });
  it("bots do not get stuck", () => {
    const g = new Game({ mode: id === "sturm" ? "storm" : RESCUES.includes(id) ? "rescue" : SMALL.includes(id) ? "duo" : ARENAS.includes(id) || GROUND.includes(id) ? "ladder" : "short", map: id, seed: 11, humans: 0 }), d = new BotDirector(g, "normal"); let n = 0; if (ARENAS.includes(id) || GROUND.includes(id)) { while (n++ < 64 * 150) { d.update(); g.step(); } expect(d.stats.stuck).toBeLessThan(8); return; } while (g.round < 5 && n++ < 64 * 700) { d.update(); g.step(); }
    expect(g.round).toBe(5); expect(d.stats.stuck).toBeLessThan(8);
  }, 60000);
});

describe("nullpegel Speicher", () => {
  const w = new World(MAPS.speicher()), way = (a: [number, number, number], b: [number, number, number]) => w.nav.path(a[0], a[1], a[2], b[0], b[1], b[2]) ?? [];
  it("the canal bed leads up into both sites by the water stairs", () => {
    for (const [x, z] of [[26, 32], [60, 32]]) { const p = way([42.5, 48.5, -2.4], [x + 0.5, z + 0.5, 0]); expect(p.length).toBeGreaterThan(5); expect(p.some((q) => Math.abs(q.x - x) <= 2 && q.z > 34 && q.z < 40 && q.y < -0.4)).toBe(true); expect(p.every((q) => q.how === "walk")).toBe(true); }
  });
  it("the high footbridge joins the storage floors, people pass below it", () => {
    const p = way([19.5, 60.5, 3.2], [10.5, 37.5, 3.2]); expect(p.filter((q) => q.z > 40 && q.z < 56).every((q) => q.x > 18 && q.x < 20 && q.y > 3)).toBe(true); expect(p.length).toBeGreaterThan(20); expect(w.nav.of(19, 53).length).toBe(2); expect(w.room(19.5, 53.5, 0.3, 0, 1.8)).toBe(true);
  });
  it("under every bridge there is room to stand, and the basins at the sides are shut", () => {
    expect(w.nav.of(42, 45).map((n) => w.nav.y[n])).toEqual([-2.4, 0]); for (const x of [4, 10, 73, 80]) expect(w.nav.of(x, 45).every((n) => w.nav.y[n] > -0.5)).toBe(true);
  });
  it("the mid is calm for the defence: few places of the attack see the posts there", () => {
    for (const h of w.m.holds.filter((q) => q.site === "mid")) { let n = 0; for (let z = 50; z < 95; z++) for (let x = 4; x < 80; x++) if (w.nav.of(x, z).some((i) => w.nav.y[i] === 0) && w.los(h.x, 1.5, h.z, x + 0.5, 1.6, z + 0.5)) n++; expect(n).toBeGreaterThan(5); expect(n).toBeLessThan(110); }
  });
});
describe("nullpegel Plattform", () => {
  const w = new World(MAPS.plattform()), a = w.m.sites.find((s) => s.id === "A")!, b = w.m.sites.find((s) => s.id === "B")!, way = (p: [number, number, number], q: [number, number, number]) => w.nav.path(...p, ...q) ?? [];
  it("the drill floor lies above the pump room, and each has its own floor", () => {
    expect(a.y).toBe(w.m.deck); expect(b.y ?? 0).toBe(0); expect(Math.min(a.rect.x1, b.rect.x1) - Math.max(a.rect.x0, b.rect.x0)).toBeGreaterThan(3); expect(Math.min(a.rect.z1, b.rect.z1) - Math.max(a.rect.z0, b.rect.z0)).toBeGreaterThan(3);
    const p = way([a.center.x, a.center.z, a.y!], [b.center.x, b.center.z, 0]); expect(p.length).toBeGreaterThan(12); expect(p[0].y).toBeGreaterThan(3); expect(p[p.length - 1].y).toBeLessThan(0.2);
  });
  it("four bridges cross the sea, two on each deck", () => {
    const on = (y: number) => { let n = 0, was = false; for (let x = 0; x < w.w; x++) { const ok = w.nav.of(x, 50).some((i) => Math.abs(w.nav.y[i] - y) < 0.2); if (ok && !was) n++; was = ok; } return n; }; expect(on(0)).toBe(2); expect(on(w.m.deck!)).toBe(2);
  });
  it("nobody can stand in the sea", () => { for (let z = 0; z < w.d; z++) for (let x = 0; x < w.w; x++) if (w.m.cells[z * w.w + x].ch === "b") for (const i of w.nav.of(x, z)) expect(w.nav.y[i]).toBeGreaterThan(-1); });
});
describe("nullpegel Leuchtfeuer", () => {
  const w = new World(MAPS.leuchtfeuer()), a = w.m.sites.find((s) => s.id === "A")!, b = w.m.sites.find((s) => s.id === "B")!;
  it("the lighthouse yard lies above the bunker and both are reached on foot", () => {
    expect(a.y).toBe(1.5); expect(b.y ?? 0).toBe(0); const p = w.nav.path(a.center.x, a.center.z, a.y!, b.center.x, b.center.z, 0) ?? []; expect(p.length).toBeGreaterThan(12);
  });
  it("three bridges cross the creek", () => { let n = 0, was = false; for (let x = 0; x < w.w; x++) { const ok = w.nav.of(x, 45).some((i) => Math.abs(w.nav.y[i]) < 0.2); if (ok && !was) n++; was = ok; } expect(n).toBe(3); });
});

describe("nullpegel Zeche", () => {
  const w = new World(MAPS.zeche()), a = w.m.sites.find((s) => s.id === "A")!, b = w.m.sites.find((s) => s.id === "B")!;
  it("the conveyor bridge leads from the sieve floor over the tracks onto the gallery at A", () => {
    for (const [x, z] of [[24.4, 55], [24.4, 50], [24.4, 45], [24.4, 40], [26, 36]]) expect(w.nav.of(Math.floor(x), Math.floor(z)).some((i) => Math.abs(w.nav.y[i] - 3.2) < 0.2), `${x}/${z}`).toBe(true);
    const p = w.nav.path(24.4, 55, 3.2, a.center.x, a.center.z, 0) ?? []; expect(p.length).toBeGreaterThan(10); expect(p.some((q) => Math.abs(q.z - 45) < 1.5 && q.y > 3)).toBe(true);
  });
  it("people walk along the tracks below the bridge", () => { expect(w.nav.of(23, 42).some((i) => Math.abs(w.nav.y[i]) < 0.1)).toBe(true); });
  it("both sites are reached from the spawn of the attack and nothing is ever flooded", () => {
    const s = w.m.spawns[1][0]; for (const q of [a, b]) expect((w.nav.path(s.x, s.z, 0, q.center.x, q.center.z, 0) ?? []).length).toBeGreaterThan(20); expect(w.m.flood).toHaveLength(0);
  });
});

describe("nullpegel Winterhafen", () => {
  const w = new World(MAPS.winterhafen()), a = w.m.sites.find((s) => s.id === "A")!, b = w.m.sites.find((s) => s.id === "B")!;
  it("the ice lies below the quays and is reached from all four sides", () => {
    for (const [x, z] of [[42, 45], [40, 36], [44, 36], [38, 44], [46, 44]]) expect(w.nav.of(x, z).some((i) => Math.abs(w.nav.y[i] + 1.2) < 0.1), `${x}/${z}`).toBe(true);
    for (const [x, z] of [[42, 28], [32, 44], [52, 44], [45, 52]]) expect((w.nav.path(42.5, 45.5, -1.2, x + 0.5, z + 0.5, 0) ?? []).length, `${x}/${z}`).toBeLessThan(30);
  });
  it("both sites are reached from the spawn of the attack and nothing is ever flooded", () => {
    const s = w.m.spawns[1][0]; for (const q of [a, b]) expect((w.nav.path(s.x, s.z, 0, q.center.x, q.center.z, 0) ?? []).length).toBeGreaterThan(20); expect(w.m.flood).toHaveLength(0);
  });
});
