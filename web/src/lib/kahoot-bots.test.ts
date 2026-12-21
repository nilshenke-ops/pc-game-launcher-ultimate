// Kahoot bots: challenge/token decoding, the join state machine against a fake WebSocket, and the worker's session proxy.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS module of the worker
import { handleKahoot } from "../../../cloud-account-worker/src/kahoot.js";
import {
  BotError, KahootBot, MAX_BOTS, MAX_NAME, botNamesFromText, combineSessionToken, evalArithmetic, fetchKahootSession, numberedBotNames,
  parseBotCount, solveChallenge, type BotDeps, type BotSocket, type BotStatus,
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
    createSocket: (url) => { const s = new FakeSocket(url); sockets.push(s); return s; },
    now: () => clock,
    setTimeout: (fn, ms) => { const id = nextId++; timers.push({ id, fn, at: clock + ms }); return id; },
    clearTimeout: (id) => { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); },
    userAgent: "TestBrowser/1.0", screen: { width: 1920, height: 1080 }, loginDelayMs: 800, joinTimeoutMs: 20_000,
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
    expect(ws.url).toBe(`wss://kahoot.it/cometd/123456/${encodeURIComponent(combineSessionToken(Buffer.from("0123456789abcdef0123456789abcdef").toString("base64"), CHALLENGE))}`);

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
    const login = ws.sent.find((m) => m.channel === "/service/controller")!;
    expect(login).toMatchObject({ clientId: "cid-1", data: { gameid: "123456", host: "kahoot.it", name: "Bot 1", type: "login" }, ext: {} });
    expect(JSON.parse(String((login.data as { content: string }).content))).toEqual({ device: { userAgent: "TestBrowser/1.0", screen: { width: 1920, height: 1080 } } });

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
    expect(bot4.status.state).toBe("ended");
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
});
