import { describe, expect, it } from "vitest";
import { screenOf } from "../shared/screen";
import { crossingFactor, CRABS } from "../shared/balance";
import type { TableState } from "../shared/protocol";

const table = (game: TableState["game"], more: Partial<TableState>): TableState => ({ id: `${game}1`, game, state: "running", until: 0, startedAt: 0, flooded: false, limit: 0, boosts: 0, bets: [], ...more });

describe("big screen over a table", () => {
  it("shows nothing while nobody plays", () => {
    expect(screenOf(table("slots", { state: "idle" }))).toBeNull();
    expect(screenOf(table("slots", { state: "betting" }))).toBeNull();
  });
  it("shows the most the stakes can bring before the draw", () => {
    expect(screenOf(table("crabs", { bets: [{ pid: "a", amount: 100, pick: 4 }, { pid: "b", amount: 50, pick: 0 }] })))
      .toEqual({ kind: "upTo", factor: CRABS.factors[4], win: Math.round(100 * CRABS.factors[4] + 50 * CRABS.factors[0]) });
  });
  it("shows what leaving brings now in games that can be left", () => {
    expect(screenOf(table("crossing", { opened: 2, bets: [{ pid: "a", amount: 100, pick: 0 }] }))).toEqual({ kind: "now", factor: crossingFactor(2), win: Math.round(100 * crossingFactor(2)) });
  });
  it("shows what was booked once it is decided", () => {
    expect(screenOf(table("roulette", { state: "show", bets: [{ pid: "a", amount: 100, pick: 37, paid: 200 }, { pid: "b", amount: 100, pick: 38, paid: 0 }] }))).toEqual({ kind: "done", net: 0, factor: 1 });
  });
});
