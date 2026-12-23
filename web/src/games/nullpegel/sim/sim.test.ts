import { describe, expect, it } from "vitest";
import { Game, emptyInput } from "./game";
import { BotDirector } from "./bots";
import { ECON, TIMES } from "./data";

const run = (g: Game, sec: number, d?: BotDirector) => { for (let i = 0; i < sec * 64; i++) { d?.update(); g.step(); } };
const toLive = (g: Game) => run(g, TIMES.buy + 0.1);
const killSide = (g: Game, side: 0 | 1) => { for (const p of g.players) if (g.side(p) === side && p.alive) g.damage(p, null, 999, "chest", "fall", false, p.x, p.y, p.z); };

describe("nullpegel economy and rounds", () => {
  it("starts with 800 and pays win / loss bonus", () => {
    const g = new Game({ mode: "match", seed: 1, humans: 0 });
    expect(g.players.every((p) => p.money === ECON.start)).toBe(true);
    toLive(g); killSide(g, 1); g.step();
    const def = g.players.filter((p) => g.side(p) === 0), atk = g.players.filter((p) => g.side(p) === 1);
    expect(def.every((p) => p.money === 800 + ECON.win)).toBe(true);
    expect(atk.every((p) => p.money === 800 + ECON.lossBase)).toBe(true);
    expect(g.score[def[0].squad]).toBe(1);
  });
  it("loss bonus grows by 500 up to 3400", () => {
    const g = new Game({ mode: "match", seed: 2, humans: 0 });
    const atkSquad = g.players.find((p) => g.side(p) === 1)!.squad;
    const got: number[] = [];
    for (let r = 0; r < 6; r++) { for (const p of g.players) p.money = 0; toLive(g); const before = g.players.find((p) => p.squad === atkSquad)!.money; killSide(g, 1); g.step(); got.push(g.players.find((p) => p.squad === atkSquad)!.money - before); run(g, TIMES.end + 0.1); }
    expect(got).toEqual([1400, 1900, 2400, 2900, 3400, 3400]);
  });
  it("money is capped at 16000", () => { const g = new Game({ seed: 3, humans: 0 }); for (let r = 0; r < 8; r++) { toLive(g); killSide(g, 1); g.step(); run(g, TIMES.end + 0.1); } expect(Math.max(...g.players.map((p) => p.money))).toBeLessThanOrEqual(16000); });
  it("time out is a defence win and surviving attackers get no loss bonus", () => {
    const g = new Game({ seed: 4, humans: 0 }); toLive(g); run(g, TIMES.round + 0.2);
    expect(g.lastRound?.reason).toBe("time"); expect(g.lastRound?.side).toBe(0);
    expect(g.players.filter((p) => g.side(p) === 1).every((p) => p.money === 800)).toBe(true);
  });
  it("plant → detonation is an attack win, defuse is a defence win", () => {
    for (const defuse of [false, true]) {
      const g = new Game({ seed: 5, humans: 0 }); toLive(g);
      const c = g.players.find((p) => p.resonator)!; c.x = 16.5; c.z = 22.5; c.y = 0; c.input = { ...emptyInput(), use: true };
      run(g, TIMES.plant + 0.2); c.input = emptyInput();
      expect(g.phase).toBe("planted"); expect(g.res.site).toBe("A");
      if (defuse) { const d = g.players.find((p) => g.side(p) === 0)!; d.x = c.x + 0.5; d.z = c.z; d.y = 0; d.input = { ...emptyInput(), use: true, yaw: Math.PI / 2, pitch: -1.2 }; run(g, TIMES.defuse + 0.3); expect(g.lastRound?.reason).toBe("defuse"); expect(g.lastRound?.side).toBe(0); }
      else { run(g, TIMES.fuse + 0.3); expect(g.lastRound?.reason).toBe("boom"); expect(g.lastRound?.side).toBe(1); }
    }
  });
  it("kit halves the defuse time", () => {
    const g = new Game({ seed: 6, humans: 0 }); toLive(g);
    const c = g.players.find((p) => p.resonator)!; c.x = 63.5; c.z = 24.5; c.y = 0; c.input = { ...emptyInput(), use: true }; run(g, TIMES.plant + 0.2); c.input = emptyInput();
    const d = g.players.find((p) => g.side(p) === 0)!; d.kit = true; d.x = c.x; d.z = c.z + 0.6; d.y = 0; d.input = { ...emptyInput(), use: true, pitch: -1.2 }; run(g, TIMES.defuseKit + 0.3);
    expect(g.lastRound?.reason).toBe("defuse");
  });
});

describe("nullpegel damage", () => {
  it("applies zones, armour and the helmet rule", () => {
    const g = new Game({ seed: 7, humans: 0 }); toLive(g);
    const [a, v] = [g.players.find((p) => g.side(p) === 1)!, g.players.find((p) => g.side(p) === 0)!];
    v.hp = 100; v.armor = 0; v.helmet = false; g.damage(v, a, 32, "legs", "lotse", false, 0, 0, 0); expect(v.hp).toBe(100 - 24);
    v.hp = 100; v.armor = 100; v.helmet = true; g.damage(v, a, 33, "head", "moewe", false, 0, 0, 0); expect(v.hp).toBeGreaterThan(0);
    v.hp = 100; v.armor = 100; v.helmet = true; g.damage(v, a, 36, "head", "brecher", false, 0, 0, 0); expect(v.alive).toBe(false);
    const v2 = g.players.filter((p) => g.side(p) === 0)[1]; v2.armor = 100; g.damage(v2, a, 118, "stomach", "leuchtturm", false, 0, 0, 0); expect(v2.alive).toBe(false);
    expect(a.stats.kills).toBe(2);
  });
  it("hitscan hits the head of a player in front", () => {
    const g = new Game({ seed: 8, humans: 0 }); toLive(g);
    const [a, v] = [g.players.find((p) => g.side(p) === 1)!, g.players.find((p) => g.side(p) === 0)!];
    a.x = 46.5; a.z = 28.5; a.y = 0; v.x = 46.5; v.z = 18.5; v.y = 0; v.helmet = false; v.armor = 0;
    for (const o of g.players) if (o !== a && o !== v) { o.x = 70 + o.id; o.z = 95; }
    const pitch = Math.atan2(v.y + v.height - 0.14 - a.eye, 10);
    g.bullet(a, "lotse", a.x, a.eye, a.z, 0, Math.sin(pitch), -Math.cos(pitch), true);
    expect(v.alive).toBe(false);
  });
  it("concrete stops bullets, wood lets them through", () => {
    const g = new Game({ seed: 9, humans: 0 }); toLive(g);
    const [a, v] = [g.players.find((p) => g.side(p) === 1)!, g.players.find((p) => g.side(p) === 0)!];
    for (const o of g.players) if (o !== a && o !== v) { o.x = 70 + o.id; o.z = 95; }
    // wooden partition inside the lock house (row z=40, x 40..46)
    a.x = 44.5; a.z = 44.5; a.y = 0; v.x = 44.5; v.z = 37.5; v.y = 0; v.armor = 0; v.hp = 100;
    g.bullet(a, "lotse", a.x, 1.2, a.z, 0, 0, -1, true); expect(v.hp).toBeLessThan(100);
    // concrete wall between pump hall and Schleusenplatz
    v.hp = 100; a.x = 31.5; a.z = 26.5; v.x = 25.5; v.z = 26.5;
    g.bullet(a, "leuchtturm", a.x, 1.2, a.z, -1, 0, 0, true); expect(v.hp).toBe(100);
  });
});

describe("nullpegel match flow", () => {
  const win = (g: Game, side: 0 | 1) => { toLive(g); killSide(g, side === 0 ? 1 : 0); g.step(); run(g, TIMES.end + 0.1); };
  it("swaps sides after 12 rounds and resets money", () => {
    const g = new Game({ seed: 10, humans: 0 }); const sq0Side = g.side(g.players[0]);
    for (let r = 0; r < 12; r++) win(g, 0);
    expect(g.side(g.players[0])).toBe(1 - sq0Side); expect(g.players.every((p) => p.money === ECON.start)).toBe(true);
  });
  it("goes to overtime at 12:12 and needs 16", () => {
    const g = new Game({ seed: 11, humans: 0 });
    for (let r = 0; r < 24; r++) { const s0 = g.score[0], s1 = g.score[1]; const squad: 0 | 1 = s0 <= s1 ? 0 : 1; const side = g.side(g.players.find((p) => p.squad === squad)!); win(g, side); }
    expect(g.score).toEqual([12, 12]); expect(g.overtime).toBe(1); expect(g.needed).toBe(16); expect(g.players.every((p) => p.money === 10000)).toBe(true);
  });
  it("short match ends at 7", () => {
    const g = new Game({ mode: "short", seed: 12, humans: 0 }); for (let r = 0; r < 7; r++) win(g, g.side(g.players.find((p) => p.squad === 0)!));
    const s = Math.max(...g.score); expect(s).toBe(7); expect(g.phase).toBe("over");
  });
});

describe("nullpegel bots", () => {
  it("play full rounds without getting stuck", () => {
    const g = new Game({ mode: "short", seed: 21, humans: 0, level: "normal" }); const d = new BotDirector(g, "normal");
    let guard = 0; while (g.phase !== "over" && guard++ < 64 * 60 * 30) { d.update(); g.step(); }
    expect(g.phase).toBe("over");
    expect(g.history.length).toBeGreaterThanOrEqual(7);
    const kills = g.players.reduce((s, p) => s + p.stats.kills, 0); expect(kills).toBeGreaterThan(20);
  }, 120000);
});
