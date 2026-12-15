import { describe, expect, it } from "vitest";
import { describeRule, parseReminder, timeFrom } from "./reminders-parse";

describe("Erinnerungen per Satz verstehen", () => {
  it("Uhrzeiten", () => {
    expect(timeFrom("morgens um 8 Uhr")).toBe("08:00"); expect(timeFrom("um 18:30")).toBe("18:30"); expect(timeFrom("um 7.15 Uhr")).toBe("07:15");
    expect(timeFrom("um halb 9")).toBe("08:30"); expect(timeFrom("abends um 7 Uhr")).toBe("19:00"); expect(timeFrom("irgendwann")).toBeNull();
  });
  it("Wetter morgens um 8 – täglich", () => {
    expect(parseReminder("Erstell mir eine Erinnerung für das Wetter morgens um 8 Uhr")).toMatchObject({ type: "weather", time: "08:00", days: "daily", place: null });
    expect(parseReminder("Schick mir jeden Tag um 7:30 Uhr das Wetter in Hamburg")).toMatchObject({ type: "weather", time: "07:30", place: "Hamburg" });
    expect(parseReminder("Erinner mich werktags um 6 Uhr ans Wetter")).toMatchObject({ type: "weather", days: "weekdays" });
  });
  it("Spielstand anpinnen", () => {
    expect(parseReminder("Pin mir immer den Spielstand von FC Bayern München gegen ihren Gegner an, egal gegen wen")).toMatchObject({ type: "team", query: expect.stringContaining("Bayern") });
    expect(parseReminder("Benachrichtige mich bei Toren von Dortmund")).toMatchObject({ type: "team" });
  });
  it("freie Erinnerung", () => {
    expect(parseReminder("Erinner mich um 18 Uhr an Training")).toEqual({ type: "remind", time: "18:00", days: "once", text: "Training", startTomorrow: false });
    expect(parseReminder("Erinner mich jeden Tag um 9 Uhr daran, Tabletten zu nehmen")).toMatchObject({ type: "remind", days: "daily", text: "Tabletten zu nehmen" });
  });
  it("auflisten und löschen", () => {
    expect(parseReminder("Welche Erinnerungen habe ich?")).toEqual({ type: "list" });
    expect(parseReminder("Lösch die Wetter-Erinnerung")).toMatchObject({ type: "remove", what: "weather" });
    expect(parseReminder("Lösch alle Erinnerungen")).toMatchObject({ type: "remove", what: "all" });
  });
  it("lässt normale Fragen in Ruhe", () => {
    for (const q of ["Wie wird das Wetter morgen in Berlin?", "Wer spielt heute gegen Bayern?", "Was ist ein Rochade im Schach", "Wie ist der Spielstand bei Bayern", "Erinner mich an nichts", "Schick mir das Wetter in Berlin"]) expect(parseReminder(q)).toBeNull();
  });
  it("beschreibt Regeln", () => {
    expect(describeRule({ id: "a", kind: "weather", time: "08:00", days: "daily", place: "Berlin" })).toBe("Wetter für Berlin: jeden Tag um 08:00 Uhr");
  });
});
