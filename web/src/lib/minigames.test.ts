import { describe, expect, it } from "vitest";
import {
  c4Ai, c4Drop, c4New, flagPoints, flagPool, flagQuestion, FLAG_CODES, memoryDeck, minesChord, minesFlag, minesLay, minesNew, minesOpen, neighbours,
  rpsCommit, rpsResult, rpsVerify, seeded, snakeNew, snakeStep, tilesNew, tilesOver, tilesSlide, tttAi, tttApply, tttMoves, tttNew, tttNextToVanish, tttTap, type Ttt,
  type Mines,
} from "./minigames";
import { existsSync } from "node:fs";

const play = (s: Ttt, ...cells: number[]) => cells.reduce((a, i) => tttTap(a, i), s);

describe("Tic-Tac-Toe", () => {
  it("erkennt Sieg und Unentschieden", () => {
    const w = play(tttNew("classic"), 0, 3, 1, 4, 2);
    expect(w.winner).toBe("X"); expect(w.line).toEqual([0, 1, 2]);
    expect(play(tttNew("classic"), 0, 1, 2, 4, 3, 5, 7, 6, 8).winner).toBe("draw");
    expect(play(tttNew("classic"), 0, 0).turn).toBe("O"); // occupied field: nothing happens
  });
  it("Verschwinden: der älteste Stein geht beim vierten", () => {
    let s = play(tttNew("vanish"), 0, 8, 1, 7, 5, 3); // X: 0,1,5  O: 8,7,3
    expect(tttNextToVanish(s)).toBe(0);
    s = tttTap(s, 6);
    expect(s.cells[0]).toBeNull(); expect(s.cells[6]).toBe("X"); expect(s.placed.X).toEqual([1, 5, 6]);
  });
  it("Umsetzen: nach drei Steinen wird einer bewegt", () => {
    let s = play(tttNew("move"), 0, 8, 1, 7, 5, 3);
    expect(tttTap(s, 2)).toBe(s); // must pick an own piece first
    s = tttTap(s, 5); expect(s.pick).toBe(5);
    s = tttTap(s, 2);
    expect(s.cells[5]).toBeNull(); expect(s.winner).toBe("X");
  });
  it("Groß: 5×5 mit 4 in einer Reihe", () => {
    const s = play(tttNew("big"), 0, 5, 6, 10, 12, 15, 18);
    expect(s.winner).toBe("X"); expect(s.line).toEqual([0, 6, 12, 18]);
  });
  it("der Computer verliert auf schwer nie und nutzt Gewinnzüge", () => {
    const rng = seeded(7);
    for (let g = 0; g < 25; g++) {
      let s = tttNew("classic");
      while (!s.winner) { const m = s.turn === "X" ? tttMoves(s)[Math.floor(rng() * tttMoves(s).length)] : tttAi(s, "hard", rng)!; s = tttApply(s, m); }
      expect(s.winner).not.toBe("X");
    }
    const s = play(tttNew("vanish"), 0, 4, 1, 8);
    const m = tttAi(s, "normal", seeded(1));
    expect(m && tttApply(s, m).winner).toBe("X");
  });
});

describe("Vier gewinnt", () => {
  it("lässt Steine fallen und erkennt vier in einer Reihe", () => {
    let s = c4New();
    for (const c of [0, 1, 0, 1, 0, 1]) s = c4Drop(s, c);
    expect(s.cells[5 * 7 + 0]).toBe(1); expect(s.cells[3 * 7 + 1]).toBe(2);
    s = c4Drop(s, 0); expect(s.winner).toBe(1);
  });
  it("blockiert und gewinnt als Computer", () => {
    let s = c4New();
    for (const c of [0, 6, 1, 6, 2]) s = c4Drop(s, c); // red threatens 0-3, yellow to move
    expect(c4Ai(s, "normal", seeded(2))).toBe(3);
  });
});

describe("2048", () => {
  it("schiebt und verbindet je einmal", () => {
    const r = tilesSlide([2, 2, 2, 2, 4, 0, 4, 8, 0, 0, 0, 0, 2, 0, 0, 2], "left");
    expect(r.grid.slice(0, 4)).toEqual([4, 4, 0, 0]); expect(r.grid.slice(4, 8)).toEqual([8, 8, 0, 0]);
    expect(r.grid.slice(12)).toEqual([4, 0, 0, 0]); expect(r.gained).toBe(20);
    expect(tilesSlide([0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "right").moved).toBe(false);
    expect(tilesSlide([2, 0, 0, 0, 2, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0], "up").grid.slice(0, 9)).toEqual([4, 0, 0, 0, 4, 0, 0, 0, 0]);
    expect(tilesNew(seeded(3)).filter(Boolean)).toHaveLength(2);
    expect(tilesOver([2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2])).toBe(true);
  });
});

describe("Minesweeper", () => {
  it("erster Klick ist sicher und öffnet Flächen", () => {
    let s = minesLay(minesNew(9, 9), 10, 40, seeded(4));
    expect(s.mines.filter(Boolean)).toHaveLength(10);
    expect([40, ...neighbours(40, 9, 9)].some((i) => s.mines[i])).toBe(false);
    s = minesOpen(s, 40); expect(s.open.filter(Boolean).length).toBeGreaterThan(1);
    const mine = s.mines.indexOf(true);
    expect(minesFlag(s, mine).flag[mine]).toBe(true);
    expect(minesOpen(s, mine).state).toBe("lost");
  });
  it("gewinnt, wenn alles ohne Mine offen ist, und öffnet per Akkord", () => {
    let s: Mines = { ...minesNew(3, 1), mines: [true, false, false], state: "play" };
    s = minesOpen(s, 2); expect(s.state).toBe("won");
    let t: Mines = { ...minesNew(3, 1), mines: [true, false, false], state: "play" };
    t = minesOpen(t, 1); t = minesFlag(t, 0); t = minesChord(t, 1);
    expect(t.state).toBe("won");
  });
});

describe("Schere, Stein, Papier", () => {
  it("wertet aus und prüft die Verpflichtung", async () => {
    expect(rpsResult("rock", "scissors")).toBe(1); expect(rpsResult("spock", "lizard")).toBe(-1); expect(rpsResult("paper", "paper")).toBe(0);
    const h = await rpsCommit("rock", "s3cr3t");
    expect(await rpsVerify(h, "rock", "s3cr3t")).toBe(true);
    expect(await rpsVerify(h, "paper", "s3cr3t")).toBe(false);
  });
});

describe("Memory, Snake, Flaggen", () => {
  it("Memory hat jedes Symbol genau zweimal", () => {
    const d = memoryDeck("abcdefghij".split(""), 8, seeded(5));
    expect(d).toHaveLength(16); expect(new Set(d).size).toBe(8);
  });
  it("Snake wächst, prallt ab oder läuft durch die Wand", () => {
    let s = snakeNew(10, 10, false, seeded(6));
    s = { ...s, food: s.body[0] + 1 };
    s = snakeStep(s, "right"); expect(s.body).toHaveLength(4); expect(s.score).toBe(1);
    expect(snakeStep(s, "left").dir).toBe("right"); // no turning back into itself
    let w = { ...snakeNew(5, 5, true), body: [14, 13, 12] }; w = snakeStep(w, "right"); expect(w.body[0]).toBe(10); expect(w.alive).toBe(true);
    let d = { ...snakeNew(5, 5, false), body: [14, 13, 12] }; d = snakeStep(d, "right"); expect(d.alive).toBe(false);
  });
  it("Flaggen-Fragen sind eindeutig und jede Flagge liegt bei", () => {
    const pool = flagPool("all"); expect(pool).toHaveLength(196); expect(new Set(pool).size).toBe(196);
    const q = flagQuestion(FLAG_CODES.eu, seeded(8), 4, ["de"]);
    expect(q.options).toHaveLength(4); expect(new Set(q.options).size).toBe(4); expect(q.options).toContain(q.answer); expect(q.answer).not.toBe("de");
    for (const c of pool) expect(existsSync(new URL(`../../public/flags/${c}.svg`, import.meta.url)), c).toBe(true);
    expect(flagPoints(500, 0)).toBe(148); expect(flagPoints(20000, 10)).toBe(200);
  });
});
