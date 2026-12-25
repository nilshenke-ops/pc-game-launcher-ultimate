import { describe, expect, it } from "vitest";
import { Game, ORDERS } from "./game";
import { BotDirector } from "./bots";
import { BOT_LEVELS } from "./data";
import type { BotLevel } from "./data";
import type { MapId } from "./map";

const LEVELS = Object.keys(BOT_LEVELS) as BotLevel[];
function setup(side: 0 | 1, level: BotLevel = "schwer", map: MapId = "siel") {
  const g = new Game({ mode: "match", map, seed: 5, humans: 1, humanSide: side, level }), b = new BotDirector(g, level), me = g.players.find((p) => !p.bot)!; me.hp = 1e6;
  const run = (s: number) => { for (let i = 0; i < s * 64; i++) { b.update(); g.step(); } }; run(16);
  const mates = () => [...b.brains.values()].filter((x) => x.p.squad === me.squad && x.p.alive), order = (k: (typeof ORDERS)[number]) => { me.pingAt = 0; return g.act(me, "order", ORDERS.indexOf(k)); };
  return { g, b, me, run, mates, order };
}
/** Nobody gets hurt, so that only the behaviour counts. */
const peace = (g: Game) => { for (const p of g.players) p.hp = 1e6; };

describe("levels", () => {
  it("six of them, each one quicker, steadier and with more ideas than the one before", () => {
    expect(LEVELS).toHaveLength(6);
    for (let i = 1; i < 6; i++) { const a = BOT_LEVELS[LEVELS[i - 1]], b = BOT_LEVELS[LEVELS[i]]; expect(b.react[0]).toBeLessThan(a.react[0]); expect(b.aimErr).toBeLessThan(a.aimErr); expect(b.aimSpeed).toBeGreaterThan(a.aimSpeed); expect(b.nades).toBeGreaterThan(a.nades); expect(b.tactics).toBeGreaterThanOrEqual(a.tactics); }
  });
});
describe("grenades", () => {
  it("the flight a bot calculates is the flight of the real one", () => {
    const { g, me } = setup(1); me.nades = ["nebel"]; me.nade = "nebel"; me.vx = me.vz = me.vy = 0; const e = g.lob(me, "nebel", 0.62, me.yaw, 0.2); me.pitch = 0.2; g.nades = []; g.throwNade(me, "nebel", 0.62);
    let at: { x: number; z: number } | null = null; for (let i = 0; i < 64 * 5 && !at; i++) { g.step(); const c = g.clouds.find((q) => q.kind === "nebel"); if (c) at = c; }
    expect(Math.hypot(at!.x - e.x, at!.z - e.z)).toBeLessThan(0.6);
  });
  it("nobody walks into burning oil, and whoever stands in it gets out", () => {
    const { g, run, mates } = setup(1); peace(g); const b = mates()[0], w = g.world, cells = w.nav.around(b.p.x, b.p.z, b.p.y, 2.4).map((k) => w.nav.point(k)).map((q) => w.vox(q.x, q.y + 0.3, q.z)).filter((i) => i >= 0);
    for (const c of cells) w.fire[c] = g.time + 7; g.clouds.push({ id: 9999, kind: "brand", x: b.p.x, y: b.p.y, z: b.p.z, cells, end: g.time + 7, owner: b.p.id }); run(2.5);
    expect(w.fireAt(b.p.x, b.p.y, b.p.z) > g.time).toBe(false);
  });
});
describe("orders", () => {
  it("follow me: the team comes along; do your own thing ends it", () => {
    const { g, me, run, mates, order } = setup(0); peace(g); expect(order("follow")).toBe(true); run(14); const near = mates().filter((b) => Math.hypot(b.p.x - me.x, b.p.z - me.z) < 8).length; expect(near).toBeGreaterThanOrEqual(3);
    expect(order("free")).toBe(true); run(0.1); expect(mates().every((b) => b.follow < 0)).toBe(true);
  });
  it("hold B: everybody goes there", () => {
    const { g, run, mates, order } = setup(0); peace(g); expect(order("holdB")).toBe(true); run(16); const c = g.world.m.sites.find((s) => s.id === "B")!.center; expect(mates().filter((b) => Math.hypot(b.p.x - c.x, b.p.z - c.z) < 20).length).toBeGreaterThanOrEqual(3);
  });
  it("a smoke lands where the person looks", () => {
    const { g, me, run, mates, order } = setup(0); peace(g); for (const b of mates()) b.p.nades = ["nebel"]; me.pitch = -0.12; me.input.pitch = -0.12; const n = g.clouds.length; expect(order("smoke")).toBe(true); const o = g.orders[0]; expect(o.say).toBe("smoke"); run(7);
    const c = g.clouds.filter((q) => q.kind === "nebel"); expect(c.length).toBeGreaterThan(n); expect(Math.min(...c.map((q) => Math.hypot(q.x - o.x, q.z - o.z)))).toBeLessThan(6);
  });
  it("not in modes without a team, and not all the time", () => {
    const g = new Game({ mode: "dm", map: "siel", seed: 1, humans: 1, level: "normal" }); expect(g.act(g.players[0], "order", 0)).toBe(false);
    const s = setup(0); expect(s.order("follow")).toBe(true); expect(s.g.act(s.me, "order", 0)).toBe(false);
  });
});
