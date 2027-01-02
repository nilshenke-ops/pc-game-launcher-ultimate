// Groups, "Wer hat Zeit?", watching together, setup, report and tidying up – the rules without network and screen.
import { beforeEach, describe, expect, it } from "vitest";
import { groupCode, groupLink, mergeEntries, missingFor, newGroup, openSealed, parseGroup, seal, tally, validEntry, voiceOf, type Entry } from "./group-core";
import { addAnswer, type Ask, liveAsks, validAsk } from "./asks";
import { newer, placeNow, shouldSeek, validWatch } from "./watch-sync";
import { buildReport, clean, note, resetReport } from "./report";
import { setupSteps, type SetupFacts } from "./setup-steps";
import { countVisit, rareFirst, topPages, type Visits } from "./visits";
const E = (id: string, at: number, more: Partial<Entry> = {}): Entry => ({ id, k: "m", c: "ABCDEF", n: "Ben", at, x: "Hi", ...more });

describe("Gruppen", () => {
  const g = newGroup("Die Jungs & Co");
  it("Link und Code führen in dieselbe Gruppe, Unsinn nicht", () => {
    expect(parseGroup(groupLink(g))).toEqual(g); expect(parseGroup(groupCode(g), "X")).toEqual({ ...g, name: "X" }); for (const x of ["", "ABCDEF", "https://x.test/?join=abc"]) expect(parseGroup(x)).toBeNull();
  });
  it("nur wer den Schlüssel hat, kann lesen; Verändertes wird verworfen", async () => {
    const s = await seal(g, { t: "e", x: "Geheim Ä" }); expect(s).not.toContain("Geheim"); expect(await openSealed(g, s)).toEqual({ t: "e", x: "Geheim Ä" });
    expect(await openSealed({ ...newGroup("x"), room: g.room }, s)).toBeNull(); expect(await openSealed({ ...g, room: "ZZZZZZ" }, s)).toBeNull(); expect(await openSealed(g, s.slice(0, -4) + "AAAA")).toBeNull();
  });
  it("der Sprachkanal gehört fest zur Gruppe", () => { const v = voiceOf(g); expect(v).toEqual(voiceOf({ ...g })); expect(v.room).toMatch(/^[A-HJ-NP-Z2-9]{6}$/); expect(v.key).toMatch(/^[A-HJ-NP-Z2-9]{10}$/); expect(v.room).not.toBe(g.room); expect(voiceOf(newGroup("x")).room).not.toBe(v.room); });
  it("Verlauf: zusammenführen ohne Doppelte, sortiert, begrenzt, und wer was verpasst hat", () => {
    const l = mergeEntries([E("bbbbbb", 2)], [E("aaaaaa", 1), E("bbbbbb", 2), E("cccccc", 3)], 10); expect(l.map((x) => x.id)).toEqual(["aaaaaa", "bbbbbb", "cccccc"]);
    expect(mergeEntries([], Array.from({ length: 400 }, (_, i) => E("m" + String(i).padStart(6, "0"), i)), 1000)).toHaveLength(300); expect(missingFor(l, ["bbbbbb"]).map((x) => x.id)).toEqual(["aaaaaa", "cccccc"]);
    expect(mergeEntries([], [E("zzzzzz", 9e12)], 1000)[0].at).toBe(1000);
  });
  it("nimmt nur gültige Einträge", () => {
    expect(validEntry(E("aaaaaa", 1))).toBe(true); for (const b of [{ ...E("aaaaaa", 1), x: "" }, { ...E("aaaaaa", 1), x: "a".repeat(501) }, { ...E("a", 1) }, { ...E("aaaaaa", 1), c: "0" }, { ...E("aaaaaa", 1), k: "z" }, null]) expect(validEntry(b)).toBe(false);
    expect(validEntry({ ...E("aaaaaa", 1), k: "c", file: { id: "ffffff", name: "clip.mp4", size: 5, type: "video/mp4" } })).toBe(true); expect(validEntry({ ...E("aaaaaa", 1), k: "c", file: { id: "ffffff", name: "x.html", size: 5, type: "text/html" } })).toBe(false);
  });
  it("die letzte Antwort jeder Person zählt", () => { const v = (c: string, n: string, a: "yes" | "no" | "later", at: number) => E("v" + c + at, at, { k: "v", c, n, ask: "aaaaaa", v: a }); expect(tally([v("ABCDEF", "Ben", "no", 1), v("ABCDEF", "Ben", "yes", 2), v("ZZZZZZ", "Cem", "later", 1)], "aaaaaa")).toEqual({ yes: ["Ben"], later: ["Cem"], no: [] }); });
});
describe("Wer hat Zeit?", () => {
  const a: Ask = { id: "aaaaaa", c: "ABCDEF", n: "Ben", g: "Minecraft", w: "Jetzt", at: 1000, mine: true, a: {} };
  it("prüft, sammelt Antworten und läuft ab", () => {
    expect(validAsk({ a: "ask", id: "aaaaaa", c: "ABCDEF", n: "Ben", g: "Minecraft", w: "Jetzt" })).toBe(true); expect(validAsk({ a: "ask", id: "aaaaaa", c: "ABCDEF", n: "Ben", g: "", w: "" })).toBe(false); expect(validAsk({ a: "ans", id: "aaaaaa", c: "ABCDEF", n: "Ben", v: "vielleicht" })).toBe(false);
    const l = addAnswer([a], "aaaaaa", "ZZZZZZ", "Cem", "yes"); expect(l[0].a).toEqual({ ZZZZZZ: { n: "Cem", v: "yes" } }); expect(addAnswer([{ ...a, mine: false }], "aaaaaa", "ZZZZZZ", "Cem", "yes")[0].a).toEqual({});
    expect(liveAsks([a], 1000 + 11 * 3_600_000)).toHaveLength(1); expect(liveAsks([a], 1000 + 13 * 3_600_000)).toHaveLength(0);
  });
});
describe("Zusammen schauen", () => {
  it("rechnet die Stelle aus, springt nur bei echtem Abstand, und die neueste Ansage gilt", () => {
    const s = { id: "dQw4w9WgXcQ", p: true, t: 10, n: 2, at: 1000 }; expect(placeNow(s, 6000)).toBe(15); expect(placeNow({ ...s, p: false }, 6000)).toBe(10);
    expect(shouldSeek(15.8, 15, true)).toBe(false); expect(shouldSeek(18, 15, true)).toBe(true); expect(newer(s, { ...s, n: 1 })).toBe(false); expect(newer(s, { ...s, n: 3 })).toBe(true); expect(newer(null, s)).toBe(true);
    expect(validWatch({ id: "dQw4w9WgXcQ", p: true, t: 1, n: 1 })).toBe(true); for (const b of [{ id: "<script>", p: true, t: 1, n: 1 }, { id: "dQw4w9WgXcQ", p: 1, t: 1, n: 1 }, { id: "dQw4w9WgXcQ", p: true, t: -1, n: 1 }]) expect(validWatch(b)).toBe(false); expect(validWatch({ id: "", p: false, t: 0, n: 4 })).toBe(true);
  });
});
describe("Fehlerbericht", () => {
  beforeEach(() => resetReport());
  it("enthält nichts Geheimes", () => {
    const x = clean("Fehler nils@example.com https://a.test/x?token=abc#k Bearer sk-abcdefghijklmnopqrstuv 192.168.178.23 GHJKLMNPQR22334455667788 0123456789abcdef0123456789abcdef PC „GAMING“"); for (const s of ["example.com", "token=", "sk-abc", "178.23", "GHJKLMNPQR22", "0123456789abcdef"]) expect(x, s).not.toContain(s); expect(x).toContain("Fehler"); expect(x).toContain("192.168.x.x");
  });
  it("zeigt Ablauf und Prüfung in Worten", () => { note("verbindung", "offline"); note("verbindung", "offline"); note("fehler", "kaputt"); const r = buildReport({ version: "1", app: "", device: "Pixel", steps: [{ label: "PC", state: "bad", text: "aus" }] }, new Date(0)); expect(r).toContain("✗ PC: aus"); expect(r).toContain("offline (2×)"); expect(r).toContain("kaputt"); });
});
describe("Einrichtung", () => {
  const f: SetupFacts = { account: null, pc: false, paired: false, ring: false, ringProblem: null, friends: 0, skipped: [] };
  it("geht der Reihe nach und lässt sich überspringen", () => {
    expect(setupSteps(f).next).toBe("account"); expect(setupSteps({ ...f, account: "nils" }).next).toBe("pc"); expect(setupSteps({ ...f, account: "nils", skipped: ["pc"] }).next).toBe("ring"); const d = setupSteps({ ...f, account: "nils", pc: true, ring: true, friends: 1 }); expect(d.next).toBeNull(); expect(d.steps.every((s) => s.state === "ok")).toBe(true);
    expect(setupSteps({ ...f, account: "nils", pc: true, ringProblem: "iPhone" }).steps.find((s) => s.id === "ring")?.state).toBe("no"); expect(setupSteps({ ...f, skipped: ["account"], paired: true }).steps.find((s) => s.id === "pc")?.state).toBe("wait");
  });
});
describe("Aufräumen", () => {
  it("zählt Besuche nach Tagen, zeigt Seltenes zuerst und Häufiges oben", () => {
    let v: Visits = { since: 0, p: {} }; const day = 86_400_000; for (const d of [1, 2, 3]) { v = countVisit(v, "/wiki", d * day); v = countVisit(v, "/wiki", d * day + 5); } v = countVisit(v, "/deals", day);
    expect(v.p["/wiki"]).toMatchObject({ n: 6, d: 3 }); expect(rareFirst(["/wiki", "/deals", "/mods"], v)).toEqual(["/mods", "/deals", "/wiki"]); expect(topPages(["/wiki", "/deals"], v)).toEqual(["/wiki"]);
  });
});
import { calcAnswer } from "./quick-answers";
describe("JARVIS rechnet auch in Worten", () => {
  it("mal, plus, minus, geteilt durch", () => { for (const [q, r] of [["Was ist 12 mal 12?", "144"], ["wie viel ist 7 plus 5", "12"], ["100 geteilt durch 8", "12,5"], ["20 minus 5 mal 2", "10"], ["Jarvis, was ist 3 hoch 4?", "81"]]) expect(calcAnswer(q)?.text ?? "", q).toContain("= " + r); for (const q of ["Wie viel mal war Bayern Meister?", "GTA 5 plus 6", "Windows 11 minus Werbung"]) expect(calcAnswer(q), q).toBeNull(); });
});
