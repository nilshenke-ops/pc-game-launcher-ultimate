import { describe, expect, it } from "vitest";
import { pressScale, waveColor } from "./tap-fx";

describe("tap wave colour", () => {
  it("uses a dark wave on light buttons and a light one on dark or see-through ones", () => {
    expect(waveColor("rgb(250, 250, 250)")).toContain("15,23,42");
    expect(waveColor("rgb(20, 24, 40)")).toContain("255,255,255");
    expect(waveColor("rgba(0, 0, 0, 0)")).toContain("255,255,255");
    expect(waveColor("")).toContain("255,255,255");
  });
});

describe("press depth", () => {
  it("small things sink in clearly, large ones only a little", () => {
    expect(pressScale(36, 36)).toBe(0.9);
    expect(pressScale(120, 40)).toBe(0.95);
    expect(pressScale(400, 200)).toBe(0.985);
    expect(pressScale(1200, 80)).toBe(0.99);
  });
});
