import { describe, expect, it } from "vitest";
import { chParsePgn } from "./chess-pgn";
import { countRatings, rateMoves } from "./chess-rating";

describe("rateMoves", () => {
  const g = chParsePgn("1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#");
  const ev = (cp: number, best?: string) => ({ cp, bestUci: best });
  it("book moves first, the best move gets a rating, a drop is a blunder", () => {
    const evals = [ev(20, "e2e4"), ev(30, "e7e5"), ev(20), ev(25), ev(30), ev(30, "g8f6"), ev(900, "d8d1"), ev(900)];
    const r = rateMoves(g.states, g.moves, g.san, evals);
    expect(r[0]).toBe("book");
    expect(r).toHaveLength(7);
    expect(r[5]).toBe("blunder");
  });
  it("counts per side", () => {
    const c = countRatings(["book", "book", "best", "blunder"], true);
    expect(c.w.book).toBe(1); expect(c.b.book).toBe(1); expect(c.w.best).toBe(1); expect(c.b.blunder).toBe(1);
  });
});
