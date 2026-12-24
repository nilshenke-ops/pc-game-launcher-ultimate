// Kahoot bots: challenge/token decoding, the join state machine against a fake WebSocket, and the worker's session proxy.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS modules of the worker
import { handleKahoot, handleKahootDisconnect, handleKahootQuiz, handleKahootSocket } from "../../../cloud-account-worker/src/kahoot.js";
// @ts-expect-error plain JS entry of the worker
import worker from "../../../cloud-account-worker/src/index.js";
import {
  BotError, KahootBot, MAX_BOTS, MAX_NAME, botNamesFromText, botSocketUrl, browserBotDeps, combineSessionToken, duplicateBotName, evalArithmetic,
  fetchKahootSession, kahootSocketUrl, numberedBotNames, parseBotCount, parseKahootQuestion, pickBotChoice, pickJumbleOrder, pickMultiChoices,
  parseKahootQuiz, pickPinPoint, pickScaleValue, pickSliderValue, pickTextAnswer, solveChallenge,
  type AnswerSettings, type BotDeps, type BotSocket, type BotStatus,
} from "./kahoot-bots";

const MESSAGE = "KWWegtcjd7X3zvwL98druR5Vj58Om8OBSpDYO2px2MEMF6KW7JqhxeuSXyqqxWeYGiiRsSRTWgn67DcJBTGV08XJEBQjGWYeWJyR";
const CHALLENGE = `decode.call(this,\u2003'${MESSAGE}');\n\nfunction decode(message) {\n  var offset = (20 + ((61 + 3) + 22 + 86));\n  if (this.angular.isObject(offset)) console.log("Offset derived as: {", offset, "}");\n  return _.replace(message, /./g, function(char, position) {\n    return String.fromCharCode((((char.charCodeAt(0) * position) + offset) % 77) + 48);\n  });\n}`;

describe("Kahoot challenge und Verbindungstoken", () => {
  it("rechnet die Offset-Ausdrücke ohne eval aus", () => {
    expect(evalArithmetic("((84*33)*28)+28*61")).toBe(79324);
    expect(evalArithmetic("(98*87)*73*(90+86*7)")).toBe(430699416);
    expect(evalArithmetic("(20 + ((61 + 3) + 22 + 86))")).toBe(192);
    expect(evalArithmetic("-3 * (2 + 4) % 5 + +1")).toBe(-2);
    expect(() => evalArithmetic("process.exit(1)")).toThrow();
    expect(() => evalArithmetic("(1 + 2")).toThrow();
  });

  it("baut den Schlüssel aus der Nachricht im Challenge-Schnipsel (inkl. Unicode-Leerzeichen)", () => {
    const key = solveChallenge(CHALLENGE);
    let expected = "";
    for (let i = 0; i < MESSAGE.length; i++) expected += String.fromCharCode(((MESSAGE.charCodeAt(i) * i + 192) % 77) + 48);
    expect(key).toBe(expected);
    expect(key).toHaveLength(MESSAGE.length);
    expect(key).toMatch(/^[\x30-\x7c]+$/); // printable ASCII
    expect(() => solveChallenge("console.log('nichts')")).toThrow();
  });

  it("löst das aktuelle Challenge-Format (erste '='-Zuweisung bis ';', erstes Wort-String-Literal)", () => {
    // Same extraction as the current kahoot.it controller: no "decode.call" or "var offset" required.
    const message = "V10tWQX5hk9F6MYjKl";
    const snippet = `var _a\u2003=\u2003((84*33)*28)+28*61;function decode(e){return e}foo('${message}');`;
    const key = solveChallenge(snippet);
    let expected = "";
    for (let i = 0; i < message.length; i++) expected += String.fromCharCode(((message.charCodeAt(i) * i + 79324) % 77) + 48);
    expect(key).toBe(expected);
    // A snippet with an all-uppercase message in the old form keeps working as well.
    const legacy = `decode.call(this, 'ABCD'); var offset = 5 * (2 + 3);`;
    expect(solveChallenge(legacy)).toHaveLength(4);
    expect(() => solveChallenge(`foo('ABCD'); var x = process.exit(1);`)).toThrow();
  });

  it("XORt den Base64-Sessiontoken zyklisch mit dem Schlüssel", () => {
    const key = solveChallenge(CHALLENGE);
    const plain = "85aa1bd52520b9f3c3d7fdc41f55113c";
    const header = Buffer.from(plain).reduce((acc, byte, i) => {
      acc.push(byte ^ key.charCodeAt(i % key.length));
      return acc;
    }, [] as number[]);
    expect(combineSessionToken(Buffer.from(header).toString("base64"), CHALLENGE)).toBe(plain);
  });
});

describe("Bot-Namen", () => {
  it("trennt Zeilen und Kommas, entfernt Steuerzeichen und kürzt auf 15 Zeichen", () => {
    expect(botNamesFromText("Max\n  Lisa ,Tom; \n\n sehr langer Name der zu lang ist")).toEqual(["Max", "Lisa", "Tom", "sehr langer Nam"]);
    expect(botNamesFromText("   \n , ; \n")).toEqual([]);
    expect(botNamesFromText("a".repeat(40))[0]).toHaveLength(MAX_NAME);
  });

  it("erzeugt nummerierte Namen für eine gewählte Anzahl und prüft die Anzahl-Eingabe", () => {
    expect(numberedBotNames("Bot", 3)).toEqual(["Bot 1", "Bot 2", "Bot 3"]);
    expect(numberedBotNames("", 2)).toEqual(["Bot 1", "Bot 2"]);
    expect(numberedBotNames("  Max   Mustermann  ", 2)).toEqual(["Max Musterman 1", "Max Musterman 2"]);
    const many = numberedBotNames("Sehr langer Basisname", MAX_BOTS);
    expect(many).toHaveLength(MAX_BOTS);
    expect(new Set(many).size).toBe(MAX_BOTS);
    for (const n of many) expect(n.length).toBeLessThanOrEqual(MAX_NAME);
    expect(numberedBotNames("Bot", 0)).toEqual([]);
    expect(numberedBotNames("Bot", 999)).toHaveLength(MAX_BOTS);

    expect(parseBotCount("5")).toBe(5);
    expect(parseBotCount(" 12 ")).toBe(12);
    expect(parseBotCount("50")).toBe(50);
    expect(parseBotCount("0")).toBeNull();
    expect(parseBotCount("51")).toBeNull();
    expect(parseBotCount("")).toBeNull();
    expect(parseBotCount("1,5")).toBeNull();
    expect(parseBotCount("abc")).toBeNull();
  });

  it("findet doppelte Namen unabhängig von Groß- und Kleinschreibung", () => {
    expect(duplicateBotName(["Bot 1", "Bot 2", "Bot 3"])).toBeNull();
    expect(duplicateBotName(["Max", "Lisa", "max"])).toBe("max");
    expect(duplicateBotName(["a", "a"])).toBe("a");
  });
});

class FakeSocket implements BotSocket {
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  sent: Record<string, unknown>[] = [];
  closed = false;
  constructor(public url: string) {}
  send(data: string) { this.sent.push(...(JSON.parse(data) as Record<string, unknown>[])); }
  close() { this.closed = true; this.readyState = 3; }
  open() { this.readyState = 1; this.onopen?.(); }
  receive(packets: unknown | unknown[]) { this.onmessage?.({ data: JSON.stringify(Array.isArray(packets) && !("channel" in (packets[0] as object ?? {})) ? packets : [packets]) }); }
  last() { return this.sent[this.sent.length - 1]; }
}

function harness(over: Partial<BotDeps> = {}) {
  const timers: { id: number; fn: () => void; at: number }[] = [];
  let nextId = 1, clock = 1_000_000;
  const sockets: FakeSocket[] = [];
  const deps: BotDeps = {
    fetchSession: async () => ({ token: Buffer.from("0123456789abcdef0123456789abcdef").toString("base64"), challenge: CHALLENGE, namerator: false }),
    socketUrl: (pin, token) => `wss://worker.example/api/kahoot/ws?pin=${pin}&token=${encodeURIComponent(token)}`,
    createSocket: (url) => { const s = new FakeSocket(url); sockets.push(s); return s; },
    now: () => clock,
    setTimeout: (fn, ms) => { const id = nextId++; timers.push({ id, fn, at: clock + ms }); return id; },
    clearTimeout: (id) => { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); },
    loginDelayMs: 800, joinTimeoutMs: 20_000,
    reconnectDelayMs: 1000, maxReconnectAttempts: 3, random: () => 0,
    ...over,
  };
  const advance = (ms: number) => {
    clock += ms;
    for (const t of [...timers].sort((a, b) => a.at - b.at)) {
      if (t.at > clock) continue;
      timers.splice(timers.indexOf(t), 1);
      t.fn();
    }
  };
  return { deps, sockets, timers, advance };
}

const flush = () => new Promise<void>((r) => setTimeout(r, 0));

async function connect(s: FakeSocket, tc = 1_000_000) {
  s.open();
  s.receive({ channel: "/meta/handshake", successful: true, clientId: "cid-1", ext: { timesync: { p: 1, tc, ts: tc + 40 } } });
  s.receive({ channel: "/meta/connect", successful: true, ext: { ack: 1 }, advice: { reconnect: "retry" } });
}

describe("KahootBot: Beitritt über CometD", () => {
  it("reserviert, löst das Handshake-Rätsel und tritt mit dem gewählten Namen bei", async () => {
    const { deps, sockets, timers, advance } = harness();
    const states: BotStatus[] = [];
    const bot = new KahootBot("Bot 1", deps, (s) => states.push({ ...s }));
    void bot.start("123456");
    expect(states[0].state).toBe("connecting");
    await flush();
    expect(sockets).toHaveLength(1);
    const ws = sockets[0];
    expect(ws.url).toBe(`wss://worker.example/api/kahoot/ws?pin=123456&token=${encodeURIComponent(combineSessionToken(Buffer.from("0123456789abcdef0123456789abcdef").toString("base64"), CHALLENGE))}`);

    ws.open();
    expect(ws.last()).toMatchObject({ channel: "/meta/handshake", version: "1.0", minimumVersion: "1.0" });
    expect("clientId" in ws.last()).toBe(false);
    expect((ws.last().ext as { ack: boolean }).ack).toBe(true);

    ws.receive({ channel: "/meta/handshake", successful: true, clientId: "cid-1", ext: { timesync: { p: 1, tc: 1_000_000, ts: 1_000_040 } } });
    expect(ws.last()).toMatchObject({ channel: "/meta/connect", clientId: "cid-1", connectionType: "websocket", advice: { timeout: 0 } });

    ws.receive({ channel: "/meta/connect", successful: true, ext: { ack: 1 }, advice: { reconnect: "retry" } });
    expect(ws.last()).toMatchObject({ channel: "/meta/connect", clientId: "cid-1" });
    expect(ws.sent.some((m) => m.channel === "/service/controller")).toBe(false);

    advance(800);
    expect(bot.status.state).toBe("joining");
    expect(states[states.length - 1].state).toBe("joining");
    const login = ws.sent.find((m) => m.channel === "/service/controller")!;
    expect(login).toMatchObject({ clientId: "cid-1", data: { gameid: "123456", host: "kahoot.it", name: "Bot 1", type: "login", content: "{}" }, ext: {} });

    ws.receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "player-9" } });
    expect(bot.status.state).toBe("joined");
    expect(states[states.length - 1].state).toBe("joined");
    expect(ws.last()).toMatchObject({ channel: "/service/controller", data: { id: 16, type: "message", gameid: "123456", content: JSON.stringify({ usingNamerator: false }) } });
    expect(timers).toHaveLength(0);

    ws.receive({ channel: "/service/player", data: { id: 10, content: JSON.stringify({ kickCode: true }) } });
    expect(bot.status.state).toBe("kicked");
    expect(ws.closed).toBe(true);
  });

  it("meldet doppelte Namen und abgelehnte Namen verständlich", async () => {
    const h = harness();
    const bot = new KahootBot("Max", h.deps, () => undefined);
    void bot.start("123456");
    await flush();
    await connect(h.sockets[0]);
    h.advance(800);
    h.sockets[0].receive({ channel: "/service/controller", data: { type: "loginResponse", error: "USER_INPUT", description: "Duplicate name" } });
    expect(bot.status).toMatchObject({ state: "error", code: "duplicate-name", detail: "Duplicate name" });
    expect(h.sockets[0].closed).toBe(true);

    const h2 = harness();
    const bot2 = new KahootBot("Hitler", h2.deps, () => undefined);
    void bot2.start("123456");
    await flush();
    await connect(h2.sockets[0]);
    h2.advance(800);
    h2.sockets[0].receive({ channel: "/service/controller", data: { type: "loginResponse", error: "USER_INPUT", description: "Name not allowed" } });
    expect(bot2.status).toMatchObject({ state: "error", code: "join-rejected", detail: "Name not allowed" });
  });

  it("erkennt gesperrte Spiele, 2-Schritt-Beitritt, Zeitüberschreitung und Verbindungsabbruch", async () => {
    const h = harness();
    const bot = new KahootBot("Bot", h.deps, () => undefined);
    void bot.start("123456");
    await flush();
    await connect(h.sockets[0]);
    h.sockets[0].receive({ channel: "/service/status", data: { status: "LOCKED" } });
    expect(bot.status).toMatchObject({ state: "error", code: "locked" });

    const h2 = harness();
    const bot2 = new KahootBot("Bot", h2.deps, () => undefined);
    void bot2.start("123456");
    await flush();
    await connect(h2.sockets[0]);
    h2.advance(800);
    h2.sockets[0].receive({ channel: "/service/player", data: { id: 53, content: "{}" } });
    expect(bot2.status).toMatchObject({ state: "error", code: "two-step" });

    const h3 = harness();
    const bot3 = new KahootBot("Bot", h3.deps, () => undefined);
    void bot3.start("123456");
    await flush();
    h3.sockets[0].open();
    h3.advance(20_000);
    expect(bot3.status).toMatchObject({ state: "error", code: "timeout" });
    expect(h3.sockets[0].closed).toBe(true);

    const h4 = harness();
    const bot4 = new KahootBot("Bot", h4.deps, () => undefined);
    void bot4.start("123456");
    await flush();
    await connect(h4.sockets[0]);
    h4.advance(800);
    h4.sockets[0].receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "1" } });
    expect(bot4.status.state).toBe("joined");
    h4.sockets[0].readyState = 3;
    h4.sockets[0].onclose?.();
    expect(bot4.status.state).toBe("reconnecting");

    // Kahoot's own end message (id 10 without kick code) stays "ended"; a socket error after joining is a lost connection.
    const h5 = harness();
    const bot5 = new KahootBot("Bot", h5.deps, () => undefined);
    void bot5.start("123456");
    await flush();
    await connect(h5.sockets[0]);
    h5.advance(800);
    h5.sockets[0].receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "1" } });
    h5.sockets[0].receive({ channel: "/service/player", data: { id: 10, content: JSON.stringify({ kickCode: false }) } });
    expect(bot5.status.state).toBe("ended");

    const h6 = harness();
    const bot6 = new KahootBot("Bot", h6.deps, () => undefined);
    void bot6.start("123456");
    await flush();
    await connect(h6.sockets[0]);
    h6.advance(800);
    h6.sockets[0].receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "1" } });
    h6.sockets[0].onerror?.();
    expect(bot6.status.state).toBe("reconnecting");
    expect(h6.sockets[0].closed).toBe(true);
  });

  it("bricht bei abgelehntem /meta/connect oder advice none/handshake sofort ab", async () => {
    const h = harness();
    const bot = new KahootBot("Bot", h.deps, () => undefined);
    void bot.start("123456");
    await flush();
    const ws = h.sockets[0];
    ws.open();
    ws.receive({ channel: "/meta/handshake", successful: true, clientId: "cid-1" });
    ws.receive({ channel: "/meta/connect", successful: false });
    expect(bot.status).toMatchObject({ state: "error", code: "websocket" });
    expect(ws.closed).toBe(true);
    expect(h.timers).toHaveLength(0);

    for (const advice of ["none", "handshake"]) {
      const h2 = harness();
      const bot2 = new KahootBot("Bot", h2.deps, () => undefined);
      void bot2.start("123456");
      await flush();
      const ws2 = h2.sockets[0];
      ws2.open();
      ws2.receive({ channel: "/meta/handshake", successful: true, clientId: "cid-1" });
      ws2.receive({ channel: "/meta/connect", successful: true, advice: { reconnect: advice } });
      expect(bot2.status).toMatchObject({ state: "error", code: "websocket" });
      expect(ws2.closed).toBe(true);
    }
  });

  it("übersetzt Reserve-Fehler und trennt sauber, auch während noch reserviert wird", async () => {
    const h = harness({ fetchSession: async () => { throw new BotError("not-found"); } });
    const bot = new KahootBot("Bot", h.deps, () => undefined);
    await bot.start("123456");
    expect(bot.status).toMatchObject({ state: "error", code: "not-found" });
    expect(h.sockets).toHaveLength(0);

    let release: (s: { token: string; challenge: string; namerator: boolean }) => void = () => undefined;
    const h2 = harness({ fetchSession: () => new Promise((r) => { release = r; }) });
    const bot2 = new KahootBot("Bot", h2.deps, () => undefined);
    void bot2.start("123456");
    bot2.stop();
    expect(bot2.status.state).toBe("left");
    release({ token: "dG9rZW4=", challenge: CHALLENGE, namerator: false });
    await flush();
    expect(h2.sockets).toHaveLength(0);

    const h3 = harness();
    const bot3 = new KahootBot("Bot", h3.deps, () => undefined);
    void bot3.start("123456");
    await flush();
    await connect(h3.sockets[0]);
    h3.advance(800);
    h3.sockets[0].receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "1" } });
    bot3.stop();
    expect(bot3.status.state).toBe("left");
    expect(h3.sockets[0].closed).toBe(true);
    expect(h3.sockets[0].sent.some((m) => m.channel === "/meta/disconnect")).toBe(true);
  });

  it("fetchKahootSession nutzt den Worker und ordnet Fehler zu", async () => {
    const calls: string[] = [];
    const ok = (async (url: string) => { calls.push(url); return new Response(JSON.stringify({ ok: true, token: "dG9rZW4=", challenge: "x", namerator: true })); }) as unknown as typeof fetch;
    expect(await fetchKahootSession("123456", ok, "https://cloud.example")).toEqual({ token: "dG9rZW4=", challenge: "x", namerator: true });
    expect(calls[0]).toBe("https://cloud.example/api/kahoot/session?pin=123456");
    await expect(fetchKahootSession("abc", ok, "https://cloud.example")).rejects.toMatchObject({ code: "invalid-pin" });
    await expect(fetchKahootSession("123456", ok, null)).rejects.toMatchObject({ code: "service" });
    const notFound = (async () => new Response(JSON.stringify({ ok: false, error: "not-found" }), { status: 404 })) as unknown as typeof fetch;
    await expect(fetchKahootSession("123456", notFound, "https://cloud.example")).rejects.toMatchObject({ code: "not-found" });
    const broken = (async () => new Response("kaputt", { status: 502 })) as unknown as typeof fetch;
    await expect(fetchKahootSession("123456", broken, "https://cloud.example")).rejects.toMatchObject({ code: "service" });
    const offline = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    await expect(fetchKahootSession("123456", offline, "https://cloud.example")).rejects.toMatchObject({ code: "service" });
    const limited = (async () => new Response(JSON.stringify({ ok: false, error: "rate-limited" }), { status: 429 })) as unknown as typeof fetch;
    await expect(fetchKahootSession("123456", limited, "https://cloud.example")).rejects.toMatchObject({ code: "rate-limited" });
  });

  it("verbindet die Bots direkt mit kahoot.it (nicht über das Worker-Relay)", () => {
    expect(kahootSocketUrl("123456", "a b")).toBe("wss://kahoot.it/cometd/123456/a%20b");
    expect(browserBotDeps().socketUrl("123456", "tok")).toBe("wss://kahoot.it/cometd/123456/tok");
  });

  it("baut die Relay-Adresse für den Worker (wss aus https, Pfadpräfix bleibt)", () => {
    expect(botSocketUrl("https://cloud.example", "123456", "a b")).toBe("wss://cloud.example/api/kahoot/ws?pin=123456&token=a%20b");
    expect(botSocketUrl("http://127.0.0.1:8787", "123456", "tok")).toBe("ws://127.0.0.1:8787/api/kahoot/ws?pin=123456&token=tok");
    expect(botSocketUrl("https://cloud.example/prefix/", "123456", "tok")).toBe("wss://cloud.example/prefix/api/kahoot/ws?pin=123456&token=tok");
    expect(botSocketUrl(null, "123456", "tok")).toBeNull();
    expect(botSocketUrl("ftp://cloud.example", "123456", "tok")).toBeNull();
  });
});

describe("Kahoot-Fragen und Farbwahl", () => {
  it("liest Quiz-, Umfrage-, Mehrfachauswahl-, Schieberegler-, Puzzle-, Text-, Skala- und Pin-Fragen", () => {
    expect(parseKahootQuestion({ questionIndex: 0, gameBlockType: "quiz", gameBlockLayout: "CLASSIC", quizQuestionAnswers: [4, 2] }))
      .toEqual({ kind: "choice", type: "quiz", index: 0, layout: "CLASSIC", choices: 4 });
    expect(parseKahootQuestion({ gameBlockIndex: 1, type: "quiz", quizQuestionAnswers: [4, 3] }))
      .toEqual({ kind: "choice", type: "quiz", index: 1, layout: "", choices: 3 });
    expect(parseKahootQuestion({ gameBlockIndex: 2, type: "quiz", layout: "TRUE_FALSE", numberOfChoices: 2 }))
      .toEqual({ kind: "choice", type: "quiz", index: 2, layout: "TRUE_FALSE", choices: 2 });
    expect(parseKahootQuestion({ gameBlockIndex: 3, type: "quiz", numberOfChoices: 2 }, [4, 4, 4, 4]))
      .toEqual({ kind: "choice", type: "quiz", index: 3, layout: "", choices: 2 });
    expect(parseKahootQuestion({ gameBlockIndex: 4, type: "quiz" }, [4, 4, 4, 4, 3]))
      .toEqual({ kind: "choice", type: "quiz", index: 4, layout: "", choices: 3 });
    expect(parseKahootQuestion({ gameBlockIndex: 5, type: "quiz", numberOfChoices: 9 }))
      .toEqual({ kind: "choice", type: "quiz", index: 5, layout: "", choices: 4 });
    expect(parseKahootQuestion({ gameBlockIndex: 6, type: "quiz" }))
      .toEqual({ kind: "choice", type: "quiz", index: 6, layout: "", choices: 4 });
    // Current fields win over the older spellings when both are present.
    expect(parseKahootQuestion({ gameBlockIndex: 7, questionIndex: 9, type: "quiz", gameBlockType: "open_ended", layout: "TRUE_FALSE", gameBlockLayout: "CLASSIC", numberOfChoices: 2 }))
      .toEqual({ kind: "choice", type: "quiz", index: 7, layout: "TRUE_FALSE", choices: 2 });
    // Single-choice polls use the same colored buttons.
    expect(parseKahootQuestion({ gameBlockIndex: 8, type: "survey", layout: "CLASSIC", numberOfChoices: 3 }))
      .toEqual({ kind: "choice", type: "survey", index: 8, layout: "CLASSIC", choices: 3 });
    // Multiple select: up to six choices, the answer is a list.
    expect(parseKahootQuestion({ gameBlockIndex: 9, type: "multiple_select_quiz", numberOfChoices: 6 }))
      .toEqual({ kind: "multi", type: "multiple_select_quiz", index: 9, choices: 6 });
    expect(parseKahootQuestion({ questionIndex: 10, gameBlockType: "multiple_select_poll", numberOfChoices: 4 }))
      .toEqual({ kind: "multi", type: "multiple_select_poll", index: 10, choices: 4 });
    // Jumble: the tile count comes from numberOfChoices (live packet) or the question list.
    expect(parseKahootQuestion({ gameBlockIndex: 11, type: "jumble", numberOfChoices: 4 }))
      .toEqual({ kind: "jumble", type: "jumble", index: 11, tiles: 4 });
    expect(parseKahootQuestion({ gameBlockIndex: 2, type: "jumble" }, [4, 4, 3]))
      .toEqual({ kind: "jumble", type: "jumble", index: 2, tiles: 3 });
    // Slider: live QuestionReady/QuestionStart packets carry minRange, maxRange and step.
    expect(parseKahootQuestion({ gameBlockIndex: 13, type: "slider", minRange: 102000, maxRange: 399000, step: 3000 }))
      .toEqual({ kind: "slider", type: "slider", index: 13, min: 102000, max: 399000, step: 3000 });
    expect(parseKahootQuestion({ gameBlockIndex: 14, gameBlockType: "slider", choiceRange: { start: 0, end: 10, step: 2 } }))
      .toEqual({ kind: "slider", type: "slider", index: 14, min: 0, max: 10, step: 2 });
    expect(parseKahootQuestion({ gameBlockIndex: 15, type: "slider" }))
      .toEqual({ kind: "slider", type: "slider", index: 15, min: 0, max: 100, step: 1 });
    // Open text, word cloud and brainstorm blocks: the answer is a short text.
    expect(parseKahootQuestion({ gameBlockIndex: 16, type: "open_ended" }))
      .toEqual({ kind: "text", type: "open_ended", index: 16, maxLength: 20 });
    expect(parseKahootQuestion({ questionIndex: 17, gameBlockType: "word_cloud" }))
      .toEqual({ kind: "text", type: "word_cloud", index: 17, maxLength: 20 });
    expect(parseKahootQuestion({ gameBlockIndex: 18, type: "brainstorming", numberOfAnswersAllowed: 3 }))
      .toEqual({ kind: "text", type: "brainstorming", index: 18, maxLength: 75 });
    // Scale (likert 1–5, custom start/end) and NPS (0–10): the answer is one whole number.
    expect(parseKahootQuestion({ gameBlockIndex: 19, type: "scale", start: 1, end: 5, scaleType: "likert" }))
      .toEqual({ kind: "scale", type: "scale", index: 19, min: 1, max: 5 });
    expect(parseKahootQuestion({ gameBlockIndex: 20, gameBlockType: "scale", scaleRange: { start: 2, end: 8, type: "custom" } }))
      .toEqual({ kind: "scale", type: "scale", index: 20, min: 2, max: 8 });
    expect(parseKahootQuestion({ gameBlockIndex: 21, type: "scale" }))
      .toEqual({ kind: "scale", type: "scale", index: 21, min: 1, max: 5 });
    expect(parseKahootQuestion({ gameBlockIndex: 22, type: "nps" }))
      .toEqual({ kind: "scale", type: "nps", index: 22, min: 0, max: 10 });
    // Pin blocks: the answer is a point on the image.
    expect(parseKahootQuestion({ gameBlockIndex: 23, type: "drop_pin" }))
      .toEqual({ kind: "pin", type: "drop_pin", index: 23 });
    expect(parseKahootQuestion({ questionIndex: 24, gameBlockType: "pin_it" }))
      .toEqual({ kind: "pin", type: "pin_it", index: 24 });
    // Content blocks and unknown types are not answered.
    expect(parseKahootQuestion({ questionIndex: 0, gameBlockType: "content" })).toBeNull();
    expect(parseKahootQuestion({ questionIndex: 0, type: "something_new" })).toBeNull();
    expect(parseKahootQuestion(null)).toBeNull();
    expect(parseKahootQuestion({})).toBeNull();
  });

  it("wählt automatisch zufällig und manuell die gewünschte Farbe, wenn es sie gibt", () => {
    const half = () => 0.5;
    expect(pickBotChoice({ mode: "auto", color: 0 }, 4, half)).toBe(2);
    expect(pickBotChoice({ mode: "auto", color: 3 }, 4, half)).toBe(2);
    expect(pickBotChoice({ mode: "manual", color: 0 }, 4, half)).toBe(0);
    expect(pickBotChoice({ mode: "manual", color: 3 }, 4, half)).toBe(3);
    expect(pickBotChoice({ mode: "manual", color: 3 }, 2, half)).toBe(1);
    expect(pickBotChoice({ mode: "manual", color: 2 }, 2, half)).toBe(1);
    expect(pickBotChoice({ mode: "auto", color: 0 }, 4, () => 0)).toBe(0);
    expect(pickBotChoice({ mode: "auto", color: 0 }, 4, () => 0.999)).toBe(3);
    expect(pickBotChoice({ mode: "auto", color: 0 }, 4, () => 1.5)).toBe(3);
  });

  it("rät gültige Schieberegler-Werte, Puzzle-Reihenfolgen, Mehrfachauswahl-Antworten, Skalen, Pins und Texte", () => {
    const half = () => 0.5;
    expect(pickSliderValue(102000, 399000, 3000, half)).toBe(252000);
    expect(pickSliderValue(102000, 399000, 3000, () => 0)).toBe(102000);
    expect(pickSliderValue(102000, 399000, 3000, () => 0.999)).toBe(399000);
    expect(pickSliderValue(0.1, 0.4, 0.1, half)).toBe(0.3);
    expect(pickSliderValue(5, 5, 1, half)).toBe(5);
    expect(pickSliderValue(0, 100, 0, half)).toBe(50);

    expect(pickJumbleOrder(4, half)).toEqual([0, 3, 1, 2]);
    expect(pickJumbleOrder(4, () => 0)).toEqual([1, 2, 3, 0]);
    expect(pickJumbleOrder(3, half).slice().sort()).toEqual([0, 1, 2]);
    expect(pickJumbleOrder(0, half)).toHaveLength(4);

    expect(pickMultiChoices(6, () => 0.25)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(pickMultiChoices(6, half)).toEqual([3]);
    expect(pickMultiChoices(4, () => 0.75)).toEqual([3]);
    expect(pickMultiChoices(4, () => 0.1)).toEqual([0, 1, 2, 3]);

    expect(pickScaleValue(1, 5, half)).toBe(3);
    expect(pickScaleValue(1, 5, () => 0)).toBe(1);
    expect(pickScaleValue(1, 5, () => 0.999)).toBe(5);
    expect(pickScaleValue(0, 10, half)).toBe(5);
    expect(pickScaleValue(5, 5, half)).toBe(5);

    expect(pickPinPoint(half)).toEqual({ x: 50, y: 50 });
    expect(pickPinPoint(() => 0)).toEqual({ x: 0, y: 0 });
    expect(pickPinPoint(() => 0.999)).toEqual({ x: 99.9, y: 99.9 });

    // Text guesses are never empty and always fit the limit of the question type.
    expect(pickTextAnswer(20, () => 0)).toBe("Ja");
    expect(pickTextAnswer(20, () => 0.999)).toBe("100");
    expect(pickTextAnswer(20, half)).toBe("Baum");
    expect(pickTextAnswer(1, half)).toBe("3");
    for (let r = 0; r < 1; r += 0.05) {
      const text = pickTextAnswer(20, () => r);
      expect(text.length).toBeGreaterThan(0);
      expect(text.length).toBeLessThanOrEqual(20);
      expect(text.trim()).toBe(text);
    }
  });
});

describe("KahootBot: Antworten", () => {
  async function joinedBot(over: Partial<BotDeps> = {}) {
    const h = harness(over);
    const states: BotStatus[] = [];
    const bot = new KahootBot("Bot 1", h.deps, (s) => states.push({ ...s }));
    void bot.start("123456");
    await flush();
    await connect(h.sockets[0]);
    h.advance(800);
    h.sockets[0].receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "player-1" } });
    const ws = h.sockets[0];
    const answers = () => ws.sent.filter((m) => m.channel === "/service/controller" && (m.data as { id?: number } | undefined)?.id === 45);
    const answerContent = (i: number) => JSON.parse(String((answers()[i].data as { content: string }).content));
    const player = (id: number, content: unknown) => ws.receive({ channel: "/service/player", data: { id, content: JSON.stringify(content) } });
    return { ...h, bot, states, ws, answers, answerContent, player };
  }

  it("beantwortet Quizfragen automatisch schnell mit einer zufälligen Farbe", async () => {
    const h = await joinedBot({ random: () => 0.5 });
    h.player(9, { quizQuestionAnswers: [4, 2] });
    h.player(1, { questionIndex: 0, gameBlockType: "quiz", gameBlockLayout: "CLASSIC", quizQuestionAnswers: [4, 2] });
    h.advance(5000);
    expect(h.answers()).toHaveLength(0); // only QuestionStart begins the question

    h.player(2, { questionIndex: 0, gameBlockType: "quiz", gameBlockLayout: "CLASSIC", quizQuestionAnswers: [4, 2], timeAvailable: 20000 });
    h.advance(374); // 250 ms base + 125 ms jitter from random() = 0.5
    expect(h.answers()).toHaveLength(0);
    h.advance(1);
    const sent = h.answers();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      channel: "/service/controller", clientId: "cid-1", ext: {},
      data: { gameid: "123456", host: "kahoot.it", id: 45, type: "message" },
    });
    expect(h.answerContent(0)).toEqual({ type: "quiz", choice: 2, questionIndex: 0 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "choice", color: 2 } });

    // The same question index again is not answered twice.
    h.player(2, { questionIndex: 0, gameBlockType: "quiz", gameBlockLayout: "CLASSIC" });
    h.advance(1000);
    expect(h.answers()).toHaveLength(1);

    // True/false: only two choices, so the random colour stays in range.
    h.player(2, { gameBlockIndex: 1, type: "quiz", layout: "TRUE_FALSE", numberOfChoices: 2 });
    h.advance(375);
    expect(h.answers()).toHaveLength(2);
    expect(h.answerContent(1)).toMatchObject({ choice: 1, questionIndex: 1, type: "quiz" });

    // Info/content blocks are not answered.
    h.player(2, { questionIndex: 2, gameBlockType: "content" });
    h.advance(1000);
    expect(h.answers()).toHaveLength(2);

    // A pending answer is dropped when the game ends before it is sent.
    h.player(2, { questionIndex: 3, gameBlockType: "quiz", numberOfChoices: 4 });
    h.player(10, { kickCode: false });
    h.advance(1000);
    expect(h.answers()).toHaveLength(2);
    expect(h.bot.status.state).toBe("ended");
  });

  it("folgt der manuellen Farbwahl, auch bei Änderung während des Spiels", async () => {
    let settings: AnswerSettings = { mode: "manual", color: 0 };
    const h = await joinedBot({ random: () => 0.5, answer: () => settings });
    const q = (index: number) => ({ questionIndex: index, gameBlockType: "quiz", gameBlockLayout: "CLASSIC", numberOfChoices: 4 });

    h.player(2, q(0));
    h.advance(375);
    expect(h.answerContent(0)).toMatchObject({ choice: 0, questionIndex: 0 });

    settings = { mode: "manual", color: 3 };
    h.player(2, q(1));
    h.advance(375);
    expect(h.answerContent(1)).toMatchObject({ choice: 3, questionIndex: 1 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "choice", color: 3 } });

    // A colour change while the answer is waiting is used for that same question.
    h.player(2, q(2));
    settings = { mode: "manual", color: 2 };
    h.advance(375);
    expect(h.answerContent(2)).toMatchObject({ choice: 2, questionIndex: 2 });

    // True/false only has red and blue: yellow/green fall back to a random available colour.
    settings = { mode: "manual", color: 3 };
    h.player(2, { gameBlockIndex: 3, type: "quiz", layout: "TRUE_FALSE", numberOfChoices: 2 });
    h.advance(375);
    expect(h.answerContent(3)).toMatchObject({ choice: 1, questionIndex: 3 });

    // Auto mode ignores the stored colour.
    settings = { mode: "auto", color: 0 };
    h.player(2, q(4));
    h.advance(375);
    expect(h.answerContent(4)).toMatchObject({ choice: 2, questionIndex: 4 });
  });

  it("beantwortet Schieberegler, Puzzle, Mehrfachauswahl, Umfragen, Text-, Skala- und Pin-Fragen", async () => {
    const h = await joinedBot({ random: () => 0.5 });

    // Jumble: live QuestionStart packet (gameBlockIndex, type jumble, numberOfChoices).
    h.player(2, { gameBlockIndex: 1, totalGameBlockCount: 13, extensiveMode: false, type: "jumble", timeRemaining: 29996, timeAvailable: 30000, numberOfAnswersAllowed: 1, currentQuestionAnswerCount: 0, numberOfChoices: 4 });
    h.advance(374);
    expect(h.answers()).toHaveLength(0);
    h.advance(1);
    expect(h.answers()).toHaveLength(1);
    expect(h.answerContent(0)).toEqual({ type: "jumble", choice: [0, 3, 1, 2], questionIndex: 1 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "jumble", order: [0, 3, 1, 2] } });

    // Slider: QuestionReady carries the range, QuestionStart only repeats it.
    h.player(1, { gameBlockIndex: 5, type: "slider", unit: "km per sec", minRange: 102000, maxRange: 399000, step: 3000, questionIndex: 5, gameBlockType: "slider" });
    h.player(2, { gameBlockIndex: 5, type: "slider", minRange: 102000, maxRange: 399000, step: 3000 });
    h.advance(375);
    expect(h.answers()).toHaveLength(2);
    expect(h.answerContent(1)).toEqual({ type: "slider", choice: 252000, questionIndex: 5 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "slider", value: 252000 } });

    // Multiple select: list of indices; 0.5 picks none at first, so the fallback index goes out.
    h.player(2, { gameBlockIndex: 10, type: "multiple_select_quiz", numberOfChoices: 6 });
    h.advance(375);
    expect(h.answers()).toHaveLength(3);
    expect(h.answerContent(2)).toEqual({ type: "multiple_select_quiz", choice: [3], questionIndex: 10 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "multi", choices: [3] } });

    // Single-choice poll uses the colored buttons with its own type.
    h.player(2, { gameBlockIndex: 11, type: "survey", layout: "CLASSIC", numberOfChoices: 4 });
    h.advance(375);
    expect(h.answers()).toHaveLength(4);
    expect(h.answerContent(3)).toEqual({ type: "survey", choice: 2, questionIndex: 11 });

    // The same block index is not answered twice, even if the next packet has another type.
    h.player(2, { gameBlockIndex: 11, type: "quiz", numberOfChoices: 4 });
    h.advance(1000);
    expect(h.answers()).toHaveLength(4);

    // Open text, word cloud and brainstorm blocks: a short text answer that fits the limit.
    h.player(2, { gameBlockIndex: 12, type: "open_ended" });
    h.advance(375);
    expect(h.answers()).toHaveLength(5);
    expect(h.answerContent(4)).toEqual({ type: "open_ended", text: "Baum", questionIndex: 12 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "text", type: "open_ended", text: "Baum" } });

    h.player(2, { gameBlockIndex: 13, type: "word_cloud" });
    h.advance(375);
    expect(h.answerContent(5)).toEqual({ type: "word_cloud", text: "Baum", questionIndex: 13 });

    h.player(2, { gameBlockIndex: 14, type: "brainstorming", numberOfAnswersAllowed: 3 });
    h.advance(375);
    expect(h.answerContent(6)).toEqual({ type: "brainstorming", text: "Baum", questionIndex: 14 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "text", type: "brainstorming", text: "Baum" } });

    // Scale and NPS: one whole number inside the range.
    h.player(2, { gameBlockIndex: 15, type: "scale", start: 1, end: 5, scaleType: "likert" });
    h.advance(375);
    expect(h.answerContent(7)).toEqual({ type: "scale", choice: 3, questionIndex: 15 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "scale", type: "scale", value: 3 } });

    h.player(2, { gameBlockIndex: 16, type: "nps" });
    h.advance(375);
    expect(h.answerContent(8)).toEqual({ type: "nps", choice: 5, questionIndex: 16 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "scale", type: "nps", value: 5 } });

    // Pin blocks: a random point on the image (percent); pin_it also sends the list.
    h.player(2, { gameBlockIndex: 17, type: "pin_it" });
    h.advance(375);
    expect(h.answerContent(9)).toEqual({ type: "pin_it", pin: { x: 50, y: 50 }, choice: [50, 50], questionIndex: 17 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "pin", type: "pin_it", x: 50, y: 50 } });

    h.player(2, { gameBlockIndex: 18, type: "drop_pin" });
    h.advance(375);
    expect(h.answerContent(10)).toEqual({ type: "drop_pin", pin: { x: 50, y: 50 }, questionIndex: 18 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "pin", type: "drop_pin", x: 50, y: 50 } });
    expect(h.answers()).toHaveLength(11);

    // Info/content blocks stay unanswered.
    h.player(2, { gameBlockIndex: 19, type: "content" });
    h.advance(1000);
    expect(h.answers()).toHaveLength(11);
  });

  it("nutzt die Lösungen aus dem geladenen Quiz und meldet die Spiel-ID", async () => {
    const quiz = parseKahootQuiz({
      uuid: "q-1", title: "Quiz", questions: [
        { type: "quiz", layout: "CLASSIC", question: "Q0", choices: [{ answer: "a", correct: false }, { answer: "b", correct: false }, { answer: "c", correct: true }, { answer: "d", correct: false }] },
        { type: "quiz", layout: "TRUE_FALSE", question: "Q1", choices: [{ answer: "True", correct: false }, { answer: "False", correct: true }] },
        { type: "open_ended", question: "Q2", choices: [{ answer: "Griechenland", correct: true }, { answer: "Hellas", correct: true }] },
        { type: "slider", question: "Q3", choiceRange: { start: 0, end: 100, step: 1, correct: 42 } },
        { type: "pin_it", question: "Q4", imageMetadata: { width: 100, height: 100 }, choiceShapes: [{ type: "polygon", points: [{ x: 40, y: 20 }, { x: 60, y: 20 }, { x: 60, y: 40 }, { x: 40, y: 40 }] }] },
        { type: "survey", question: "Q5", choices: [{ answer: "A", correct: true }, { answer: "B", correct: true }] },
        { type: "multiple_select_quiz", question: "Q6", choices: [{ answer: "a", correct: true }, { answer: "b", correct: false }, { answer: "c", correct: true }] },
        { type: "quiz", layout: "CLASSIC", question: "Q7", choices: [{ answer: "a", correct: false }, { answer: "b", correct: false }, { answer: "c", correct: true }, { answer: "d", correct: false }] },
      ],
    });
    expect(quiz).not.toBeNull();
    const gameIds: string[] = [];
    let settings: AnswerSettings = { mode: "auto", color: 0 };
    const h = await joinedBot({ random: () => 0.2, answer: () => settings, quiz: () => quiz, onGameId: (id) => gameIds.push(id) });

    // Join info of the lobby (packet 17) and quiz start (packet 9) both name the live game.
    h.player(17, { gameApiId: "f6d11efb-974e-4663-aada-b2016e919d79" });
    h.player(9, { gameId: "f6d11efb-974e-4663-aada-b2016e919d79", quizQuestionAnswers: [4, 2] });
    expect(gameIds).toEqual(["f6d11efb-974e-4663-aada-b2016e919d79", "f6d11efb-974e-4663-aada-b2016e919d79"]);

    // Classic quiz: "c" is correct at index 2 -> colour 2 (a guess would have been colour 0).
    h.player(2, { gameBlockIndex: 0, type: "quiz", layout: "CLASSIC", numberOfChoices: 4 });
    h.advance(375);
    expect(h.answerContent(0)).toEqual({ type: "quiz", choice: 2, questionIndex: 0 });

    // True/false: False is correct (choice 1) -> the game expects the plain choice index 1, not the guessed 0.
    h.player(2, { gameBlockIndex: 1, type: "quiz", layout: "TRUE_FALSE", numberOfChoices: 2 });
    h.advance(375);
    expect(h.answerContent(1)).toEqual({ type: "quiz", choice: 1, questionIndex: 1 });

    // Open text, slider and pin_it use the known solutions.
    h.player(2, { gameBlockIndex: 2, type: "open_ended" });
    h.advance(375);
    expect(h.answerContent(2)).toEqual({ type: "open_ended", text: "Griechenland", questionIndex: 2 });

    h.player(2, { gameBlockIndex: 3, type: "slider", minRange: 0, maxRange: 100, step: 1 });
    h.advance(375);
    expect(h.answerContent(3)).toEqual({ type: "slider", choice: 42, questionIndex: 3 });

    h.player(2, { gameBlockIndex: 4, type: "pin_it" });
    h.advance(375);
    expect(h.answerContent(4)).toEqual({ type: "pin_it", pin: { x: 50, y: 30 }, choice: [50, 30], questionIndex: 4 });
    expect(h.bot.status).toEqual({ state: "joined", answer: { kind: "pin", type: "pin_it", x: 50, y: 30 } });

    // Polls have no solution and are still guessed.
    h.player(2, { gameBlockIndex: 5, type: "survey", numberOfChoices: 2 });
    h.advance(375);
    expect(h.answerContent(5)).toEqual({ type: "survey", choice: 0, questionIndex: 5 });

    // Multiple select: all correct choices instead of the guessed subset [0, 1, 2].
    h.player(2, { gameBlockIndex: 6, type: "multiple_select_quiz", numberOfChoices: 3 });
    h.advance(375);
    expect(h.answerContent(6)).toEqual({ type: "multiple_select_quiz", choice: [0, 2], questionIndex: 6 });

    // Manual colour still wins for coloured quiz questions.
    settings = { mode: "manual", color: 0 };
    h.player(2, { gameBlockIndex: 7, type: "quiz", layout: "CLASSIC", numberOfChoices: 4 });
    h.advance(375);
    expect(h.answerContent(7)).toEqual({ type: "quiz", choice: 0, questionIndex: 7 });
    expect(h.answers()).toHaveLength(8);
  });

  it("sendet keine Antwort mehr, wenn der Bot vorher getrennt wird", async () => {
    const h = await joinedBot({ random: () => 0.5 });
    h.player(2, { questionIndex: 0, gameBlockType: "quiz", numberOfChoices: 4 });
    h.bot.stop();
    h.advance(1000);
    expect(h.answers()).toHaveLength(0);
    expect(h.bot.status.state).toBe("left");
    expect(h.timers).toHaveLength(0);
  });
});

describe("KahootBot: Automatisches Neuverbinden und Erneut versuchen", () => {
  const expectedToken = () => combineSessionToken(Buffer.from("0123456789abcdef0123456789abcdef").toString("base64"), CHALLENGE);
  async function joinBot(over: Partial<BotDeps> = {}) {
    const h = harness(over);
    const states: BotStatus[] = [];
    const bot = new KahootBot("Bot 1", h.deps, (s) => states.push({ ...s }));
    void bot.start("123456");
    await flush();
    await connect(h.sockets[0]);
    h.advance(800);
    h.sockets[0].receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "player-9" } });
    expect(bot.status.state).toBe("joined");
    return { ...h, bot, states };
  }

  it("verbindet sich nach einem Abbruch automatisch neu, gibt den alten Controller frei und meldet sich mit relogin an", async () => {
    const cleanupCalls: unknown[][] = [];
    const h = await joinBot({ disconnectSession: async (...args) => { cleanupCalls.push(args); } });
    const old = h.sockets[0];
    expect(h.bot.retry()).toBe(false);

    old.readyState = 3;
    old.onclose?.();
    expect(h.bot.status.state).toBe("reconnecting");
    expect(h.timers).toHaveLength(1);

    h.advance(1000);
    await flush();
    expect(cleanupCalls).toEqual([["123456", expectedToken(), "player-9", "cid-1"]]);
    expect(h.sockets).toHaveLength(2);
    const ws2 = h.sockets[1];
    expect(ws2.url).toBe(old.url);

    await connect(ws2);
    h.advance(800);
    const relogin = ws2.sent.find((m) => m.channel === "/service/controller")!;
    expect(relogin).toMatchObject({ clientId: "cid-1", data: { gameid: "123456", host: "kahoot.it", type: "relogin", cid: "player-9", content: "{}" }, ext: {} });
    expect("name" in (relogin.data as Record<string, unknown>)).toBe(false);
    expect(h.bot.status.state).toBe("reconnecting");

    ws2.receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "player-9" } });
    expect(h.bot.status.state).toBe("joined");
    expect(ws2.last()).toMatchObject({ channel: "/service/controller", data: { id: 16, type: "message", gameid: "123456" } });

    // After reconnecting the current question can be answered again (its index was reset).
    ws2.receive({ channel: "/service/player", data: { id: 2, content: JSON.stringify({ questionIndex: 0, gameBlockType: "quiz", numberOfChoices: 4 }) } });
    h.advance(250);
    expect(ws2.sent.some((m) => (m.data as { id?: number } | undefined)?.id === 45)).toBe(true);
  });

  it("räumt nach einem fehlgeschlagenen disconnect_session mit der alten Comet-Sitzung weiter auf und verbindet sich dann", async () => {
    const cleanupCalls: unknown[][] = [];
    let failed = false;
    const h = await joinBot({
      disconnectSession: async (...args) => {
        cleanupCalls.push(args);
        if (!failed) { failed = true; throw new Error("cleanup failed"); }
      },
    });
    const old = h.sockets[0];
    old.readyState = 3;
    old.onclose?.();
    expect(h.bot.status.state).toBe("reconnecting");

    // First attempt: cleanup fails, the bot still tries relogin on a fresh socket (best effort).
    h.advance(1000);
    await flush();
    expect(cleanupCalls).toEqual([["123456", expectedToken(), "player-9", "cid-1"]]);
    expect(h.sockets).toHaveLength(2);
    const ws2 = h.sockets[1];
    ws2.open();
    ws2.receive({ channel: "/meta/handshake", successful: true, clientId: "cid-2", ext: { timesync: { p: 1, tc: 1_000_000, ts: 1_000_040 } } });
    ws2.receive({ channel: "/meta/connect", successful: true, ext: { ack: 1 }, advice: { reconnect: "retry" } });
    h.advance(800);
    expect(ws2.sent.find((m) => m.channel === "/service/controller")).toMatchObject({ data: { type: "relogin", cid: "player-9" } });
    // Kahoot rejects the relogin while the old controller is still registered (RESTART).
    ws2.receive({ channel: "/service/controller", data: { type: "loginResponse", error: "RESTART", description: "restart" } });
    expect(ws2.closed).toBe(true);
    expect(h.bot.status.state).toBe("reconnecting");

    // Second attempt: cleanup uses the OLD comet session (cid-1), not the handshake id of the failed attempt (cid-2).
    h.advance(2000);
    await flush();
    expect(cleanupCalls).toHaveLength(2);
    expect(cleanupCalls[1]).toEqual(["123456", expectedToken(), "player-9", "cid-1"]);
    expect(h.sockets).toHaveLength(3);
    const ws3 = h.sockets[2];
    ws3.open();
    ws3.receive({ channel: "/meta/handshake", successful: true, clientId: "cid-3", ext: { timesync: { p: 1, tc: 1_000_000, ts: 1_000_000 } } });
    ws3.receive({ channel: "/meta/connect", successful: true, ext: { ack: 1 }, advice: { reconnect: "retry" } });
    h.advance(800);
    ws3.receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "player-9" } });
    expect(h.bot.status.state).toBe("joined");
  });

  it("versucht es mit wachsendem Abstand mehrfach, meldet danach 'getrennt' und lässt sich mit retry erneut starten", async () => {
    const h = await joinBot({ reconnectDelayMs: 1000, maxReconnectAttempts: 2 });
    const old = h.sockets[0];
    old.readyState = 3;
    old.onclose?.();
    expect(h.bot.status.state).toBe("reconnecting");

    h.advance(1000);
    await flush();
    expect(h.sockets).toHaveLength(2);
    expect(h.timers).toHaveLength(1); // join timeout of the attempt
    h.sockets[1].readyState = 3;
    h.sockets[1].onclose?.();
    expect(h.bot.status.state).toBe("reconnecting");

    h.advance(2000); // doubled delay
    await flush();
    expect(h.sockets).toHaveLength(3);
    h.sockets[2].onerror?.();
    expect(h.bot.status).toEqual({ state: "disconnected" });
    expect(h.timers).toHaveLength(0);

    expect(h.bot.retry()).toBe(true);
    expect(h.bot.status.state).toBe("connecting");
    await flush();
    expect(h.sockets).toHaveLength(4);
    const ws4 = h.sockets[3];
    await connect(ws4);
    h.advance(800);
    expect(ws4.sent.find((m) => m.channel === "/service/controller")).toMatchObject({ data: { type: "login", name: "Bot 1", content: "{}" } });
    ws4.receive({ channel: "/service/controller", data: { type: "loginResponse", cid: "player-10" } });
    expect(h.bot.status.state).toBe("joined");
    h.bot.stop();
    expect(h.bot.retry()).toBe(false);
  });

  it("beendet das Warten auf die Neuverbindung, wenn der Nutzer trennt", async () => {
    const h = await joinBot();
    h.sockets[0].readyState = 3;
    h.sockets[0].onclose?.();
    expect(h.bot.status.state).toBe("reconnecting");
    h.bot.stop();
    expect(h.bot.status.state).toBe("left");
    expect(h.timers).toHaveLength(0);
    h.advance(5000);
    await flush();
    expect(h.sockets).toHaveLength(1);
  });
});

describe("Worker: /api/kahoot/session", () => {
  const url = (q: string) => new URL(`https://worker.example/api/kahoot/session${q}`);
  const get = (q: string, origin?: string) => new Request(url(q), { headers: origin ? { Origin: origin } : {} });

  it("holt Token und Challenge von kahoot.it und gibt sie mit CORS zurück", async () => {
    const calls: { url: string; headers: Headers }[] = [];
    const f = (async (u: string, init?: RequestInit) => {
      calls.push({ url: u, headers: new Headers(init?.headers) });
      return new Response(JSON.stringify({ challenge: CHALLENGE, namerator: true }), { headers: { "x-kahoot-session-token": "dG9rZW4=" } });
    }) as unknown as typeof fetch;
    const res = await handleKahoot(get("?pin=123456", "https://site.example"), { ALLOWED_ORIGINS: "*" }, url("?pin=123456"), f);
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(await res.json()).toEqual({ ok: true, pin: "123456", token: "dG9rZW4=", challenge: CHALLENGE, namerator: true });
    expect(calls[0].url).toMatch(/^https:\/\/kahoot\.it\/reserve\/session\/123456\/\?\d+$/);
    expect(calls[0].headers.get("Origin")).toBe("https://kahoot.it");
    expect(calls[0].headers.get("Referer")).toBe("https://kahoot.it/");
  });

  it("lehnt schlechte Anfragen ab und meldet Kahoot-Fehler", async () => {
    const never = (async () => { throw new Error("darf nicht aufgerufen werden"); }) as unknown as typeof fetch;
    expect((await handleKahoot(get("?pin=abc"), { ALLOWED_ORIGINS: "*" }, url("?pin=abc"), never)).status).toBe(400);
    expect((await handleKahoot(get("?pin=12"), { ALLOWED_ORIGINS: "*" }, url("?pin=12"), never)).status).toBe(400);
    expect((await handleKahoot(new Request(url("?pin=123456"), { method: "POST" }), { ALLOWED_ORIGINS: "*" }, url("?pin=123456"), never)).status).toBe(405);
    expect((await handleKahoot(get("?pin=123456"), { ALLOWED_ORIGINS: "*" }, url("?pin=123456"), (async () => new Response("Not found", { status: 404 })) as unknown as typeof fetch)).status).toBe(404);
    expect((await handleKahoot(get("?pin=123456"), { ALLOWED_ORIGINS: "*" }, url("?pin=123456"), (async () => new Response("{}", { status: 200 })) as unknown as typeof fetch)).status).toBe(502);
    expect((await handleKahoot(get("?pin=123456"), { ALLOWED_ORIGINS: "*" }, url("?pin=123456"), (async () => new Response("{}", { status: 200, headers: { "x-kahoot-session-token": "x" } })) as unknown as typeof fetch)).status).toBe(502);
    expect((await handleKahoot(get("?pin=123456"), { ALLOWED_ORIGINS: "*" }, url("?pin=123456"), (async () => new Response("", { status: 500 })) as unknown as typeof fetch)).status).toBe(502);
    expect((await handleKahoot(get("?pin=123456"), { ALLOWED_ORIGINS: "*" }, url("?pin=123456"), (async () => { throw new Error("timeout"); }) as unknown as typeof fetch)).status).toBe(502);
  });

  it("spiegelt nur erlaubte Ursprünge zurück", async () => {
    const f = (async () => new Response(JSON.stringify({ challenge: CHALLENGE }), { headers: { "x-kahoot-session-token": "t" } })) as unknown as typeof fetch;
    const ok = await handleKahoot(get("?pin=123456", "https://site.example"), { ALLOWED_ORIGINS: "https://site.example" }, url("?pin=123456"), f);
    expect(ok.headers.get("access-control-allow-origin")).toBe("https://site.example");
    const no = await handleKahoot(get("?pin=123456", "https://evil.example"), { ALLOWED_ORIGINS: "https://site.example" }, url("?pin=123456"), f);
    expect(no.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("begrenzt die Session-Anfragen pro IP (429 mit Retry-After)", async () => {
    const ok = (async () => new Response(JSON.stringify({ challenge: CHALLENGE }), { headers: { "x-kahoot-session-token": "dG9rZW4=" } })) as unknown as typeof fetch;
    const env = { ALLOWED_ORIGINS: "*" };
    const req = (ip: string) => new Request(url("?pin=123456"), { headers: { "cf-connecting-ip": ip } });
    for (let i = 0; i < 200; i++) {
      expect((await handleKahoot(req("203.0.113.5"), env, url("?pin=123456"), ok)).status).toBe(200);
    }
    let called = 0;
    const spy = (async () => { called++; return new Response("{}"); }) as unknown as typeof fetch;
    const blocked = await handleKahoot(req("203.0.113.5"), env, url("?pin=123456"), spy);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBe("60");
    expect(blocked.headers.get("access-control-allow-origin")).toBe("*");
    expect(await blocked.json()).toMatchObject({ ok: false, error: "rate-limited" });
    expect(called).toBe(0);
    expect((await handleKahoot(req("203.0.113.6"), env, url("?pin=123456"), ok)).status).toBe(200);

    // Session and relay share the same budget per IP, so a limited IP cannot open sockets either.
    const TOKEN = "85aa1bd52520b9f3c3d7fdc41f55113c";
    const wsUrl = new URL(`https://worker.example/api/kahoot/ws?pin=123456&token=${TOKEN}`);
    const wsReq = new Request(wsUrl, { headers: { Upgrade: "websocket", Origin: "https://worker.example", "cf-connecting-ip": "203.0.113.5" } });
    const wsBlocked = await handleKahootSocket(wsReq, env, wsUrl, spy);
    expect(wsBlocked.status).toBe(429);
    expect(await wsBlocked.json()).toMatchObject({ ok: false, error: "rate-limited" });
    expect(called).toBe(0);
  });

  it("zählt mit D1 atomar in kahoot_hits, wenn die Datenbank gebunden ist", async () => {
    const prepared: { sql: string; args: unknown[] }[] = [];
    const changes = [0, 1];
    let next = 0;
    const db = {
      prepare(sql: string) {
        const st = { sql, args: [] as unknown[], bind(...args: unknown[]) { st.args = args; return st; } };
        prepared.push(st);
        return st;
      },
      async batch(stmts: { sql: string }[]) {
        return stmts.map((s) => ({ meta: { changes: s.sql.startsWith("INSERT") ? (changes[next++] ?? 0) : 0 } }));
      },
    };
    const env = { ALLOWED_ORIGINS: "*", DB: db };
    const f = (async () => new Response(JSON.stringify({ challenge: CHALLENGE }), { headers: { "x-kahoot-session-token": "dG9rZW4=" } })) as unknown as typeof fetch;
    const req = () => new Request(url("?pin=123456"), { headers: { "cf-connecting-ip": "203.0.113.9" } });
    expect((await handleKahoot(req(), env, url("?pin=123456"), f)).status).toBe(429);
    expect((await handleKahoot(req(), env, url("?pin=123456"), f)).status).toBe(200);
    const inserts = prepared.filter((p) => p.sql.startsWith("INSERT INTO kahoot_hits"));
    expect(inserts).toHaveLength(2);
    expect(inserts[0].args[0]).toBe("203.0.113.9");
    expect(inserts[0].args[3]).toBe(200);
    expect(prepared.some((p) => p.sql.startsWith("CREATE TABLE IF NOT EXISTS kahoot_hits"))).toBe(true);
  });

  it("leitet /api/kahoot/ws und /api/kahoot/disconnect im Worker an die Kahoot-Handler weiter", async () => {
    const u = new URL("https://worker.example/api/kahoot/ws?pin=123456&token=85aa1bd52520b9f3c3d7fdc41f55113c");
    const res = await worker.fetch(new Request(u), {});
    expect(res.status).toBe(426);
    expect(await res.json()).toMatchObject({ ok: false, error: "upgrade-required" });
    const d = await worker.fetch(new Request("https://worker.example/api/kahoot/disconnect", { method: "GET", headers: { Origin: "https://worker.example" } }), {});
    expect(d.status).toBe(405);
    expect(await d.json()).toMatchObject({ ok: false, error: "method-not-allowed" });
  });
});

describe("Worker: /api/kahoot/quiz", () => {
  const GID = "f6d11efb-974e-4663-aada-b2016e919d79";
  const QID = "4a09d6af-5515-403b-9502-9fe6903234a8";
  const url = (q: string) => new URL(`https://worker.example/api/kahoot/quiz${q}`);
  const get = (q: string, ip: string, origin?: string) => new Request(url(q), { headers: { "cf-connecting-ip": ip, ...(origin ? { Origin: origin } : {}) } });
  const env = { ALLOWED_ORIGINS: "*" };

  it("meldet pending, solange das Spiel noch keine Antwort hat", async () => {
    const calls: string[] = [];
    const f = (async (u: string) => { calls.push(u); return new Response("[]", { status: 200 }); }) as unknown as typeof fetch;
    const q = `?gameId=${GID}`;
    const res = await handleKahootQuiz(get(q, "192.0.2.11", "https://site.example"), env, url(q), f);
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(await res.json()).toEqual({ ok: true, pending: true });
    // Only the game events are asked; the quiz endpoint stays untouched without a quiz id.
    expect(calls).toEqual([`https://apis.kahoot.it/gameplay-services/events/v1/game/${GID}/answers`]);
  });

  it("löst über die Spielereignisse die Quiz-ID auf und liefert das Quiz mit", async () => {
    const calls: { url: string; headers: Headers }[] = [];
    const f = (async (u: string, init?: RequestInit) => {
      calls.push({ url: u, headers: new Headers(init?.headers) });
      if (u.includes("/events/v1/game/")) return new Response(JSON.stringify([{ event: { type: "ANSWER" }, kahootId: QID }, { kahootId: "x" }]), { status: 200 });
      return new Response(JSON.stringify({ uuid: QID, title: "Orte", description: "D", questions: [{ type: "quiz", question: "Q", choices: [] }], extra: "drop" }), { status: 200 });
    }) as unknown as typeof fetch;
    const q = `?gameId=${GID}`;
    const res = await handleKahootQuiz(get(q, "192.0.2.12"), env, url(q), f);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, pending: false, quizId: QID, quiz: { uuid: QID, title: "Orte", description: "D", questions: [{ type: "quiz", question: "Q", choices: [] }] } });
    expect(calls[0].url).toBe(`https://apis.kahoot.it/gameplay-services/events/v1/game/${GID}/answers`);
    expect(calls[0].headers.get("origin")).toBe("https://play.kahoot.it");
    expect(calls[1].url).toBe(`https://play.kahoot.it/rest/kahoots/${QID}?checkValid=true`);
  });

  it("lehnt schlechte Anfragen ab und meldet Kahoot-Fehler", async () => {
    const never = (async () => { throw new Error("darf nicht aufgerufen werden"); }) as unknown as typeof fetch;
    expect((await handleKahootQuiz(get("?gameId=abc", "192.0.2.13"), env, url("?gameId=abc"), never)).status).toBe(400);
    expect((await handleKahootQuiz(get("", "192.0.2.13"), env, url(""), never)).status).toBe(400);
    const post = new Request(url(`?gameId=${GID}`), { method: "POST", headers: { "cf-connecting-ip": "192.0.2.13" } });
    expect((await handleKahootQuiz(post, env, url(`?gameId=${GID}`), never)).status).toBe(405);
    const pre = await handleKahootQuiz(new Request(url(`?gameId=${GID}`), { method: "OPTIONS", headers: { Origin: "https://worker.example" } }), env, url(`?gameId=${GID}`), never);
    expect(pre.status).toBe(204);
    expect(pre.headers.get("access-control-allow-origin")).toBe("*");
    const q = `?gameId=${GID}`;
    const answersFail = (async () => new Response("nein", { status: 500 })) as unknown as typeof fetch;
    expect((await handleKahootQuiz(get(q, "192.0.2.15"), env, url(q), answersFail)).status).toBe(502);
    const answersNoJson = (async () => new Response("kein json", { status: 200 })) as unknown as typeof fetch;
    expect((await handleKahootQuiz(get(q, "192.0.2.15"), env, url(q), answersNoJson)).status).toBe(502);
    const answersOffline = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    expect((await handleKahootQuiz(get(q, "192.0.2.15"), env, url(q), answersOffline)).status).toBe(502);
    const events = JSON.stringify([{ kahootId: QID }]);
    const quizFail = (async (u: string) => u.includes("/events/") ? new Response(events, { status: 200 }) : new Response("nein", { status: 404 })) as unknown as typeof fetch;
    expect((await handleKahootQuiz(get(q, "192.0.2.15"), env, url(q), quizFail)).status).toBe(502);
    const quizNoQuestions = (async (u: string) => u.includes("/events/") ? new Response(events, { status: 200 }) : new Response(JSON.stringify({ title: "kaputt" }), { status: 200 })) as unknown as typeof fetch;
    expect((await handleKahootQuiz(get(q, "192.0.2.15"), env, url(q), quizNoQuestions)).status).toBe(502);
    const quizOffline = (async (u: string) => { if (u.includes("/events/")) return new Response(events, { status: 200 }); throw new Error("offline"); }) as unknown as typeof fetch;
    expect((await handleKahootQuiz(get(q, "192.0.2.15"), env, url(q), quizOffline)).status).toBe(502);
  });

  it("wird im Worker an den Quiz-Handler weitergeleitet", async () => {
    const res = await worker.fetch(new Request("https://worker.example/api/kahoot/quiz?gameId=abc", { headers: { "cf-connecting-ip": "192.0.2.16" } }), {});
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ ok: false, error: "invalid-game" });
  });
});

describe("Worker: /api/kahoot/ws (WebSocket-Relay)", () => {
  const TOKEN = "85aa1bd52520b9f3c3d7fdc41f55113c";
  const url = (q: string) => new URL(`https://worker.example/api/kahoot/ws${q}`);
  // Default: the worker's own origin (hosted app). Pass origin: null to omit the header, a string to set it.
  const req = (q: string, opts: { method?: string; ip?: string; upgrade?: string | null; origin?: string | null } = {}) => {
    const headers: Record<string, string> = {};
    if (opts.upgrade !== null) headers.Upgrade = opts.upgrade ?? "websocket";
    if (opts.ip) headers["cf-connecting-ip"] = opts.ip;
    const origin = opts.origin === undefined ? "https://worker.example" : opts.origin;
    if (origin) headers.Origin = origin;
    return new Request(url(q), { headers, method: opts.method ?? "GET" });
  };

  // Minimal Workers-WebSocket stand-in: accepts listeners, records sends and lets tests fire events.
  class FakeWs {
    readyState = 1;
    accepted = false;
    closed = false;
    sent: unknown[] = [];
    private listeners = new Map<string, ((ev: { code?: number; reason?: string; data?: unknown }) => void)[]>();
    accept() { this.accepted = true; }
    addEventListener(type: string, fn: (ev: { code?: number; reason?: string; data?: unknown }) => void) {
      const list = this.listeners.get(type) ?? [];
      list.push(fn);
      this.listeners.set(type, list);
    }
    send(data: unknown) {
      if (this.readyState !== 1) throw new Error("closed");
      this.sent.push(data);
    }
    close(code?: number, reason?: string) {
      if (this.readyState === 3) return;
      this.readyState = 3;
      this.closed = true;
      this.emit("close", { code, reason });
    }
    emit(type: string, ev: { code?: number; reason?: string; data?: unknown } = {}) {
      for (const fn of [...(this.listeners.get(type) ?? [])]) fn(ev);
    }
  }

  // Node's Response rejects status 101, so the relay gets a small runtime shim in tests.
  const relayRuntime = () => {
    const pairs: { client: FakeWs; server: FakeWs }[] = [];
    const Pair = function () {
      const client = new FakeWs();
      const server = new FakeWs();
      pairs.push({ client, server });
      return [client, server];
    } as unknown as new () => unknown[];
    return { pairs, runtime: { WebSocketPair: Pair, upgradeResponse: (webSocket: FakeWs) => ({ status: 101, webSocket }) } };
  };

  it("reicht den Upgrade mit Kahoots Origin an kahoot.it weiter und pumpt alle Frames in beide Richtungen", async () => {
    const calls: { url: string; headers: Headers }[] = [];
    const upstreamWs = new FakeWs();
    const { pairs, runtime } = relayRuntime();
    const f = (async (u: string, init?: RequestInit) => {
      calls.push({ url: u, headers: new Headers(init?.headers) });
      return { status: 101, webSocket: upstreamWs };
    }) as unknown as typeof fetch;
    const q = `?pin=123456&token=${TOKEN}`;
    const res = await handleKahootSocket(req(q, { origin: "https://site.example", ip: "198.51.100.1" }), { ALLOWED_ORIGINS: "https://site.example" }, url(q), f, runtime);
    expect(res).toEqual({ status: 101, webSocket: pairs[0].client });
    expect(upstreamWs.accepted).toBe(true);
    expect(pairs[0].server.accepted).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(`https://kahoot.it/cometd/123456/${TOKEN}`);
    expect(calls[0].headers.get("upgrade")).toBe("websocket");
    expect(calls[0].headers.get("origin")).toBe("https://kahoot.it");
    expect(calls[0].headers.get("origin")).not.toBe("https://site.example");
    expect(calls[0].headers.get("user-agent")).toContain("Mozilla/5.0");

    // Browser → Kahoot.
    pairs[0].server.emit("message", { data: "login-packet" });
    expect(upstreamWs.sent).toEqual(["login-packet"]);
    // Kahoot → browser: a whole burst (loginResponse and several Bayeux acks) must arrive frame by frame.
    upstreamWs.emit("message", { data: "loginResponse" });
    upstreamWs.emit("message", { data: "ack-3" });
    upstreamWs.emit("message", { data: "ack-4" });
    expect(pairs[0].server.sent).toEqual(["loginResponse", "ack-3", "ack-4"]);
    // Closing one side closes the other.
    pairs[0].server.close(1000, "bye");
    expect(upstreamWs.closed).toBe(true);
    expect(upstreamWs.readyState).toBe(3);
  });

  it("weist Anfragen ohne Upgrade, mit falscher PIN oder falschem Token ab", async () => {
    let called = 0;
    const f = (async () => { called++; return { status: 101, webSocket: {} }; }) as unknown as typeof fetch;
    const env = { ALLOWED_ORIGINS: "*" };
    const q = `?pin=123456&token=${TOKEN}`;
    expect((await handleKahootSocket(req(q, { upgrade: null, ip: "198.51.100.2" }), env, url(q), f)).status).toBe(426);
    expect((await handleKahootSocket(req(q, { method: "POST", ip: "198.51.100.2" }), env, url(q), f)).status).toBe(405);
    expect((await handleKahootSocket(req(`?pin=abc&token=${TOKEN}`, { ip: "198.51.100.2" }), env, url(`?pin=abc&token=${TOKEN}`), f)).status).toBe(400);
    const bad = `?pin=123456&token=${encodeURIComponent("abc/defgh")}`;
    expect((await handleKahootSocket(req(bad, { ip: "198.51.100.2" }), env, url(bad), f)).status).toBe(400);
    const missing = "?pin=123456";
    expect((await handleKahootSocket(req(missing, { ip: "198.51.100.2" }), env, url(missing), f)).status).toBe(400);
    expect(called).toBe(0);
  });

  it("beschränkt den Relay auf erlaubte Origins (auch bei ALLOWED_ORIGINS=*)", async () => {
    let called = 0;
    const f = (async () => { called++; return { status: 101, webSocket: new FakeWs() }; }) as unknown as typeof fetch;
    const q = `?pin=123456&token=${TOKEN}`;
    const { runtime } = relayRuntime();
    const call = (origin: string | null | undefined, env: { ALLOWED_ORIGINS?: string }, ip: string) => handleKahootSocket(req(q, { origin, ip }), env, url(q), f, runtime);
    // Own origin (hosted app), the GitHub Pages app and loopback for local development are always allowed.
    expect((await call(undefined, { ALLOWED_ORIGINS: "*" }, "198.51.100.10")).status).toBe(101);
    expect((await call("https://nilshenke-ops.github.io", { ALLOWED_ORIGINS: "*" }, "198.51.100.10")).status).toBe(101);
    expect((await call("http://localhost:5173", { ALLOWED_ORIGINS: "*" }, "198.51.100.10")).status).toBe(101);
    expect((await call("http://127.0.0.1:3000", { ALLOWED_ORIGINS: "*" }, "198.51.100.10")).status).toBe(101);
    // Foreign sites are rejected, even when the wildcard opens the HTTP API.
    const denied: [string | null, { ALLOWED_ORIGINS: string }][] = [
      ["https://evil.example", { ALLOWED_ORIGINS: "*" }],
      ["https://evil.example", { ALLOWED_ORIGINS: "https://site.example" }],
      ["https://site.example", { ALLOWED_ORIGINS: "*" }],
      ["https://nilshenke-ops.github.io.evil.example", { ALLOWED_ORIGINS: "*" }],
      ["http://localhost.evil.example", { ALLOWED_ORIGINS: "*" }],
      ["https://worker.example.evil.example", { ALLOWED_ORIGINS: "*" }],
      ["null", { ALLOWED_ORIGINS: "*" }],
      [null, { ALLOWED_ORIGINS: "*" }],
    ];
    for (const [origin, env] of denied) {
      const res = await call(origin, env, "198.51.100.11");
      expect(res.status).toBe(403);
      expect(await res.json()).toMatchObject({ ok: false, error: "origin-not-allowed" });
    }
    expect(called).toBe(4);
    // Origins listed explicitly in ALLOWED_ORIGINS are allowed as well.
    expect((await call("https://site.example", { ALLOWED_ORIGINS: "https://other.example, https://site.example" }, "198.51.100.12")).status).toBe(101);
    expect(called).toBe(5);
  });

  it("meldet abgelehnte oder unerreichbare Upstreams als 502 und begrenzt pro IP", async () => {
    const env = { ALLOWED_ORIGINS: "*" };
    const q = `?pin=123456&token=${TOKEN}`;
    const rejected = (async () => new Response("no", { status: 403 })) as unknown as typeof fetch;
    const r1 = await handleKahootSocket(req(q, { ip: "198.51.100.3" }), env, url(q), rejected);
    expect(r1.status).toBe(502);
    expect(await r1.json()).toMatchObject({ ok: false, error: "upstream-rejected" });
    const broken = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    const r2 = await handleKahootSocket(req(q, { ip: "198.51.100.3" }), env, url(q), broken);
    expect(r2.status).toBe(502);
    expect(await r2.json()).toMatchObject({ ok: false, error: "upstream-unreachable" });

    const { runtime } = relayRuntime();
    const ok = (async () => ({ status: 101, webSocket: new FakeWs() })) as unknown as typeof fetch;
    for (let i = 0; i < 200; i++) {
      expect((await handleKahootSocket(req(q, { ip: "198.51.100.77" }), env, url(q), ok, runtime)).status).toBe(101);
    }
    let called = 0;
    const spy = (async () => { called++; return { status: 101, webSocket: new FakeWs() }; }) as unknown as typeof fetch;
    const blocked = await handleKahootSocket(req(q, { ip: "198.51.100.77" }), env, url(q), spy, runtime);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBe("60");
    expect(await blocked.json()).toMatchObject({ ok: false, error: "rate-limited" });
    expect(called).toBe(0);
    expect((await handleKahootSocket(req(q, { ip: "198.51.100.78" }), env, url(q), ok, runtime)).status).toBe(101);
  });
});

describe("Worker: /api/kahoot/disconnect", () => {
  const TOKEN = "85aa1bd52520b9f3c3d7fdc41f55113c";
  const url = () => new URL("https://worker.example/api/kahoot/disconnect");
  const post = (body: unknown, origin: string | null = "https://worker.example", ip = "198.51.100.50") => {
    const headers: Record<string, string> = { "Content-Type": "application/json", "cf-connecting-ip": ip };
    if (origin) headers.Origin = origin;
    return new Request(url(), { method: "POST", headers, body: JSON.stringify(body) });
  };

  it("leitet das Freigeben des alten Controllers an Kahoot weiter", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const f = (async (u: string, init?: RequestInit) => {
      calls.push({ url: u, init });
      return new Response("", { status: 202 });
    }) as unknown as typeof fetch;
    const res = await handleKahootDisconnect(post({ pin: "123456", token: TOKEN, cid: "player-9", cometSessionId: "comet-1" }), { ALLOWED_ORIGINS: "*" }, url(), f);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(`https://kahoot.it/cometd/123456/${TOKEN}/api/disconnect_session`);
    expect(calls[0].init?.method).toBe("POST");
    const headers = new Headers(calls[0].init?.headers);
    expect(headers.get("origin")).toBe("https://kahoot.it");
    expect(headers.get("content-type")).toContain("application/json");
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ cid: "player-9", gameId: "123456", cometSessionId: "comet-1" });
  });

  it("prüft Herkunft, Eingaben und Upstream-Fehler", async () => {
    let called = 0;
    const f = (async () => { called++; return new Response("", { status: 202 }); }) as unknown as typeof fetch;
    const env = { ALLOWED_ORIGINS: "*" };
    const good = { pin: "123456", token: TOKEN, cid: "c-1", cometSessionId: "s-1" };
    expect((await handleKahootDisconnect(post(good, "https://evil.example"), env, url(), f)).status).toBe(403);
    expect((await handleKahootDisconnect(post(good, null), env, url(), f)).status).toBe(403);
    expect((await handleKahootDisconnect(post({ ...good, pin: "abc" }), env, url(), f)).status).toBe(400);
    expect((await handleKahootDisconnect(post({ ...good, token: "x" }), env, url(), f)).status).toBe(400);
    expect((await handleKahootDisconnect(post({ ...good, cid: "" }), env, url(), f)).status).toBe(400);
    expect((await handleKahootDisconnect(post({ ...good, cometSessionId: "bad/id" }), env, url(), f)).status).toBe(400);
    expect((await handleKahootDisconnect(new Request(url(), { method: "GET", headers: { Origin: "https://worker.example" } }), env, url(), f)).status).toBe(405);
    expect(called).toBe(0);
    const bad = (async () => new Response("no", { status: 500 })) as unknown as typeof fetch;
    expect((await handleKahootDisconnect(post(good), env, url(), bad)).status).toBe(502);
    const broken = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    expect((await handleKahootDisconnect(post(good), env, url(), broken)).status).toBe(502);
  });

  it("erlaubt nur die App-Origins und beantwortet OPTIONS", async () => {
    const f = (async () => new Response("", { status: 202 })) as unknown as typeof fetch;
    const env = { ALLOWED_ORIGINS: "*" };
    const body = { pin: "123456", token: TOKEN, cid: "c-1", cometSessionId: "s-1" };
    expect((await handleKahootDisconnect(post(body, "https://nilshenke-ops.github.io"), env, url(), f)).status).toBe(200);
    expect((await handleKahootDisconnect(post(body, "http://localhost:5173"), env, url(), f)).status).toBe(200);
    expect((await handleKahootDisconnect(post(body, "https://evil.example"), env, url(), f)).status).toBe(403);
    const pre = await handleKahootDisconnect(new Request(url(), { method: "OPTIONS", headers: { Origin: "https://worker.example" } }), env, url(), f);
    expect(pre.status).toBe(204);
  });
});
