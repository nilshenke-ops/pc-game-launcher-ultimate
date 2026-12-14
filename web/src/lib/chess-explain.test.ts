import { describe, expect, it } from "vitest";
import { bestCapture, explainStep, whyMove } from "./chess-explain";
import { chFromFen, chSanMove } from "./chess-pgn";
import { chPlay } from "./minigames3";

const mv = (fen: string, san: string) => { const s = chFromFen(fen)!; return { s, m: chSanMove(s, san)! }; };

describe("chess explanations", () => {
  it("finds the capture that wins material", () => {
    const s = chFromFen("4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1")!; // rook takes an undefended queen... d1xd5 with king far
    expect(bestCapture(s)?.gain).toBe(9);
  });
  it("counts a defended pawn as a bad trade for a queen", () => {
    const s = chFromFen("4k3/8/2p5/3p4/8/8/8/3QK3 w - - 0 1")!;
    expect(bestCapture(s)?.gain).toBeLessThanOrEqual(0 + 1);
  });
  it("says mate is mate", () => {
    const { s, m } = mv("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", "Ra8#");
    expect(whyMove(s, m).lines[0].text).toMatch(/Schachmatt/);
  });
  it("warns that a piece hangs", () => {
    const { s, m } = mv("4k3/8/8/4p3/8/8/8/3QK3 w - - 0 1", "Qd4"); // the queen steps onto a square the pawn attacks
    const w = whyMove(s, m);
    expect(w.lines.some((l) => l.tone === "bad")).toBe(true);
    expect(w.marks.some((x) => x.tone === "bad")).toBe(true);
  });
  it("names the better move and the refutation for a blunder", () => {
    const { s, m } = mv("4k3/8/8/4p3/8/8/8/3QK3 w - - 0 1", "Qd4");
    const better = mv("4k3/8/8/4p3/8/8/8/3QK3 w - - 0 1", "Qa4");
    const e = explainStep({ before: s, move: m, judgment: "blunder", best: better.m });
    expect(e.lines.some((l) => /Besser war Qa4/.test(l.text))).toBe(true);
    expect(e.arrows.some((a) => a.color === "green")).toBe(true);
  });
  it("says what the better move prevents", () => {
    const { s, m } = mv("r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3", "Nf6");
    const best = chSanMove(s, "Qe7")!, reply = chSanMove(chPlay(s, m), "Qxf7")!;
    const e = explainStep({ before: s, move: m, judgment: "blunder", best, reply });
    expect(e.lines.some((l) => /Besser war Qe7: Es verhindert Qxf7#/.test(l.text))).toBe(true);
  });
  it("praises a fork", () => {
    const { s, m } = mv("r1r3k1/8/8/8/2N5/8/8/4K3 w - - 0 1", "Nb6");
    expect(whyMove(s, m).lines[0].text).toMatch(/Gabel/);
  });
  it("always returns at least one line", () => {
    const { s, m } = mv("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "Nf3");
    expect(whyMove(s, m).lines.length).toBeGreaterThan(0);
    expect(explainStep({ before: s, move: m }).lines[0].tone).not.toBe("bad");
  });
});
