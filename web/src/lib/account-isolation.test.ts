// Two accounts on one device or at one PC: nothing of the first one is shown to, sent to or handed over to the second one.
import { beforeEach, describe, expect, it, vi } from "vitest";
const store = new Map<string, string>();
vi.stubGlobal("localStorage", new Proxy({ getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k), clear: () => store.clear() }, { ownKeys: () => [...store.keys()], getOwnPropertyDescriptor: (_t, k) => (store.has(String(k)) ? { enumerable: true, configurable: true, value: store.get(String(k)) } : undefined) }));
vi.stubGlobal("sessionStorage", localStorage);
const calls: string[] = []; let pcUser: string | null = "nils";
vi.mock("./design-account", () => ({ session: () => ({ user: "anna", auth: "a", enc: "e", cloud: true }) }));
vi.mock("./cloud-account", () => ({ cloudApi: () => "https://cloud.example" }));
vi.mock("./rpc", () => ({
  readJson: (k: string) => { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }, writeJson: (k: string, v: unknown) => (v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v))),
  client: { status: { phase: "online", auth: "ok", me: { isLocal: true, permissions: ["admin"] } }, linkChanged: () => undefined, on: () => undefined,
    call: async (m: string) => { calls.push(m); return m === "devices.me" ? { isLocal: true, permissions: ["admin"] } : m === "cloud.status" ? { linked: !!pcUser, user: pcUser, api: "https://cloud.example" } : {}; } },
}));
vi.mock("./account-to-pc", () => ({ sendAccountToPc: () => 0 }));
const { leaveCloudCopy, linkPcNow } = await import("./cloud-sync");

describe("Konten bleiben getrennt", () => {
  beforeEach(() => { calls.length = 0; store.clear(); });
  it("ein anderes Konto am PC anzumelden hängt den PC nicht um; nur der ausdrückliche Knopf tut das", async () => {
    pcUser = "nils"; expect(await linkPcNow()).toBe("skipped"); expect(calls).not.toContain("cloud.link");
    expect(await linkPcNow(true)).toBe("linked"); expect(calls).toContain("cloud.link");
  });
  it("ein PC ohne Konto wird weiter von selbst verbunden", async () => { pcUser = null; expect(await linkPcNow()).toBe("linked"); });
  it("beim Kontowechsel verschwinden die gemerkten PC-Daten und wartende Änderungen", async () => {
    vi.stubGlobal("fetch", async () => { throw new Error("offline"); }); vi.stubGlobal("window", globalThis);
    store.set("pgl.cache.wol.info", "{}"); store.set("pgl.cache.library.list", "{}"); store.set("pgl.cloudSync.ops", "[]"); store.set("pgl.theme", "1");
    await leaveCloudCopy(); expect([...store.keys()]).toEqual(["pgl.theme"]);
  });
});
