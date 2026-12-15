import { afterEach, describe, expect, it, vi } from "vitest";
import { perfLite, perfMode, setPerfMode } from "./perf";

function store() { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; }
describe("perf", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("follows the chosen mode and the device", () => {
    vi.stubGlobal("localStorage", store());
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("pointer: coarse") }));
    vi.stubGlobal("navigator", {});
    expect(perfMode()).toBe("auto");
    expect(perfLite()).toBe(true);           // a touch device is light by itself
    setPerfMode("full"); expect(perfLite()).toBe(false);
    setPerfMode("save"); expect(perfLite()).toBe(true);
    setPerfMode("auto"); expect(perfMode()).toBe("auto");
  });
  it("is full on a desktop", () => {
    vi.stubGlobal("localStorage", store());
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("navigator", {});
    expect(perfLite()).toBe(false);
  });
});
