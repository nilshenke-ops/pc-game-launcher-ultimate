// The difficulty levels must really differ: every level has to beat the one below it clearly (3.80.1).
import { describe, expect, it } from "vitest";
import { c4Ai, c4Drop, c4New, seeded, tttAi, tttApply, tttNew, type Level, type Rng } from "./minigames";
import { AH, AH_AI_SPEED, ahAiTarget, ahClampPad, ahNew, ahStep, bsAi, bsAround, bsPlace, bsShoot, rvAi, rvNew, rvPlay, rvWinner, type Ah, type Know, type Lvl, type Vec } from "./minigames2";

function tttMatch(a: Level, b: Level, games: number, rng: Rng) {
  let wa = 0, wb = 0;
  for (let g = 0; g < games; g++) {
    const aIsX = g % 2 === 0; let s = tttNew("classic");
    while (!s.winner) { const lvl = (s.turn === "X") === aIsX ? a : b; s = tttApply(s, tttAi(s, lvl, rng)!); }
    if (s.winner !== "draw") { if ((s.winner === "X") === aIsX) wa++; else wb++; }
  }
  return { wa, wb };
}
function c4Match(a: Level, b: Level, games: number, rng: Rng) {
  let wa = 0, wb = 0;
  for (let g = 0; g < games; g++) {
    const aFirst = g % 2 === 0; let s = c4New();
    while (!s.winner) { const lvl = (s.turn === 1) === aFirst ? a : b; s = c4Drop(s, c4Ai(s, lvl, rng)); }
    if (s.winner !== 3) { if ((s.winner === 1) === aFirst) wa++; else wb++; }
  }
  return { wa, wb };
}
function rvMatch(a: Lvl, b: Lvl, games: number, rng: Rng) {
  let wa = 0, wb = 0;
  for (let g = 0; g < games; g++) {
    const aFirst = g % 2 === 0; let s = rvNew();
    while (!s.over) { const lvl = (s.turn === 1) === aFirst ? a : b; const m = rvAi(s, lvl, rng); if (m === null) break; s = rvPlay(s, m); }
    const w = rvWinner(s); if (w === 1 || w === 2) { if ((w === 1) === aFirst) wa++; else wb++; }
  }
  return { wa, wb };
}

describe("KI-Stufen unterscheiden sich spürbar", () => {
  it("Tic-Tac-Toe: Schwer verliert nie, Mittel schlägt Leicht klar", () => {
    const rng = seeded(11);
    const he = tttMatch("hard", "easy", 40, rng), hn = tttMatch("hard", "normal", 40, rng), ne = tttMatch("normal", "easy", 60, rng);
    console.log("TTT hard-easy", he, "hard-normal", hn, "normal-easy", ne);
    expect(he.wb).toBe(0); expect(hn.wb).toBe(0);
    expect(he.wa).toBeGreaterThan(hn.wa); // normal is harder to beat than easy
    expect(ne.wa).toBeGreaterThan(ne.wb * 3);
  }, 60000);
  it("Vier gewinnt: jede Stufe schlägt die darunter", () => {
    const rng = seeded(5);
    const ne = c4Match("normal", "easy", 30, rng), hn = c4Match("hard", "normal", 10, rng);
    console.log("C4 normal-easy", ne, "hard-normal", hn);
    expect(ne.wa).toBeGreaterThanOrEqual(24);
    expect(hn.wa).toBeGreaterThanOrEqual(7);
  }, 120000);
  it("Reversi: jede Stufe schlägt die darunter", () => {
    const rng = seeded(9);
    const ne = rvMatch("normal", "easy", 20, rng), hn = rvMatch("hard", "normal", 8, rng);
    console.log("Reversi normal-easy", ne, "hard-normal", hn);
    expect(ne.wa).toBeGreaterThanOrEqual(15);
    expect(hn.wa).toBeGreaterThanOrEqual(6);
  }, 120000);
  it("Schiffe versenken: höhere Stufen brauchen weniger Schüsse", () => {
    const rng = seeded(3), avg: Record<string, number> = {};
    for (const lvl of ["easy", "normal", "hard"] as Lvl[]) {
      let total = 0;
      for (let g = 0; g < 30; g++) {
        const ships = bsPlace(rng), shot = Array(100).fill(false), know: Know[] = Array(100).fill(0);
        let n = 0;
        for (;;) {
          const i = bsAi(know, lvl, rng); n++; shot[i] = true;
          const r = bsShoot(ships, shot, i);
          know[i] = r.hit ? 2 : 1;
          if (r.sunk) { for (const x of r.sunk) know[x] = 3; for (const x of bsAround(r.sunk)) if (!know[x]) know[x] = 1; }
          if (r.over) break;
        }
        total += n;
      }
      avg[lvl] = total / 30;
    }
    console.log("Schiffe Schüsse im Schnitt", avg);
    expect(avg.easy - avg.normal).toBeGreaterThan(15);
    expect(avg.normal - avg.hard).toBeGreaterThan(4);
  });
  it("Air-Hockey: Leicht lässt mehr Schüsse durch, Schwer gewinnt klar", () => {
    const dt = 1 / 120;
    const move = (p: Vec, want: Vec, who: 1 | 2, speed: number) => { const n = ahClampPad(want, who), dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy), m = speed * dt, f = d > m ? m / d : 1; return { x: p.x + dx * f, y: p.y + dy * f }; };
    // 1) 200 fast shots at the corners of the computer's goal
    const rng = seeded(21), conceded: Record<string, number> = {};
    for (const lvl of ["easy", "normal", "hard"] as Lvl[]) {
      let n = 0;
      for (let k = 0; k < 200; k++) {
        const x = 15 + rng() * 70, tx = 50 + (rng() < 0.5 ? -1 : 1) * (7 + rng() * 9), sp = 150 + rng() * 40, dx = tx - x, d = Math.hypot(dx, 100);
        let s: Ah = { ...ahNew(1), puck: { x, y: 100 }, v: { x: (dx / d) * sp, y: (-100 / d) * sp }, p1: { x: 50, y: 150 } };
        for (let t = 0; t < 360; t++) {
          const p2 = move(s.p2, ahAiTarget(s, lvl), 2, AH_AI_SPEED[lvl]);
          s = { ...s, v1: { x: 0, y: 0 }, v2: { x: (p2.x - s.p2.x) / dt, y: (p2.y - s.p2.y) / dt }, p2 };
          const r = ahStep(s, dt); s = r.s;
          if (r.goal) { if (r.goal === 1) n++; break; }
          if (s.puck.y > AH.h / 2 + 10 && s.v.y > 0) break;
        }
      }
      conceded[lvl] = n;
    }
    // 2) whole matches computer against computer (the bottom one plays on a mirrored table)
    const flip = (v: Vec): Vec => ({ x: v.x, y: AH.h - v.y }), flipV = (v: Vec): Vec => ({ x: v.x, y: -v.y });
    const match = (bottom: Lvl, top: Lvl) => {
      let s: Ah = ahNew(1), b = 0, t = 0;
      for (let k = 0; k < 300 * 120; k++) {
        const mir: Ah = { ...s, puck: flip(s.puck), v: flipV(s.v), p2: flip(s.p1), p1: flip(s.p2), v1: flipV(s.v2), v2: flipV(s.v1) };
        const p1 = move(s.p1, flip(ahAiTarget(mir, bottom)), 1, AH_AI_SPEED[bottom]), p2 = move(s.p2, ahAiTarget(s, top), 2, AH_AI_SPEED[top]);
        s = { ...s, v1: { x: (p1.x - s.p1.x) / dt, y: (p1.y - s.p1.y) / dt }, v2: { x: (p2.x - s.p2.x) / dt, y: (p2.y - s.p2.y) / dt }, p1, p2 };
        const r = ahStep(s, dt); s = r.s; if (r.goal === 1) b++; if (r.goal === 2) t++;
      }
      return { b, t };
    };
    const he = match("hard", "easy"), hn = match("hard", "normal");
    console.log("Air-Hockey Gegentore bei 200 Schüssen", conceded, "hard-easy", he, "hard-normal", hn);
    expect(conceded.easy).toBeGreaterThan(conceded.normal + 10);
    expect(conceded.hard).toBeLessThanOrEqual(conceded.normal);
    expect(he.b).toBeGreaterThanOrEqual(6); expect(he.t).toBeLessThanOrEqual(1);
    expect(hn.b).toBeGreaterThanOrEqual(hn.t);
  }, 60000);
  it("Air-Hockey: der Puck bleibt nie in einer Ecke im Schläger stecken", () => {
    let s: Ah = { ...ahNew(1), puck: { x: AH.puckR, y: AH.puckR }, v: { x: 0, y: 0 }, p2: { x: AH.padR, y: AH.padR } };
    s = ahStep(s, 1 / 120).s;
    expect(Math.hypot(s.puck.x - s.p2.x, s.puck.y - s.p2.y)).toBeGreaterThanOrEqual(AH.puckR + AH.padR - 0.01);
    expect(s.puck.x).toBeGreaterThanOrEqual(AH.puckR - 0.01); expect(s.puck.y).toBeGreaterThanOrEqual(AH.puckR - 0.01);
  });
});
