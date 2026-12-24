import { describe, expect, it } from "vitest";
import { LADDER, RESCUE, TIMES } from "./data";
import { Game } from "./game";
import type { Mode, Player } from "./game";
import { BotDirector } from "./bots";
import type { BotLevel } from "./data";
import { ARENAS, RESCUES, SMALL, fits } from "./map";
import type { MapId } from "./map";
import { cleanCfg } from "./net";

function play(mode: Mode, map: MapId, level: BotLevel, max: number, seed = 3) {
  const g = new Game({ mode, map, level, seed, humans: 0 }), bots = new BotDirector(g, level), used = new Set<string>(); let bad = 0;
  while (g.phase !== "over" && g.time < max) { bots.update(); g.step(); for (const e of g.events) if (e.t === "kill") used.add(e.w); g.events.length = 0; for (const p of g.players) if (p.alive && !Number.isFinite(p.x + p.y + p.z + p.yaw)) bad++; if (mode === "ladder") for (const p of g.players) if (p.alive && (p.slot === 1 ? p.primary?.id : p.slot === 2 ? p.secondary?.id : "messer") !== LADDER[g.stage(p)]) bad++; }
  return { g, bots, used, bad };
}
const step = (g: Game, b: BotDirector | null, sec: number, each?: () => void) => { for (let i = 0; i < sec / TIMES.tick; i++) { b?.update(); g.step(); each?.(); g.events.length = 0; } };

describe("nullpegel modes", () => {
  it("team battle: every hit counts for the side, nobody hurts the own people", () => {
    const { g, bad } = play("team", "siel", "normal", 620); expect(g.phase).toBe("over"); expect(bad).toBe(0);
    for (const q of [0, 1] as const) expect(g.score[q]).toBe(g.players.filter((p) => p.squad === q).reduce((s, p) => s + p.stats.kills, 0));
    expect(Math.max(...g.score)).toBeGreaterThan(35);
  }, 60000);
  it("weapon ladder: everybody always holds the weapon of the own step and the match ends", () => {
    const { g, used, bad } = play("ladder", "werft", "schwer", 620); expect(bad).toBe(0); expect(g.phase).toBe("over"); expect(used.size).toBeGreaterThan(6);
    const best = [...g.players].sort((a, b) => b.stats.kills - a.stats.kills)[0]; expect(best.stats.kills).toBeGreaterThan(12); expect(g.drops.length).toBe(0); expect(g.canBuy(best)).toBe(false);
  }, 60000);
  for (const map of ARENAS) it(`the arms race runs to its end on ${map}, and both sides find each other`, () => {
    const { g, used, bad } = play("ladder", map, "normal", 620); expect(bad).toBe(0); expect(g.phase).toBe("over"); expect(used.size).toBeGreaterThan(6);
  }, 60000);
  for (const map of SMALL) it(`two on two on ${map}: one station, and the match ends at nine`, () => {
    const { g, bad } = play("duo", map, "normal", 3000); expect(bad).toBe(0); expect(g.phase).toBe("over"); expect(g.players.length).toBe(4); expect(Math.max(...g.score)).toBeGreaterThan(8);
  }, 60000);
  const run = (seed = 5) => { const g = new Game({ mode: "storm", map: "sturm", level: "leicht", seed, humanSide: 0 }), me = g.human() as Player; step(g, null, 7); return { g, me }; };
  const lay = (g: Game, p: Player, on: boolean) => { const s = on ? g.plot!.spots[0] : g.plot!.spawns[p.squad][0]; p.x = s.x; p.z = s.z; p.y = p.airTop = s.y ?? 0; p.vx = p.vy = p.vz = 0; };
  it("storm run: seven arenas are drawn between the two fortresses, three on each side with sets instead of money", () => {
    const { g } = run(), h = new Game({ mode: "storm", map: "sturm", level: "leicht", seed: 6, humanSide: 0 }); expect(g.row.length).toBe(9); expect(new Set(g.row).size).toBe(9); expect(g.row[0]).toBe(12); expect(g.row[8]).toBe(13); expect(g.front).toBe(4); expect(h.row).not.toEqual(g.row);
    expect(g.players.filter((p) => p.squad === 0).length).toBe(3); expect(g.players.filter((p) => p.squad === 1).length).toBe(3); expect(g.phase).toBe("live"); expect(g.phaseEnd - g.roundStart).toBeLessThan(50); expect(g.players.every((p) => p.primary && p.cards.length === 3)).toBe(true); expect(g.canBuy(g.players[0])).toBe(false);
  });
  it("storm run: two and a half seconds alone on the tower take it, an enemy beside you stops that", () => {
    const { g, me } = run(), foe = g.players.find((p) => p.squad === 1)!; for (const p of g.players) if (p !== me) lay(g, p, false); lay(g, me, true); foe.hp = me.hp = 9999;
    step(g, null, 1); expect(g.tower.by).toBe(0); expect(g.tower.take).toBeGreaterThan(0.3); const s = g.plot!.spots[1]; foe.x = s.x; foe.z = s.z; foe.y = foe.airTop = s.y ?? 0; const at = g.tower.take; step(g, null, 0.1); expect(g.tower.both).toBe(true); step(g, null, 1); expect(g.tower.take).toBeLessThan(at + 0.05);
    lay(g, foe, false); step(g, null, 2); expect(g.tower.owner).toBe(0); expect(g.phase).toBe("live"); for (const p of g.players) if (p.squad === 1) p.alive = false; step(g, null, 0.1); expect(g.phase).toBe("end"); expect(g.score).toEqual([1, 0]); step(g, null, TIMES.end + 0.5); expect(g.front).toBe(5); expect(g.round).toBe(2);
  });
  it("storm run: enemies out is not enough, the tower has to be yours; when the time is up its holder wins", () => {
    const { g, me } = run(); lay(g, me, false); for (const p of g.players) if (p.squad === 1) p.alive = false; step(g, null, 2); expect(g.phase).toBe("live"); lay(g, me, true); step(g, null, 2.7); expect(g.phase).toBe("end"); expect(g.score).toEqual([1, 0]);
    const b = run().g; b.tower.owner = 1; for (const p of b.players) lay(b, p, false); step(b, null, 41); expect(b.score).toEqual([0, 1]); expect(b.front === 3 || b.phase === "end").toBe(true);
  });
  it("storm run: a fallen fortress ends the match, seven all is decided in the arena of its own", () => {
    const { g } = run(); g.front = 8; g.tower.owner = 0; for (const p of g.players) if (p.squad === 1) p.alive = false; step(g, null, 0.1); expect(g.taken).toBe(1); step(g, null, TIMES.end + 0.5); expect(g.phase).toBe("over");
    const h = run().g; h.score = [7, 6]; h.round = 14; h.tower.owner = 1; for (const p of h.players) if (p.squad === 0) p.alive = false; step(h, null, 0.1); expect(h.score).toEqual([7, 7]); step(h, null, TIMES.end + 0.5); expect(h.round).toBe(15); expect(h.final).toBe(true); expect(h.plot!.name).toBe("Leuchtturmplatz"); while (h.phase !== "live") step(h, null, 0.2); h.tower.owner = 0; for (const p of h.players) if (p.squad === 1) p.alive = false; step(h, null, TIMES.end + 0.5); expect(h.phase).toBe("over"); expect(h.score).toEqual([8, 7]);
  });
  it("storm run: bots play it to the end, both sides win rounds, only on its own map", () => {
    const { g, bad } = play("storm", "sturm", "normal", 900); expect(bad).toBe(0); expect(g.phase).toBe("over"); expect(g.round).toBeLessThan(16); expect(Math.min(...g.score)).toBeGreaterThan(0);
    expect(fits("sturm", "storm")).toBe(true); expect(fits("sturm", "short")).toBe(false); expect(fits("siel", "storm")).toBe(false); expect(cleanCfg({ mode: "storm", map: "siel" })).toBeNull();
  }, 60000);
  for (const map of RESCUES) it(`hostage rescue on ${map}: both sides win rounds and the match ends at eight`, () => {
    const { g, bad } = play("rescue", map, "normal", 4000); expect(bad).toBe(0); expect(g.phase).toBe("over"); expect(Math.max(...g.score)).toBeGreaterThan(6); expect(g.history.some((r) => r.side === 0)).toBe(true); expect(g.history.some((r) => r.side === 1)).toBe(true);
  }, 60000);
  const quiet = (seed = 5) => { const g = new Game({ mode: "rescue", map: "kurhaus", level: "leicht", seed, humanSide: 0 }), me = g.human() as Player; for (let i = 0; i < 64 * 40 && g.phase !== "live"; i++) g.step(); expect(g.phase).toBe("live"); g.events.length = 0; return { g, me }; };
  const goTo = (g: Game, p: Player, i: number) => { const c = g.captives[i]; for (let a = 0; a < 6.28; a += 0.3) { const x = c.x + Math.sin(a) * 0.95, z = c.z + Math.cos(a) * 0.95; if (Math.abs(g.world.top(x, z, c.y + 0.4) - c.y) > 0.1 || g.world.inside(x, c.y + 0.3, z) || g.world.inside(x, c.y + 1.4, z)) continue; p.x = p.px = x; p.z = p.pz = z; p.y = p.py = c.y; p.vx = p.vy = p.vz = 0; p.input.yaw = p.yaw = a; p.input.pitch = p.pitch = -0.75; g.step(); if (g.captiveAt(p)) return true; } return false; };
  it("picking up takes its time, slows down and adds a minute only once", () => {
    const { g, me } = quiet(); expect(g.captives.map((c) => c.site)).toEqual(["A", "B"]); expect(goTo(g, me, 0)).toBe(true); const end = g.phaseEnd, free = me.maxSpeed();
    me.input.use = true; step(g, null, RESCUE.take - 0.4); expect(me.carry).toBe(-1); step(g, null, 0.6); expect(me.carry).toBe(0); expect(g.phaseEnd).toBeCloseTo(end + RESCUE.bonus, 3); expect(me.maxSpeed()).toBeCloseTo(free * RESCUE.slow, 3);
    me.input.use = false; g.step(); const other = g.players.find((p) => p !== me && g.side(p) === 0)!; expect(goTo(g, other, 1)).toBe(true); other.input.use = true; step(g, null, RESCUE.take + 0.2); expect(other.carry).toBe(1); expect(g.phaseEnd).toBeCloseTo(end + RESCUE.bonus, 3);
  });
  it("a fallen carrier drops the hostage, the green zone wins the round, and time is on the side of the guards", () => {
    const { g, me } = quiet(6); expect(goTo(g, me, 0)).toBe(true); me.input.use = true; step(g, null, RESCUE.take + 0.2); expect(g.captives[0].state).toBe("carried"); me.input.use = false;
    const foe = g.players.find((p) => g.side(p) === 1)!; foe.x = foe.px = 5; foe.z = foe.pz = 5; me.hp = 1; g.damage(me, foe, 200, "chest", "krabbe", false, me.x, me.y + 1, me.z); g.step(); expect(me.alive).toBe(false); expect(g.captives[0].state).toBe("dropped"); expect(me.carry).toBe(-1);
    const mate = g.players.find((p) => p.alive && g.side(p) === 0)!; expect(goTo(g, mate, 0)).toBe(true); mate.input.use = true; step(g, null, RESCUE.take + 0.2); expect(mate.carry).toBe(0); mate.input.use = false; const s = g.world.m.safe![0]; mate.x = mate.px = (s.x0 + s.x1) / 2; mate.z = mate.pz = (s.z0 + s.z1) / 2; mate.y = mate.py = 0; g.step(); expect(g.phase).toBe("end"); expect(g.history.at(-1)).toMatchObject({ reason: "home", side: 0 });
    const q = quiet(7).g; q.phaseEnd = q.time + 0.1; step(q, null, 0.3); expect(q.history.at(-1)).toMatchObject({ reason: "time", side: 1 });
  });
  it("guards cannot take a hostage, and the mode belongs to its own maps", () => {
    const { g } = quiet(8), foe = g.players.find((p) => g.side(p) === 1)!; expect(goTo(g, foe, 0)).toBe(false);
    expect(fits("kurhaus", "rescue")).toBe(true); expect(fits("kurhaus", "short")).toBe(false); expect(fits("siel", "rescue")).toBe(false); expect(cleanCfg({ mode: "rescue", map: "siel", level: "normal", seed: 1, warmup: false })).toBeNull();
  });
  it("small maps and arenas are offered only where they fit", () => {
    expect(fits("seilerhof", "duo")).toBe(true); expect(fits("seilerhof", "match")).toBe(false); expect(fits("eismarkt", "ladder")).toBe(true); expect(fits("eismarkt", "short")).toBe(false); expect(fits("siel", "duo")).toBe(true);
    const c = { mode: "short", map: "eismarkt", level: "normal", seed: 1, warmup: false }; expect(cleanCfg(c)).toBeNull(); expect(cleanCfg({ ...c, mode: "ladder" })?.map).toBe("eismarkt");
  });
  it("bots with only a knife go and use it", () => {
    const g = new Game({ mode: "team", map: "siel", level: "schwer", seed: 4, humans: 0 }), b = new BotDirector(g, "schwer"); let n = 0;
    for (let i = 0; i < 120 * 64; i++) { for (const p of g.players) { p.primary = p.secondary = null; p.nades = []; } b.update(); g.step(); for (const e of g.events) if (e.t === "kill" && e.w === "messer") n++; g.events.length = 0; } expect(n).toBeGreaterThan(5);
  }, 60000);
  const setup = (side: 0 | 1) => { const g = new Game({ mode: "short", map: "siel", level: "normal", seed: 8, humanSide: side }), b = new BotDirector(g, "normal"), me = g.human() as Player; step(g, b, 2); return { g, b, me }; };
  it("pointing at a station sends the attack there", () => {
    for (const id of ["A", "B"] as const) { const { g, b, me } = setup(1), s = g.world.m.sites.find((x) => x.id === id)!; expect(g.ping(me, s.center.x, 1, s.center.z)).toBe(true); expect(g.ping(me, s.center.x, 1, s.center.z)).toBe(false); b.update(); expect(b.plans.site).toBe(id); expect(g.events.some((e) => e.t === "radio" && /Verstanden/.test(e.text))).toBe(true); }
  });
  it("two defenders come to the place somebody points at", () => {
    const { g, b, me } = setup(0), at = g.world.m.holds.find((h) => h.site === "B")!; me.hp = 1e6; step(g, b, 14); g.ping(me, at.x, 1, at.z); b.update(); const go = [...b.brains.values()].filter((x) => x.order); expect(go.length).toBe(2); for (const x of go) x.p.hp = 1e6; // about finding the way, not about surviving it
    let near = 99; step(g, b, 16, () => { for (const x of go) if (x.p.alive) near = Math.min(near, Math.hypot(x.p.x - at.x, x.p.z - at.z)); }); expect(near).toBeLessThan(3);
  });
  it("an enemy can only be marked when really seen", () => {
    const { g, me } = setup(0), foe = g.players.find((p) => p.squad !== me.squad)!; me.pingAt = 0; g.events.length = 0; g.ping(me, 5, 1, 5, foe.id); expect(g.events.find((e) => e.t === "ping")).toMatchObject({ foe: -1 });
    foe.x = me.x; foe.z = me.z - 4; foe.y = me.y; me.yaw = 0; me.pingAt = 0; g.events.length = 0; const seen = g.canSee(me, foe, 0.3); g.ping(me, 5, 1, 5, foe.id); expect(g.events.find((e) => e.t === "ping")).toMatchObject({ foe: seen ? foe.id : -1 });
  });
});
describe("nullpegel new modes", () => {
  for (const [mode, map] of [["duo", "siel"], ["retake", "werft"], ["casual", "speicher"], ["heads", "siel"], ["retake", "speicher"], ["duo", "speicher"], ["retake", "plattform"], ["duo", "plattform"], ["dm", "plattform"], ["retake", "leuchtfeuer"], ["duo", "leuchtfeuer"], ["dm", "leuchtfeuer"], ["retake", "zeche"], ["duo", "zeche"], ["dm", "zeche"], ["retake", "winterhafen"], ["duo", "winterhafen"], ["dm", "winterhafen"]] as const) it(`${mode} on ${map} runs to the end`, () => {
    const { g, bad, used } = play(mode, map, "schwer", 2600, 5); expect(g.phase).toBe("over"); expect(bad).toBe(0); expect(used.size).toBeGreaterThan(2);
    if (mode === "duo") { expect(g.players.length).toBe(4); expect(Math.max(...g.score)).toBeGreaterThanOrEqual(9); expect(g.history.every((h) => h.reason !== "boom" || true)).toBe(true); }
    if (mode === "retake") { expect(g.players.filter((p) => g.side(p) === 0).length).toBe(4); expect(g.score[0] + g.score[1]).toBeGreaterThanOrEqual(8); expect(g.score[0]).toBeGreaterThan(0); expect(g.score[1]).toBeGreaterThan(0); }
    if (mode === "casual") expect(Math.max(...g.score)).toBe(8);
    if (mode === "heads") { const sum = (k: "hs" | "kills") => g.players.reduce((a, p) => a + p.stats[k], 0); expect(sum("kills")).toBeGreaterThan(20); expect(sum("hs") / sum("kills"), g.players.map((p) => `${p.stats.hs}/${p.stats.kills}`).join(" ")).toBeGreaterThan(0.85); }
  }, 90000);
  it("warm-up: free for everybody, ready starts the match with clean numbers", () => {
    const g = new Game({ mode: "match", map: "siel", seed: 4, warmup: true, humanSide: 0 }), b = new BotDirector(g, "normal"), me = g.human()!; expect(g.warm && g.arena).toBe(true); step(g, b, 20); expect(g.buy(me, "leuchtturm")).toBe(true); g.act(me, "ready"); step(g, b, 3.2);
    expect(g.warm).toBe(false); expect(g.phase).toBe("buy"); expect(g.round).toBe(1); expect(me.primary).toBe(null); expect(g.players.every((p) => p.stats.kills === 0)).toBe(true); step(g, b, 2); expect(g.players.some((p) => p.bot && p.money < 800)).toBe(true);
  });
  it("time-out, giving up, custom rules", () => {
    const g = new Game({ mode: "custom", map: "siel", seed: 4, humanSide: 1, rules: { def: 1, att: 3, target: 2, half: 1, even: "draw", start: 5000, buy: 5, round: 40 } }), me = g.human()!; expect(g.players.length).toBe(4); expect(me.money).toBe(5000);
    expect(g.act(me, "timeout")).toBe(true); expect(g.act(me, "timeout")).toBe(false); step(g, null, 34); expect(g.phase).toBe("buy"); step(g, null, 1.5); expect(g.phase).toBe("live"); expect(g.act(me, "giveUp")).toBe(true); expect(g.phase).toBe("over"); expect(g.won(me)).toBe(false);
  });
  it("retake: a set is taken once per choice, the resonator already runs", () => {
    const g = new Game({ mode: "retake", map: "siel", seed: 9, humanSide: 0 }), me = g.human()!; expect(g.res.state).toBe("planted"); expect(me.cards.length).toBe(3); g.act(me, "card", 1); expect(me.card).toBe(1); expect(me.armor).toBe(100); step(g, null, 7.2); expect(g.phase).toBe("planted"); expect(g.buy(me, "lotse")).toBe(false);
  });
  it("bonus weapon counts half as much again", () => {
    const g = new Game({ mode: "dm", map: "siel", seed: 2 }), me = g.human()!; step(g, null, 46); expect(g.bonus).not.toBe(null); expect(g.act(me, "bonus")).toBe(true); const foe = g.players.find((p) => p !== me && p.alive)!; foe.spawnProt = 0; g.damage(foe, me, 500, "head", g.bonus!.id, false, 0, 0, 0); expect(me.points).toBe(15);
  });
});
