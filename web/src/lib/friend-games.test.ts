import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { GAMES } from "./games-meta";
import { INVITE_GAMES, gameLabel, gamePath, isInviteGame, joinPath } from "./friend-games";

describe("friend game invites", () => {
  it("only offers games that exist and have an online room", () => {
    for (const g of INVITE_GAMES) { expect(GAMES[g.id], g.id).toBeTruthy(); expect(GAMES[g.id].online, g.id).toBe(true); }
  });
  it("a game with an online switch names its setting; every online game can be used to invite a friend", () => {
    for (const g of INVITE_GAMES.filter((x) => x.key)) expect(g.key, g.id).toMatch(/^pgl\.mg\.[a-z0-9]+\.(opp|mode)$/);
    expect(Object.entries(GAMES).filter(([id, g]) => g.online && !isInviteGame(id)).map(([id]) => id)).toEqual([]);
  });
  it("knows its ids, labels and addresses", () => {
    expect(isInviteGame("chess")).toBe(true);
    expect(isInviteGame("ttt")).toBe(true);
    expect(isInviteGame("poker")).toBe(false); // a single-player game
    expect(isInviteGame("<script>")).toBe(false);
    expect(isInviteGame(undefined)).toBe(false);
    expect(gameLabel("c4")).toBe("Vier gewinnt");
    expect(gameLabel("nope")).toBe("nope");
    expect(gamePath("ttt")).toBe("/tictactoe");
    expect(joinPath("c4", "ABC234")).toBe("/vier-gewinnt?room=ABC234&auto=1");
  });
  it("every storage key really is the one a game page reads for its online switch", () => {
    const dir = "src/pages/minigames", src = readdirSync(dir).filter((f) => f.endsWith(".tsx")).map((f) => readFileSync(`${dir}/${f}`, "utf8")).join("\n");
    for (const g of INVITE_GAMES.filter((x) => x.key)) expect(src, g.id).toContain(`"${g.key}"`);
  });
});
