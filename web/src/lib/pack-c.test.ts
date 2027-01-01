import { describe, expect, it } from "vitest";
import { asksFact, factAnswer } from "./wikidata-facts";
import { coachStats, mistakesOf } from "./chess-coach";
import { chParsePgn } from "./chess-pgn";
import { cardOf } from "./my-team";

const claim = (o: { rank?: string; id?: string; time?: string; precision?: number; from?: string; to?: string }) => ({ rank: o.rank ?? "normal", mainsnak: { datavalue: { value: o.id ? { id: o.id } : { time: o.time, precision: o.precision ?? 11 } } }, qualifiers: { ...(o.from ? { P580: [{ datavalue: { value: { time: o.from, precision: 11 } } }] } : {}), ...(o.to ? { P582: [{ datavalue: { value: { time: o.to, precision: 11 } } }] } : {}) } });
const wd = (async (u: string) => {
  const q = decodeURIComponent(u);
  if (q.includes("wbsearchentities")) return Response.json({ search: /Deutschland/.test(q) ? [{ id: "Q183", label: "Deutschland", description: "Staat in Mitteleuropa" }] : /GTA 6/.test(q) ? [{ id: "Q9", label: "GTA 6", description: "Familienname" }, { id: "Q1", label: "Grand Theft Auto VI", description: "Computerspiel von Rockstar Games" }] : [] });
  if (q.includes("property=P6")) return Response.json({ claims: { P6: [claim({ id: "Q567", from: "+2005-11-22T00:00:00Z", to: "+2021-12-08T00:00:00Z" }), claim({ id: "Q77", rank: "preferred", from: "+2025-05-06T00:00:00Z" })] } });
  if (q.includes("property=P577")) return Response.json({ claims: { P577: [claim({ time: "+2025-00-00T00:00:00Z", precision: 9, rank: "deprecated" }), claim({ time: "+2027-03-18T00:00:00Z" })] } });
  if (q.includes("ids=Q77")) return Response.json({ entities: { Q77: { labels: { de: { value: "Erika Muster" } } } } });
  return Response.json({});
}) as typeof fetch;
const now = new Date("2027-01-01T12:00:00Z");

describe("Fakten aus Wikidata", () => {
  it("Amt: wer es jetzt hat, mit Datum", async () => { const a = await factAnswer("Wer ist der Bundeskanzler von Deutschland?", wd, now); expect(a?.text).toBe("Erika Muster ist Bundeskanzler von Deutschland, im Amt seit 6. Mai 2025."); });
  it("Erscheinungstermin: das Spiel, nicht der Familienname; veraltete Angaben zählen nicht", async () => { const a = await factAnswer("Wann kommt GTA 6 raus?", wd, now); expect(a?.text).toBe("Grand Theft Auto VI soll am 18. März 2027 erscheinen."); });
  it("lässt andere Fragen in Ruhe", async () => { for (const q of ["Wann kommt der Bus?", "Wer ist der beste Spieler?", "Wann kommt Bayern raus?", "Wie alt ist der Bundeskanzler?"]) expect(asksFact(q), q).toBeNull(); expect(await factAnswer("Wann kommt Unbekanntxyz raus?", wd, now)).toBeNull(); });
});

describe("Schach-Trainer", () => {
  const g = chParsePgn("1. e4 e5 2. Qh5 Nc6 3. Qxe5+ Nxe5"), ev = [20, 20, 20, -40, -40, -850, -880].map((cp) => ({ cp } as { cp: number; bestUci?: string; best?: string })); ev[4].bestUci = "g1f3"; ev[4].best = "Nf3";
  it("findet den Fehler, nennt das Muster und macht eine Aufgabe daraus", () => {
    const m = mistakesOf({ san: g.san, me: "w" }, ev); expect(m).toHaveLength(1); expect(m[0]).toMatchObject({ played: "Qxe5+", bestSan: "Nf3", motif: "hang", phase: "opening" });
    const s = coachStats([{ id: "1", at: 1, san: g.san, me: "w", result: "0-1", evals: ev }, { id: "2", at: 2, san: g.san, me: "b", result: "0-1", evals: ev }]);
    expect(s.games).toBe(2); expect(s.motifs.hang).toBe(1); expect(s.phases.opening).toBe(1); expect(s.trend.map((x) => x.at)).toEqual([1, 2]); expect(s.trend[1].acc).toBeGreaterThan(s.trend[0].acc); expect(s.advice).toContain("Figur");
  });
});

describe("Mein Verein", () => {
  const m = (iso: string, a: string, b: string, done: boolean, r?: [number, number]) => ({ matchDateTimeUTC: iso, leagueName: "1. Fußball-Bundesliga 2026/2027", group: { groupName: "15. Spieltag" }, team1: { teamId: a === "Bayern" ? 40 : 1, teamName: a }, team2: { teamId: b === "Bayern" ? 40 : 1, teamName: b }, matchIsFinished: done, matchResults: r ? [{ resultTypeID: 2, pointsTeam1: r[0], pointsTeam2: r[1] }] : [], goals: [] });
  it("letztes, nächstes und laufendes Spiel", () => {
    const c = cardOf(40, [m("2026-12-18T19:30:00Z", "Bayern", "Bremen", true, [2, 0]), m("2027-01-09T17:30:00Z", "Gladbach", "Bayern", false)], now);
    expect(c.last).toMatchObject({ home: "Bayern", score: "2:0", won: true }); expect(c.next).toMatchObject({ away: "Bayern" }); expect(c.live).toBeNull();
    const l = cardOf(40, [{ ...m("2027-01-01T11:30:00Z", "Bayern", "Köln", false), goals: [{ scoreTeam1: 1, scoreTeam2: 0 }] }], now); expect(l.live).toMatchObject({ score: "1:0" });
  });
});
