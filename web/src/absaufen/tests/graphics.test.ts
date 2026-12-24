import { describe, expect, it } from "vitest";
import { fancy, finish, guess, stepDown } from "../client/graphics";
import { FOLLOW } from "../client/settings";

describe("graphics level", () => {
  it("starts simple on Android and software drawing, richer on Apple devices and computers", () => {
    for (const chip of ["Adreno (TM) 750", "Mali-G715", "Samsung Xclipse 940", ""]) expect(guess(chip, true)).toBe("low");
    expect(guess("Apple GPU", true)).toBe("medium");
    expect(guess("Google SwiftShader", false)).toBe("low");
    expect(guess("ANGLE (NVIDIA GeForce RTX 3060)", false)).toBe("high");
    expect(guess("Intel Iris Xe", false)).toBe("medium");
  });
  it("gets simpler with every breakdown and always ends at the safe picture", () => {
    expect(["high", "medium", "low"].map((q) => stepDown(q as "high", 0))).toEqual(["high", "medium", "low"]);
    expect(["high", "medium", "low"].map((q) => stepDown(q as "high", 1))).toEqual(["low", "low", "safe"]);
    expect(["high", "medium", "low"].map((q) => stepDown(q as "high", 2))).toEqual(["safe", "safe", "safe"]);
    expect([fancy("safe"), fancy("low"), fancy("medium"), fancy("high")]).toEqual([false, false, true, true]);
  });
});

describe("finer settings", () => {
  it("follow the quality as long as nothing else is chosen", () => {
    expect(finish("low", FOLLOW, 3)).toEqual({ dpr: 1, shadows: "off", density: 1, pool: 110, smooth: false });
    expect(finish("medium", FOLLOW, 3)).toEqual({ dpr: 1.5, shadows: "simple", density: 1, pool: 240, smooth: true });
    expect(finish("high", FOLLOW, 3)).toEqual({ dpr: 2, shadows: "fine", density: 1, pool: 240, smooth: true });
  });
  it("win over the quality, each on its own", () => {
    expect(finish("low", { ...FOLLOW, shadows: "fine", sharp: 1.5 }, 1)).toEqual({ dpr: 1.5, shadows: "fine", density: 1, pool: 110, smooth: false });
    expect(finish("high", { sharp: 0.5, shadows: "off", particles: "few", smooth: "off" }, 2)).toEqual({ dpr: 1, shadows: "off", density: 0.4, pool: 110, smooth: false });
  });
  it("never touch the safe picture after two breakdowns", () => {
    expect(finish("safe", { sharp: 1.5, shadows: "fine", particles: "many", smooth: "on" }, 2)).toEqual(finish("safe", FOLLOW, 1));
  });
});
