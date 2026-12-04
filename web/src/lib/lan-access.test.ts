import { describe, expect, it } from "vitest";
import { fixMakesPrivate, lanBlocked, shortAddress, type NetworkAccess } from "./lan-access";

const d = (state: string, over: Partial<NetworkAccess> = {}): NetworkAccess => ({ supported: true, state, detail: "x", networks: [], canFix: true, ...over });

describe("Erreichbarkeit im Heimnetz", () => {
  it("warnt nur, wenn Windows wirklich etwas blockiert", () => {
    for (const s of ["blocked", "no-rule", "public-network"]) expect(lanBlocked(d(s)), s).toBe(true);
    for (const s of ["allowed", "firewall-off", "unknown"]) expect(lanBlocked(d(s)), s).toBe(false);
    expect(lanBlocked(d("no-rule", { supported: false }))).toBe(false);      // Linux-Begleiter: nichts zu prüfen
    expect(lanBlocked(null)).toBe(false);
    expect(lanBlocked(undefined)).toBe(false);
  });
  it("stuft nur dann auf „privat“ um, wenn ein Netz als öffentlich gilt", () => {
    expect(fixMakesPrivate(d("no-rule", { networks: [{ id: "a", name: "Heim", category: 1 }] }))).toBe(false);
    expect(fixMakesPrivate(d("no-rule", { networks: [{ id: "a", name: "Heim", category: 0 }] }))).toBe(true);
    expect(fixMakesPrivate(d("public-network"))).toBe(true);
  });
  it("kürzt die Adresse fürs Abtippen", () => {
    expect(shortAddress("http://192.168.178.20:8787")).toBe("192.168.178.20:8787");
    expect(shortAddress("http://192.168.178.20:8787/")).toBe("192.168.178.20:8787");
    expect(shortAddress("https://nilshenke-ops.github.io/pc-game-launcher-ultimate")).toBe("nilshenke-ops.github.io/pc-game-launcher-ultimate");
  });
});
