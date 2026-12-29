// "Angemeldete Geräte": the cloud part runs as it is on a real SQL database; name, kind and place of a device are found out like on real ones.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { describeDevice, modelName } from "./device-id";
import { nearest, readPlaces } from "./place";
import { mergePcs, toDevice, type RawDevice } from "./device-list";
// @ts-expect-error plain JS module of the worker
import { handleSync } from "../../../cloud-account-worker/src/sync.js";

const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as unknown as { DatabaseSync: new (p: string) => { prepare(s: string): { all(...a: unknown[]): unknown[]; run(...a: unknown[]): { changes: number } } } };
function d1() {
  const db = new DatabaseSync(":memory:");
  const stmt = (sql: string, a: unknown[] = []) => { const n = [...sql.matchAll(/\?(\d+)/g)].map((m) => Number(m[1])), args = a.slice(0, Math.max(0, ...n)); const run = async () => (/^\s*select|returning/i.test(sql) ? { results: db.prepare(sql).all(...args), meta: { changes: 0 } } : { results: [], meta: { changes: Number(db.prepare(sql).run(...args).changes) } }); return { bind: (...b: unknown[]) => stmt(sql, b), first: async () => (await run()).results[0] ?? null, all: run, run }; };
  return { prepare: (s: string) => stmt(s), batch: async (l: { run(): Promise<unknown> }[]) => { const r = []; for (const x of l) r.push(await x.run()); return r; } };
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status }), fail = (error: string, message: string, status: number) => json({ ok: false, error, message }, status);
const cloud = { DB: d1() }, deps = { json, fail, ensureSchema: async () => undefined, checkAccountKey: async () => null, fetcher: fetch };
type Ans = { ok: boolean; error?: string; token: string; list: RawDevice[]; now: number; dropped: number };
async function api(action: string, body: object, city?: string, country = "DE") {
  const r = new Request("https://x/", { method: "POST", body: JSON.stringify(body) }); Object.defineProperty(r, "cf", { value: city ? { city, region: "Niedersachsen", country } : undefined });
  return (await (await handleSync(r, cloud, action, {}, deps) as Response).json()) as Ans;
}
const key = "a".repeat(64), dev = (c: string) => c.repeat(32), INFO = "g1." + "A".repeat(40);

describe("Angemeldete Geräte in der Cloud", () => {
  it("nur das eigene Konto sieht seine Geräte, mit Ort und ohne Internetadresse; ein Gerät steht einmal da", async () => {
    const a = await api("token", { user: "nils", key, device: "Pixel 10", dev: dev("1") }, "Scharnebeck"), pc = await api("token", { user: "nils", key, device: "PC Victus" }, "Lüneburg"), x = await api("token", { user: "anna", key, device: "iPhone", dev: dev("2") }, "Berlin");
    let r = await api("devices", { user: "nils", token: a.token, me: { dev: dev("1"), info: INFO } }, "Scharnebeck");
    expect(r.list.map((d) => [d.name, d.place, d.me])).toEqual(expect.arrayContaining([["Pixel 10", "Scharnebeck", true], ["PC Victus", "Lüneburg", false]])); expect(r.list).toHaveLength(2); expect(Object.keys(r.list[0]).sort()).toEqual(["at", "country", "id", "info", "me", "name", "place", "region", "seen"]);
    const again = await api("token", { user: "nils", key, device: "Pixel 10", dev: dev("1") }, "Hamburg"); r = await api("devices", { user: "nils", token: again.token, me: { dev: dev("1"), info: INFO } }, "Hamburg"); expect(r.list).toHaveLength(2); expect(r.list.find((d) => d.me)?.place).toBe("Hamburg");
    expect((await api("devices", { user: "anna", token: x.token })).list.map((d) => d.name)).toEqual(["iPhone"]); expect((await api("devices", { user: "nils", token: x.token })).error).toBe("unauthorized");
    // somebody else's device cannot be signed out
    expect((await api("devicedrop", { user: "anna", token: x.token, id: r.list[0].id })).dropped).toBe(0); expect((await api("devices", { user: "nils", token: pc.token })).list).toHaveLength(2);
    // signed out: the token is gone and it gets no new one; with a new number (signed in again by hand) it does
    const phone = r.list.find((d) => d.me)!; expect((await api("devicedrop", { user: "nils", token: pc.token, id: phone.id })).dropped).toBe(1);
    expect((await api("pull", { user: "nils", token: again.token })).error).toBe("unauthorized"); expect((await api("token", { user: "nils", key, device: "Pixel 10", dev: dev("1") })).error).toBe("signed-out"); expect((await api("token", { user: "nils", key, device: "Pixel 10", dev: dev("3") })).ok).toBe(true);
    expect((await api("devicedrop", { user: "nils", token: pc.token, others: true })).dropped).toBeGreaterThan(0); expect((await api("devices", { user: "nils", token: pc.token })).list.map((d) => d.name)).toEqual(["PC Victus"]);
    expect((await api("devices", { user: "nils", token: pc.token, me: { dev: "x", info: "<b>" } })).error).toBe("invalid-params");
  });
});
describe("Gerät und Ort erkennen", () => {
  const A = (m: string) => `Mozilla/5.0 (Linux; Android 16; ${m}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36`;
  it("Modell, Art und Browser", () => {
    expect(describeDevice(A("K"), { model: "Pixel 10", platform: "Android", mobile: true })).toEqual({ name: "Pixel 10", kind: "phone", app: "Chrome" });
    expect(describeDevice(A("Pixel 10 Build/BP3A.1; wv") + " NexusAndroid/1.3.0")).toEqual({ name: "Pixel 10", kind: "phone", app: "Nexus-App" });
    expect(describeDevice(A("K")).name).toBe("Android-Handy"); expect(describeDevice("Mozilla/5.0 (Android 15; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0")).toEqual({ name: "Android-Handy", kind: "phone", app: "Firefox" });
    for (const [m, n] of [["SM-S928B", "Galaxy S24 Ultra"], ["SM-S931B", "Galaxy S25"], ["SM-A546B", "Galaxy A54"], ["SM-F741B", "Galaxy Z Flip6"], ["Google Pixel 9a", "Pixel 9a"], ["K", ""]]) expect(modelName(m)).toBe(n);
    const W = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0"; expect(describeDevice(W, { platformVersion: "19.0.0" })).toEqual({ name: "Windows 11-PC", kind: "pc", app: "Edge" }); expect(describeDevice(W).name).toBe("Windows-PC");
    expect(describeDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15", {}, 5).name).toBe("iPad");
  });
  it("Ortsname aus der mitgelieferten Liste", () => {
    const l = readPlaces(readFileSync(new URL("../../public/geo/places-dach.txt", import.meta.url), "utf8"));
    expect(nearest(l, 53.293, 10.507)).toBe("Scharnebeck"); expect(nearest(l, 53.249, 10.414)).toBe("Lüneburg"); expect(nearest(l, 52.49, 13.43)).toBe("Berlin"); expect(nearest(l, 48.208, 16.373)).toBe("Wien"); expect(nearest(l, 47.377, 8.541)).toBe("Zürich"); expect(nearest(l, 0, 0)).toBeNull();
  });
  it("PC-Begleiter und Browser am selben PC sind eine Zeile", () => {
    const raw = (p: Partial<RawDevice>): RawDevice => ({ id: "1", me: false, name: "x", info: null, place: "Lüneburg", region: null, country: "DE", at: 1, seen: 1000, ...p }), now = 200_000;
    const l = mergePcs([toDevice(raw({ id: "a", name: "PC Victus", seen: now }), null, now), toDevice(raw({ id: "b", seen: now - 300_000 }), { name: "Windows 11-PC", kind: "pc", app: "Edge", pc: "Victus", place: "Scharnebeck" }, now), toDevice(raw({ id: "c", me: true, seen: now, place: "Paris", country: "FR" }), { name: "Pixel 10", kind: "phone", app: "Chrome" }, now)]);
    expect(l.map((d) => [d.name, d.kind, d.place, d.online, d.ids])).toEqual([["Pixel 10", "phone", "Paris, Frankreich", true, ["c"]], ["Victus", "laptop", "Scharnebeck", true, ["a", "b"]]]);
  });
});
