import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { EMOTES, GAME_INFO, isDuet, ITEM_IDS, MOMENTS, type GameId } from "../shared/balance";
import { buildLevel, harbourLevel, lobbyLevel } from "../shared/level";
import { chord, melody, SECTION_THEME, THEMES, type ThemeId } from "../client/engine/themes";
import { SOUND_NAMES } from "../client/engine/audio";
import { FLOOR_GROUND, groundAt, wallBetween } from "../client/ground";
import { headlines } from "../client/day";
import type { DayRow } from "../shared/protocol";
import { setup } from "./helpers";

const ids = Object.keys(THEMES) as ThemeId[];
describe("music", () => {
  it("has its own theme for the title, the harbour, four sections, the finale and each ending", () => {
    expect(ids.length).toBe(10); expect(new Set(SECTION_THEME).size).toBe(4);
    for (const e of ["saved", "rich", "sunk", "secret", "finale", "harbour"] as const) expect(THEMES[e]).toBeTruthy();
    expect(new Set(ids.map((i) => THEMES[i].lead.notes)).size).toBe(10); expect(new Set(ids.map((i) => JSON.stringify(THEMES[i].chords))).size).toBe(10);
  });
  it.each(ids)("%s: every bar adds up and tune and chords are equally long", (id) => {
    const t = THEMES[id], bars = melody(t.lead.notes, t.beats), chords = t.chords.trim().split(/\s+/);
    expect(bars.length).toBeGreaterThanOrEqual(8); expect(bars.length).toBe(chords.length); if (t.second) expect(melody(t.second.notes, t.beats).length).toBe(chords.length);
    for (const c of chords.flatMap((x) => x.split("/"))) expect(chord(c).tones.length).toBeGreaterThanOrEqual(3);
    for (const b of bars) for (const n of b) { expect(n.m).toBeGreaterThan(35); expect(n.m).toBeLessThan(100); expect(n.at + n.len).toBeLessThanOrEqual(t.beats + 1e-6); }
  });
});

describe("sounds", () => {
  const have = new Set(SOUND_NAMES);
  it("has its own sound for every table, item and kind of floor", () => {
    const want = [...(Object.keys(GAME_INFO) as GameId[]).flatMap((g) => [`start_${g}`, `win_${g}`]), ...ITEM_IDS.map((i) => `use_${i}`), ...new Set(Object.values(FLOOR_GROUND).map((g) => `step_${g}`))];
    expect(want.filter((w) => !have.has(w))).toEqual([]);
    for (let section = 0; section < 4; section++) for (let seed = 1; seed < 40; seed++) for (const m of buildLevel(seed, section).modules) expect(FLOOR_GROUND[m.floor.replace("floor_", "")], m.floor).toBeTruthy();
  });
  it("has a sound for everything the server reports", () => {
    const dir = "src/absaufen/server", silent = new Set(["teleport"]), files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith(".ts"));
    const sent = new Set(files.flatMap((f) => [...readFileSync(`${dir}/${f}`, "utf8").matchAll(/\bfx\("([a-z_0-9]+)"/g)].map((m) => m[1])));
    expect(sent.size).toBeGreaterThan(30); expect([...sent].filter((s) => !have.has(s) && !silent.has(s))).toEqual([]);
  });
  it("knows the floor under every step", () => {
    const l = buildLevel(7, 0); expect(groundAt(l, "run", 0, 3.4, 9.5)).toBe("metal"); expect(groundAt(l, "run", 0, 14, 0)).toBe("marble");
    for (const m of l.modules) expect(groundAt(l, "run", m.x + 1, m.y, 0)).toBe(FLOOR_GROUND[m.floor.replace("floor_", "")]);
    expect(groundAt(harbourLevel(0), "harbour", 0, 0, 0)).toBe("planks"); expect(groundAt(lobbyLevel(), "lobby", 0, 0, 0)).toBe("tile");
  });
  it("muffles voices behind walls and on other decks, not through the open doorway", () => {
    const l = buildLevel(7, 0), at = (x: number, z: number, y = 1.6) => ({ x, y, z });
    expect(wallBetween(l, at(-8, -6), at(-4, -6))).toBe(true); expect(wallBetween(l, at(-8, 0), at(-4, 0))).toBe(false); expect(wallBetween(l, at(-1, 0), at(-1, 0, 5))).toBe(true); expect(wallBetween(l, at(0, 1), at(3, 2))).toBe(false);
  });
});

describe("report of the day", () => {
  const row = (r: Partial<DayRow>): DayRow => ({ bets: 0, net: 0, win: 0, winGame: "", loss: 0, lossGame: "", chores: 0, ...r });
  it("names the right people and forgets who left", () => {
    const day = { round: 3, rows: { a: row({ bets: 9, net: -200, win: 50, winGame: "dice", loss: 180, lossGame: "slots" }), b: row({ bets: 2, net: 300, win: 300, winGame: "crabs", chores: 1 }), gone: row({ win: 9999, winGame: "dice", chores: 50, net: -9999, loss: 9999 }) }, photo: { pid: "gone", amount: 10 } };
    expect(headlines(day, ["a", "b"])).toEqual({ win: { pid: "b", amount: 300, game: "crabs" }, loss: { pid: "a", amount: 180, game: "slots" }, busy: { pid: "b", chores: 1, bets: 2 }, unlucky: { pid: "a", net: -200 } });
    expect(headlines(day, ["a", "gone"]).photo?.pid).toBe("gone"); expect(headlines(undefined, ["a"])).toEqual({}); expect(headlines({ round: 1, rows: {} }, ["a"])).toEqual({});
  });
  it("counts bets, results and jobs of the round and starts anew every round", () => {
    const g = setup(2); g.startRound(); g.setMoney(1000);
    for (let i = 0; i < 6; i++) { g.send(0, { t: "bet", table: g.table("dice"), amount: 20, pick: 0 }); g.run(14); }
    const d = g.room.state.day!, r = d.rows[g.ids[0]]; expect(d.round).toBe(1); expect(r.bets).toBeGreaterThan(2);
    expect(r.net).toBe(g.room.state.sums[g.ids[0]]); expect(r.win > 0 || r.loss > 0).toBe(true); expect(d.rows[g.ids[1]]).toBeUndefined();
    g.setMoney(5000); (g.room as unknown as { endRound(): void }).endRound(); g.each({ t: "lever" }); g.run(4);
    expect(g.room.state.phase).toBe("harbour"); expect(g.room.state.day!.rows[g.ids[0]].bets).toBe(r.bets);
    g.sail(); expect(g.room.state.phase).toBe("round"); expect(g.room.state.day).toEqual({ round: 2, rows: {} });
  });
});

describe("big moments", () => {
  const fx = (g: ReturnType<typeof setup>) => g.inbox.get("c0")!.filter((m) => m.t === "fx").map((m) => (m as { fx: string }).fx);
  it("the room falls silent for ALL, the till is empty once", () => {
    let broke = 0, big = 0;
    for (let seed = 1; seed < 9; seed++) {
      const g = setup(1, { seed }); g.startRound({ noLimit: true }); g.setMoney(900); g.inbox.get("c0")!.length = 0;
      g.send(0, { t: "bet", table: g.table("dice"), amount: 900, all: true, pick: 0 }); expect(fx(g).filter((f) => f === "hush").length).toBe(1);
      g.run(14); const l = fx(g); expect(900).toBeGreaterThan(g.room.state.bill * MOMENTS.win);
      if (g.room.ledger.money === 0) { broke++; expect(l.filter((f) => f === "broke").length).toBe(1); expect(l).toContain("bigloss"); g.run(5); expect(fx(g).filter((f) => f === "broke").length).toBe(1); }
      else { big++; expect(l.some((f) => f === "bigwin" || f === "jackpot")).toBe(true); expect(l).not.toContain("broke"); }
    }
    expect(broke).toBeGreaterThan(0); expect(big).toBeGreaterThan(0);
  });
  it("a small bet stays small", () => { const g = setup(1); g.startRound(); g.setMoney(900); g.inbox.get("c0")!.length = 0; g.send(0, { t: "bet", table: g.table("dice"), amount: 20, pick: 0 }); g.run(14); expect(fx(g).filter((f) => ["hush", "bigwin", "jackpot", "bigloss", "broke"].includes(f))).toEqual([]); });
  it("gestures for two have a sound", () => { for (const e of EMOTES.filter(isDuet)) expect(SOUND_NAMES).toContain(e); });
});
