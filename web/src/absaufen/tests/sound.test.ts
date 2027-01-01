import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { EMOTES, GAME_INFO, isDuet, ITEM_IDS, MOMENTS, TIMING, type GameId } from "../shared/balance";
import { buildLevel } from "../shared/halls";
import { chord, melody, SECTION_THEME, THEMES, type ThemeId } from "../client/engine/themes";
import { SOUND_NAMES, syllables } from "../client/engine/audio";
import { GALLERY, hallY, HALLS, setGates } from "../shared/level";
import { groundAt, HALL_GROUND, wallBetween } from "../client/ground";
import { headlines } from "../client/day";
import type { DayRow } from "../shared/protocol";
import { LANGUAGES, loadTexts } from "../client/i18n";
import { SCENES } from "../client/ui/Film";
import BAND from "../client/engine/band.json";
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

describe("recorded instruments and the film", () => {
  it("has notes for every instrument and drum of the band, in time order and never overlapping", () => {
    const v = BAND.voices as unknown as Record<string, [number, number, number][]>, used = new Set<string>();
    for (const t of Object.values(THEMES)) { used.add(t.bass.inst); used.add(t.comp.inst); used.add(t.lead.inst); if (t.second) used.add(t.second.inst); if (t.solo) used.add(t.solo); if (t.pad) used.add("pad"); for (const d of [...Object.keys(t.drums), ...Object.keys(t.rush.drums)]) used.add(d); }
    expect([...used, "cymbal", "brush", "snare", "tom"].filter((x) => !v[x]?.length)).toEqual([]);
    const rows = Object.values(v).flat().sort((a, b) => a[1] - b[1]); for (let i = 1; i < rows.length; i++) expect(rows[i][1]).toBeGreaterThan(rows[i - 1][1] + rows[i - 1][2]);
  });
  it("the film has one text per scene in every language and ends when the last scene ends", async () => {
    expect(SCENES.length).toBe(10); expect(SCENES.reduce((a, b) => a + b, 0)).toBe(63);
    for (const l of LANGUAGES) { const t = await loadTexts(l[0]); expect(t.film.scenes.length).toBe(10); for (const [a, b] of t.film.scenes) { expect(a.length).toBeGreaterThan(3); expect((a + b).length).toBeLessThan(145); } expect(t.harbour.steps3.length).toBe(3); }
  });
});

describe("sounds", () => {
  const have = new Set(SOUND_NAMES);
  it("has its own sound for every table, item and kind of floor", () => {
    const want = [...(Object.keys(GAME_INFO) as GameId[]).flatMap((g) => [`start_${g}`, `win_${g}`]), ...ITEM_IDS.map((i) => `use_${i}`), ...new Set(["planks", "tile", "wood", "sand", ...HALL_GROUND.flat()].map((g) => `step_${g}`))];
    expect(want.filter((w) => !have.has(w))).toEqual([]);
  });
  it("has a sound for everything the server reports", () => {
    const dir = "src/absaufen/server", silent = new Set(["ex_stone" /* every stone has a note of its own: ex_tone */, "teleport", "sit" /* sounds like the seat of the pawn press */, "aboard" /* getting into a car or a cart: the same seat */, "tap", "guest_say" /* the voice depends on the animal: blub */, "touch" /* sounds like the thing touched: whack, task, item or lever */]) /* a press sounds like the thing that was pressed */, files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith(".ts"));
    const sent = new Set(files.flatMap((f) => [...readFileSync(`${dir}/${f}`, "utf8").matchAll(/\bfx\("([a-z_0-9]+)"/g)].map((m) => m[1])));
    expect(sent.size).toBeGreaterThan(30); expect([...sent].filter((s) => !have.has(s) && !silent.has(s))).toEqual([]);
  });
  it("knows the floor under every step", () => {
    for (let h = 0; h < HALLS; h++) { expect(groundAt("run", 0, hallY(h))).toBe(HALL_GROUND[h][0]); expect(groundAt("run", 17, hallY(h) + GALLERY)).toBe(HALL_GROUND[h][1]); }
    expect(groundAt("run", 0, 60)).toBe("marble"); expect(groundAt("run", -9, hallY(2) + 0.8)).toBe("wood"); expect(groundAt("run", 17, hallY(3) + 1.7)).toBe("sand");
    expect(groundAt("harbour", 0, 0)).toBe("planks"); expect(groundAt("harbour", 0, 0, true)).toBe("wood"); expect(groundAt("lobby", 0, 0)).toBe("tile");
  });
  it("muffles voices behind walls and on other decks, not over a railing or across the hall", () => {
    const l = buildLevel(7, 0); setGates(l, { deck: 0 }, false, 0); const at = (x: number, z: number, y = 1.6) => ({ x, y, z });
    expect(wallBetween(l, at(0, 11), at(0, 14))).toBe(false); // the lift stands open
    const s = l.secret!, inside = at(s.chest.x, s.chest.z + 0.3, s.chest.y + 1.4); expect(wallBetween(l, inside, at(s.clue.x, s.clue.z + 1.5, s.clue.y + 1.4))).toBe(true);
    expect(wallBetween(l, at(-8, 9.5), at(8, 9.5))).toBe(false); expect(wallBetween(l, at(-1, 0), at(-1, 0, 6))).toBe(true); expect(wallBetween(l, at(14.8, 3, GALLERY + 1.6), at(13.8, 3, GALLERY + 1.6))).toBe(false);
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
    g.setMoney(5000); (g.room as unknown as { endRound(): void }).endRound(); g.each({ t: "lever" }); g.run(4 + TIMING.paid);
    expect(g.room.state.phase).toBe("harbour"); expect(g.room.state.day!.rows[g.ids[0]].bets).toBe(r.bets);
    g.sail(); expect(g.room.state.phase).toBe("round"); expect(g.room.state.day).toEqual({ round: 2, rows: {}, from: expect.any(Number), log: [] });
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

describe("bubble voices", () => {
  it("one blub per syllable, a breath between words, never endless", () => {
    expect(syllables("Hallo du!")).toEqual([1, 1, 1.6, 1]); expect(syllables("こんにちは").length).toBeGreaterThan(1); expect(syllables("?")).toEqual([1]); expect(syllables("blub ".repeat(60)).length).toBe(26);
  });
  it("the tune of the ship opens the music of all four halls, each time in another key or colour", () => {
    const steps = SECTION_THEME.map((id) => { const m = melody(THEMES[id].lead.notes, 4).slice(0, 8).flat(); return { rhythm: m.map((n) => `${n.at}/${n.len}`).join(), first: m[0].m, inst: THEMES[id].lead.inst }; });
    expect(new Set(steps.map((s) => s.rhythm)).size).toBe(1); expect(new Set(steps.map((s) => `${s.first}${s.inst}`)).size).toBe(4); for (const id of SECTION_THEME) expect(THEMES[id].hook).toBe(true);
  });
});
