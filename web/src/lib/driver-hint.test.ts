import { describe, expect, it } from "vitest";
import { driverHint, parseDriverDate } from "./driver-hint";

const now = new Date(Date.UTC(2026, 11, 9));
describe("Treiber-Hinweis", () => {
  it("liest die üblichen Datumsformen", () => {
    expect(parseDriverDate("3-15-2024")?.toISOString().slice(0, 10)).toBe("2024-03-15");
    expect(parseDriverDate("2024-03-15")?.toISOString().slice(0, 10)).toBe("2024-03-15");
    expect(parseDriverDate("15.03.2024")?.toISOString().slice(0, 10)).toBe("2024-03-15");
    expect(parseDriverDate("15-3-2024")?.toISOString().slice(0, 10)).toBe("2024-03-15");
    expect(parseDriverDate("kaputt")).toBeNull(); expect(parseDriverDate(null)).toBeNull(); expect(parseDriverDate("13-14-2024")).toBeNull();
  });
  it("meldet nur alte Treiber bekannter Hersteller", () => {
    expect(driverHint("NVIDIA GeForce RTX 4070", "3-15-2024", now)?.vendor).toBe("NVIDIA");
    expect(driverHint("AMD Radeon RX 7800", "1-1-2025", now)?.months).toBeGreaterThanOrEqual(6);
    expect(driverHint("NVIDIA GeForce RTX 4070", "11-20-2026", now)).toBeNull();
    expect(driverHint("Unbekannte Karte", "1-1-2020", now)).toBeNull();
    expect(driverHint("NVIDIA GeForce RTX 4070", null, now)).toBeNull();
  });
});
