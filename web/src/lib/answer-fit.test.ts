// Answers that fit the question: the asked thing first, only the fitting part of what was found, and no waiting while another AI could answer.
import { beforeEach, describe, expect, it, vi } from "vitest";
const store = new Map<string, string>(); const mem = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), get length() { return store.size; }, key: (i: number) => [...store.keys()][i] ?? null, clear: () => store.clear() };
vi.stubGlobal("window", { localStorage: mem, sessionStorage: mem }); vi.stubGlobal("localStorage", mem);
vi.mock("./cloud-account", async (o) => ({ ...(await o<object>()), cloudApi: () => "https://cloud.test" }));
const { answerHint, focusText, tidyAnswer } = await import("./answer-fit");
const { askLocalChain } = await import("./free-ai-local");
const { askReserveAi, resetReservePause } = await import("./reserve-ai");
const { resetFreeAiPause, resetFreeAiQueue, resetFreeAiBudget } = await import("./free-ai");
const { resetBackupPause } = await import("./free-ai-backup");
const { askAboutMedia, onlyAnswer, tilesFor, visionPrompt } = await import("./jarvis-vision");
const { isDefinition } = await import("./web-lookup");
const { answerOffline } = await import("./assistant-offline");
// @ts-expect-error plain JS module of the worker
const { handleAi, resetSchema } = await import("../../../cloud-account-worker/src/ai.js");

beforeEach(() => { store.clear(); resetReservePause(); resetFreeAiPause(); resetFreeAiQueue(); resetFreeAiBudget(); resetBackupPause(); });

describe("the fitting part of a text", () => {
  const TEXT = "Der Eiffelturm ist ein Turm in Paris. Er wurde von 1887 bis 1889 erbaut. Verantwortlich war das Unternehmen von Gustave Eiffel. Der Turm ist 330 Meter hoch. Jedes Jahr kommen etwa sieben Millionen Besucher. Nachts wird er beleuchtet, z. B. mit 20.000 Lampen. Die Lampen wurden 1985 angebracht. Das Wahrzeichen gehört der Stadt. Es ist eines der bekanntesten Bauwerke der Welt und steht auf dem Marsfeld nahe der Seine im siebten Bezirk.";
  it("takes the sentence that answers, not the beginning", () => {
    expect(focusText("Wie hoch ist der Eiffelturm?", TEXT)).toContain("330 Meter hoch");
    expect(focusText("Wie viele Besucher kommen jedes Jahr zum Eiffelturm?", TEXT)).toContain("sieben Millionen");
    expect(focusText("Wie hoch ist der Eiffelturm?", TEXT).length).toBeLessThan(TEXT.length / 1.5);
  });
  it("does not cut inside an abbreviation or a number, and leaves short texts alone", () => {
    expect(focusText("Womit wird der Turm nachts beleuchtet?", TEXT)).toContain("z. B. mit 20.000 Lampen.");
    expect(focusText("Egal was", "Nur ein kurzer Satz.")).toBe("Nur ein kurzer Satz.");
  });
  it("shortens the help text of the app to what was asked", () => {
    const r = answerOffline("Wie ändere ich das Design?", { library: [], paired: false });
    expect(r.text).toContain("Personalisierung"); expect(r.text.length).toBeLessThan(480);
    expect(r.actions.length).toBeGreaterThan(0);
  });
});

describe("what the question wants", () => {
  it.each([["Wie hoch ist der Eiffelturm?", /Zahl/], ["Wie viele Menschen sind auf dem Bild?", /Anzahl/], ["Wann erscheint GTA 6?", /Datum|Zeit/], ["Wer hat die WM 2014 gewonnen?", /Name/], ["Kann man Elden Ring zu zweit spielen?", /Ja oder Nein/], ["Welche Grafikkarte lohnt sich für 1440p?", /Empfehlung/], ["Wie besiege ich Malenia?", /Schritte|Vorgehen/], ["Warum ruckelt Cyberpunk?", /Ursache|Grund/], ["Was ist besser, PS5 oder Xbox?", /entscheide/i]] as [string, RegExp][])("%s", (q, want) => expect(answerHint(q)).toMatch(want));
  it("asks for every part of a double question", () => expect(answerHint("Wie hoch ist der Eiffelturm und wer hat ihn gebaut?")).toMatch(/beide|alle Teile/));
  it("says nothing where nothing is clear", () => expect(answerHint("Hornet Hollow Knight")).toBe(""));
});

describe("no wrapping around the answer", () => {
  it.each([["Laut den Textauszügen ist der Turm 330 Meter hoch.", "Der Turm ist 330 Meter hoch."], ["Gute Frage! Deutschland gewann 1:0.", "Deutschland gewann 1:0."], ["Basierend auf den Quellen: Es sind 330 Meter [1][2].", "Es sind 330 Meter."], ["Gerne! Hier ist die Antwort: 42 Tage.", "42 Tage."], ["Laut Nintendo kommt es im Mai.", "Laut Nintendo kommt es im Mai."]])("%s", (raw, clean) => {
    if (raw.startsWith("Laut den")) expect(tidyAnswer(raw)).not.toMatch(/Textausz/); else expect(tidyAnswer(raw)).toBe(clean);
  });
});

const sse = (...parts: object[]) => new Response(parts.map((p) => `data: ${JSON.stringify(p)}\n\n`).join(""), { status: 200, headers: { "content-type": "text/event-stream" } });
describe("speed", () => {
  it("asks the reserve at once when both free services are busy, instead of waiting 20 seconds", async () => {
    const f = (async (u: string) => /cloud\.test/.test(u) ? sse({ t: "330 " }, { t: "Meter." }, { done: true, model: "gemma" }) : /llm7|pollinations/.test(u) ? new Response("{}", { status: 429, headers: { "retry-after": "20" } }) : new Response("{}", { status: 404 })) as typeof fetch;
    const t0 = Date.now(), seen: string[] = [];
    const a = await askLocalChain("Wie hoch ist der Eiffelturm?", [], { fetcher: f, onPartial: (x) => seen.push(x) });
    expect(a.text).toBe("330 Meter."); expect(Date.now() - t0).toBeLessThan(4000);
    expect(seen[0]).toBe("330"); expect(seen.at(-1)).toBe("330 Meter.");
  });
  it("does not wait for a service that hangs: the reserve is asked after a moment, too", async () => {
    let cloud = 0;
    const f = (async (u: string, init: RequestInit) => /cloud\.test/.test(u) ? (cloud++, sse({ t: "Ja." }, { done: true, model: "g" })) : /llm7|pollinations/.test(u) ? new Promise<Response>((_, no) => init.signal?.addEventListener("abort", () => no(new Error("abort")))) : new Response("{}", { status: 404 })) as typeof fetch;
    expect((await askLocalChain("Ist Hades gut?", [], { fetcher: f, hedge: 50 })).text).toBe("Ja."); expect(cloud).toBe(1);
  });
  it("leaves the cloud alone when a free service answers", async () => {
    let cloud = 0;
    const f = (async (u: string) => /cloud\.test/.test(u) ? (cloud++, sse({ t: "x" })) : /llm7|pollinations/.test(u) ? Response.json({ choices: [{ message: { content: "Sehr gut." } }], model: "m" }) : new Response("{}", { status: 404 })) as typeof fetch;
    expect((await askLocalChain("Ist Celeste gut?", [], { fetcher: f, hedge: 50 })).text).toBe("Sehr gut."); await new Promise((r) => setTimeout(r, 90)); expect(cloud).toBe(0);
  });
  it("answers from the passages that were already found instead of from memory", async () => {
    const sent: string[] = [], asked: string[] = [];
    const f = (async (u: string, init?: RequestInit) => { asked.push(u); if (/llm7|pollinations/.test(u)) { sent.push(String(init!.body)); return Response.json({ choices: [{ message: { content: "Eine daedrische Waffe." } }], model: "m" }); } return new Response("{}", { status: 404 }); }) as typeof fetch;
    await askLocalChain("Was ist die stärkste Waffe in Skyrim?", [], { fetcher: f, found: [{ title: "Strongest weapon", source: "Arqade", text: "A Daedric weapon smithed to Legendary is the strongest." }] });
    expect(sent[0]).toContain("Daedric weapon smithed to Legendary"); expect(sent[0]).toMatch(/NUR|nur aus/); expect(asked.some((u) => /wikipedia|duckduckgo/.test(u))).toBe(false);
  });
  it("one picture that is too big does not switch the reserve off for the next question", async () => {
    await expect(askReserveAi("x", [], { fetcher: (async () => Response.json({ error: "payload-too-large" }, { status: 413 })) as typeof fetch })).rejects.toThrow();
    expect((await askReserveAi("x", [], { fetcher: (async () => sse({ t: "Hi" })) as typeof fetch })).text).toBe("Hi");
  });
  it("still understands a cloud service that sends the answer in one piece", async () => {
    expect((await askReserveAi("x", [], { fetcher: (async () => Response.json({ choices: [{ message: { content: "Hi" } }], model: "m" })) as typeof fetch, onPartial: () => {} })).text).toBe("Hi");
  });
});

describe("at most 20 seconds", () => {
  it("stops at the limit and shows what was written so far, up to the last whole sentence", async () => {
    const enc = new TextEncoder();
    const f = (async (u: string) => /cloud\.test/.test(u) ? new Response(new ReadableStream({ start(c) { c.enqueue(enc.encode('data: {"t":"Der Turm ist 330 Meter hoch. Erbaut wurde er von"}\n\n')); } }), { headers: { "content-type": "text/event-stream" } }) : new Response("{}", { status: 429 })) as typeof fetch;
    const t0 = Date.now(), a = await askLocalChain("Wie hoch ist der Turm?", [], { fetcher: f, max: 400 });
    expect(a.text).toBe("Der Turm ist 330 Meter hoch."); expect(Date.now() - t0).toBeLessThan(1500);
  });
  it("gives an honest answer when nothing came until then", async () => {
    const f = (async () => new Promise<Response>(() => {})) as typeof fetch;
    const t0 = Date.now(), a = await askLocalChain("Wie hoch ist der Turm?", [], { fetcher: f, max: 300 });
    expect(a.text).toMatch(/ausgelastet/); expect(Date.now() - t0).toBeLessThan(1500);
  });
  it("ends with an error at the limit when only a real answer is wanted – and never hangs", async () => {
    await expect(askLocalChain("Wie hoch ist der Turm?", [], { fetcher: (async () => new Promise<Response>(() => {})) as typeof fetch, max: 200, strict: true })).rejects.toThrow(/erreichbar/);
  });
  it("counts from the moment the question was asked", async () => {
    const { startClock, timeLeft } = await import("./answer-clock");
    startClock(1000); expect(timeLeft(1000)).toBe(20_000); expect(timeLeft(9000)).toBe(12_000); expect(timeLeft(20_500)).toBe(3000); expect(timeLeft(90_000)).toBe(20_000);
  });
});

describe("pictures", () => {
  const m = { kind: "image" as const, name: "a.png", thumb: "", frames: ["data:image/jpeg;base64,AAAA"] };
  const busy = (cloud: (init: RequestInit) => Response) => (async (u: string, init: RequestInit) => /cloud\.test/.test(u) ? cloud(init) : new Response("{}", { status: 429, headers: { "retry-after": "20" } })) as typeof fetch;
  it("the reserve looks at the picture at once when the free services are busy", async () => {
    let body: { images?: string[] } = {};
    const t0 = Date.now(), r = await askAboutMedia("Was steht da?", m, [], { fetcher: busy((i) => { body = JSON.parse(String(i.body)); return sse({ t: "Build 1.4.27" }, { done: true, model: "gemma" }); }) });
    expect(r.text).toBe("Build 1.4.27"); expect(body.images).toEqual(m.frames); expect(Date.now() - t0).toBeLessThan(4000); expect(r.sources[0]).toContain("Nexus-KI");
  });
  it("cuts a big picture into an overview and enlarged parts, so small writing stays readable", () => {
    expect(tilesFor(2560, 1440)).toHaveLength(5); expect(tilesFor(1080, 2400)).toHaveLength(4); expect(tilesFor(900, 600)).toHaveLength(1);
    const t = tilesFor(2560, 1440); expect(t[0]).toEqual({ x: 0, y: 0, w: 2560, h: 1440 });
    for (const [x, y] of [[0, 0], [2559, 1439], [1280, 720]]) expect(t.slice(1).some((r) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h)).toBe(true);
  });
  it("tells the AI to look closely, to answer the question first and to explain error messages", () => {
    const p = visionPrompt("Was bedeutet der Fehler?", { ...m, frames: [...m.frames, ...m.frames], parts: true });
    expect(p).toMatch(/Ausschnitte/); expect(p).toMatch(/Fehlermeldung/); expect(p).toMatch(/erste[rn]? Satz/); expect(p).not.toMatch(/2 Bilder/); expect(p.endsWith("Frage: Was bedeutet der Fehler?")).toBe(true);
    expect(p).toMatch(/Rüstung/); expect(p).toMatch(/Allgemeinwissen/); expect(p).toMatch(/angeschnitten/); expect(p).toMatch(/beim Namen/); expect(p).toMatch(/widersprich/i);
  });
  it("writes down what it sees first, and only the answer is shown – also while it is being written", async () => {
    const seen: string[] = [];
    const r = await askAboutMedia("Warum ruckelt es?", m, [], { fetcher: busy(() => sse({ t: "BEOBACHTET: GPU = 98 %\nCPU = 41 %\nANT" }, { t: "WORT: Die Grafikkarte " }, { t: "ist am Limit." }, { done: true, model: "g" })), onPartial: (x) => seen.push(x) });
    expect(r.text).toBe("Die Grafikkarte ist am Limit."); expect(seen.join("|")).not.toMatch(/BEOB|CPU|ANT/); expect(seen.at(-1)).toBe("Die Grafikkarte ist am Limit.");
    expect(visionPrompt("Warum ruckelt es?", m)).toMatch(/BEOBACHTET:[\s\S]*ANTWORT:/);
    expect(onlyAnswer("Ein Turm.", true)).toBe("Ein Turm."); expect(onlyAnswer("BEOBACHTET: Turm = 1", true)).toBe("Turm = 1");
  });
  it("counts in the whole picture only – enlarged parts would be counted twice", async () => {
    let n = 0; const big = { ...m, frames: Array(5).fill(m.frames[0]), parts: true }, f = busy((i) => { n = JSON.parse(String(i.body)).images.length; return sse({ t: "ANTWORT: 3" }); });
    await askAboutMedia("Wie viele rote Kreise siehst du?", big, [], { fetcher: f }); expect(n).toBe(1);
    await askAboutMedia("Welche Version steht da?", big, [], { fetcher: f }); expect(n).toBe(5);
  });
  it("answers within the limit even when everything hangs", async () => {
    const r = await askAboutMedia("Was ist das?", m, [], { fetcher: (async () => new Promise<Response>(() => {})) as typeof fetch, max: 200 });
    expect(r.text).toMatch(/keine|nicht/);
  });
  it("the cloud service hands pictures only to models that can see, and takes nothing else than small pictures", async () => {
    const seen: { id: string; content: unknown }[] = [];
    const env = { DB: { prepare: () => ({ bind: () => ({ run: async () => ({}), first: async () => ({ used: 1, n: 1, m: 1 }) }) }), batch: async () => {} }, AI: { run: async (id: string, i: { messages: { content: unknown }[] }) => { seen.push({ id, content: i.messages.at(-1)!.content }); return { choices: [{ message: { content: "Ein Turm" } }], usage: null }; } } };
    const ask = (images: unknown) => { resetSchema(); return handleAi(new Request("https://x/api/ai/chat", { method: "POST", body: JSON.stringify({ images, messages: [{ role: "user", content: "Was ist das?" }] }) }), env, new URL("https://x/api/ai/chat"), {}, { json: (b: unknown, s: number) => Response.json(b, { status: s }), fail: (e: string, _m: string, s: number) => Response.json({ error: e }, { status: s }) }) as Promise<Response>; };
    expect((await ask(m.frames)).status).toBe(200); expect(seen[0].id).toMatch(/gemma-4|mistral-small|llama-4/);
    expect(seen[0].content).toEqual([{ type: "text", text: "Was ist das?" }, { type: "image_url", image_url: { url: m.frames[0] } }]);
    for (const bad of [["https://evil.test/a.png"], ["data:text/html;base64,AAAA"], Array(9).fill(m.frames[0]), "x"]) expect((await ask(bad)).status).toBe(400);
  });
});

describe("looked up answers", () => {
  it("an earlier note about a topic is only repeated for the same kind of question", () => {
    expect(isDefinition("Was ist ein Creeper?")).toBe(true); expect(isDefinition("Wer war Gustave Eiffel?")).toBe(true);
    for (const q of ["Wie besiege ich einen Creeper?", "Wie viel Schaden macht ein Creeper?", "Wer ist der stärkste Boss in Elden Ring?"]) expect(isDefinition(q), q).toBe(false);
  });
});

describe("the cloud service sends word by word", () => {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite") as unknown as { DatabaseSync: new (p: string) => { prepare(s: string): { all(...a: unknown[]): unknown[]; run(...a: unknown[]): unknown } } };
  const world = (run: (id: string) => unknown) => {
    resetSchema(); const db = new DatabaseSync(":memory:"), waits: Promise<unknown>[] = [];
    const stmt = (sql: string, a: unknown[] = []) => ({ bind: (...b: unknown[]) => stmt(sql, b), run: async () => (/returning/i.test(sql) ? db.prepare(sql).all(...a) : db.prepare(sql).run(...a)), first: async () => db.prepare(sql).all(...a)[0] ?? null });
    const env = { DB: { prepare: (s: string) => stmt(s), batch: async (l: { run(): Promise<unknown> }[]) => { for (const x of l) await x.run(); } }, AI: { run: async (id: string) => run(id) } };
    const ask = () => handleAi(new Request("https://x/api/ai/chat", { method: "POST", headers: { "cf-connecting-ip": "1.1.1.1" }, body: JSON.stringify({ stream: true, messages: [{ role: "user", content: "Wie hoch ist der Eiffelturm?" }] }) }), env, new URL("https://x/api/ai/chat"), {}, { json: (b: unknown, s: number) => Response.json(b, { status: s }), fail: (e: string, _m: string, s: number) => Response.json({ error: e }, { status: s }) }, Date.UTC(2026, 11, 30, 12), { waitUntil: (p: Promise<unknown>) => waits.push(p) }) as Promise<Response>;
    return { ask, used: async () => { await Promise.all(waits); return Number((db.prepare("SELECT used FROM ai_day").all()[0] as { used: number }).used); } };
  };
  const chunks = (...x: object[]) => new Response(x.map((p) => `data: ${JSON.stringify(p)}\n\n`).join("") + "data: [DONE]\n\n").body;
  it("passes on only the words of the answer and books what was really used", async () => {
    const w = world(() => chunks({ choices: [{ delta: { reasoning_content: "hm" } }] }, { choices: [{ delta: { content: "330 " } }] }, { choices: [{ delta: { content: "Meter" } }] }, { choices: [], usage: { prompt_tokens: 100, completion_tokens: 50 } }));
    const body = await (await w.ask()).text();
    expect(body).toContain('{"t":"330 "}'); expect(body).not.toContain("hm"); expect(body).toContain('"done":true'); expect(await w.used()).toBe(Math.ceil((100 * 31818 + 50 * 68182) / 1e6));
  });
  it("takes the next model when the first one sends nothing", async () => {
    let n = 0; const w = world(() => (++n === 1 ? chunks({ choices: [] }) : chunks({ response: "Ja" })));
    expect(await (await w.ask()).text()).toContain('{"t":"Ja"}'); expect(n).toBe(2);
  });
});
