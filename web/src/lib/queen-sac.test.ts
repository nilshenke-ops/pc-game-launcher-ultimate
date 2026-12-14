import { describe, expect, it } from "vitest";
import { chFromFen } from "./chess-pgn";
import { chMoves } from "./minigames3";
import { isQueenSac } from "./chess-rating";

describe("Damenopfer", () => {
  const s = chFromFen("4k3/8/2p5/8/8/8/8/3QK3 w - - 0 1")!;
  const mv = (to: number) => chMoves(s).find((m) => m.from === 59 && m.to === to)!;
  it("erkennt die Dame auf einem Feld, wo ein Bauer sie nimmt", () => expect(isQueenSac(s, mv(27))).toBe(true));
  it("ein sicherer Damenzug ist kein Opfer", () => expect(isQueenSac(s, mv(51))).toBe(false));
});
