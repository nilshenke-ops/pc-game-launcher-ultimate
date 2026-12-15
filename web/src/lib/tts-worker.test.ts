// "Realistische Stimme": the worker part (cloud-account-worker/src/tts.js) against a stand-in for api.ttsforfree.com, and the client's small helpers.
import { describe, expect, it, vi } from "vitest";
// @ts-expect-error plain JS module of the worker
import { handleTts } from "../../../cloud-account-worker/src/tts.js";
import { shortSay, ttsffLeftToday, MAX_SAY } from "./voice-ttsff";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s });
const deps = { json: (b: unknown, s: number) => json(b, s), fail: (code: string, message: string, s: number) => json({ ok: false, code, message }, s) };
const VOICE = "v1:onUCMyXIXauuA_oSzUDdmqC96GuOyPRrSD1cXYrbB9ZBXVFHpK5ejiDtD-bbcsWNy88", KEY = "abcdef0123456789abcdef";
const run = (body: object, f: typeof fetch) => handleTts({ key: KEY, voice: VOICE, text: "Hallo Welt", ...body }, {}, deps, f, async () => undefined);

describe("TTSForFree über den Cloud-Worker", () => {
  it("legt den Auftrag an, wartet auf SUCCESS und gibt die MP3-Adresse zurück – der Schlüssel geht nur als Header an TTSForFree", async () => {
    const calls: { url: string; init?: RequestInit }[] = []; let polls = 0;
    const f = (async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      if (url.endsWith("/api/TTS/CreateBy")) return json({ Id: "job-123456", Status: "PENDING" });
      return ++polls < 3 ? json({ Status: "PENDING" }) : json({ Status: "SUCCESS", Data: "https://cdn.ttsforfree.com/audio/x.mp3" });
    }) as unknown as typeof fetch;
    const r = await run({}, f);
    expect(await r.json()).toEqual({ ok: true, url: "https://cdn.ttsforfree.com/audio/x.mp3" });
    expect(new Headers(calls[0].init?.headers).get("x-api-key")).toBe(KEY);
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ Texts: "Hallo Welt", Voice: VOICE, Pitch: 0 });
    expect(calls[0].url).toBe("https://api.ttsforfree.com/api/TTS/CreateBy"); expect(calls).toHaveLength(4);
  });
  it("lehnt schlechte Eingaben ab und meldet Limit, Schlüssel und Fremdadressen", async () => {
    const never = (async () => { throw new Error("no call"); }) as unknown as typeof fetch;
    expect((await run({ key: "kurz" }, never)).status).toBe(400); expect((await run({ voice: "x" }, never)).status).toBe(400);
    expect((await run({ text: "" }, never)).status).toBe(400); expect((await run({ text: "a".repeat(500) }, never)).status).toBe(400);
    expect((await run({}, (async () => json({}, 429)) as unknown as typeof fetch)).status).toBe(429);
    expect((await run({}, (async () => json({}, 401)) as unknown as typeof fetch)).status).toBe(502);
    const evil = (async (u: string) => (u.endsWith("CreateBy") ? json({ Id: "job-123456" }) : json({ Status: "SUCCESS", Data: "https://evil.example/x.mp3" }))) as unknown as typeof fetch;
    expect((await run({}, evil)).status).toBe(504);                                          // nur ttsforfree.com-Adressen zählen
  });
});

describe("Stimme: Hilfen im Client", () => {
  it("kürzt Antworten satzweise auf das Zeichenlimit und zählt das Tageslimit", () => {
    const long = "Das ist ein Satz. ".repeat(40);
    const s = shortSay(long); expect(s.length).toBeLessThanOrEqual(MAX_SAY); expect(s.endsWith(".")).toBe(true);
    expect(shortSay("Kurz.")).toBe("Kurz.");
    expect(ttsffLeftToday({ used: { d: "2026-12-15", n: 4 } }, "2026-12-15")).toBe(6);
    expect(ttsffLeftToday({ used: { d: "2026-12-14", n: 9 } }, "2026-12-15")).toBe(10);
    vi.restoreAllMocks();
  });
});
