// What JARVIS must not do any more: answer with a help text of the app that has nothing to do with the question.
import { describe, expect, it } from "vitest";
import { answerOffline } from "./assistant-offline";
import { timerIntent } from "./jarvis-helpers";
import { smallTalk } from "./jarvis-fun";
import { advanceTimer, resetTimers, startCountdown } from "./island-timer";
import { translateIntent } from "./jarvis-translate";
import { fallbackIntent } from "./web-lookup";
import { worthGrounding } from "./grounding";
import { usefulPassages } from "./free-ai-local";
import type { LibraryItem } from "./types";

const ask = (q: string) => answerOffline(q, { library: [], paired: false });
const GENERAL = ["Was soll ich heute spielen?", "Empfiehl mir ein Spiel wie Skyrim", "Wie hoch ist der Eiffelturm und wer hat ihn gebaut?", "Schreib mir eine Einladung für einen Spieleabend am Freitag",
  "Erinnere mich in 10 Minuten an die Pizza", "Was koche ich heute mit Nudeln und Tomaten?", "Wie besiege ich Malenia in Elden Ring?", "Warum ist der Himmel blau?",
  "Erkläre mir den Unterschied zwischen DLSS und FSR", "Wer hat die Fußball-WM 2014 gewonnen?", "Welche Grafikkarte lohnt sich für 1440p?", "Schreib ein Gedicht über meinen Hund",
  "Was ist die Hauptstadt von Australien?", "Wie lerne ich schneller Englisch?", "Was schenke ich meiner Schwester zum Geburtstag?", "Wie baue ich in Minecraft eine Eisenfarm?"];
const APP: [string, RegExp][] = [
  ["Wie hören andere in Discord meine Sounds?", /Discord/], ["Kann ich unterwegs mit 5G auf den PC zugreifen?", /unterwegs/], ["wo stelle ich einen zielpreis ein", /Deal Radar/],
  ["Wie richte ich Discord mit dem Soundboard ein?", /Discord/], ["Wie ändere ich das Design?", /Design|Personalisierung|Aussehen/], ["Wie verbinde ich mein Handy mit dem PC?", /verbind|koppel|Tailscale|Handy|Zugriff/i],
  ["Was ist das Deck?", /Deck/], ["Wie mache ich ein Backup?", /Backup|Sicherung/i], ["Wie funktioniert der Quest-Coach?", /Coach|Journal/i],
];

describe("JARVIS knows what he does not know", () => {
  it.each(GENERAL)("does not paste an app help text: %s", (q) => { const r = ask(q); expect(`${r.unsure} ${r.sources}`).toBe("true "); });
  it.each(APP)("still finds the help for the app: %s", (q, title) => { const r = ask(q); expect(r.unsure).toBeFalsy(); expect(r.sources[0]).toMatch(title); });
});

describe("JARVIS helps beyond gaming", () => {
  it.each(["Schreib eine E-Mail an meinen Chef", "Schreib ein Gedicht über meinen Hund", "Empfiehl mir ein Spiel wie Skyrim", "Mach mir einen Trainingsplan für Rocket League", "Gib mir Ideen für ein Minecraft-Haus"])("goes to the AI, not to a wiki: %s", (q) => expect(fallbackIntent(q)).toMatchObject({ create: true, raw: q }));
  it("a question for facts is still looked up, an order still is not", () => {
    expect(fallbackIntent("Hornet Hollow Knight")?.create).toBeUndefined();
    for (const q of ["Mach das Licht aus", "Erstelle ein Profil", "Starte Hades"]) expect(fallbackIntent(q), q).toBeNull();
  });
  it("passes long questions on to the sources and the AI", () => {
    expect(fallbackIntent("Schreib mir bitte eine nette Einladung für einen Spieleabend am Freitag um acht bei mir zu Hause mit fünf Freunden und Pizza")).not.toBeNull();
    expect(fallbackIntent("Danke")).toBeNull();
  });
});

describe("without an AI", () => {
  it("does not search encyclopedias for something that has to be written or recommended", () => {
    expect(worthGrounding("Empfiehl mir ein Spiel wie Skyrim")).toBe(false);
    expect(worthGrounding("Wie hoch ist der Eiffelturm und wer hat ihn gebaut?")).toBe(true);
  });
  it("shows only passages that are about the question", () => {
    const p = "Quellen:\n1. Unter deinen Schutz und Schirm (Wikipedia): unsere Fürsprecherin, empfiehl uns deinem Sohne.\n2. Eiffelturm (Wikipedia): Der Eiffelturm ist ein 330 Meter hoher Turm in Paris.";
    expect(usefulPassages("Wie hoch ist der Eiffelturm?", p)).toEqual(["Eiffelturm (Wikipedia): Der Eiffelturm ist ein 330 Meter hoher Turm in Paris."]);
  });
  it("picks something from the own library when asked what to play", () => {
    const g = { id: "a", kind: "game", name: "Hades", source: "steam", target: "a", args: "", processNames: [], categories: [], favorite: false, addedAt: "" } as LibraryItem;
    const r = answerOffline("Was soll ich heute spielen?", { library: [g], paired: true });
    expect(r.text).toContain("Hades"); expect(r.unsure).toBeFalsy();
  });
});

describe("small everyday things work without any AI", () => {
  it("starts a timer from a reminder and keeps what it is for", () => {
    expect(timerIntent("Erinnere mich in 10 Minuten an die Pizza")).toEqual({ kind: "start", minutes: 10, what: "die Pizza" });
    expect(timerIntent("Erinner mich in einer Stunde daran, dass der Raid beginnt")).toEqual({ kind: "start", minutes: 60, what: "der Raid beginnt" });
    expect(timerIntent("Weck mich in 20 min")).toEqual({ kind: "start", minutes: 20 });
    expect(timerIntent("Erinnere mich in 3 Tagen an den Release")).toBeNull();
    expect(timerIntent("Erinnere mich in 5 Stunden an den Raid")).toEqual({ kind: "tooLong", minutes: 300, what: "den Raid" }); // never shortened silently
  });
  it("says at the end what the reminder was for", () => {
    resetTimers(); startCountdown(10, 0, "die Pizza");
    expect(advanceTimer(600_000)).toEqual({ kind: "done", what: "die Pizza" });
    startCountdown(1, 0);
    expect(advanceTimer(60_000)).toEqual({ kind: "done" });
  });
  it("translates without a named language: German to English, English to German", () => {
    expect(translateIntent("Übersetze: Ich brauche Hilfe beim Boss")).toEqual({ text: "Ich brauche Hilfe beim Boss", from: "de", to: "en" });
    expect(translateIntent("Übersetze I need help with the boss")).toEqual({ text: "I need help with the boss", from: "en", to: "de" });
    expect(translateIntent("Übersetze die Seite auf Klingonisch")).toBeNull();
  });
  it("answers thanks and greetings like a person, and nothing else", () => {
    for (const q of ["Danke, du bist super", "Hallo Jarvis", "Gute Nacht", "Wie geht es dir?"]) expect(smallTalk(q), q).toBeTruthy();
    for (const q of ["Danke, und wie wird das Wetter?", "Hallo, starte Steam", "Wie geht es meinem PC?"]) expect(smallTalk(q), q).toBeNull();
  });
});
