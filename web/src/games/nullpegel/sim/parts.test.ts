import { describe, expect, it } from "vitest";
import { Game, emptyInput } from "./game";
import { MAPS, World } from "./map";
import type { MapId } from "./map";
import { LOOSE, bodyOf, leaves, middle } from "./parts";
import { BotDirector } from "./bots";

const live = (map: MapId) => { const g = new Game({ map, mode: "train", humans: 1, seed: 3 } as never); g.phase = "live"; Object.assign(g, { world: new World(MAPS[map]()) }); (g as unknown as { setLoose(): void }).setLoose(); /* training always takes place on Siel */ for (const p of g.players.slice(1)) { p.alive = false; } return g; };
const put = (g: Game, x: number, z: number, y: number, yaw: number) => { const p = g.players[0]; p.x = p.px = x; p.z = p.pz = z; p.y = p.py = g.world.top(x, z, y + 0.3); p.vx = p.vy = p.vz = 0; p.yaw = p.input.yaw = yaw; p.pitch = p.input.pitch = 0; p.onGround = true; return p; };

for (const id of Object.keys(MAPS) as MapId[]) describe(`movable world of ${id}`, () => {
  const m = MAPS[id](), doors = m.parts!.map((d, i) => [d, i] as const).filter(([d]) => d.k === "door"), panes = m.parts!.map((d, i) => [d, i] as const).filter(([d]) => d.k !== "door");
  it("shut doors stop sight and bodies, open ones leave the whole way free", () => {
    const w = new World(m); expect(doors.length).toBeGreaterThan(2);
    for (const [d, i] of doors) {
      const [x, , z] = middle(d), y = d.y0 + 1.4, dx = d.x ? 1 : 0, dz = d.x ? 0 : 1, u = (d.to - d.from) / 4, X = x + (d.x ? 0 : u), Z = z + (d.x ? u : 0);
      expect(w.los(X - dx, y, Z - dz, X + dx, y, Z + dz)).toBe(false); w.setPart(i, 1); expect(w.los(X - dx, y, Z - dz, X + dx, y, Z + dz)).toBe(true);
      expect(w.room(X, Z, 0.3, d.y0, 1.8)).toBe(true); w.setPart(i, 0); expect(w.los(X - dx, y, Z - dz, X + dx, y, Z + dz)).toBe(false);
    }
  });
  it("open leaves lie on the wall and in no other thing", () => {
    const w = new World({ ...m, parts: undefined });
    for (const [d] of doors) for (const b of bodyOf(d, 1)) for (const f of [0.2, 0.5, 0.8]) for (const y of [0.4, 1.2, 1.9]) { const x = b.x0 + (b.x1 - b.x0) * (d.x ? 0.5 : f), z = b.z0 + (b.z1 - b.z0) * (d.x ? f : 0.5); expect(w.inside(x, d.y0 + y, z), `${d.at} ${d.from} at ${x} ${z}`).toBe(false); expect(w.inside(d.x ? d.at : x, d.y0 + y, d.x ? z : d.at), `wall behind ${d.at} ${d.from}`).toBe(true); }
    for (const [d] of doors) expect(leaves(d).reduce((a, l) => a + l.w, 0)).toBeCloseTo(d.to - d.from);
  });
  it("one sees through glass, a bullet breaks it without losing force", () => {
    const w = new World(m), bare = new World({ ...m, parts: undefined }); for (const [d, i] of panes) { if (d.k !== "pane") continue; const [x, y, z] = middle(d), dx = d.x ? 0.4 : 0, dz = d.x ? 0 : 0.4; if (!bare.los(x - dx, y, z - dz, x + dx, y, z + dz, false, false)) continue; /* a house stands behind it */ expect(w.los(x - dx, y, z - dz, x + dx, y, z + dz)).toBe(true); expect(w.los(x - dx, y, z - dz, x + dx, y, z + dz, false, false)).toBe(false); w.setPart(i, 1); expect(w.los(x - dx, y, z - dz, x + dx, y, z + dz, false, false)).toBe(true); }
    const g = live(id), p = g.players[0]; for (const [d, i] of panes) { const [x, y, z] = middle(d); if (bare.inside(x - (d.x ? 0.4 : 0), y, z - (d.x ? 0 : 0.4))) continue; g.bullet(p, "krabbe", x - (d.x ? 0.4 : 0), y, z - (d.x ? 0 : 0.4), d.x ? 1 : 0, 0, d.x ? 0 : 1, true); expect(g.world.state[i], `${d.k} ${d.at} ${d.from} ${d.y0}`).toBe(1); }
  });
  it("light things lie free on the floor and come to rest again after a kick", () => {
    const g = live(id); expect(g.loose.length).toBeGreaterThan(9); for (const p of g.players) p.alive = false;
    for (const l of g.loose) { expect(g.world.inside(l.x, l.y, l.z), `${l.k} ${l.x} ${l.z}`).toBe(false); l.vx = 5; l.vz = 3; l.vy = 3; l.moving = true; }
    for (let i = 0; i < 64 * 12; i++) g.step(); for (const l of g.loose) { expect(l.moving, `${l.k} ${l.x} ${l.y} ${l.z}`).toBe(false); expect(g.world.inside(l.x, l.y, l.z), `${l.k} ends in ${l.x} ${l.y} ${l.z}`).toBe(false); expect(l.y - LOOSE[l.k].r).toBeCloseTo(g.world.top(l.x, l.z, l.y), 1); }
  });
});

describe("doors in play", () => {
  it("the hand opens and shuts quietly, running pushes open loudly, sneaking does not", () => {
    const g = live("siel"), i = g.world.m.parts!.findIndex((d) => d.k === "door" && !d.x && d.from === 34), p = put(g, 35, 38.9, 0, Math.PI); const tick = (n: number, o = {}) => { for (let k = 0; k < n; k++) { p.input = { ...emptyInput(), yaw: Math.PI, ...o }; g.step(); } };
    tick(3); tick(1, { use: true }); expect(g.world.state[i]).toBe(1); tick(3); tick(1, { use: true }); expect(g.world.state[i]).toBe(0);
    put(g, 35, 38.4, 0, Math.PI); tick(90, { fwd: 1, walk: true }); expect(g.world.state[i]).toBe(0); expect(p.z).toBeLessThan(40);
    put(g, 35, 36.5, 0, Math.PI); tick(110, { fwd: 1 }); expect(g.world.state[i]).toBe(1); expect(p.z).toBeGreaterThan(40.5);
  });
  it("shut doors hold smoke back", () => {
    const m = MAPS.siel(), i = m.parts!.findIndex((d) => d.k === "door" && !d.x && d.from === 34), a = new World(m), b = new World(m); b.setPart(i, 1);
    const beyond = (w: World) => w.fillSmoke(35, 0, 38.6, 3.2, 5).filter((c) => { const [x, , z] = w.mid(c); return z > 40.6 && z < 43 && x > 33 && x < 37.9; }).length; expect(beyond(b)).toBeGreaterThan(beyond(a) + 5);
  });
  it("bots get through every door", () => {
    let n = 0; for (const seed of [9, 10, 11, 12]) { const g = new Game({ map: "siel", mode: "match", humans: 0, level: "normal", seed } as never), b = new BotDirector(g, "normal"); for (let k = 0; k < 64 * 200 && n < 4; k++) { b.update(); g.step(); n += g.events.filter((e) => e.t === "door").length; g.events.length = 0; } } expect(n).toBeGreaterThan(3);
  }, 60000);
});
