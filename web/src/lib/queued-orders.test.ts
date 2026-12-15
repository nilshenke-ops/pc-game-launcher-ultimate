import { beforeEach, describe, expect, it, vi } from "vitest";
const store = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
vi.stubGlobal("window", { dispatchEvent: () => true, localStorage });
import { addOrder, offlineCommand, orderIntent, orders, removeOrder } from "./queued-orders";
beforeEach(() => store.clear());

describe("vorgemerkte Aufträge", () => {
  it("erkennt „immer wenn ich den PC verbinde …“", () => {
    expect(orderIntent("Auftrag immer wenn ich den pc verbinde starte automatisch steam")).toEqual({ text: "Starte steam", every: true });
    expect(orderIntent("Starte Discord sobald der PC online ist")).toEqual({ text: "Starte Discord", every: false });
    expect(orderIntent("Jedes Mal wenn der PC an ist, öffne Spotify")).toEqual({ text: "Öffne Spotify", every: true });
    expect(orderIntent("Wie ist das Wetter")).toBeNull();
  });
  it("Befehle ohne PC werden erkannt, Fragen nicht", () => {
    expect(offlineCommand("Starte Steam")).toBe(true);
    expect(offlineCommand("Starte ich Steam besser jetzt?")).toBe(false);
    expect(offlineCommand("Wer war Einstein")).toBe(false);
    expect(offlineCommand("Mach mir ein Soundboard zu Minecraft")).toBe(false);   // handled by JARVIS itself, no PC needed
    expect(offlineCommand("Stell einen Timer auf 5 Minuten")).toBe(false);
    expect(offlineCommand("Öffne Discord")).toBe(true);
  });
  it("speichert ohne doppelte, löscht", () => {
    const a = addOrder({ text: "Starte Steam", every: true });
    addOrder({ text: "starte steam", every: false });
    expect(orders()).toHaveLength(1);
    removeOrder(a.id);
    expect(orders()).toHaveLength(0);
  });
});

describe("Keine-Antwort-Texte", () => {
  it("wechseln und wiederholen sich nicht direkt", async () => {
    const { noAnswerText, resetNoAnswer } = await import("./no-answer");
    resetNoAnswer();
    const a = noAnswerText("frage"), b = noAnswerText("frage");
    expect(a).not.toBe(b);
    expect(noAnswerText("x", true)).toContain("verbundenem PC");
  });
});
