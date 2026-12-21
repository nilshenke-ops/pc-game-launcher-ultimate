import { describe, expect, it } from "vitest";
import { dailyPick, EMPTY_PLAYS, matchGame, randomGame, recordPlay, toggleId } from "./mg-hub";

describe("Minispiele-Hub", () => {
  it("merkt zuletzt gespielt und zählt", () => {
    let p = recordPlay(EMPTY_PLAYS, "snake"); p = recordPlay(p, "golf"); p = recordPlay(p, "snake");
    expect(p.recent).toEqual(["snake", "golf"]); expect(p.count).toEqual({ snake: 2, golf: 1 });
    let q = EMPTY_PLAYS; for (let i = 0; i < 12; i++) q = recordPlay(q, `g${i}`, 8); expect(q.recent.length).toBe(8);
  });
  it("Favoriten umschalten", () => { expect(toggleId(["a"], "b")).toEqual(["a", "b"]); expect(toggleId(["a", "b"], "a")).toEqual(["b"]); });
  it("Spiel des Tages ist stabil und wechselt", () => {
    const ids = ["a", "b", "c", "d", "e"];
    expect(dailyPick(ids, new Date(2026, 11, 21, 8))).toBe(dailyPick(ids, new Date(2026, 11, 21, 22)));
    for (let d = 1; d < 60; d++) expect(dailyPick(ids, new Date(2026, 0, d))).not.toBe(dailyPick(ids, new Date(2026, 0, d - 1)));
    expect(dailyPick([], new Date())).toBeUndefined();
  });
  it("Zufall meidet das letzte Spiel", () => { for (let i = 0; i < 20; i++) expect(randomGame(["a", "b"], "a")).toBe("b"); expect(randomGame(["a"], "a")).toBe("a"); });
  it("Suche", () => { expect(matchGame("schach", ["Schach", "Brett"])).toBe(true); expect(matchGame("fussball", ["Fußball"])).toBe(true); expect(matchGame("muhle brett", ["Mühle", "Brettspiel"])).toBe(true); expect(matchGame("xyz", ["Snake"])).toBe(false); });
});
import { bumpStreak, EMPTY_STREAK, liveStreak, topPlayed } from "./mg-hub";
describe("Tages-Serie", () => {
  it("zählt Folgetage und setzt bei Lücke zurück", () => {
    let s = bumpStreak(EMPTY_STREAK, "2026-12-30"); s = bumpStreak(s, "2026-12-31"); s = bumpStreak(s, "2027-01-01"); s = bumpStreak(s, "2027-01-01");
    expect(s).toEqual({ last: "2027-01-01", cur: 3, best: 3 });
    expect(liveStreak(s, "2027-01-02")).toBe(3); expect(liveStreak(s, "2027-01-03")).toBe(0);
    expect(bumpStreak(s, "2027-01-05")).toEqual({ last: "2027-01-05", cur: 1, best: 3 });
  });
  it("meistgespielt", () => { expect(topPlayed({ a: 1, b: 5, c: 5 }, 2)).toEqual([["b", 5], ["c", 5]]); });
});
