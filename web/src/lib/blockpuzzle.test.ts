import { describe, expect, it } from "vitest";
import { BP, bpAnyFit, bpDeal, bpEmpty, bpFits, bpHint, bpPlace, bpShapeCount, bpSpots, type BpPiece } from "./blockpuzzle";

const sq: BpPiece = { cells: [[0, 0], [0, 1], [1, 0], [1, 1]], color: 1, w: 2, h: 2 };
const one: BpPiece = { cells: [[0, 0]], color: 2, w: 1, h: 1 };
let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe("Blockrätsel", () => {
  it("places pieces and refuses overlaps and the edge", () => {
    const g = bpEmpty(); const p = bpPlace(g, sq, 0, 0);
    expect(bpFits(p.grid, sq, 1, 1)).toBe(false);
    expect(bpFits(g, sq, BP - 1, 0)).toBe(false);
    expect(bpSpots(g, sq).length).toBe((BP - 1) ** 2);
  });
  it("clears a full row and a full column together", () => {
    const g = bpEmpty();
    for (let x = 1; x < BP; x++) g[0][x] = 1;
    for (let y = 1; y < BP; y++) g[y][0] = 1;
    const r = bpPlace(g, one, 0, 0);
    expect(r.lines).toBe(2);
    expect(r.grid.flat().every((v) => v === 0)).toBe(true);
    expect(r.gain).toBeGreaterThan(30);
  });
  it("deals three pieces for every level", () => {
    for (const d of ["easy", "normal", "hard", "extra"] as const) { const ps = bpDeal(bpEmpty(), d, rng); expect(ps).toHaveLength(3); expect(bpAnyFit(bpEmpty(), ps)).toBe(true); }
    expect(bpShapeCount).toBeGreaterThan(20);
  });
  it("hint points to a legal spot", () => {
    const g = bpEmpty(); const ps = bpDeal(g, "normal", rng); const h = bpHint(g, ps)!;
    expect(bpFits(g, ps[h.i], h.r, h.c)).toBe(true);
  });
});

describe("Blockrätsel: Punkte und Linien (Original-Regeln)", () => {
  it("löscht volle Reihe und Spalte gleichzeitig und gibt Kombo-Bonus", () => {
    const g = bpEmpty(); for (let x = 1; x < 8; x++) g[0][x] = 1; for (let y = 1; y < 8; y++) g[y][0] = 1;
    const p: BpPiece = { cells: [[0, 0]], color: 1, w: 1, h: 1 };
    const r = bpPlace(g, p, 0, 0, 0);
    expect(r.lines).toBe(2); expect(r.cleared.length).toBe(15); expect(r.gain).toBeGreaterThan(1 + 8);
    expect(bpPlace(g, p, 0, 0, 3).gain).toBeGreaterThan(r.gain);
  });
  it("lässt keine überlappenden Platzierungen zu", () => {
    const g = bpEmpty(); g[2][2] = 3; const p: BpPiece = { cells: [[0, 0], [0, 1]], color: 1, w: 2, h: 1 };
    expect(bpFits(g, p, 2, 1)).toBe(false); expect(bpFits(g, p, 2, 3)).toBe(true); expect(bpFits(g, p, 2, 7)).toBe(false);
  });
});
