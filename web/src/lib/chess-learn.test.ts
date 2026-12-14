import { describe, expect, it } from "vitest";
import { chNew, chPlay } from "./minigames3";
import { chFromFen, chSanMove, chUciMove } from "./chess-pgn";
import { ENDGAMES, MIDGAME, OPENINGS, TACTICS, chessStats, openingOf } from "./chess-learn";
import type { SavedGame } from "./chess-library";

describe("openings", () => {
  for (const o of OPENINGS) it(`${o.name}: every move is legal`, () => {
    let s = chNew();
    for (const m of o.moves) { const mv = chSanMove(s, m); expect(mv, `${o.name}: ${m}`).not.toBeNull(); s = chPlay(s, mv!); }
    expect(o.plans.length).toBeGreaterThanOrEqual(3);
    expect(o.mistakes.length).toBeGreaterThanOrEqual(2);
  });
  it("recognises the longest matching opening", () => {
    expect(openingOf(["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3"])).toBe("Sizilianische Verteidigung");
    expect(openingOf(["h4"])).toBe("Kadas-Eröffnung");
    expect(openingOf(["Kh1"])).toBeNull();
    // the Nimzo-Indian reached by another move order
    expect(openingOf(["c4", "e6", "Nc3", "Nf6", "d4", "Bb4"])).toBe("Nimzo-Indische Verteidigung");
  });
});

describe("tactics", () => {
  for (const x of TACTICS) it(`${x.id}: legal solution that ends as described`, () => {
    let s = chFromFen(x.fen)!;
    expect(s).not.toBeNull();
    x.solution.forEach((u, i) => { const m = chUciMove(s, u); expect(m, `${x.id}: ${u}`).not.toBeNull(); s = chPlay(s, m!); if (i === 0 && x.theme === "Matt in 1") expect(s.over?.why).toBe("mate"); });
    if (x.theme.startsWith("Matt")) expect(s.over?.why).toBe("mate");
    if (x.theme === "Gabel") expect(s.b.filter((p) => p === "r").length).toBe(0);
  });
});

describe("middlegame", () => {
  for (const x of MIDGAME) it(`${x.id}: legal solution`, () => {
    let s = chFromFen(x.fen)!;
    expect(s).not.toBeNull();
    for (const u of x.solution) { const m = chUciMove(s, u); expect(m, `${x.id}: ${u}`).not.toBeNull(); s = chPlay(s, m!); }
    if (x.theme === "Erstickungsmatt" || x.theme === "Grundreihe") expect(s.over?.why).toBe("mate");
  });
});

describe("endgames", () => {
  for (const e of ENDGAMES) it(`${e.id}: a valid position with the right side to move`, () => {
    const s = chFromFen(e.fen);
    expect(s).not.toBeNull();
    expect(s!.turn).toBe(e.side);
    expect(s!.over).toBeNull();
    expect(e.tips.length).toBeGreaterThanOrEqual(2);
  });
});

describe("stats", () => {
  const g = (result: string, me: "w" | "b" | "both", san = ["e4"], at = 1): SavedGame => ({ id: String(at), at, white: "a", black: "b", result, san, mode: "cpu", me });
  it("counts wins, losses, draws and the best streak for your colour only", () => {
    const st = chessStats([g("1-0", "w", ["e4"], 1), g("1-0", "w", ["e4"], 2), g("0-1", "w", ["d4"], 3), g("0-1", "b", ["d4"], 4), g("1/2-1/2", "b", ["e4"], 5), g("1-0", "both", ["e4"], 6), g("*", "w", ["e4"], 7)], () => null);
    expect([st.games, st.w, st.l, st.d]).toEqual([5, 3, 1, 1]);
    expect(st.bestStreak).toBe(2);
    expect(st.winRate).toBe(60);
    expect([st.asWhite, st.asBlack]).toEqual([3, 2]);
  });
});
