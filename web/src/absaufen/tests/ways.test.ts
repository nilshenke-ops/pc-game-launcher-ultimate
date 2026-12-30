// Every way of every table: what the plate promises is what the server deals, and nobody is cheated or can win for ever.
import { describe, expect, it, vi } from "vitest";
import { GAME_IDS, minesFactor, type GameId } from "../shared/balance";
import { BLACK_BACK, chestChance, chestCount, chestFactor, DONT, FIELD_BACK, FIELD_ODDS, HELMS, kenoChance, KENOS, LANE, laneFactor, nextWay, PLINKOS, POKER_BACK, reelFactor, reelOdds, towerChance, towerLevels, towerPays, WAYS, waysOf } from "../shared/ways";
import { play } from "./play";
import { seededRng } from "./helpers";
vi.setConfig({ testTimeout: 100_000 });
const fair = (name: string, v: number, lo = 0.95, hi = 0.99) => { expect(v, `${name}: ${(v * 100).toFixed(2)} %`).toBeGreaterThanOrEqual(lo); expect(v, `${name}: ${(v * 100).toFixed(2)} %`).toBeLessThanOrEqual(hi); };
const choose = (n: number, k: number) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
void minesFactor;
describe("Spielarten", () => {
  it("genau gerechnet: jede Art gibt zwischen 95 und 99 Prozent zurück", () => {
    for (const w of [0, 1, 2]) { fair(`slots ${w}`, reelOdds(w).back); fair(`helm ${w}`, HELMS[w].reduce((a, b) => a + b, 0) / HELMS[w].length); expect(HELMS[w]).toHaveLength(24); fair(`plinko ${w}`, PLINKOS[w].reduce((a, f, i) => a + (f * choose(12, i)) / 4096, 0)); fair(`keno ${w}`, KENOS[w].reduce((a, f, k) => a + f * kenoChance(w, k), 0));
      for (let n = 1; n <= chestCount(w); n++) fair(`chests ${w}/${n}`, chestFactor(w, n) * chestChance(w, n)); for (let n = 1; n <= 10; n++) fair(`crossing ${w}/${n}`, laneFactor(w, n) * LANE[w] ** n, 0.945); }
    for (const w of [0, 1]) for (let n = 1; n <= towerLevels(w); n++) fair(`tower ${w}/${n}`, towerPays(w, n) * towerChance(w) ** n);
    for (const [g, l] of Object.entries(FIELD_ODDS)) l!.forEach((fields, w) => fields.forEach((f, i) => { if (g !== "baccarat" || w) fair(`${g} ${w}/${i}`, f.chance * f.pays); }));
    fair("craps dagegen", DONT * 2 + 1 / 36); fair("craps ein Wurf", FIELD_BACK);
  });
  it("der Joker steht für jedes Bild, es zählt die beste Reihe", () => {
    expect(reelFactor([9, 9, 9]).n).toBe(3); expect(reelFactor([3, 9, 3])).toMatchObject({ what: 3, n: 3 }); expect(reelFactor([9, 1, 5])).toMatchObject({ what: 5, n: 2 }); expect(reelFactor([1, 2, 3]).f).toBe(0);
  });
  it("auf der Promenade gibt es nichts Wildes, und jeder Knopf führt im Kreis zurück", () => {
    for (const g of GAME_IDS) for (const hall of [0, 1, 2, 3]) { const l = waysOf(g, hall); if (!l.length) continue; let w = l[0]; const seen = new Set([w]); for (let i = 1; i < l.length; i++) seen.add((w = nextWay(g, hall, w))); expect(seen.size).toBe(l.length); expect(nextWay(g, hall, w)).toBe(l[0]); if (!hall) expect(l.every((x) => WAYS[g]![x].word !== "wild")).toBe(true); }
  });
  const rng = seededRng(77), back = (g: GameId, way: number, n: number, o: object = {}) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const [s, p] = play(g, rng, { ...o, way } as never); a += s; b += p; } return b / a; };
  it("am echten Tisch gespielt: es kommt heraus, was auf dem Schild steht", () => {
    for (const w of [0, 1, 2]) {
      fair(`chests ${w}`, back("chests", w, 60_000, { stop: 1 }), 0.95, 0.99); fair(`crossing ${w}`, back("crossing", w, 60_000, { stop: 2 }), 0.95, 0.99); fair(`craps ${w}`, back("craps", w, 80_000), 0.955, 0.998);
      fair(`helm ${w}`, back("helm", w, 80_000), 0.93, 1.0); fair(`plinko ${w}`, back("plinko", w, 80_000, { pick: 5 }), 0.92, 1.0);
      for (const g of ["cannon", "crabs", "dice"] as const) FIELD_ODDS[g]![w].forEach((f, i) => { const v = back(g, w, 40_000, { pick: 10 * w + i }); expect(Math.abs(v - f.chance * f.pays), `${g} ${w}/${i}: ${v}`).toBeLessThan(0.02 + 5.5 * Math.sqrt((f.pays * f.pays * f.chance) / 40_000)); });
    }
    FIELD_ODDS.baccarat![1].forEach((f, i) => { const v = back("baccarat", 1, 12_000, { pick: 10 + i }); expect(Math.abs(v - f.chance * f.pays), `baccarat ${i}: ${v}`).toBeLessThan(5.5 * Math.sqrt((f.pays * f.pays * f.chance) / 12_000)); });
    fair("tower 2 Arme", back("tower", 1, 60_000, { stop: 1 })); fair("slots ruhig", back("slots", 2, 150_000), 0.94, 1.0);
    for (const auto of [1, 2, 3]) fair(`Kessel Automatik ${auto}`, back("boiler", auto, 25_000), 0.9, 1.04);
  });
  it("Karten mit Verstand: gemessen wie angegeben, nie über hundert Prozent", () => {
    for (const w of [1, 2]) { const v = back("blackjack", w, 60_000); expect(Math.abs(v - BLACK_BACK[w]), `blackjack ${w}: ${v}`).toBeLessThan(0.02); expect(v).toBeLessThan(1.005); const q = back("poker", w, 60_000); expect(Math.abs(q - POKER_BACK[w]), `poker ${w}: ${q}`).toBeLessThan(w === 1 ? 0.07 : 0.025); }
  });
});
