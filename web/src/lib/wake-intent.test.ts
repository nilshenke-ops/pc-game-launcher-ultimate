import { expect, it } from "vitest";
import { wakeIntent, wakeOrder } from "./wake-intent";
it("erkennt „PC einschalten“ und verwechselt es mit nichts anderem", () => {
  for (const q of ["Mach den PC an", "PC einschalten", "Hey Jarvis, schalte bitte meinen PC ein!", "Weck den Computer auf", "Fahr den Rechner hoch", "Starte den PC", "kannst du den PC einschalten?", "Turn on my PC", "wake up the pc", "Turn my computer on, please"]) expect(wakeIntent(q), q).toBe(true);
  for (const q of ["Starte den PC neu", "PC ausschalten", "Schalte Remote Desktop am PC ein", "Fahr den PC herunter", "Starte Forza", "Ist der PC an?", "Wie viel RAM hat mein PC", "restart the pc", "PC einschalten einrichten"]) expect(wakeIntent(q), q).toBe(false);
});
it("versteht auch Umgangssprache, andere Geräte und einen Auftrag für danach", () => {
  for (const q of ["Kannst du mal bitte meinen Rechner hochfahren", "Jarvis, mach doch schnell den Gaming-PC an", "ich will den pc starten", "PC bitte jetzt starten", "könntest du den Computer aufwecken?", "Mach die Kiste an", "Mach den PC startklar", "could you please boot my pc"]) expect(wakeIntent(q), q).toBe(true);
  for (const q of ["Wie starte ich den PC im abgesicherten Modus", "Starte den PC-Manager", "Mach den Fernseher an", "den pc", "Warum geht der PC nicht an", "Weck mich um 8", "Starte den PC neu und öffne Steam"]) expect(wakeIntent(q), q).toBe(false);
  expect(wakeOrder("Weck den Fernseher auf", ["Fernseher", "NAS"])).toEqual({ device: "Fernseher", then: null });
  expect(wakeOrder("Mach das NAS (Keller) an", ["NAS (Keller)", "NAS"])).toEqual({ device: "NAS (Keller)", then: null });
  expect(wakeOrder("Starte den PC und öffne dann Steam.")).toEqual({ device: null, then: "öffne dann Steam" });
  expect(wakeOrder("Mach den PC an, dann starte Rocket League")).toEqual({ device: null, then: "starte Rocket League" });
});
