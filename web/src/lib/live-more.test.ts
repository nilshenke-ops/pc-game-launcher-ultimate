import { describe, expect, it } from "vitest";
import { asksNews, coinQuery, cryptoAnswer, worldClockAnswer } from "./live-more";

describe("live more", () => {
  it("world clock", () => {
    const now = new Date("2026-12-15T12:00:00Z");
    expect(worldClockAnswer("Wie spät ist es in Tokio?", now)?.text).toContain("21:00");
    expect(worldClockAnswer("Wie spät ist es in Hintertupfingen?", now)).toBeNull();
  });
  it("crypto", async () => {
    expect(coinQuery("Wie viel kostet Bitcoin gerade?")?.[0]).toBe("bitcoin");
    expect(coinQuery("Was ist Bitcoin?")).toBeNull();
    const f = (async () => ({ ok: true, json: async () => ({ bitcoin: { eur: 90000, usd: 95000, eur_24h_change: 2.34 } }) })) as unknown as typeof fetch;
    const r = await cryptoAnswer("Bitcoin Preis", f);
    expect(r?.text).toContain("90.000");
    expect(r?.text).toContain("+2,3");
  });
  it("news only for headlines", () => {
    expect(asksNews("Was sind die Nachrichten heute?")).toBe(true);
    expect(asksNews("Gaming News")).toBe(false);
  });
});
