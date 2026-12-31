// "Wie hat Bayern das letzte Spiel gespielt": football is football – answered from real match data, at once and without an AI.
import { describe, expect, it } from "vitest";
import { asksFootball, sportDirect } from "./sports-direct";
import { playIntent } from "./jarvis-playtime";
import { resetSportsCache } from "./sports";

const T = { b: { teamId: 40, teamName: "FC Bayern München" }, w: { teamId: 134, teamName: "SV Werder Bremen" }, g: { teamId: 87, teamName: "Borussia Mönchengladbach" }, d: { teamId: 7, teamName: "Borussia Dortmund" } };
const m = (iso: string, team1: object, team2: object, r: [number, number, number, number] | null, goals: string[] = [], group = 15) => ({ matchDateTimeUTC: iso, leagueShortcut: "bl1", leagueName: "1. Fußball-Bundesliga 2026/2027", group: { groupName: `${group}. Spieltag`, groupOrderID: group }, team1, team2, matchIsFinished: !!r, matchResults: r ? [{ resultTypeID: 1, pointsTeam1: r[0], pointsTeam2: r[1] }, { resultTypeID: 2, pointsTeam1: r[2], pointsTeam2: r[3] }] : [], goals: goals.map((goalGetterName) => ({ goalGetterName })) });
const PAST = m("2026-12-18T19:30:00Z", T.b, T.w, [1, 0, 2, 0], ["Luis Díaz", "D. Upamecano"]), LOST = m("2026-12-19T14:30:00Z", T.d, T.g, [0, 1, 1, 3]), NEXT = m("2027-01-09T17:30:00Z", T.g, T.b, null, [], 16);
const f = (async (u: string) => Response.json(/getavailableteams/.test(u) ? Object.values(T).map((x) => ({ ...x, shortName: "" })) : /getmatchesbyteamid\/40/.test(u) ? [PAST, NEXT] : /getmatchesbyteamid\/7/.test(u) ? [LOST] : /getbltable/.test(u) ? [{ teamInfoId: 40, teamName: "FC Bayern München", points: 38, matches: 15, goals: 41, opponentGoals: 12 }, { teamInfoId: 7, teamName: "Borussia Dortmund", points: 30, matches: 15, goals: 30, opponentGoals: 18 }] : /getmatchdata\/bl1\/2026\/15/.test(u) ? [PAST, LOST] : /getmatchdata\/bl1/.test(u) ? [NEXT] : [])) as typeof fetch;
const now = new Date("2026-12-31T10:00:00Z"), ask = (q: string) => { resetSportsCache(); return sportDirect(q, f, now); };

describe("football", () => {
  it("is not taken for the games on the PC", () => {
    for (const q of ["Wie hat Bayern das letzte Spiel gespielt", "Wie hat der BVB zuletzt gespielt?", "Wann hat Schalke zuletzt gespielt?"]) { expect(playIntent(q), q).toBeNull(); expect(asksFootball(q), q).toBe(true); }
    expect(playIntent("Was habe ich zuletzt gespielt?")).not.toBeNull();
    for (const q of ["Wie wird das Wetter in Köln heute?", "Welche Spiele habe ich?", "Wann hat Bayern Ferien?", "Starte FIFA"]) expect(asksFootball(q), q).toBe(false);
  });
  it("tells the last match from the side of the team, with scorers", async () => {
    const a = await ask("Wie hat Bayern das letzte Spiel gespielt");
    expect(a).toMatch(/^FC Bayern München hat das letzte Spiel 2:0 gegen SV Werder Bremen gewonnen/); expect(a).toContain("18.12."); expect(a).toContain("Luis Díaz"); expect(a).toContain("Halbzeit 1:0");
    expect(await ask("Wie hat der BVB zuletzt gespielt?")).toMatch(/^Borussia Dortmund hat das letzte Spiel 1:3 gegen Borussia Mönchengladbach verloren/);
  });
  it("tells the next match", async () => { const a = await ask("Wann spielt Bayern als nächstes?"); expect(a).toMatch(/^FC Bayern München spielt als Nächstes am Sa\.?, 09\.01\.,? (um )?18:30 Uhr bei Borussia Mönchengladbach/); });
  it("tells the place in the table", async () => { expect(await ask("Auf welchem Tabellenplatz steht Dortmund?")).toMatch(/^Borussia Dortmund steht auf Platz 2 .*30 Punkte/); expect(await ask("Zeig mir die Bundesliga Tabelle")).toMatch(/1\. FC Bayern München.*38/); });
  it("says when there was no match yesterday, and gives the last matchday", async () => { const a = await ask("Wer hat gestern in der Bundesliga gewonnen?"); expect(a).toMatch(/^Gestern gab es kein Spiel/); expect(a).toContain("FC Bayern München – SV Werder Bremen 2:0"); });
  it("leaves opinions to the AI", async () => expect(await ask("Warum verliert Bayern gegen Dortmund so oft?")).toBeNull());
});
