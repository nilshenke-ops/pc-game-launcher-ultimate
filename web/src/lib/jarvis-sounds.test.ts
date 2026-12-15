import { describe, expect, it, vi } from "vitest";
// @ts-expect-error plain JS module of the worker
import { handleBoards, parseSearch } from "../../../cloud-account-worker/src/boards.js";
import { presetFor, soundAnswer, soundIntent } from "./jarvis-sounds";

describe("Sound-Wünsche erkennen", () => {
  it("Soundboard zu einem Thema", () => {
    expect(soundIntent("Mach mir ein Soundboard zu Minecraft")).toEqual({ kind: "board", topic: "Minecraft" });
    expect(soundIntent("Erstelle ein Soundboard für Horror-Spiele")).toEqual({ kind: "board", topic: "Horror-Spiele" });
    expect(soundIntent("Kannst du mir ein Soundboard zum Thema Fußball bauen?")?.topic).toContain("Fußball");
    expect(soundIntent("Ich hab ein Soundboard")).toBeNull();
  });
  it("einzelner Sound", () => {
    expect(soundIntent("Such mir einen guten Sound für einen Fail")).toEqual({ kind: "single", topic: "Fail" });
    expect(soundIntent("Hast du einen lustigen Sound für Siege?")?.kind).toBe("single");
    expect(soundIntent("Welcher Sound passt zu Applaus?")).toEqual({ kind: "single", topic: "Applaus" });
    expect(soundIntent("Wie ist das Wetter")).toBeNull();
  });
});

describe("Sound-Antworten", () => {
  it("bekannte Themen kommen aus den fertigen Boards – ohne Netz und ohne Konto", async () => {
    expect(presetFor("Schach")?.id).toBe("schach");
    const search = vi.fn();
    const r = await soundAnswer("Mach mir ein Soundboard für Minecraft", search, () => false);
    expect(search).not.toHaveBeenCalled();
    expect(r?.actions.some((a) => a.kind === "soundAddAll")).toBe(true);
    expect(r?.actions.filter((a) => a.kind === "soundPlay").length).toBe(6);
  });
  it("sonst Suche über die Cloud – ohne Konto freundlicher Hinweis", async () => {
    const found = [{ name: "Fail Horn", url: "https://www.myinstants.com/media/sounds/fail.mp3" }, { name: "Sad Trombone", url: "https://www.myinstants.com/media/sounds/sad.mp3" }];
    const search = vi.fn(async () => found);
    const r = await soundAnswer("Such mir einen guten Sound für einen Fail", search, () => true);
    expect(search).toHaveBeenCalledWith("Fail", 3);
    expect(r?.text).toContain("Fail Horn"); expect(r?.actions.filter((a) => a.kind === "soundAdd")).toHaveLength(2);
    const none = await soundAnswer("Such mir einen guten Sound für Fail", search, () => false);
    expect(none?.text).toContain("Cloud-Konto"); expect(search).toHaveBeenCalledTimes(1);
    expect((await soundAnswer("Such mir einen Sound für Fail", async () => [], () => true))?.text).toContain("nichts gefunden");
    expect((await soundAnswer("Such mir einen Sound für Fail", async () => { throw new Error("kaputt"); }, () => true))?.text).toContain("kaputt");
  });
});

describe("Soundsuche im Worker", () => {
  const HTML = `<a class="instant-link link-secondary">Fail Horn</a><button onclick="play('/media/sounds/fail.mp3', 'loader-1', 'fail')"></button>
    <a class="instant-link link-secondary">Evil www.x.de</a><button onclick="play('/media/sounds/evil.mp3', 'l', 's')"></button>
    <a class="instant-link link-secondary">Bad Path</a><button onclick="play('/media/sounds/../x.html', 'l', 's')"></button>
    <a class="instant-link link-secondary">Sad Trombone</a><button onclick="play('/media/sounds/sad_x.mp3', 'l', 's')"></button>`;
  it("liest nur erlaubte Sounds", () => {
    expect(parseSearch(HTML)).toEqual([{ name: "Fail Horn", url: "https://www.myinstants.com/media/sounds/fail.mp3" }, { name: "Sad Trombone", url: "https://www.myinstants.com/media/sounds/sad_x.mp3" }]);
  });
  it("Aktion soundsearch: ruft MyInstants, prüft die Eingabe", async () => {
    const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s });
    const deps = { json: (b: unknown, s: number) => json(b, s), fail: (code: string, message: string, s: number) => json({ ok: false, code, message }, s) };
    const calls: string[] = [];
    const f = (async (u: string) => { calls.push(u); return new Response(HTML); }) as unknown as typeof fetch;
    const r = await handleBoards({}, "soundsearch", "anna", { q: "fail <script>" }, {}, deps, Date.now(), f);
    expect((await r.json()).sounds).toHaveLength(2);
    expect(calls[0]).toBe("https://www.myinstants.com/en/search/?name=fail%20script");
    expect((await handleBoards({}, "soundsearch", "anna", { q: "x" }, {}, deps, Date.now(), f)).status).toBe(400);
    const down = (async () => new Response("", { status: 503 })) as unknown as typeof fetch;
    expect((await handleBoards({}, "soundsearch", "anna", { q: "fail" }, {}, deps, Date.now(), down)).status).toBe(502);
  });
});

describe("Spiele-Presets ohne Konto", () => {
  it("Fortnite-Soundboard braucht weder Suche noch Konto", async () => {
    const r = await soundAnswer("Bau mir ein soundboard für fortnite", async () => { throw new Error("keine Suche"); }, () => false);
    expect(r?.text).toContain("Soundboard");
    expect(r?.actions?.some((a) => a.kind === "soundAddAll")).toBe(true);
    for (const g of ["among us", "roblox", "GTA", "Counter-Strike", "Valorant", "League of Legends"]) expect(presetFor(g)).not.toBeNull();
  });
});
