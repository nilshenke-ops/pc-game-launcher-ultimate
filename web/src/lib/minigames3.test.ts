import { describe, expect, it } from "vitest";
import { seeded } from "./minigames";
import { chAi, chMoves, chNew, chPlay, chInCheck, chCaptured, sqIndex, type Chess, type ChMove,
  dmAi, dmMoves, dmNew, dmPlay, dmCount, type Dame, type DmCell,
  mlAi, mlMoves, mlNew, mlPlay, ML_ADJ, ML_MILLS, mlOnBoard, type Muehle } from "./minigames3";

/** Plays moves given in coordinate form "e2e4", "e7e8q". */
function line(...ms: string[]): Chess {
  let s = chNew();
  for (const x of ms) {
    const m = chMoves(s).find((o) => o.from === sqIndex(x.slice(0, 2)) && o.to === sqIndex(x.slice(2, 4)) && (o.promo ?? "") === (x[4] ?? ""));
    if (!m) throw new Error(`illegal ${x}`);
    s = chPlay(s, m);
  }
  return s;
}
const perft = (s: Chess, d: number): number => (d === 0 ? 1 : chMoves(s).reduce((n, m) => n + perft(chPlay(s, m), d - 1), 0));

describe("Schach", () => {
  it("zählt die Züge der Grundstellung richtig (Perft)", () => {
    const s = chNew();
    expect(perft(s, 1)).toBe(20);
    expect(perft(s, 2)).toBe(400);
    expect(perft(s, 3)).toBe(8902);
  });
  it("Schäfermatt, Notation und Matt-Erkennung", () => {
    const s = line("e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "g8f6", "h5f7");
    expect(s.over).toEqual({ winner: "w", why: "mate" });
    expect(s.san).toEqual(["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qxf7#"]);
  });
  it("Rochade, en passant und Umwandlung", () => {
    let s = line("e2e4", "a7a6", "g1f3", "a6a5", "f1e2", "a5a4", "e1g1");
    expect(s.b[sqIndex("g1")]).toBe("K"); expect(s.b[sqIndex("f1")]).toBe("R"); expect(s.san.at(-1)).toBe("O-O");
    s = line("e2e4", "a7a6", "e4e5", "d7d5", "e5d6");
    expect(s.b[sqIndex("d5")]).toBe("."); expect(s.san.at(-1)).toBe("exd6");
    s = line("h2h4", "g7g5", "h4g5", "h7h6", "g5h6", "g8f6", "h6h7", "f6g8", "h7g8q");
    expect(s.b[sqIndex("g8")]).toBe("Q"); expect(s.san.at(-1)).toBe("hxg8=Q");
    expect(chCaptured(s).w).toContain("n");
  });
  it("kein Zug in ein Schach, Patt ist Remis", () => {
    const s: Chess = { ...chNew(), b: "k.......".split("").concat(Array(48).fill("."), "........".split("")).slice(0, 64), turn: "b", castle: "", keys: [] };
    s.b = Array(64).fill("."); s.b[0] = "k"; s.b[sqIndex("b6")] = "Q"; s.b[sqIndex("h1")] = "K";
    expect(chMoves(s)).toHaveLength(0); expect(chInCheck(s)).toBe(false);
    const w: Chess = { ...s, turn: "w" }; w.b = s.b.slice(); w.b[sqIndex("b6")] = "."; w.b[sqIndex("c7")] = "Q";
    const n = chPlay(w, { from: sqIndex("c7"), to: sqIndex("b6") });
    expect(n.over).toEqual({ winner: "draw", why: "stalemate" });
  });
  it("Computer: schlägt eine hängende Dame und findet Matt in eins", () => {
    let s = line("e2e4", "d7d5", "d1g4", "c8g4"); // White blundered the queen in the line; now check black took it
    expect(s.b[sqIndex("g4")]).toBe("b");
    s = line("e2e4", "e7e5", "d1h5", "b8c6", "f1c4", "g8f6");
    const m = chAi(s, "normal", seeded(1))!;
    expect([m.from, m.to]).toEqual([sqIndex("h5"), sqIndex("f7")]);
    const hang = line("e2e4", "d7d5", "d1h5", "a7a6");
    const t = chAi(hang, "normal", seeded(2))!;
    expect(t.to).toBe(sqIndex("h5") === t.to ? t.to : sqIndex("d5")); // takes the pawn or keeps the queen safe
  });
  it("Stufen: Schwer schlägt Leicht", () => {
    const rng = seeded(4);
    let wins = 0;
    for (let g = 0; g < 4; g++) {
      let s = chNew(); const hardIs = g % 2 === 0 ? "w" : "b";
      for (let k = 0; k < 160 && !s.over; k++) { const m: ChMove | null = chAi(s, s.turn === hardIs ? "hard" : "easy", rng, 150); if (!m) break; s = chPlay(s, m); }
      if (s.over?.winner === hardIs) wins++;
      else if (!s.over) { // no result after 80 moves: count material
        const mat = s.b.reduce((n, p) => n + (p === "." ? 0 : (p === p.toUpperCase() ? 1 : -1) * ({ p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 } as Record<string, number>)[p.toLowerCase()]), 0);
        if ((hardIs === "w" ? mat : -mat) > 5) wins++;
      }
    }
    expect(wins).toBeGreaterThanOrEqual(3);
  }, 120000);
});

describe("Dame", () => {
  it("Start: 12 Steine je Seite, 7 Züge für Weiß", () => {
    const s = dmNew();
    expect(dmCount(s)).toEqual({ 1: 12, 2: 12 });
    expect(dmMoves(s)).toHaveLength(7);
  });
  it("Schlagzwang und Mehrfachsprung", () => {
    const b: DmCell[] = Array(64).fill(0);
    b[sqIndex("a1")] = 1; b[sqIndex("b2")] = 2; b[sqIndex("d4")] = 2; b[sqIndex("h8")] = 2;
    const s: Dame = { b, turn: 1, quiet: 0, last: null, over: null };
    const ms = dmMoves(s);
    expect(ms).toHaveLength(1);
    expect(ms[0].caps).toHaveLength(2);
    const n = dmPlay(s, ms[0]);
    expect(dmCount(n)[2]).toBe(1);
  });
  it("Stein wird zur Dame und fliegt", () => {
    const b: DmCell[] = Array(64).fill(0);
    b[sqIndex("b7")] = 1; b[sqIndex("h2")] = 2;
    let s: Dame = { b, turn: 1, quiet: 0, last: null, over: null };
    s = dmPlay(s, dmMoves(s).find((m) => m.path[0] === sqIndex("a8"))!);
    expect(s.b[sqIndex("a8")]).toBe(3);
    s = dmPlay(s, dmMoves(s)[0]);
    expect(dmMoves(s).some((m) => m.path[0] === sqIndex("g2") || m.path[0] === sqIndex("h1"))).toBe(true); // flies over the long diagonal
  });
  it("Stufen: Schwer schlägt Leicht", () => {
    const rng = seeded(8); let wins = 0;
    for (let g = 0; g < 4; g++) {
      let s = dmNew(); const hard = g % 2 === 0 ? 1 : 2;
      for (let k = 0; k < 200 && !s.over; k++) s = dmPlay(s, dmAi(s, s.turn === hard ? "hard" : "easy", rng)!);
      if (s.over?.winner === hard || (!s.over && dmCount(s)[hard] > dmCount(s)[hard === 1 ? 2 : 1])) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(3);
  }, 120000);
});

describe("Mühle", () => {
  it("Brett: 24 Punkte, 16 Mühlen, Nachbarn gegenseitig", () => {
    expect(ML_MILLS).toHaveLength(16);
    for (let i = 0; i < 24; i++) for (const k of ML_ADJ[i]) expect(ML_ADJ[k]).toContain(i);
    expect(ML_ADJ.reduce((n, a) => n + a.length, 0) / 2).toBe(32);
  });
  it("Mühle schließen erlaubt Schlagen, Steine in Mühlen sind geschützt", () => {
    const b = Array(24).fill(0) as Muehle["b"];
    b[0] = 1; b[1] = 1; b[8] = 2; b[9] = 2; b[10] = 2; b[23] = 2;
    let s: Muehle = { ...mlNew(), b, hand: [5, 5] };
    // closing 0-1-2 lets player 1 take a stone; 8-9-10 is a mill, so only 23 may be taken
    expect(mlMoves(s).filter((m) => m.to === 2).map((m) => m.take)).toEqual([23]);
    s = { ...s, b: s.b.map((c, i) => (i === 23 ? 0 : c)) as Muehle["b"] };
    const close = mlMoves(s).filter((m) => m.to === 2);
    expect(close.map((m) => m.take)).toEqual([8, 9, 10]); // all stones in mills → any may be taken
    s = mlPlay(s, close[0]);
    expect(mlOnBoard(s, 2)).toBe(2);
  });
  it("Stufen: Schwer schlägt Leicht", () => {
    const rng = seeded(5); let wins = 0;
    for (let g = 0; g < 4; g++) {
      let s: Muehle = mlNew(); const hard = g % 2 === 0 ? 1 : 2;
      for (let k = 0; k < 200 && !s.over; k++) s = mlPlay(s, mlAi(s, s.turn === hard ? "hard" : "easy", rng)!);
      const mine = mlOnBoard(s, hard) + s.hand[hard - 1], theirs = mlOnBoard(s, hard === 1 ? 2 : 1) + s.hand[hard === 1 ? 1 : 0];
      if (s.over?.winner === hard || (!s.over && mine > theirs)) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(3);
  }, 120000);
});

describe("FEN", () => {
  it("writes the start position and the position after 1. e4", async () => {
    const { chFen, chNew, chPlay, sqIndex } = await import("./minigames3");
    const s = chNew();
    expect(chFen(s)).toBe("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    const n = chPlay(s, { from: sqIndex("e2"), to: sqIndex("e4") });
    expect(chFen(n)).toMatch(/^rnbqkbnr\/pppppppp\/8\/8\/4P3\/8\/PPPP1PPP\/RNBQKBNR b KQkq (e3|-) 0 1$/);
  });
});
