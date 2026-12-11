import { describe, expect, it } from "vitest";
import { FF, SI, ffFlap, ffGapSize, ffNew, ffStep, siFoeX, siFoeY, siNew, siStep } from "./minigames7";
import { seeded } from "./minigames";

describe("Sternenwächter", () => {
  it("ein Schuss trifft den untersten Gegner über dem Schiff und gibt Punkte", () => {
    let s = siNew(1); const foe = s.foes.filter((f) => f.c === 4).sort((a, b) => b.r - a.r)[0];
    s = { ...s, x: siFoeX(s, foe), bombT: 99, ufoT: 99 };
    let hit = 0; for (let i = 0; i < 400 && !hit; i++) { const r = siStep(s, 1 / 60, { move: 0, fire: i === 0 }, seeded(1)); s = r.s; hit += r.ev.kills; }
    expect(hit).toBe(1); expect(s.score).toBeGreaterThan(0); expect(s.foes.filter((f) => !f.alive)).toHaveLength(1);
  });
  it("das Schiff bleibt im Feld; höchstens drei Schüsse gleichzeitig", () => {
    let s = siNew(1);
    for (let i = 0; i < 200; i++) s = siStep(s, 1 / 60, { move: -1, fire: true }, seeded(i)).s;
    expect(s.x).toBeGreaterThanOrEqual(SI.pw / 2); expect(s.shots.length).toBeLessThanOrEqual(3);
  });
  it("wer nichts tut, verliert: Bomben treffen oder die Gegner landen", () => {
    let s = siNew(2); const rng = seeded(5);
    for (let i = 0; i < 60 * 120 && !s.over; i++) s = siStep(s, 1 / 60, { move: 0, fire: false }, rng).s;
    expect(s.over).toBe(true);
  });
  it("Gegner werden nach unten schneller und wandern im Feld", () => {
    let s = siNew(1); const y0 = siFoeY(s, s.foes[0]);
    for (let i = 0; i < 60 * 12; i++) s = siStep({ ...s, bombT: 99, ufoT: 99 }, 1 / 60, { move: 0, fire: false }, seeded(2)).s;
    expect(siFoeY(s, s.foes[0])).toBeGreaterThan(y0);
    expect(s.foes.every((f) => siFoeX(s, f) > 0 && siFoeX(s, f) < SI.w)).toBe(true);
  });
  it("alle Gegner weg = Welle geschafft", () => {
    let s = siNew(1); s = { ...s, foes: s.foes.map((f) => ({ ...f, alive: false })) };
    expect(siStep(s, 1 / 60, { move: 0, fire: false }).ev.cleared).toBe(true);
  });
});

describe("Flatterflug", () => {
  it("ohne Flügelschlag fällt der Vogel auf den Boden", () => {
    let s = ffNew(seeded(1)); for (let i = 0; i < 600 && !s.over; i++) s = ffStep(s, 1 / 60, seeded(i)).s;
    expect(s.over).toBe(true); expect(s.score).toBe(0);
  });
  it("mit gutem Timing kommt man durch die erste Lücke und zählt", () => {
    let s = ffNew(seeded(2)); let pts = 0;
    for (let i = 0; i < 60 * 12 && !s.over; i++) {
      const next = s.pipes.find((p) => p.x + FF.pipeW > FF.bx - FF.r)!, target = next.gap + ffGapSize(s.score) / 2;
      if (s.y > target + 3 && s.vy > -20) s = ffFlap(s);
      const r = ffStep(s, 1 / 60, seeded(i)); s = r.s; if (r.passed) pts++;
    }
    expect(pts).toBeGreaterThanOrEqual(3);
  });
  it("die Lücke wird langsam enger, aber nie unfair klein", () => { expect(ffGapSize(0)).toBeGreaterThan(ffGapSize(20)); expect(ffGapSize(500)).toBeGreaterThanOrEqual(34); });
});
