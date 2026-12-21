import { describe, expect, it } from "vitest";
import * as H from "./helpers";

const seq = (...v: number[]) => { let i = 0; return () => v[i++ % v.length]; };

describe("Helfer-Rechner", () => {
  it("Prozent", () => { expect(H.percentOf(20, 50)).toBe(10); expect(H.shareOf(5, 20)).toBe(25); expect(H.changePct(80, 100)).toBe(25); expect(H.shareOf(1, 0)).toBeNaN(); });
  it("Datum und Alter", () => {
    expect(H.daysBetween("2026-01-01", "2026-12-25")).toBe(358); expect(H.daysBetween("2026-03-01", "2026-02-01")).toBe(-28);
    expect(H.daysUntilNext(12, 24, new Date(2026, 11, 21))).toBe(3); expect(H.daysUntilNext(12, 20, new Date(2026, 11, 21))).toBe(364);
    expect(H.age("2000-12-22", "2026-12-21")).toBe(25); expect(H.age("2000-12-21", "2026-12-21")).toBe(26);
  });
  it("BMI, Rechnung, MwSt, Sprit", () => {
    expect(H.bmi(70, 175)).toEqual({ value: 22.9, label: "Normalgewicht" });
    expect(H.splitBill(100, 10, 3)).toEqual({ tip: 10, sum: 110, each: 36.67 });
    expect(H.vat(119, 19, true)).toEqual({ net: 100, tax: 19, gross: 119 });
    expect(H.fuelCost(500, 6, 1.8, 2)).toEqual({ liters: 30, cost: 54, each: 27 });
  });
  it("Text", () => {
    const st = H.textStats("Hallo Welt. Wie geht's?\nGut");
    expect(st.words).toBe(5); expect(st.sentences).toBe(3); expect(st.lines).toBe(2);
    expect(H.changeCase("hallo welt", "title")).toBe("Hallo Welt"); expect(H.changeCase("abc", "reverse")).toBe("cba");
    expect(H.changeCase("HALLO. welt", "sentence")).toBe("Hallo. Welt");
  });
  it("Zahlensysteme und römisch", () => {
    expect(H.baseConvert("ff", 16)).toEqual({ bin: "11111111", oct: "377", dec: "255", hex: "FF" });
    expect(H.baseConvert("12", 2)).toBeNull();
    expect(H.toRoman(2026)).toBe("MMXXVI"); expect(H.fromRoman("mcmxciv")).toBe(1994); expect(H.fromRoman("IIII")).toBeNaN();
  });
  it("Kontrast, Noten, Zins", () => {
    expect(H.contrast("#000000", "#ffffff")).toBe(21);
    expect(H.gradeAverage([{ grade: 1, weight: 2 }, { grade: 4, weight: 1 }])).toBe(2);
    expect(H.compound(1000, 0, 2, 50)).toEqual({ end: 2200, paid: 2200, interest: 0 });
    expect(H.compound(1000, 12, 1).end).toBeCloseTo(1126.83, 1);
    expect(H.monthsToGoal(500, 100, 30)).toBe(14); expect(H.monthsToGoal(5, 1, 0)).toBe(Infinity);
  });
  it("Gaming-Rechner", () => {
    expect(H.frameTime(144)).toBe(6.94); expect(H.ppi(2560, 1440, 27)).toBe(108.8); expect(H.aspect(1920, 1080)).toBe("16:9"); expect(H.scaleTo(1920, 1080, 1280)).toBe(720);
    expect(H.convertSens(1, "cs2", "valorant")).toBe(0.314); expect(H.cm360(1, 800, "cs2")).toBe(52);
    expect(H.sdt(100, 2)).toEqual({ km: 100, h: 2, kmh: 50 });
  });
  it("Morse, Base64, Würfel, Turnier", () => {
    expect(H.toMorse("sos hi")).toBe("... --- ... / .... .."); expect(H.fromMorse("... --- ... / .... ..")).toBe("SOS HI"); expect(H.looksMorse("... ---")).toBe(true);
    expect(H.b64decode(H.b64encode("Grüße 🎮"))).toBe("Grüße 🎮"); expect(H.b64decode("%%%")).toBeNull();
    expect(H.rollNotation("2d6+3", seq(0, 0.99))).toEqual({ rolls: [1, 6], mod: 3, total: 10 }); expect(H.rollNotation("hallo")).toBeNull(); expect(H.rollNotation("W20")?.rolls.length).toBe(1);
    const b = H.bracket(["A", "B", "C"], seq(0.5)); expect(b.length).toBe(2); expect(b.flat().filter((x) => x === "Freilos").length).toBe(1);
    expect(H.gamerTag(seq(0, 0, 0))).toBe("FlinkerFuchs10");
  });
  it("Sonstiges", () => {
    expect(H.passwordStrength("123456").score).toBe(0); expect(H.passwordStrength("Tr0ub4dor&3xK!pq").score).toBeGreaterThanOrEqual(3);
    expect(H.sleepTimes("07:00", "wake")).toEqual(["21:45", "23:15", "00:45"]);
    expect(H.scaleRecipe("200 g Mehl, 1/2 TL Salz, 1,5 Eier", 2, 4)).toBe("400 g Mehl, 1 TL Salz, 3 Eier");
    expect(H.breathPhase(5, 4)).toEqual({ phase: "Halten", left: 3 });
    expect(H.numberWords(1)).toBe("eins"); expect(H.numberWords(2026)).toBe("zweitausendsechsundzwanzig"); expect(H.numberWords(101)).toBe("einhunderteins");
    expect(H.cToF(100)).toBe(212); expect(H.formatJson("{\"a\":1}").ok).toBe(true); expect(H.formatJson("{").ok).toBe(false);
    expect(H.lapStats([3, 1, 2])).toEqual({ best: 1, worst: 3, avg: 2 }); expect(H.cps(20, 5000)).toBe(4);
  });
});
