import { describe, expect, it } from "vitest";
import { dropOutliers, matchesProduct, pagePrice, couponFrom, priceFrom, shopFor } from "./shop-trust";
import { verifyOffers, liveCompare, liveRecommend, offersFrom, type Hit, type Searcher } from "./jarvis-shop-live";
import { shopAnswer } from "./jarvis-shop";

describe("Preise & Rabattcodes erkennen", () => {
  it("Preise", () => { expect(priceFrom("Nur 49,99 € statt 69 €")).toBe(49.99); expect(priceFrom("EUR 1.299,00 inkl. Versand")).toBe(1299); expect(priceFrom("kein Preis hier")).toBeNull(); expect(priceFrom("3 € Versand")).toBeNull(); });
  it("Rabattcode nur mit echtem Code", () => {
    expect(couponFrom("Mit Gutschein-Code: SPAR15 gibt es 15 % Rabatt")).toEqual({ code: "SPAR15", text: "15 % Rabatt" });
    expect(couponFrom("Normaler Text ohne alles")).toBeNull();
    expect(couponFrom("20 % Rabatt auf Headsets")?.code).toBeNull();
  });
  it("nur bekannte Shops", () => { expect(shopFor("www.amazon.de".replace("www.", ""))?.name).toBe("Amazon"); expect(shopFor("temu.com")).toBeNull(); expect(shopFor("amazon.de.evil.com")).toBeNull(); });
});

const H = (host: string, price: string, extra = ""): Hit => ({ title: `Logitech G305 bei ${host}`, url: `https://${host}/p/g305`, content: `Logitech G305 für ${price} ${extra}`, host });
describe("Live-Preisvergleich", () => {
  it("sortiert nach Preis, wirft unbekannte Hosts weg, zeigt Vertrauen und Direktlinks", async () => {
    const search: Searcher = async () => [H("amazon.de", "39,99 €"), H("temu.com", "9,99 €"), H("alternate.de", "34,90 €", "Rabattcode: GAME10 10 % Rabatt"), H("ebay.de", "Preis auf Anfrage")];
    const r = (await liveCompare("Logitech G305", search))!;
    expect(r.text.indexOf("Alternate")).toBeLessThan(r.text.indexOf("Amazon"));
    expect(r.text).not.toMatch(/temu/i); expect(r.text).toContain("GAME10"); expect(r.text).toContain("nicht geprüft"); expect(r.text).toContain("★★★★★");
    expect(r.actions?.[0].params?.url).toBe("https://alternate.de/p/g305");
    expect(offersFrom([H("temu.com", "1 €")])).toEqual([]);
  });
  it("Empfehlung: Tests + günstigstes Angebot; ohne Treffer null", async () => {
    const search: Searcher = async (_q, o) => o.domains?.includes("computerbase.de") ? [{ title: "Beste Gaming-Tastatur 2026", url: "https://computerbase.de/test", content: "Corsair K70 ist unser Favorit", host: "computerbase.de" }] : [{ ...H("mindfactory.de", "89 €"), title: "Corsair K70 Core RGB", content: "Corsair K70 Core RGB für 89 €" }];
    const r = (await liveRecommend("tastatur", null, search, { name: "Corsair K70", q: "Corsair K70" }))!;
    expect(r.text).toContain("computerbase.de"); expect(r.text).toContain("Mindfactory");
    expect(await liveRecommend("tastatur", null, async () => null, null)).toBeNull();
  });
  it("shopAnswer: mit Suche live, ohne Suche Fallback mit Hinweis, bei leerer Suche Fallback", async () => {
    const live = await shopAnswer("Preise vergleichen für Logitech G305", async () => [H("amazon.de", "39,99 €")]);
    expect(live?.text).toContain("live");
    expect((await shopAnswer("Preise vergleichen für Logitech G305", null))?.text).toContain("Websuche-Schlüssel");
    expect((await shopAnswer("Preise vergleichen für Logitech G305", async () => null))?.actions?.length).toBeGreaterThan(5);
  });
});

describe("Genauigkeit", () => {
  it("Seitenpreis aus JSON-LD, sonst Text", () => { expect(pagePrice('{"@type":"Offer","price":"34.90","priceCurrency":"EUR"}')).toBe(34.9); expect(pagePrice("Logitech G305 nur 41,50 € lieferbar")).toBe(41.5); });
  it("Produkt-Abgleich: Zubehör und andere Modelle fliegen raus", () => {
    expect(matchesProduct("Logitech G305", "Logitech G305 Lightspeed Maus")).toBe(true);
    expect(matchesProduct("Logitech G305", "Logitech G502 Maus")).toBe(false);
    expect(matchesProduct("Redragon K552 Kumara", "Tastatur Redragon K552 Kumara RGB")).toBe(true);
  });
  it("Ausreißer (Kabel statt Produkt) werden entfernt", () => { expect(dropOutliers([{ price: 40 }, { price: 42 }, { price: 45 }, { price: 6 }]).length).toBe(3); expect(dropOutliers([{ price: 5 }, { price: 60 }]).length).toBe(2); });
  it("Prüfung auf der Produktseite ersetzt den Suchpreis und markiert ✔; Seite ohne Produkt fliegt raus", async () => {
    const offers = offersFrom([H("amazon.de", "30,00 €"), H("alternate.de", "35,00 €")], "Logitech G305");
    const pages = new Map([["https://amazon.de/p/g305", "Logitech G305 Maus – 39,99 € – sofort lieferbar"], ["https://alternate.de/p/g305", "Seite nicht gefunden"]]);
    const v = await verifyOffers(offers, "Logitech G305", async () => pages);
    expect(v.length).toBe(1); expect(v[0].price).toBe(39.99); expect(v[0].verified).toBe(true);
    const r = (await liveCompare("Logitech G305", async () => [H("amazon.de", "30,00 €")], async () => new Map([["https://amazon.de/p/g305", "Logitech G305 für 39,99 €"]])))!;
    expect(r.text).toContain("39,99 € ✔");
  });
});
