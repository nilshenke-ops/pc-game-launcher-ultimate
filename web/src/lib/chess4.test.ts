import { describe, expect, it } from "vitest";
import { c4New, c4Play, c4Ranking, c4Resign, N4, type C4 } from "./chess4";

const at = (r: number, c: number) => r * N4 + c;
describe("chess for four – points, captures and ranking", () => {
  it("counts captured live pieces for the capturer and remembers them", () => {
    const s: C4 = { ...c4New(), b: Array(N4 * N4).fill("") };
    s.b[at(7, 7)] = "0R"; s.b[at(4, 7)] = "1N"; s.b[at(13, 7)] = "0K"; s.b[at(7, 0)] = "1K"; s.b[at(0, 7)] = "2K"; s.b[at(7, 13)] = "3K";
    const n = c4Play(s, at(7, 7), at(4, 7));
    expect(n.pts).toEqual([3, 0, 0, 0]);
    expect(n.cap?.[0]).toEqual(["1N"]);
  });
  it("a captured king knocks the player out, gives 20 points and is recorded in order", () => {
    const s: C4 = { ...c4New(), b: Array(N4 * N4).fill("") };
    s.b[at(7, 1)] = "0Q"; s.b[at(7, 0)] = "1K"; s.b[at(13, 7)] = "0K"; s.b[at(0, 7)] = "2K"; s.b[at(7, 13)] = "3K";
    const n = c4Play(s, at(7, 1), at(7, 0));
    expect(n.dead[1]).toBe(true); expect(n.out).toEqual([1]); expect(n.pts?.[0]).toBe(20);
  });
  it("resigning ends the turn and the last player standing wins; ranking puts the winner first and the first out last", () => {
    let s = c4New();
    s = c4Resign(s); expect(s.dead[0]).toBe(true); expect(s.turn).toBe(1);
    s = c4Resign(s); s = c4Resign(s);
    expect(s.over).toBe(true); expect(s.winner).toBe(3);
    expect(c4Ranking(s)).toEqual([3, 2, 1, 0]);
  });
  it("old saved states without points still play", () => {
    const s = c4New(); delete s.pts; delete s.cap; delete s.out;
    const pawn = s.b.findIndex((c) => c === "0P");
    const n = c4Play(s, pawn, pawn - N4);
    expect(n.pts).toEqual([0, 0, 0, 0]);
  });
});
