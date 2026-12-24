import { describe, expect, it } from "vitest";
import { DEFAULTS } from "./settings";
import { fromCode, SHAPES, toCode } from "./xhair";

describe("nullpegel crosshair codes", () => {
  it("every shape and colour survives the trip through the code", () => {
    for (let i = 0; i < SHAPES.length; i++) for (const color of ["#5cf2a8", "#000000", "#ffffff"]) { const c = { ...DEFAULTS.crosshair, shape: i, color, size: 3 + i, thick: 1 + i / 2, gap: i, alpha: 0.6, dot: i % 2 === 0, recoil: i % 3 === 0 }; expect(fromCode(` ${toCode(c).toLowerCase()} `)).toEqual(c); }
  });
  it("typing errors and strange text are refused", () => {
    const c = toCode(DEFAULTS.crosshair); expect(fromCode(c.slice(0, -2) + (c.at(-2) === "A" ? "B" : "A") + c.at(-1))).toBeNull();
    for (const t of ["", "NP-", "hallo", "NP-ZZZZZZZZZZZZ", `${c}X`]) expect(fromCode(t)).toBeNull();
  });
});
