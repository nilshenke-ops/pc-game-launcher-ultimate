import { describe, expect, it, vi } from "vitest";
import { asksFact, asksJoke, dateAnswer, FACTS, funAnswer, JOKES, makePassword, parseDate, passwordIntent } from "./jarvis-fun";
import { translateAnswer, translateIntent } from "./jarvis-translate";

const NOW = new Date("2026-12-15T10:00:00");

describe("Witze, Fakten", () => {
  it("erkennt Wünsche und wiederholt erst nach allen", () => {
    expect(asksJoke("Erzähl mir einen Witz")).toBe(true);
    expect(asksJoke("Wie ist das Wetter")).toBe(false);
    expect(asksFact("Erzähl mir einen Fun Fact")).toBe(true);
    expect(asksFact("Wie spät ist es")).toBe(false);
    const seen = new Set<string>();
    for (let i = 0; i < JOKES.length; i++) seen.add(funAnswer("Erzähl einen Witz")!.text);
    expect(seen.size).toBe(JOKES.length);
    expect(FACTS.length).toBeGreaterThan(10);
  });
});

describe("Passwort", () => {
  it("erkennt Wunsch, Länge und Sonderzeichen, nie „Passwort vergessen“", () => {
    expect(passwordIntent("Erstelle ein Passwort mit 20 Zeichen")).toEqual({ length: 20, symbols: true });
    expect(passwordIntent("Generiere ein sicheres Passwort ohne Sonderzeichen")).toEqual({ length: 16, symbols: false });
    expect(passwordIntent("Ich habe mein Passwort vergessen")).toBeNull();
    expect(passwordIntent("Passwort ändern")).toBeNull();
  });
  it("erzeugt von jeder Sorte etwas, in der Länge, ohne Verwechslungszeichen", () => {
    for (let i = 0; i < 50; i++) {
      const p = makePassword({ length: 14, symbols: true });
      expect(p).toHaveLength(14);
      expect(p).toMatch(/[a-z]/); expect(p).toMatch(/[A-Z]/); expect(p).toMatch(/\d/); expect(p).toMatch(/[!#$%&*+\-=?@_]/);
      expect(p).not.toMatch(/[lIO01]/);
    }
    expect(makePassword({ length: 12, symbols: false })).toMatch(/^[a-zA-Z2-9]{12}$/);
    expect(makePassword({ length: 16, symbols: true })).not.toBe(makePassword({ length: 16, symbols: true }));
  });
});

describe("Datum", () => {
  it("liest Datumsangaben", () => {
    expect(parseDate("24.12.2027", NOW)?.getFullYear()).toBe(2027);
    expect(parseDate("24.12.", NOW)?.getFullYear()).toBe(2026);
    expect(parseDate("1.3.", NOW)?.getFullYear()).toBe(2027);          // already past this year → next year
    const m = parseDate("1. märz 2027", NOW)!; expect([m.getMonth(), m.getDate()]).toEqual([2, 1]);
    const a = parseDate("3. april 2027", NOW)!; expect([a.getMonth(), a.getDate()]).toEqual([3, 3]);
    const d = parseDate("15. dezember 2027", NOW)!; expect([d.getMonth(), d.getDate()]).toEqual([11, 15]);
    expect(parseDate("31.2.2027", NOW)).toBeNull();
  });
  it("Wochentag, in N Tagen, Tage bis", () => {
    expect(dateAnswer("Welcher Wochentag ist der 24.12.2026?", NOW)).toContain("Donnerstag");
    expect(dateAnswer("Was ist in 100 Tagen für ein Datum?", NOW)).toContain("2027");
    expect(dateAnswer("Wie viele Tage sind es bis 24.12.2026?", NOW)).toContain("9 Tage");
    expect(dateAnswer("Wie ist das Wetter", NOW)).toBeNull();
  });
});

describe("Übersetzer", () => {
  it("erkennt Anfragen", () => {
    expect(translateIntent("Übersetze „Guten Morgen“ ins Spanische")).toEqual({ text: "Guten Morgen", to: "es", from: "de" });
    expect(translateIntent("Übersetze Guten Morgen auf Spanisch")).toEqual({ text: "Guten Morgen", to: "es", from: "de" });
    expect(translateIntent("Wie sagt man Danke auf Englisch?")).toEqual({ text: "Danke", to: "en", from: "de" });
    expect(translateIntent("Übersetze thank you auf Deutsch")).toEqual({ text: "thank you", to: "de", from: "en" });
    expect(translateIntent("Wie ist das Wetter")).toBeNull();
  });
  it("fragt MyMemory und weist Fehler ab", async () => {
    const ok = vi.fn(async (u: string) => ({ ok: true, json: async () => ({ responseData: { translatedText: "Buenos días" }, responseStatus: 200, u }) })) as unknown as typeof fetch;
    const r = await translateAnswer({ text: "Guten Morgen", to: "es", from: "de" }, ok);
    expect(r?.text).toContain("Buenos días");
    expect((ok as unknown as { mock: { calls: string[][] } }).mock.calls[0][0]).toContain("langpair=de|es");
    const bad = (async () => ({ ok: true, json: async () => ({ responseData: { translatedText: "MYMEMORY WARNING: QUOTA" }, responseStatus: 200 }) })) as unknown as typeof fetch;
    expect(await translateAnswer({ text: "x", to: "es", from: "de" }, bad)).toBeNull();
  });
});

describe("smallTalk – sofort, ohne KI-Dienst", () => {
  const noon = new Date(2026, 11, 19, 13, 0);
  it("Begrüßung, Dank, Befinden", async () => {
    const { smallTalk } = await import("./jarvis-fun");
    expect(smallTalk("Hallo", noon)).toMatch(/Guten Tag/);
    expect(smallTalk("hey jarvis!", noon)).toMatch(/JARVIS/);
    expect(smallTalk("Moin 👋", new Date(2026, 11, 19, 8))).toMatch(/Guten Morgen/);
    expect(smallTalk("Danke!", noon)).toMatch(/Gern/);
    expect(smallTalk("Wie geht's?", noon)).toMatch(/gut/);
    expect(smallTalk("wer bist du", noon)).toMatch(/JARVIS/);
  });
  it("alles andere geht weiter an die normale Verarbeitung", async () => {
    const { smallTalk } = await import("./jarvis-fun");
    expect(smallTalk("Hallo, starte Steam", noon)).toBeNull();
    expect(smallTalk("Wie wird das Wetter morgen", noon)).toBeNull();
    expect(smallTalk("", noon)).toBeNull();
  });
});

describe("smallTalk – Hilfe und Langeweile", () => {
  it("antwortet sofort", async () => {
    const { smallTalk } = await import("./jarvis-fun");
    expect(smallTalk("Was kannst du?")).toMatch(/starten/);
    expect(smallTalk("Mir ist langweilig")).toMatch(/spielen/);
  });
});
