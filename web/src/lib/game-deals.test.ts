import { beforeEach, describe, expect, it } from "vitest";
import { asksFreeGames, dealGame, dealsAnswer, resetDealCache, resetStores, storeSearchLinks } from "./game-deals";

describe("game deals", () => {
  beforeEach(() => { resetDealCache(); resetStores(); });
  it("extracts the game", () => {
    expect(dealGame("Preisvergleich für Elden Ring")).toBe("Elden Ring");
    expect(dealGame("Wo kaufe ich Hades 2 am günstigsten?")).toBe("Hades 2");
    expect(dealGame("Was kostet Cyberpunk 2077 bei Eneba?")).toBe("Cyberpunk 2077");
    expect(dealGame("Ist Baldur's Gate 3 gerade im Angebot?")).toBe("Baldur's Gate 3");
    expect(dealGame("Was kostet ein Döner")).toBeNull();
    expect(dealGame("Was kostet Steam")).toBeNull();
  });
  it("free games", () => {
    expect(asksFreeGames("Welche Spiele sind gerade kostenlos bei Epic?")).toBe(true);
    expect(asksFreeGames("Spiele sind toll")).toBe(false);
  });
  it("links to key shops", () => {
    const l = storeSearchLinks("Hades 2");
    expect(l.map((x) => x.label)).toEqual(expect.arrayContaining(["Eneba", "Instant Gaming", "Kinguin"]));
  });
  it("lists the cheapest official shops and is honest about key shops", async () => {
    const f = (async (u: string) => ({ ok: true, json: async () => {
      u = String(u);
      if (u.includes("/stores")) return [{ storeID: "1", storeName: "Steam" }, { storeID: "7", storeName: "GOG" }];
      if (u.includes("games?title=")) return [{ gameID: "9", external: "Hades II", cheapest: "20" }];
      if (u.includes("games?id=")) return { info: { title: "Hades II" }, cheapestPriceEver: { price: "18.00" }, deals: [{ storeID: "1", price: "24.99", retailPrice: "29.99", savings: "16.7", dealID: "a" }, { storeID: "7", price: "22.50", retailPrice: "29.99", savings: "25", dealID: "b" }] };
      return { rates: { EUR: 0.9 } };
    } })) as unknown as typeof fetch;
    const r = await dealsAnswer("Hades II", f);
    expect(r.text.indexOf("GOG")).toBeLessThan(r.text.indexOf("Steam"));
    expect(r.text).toContain("20,25 €");
    expect(r.text).toContain("keine offene Preisschnittstelle");
  });
});
