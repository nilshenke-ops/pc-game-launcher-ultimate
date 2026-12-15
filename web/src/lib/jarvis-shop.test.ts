import { describe, expect, it } from "vitest";
import { budgetFrom, compareReply, pickFor, productFrom, recommendReply, shopAnswer, shopIntent } from "./jarvis-shop";
import { BLOCKED, CATALOG, SHOPS } from "./shop-catalog";

describe("Einkaufshilfe: Wünsche erkennen", () => {
  it("Empfehlung je Kategorie, mit Budget", () => {
    expect(shopIntent("Welche Gaming Tastatur ist am besten?")).toEqual({ kind: "recommend", cat: "tastatur", budget: null });
    expect(shopIntent("Empfiehl mir einen Monitor bis 300 Euro")).toEqual({ kind: "recommend", cat: "monitor", budget: 300 });
    expect(shopIntent("Welche Maus ist gut für 60 €?")).toEqual({ kind: "recommend", cat: "maus", budget: 60 });
    expect(shopIntent("Was ist das beste Headset?")?.kind).toBe("recommend");
  });
  it("Produkt vergleichen", () => {
    expect(shopIntent("Preise vergleichen für Logitech G305")).toEqual({ kind: "compare", product: "Logitech G305" });
    expect(productFrom("Wo bekomme ich die RTX 4070 am günstigsten?")).toBe("RTX 4070");
    expect(productFrom("Was kostet die Razer Viper V3 Pro am günstigsten?")).toBe("Razer Viper V3 Pro");
  });
  it("Temu & Co. werden abgelehnt, anderes Zeug nicht erkannt", () => {
    expect(shopIntent("Wo kann ich bei Temu günstig eine Tastatur kaufen?")).toEqual({ kind: "blocked" });
    expect(shopIntent("Wie ist das Wetter")).toBeNull();
    expect(shopIntent("Such mir einen Sound für Tastatur")).toBeNull();
    expect(budgetFrom("Monitor unter 250 Euro")).toBe(250);
    expect(budgetFrom("Wie spät ist es")).toBeNull();
  });
});

describe("Einkaufshilfe: Antworten", () => {
  it("Budget filtert, Tipp liegt im Budget", () => {
    const { fits, best } = pickFor("monitor", 160);
    expect(fits.every((p) => p.min <= 160)).toBe(true); expect(best?.name).toBe("AOC 24G2U");
    expect(pickFor("monitor", 10).tooCheap).toBe(true);
    const r = recommendReply("tastatur", 100);
    expect(r.text).toContain("Corsair K70 Core RGB"); expect(r.text).not.toContain("Wooting");
    expect(r.text).toContain("Live-Preise"); expect(r.text).toContain("Temu");
  });
  it("Links nur zu erlaubten Seiten, nie Temu & Co.", async () => {
    const hosts = new Set(["geizhals.de", "www.idealo.de", "www.amazon.de", "www.ebay.de", "www.alternate.de", "www.mindfactory.de", "www.caseking.de", "www.mediamarkt.de", "www.saturn.de"]);
    const all = [...recommendReply("maus", null).actions, ...compareReply("Test & Co 5\"").actions, ...((await shopAnswer("Welcher Controller?"))?.actions ?? [])];
    expect(all.length).toBeGreaterThan(10);
    for (const a of all) { const u = new URL(String(a.params?.url)); expect(u.protocol).toBe("https:"); expect(hosts.has(u.hostname)).toBe(true); expect(BLOCKED.test(u.hostname)).toBe(false); }
    expect(SHOPS.some((s) => /temu|aliexpress/i.test(s.name + s.url("x")))).toBe(false);
    expect(compareReply("A B").actions[0].params?.url).toBe("https://geizhals.de/?fs=A%20B&sort=p");
  });
  it("der Katalog ist sauber", () => {
    for (const list of Object.values(CATALOG)) for (const p of list) { expect(p.min).toBeLessThan(p.max); expect(p.why.length).toBeGreaterThan(10); }
    for (const list of Object.values(CATALOG)) expect([...list].sort((a, b) => a.min - b.min)).toEqual(list);   // cheap → expensive
  });
});
