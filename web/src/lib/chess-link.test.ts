// Pasting a link from Chess.com ("Teilen" there) opens exactly this game here.
import { afterEach, describe, expect, it, vi } from "vitest";
import { chessComGameById, gameLink } from "./chess-online";
import { chParsePgn } from "./chess-pgn";
import { rateMoves } from "./chess-rating";

describe("Partie-Link", () => {
  it("reads every form of link, also out of a shared text with the names", () => {
    for (const u of ["https://www.chess.com/game/live/140000000123", "chess.com/live/game/140000000123?username=nils", "https://www.chess.com/analysis/game/live/140000000123/review", "https://www.chess.com/de/game/140000000123", "https://www.chess.com/analysis/game/live/140000000123?tab=review"])
      expect(gameLink(u), u).toMatchObject({ source: "chesscom", id: "140000000123" });
    expect(gameLink("https://www.chess.com/game/daily/77777")).toMatchObject({ id: "77777", daily: true });
    expect(gameLink("Check out this #chess game: NilsH vs Gegner_1 - https://www.chess.com/game/live/140000000123")).toMatchObject({ id: "140000000123", names: ["NilsH", "Gegner_1"] });
    expect(gameLink("https://lichess.org/AbCdEfGh/black#12")).toMatchObject({ source: "lichess", id: "AbCdEfGh" });
    for (const u of ["https://www.chess.com/member/nils", "https://evil.com/game/live/123456", "1. e4 e5", "https://lichess.org/training", "https://lichess.org/analysis"]) expect(gameLink(u), u).toBeNull();
  });
  afterEach(() => vi.unstubAllGlobals());
  it("finds an old game without reading every month", async () => {
    const months = Array.from({ length: 60 }, (_, i) => `https://api.chess.com/pub/player/nils/games/${2021 + Math.floor(i / 12)}/${String((i % 12) + 1).padStart(2, "0")}`), asked: string[] = [];
    const game = (id: number) => ({ url: `https://www.chess.com/game/live/${id}`, pgn: '[Result "1-0"]\n\n1. e4 e5 1-0', end_time: 1, time_class: "blitz", rules: "chess", white: { username: "nils", rating: 1 }, black: { username: "x", rating: 2 } });
    vi.stubGlobal("fetch", async (u: string) => { asked.push(u); if (u.endsWith("archives")) return Response.json({ archives: months }); const i = months.indexOf(u); return Response.json({ games: i % 7 === 3 ? [] : [game(i * 1000 + 1), game(i * 1000 + 500)] }); });
    expect((await chessComGameById("nils", { source: "chesscom", id: "12500" })).url).toContain("/12500"); expect(asked.length).toBeLessThan(14);
    await expect(chessComGameById("nils", { source: "chesscom", id: "12400" })).rejects.toMatchObject({ kind: "notfound" });
  });
  it("marks the only good move", () => {
    const g = chParsePgn("1. a3 a6 2. h3 h6 3. Nc3 Nc6 4. Nf3 Nf6 5. e4"), base = { cp: 0, bestUci: "e2e4" };
    const ev = g.states.map(() => ({ cp: 0 }) as { cp: number; bestUci?: string; second?: { cp: number } }); ev[8] = { ...base, second: { cp: -300 } };
    expect(rateMoves(g.states, g.moves, g.san, ev)[8]).toBe("only");
    ev[8] = { ...base, second: { cp: -20 } }; expect(rateMoves(g.states, g.moves, g.san, ev)[8]).toBe("best");
  });
  it("a queen given away for a forced mate is brilliant, also when the game was won already", () => {
    const g = chParsePgn("1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#");
    const ev = g.states.map(() => ({ cp: 900 }) as { cp: number | null; mate?: number; bestUci?: string }); ev[30] = { cp: null, mate: 2, bestUci: "b3b8" }; ev[31] = { cp: null, mate: 1 };
    expect(g.san[30]).toBe("Qb8+"); expect(rateMoves(g.states, g.moves, g.san, ev)[30]).toBe("brilliant");
  });
  it("is fair: who still wins clearly has not blundered", async () => {
    const { judge } = await import("./chess-pgn");
    expect(judge(97, 88)).toBeNull(); expect(judge(97, 82)).toBe("inaccuracy"); expect(judge(97, 72)).toBe("mistake"); expect(judge(97, 55)).toBe("blunder"); expect(judge(60, 40)).toBe("blunder");
  });
  it("a link shared from the phone goes to the analysis, everything else to the inbox", async () => {
    const { sharedTo } = await import("./shared-link");
    expect(sharedTo("Check out this #chess game: A_1 vs B_2 - https://www.chess.com/game/live/140000000123")).toBe("#/schach");
    expect(sharedTo("https://www.youtube.com/watch?v=x")).toBe("#/inbox");
  });
});
