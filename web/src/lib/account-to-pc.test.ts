import { beforeEach, describe, expect, it, vi } from "vitest";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), _m: m }; };
const local = mem(), session = mem();
vi.stubGlobal("window", { localStorage: local, sessionStorage: session });

const queued: { method: string; params: Record<string, unknown> }[] = [];
let acct: { user: string; cloud: boolean } | null = { user: "nils", cloud: true };
let bundle: { providers: Record<string, { key: string; attested: boolean }>; search?: Record<string, string> } | null = null;
let memory = { path: "", enabled: true, writeEnabled: true, deleteEnabled: false, auto: "suggest" };
vi.mock("./cloud-sync", () => ({ queueCloudOp: (method: string, params: Record<string, unknown>) => { queued.push({ method, params }); } }));
vi.mock("./design-account", () => ({ session: () => acct }));
vi.mock("./local-ai", () => ({ loadedLocalAi: () => ({ exportKeyBundle: () => bundle }), hasStoredLocalAiKeys: () => false, whenLocalAiReady: async () => undefined }));
vi.mock("./memory-config", () => ({ memorySettings: () => memory }));

import { handKeysToPc, sendAccountToPc } from "./account-to-pc";
import { client } from "./rpc";

beforeEach(() => { local._m.clear(); queued.length = 0; acct = { user: "nils", cloud: true }; bundle = null; memory = { path: "", enabled: true, writeEnabled: true, deleteEnabled: false, auto: "suggest" }; });

describe("Einmal pro Konto einstellen – der PC bekommt es über das Konto", () => {
  it("Gedächtnis-Ordner und Regeln gehen einmal als versiegelte Änderung an den PC, nicht bei jedem Aufruf", () => {
    memory = { ...memory, path: "C:\\Notizen\\JARVIS" };
    expect(sendAccountToPc()).toBe(1);
    expect(queued[0]).toEqual({ method: "memory.configure", params: { path: "C:\\Notizen\\JARVIS", enabled: true, writeEnabled: true, deleteEnabled: false, auto: "suggest" } });
    expect(sendAccountToPc()).toBe(0);                                  // nothing changed
    memory = { ...memory, auto: "auto" };
    expect(sendAccountToPc()).toBe(1);                                  // a rule changed
    expect(sendAccountToPc(true)).toBe(1);                              // a new PC: everything again
  });
  it("KI-Schlüssel gehen an den PC, wenn sie neu oder geändert sind – der Schlüssel steht nicht im Merkzettel", () => {
    bundle = { providers: { groq: { key: "gsk_" + "a".repeat(30), attested: true }, openrouter: { key: "sk-or-" + "b".repeat(30), attested: true } } };
    expect(sendAccountToPc()).toBe(2);
    expect(queued.find((q) => q.params.provider === "groq")?.params).toMatchObject({ provider: "groq", attested: true });
    expect(queued.find((q) => q.params.provider === "openrouter")?.params).not.toHaveProperty("attested");
    expect(local._m.get("pgl.toPc.sent")).not.toContain("gsk_");
    expect(sendAccountToPc()).toBe(0);
    bundle = { providers: { groq: { key: "gsk_" + "c".repeat(30), attested: true }, openrouter: bundle.providers.openrouter } };
    expect(sendAccountToPc()).toBe(1);
  });
  it("ohne Cloud-Konto oder ohne Einstellungen wird nichts gesendet; jedes Konto hat seinen eigenen Merkzettel", () => {
    memory = { ...memory, path: "C:\\X\\Y" };
    acct = null; expect(sendAccountToPc()).toBe(0);
    acct = { user: "nils", cloud: false }; expect(sendAccountToPc()).toBe(0);
    acct = { user: "nils", cloud: true }; expect(sendAccountToPc()).toBe(1);
    acct = { user: "anna", cloud: true }; expect(sendAccountToPc()).toBe(1);   // another account: its own state
  });
  it("Suchschlüssel gehen mit, und verbunden bekommt der PC fehlende Schlüssel direkt – ohne Cloud, vorhandene bleiben", async () => {
    bundle = { providers: { groq: { key: "gsk_" + "a".repeat(30), attested: true }, openrouter: { key: "sk-or-" + "b".repeat(30), attested: true } }, search: { tavily: "tvly-" + "c".repeat(20) } };
    expect(sendAccountToPc()).toBe(3); expect(queued.at(-1)?.params).toEqual({ provider: "search:tavily", key: "tvly-" + "c".repeat(20) });
    const sent: { provider: string }[] = [], was = client.status;
    const call = vi.spyOn(client, "call").mockImplementation((async (m: string, p: never) => m === "ai.status" ? { providers: [{ id: "groq", keySet: true }] } : m === "assistant.status" ? { search: { providers: [] } } : (sent.push(p), {})) as never);
    expect(await handKeysToPc()).toBe(0);                               // not connected
    client.status = { ...was, phase: "online", auth: "ok", me: { isLocal: true, permissions: ["admin"] } } as never;
    expect(await handKeysToPc()).toBe(2); expect(sent.map((x) => x.provider)).toEqual(["openrouter", "search:tavily"]);
    client.status = { ...was, phase: "online", auth: "ok", me: { isLocal: false, permissions: ["view"] } } as never; expect(await handKeysToPc()).toBe(0);   // may not manage the PC
    client.status = was; call.mockRestore();
  });
});
