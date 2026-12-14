import { describe, expect, it } from "vitest";
import { parseTvLine, splitPgn } from "./chess-watch";
import { chParsePgn } from "./chess-pgn";

describe("chess-watch", () => {
  it("reads TV feed lines", () => {
    const f = parseTvLine('{"t":"featured","d":{"id":"ab","orientation":"black","players":[{"color":"white","user":{"name":"A","title":"GM"},"rating":3000,"seconds":60},{"color":"black","user":{"name":"B"},"rating":2900,"seconds":59}],"fen":"8/8/8/8/8/8/8/K6k w - - 0 1"}}');
    expect(f && f.t === "featured" && f.white.name === "A" && f.black.rating === 2900 && f.flip).toBe(true);
    const m = parseTvLine('{"t":"fen","d":{"fen":"x w - - 0 1","lm":"e2e4","wc":30,"bc":29}}');
    expect(m).toEqual({ t: "fen", fen: "x w - - 0 1", lm: "e2e4", wc: 30, bc: 29 });
    expect(parseTvLine("nope")).toBeNull();
  });
  it("splits broadcast PGN into games", () => {
    const text = '[Event "T"]\n[White "A"]\n[Black "B"]\n\n1. e4 e5 *\n\n\n[Event "T"]\n[White "C"]\n[Black "D"]\n\n1. d4 d5 2. c4 *\n';
    const g = splitPgn(text).map(chParsePgn);
    expect(g.length).toBe(2);
    expect(g[1].tags.White).toBe("C");
    expect(g[1].san).toEqual(["d4", "d5", "c4"]);
  });
});
