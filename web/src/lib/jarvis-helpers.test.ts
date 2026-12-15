import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
vi.stubGlobal("window", { dispatchEvent: () => true, localStorage });

import { applyList, applyTimer, asksBriefing, asksSun, briefingAnswer, chanceAnswer, helperAnswer, listIntent, timerIntent } from "./jarvis-helpers";
import { resetTimers, timerState } from "./island-timer";

beforeEach(() => { store.clear(); resetTimers(); });

describe("Listen", () => {
  it("erkennt Hinzufügen, Zeigen, Streichen, Leeren", () => {
    expect(listIntent("Setz Milch und Eier auf die Einkaufsliste")).toEqual({ kind: "add", list: "Einkaufsliste", items: ["Milch", "Eier"] });
    expect(listIntent("Schreib Zelt auf meine Packliste")).toEqual({ kind: "add", list: "Packliste", items: ["Zelt"] });
    expect(listIntent("Was steht auf meiner Einkaufsliste?")).toEqual({ kind: "show", list: "Einkaufsliste" });
    expect(listIntent("Streich Milch von der Einkaufsliste")).toEqual({ kind: "remove", list: "Einkaufsliste", items: ["Milch"] });
    expect(listIntent("Leere die Einkaufsliste")).toEqual({ kind: "clear", list: "Einkaufsliste" });
    expect(listIntent("Wie ist das Wetter")).toBeNull();
  });
  it("speichert, doppelt nicht, streicht und leert", () => {
    applyList({ kind: "add", list: "Einkaufsliste", items: ["Milch", "Eier"] });
    expect(applyList({ kind: "add", list: "Einkaufsliste", items: ["milch"] })).toMatch(/schon/);
    expect(applyList({ kind: "show", list: "Einkaufsliste" })).toContain("1. Milch");
    expect(applyList({ kind: "remove", list: "Einkaufsliste", items: ["Milch"] })).toMatch(/gestrichen/);
    expect(applyList({ kind: "show", list: "Einkaufsliste" })).not.toContain("Milch");
    applyList({ kind: "clear", list: "Einkaufsliste" });
    expect(applyList({ kind: "show", list: "Einkaufsliste" })).toMatch(/nichts/);
  });
});

describe("Timer", () => {
  it("erkennt Minuten, Stunden, Wörter, Pomodoro und Stopp", () => {
    expect(timerIntent("Stell einen Timer auf 10 Minuten")).toEqual({ kind: "start", minutes: 10 });
    expect(timerIntent("Timer für zwanzig Minuten")).toEqual({ kind: "start", minutes: 20 });
    expect(timerIntent("Stelle einen Timer auf 1 Stunde")).toEqual({ kind: "start", minutes: 60 });
    expect(timerIntent("Pomodoro starten")).toEqual({ kind: "pomodoro" });
    expect(timerIntent("Timer stoppen")).toEqual({ kind: "stop" });
    expect(timerIntent("Wie lange läuft der Timer noch")).toEqual({ kind: "status" });
    expect(timerIntent("Wie spät ist es")).toBeNull();
  });
  it("startet und stoppt den Insel-Timer", async () => {
    await applyTimer({ kind: "start", minutes: 5 });
    expect(timerState().end).not.toBeNull();
    expect(await applyTimer({ kind: "status" })).toMatch(/Noch/);
    await applyTimer({ kind: "stop" });
    expect(timerState().end).toBeNull();
  });
});

describe("Zufall", () => {
  it("würfelt, wirft, wählt", () => {
    expect(chanceAnswer("Würfle")).toMatch(/🎲 [1-6]$/);
    expect(chanceAnswer("Würfle mit w20 3 mal")).toMatch(/=/);
    expect(chanceAnswer("Wirf eine Münze")).toMatch(/Kopf|Zahl/);
    const n = Number(/(\d+)/.exec(chanceAnswer("Zufallszahl zwischen 5 und 7")!)![1]);
    expect(n).toBeGreaterThanOrEqual(5); expect(n).toBeLessThanOrEqual(7);
    expect(chanceAnswer("Entscheide Pizza oder Pasta oder Burger")).toMatch(/Pizza|Pasta|Burger/);
    expect(chanceAnswer("Wie ist das Wetter")).toBeNull();
  });
});

describe("Sonne und Briefing", () => {
  it("erkennt Fragen", () => {
    expect(asksSun("Wann geht die Sonne unter in Hamburg?")).toBe(true);
    expect(asksSun("Sonnenaufgang morgen")).toBe(true);
    expect(asksSun("Wie ist das Wetter")).toBe(false);
    expect(asksBriefing("Guten Morgen")).toBe(true);
    expect(asksBriefing("Gib mir das Tagesbriefing")).toBe(true);
    expect(asksBriefing("Guten Morgen Schach spielen")).toBe(false);
  });
  it("Sonnenzeiten aus Open-Meteo", async () => {
    const f = vi.fn(async (u: string) => ({ ok: true, json: async () => String(u).includes("geocoding") ? { results: [{ name: "Hamburg", latitude: 53.5, longitude: 10 }] } : { daily: { sunrise: ["2026-12-15T08:15"], sunset: ["2026-12-15T16:02"] } } })) as unknown as typeof fetch;
    const r = await helperAnswer("Wann geht die Sonne unter in Hamburg?", f);
    expect(r?.text).toContain("16:02"); expect(r?.text).toContain("08:15");
  });
  it("Briefing nennt Datum, Wetter und Listen", async () => {
    store.set("pgl.homePlace", JSON.stringify("Hamburg"));
    applyList({ kind: "add", list: "Einkaufsliste", items: ["Milch"] });
    const f = vi.fn(async (u: string) => {
      const s = String(u);
      if (s.includes("geocoding")) return { ok: true, json: async () => ({ results: [{ name: "Hamburg", latitude: 53.5, longitude: 10 }] }) };
      if (s.includes("open-meteo")) return { ok: true, json: async () => ({ current: { temperature_2m: 5, apparent_temperature: 3, precipitation: 0, weather_code: 3, wind_speed_10m: 10 }, daily: { time: ["2026-12-15", "2026-12-16"], weather_code: [3, 61], temperature_2m_max: [6, 7], temperature_2m_min: [2, 3], precipitation_probability_max: [10, 80] } }) };
      return { ok: false, status: 500, json: async () => ({}) };
    }) as unknown as typeof fetch;
    const r = await briefingAnswer(f, new Date("2026-12-15T07:30:00"));
    expect(r.text).toContain("Guten Morgen"); expect(r.text).toContain("Hamburg"); expect(r.text).toContain("Einkaufsliste: 1");
  });
});
