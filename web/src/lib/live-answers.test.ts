import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
const ls = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), clear: () => store.clear(), key: (i: number) => [...store.keys()][i] ?? null, get length() { return store.size; } };
vi.stubGlobal("localStorage", ls);
vi.stubGlobal("window", { localStorage: ls, sessionStorage: ls });

const { steamBudget, latestVideoChannel, liveAnswer, resetLiveCaches } = await import("./live-answers");
beforeEach(() => { store.clear(); resetLiveCaches(); });

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("Live-Fragen ohne Schlüssel erkennen", () => {
  it("Steam mit Budget", () => {
    expect(steamBudget("Such mir ein Spiel für,10 Euro auf steam")).toBe(1000);
    expect(steamBudget("Steam-Spiele unter 4,99 €")).toBe(499);
    expect(steamBudget("Gib mir kostenlose Spiele auf Steam")).toBe(0);
    expect(steamBudget("Was kostet ein Döner? 5 Euro")).toBeNull();
    expect(steamBudget("Mach das Design hell")).toBeNull();
  });
  it("neuestes Video eines Kanals", () => {
    expect(latestVideoChannel("Was ist das neuste Video von Papaplatte")).toBe("Papaplatte");
    expect(latestVideoChannel("Zeig mir das neueste Video von MrBeast auf YouTube?")).toBe("MrBeast");
    expect(latestVideoChannel("Was hat Gronkh zuletzt hochgeladen?")).toBe("Gronkh");
    expect(latestVideoChannel("Zeig mir einen Guide für Hollow Knight")).toBeNull();
  });
});

describe("Live-Antworten", () => {
  it("Steam: beliebte Spiele bis zum Budget aus der Preisliste der Website, nichts wird gesendet", async () => {
    const asked: string[] = [];
    const fetcher = (async (u: string) => { asked.push(String(u)); return json({ country: "de", currency: "EUR", updatedAt: "2026-12-10T18:00:00Z", items: [[1, "Teuer", 5999, 5999, 0], [2, "Stardew Valley", 1399, 1399, 0], [3, "Terraria", 499, 999, 50], [4, "Gratis", 0, 0, 0], [5, "Ohne Preis", null, null, 0]] }); }) as unknown as typeof fetch;
    const r = (await liveAnswer("Such mir ein Spiel für 10 Euro auf Steam", fetcher))!;
    expect(r.text).toContain("Terraria – 4,99 € (−50 %)");
    expect(r.text).not.toContain("Stardew");
    expect(r.text).not.toContain("Gratis");
    expect(r.actions[0]).toMatchObject({ kind: "openUrl", params: { url: "https://store.steampowered.com/app/3/" } });
    expect(asked).toEqual(["prices/steam-de.json"]);
  });
  it("YouTube: neuestes Video über Invidious, ohne Schlüssel; ohne Antwort der Link zur Suche", async () => {
    const now = Date.parse("2026-12-10T22:00:00Z");
    const fetcher = (async (u: string) => {
      if (u.includes("instances.json")) return json([["a", { api: true, cors: true, type: "https", uri: "https://inv.test" }], ["b", { api: true, cors: false, type: "https", uri: "https://nocors.test" }]]);
      if (u.startsWith("https://inv.test/api/v1/search")) return json([{ type: "channel", author: "Papaplatte", authorId: "UC" + "a".repeat(22), subCount: 2000000 }, { type: "channel", author: "Papaplatte Clips", authorId: "UC" + "b".repeat(22), subCount: 10 }]);
      if (u.startsWith(`https://inv.test/api/v1/channels/UC${"a".repeat(22)}/latest`)) return json({ videos: [{ title: "Älteres", videoId: "bbbbbbbbbbb", published: (now - 86_400_000 * 3) / 1000 }, { title: "Neuestes Video", videoId: "aaaaaaaaaaa", published: (now - 7_200_000) / 1000, author: "Papaplatte" }, { title: "kaputt", videoId: "x" }] });
      return json({}, 404);
    }) as unknown as typeof fetch;
    const r = (await liveAnswer("Was ist das neuste Video von Papaplatte", fetcher))!;
    expect(r.text).toContain("„Neuestes Video“");
    expect(r.text).toContain("Davor: „Älteres“");
    expect(r.actions[0]).toMatchObject({ kind: "openUrl", params: { url: "https://www.youtube.com/watch?v=aaaaaaaaaaa" } });
    resetLiveCaches();
    const down = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    const d = (await liveAnswer("Was ist das neuste Video von Papaplatte", down))!;
    expect(d.actions[0]).toMatchObject({ params: { url: "https://www.youtube.com/results?search_query=Papaplatte" } });
  });
  it("andere Fragen bleiben beim normalen Weg", async () => {
    expect(await liveAnswer("Wie hoch ist der Mount Everest?", (async () => { throw new Error("nie gefragt"); }) as unknown as typeof fetch)).toBeNull();
  });
});
