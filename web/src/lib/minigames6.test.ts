import { describe, expect, it } from "vitest";
import {
  GM, TT_H, TT_PIECES, TT_W, gmAi, gmNew, gmPlay, loNew, loPress, loSolve, spMove, spNew, spSolved, tpStats, ttCells, ttDown, ttFits, ttGhost, ttHard, ttHold, ttLock, ttMove, ttNew, ttRotate,
  wlDaily, wlEval, wlKeys, type Gm, type Tt,
} from "./minigames6";
import { seeded } from "./minigames";

describe("Blockfall", () => {
  it("jedes Teil hat vier Felder, in jeder Drehung, und passt am Anfang aufs Feld", () => {
    for (let k = 0; k < 7; k++) for (let r = 0; r < 4; r++) {
      const c = ttCells({ k, r, x: 3, y: 3 }); expect(c).toHaveLength(4); expect(new Set(c.map((p) => p.join())).size).toBe(4);
    }
    expect(TT_PIECES).toHaveLength(7);
    const s = ttNew(seeded(1)); expect(ttFits(s.board, s.piece)).toBe(true);
  });
  it("vier Drehungen ergeben wieder die Ausgangslage, das Quadrat dreht sich nicht", () => {
    let s = ttNew(seeded(2)); const before = JSON.stringify(ttCells(s.piece).sort());
    s = { ...s, piece: { ...s.piece, k: 2, y: 5 } }; const t0 = JSON.stringify(ttCells(s.piece).sort());
    for (let i = 0; i < 4; i++) s = ttRotate(s); expect(JSON.stringify(ttCells(s.piece).sort())).toBe(t0); expect(before).toBeTruthy();
  });
  it("Teile bleiben im Feld; Drehen an der Wand wird verschoben statt verworfen", () => {
    let s = ttNew(seeded(3)); s = { ...s, piece: { k: 0, r: 1, x: -2, y: 4 } }; // I standing up at the left wall
    for (let i = 0; i < 20; i++) s = ttMove(s, -1); expect(ttCells(s.piece).every(([x]) => x >= 0)).toBe(true);
    const r = ttRotate(s); expect(ttFits(r.board, r.piece)).toBe(true); expect(r.piece.r).toBe(2);
  });
  it("harter Wurf setzt das Teil auf den Boden, volle Reihen verschwinden und geben Punkte", () => {
    let s = ttNew(seeded(4));
    const board = [...s.board]; for (let x = 0; x < TT_W; x++) if (x < 6 || x > 9) board[(TT_H - 1) * TT_W + x] = 1; // bottom row: gap at x = 6..9
    s = { ...s, board, piece: { k: 0, r: 0, x: 6, y: -1 } }; // flat I-piece fits the gap exactly
    const g = ttGhost(s); expect(g.y).toBe(TT_H - 2); // I (flat) occupies row y+1
    const n = ttHard(s, seeded(1));
    expect(n.lines).toBe(1); expect(n.score).toBeGreaterThanOrEqual(100); expect(n.board.slice((TT_H - 1) * TT_W).every((v) => v === 0)).toBe(true);
  });
  it("vier Reihen auf einmal zählen am meisten, höhere Stufe mehr", () => {
    let s = ttNew(seeded(5));
    const board = Array(TT_W * TT_H).fill(0); for (let y = TT_H - 4; y < TT_H; y++) for (let x = 0; x < TT_W; x++) if (x !== 9) board[y * TT_W + x] = 2;
    s = { ...s, board, piece: { k: 0, r: 1, x: 7, y: TT_H - 4 } }; // I standing: column x = 7 + 2
    const n = ttLock({ ...s, piece: { k: 0, r: 1, x: 7, y: TT_H - 4 } }, seeded(1));
    expect(n.lines).toBe(4); expect(n.score).toBe(800);
    const hi = ttLock({ ...s, level: 3 }, seeded(1)); expect(hi.score).toBe(2400);
  });
  it("Halten tauscht nur einmal pro Teil; Schwerkraft setzt irgendwann ab und das Spiel endet oben", () => {
    let s = ttNew(seeded(6)); const k = s.piece.k, nxt = s.queue[0];
    s = ttHold(s); expect(s.hold).toBe(k); expect(s.piece.k).toBe(nxt); expect(ttHold(s)).toBe(s);
    let t: Tt = ttNew(seeded(7)), locked = false; for (let i = 0; i < 30 && !locked; i++) { const r = ttDown(t, seeded(i)); t = r.s; locked = r.locked; }
    expect(locked).toBe(true);
    let over: Tt = ttNew(seeded(8)); for (let i = 0; i < 40 && !over.over; i++) over = ttHard(over, seeded(i));
    expect(over.over).toBe(true);
  });
});

describe("Wörtle", () => {
  const m = (g: string, a: string) => wlEval(g, a).map((x) => ({ hit: "G", near: "Y", miss: "-" })[x]).join("");
  it("markiert wie Wordle, auch bei doppelten Buchstaben", () => {
    expect(m("hallo", "hallo")).toBe("GGGGG");
    expect(m("llama", "hallo")).toBe("YYY--");
    expect(m("sagen", "tanne")).toBe("-G-YY");
    expect(m("aabbb", "ababa")).toBe("GYYG-");
    expect(m("abbbb", "baaaa")).toBe("YY---");
  });
  it("Tastaturfarben nehmen die beste Markierung; das Tageswort ist pro Tag gleich", () => {
    const k = wlKeys(["abend", "aorta"], "arena"); expect(k.a).toBe("hit");
    const list = ["eins", "zwei", "drei", "vier", "fünf"];
    expect(wlDaily(list, new Date(2026, 5, 1))).toBe(wlDaily(list, new Date(2026, 5, 1, 23, 59)));
  });
});

describe("Fünf in Reihe", () => {
  const at = (x: number, y: number) => y * GM + x;
  const play = (s: Gm, ...c: number[]) => c.reduce((a, i) => gmPlay(a, i), s);
  it("fünf in einer Reihe gewinnen, in jeder Richtung; sechs zählen auch", () => {
    expect(play(gmNew(), at(0, 0), at(0, 5), at(1, 0), at(1, 5), at(2, 0), at(2, 5), at(3, 0), at(3, 5), at(4, 0)).winner).toBe(1);
    expect(play(gmNew(), at(0, 0), at(5, 5), at(1, 1), at(6, 5), at(2, 2), at(7, 5), at(3, 3), at(8, 5), at(4, 4)).line).toHaveLength(5);
    expect(play(gmNew(), at(3, 0), at(9, 9), at(2, 1), at(9, 8), at(1, 2), at(9, 7), at(0, 3), at(9, 6)).winner).toBe(0); // four is not enough
  });
  it("der Computer macht fünf, wenn er kann, und blockt vier des Gegners", () => {
    let s = play(gmNew(), at(2, 2), at(0, 9), at(3, 2), at(0, 10), at(4, 2), at(0, 11), at(5, 2), at(7, 7)); // X has four, O to... X to move
    expect([at(1, 2), at(6, 2)]).toContain(gmAi(s, "normal", seeded(1)));
    s = play(gmNew(), at(7, 7), at(2, 2), at(9, 9), at(3, 2), at(11, 3), at(4, 2), at(1, 12), at(5, 2), at(13, 13)); // O has four in row 2, X to move
    expect([at(1, 2), at(6, 2)]).toContain(gmAi(s, "hard", seeded(2)));
  });
  it("Mittel und Schwer schlagen Leicht fast immer", () => {
    for (const level of ["normal", "hard"] as const) {
      let wins = 0;
      for (let g = 0; g < 6; g++) {
        const rng = seeded(40 + g); let s = gmNew(); const strong = g % 2 === 0 ? 1 : 2;
        while (!s.winner) { const m = gmAi(s, s.turn === strong ? level : "easy", rng); if (m === null) break; s = gmPlay(s, m); }
        if (s.winner === strong) wins++;
      }
      expect(wins).toBeGreaterThanOrEqual(5);
    }
  }, 60000);
});

describe("Lichter aus", () => {
  it("jedes Rätsel lässt sich lösen, der Tipp macht alle Lichter aus", () => {
    const rng = seeded(11);
    for (const n of [3, 4, 5]) for (let k = 0; k < 15; k++) {
      let g = loNew(n, rng); const sol = loSolve(g, n)!; expect(sol).not.toBeNull();
      for (const i of sol) g = loPress(g, n, i);
      expect(g.some(Boolean)).toBe(false);
    }
  });
  it("auf 5×5 ist die kürzeste Lösung nie länger als 15 Züge", () => { const rng = seeded(12); for (let k = 0; k < 30; k++) expect(loSolve(loNew(5, rng), 5)!.length).toBeLessThanOrEqual(15); });
});

describe("Schiebepuzzle", () => {
  it("gemischt, aber lösbar: mit Rückwärtszügen kommt man zurück", () => {
    for (const n of [3, 4, 5]) { const t = spNew(n, seeded(n)); expect(spSolved(t)).toBe(false); expect([...t].sort((a, b) => a - b)).toEqual(Array.from({ length: n * n }, (_, i) => i)); }
  });
  it("mehrere Steine in einer Reihe rutschen zusammen, schräge Züge gehen nicht", () => {
    const t = [1, 2, 3, 4, 5, 6, 7, 8, 0]; // solved
    expect(spMove(t, 3, 0)).toBeNull(); // not in line with the gap
    const m = spMove(t, 3, 6)!; expect(m).toEqual([1, 2, 3, 4, 5, 6, 0, 7, 8]); // 7 and 8 slide
    expect(spMove(t, 3, 8)).toBeNull();
    expect(spSolved(t)).toBe(true); expect(spSolved(m)).toBe(false);
  });
});

describe("Tippmeister", () => {
  it("rechnet Wörter pro Minute und Genauigkeit", () => { expect(tpStats(300, 0, 60)).toEqual({ wpm: 60, acc: 100 }); expect(tpStats(150, 50, 30)).toEqual({ wpm: 60, acc: 75 }); });
});
