import { expect, it } from "vitest";
import { wakeIntent } from "./wake-intent";
it("erkennt „PC einschalten“ und verwechselt es mit nichts anderem", () => {
  for (const q of ["Mach den PC an", "PC einschalten", "Hey Jarvis, schalte bitte meinen PC ein!", "Weck den Computer auf", "Fahr den Rechner hoch", "Starte den PC", "kannst du den PC einschalten?", "Turn on my PC", "wake up the pc", "Turn my computer on, please"]) expect(wakeIntent(q), q).toBe(true);
  for (const q of ["Starte den PC neu", "PC ausschalten", "Schalte Remote Desktop am PC ein", "Fahr den PC herunter", "Starte Forza", "Ist der PC an?", "Wie viel RAM hat mein PC", "restart the pc", "PC einschalten einrichten"]) expect(wakeIntent(q), q).toBe(false);
});
