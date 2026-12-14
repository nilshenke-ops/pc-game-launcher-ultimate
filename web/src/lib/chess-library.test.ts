import { beforeEach, describe, expect, it, vi } from "vitest";
import { addMistakes, deleteGame, filterGames, keyMoments, loadGames, loadMistakes, mistakePuzzle, renameGame, saveGame } from "./chess-library";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
beforeEach(() => {
  const m = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), clear: () => m.clear() });
});

describe("saved games", () => {
  it("stores, renames, filters and deletes a game", () => {
    const g = saveGame({ white: "Du", black: "Computer", result: "1-0", san: ["e4", "e5"], mode: "cpu" })!;
    saveGame({ white: "Du", black: "Anna", result: "1/2-1/2", san: ["d4", "d5"], mode: "online" });
    expect(loadGames()).toHaveLength(2);
    renameGame(g.id, "Meine Lieblingspartie");
    expect(filterGames(loadGames(), "lieblings", "all")).toHaveLength(1);
    expect(filterGames(loadGames(), "", "draw").map((x) => x.black)).toEqual(["Anna"]);
    expect(filterGames(loadGames(), "", "0-1")).toHaveLength(0);
    deleteGame(g.id);
    expect(loadGames()).toHaveLength(1);
  });
  it("does not store the same game twice or an empty one", () => {
    const a = saveGame({ white: "A", black: "B", result: "*", san: ["e4"], mode: "local" })!;
    const b = saveGame({ white: "A", black: "B", result: "*", san: ["e4"], mode: "local" })!;
    expect(b.id).toBe(a.id);
    expect(saveGame({ white: "A", black: "B", result: "*", san: [], mode: "local" })).toBeNull();
    expect(loadGames()).toHaveLength(1);
  });
  it("survives broken storage", () => {
    localStorage.setItem("pgl.mg.ch.games", "{kaputt");
    expect(loadGames()).toEqual([]);
    localStorage.setItem("pgl.mg.ch.games", JSON.stringify([{ id: 1 }, null, { id: "x", at: 1, san: ["e4"], white: "a", black: "b", result: "*", mode: "cpu" }]));
    expect(loadGames()).toHaveLength(1);
  });
});

describe("mistakes", () => {
  const m = { id: "g1:5", fen: START, best: "e2e4", played: "a3", bestSan: "e4", loss: 22, side: "w" as const, game: "g1", at: 1 };
  it("keeps each position once and removes them with their game", () => {
    addMistakes([m, m, { ...m, id: "g1:7", fen: "kaputt" }]);
    expect(loadMistakes().map((x) => x.id)).toEqual(["g1:5"]);
    const g = saveGame({ white: "a", black: "b", result: "*", san: ["a3"], mode: "cpu", id: "g1" })!;
    deleteGame(g.id);
    expect(loadMistakes()).toEqual([]);
  });
  it("turns one into a puzzle with the engine move as its solution", () => {
    const p = mistakePuzzle(m);
    expect(p.solution).toEqual(["e2e4"]);
    expect(p.fen).toBe(START);
  });
});

describe("key moments", () => {
  it("takes the five biggest swings in game order and ignores small ones", () => {
    const sw = [3, 40, 12, 9, 55, 30, 18, 26].map((loss, i) => ({ ply: i + 1, loss }));
    const k = keyMoments(sw);
    expect(k.map((x) => x.ply)).toEqual([2, 5, 6, 7, 8]);
    expect(keyMoments([{ ply: 1, loss: 4 }])).toEqual([]);
  });
});
