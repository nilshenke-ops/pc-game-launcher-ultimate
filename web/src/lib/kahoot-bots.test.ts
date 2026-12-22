// Kahoot bots: challenge/token decoding, the join state machine against a fake WebSocket, and the worker's session proxy.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS modules of the worker
import { handleKahoot, handleKahootSocket } from "../../../cloud-account-worker/src/kahoot.js";
// @ts-expect-error plain JS entry of the worker
import worker from "../../../cloud-account-worker/src/index.js";
import {
  BotError, KahootBot, MAX_BOTS, MAX_NAME, botNamesFromText, botSocketUrl, combineSessionToken, duplicateBotName, evalArithmetic,
  fetchKahootSession, numberedBotNames, parseBotCount, parseKahootQuestion, pickBotChoice, solveChallenge,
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
    expect(bot4.status.state).toBe("disconnected");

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
    expect(bot6.status.state).toBe("disconnected");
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

  it("baut die Relay-Adresse für den Worker (wss aus https, Pfadpräfix bleibt)", () => {
    expect(botSocketUrl("https://cloud.example", "123456", "a b")).toBe("wss://cloud.example/api/kahoot/ws?pin=123456&token=a%20b");
    expect(botSocketUrl("http://127.0.0.1:8787", "123456", "tok")).toBe("ws://127.0.0.1:8787/api/kahoot/ws?pin=123456&token=tok");
    expect(botSocketUrl("https://cloud.example/prefix/", "123456", "tok")).toBe("wss://cloud.example/prefix/api/kahoot/ws?pin=123456&token=tok");
    expect(botSocketUrl(null, "123456", "tok")).toBeNull();
    expect(botSocketUrl("ftp://cloud.example", "123456", "tok")).toBeNull();
  });
});

describe("Kahoot-Fragen und Farbwahl", () => {
  it("liest Quizfragen in beiden Feld-Schreibweisen und lehnt andere Fragetypen ab", () => {
    expect(parseKahootQuestion({ questionIndex: 0, gameBlockType: "quiz", gameBlockLayout: "CLASSIC", quizQuestionAnswers: [4, 2] })).toEqual({ index: 0, layout: "CLASSIC", choices: 4 });
    expect(parseKahootQuestion({ gameBlockIndex: 1, type: "quiz", quizQuestionAnswers: [4, 3] })).toEqual({ index: 1, layout: "", choices: 3 });
    expect(parseKahootQuestion({ gameBlockIndex: 2, type: "quiz", layout: "TRUE_FALSE", numberOfChoices: 2 })).toEqual({ index: 2, layout: "TRUE_FALSE", choices: 2 });
    expect(parseKahootQuestion({ gameBlockIndex: 3, type: "quiz", numberOfChoices: 2 }, [4, 4, 4, 4])).toEqual({ index: 3, layout: "", choices: 2 });
    expect(parseKahootQuestion({ gameBlockIndex: 4, type: "quiz" }, [4, 4, 4, 4, 3])).toEqual({ index: 4, layout: "", choices: 3 });
    expect(parseKahootQuestion({ gameBlockIndex: 5, type: "quiz", numberOfChoices: 9 })).toEqual({ index: 5, layout: "", choices: 4 });
    expect(parseKahootQuestion({ gameBlockIndex: 6, type: "quiz" })).toEqual({ index: 6, layout: "", choices: 4 });
    // Current fields win over the older spellings when both are present.
    expect(parseKahootQuestion({ gameBlockIndex: 7, questionIndex: 9, type: "quiz", gameBlockType: "open_ended", layout: "TRUE_FALSE", gameBlockLayout: "CLASSIC", numberOfChoices: 2 }))
      .toEqual({ index: 7, layout: "TRUE_FALSE", choices: 2 });
    expect(parseKahootQuestion({ questionIndex: 0, gameBlockType: "open_ended" })).toBeNull();
    expect(parseKahootQuestion({ questionIndex: 0, gameBlockType: "multiple_select_quiz", numberOfChoices: 6 })).toBeNull();
    expect(parseKahootQuestion({ questionIndex: 0, gameBlockType: "jumble", numberOfChoices: 4 })).toBeNull();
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
    expect(h.bot.status).toEqual({ state: "joined", choice: 2 });

    // The same question index again is not answered twice.
    h.player(2, { questionIndex: 0, gameBlockType: "quiz", gameBlockLayout: "CLASSIC" });
    h.advance(1000);
    expect(h.answers()).toHaveLength(1);

    // True/false: only two choices, so the random colour stays in range.
    h.player(2, { gameBlockIndex: 1, type: "quiz", layout: "TRUE_FALSE", numberOfChoices: 2 });
    h.advance(375);
    expect(h.answers()).toHaveLength(2);
    expect(h.answerContent(1)).toMatchObject({ choice: 1, questionIndex: 1, type: "quiz" });

    // Other question types are not answered.
    h.player(2, { questionIndex: 2, gameBlockType: "open_ended" });
    h.player(2, { questionIndex: 2, gameBlockType: "multiple_select_quiz", numberOfChoices: 6 });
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
    expect(h.bot.status.choice).toBe(3);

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

  it("leitet /api/kahoot/ws im Worker an den Relay-Handler weiter", async () => {
    const u = new URL("https://worker.example/api/kahoot/ws?pin=123456&token=85aa1bd52520b9f3c3d7fdc41f55113c");
    const res = await worker.fetch(new Request(u), {});
    expect(res.status).toBe(426);
    expect(await res.json()).toMatchObject({ ok: false, error: "upgrade-required" });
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

  it("reicht den Upgrade mit Kahoots Origin an kahoot.it weiter und gibt die 101-Antwort zurück", async () => {
    const calls: { url: string; headers: Headers }[] = [];
    const upstream = { status: 101, webSocket: { marker: "upstream" } };
    const f = (async (u: string, init?: RequestInit) => {
      calls.push({ url: u, headers: new Headers(init?.headers) });
      return upstream;
    }) as unknown as typeof fetch;
    const q = `?pin=123456&token=${TOKEN}`;
    const res = await handleKahootSocket(req(q, { origin: "https://site.example", ip: "198.51.100.1" }), { ALLOWED_ORIGINS: "https://site.example" }, url(q), f);
    expect(res).toBe(upstream);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(`https://kahoot.it/cometd/123456/${TOKEN}`);
    expect(calls[0].headers.get("upgrade")).toBe("websocket");
    expect(calls[0].headers.get("origin")).toBe("https://kahoot.it");
    expect(calls[0].headers.get("origin")).not.toBe("https://site.example");
    expect(calls[0].headers.get("user-agent")).toContain("Mozilla/5.0");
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
    const upstream = { status: 101, webSocket: {} };
    const f = (async () => { called++; return upstream; }) as unknown as typeof fetch;
    const q = `?pin=123456&token=${TOKEN}`;
    const call = (origin: string | null | undefined, env: { ALLOWED_ORIGINS?: string }, ip: string) => handleKahootSocket(req(q, { origin, ip }), env, url(q), f);
    // Own origin (hosted app), the GitHub Pages app and loopback for local development are always allowed.
    expect(await call(undefined, { ALLOWED_ORIGINS: "*" }, "198.51.100.10")).toBe(upstream);
    expect(await call("https://nilshenke-ops.github.io", { ALLOWED_ORIGINS: "*" }, "198.51.100.10")).toBe(upstream);
    expect(await call("http://localhost:5173", { ALLOWED_ORIGINS: "*" }, "198.51.100.10")).toBe(upstream);
    expect(await call("http://127.0.0.1:3000", { ALLOWED_ORIGINS: "*" }, "198.51.100.10")).toBe(upstream);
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
    expect(await call("https://site.example", { ALLOWED_ORIGINS: "https://other.example, https://site.example" }, "198.51.100.12")).toBe(upstream);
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

    const upstream = { status: 101, webSocket: {} };
    const ok = (async () => upstream) as unknown as typeof fetch;
    for (let i = 0; i < 200; i++) {
      expect(await handleKahootSocket(req(q, { ip: "198.51.100.77" }), env, url(q), ok)).toBe(upstream);
    }
    let called = 0;
    const spy = (async () => { called++; return upstream; }) as unknown as typeof fetch;
    const blocked = await handleKahootSocket(req(q, { ip: "198.51.100.77" }), env, url(q), spy);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBe("60");
    expect(await blocked.json()).toMatchObject({ ok: false, error: "rate-limited" });
    expect(called).toBe(0);
    expect(await handleKahootSocket(req(q, { ip: "198.51.100.78" }), env, url(q), ok)).toBe(upstream);
  });
});
