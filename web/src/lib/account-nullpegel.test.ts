import { beforeEach, describe, expect, it, vi } from "vitest";

const { local, sess } = vi.hoisted(() => {
  const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), key: (i: number) => [...m.keys()][i] ?? null, clear: () => m.clear(), get length() { return m.size; }, _m: m }; };
  const local = mem(), sess = mem();
  vi.stubGlobal("localStorage", local); vi.stubGlobal("sessionStorage", sess);
  vi.stubGlobal("window", Object.assign(new EventTarget(), { localStorage: local, sessionStorage: sess, setTimeout, clearTimeout, setInterval, clearInterval, matchMedia: () => ({ matches: false, addEventListener() { /* nothing */ } }), location: { href: "http://x/", hash: "", search: "" } }));
  return { local, sess };
});
vi.mock("./prefs", () => ({ getPrefs: () => ({ theme: { bgImage: "" } }), keepDeviceMotion: (p: unknown) => p, onPrefsChange: () => undefined, replacePrefs: () => undefined, sanitizePrefs: (p: unknown) => p }));
vi.mock("./room", () => ({ reloadRoom: () => undefined }));
const cloud = new Map<string, { key: string; blob: string }>();
vi.mock("./cloud-account", () => ({
  cloudAccountConfigured: () => true, cloudSignOut: () => undefined, pendingBlob: () => null, setPendingBlob: () => undefined, cloudDelete: async () => undefined, cloudRekey: async () => undefined,
  cloudRegister: async (user: string, key: string, blob: string) => { cloud.set(user, { key, blob }); },
  cloudLoad: async (user: string, key: string) => { const a = cloud.get(user); if (!a || a.key !== key) throw new Error("falsch"); return { blob: a.blob, updatedAt: "" }; },
  cloudSave: async (user: string, key: string, blob: string) => { cloud.set(user, { key, blob }); },
}));
vi.mock("./cloud-sync", () => ({ forgetCloudCopy: () => undefined, leaveCloudCopy: async () => undefined, revokeToken: async () => undefined }));
vi.mock("./local-ai", () => ({ loadedLocalAi: () => null, whenLocalAiReady: async () => undefined, localAi: async () => ({ rescopeLocalAi: async () => undefined, wipeLocalAi: () => undefined, importKeyBundle: async () => undefined }) }));

import { createProfile, saveNow, signIn, signOut, switchAccount } from "./design-account";

const KEY = "nullpegel.record.v1", rec = (r: number) => JSON.stringify({ prem: { bots: { r, n: 1, best: r } } });
const mine = () => (JSON.parse(local.getItem(KEY) ?? "null") as { prem: { bots: { r: number } } } | null)?.prem.bots.r ?? null;
beforeEach(() => { local.clear(); sess.clear(); cloud.clear(); });

describe("Nullpegel-Fortschritt im Konto", () => {
  it("reist mit dem Konto und verschwindet beim Abmelden vom Gerät", async () => {
    local.setItem(KEY, rec(5200)); await createProfile("anna", "geheim-123"); await saveNow();
    await signOut(); expect(mine()).toBeNull();
    await signIn("anna", "geheim-123"); expect(mine()).toBe(5200);
  });
  it("ein Konto von früher nimmt den Stand mit, der schon auf dem Gerät liegt", async () => {
    await createProfile("anna", "geheim-123"); await saveNow(); await signOut();
    local.setItem(KEY, rec(6100)); await signIn("anna", "geheim-123"); expect(mine()).toBe(6100);
  });
  it("beim Wechsel geht nichts an ein anderes Konto", async () => {
    await createProfile("ben", "geheim-456"); await saveNow(); await signOut();
    await createProfile("anna", "geheim-123"); local.setItem(KEY, rec(7000)); await saveNow();
    await signIn("ben", "geheim-456"); expect(mine()).toBeNull();
    await switchAccount("anna"); expect(mine()).toBe(7000);
    await switchAccount("ben"); expect(mine()).toBeNull();
  });
});
