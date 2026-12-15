import { describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
const ls = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
vi.stubGlobal("localStorage", ls);
vi.stubGlobal("window", { localStorage: ls });
import { currencyQuery, unitAnswer, asksChessRating, calc, calcAnswer, chessRatingAnswer, easter, timeAnswer, wikiSubject } from "./quick-answers";

describe("quick answers", () => {
  it("recognises chess rating questions", () => {
    expect(asksChessRating("Wie viel elo habe ich in lichess und Chess.com")).toBe(true);
    expect(asksChessRating("Was ist Elo?")).toBe(false);
  });
  it("calculates safely", () => {
    expect(calc("2+3*4")).toBe(14);
    expect(calc("(2+3)*4")).toBe(20);
    expect(calc("2^3^2")).toBe(512);
    expect(calc("alert(1)")).toBeNull();
    expect(calc("1/0")).toBeNull();
    expect(calcAnswer("Was ist 15% von 80?")?.text).toContain("12");
    expect(calcAnswer("12 x 7 + 3")?.text).toContain("87");
    expect(calcAnswer("Was ist Minecraft")).toBeNull();
  });
  it("time and countdowns", () => {
    const now = new Date(2026, 11, 14, 23, 8);
    expect(timeAnswer("Wie spät ist es?", now)?.text).toContain("23:08");
    expect(timeAnswer("Welcher Tag ist heute?", now)?.text).toContain("Montag");
    expect(timeAnswer("Wie viele Tage bis Weihnachten?", now)?.text).toContain("10 Tage");
    expect(easter(2026).getMonth()).toBe(3); expect(easter(2026).getDate()).toBe(5);
  });
  it("wikipedia only for general subjects", () => {
    expect(wikiSubject("Wer war Albert Einstein?")).toBe("Albert Einstein");
    expect(wikiSubject("Was ist ein Quasar?")).toBe("Quasar");
    expect(wikiSubject("Was ist der Savegame-Tresor?")).toBeNull();
    expect(wikiSubject("Was ist mein bestes Spiel")).toBeNull();
  });
  it("reads the rating from the public APIs", async () => {
    localStorage.setItem("pgl.mg.ch.ccAccount", JSON.stringify("nils_cc"));
    const f = (async (url: string) => ({ ok: true, json: async () => (String(url).includes("lichess") ? { perfs: { blitz: { rating: 1500, games: 9 } } } : { chess_rapid: { last: { rating: 1200 } } }) })) as unknown as typeof fetch;
    const r = await chessRatingAnswer("Wie viel Elo habe ich in Lichess und Chess.com", f, "nils_li");
    expect(r?.text).toContain("Blitz 1500");
    expect(r?.text).toContain("Rapid 1200");
  });
  it("currency and units", () => {
    expect(currencyQuery("Wie viel sind 50 Euro in Dollar?")).toEqual({ amount: 50, from: "EUR", to: "USD" });
    expect(currencyQuery("100 USD in EUR")).toEqual({ amount: 100, from: "USD", to: "EUR" });
    expect(currencyQuery("Was ist ein Euro")).toBeNull();
    expect(unitAnswer("10 km in meilen")?.text).toContain("6,214");
    expect(unitAnswer("100 °C in °F")?.text).toContain("212");
    expect(unitAnswer("5 kg in km")).toBeNull();
  });
});
