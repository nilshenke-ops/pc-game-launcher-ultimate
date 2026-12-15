import { describe, expect, it } from "vitest";
import { describeEval, findFen, findPgn, mentionsStockfish } from "./jarvis-chess";

describe("jarvis chess", () => {
  it("finds a FEN in text", () => {
    expect(findFen("Analysiere: rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1 bitte")).toBe("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1");
    expect(findFen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -")).toBe("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    expect(findFen("Wie spielt man e4?")).toBeNull();
  });
  it("finds a game", () => {
    expect(findPgn("Analysiere meine Partie: 1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6")).toContain("1. e4");
    expect(findPgn("Was ist 1. e4?")).toBeNull();
  });
  it("describes evaluations", () => {
    expect(describeEval({ cp: 10, mate: null })).toContain("ausgeglichen");
    expect(describeEval({ cp: 250, mate: null })).toContain("Weiß");
    expect(describeEval({ cp: null, mate: -3 })).toContain("Schwarz setzt in 3");
    expect(mentionsStockfish("Hast du Stockfish?")).toBe(true);
  });
});
