import { describe, expect, it } from "vitest";
import { fancy, guess, stepDown } from "../client/graphics";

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
