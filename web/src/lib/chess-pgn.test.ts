import { describe, expect, it } from "vitest";
import { chAnalyse, chFen, chNew, chPlay } from "./minigames3";
import { chFromFen, chParsePgn, chPgn, chReport, chSanMove, chUci, chUciMove, judge, moveAccuracy, winPct } from "./chess-pgn";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

describe("FEN", () => {
  it("reads the start position and writes it back", () => {
    const s = chFromFen(START)!;
    expect(chFen(s)).toBe(START);
  });
  it("rejects nonsense", () => {
    expect(chFromFen("hello")).toBeNull();
    expect(chFromFen("8/8/8/8/8/8/8/8 w - - 0 1")).toBeNull(); // no kings
    expect(chFromFen("rnbqkbnr/ppppXppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")).toBeNull();
  });
});

describe("PGN", () => {
  const chesscom = `[Event "Live Chess"]
[Site "Chess.com"]
[White "Anna"]
[Black "Ben"]
[Result "1-0"]

1. e4 {[%clk 0:09:58]} 1... e5 {[%clk 0:09:57]} 2. Bc4 Nc6 3. Qh5 Nf6?? (3... g6 4. Qf3) 4. Qxf7# 1-0`;
  it("reads a Chess.com game with clocks, variations and marks", () => {
    const g = chParsePgn(chesscom);
    expect(g.error).toBeNull();
    expect(g.tags.White).toBe("Anna");
    expect(g.san).toEqual(["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qxf7#"]);
    expect(g.states.at(-1)!.over?.why).toBe("mate");
  });
  it("accepts 0-0 and promotions without =", () => {
    const s = chFromFen("4k3/1P6/8/8/8/8/8/4K2R w K - 0 1")!;
    expect(chSanMove(s, "0-0")).toBeTruthy();
    expect(chSanMove(s, "b8Q+")?.promo).toBe("q");
  });
  it("stops at an illegal move and reports it", () => {
    const g = chParsePgn("1. e4 e5 2. Ke3 Nc6");
    expect(g.san).toEqual(["e4", "e5"]);
    expect(g.error).toBe("Ke3");
  });
  it("starts from a FEN tag", () => {
    const g = chParsePgn(`[SetUp "1"]\n[FEN "4k3/8/4K3/8/8/8/8/7Q w - - 0 1"]\n\n1. Qh8#`);
    expect(g.error).toBeNull();
    expect(g.states.at(-1)!.over?.winner).toBe("w");
  });
  it("writes PGN that reads back the same", () => {
    const g = chParsePgn("1. d4 d5 2. c4 e6 3. Nc3 Nf6");
    const out = chPgn(g.san, { White: "A", Black: "B", Result: "*" });
    expect(out).toContain('[White "A"]');
    expect(chParsePgn(out).san).toEqual(g.san);
  });
});

describe("UCI", () => {
  it("turns UCI into moves, also castling and promotion", () => {
    const s = chNew();
    const m = chUciMove(s, "g1f3")!;
    expect(chUci(m)).toBe("g1f3");
    const c = chFromFen("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1")!;
    expect(chUci(chUciMove(c, "e1g1")!)).toBe("e1g1");
    expect(chUci(chUciMove(c, "e1h1")!)).toBe("e1g1");
    const p = chFromFen("4k3/P7/8/8/8/8/8/4K3 w - - 0 1")!;
    expect(chUciMove(p, "a7a8n")!.promo).toBe("n");
    expect(chUciMove(s, "e2e5")).toBeNull();
  });
});

describe("Lichess formulas", () => {
  it("winning chances are 50 at 0 and symmetric", () => {
    expect(winPct(0)).toBeCloseTo(50);
    expect(winPct(300) + winPct(-300)).toBeCloseTo(100);
    expect(winPct(5000)).toBeLessThan(100);
  });
  it("judges drops like Lichess", () => {
    expect(judge(60, 58)).toBeNull();
    expect(judge(60, 54)).toBe("inaccuracy");
    expect(judge(60, 49)).toBe("mistake");
    expect(judge(60, 40)).toBe("blunder");
    expect(moveAccuracy(50, 50)).toBe(100);
    expect(moveAccuracy(80, 20)).toBeLessThan(10);
  });
  it("reports a blunder and a lower accuracy for the side that made it", () => {
    const san = ["e4", "e5", "Qh5", "Ke7"];
    const r = chReport(san, [{ cp: 20 }, { cp: 30 }, { cp: 25 }, { cp: 10, best: "Nc6" }, { cp: 700 }]);
    expect(r.moves[3].judgment).toBe("blunder");
    expect(r.moves[3].best).toBe("Nc6");
    expect(r.count.b.blunder).toBe(1);
    expect(r.accuracy.w).toBeGreaterThan(r.accuracy.b);
  });
});

describe("analysis on the device", () => {
  it("finds a mate in one and scores it for White", () => {
    const s = chFromFen("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1")!;
    const r = chAnalyse(s, 1500);
    expect(chUci(r.best!)).toBe("a1a8");
    expect(r.mate).toBe(1);
  });
  it("sees that Black is winning after White hangs the queen", () => {
    let s = chNew();
    for (const u of ["e2e4", "e7e5", "d1h5", "b8c6", "h5e5", "c6e5"]) s = chPlay(s, chUciMove(s, u)!);
    expect(chAnalyse(s, 400).cp).toBeLessThan(-500);
  });
  it("a mated position scores as mate", () => {
    const g = chParsePgn("1. f3 e5 2. g4 Qh4#");
    const r = chAnalyse(g.states.at(-1)!, 100);
    expect(r.mate).toBe(0);
    expect(r.cp).toBeLessThan(0);
  });
});
