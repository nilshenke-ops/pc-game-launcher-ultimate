import { describe, expect, it } from "vitest";
import { buildNotices, wishesToWatch } from "./app-notices";
const now = new Date(2027, 0, 4, 9, 30).getTime();   // Monday
describe("Hinweise der App", () => {
  it("Wunschliste: nur mit Steam-Nummer und Zielpreis", () => expect(wishesToWatch([{ title: "Elden Ring", steamAppId: "1245620", targetCents: 3000 }, { title: "Ohne Preis", steamAppId: "1", targetCents: null }, { title: "Ohne Nummer", targetCents: 500 }, { title: "Quatsch", steamAppId: "abc", targetCents: 500 }])).toEqual([{ app: 1245620, name: "Elden Ring", max: 3000 }]));
  it("Erinnerungen: nächste Tage, werktags ohne Wochenende, einmal nur einmal", () => {
    const d = buildNotices([{ id: "a", kind: "remind", time: "08:00", days: "weekdays", text: "Training" }], now, {}, {}); expect(new Date(d[0].at).getDate()).toBe(5); expect(d.every((x) => ![0, 6].includes(new Date(x.at).getDay()))).toBe(true); expect(d[0]).toMatchObject({ title: "Erinnerung", body: "Training" });
    expect(buildNotices([{ id: "b", kind: "remind", time: "18:00", days: "once", text: "X" }], now, {}, {})).toHaveLength(1);
    expect(new Date(buildNotices([{ id: "c", kind: "remind", time: "18:00", days: "daily", text: "X", st: "2027-01-04" }], now, {}, {})[0].at).getDate()).toBe(5);
  });
  it("Fußball: 30 Minuten vor Anpfiff, Wetter mit Ort", () => {
    const kick = now + 5 * 3_600_000, l = buildNotices([{ id: "t", kind: "team", teamId: 40, team: "FC Bayern München" }, { id: "w", kind: "weather", time: "08:00", days: "daily", place: "Hamburg" }], now, { 40: [{ at: kick, home: "FC Bayern München", away: "SV Werder Bremen" }, { at: now - 1, home: "a", away: "b" }] }, { Hamburg: { lat: 53.5, lon: 10 } });
    expect(l.filter((x) => x.id.startsWith("t"))).toEqual([expect.objectContaining({ at: kick - 1_800_000, title: "FC Bayern München spielt in 30 Minuten", body: "FC Bayern München – SV Werder Bremen" })]);
    expect(l.find((x) => x.id.startsWith("w"))).toMatchObject({ title: "Wetter in Hamburg", lat: 53.5 }); expect(l.length).toBeLessThanOrEqual(60);
  });
});
