import { describe, expect, it } from "vitest";
import { tasksFor } from "./tasks";
import { stick } from "./pad";

describe("nullpegel daily tasks and controller", () => {
  it("three different tasks, the same all day, every task gets its turn", () => {
    const seen = new Set<string>(); for (let d = 1; d <= 120; d++) { const t = tasksFor(`2026-1-${d}`); expect(new Set(t.map((x) => x.id)).size).toBe(3); expect(tasksFor(`2026-1-${d}`)).toEqual(t); t.forEach((x) => seen.add(x.id)); } expect(seen.size).toBe(12);
  });
  it("sticks have a quiet middle and reach full", () => { expect(stick(0.1, 0.05)).toEqual([0, 0]); expect(stick(NaN, 0)).toEqual([0, 0]); expect(stick(1, 0)[0]).toBeCloseTo(1); expect(Math.hypot(...stick(1, 1))).toBeCloseTo(1); });
});
