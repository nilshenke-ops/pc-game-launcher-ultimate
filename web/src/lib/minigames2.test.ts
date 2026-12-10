import { describe, expect, it } from "vitest";
import { seeded } from "./minigames";
import {
  AH, ahNew, ahStep, ahClampPad, ahAiTarget, BK, bkLaunch, bkNew, bkStep, bkLevel, BS, bsAi, bsAround, bsPlace, bsShoot, bsValid, FLEET, mathTask,
  rvAi, rvCount, rvMoves, rvNew, rvPlay, rvWinner, sdConflicts, sdGenerate, sdSolve, SD_CLUES, type Know, type Rv,
} from "./minigames2";

describe("Reversi", () => {
  it("startet mit 4 Steinen und 4 Zügen für Schwarz", () => {
    const s = rvNew();
    expect(rvCount(s)).toEqual({ 1: 2, 2: 2 });
    expect(rvMoves(s).sort((a, b) => a - b)).toEqual([19, 26, 37, 44]);
  });
  it("dreht eingeschlossene Steine um und lehnt ungültige Züge ab", () => {
    const s = rvPlay(rvNew(), 19);
    expect(s.cells[27]).toBe(1); expect(s.flipped).toEqual([27]); expect(s.turn).toBe(2);
    expect(rvPlay(s, 0)).toBe(s);
  });
  it("spielt ein ganzes Spiel KI gegen KI bis zum Ende", () => {
    const rng = seeded(4); let s: Rv = rvNew(), n = 0;
    while (!s.over && n++ < 100) { const m = rvAi(s, s.turn === 1 ? "hard" : "easy", rng); if (m === null) break; s = rvPlay(s, m); }
    expect(s.over).toBe(true);
    expect([1, 2, 3]).toContain(rvWinner(s));
  });
  it("die starke KI schlägt die leichte meistens und rechnet schnell", () => {
    const t0 = performance.now(); rvAi(rvPlay(rvPlay(rvNew(), 19), 18), "hard", seeded(1)); expect(performance.now() - t0).toBeLessThan(400);
    let wins = 0;
    for (let g = 0; g < 3; g++) {
      const rng = seeded(100 + g); let s = rvNew();
      while (!s.over) { const m = rvAi(s, s.turn === 1 ? "hard" : "easy", rng); if (m === null) break; s = rvPlay(s, m); }
      if (rvWinner(s) === 1) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(2);
  }, 30_000);
});

describe("Schiffe versenken", () => {
  it("stellt gültige Flotten auf, die sich nicht berühren", () => {
    for (let k = 0; k < 30; k++) { const f = bsPlace(seeded(k)); expect(bsValid(f)).toBe(true); expect(f.map((s) => s.length).sort()).toEqual([...FLEET].sort()); }
    expect(bsValid([[0, 1, 2, 3, 4], [10, 11, 12, 13], [30, 31, 32], [50, 51, 52], [70, 71]])).toBe(false); // touching
    expect(bsValid([[0, 1, 2, 3, 4], [20, 21, 22, 23], [40, 41, 42], [60, 61, 62], [80, 82]])).toBe(false); // gap
  });
  it("meldet Treffer, versenkt und Spielende", () => {
    const ships = [[0, 1], [5, 6, 7]];
    const shot = Array(100).fill(false);
    expect(bsShoot(ships, shot, 50).hit).toBe(false);
    shot[0] = true;
    const r = bsShoot(ships, shot, 1);
    expect(r).toMatchObject({ hit: true, over: false }); expect(r.sunk).toEqual([0, 1]);
    expect(bsAround([0, 1])).toEqual(expect.arrayContaining([2, 10, 11, 12]));
  });
  it("die KI versenkt eine Flotte in deutlich weniger als 100 Schüssen", () => {
    for (const level of ["normal", "hard"] as const) {
      const rng = seeded(7), ships = bsPlace(rng), shot = Array(BS * BS).fill(false), know: Know[] = Array(BS * BS).fill(0);
      let n = 0;
      for (;;) {
        const i = bsAi(know, level, rng); expect(know[i]).toBe(0); n++;
        const r = bsShoot(ships, shot, i); shot[i] = true; know[i] = r.hit ? 2 : 1;
        if (r.sunk) { for (const x of r.sunk) know[x] = 3; for (const x of bsAround(r.sunk)) if (!know[x]) know[x] = 1; }
        if (r.over) break;
      }
      expect(n).toBeLessThan(level === "hard" ? 70 : 85);
    }
  });
});

describe("Sudoku", () => {
  it("erzeugt Rätsel mit genau einer Lösung", () => {
    for (const level of ["easy", "hard"] as const) {
      const { puzzle, solution } = sdGenerate(level, seeded(level === "easy" ? 1 : 2));
      expect(solution.every((v) => v >= 1 && v <= 9)).toBe(true);
      expect(sdConflicts(solution).size).toBe(0);
      expect(sdSolve(puzzle, 2)).toBe(1);
      expect(puzzle.filter(Boolean).length).toBeLessThanOrEqual(SD_CLUES[level] + 4);
      puzzle.forEach((v, i) => { if (v) expect(v).toBe(solution[i]); });
    }
  });
  it("findet Konflikte", () => {
    const g = Array(81).fill(0); g[0] = 5; g[8] = 5; g[40] = 3;
    expect([...sdConflicts(g)].sort((a, b) => a - b)).toEqual([0, 8]);
  });
});

describe("Kopfrechnen", () => {
  it("liefert lösbare Aufgaben mit ganzzahligem Ergebnis", () => {
    const rng = seeded(3);
    for (const level of ["easy", "normal", "hard"] as const) for (let k = 0; k < 200; k++) {
      const m = mathTask(level, rng);
      expect(Number.isInteger(m.answer)).toBe(true); expect(m.answer).toBeGreaterThanOrEqual(0);
      const js = m.text.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
      expect(Function(`return ${js}`)()).toBe(m.answer);
      if (level === "easy") expect(m.answer).toBeLessThanOrEqual(40);
    }
  });
});

describe("Air-Hockey", () => {
  it("prallt an der Wand ab und zählt Tore", () => {
    let s = { ...ahNew(), puck: { x: 2, y: 80 }, v: { x: -50, y: 0 } };
    s = ahStep(s, 0.05).s; expect(s.v.x).toBeGreaterThan(0);
    const g = ahStep({ ...ahNew(), puck: { x: 50, y: 2 }, v: { x: 0, y: -150 } }, 0.1);
    expect(g.goal).toBe(1); expect(g.s.score).toEqual([1, 0]);
    const w = ahStep({ ...ahNew(), puck: { x: 10, y: 2 }, v: { x: 0, y: -150 } }, 0.1); // beside the goal: wall
    expect(w.goal).toBe(0); expect(w.s.v.y).toBeGreaterThan(0);
  });
  it("Schläger stoßen den Puck weg und bleiben in ihrer Hälfte", () => {
    const s = { ...ahNew(), puck: { x: 50, y: 130 }, v: { x: 0, y: 40 }, p1: { x: 50, y: 142 } };
    const r = ahStep(s, 0.05); expect(r.hit).toBe(true); expect(r.s.v.y).toBeLessThan(0);
    expect(ahClampPad({ x: -5, y: 10 }, 1)).toEqual({ x: AH.padR, y: AH.h / 2 + AH.padR });
    expect(ahAiTarget(ahNew(), "hard").y).toBeLessThanOrEqual(AH.h / 2);
  });
});

describe("Ziegelbrecher", () => {
  it("Ball zerstört Ziegel, prallt am Schläger ab und kostet ein Leben, wenn er fällt", () => {
    let s = bkLaunch(bkNew(1));
    let broke = 0, bounced = false;
    for (let k = 0; k < 400 && !broke; k++) { const r = bkStep({ ...s, pad: s.ball.x }, 1 / 60); s = r.s; broke += r.broke; bounced ||= r.bounced; }
    expect(broke).toBeGreaterThan(0); expect(s.score).toBeGreaterThan(0);
    let lost = false; let t = { ...bkLaunch(bkNew(1)), ball: { x: 50, y: 136 }, v: { x: 0, y: 80 }, pad: 5 };
    for (let k = 0; k < 60 && !lost; k++) { const r = bkStep(t, 1 / 60); t = r.s; lost = r.lost; }
    expect(lost).toBe(true); expect(t.lives).toBe(2); expect(t.stuck).toBe(true);
    expect(bkLevel(2).bricks.some((b) => b === 0)).toBe(true);
    expect(BK.cols).toBe(10);
  });
});
