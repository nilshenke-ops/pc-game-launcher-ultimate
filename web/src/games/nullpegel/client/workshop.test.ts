import { describe, expect, it } from "vitest";
import { cleanDeco, cleanWear, packDeco, packLook, readDeco, readLook } from "../sim/look";
import { WEAPONS } from "../sim/data";
import { Game } from "../sim/game";
import { EMBLEMS } from "./emblems";
import { COLLECTIONS, FINISHES, paint } from "./finishes";
import { CHARMS, FIGURES, GLOVES, KNIVES, MUSIC, THINGS, WEEK_STARS, buy, offers, owns, price, readProfile, reward, starsFor, take, thing, wear, weekly } from "./workshop";
import { PACKS, tune } from "./tunes";
import type { Piece } from "./tunes";

describe("Aussehen", () => {
  it("hat genug von allem, jedes mit eigenem Namen und Schlüssel", () => {
    expect(FINISHES.length).toBeGreaterThanOrEqual(120); expect(KNIVES).toHaveLength(10); expect(GLOVES).toHaveLength(12); expect(FIGURES).toHaveLength(10); expect(CHARMS).toHaveLength(12);
    expect(new Set(THINGS.map((t) => t.key)).size).toBe(THINGS.length); for (const l of [FINISHES, KNIVES, GLOVES, FIGURES, CHARMS, MUSIC, EMBLEMS]) expect(new Set(l.map((t) => t.name)).size).toBe(l.length);
    for (let c = 0; c < COLLECTIONS.length; c++) expect(FINISHES.filter((f) => f.col === c).length).toBeGreaterThan(3); expect(PACKS).toHaveLength(MUSIC.length - 1);
  });
  it("passt in eine Zahl und kommt gleich wieder heraus", () => {
    for (const l of [{ id: 0, wear: 0, seed: 0, form: 9 }, { id: 119, wear: 1, seed: 999, form: 0 }, { id: 42, wear: 0.37, seed: 5, form: 4 }]) expect(readLook(packLook(l))).toEqual(l);
    expect(readLook(7)).toEqual({ id: 7, wear: 0.36, seed: 370, form: 0 }); for (const x of [NaN, -5, Infinity]) expect(readLook(x).id).toBe(0);
  });
  it("Aufkleber überstehen den Weg, Unsinn nicht", () => {
    const d = { st: [{ e: 3, z: -120, y: 40, r: 45, s: 120, side: 1 as const, off: 30 }], charm: 4, count: 12 }; expect(readDeco(packDeco(d))).toEqual(d); expect(packDeco(cleanDeco(null))).toBe("");
    expect(readDeco("1,2," + "9,".repeat(400)).st).toHaveLength(0); expect(cleanDeco({ st: Array(9).fill({ e: 1 }) }).st).toHaveLength(5);
    const w = cleanWear({ skins: { lotse: 5, __proto__: 3, quatsch: 7, "1:brecher": 1e99 }, deco: { res: "0,-1,2,0,0,0,100,0,0" }, glove: 1e9, figure: "x" }, (k) => k === "res" || Object.hasOwn(WEAPONS, k)); expect(Object.keys(w.skins).every((k) => k === "lotse" || k === "1:brecher")).toBe(true); expect(w.deco.res).toBeTruthy(); expect(w.figure).toEqual([-1, -1]);
  });
  it("malt jede eigene Lackierung ohne Lücken", () => { const seen = new Set<string>(); for (const f of FINISHES) { const p = paint(f, 16); if (!p) continue; expect(p.length).toBe(16 * 16 * 4); seen.add(p.join()); } expect(seen.size).toBeGreaterThan(80); });
  it("übernimmt alte Spielstände", () => { const p = readProfile({ xp: 3000, equipped: { lotse: 3 }, knife: 1, glove: 1 }); expect(readLook(p.equipped.lotse!).id).toBe(3); expect(readLook(p.equipped.messer!).id).toBe(10); expect(p.stars).toBe(10); expect(p.glove).toBe(1); });
});
describe("Werkstatt", () => {
  const rich = { ...readProfile({ own: [] }), stars: 500 };
  it("hat jeden Tag acht Angebote, nichts davon schon im Besitz, jeden Tag andere", () => {
    const seen = new Set<string>(); for (let d = 20000; d < 20060; d++) { const o = offers(rich, d); expect(o).toHaveLength(8); expect(new Set(o).size).toBe(8); expect(o.some((t) => owns(rich, t))).toBe(false); expect(offers(rich, d)).toEqual(o); o.forEach((t) => seen.add(t.key)); } expect(seen.size).toBeGreaterThan(120);
  });
  it("nimmt genau den Preis, nur für Angebotenes, und das Regal bleibt danach stehen", () => {
    const o = offers(rich, 20000), t = o[3], n = buy(rich, t.key, 20000)!; expect(n.stars).toBe(500 - price(t)); expect(owns(n, t)).toBe(true); expect(offers(n, 20000)).toEqual(o); expect(buy(n, t.key, 20000)).toBeNull();
    const other = THINGS.find((x) => !owns(rich, x) && !o.includes(x))!; expect(buy(rich, other.key, 20000)).toBeNull(); expect(buy({ ...rich, stars: price(t) - 1 }, t.key, 20000)).toBeNull();
  });
  it("lässt jede Woche nach einem Match zwei von vier nehmen", () => {
    expect(weekly(rich, 20000).open).toBe(false); expect(take(rich, null, 20000)).toBeNull(); let p = reward(rich, 3, 20000); expect(p.stars).toBe(503); const w = weekly(p, 20000); expect(w.things).toHaveLength(4); expect(w.left).toBe(2);
    p = take(p, null, 20000)!; expect(p.stars).toBe(503 + WEEK_STARS); expect(take(p, null, 20000)).toBeNull(); const t = weekly(p, 20000).things.find((x) => typeof x !== "number")!; p = take(p, (t as { key: string }).key, 20000)!; expect(weekly(p, 20000).left).toBe(0); expect(weekly(p, 20000).things).toEqual(w.things); expect(weekly(p, 20007).open).toBe(false); expect(starsFor(13, true, true)).toBe(5);
  });
  it("alles ist mit der Zeit zu bekommen", () => { let p = { ...rich, stars: 1e6 }; for (let d = 20000; d < 20200; d++) for (const t of offers(p, d)) p = buy(p, t.key, d) ?? p; expect(THINGS.filter((t) => !owns(p, t))).toEqual([]); expect(offers(p, 20300)).toEqual([]); });
  it("ins Match kommt nur, was man besitzt", () => {
    const p = { ...readProfile({ own: ["f50"] }), equipped: { lotse: 50, brecher: 60, messer: packLook({ form: 2 }) }, deco: { lotse: "4,0,31,0,0,0,100,0,0", res: "0,-1,0,0,0,0,100,0,0" }, glove: 11, patch: 32, spray: 31, music: 5 };
    const w = wear(p, () => 77); expect(w.skins.lotse).toBe(packLook(readLook(50))); expect(readLook(w.skins.brecher!).id).toBe(0); expect(readLook(w.skins.messer!).form).toBe(0); expect(w.glove).toBe(0); const d = readDeco(w.deco.lotse); expect(d.count).toBe(77); expect(d.charm).toBe(owns(p, thing("c4")!) ? 4 : 0);
    const s = wear({ ...p, fav: ["f50"], shuffle: true }); expect(Object.keys(WEAPONS).filter((k) => k !== "zitterrochen").every((k) => readLook(s.skins[k]!).id === 50)).toBe(true);
  });
  it("jedes Musikpaket hat fünf Stücke ohne Aussetzer", () => { for (let n = 1; n <= PACKS.length; n++) for (const k of ["menu", "start", "tense", "win", "loss"] as Piece[]) { const d = tune(n, k, 4000); let peak = 0, sum = 0; for (const v of d) { peak = Math.max(peak, Math.abs(v)); sum += v * v; } expect(peak).toBeGreaterThan(0.5); expect(peak).toBeLessThan(0.65); expect(Math.sqrt(sum / d.length)).toBeGreaterThan(0.02); } });
});
describe("Sprühbild", () => {
  it("haftet nur auf ebener Wand in Reichweite und alle 15 Sekunden", () => {
    const g = new Game({ mode: "match", map: "siel", seed: 1, humans: 1 }), p = g.players[0], at = { x: p.x, z: p.z }; let hits = 0, far = 0;
    for (let i = 0; i < 1200; i++) {
      p.yaw = (i * 0.37) % 6.28; p.pitch = 0; p.x = at.x + ((i * 13) % 40) - 20; p.z = at.z + ((i * 7) % 24) - 12; p.sprayAt = 0; g.events.length = 0;
      if (!g.act(p, "spray")) { far++; continue; } hits++; expect(g.act(p, "spray")).toBe(false); const e = g.events.find((x) => x.t === "spray") as { x: number; y: number; z: number; nx: number; nz: number }; expect(Math.hypot(e.x - p.x, e.y - p.eye, e.z - p.z)).toBeLessThan(2.6);
    }
    expect(hits).toBeGreaterThan(5); expect(far).toBeGreaterThan(5); p.alive = false; p.sprayAt = 0; expect(g.act(p, "spray")).toBe(false);
  });
});
