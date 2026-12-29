import { beforeEach, expect, it } from "vitest";
import { saveCache, shownCache } from "./offline-cache";

const store = new Map<string, string>();
beforeEach(() => { store.clear(); Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } } }); });
it("Offline-Kopie: gleiches Objekt, solange sich nichts ändert – sonst zeichnet eine Seite endlos neu", () => {
  saveCache("settings.get", { settings: { a: 1 } }); const first = shownCache("settings.get"); expect(first?.data).toEqual({ settings: { a: 1 } }); expect(shownCache("settings.get")).toBe(first);
  saveCache("settings.get", { settings: { a: 2 } }); expect(shownCache("settings.get")).not.toBe(first); expect(shownCache<{ settings: { a: number } }>("settings.get")?.data.settings.a).toBe(2);
});
