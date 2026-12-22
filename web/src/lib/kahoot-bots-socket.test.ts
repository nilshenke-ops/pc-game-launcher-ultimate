// Real WebSocket round trip of the Kahoot bots against a small test server that mimics the worker:
// HTTP session proxy → challenge solving → worker WebSocket relay (browser-like Origin) → CometD handshake →
// login → duplicate name → disconnect.
import { afterEach, describe, expect, it } from "vitest";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { WebSocket, WebSocketServer } from "ws";
import {
  KahootBot, botSocketUrl, fetchKahootSession, solveChallenge, type BotDeps, type BotSocket, type BotStatus,
} from "./kahoot-bots";

const MESSAGE = "KWWegtcjd7X3zvwL98druR5Vj58Om8OBSpDYO2px2MEMF6KW7JqhxeuSXyqqxWeYGiiRsSRTWgn67DcJBTGV08XJEBQjGWYeWJyR";
// Current challenge shape: offset is the expression after the first "=" up to ";" (no "var offset" needed).
const CHALLENGE = `var _c\u2003=\u2003(20 + ((61 + 3) + 22 + 86)); function decode(message) { return message; } decode.call(this, '${MESSAGE}');`;
const PLAIN_TOKEN = "85aa1bd52520b9f3c3d7fdc41f55113cc1c8fcfe830a3a01e382b8252dd9";
const HEADER = (() => {
  const key = solveChallenge(CHALLENGE);
  return Buffer.from([...PLAIN_TOKEN].map((c, i) => c.charCodeAt(0) ^ key.charCodeAt(i % key.length))).toString("base64");
})();

interface FakeServer { wss: WebSocketServer; port: number; logins: string[]; relogins: string[]; answers: { name: string; content: unknown }[]; close: () => Promise<void> }
const openServers: FakeServer[] = [];
afterEach(async () => { while (openServers.length) await openServers.pop()!.close(); });

async function startFakeKahoot(): Promise<FakeServer> {
  const logins: string[] = [];
  const relogins: string[] = [];
  const players = new Map<string, string>();
  const answers: { name: string; content: unknown }[] = [];
  const http: Server = createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    const u = new URL(req.url ?? "/", "http://127.0.0.1");
    if (u.pathname === "/api/kahoot/session" && u.searchParams.get("pin") === "123456") {
      res.end(JSON.stringify({ ok: true, token: HEADER, challenge: CHALLENGE, namerator: false }));
      return;
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ ok: false, error: "not-found" }));
  });
  const wss = new WebSocketServer({ noServer: true });
  http.on("upgrade", (req, socket, head) => {
    const u = new URL(req.url ?? "/", "http://127.0.0.1");
    // Like the worker relay: the browser connects to /api/kahoot/ws with its own Origin and the token from the challenge.
    if (u.pathname !== "/api/kahoot/ws" || u.searchParams.get("pin") !== "123456" || u.searchParams.get("token") !== PLAIN_TOKEN) { socket.destroy(); return; }
    if (!/^https:\/\/site\.example$/.test(req.headers.origin ?? "")) { socket.destroy(); return; }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws));
  });
  let seq = 0;
  wss.on("connection", (ws) => {
    const clientId = `client-${++seq}`;
    let answeredConnect = false;
    let playerName = "";
    ws.on("message", (raw) => {
      let packets: Record<string, unknown>[];
      try { packets = JSON.parse(String(raw)) as Record<string, unknown>[]; } catch { return; }
      for (const p of packets) {
        const ext = p.ext as { timesync?: { tc?: number } } | undefined;
        if (p.channel === "/meta/handshake") {
          ws.send(JSON.stringify([{ channel: "/meta/handshake", successful: true, clientId, version: "1.0", ext: { ack: true, timesync: { p: 1, tc: ext?.timesync?.tc ?? Date.now(), ts: Date.now() } } }]));
        } else if (p.channel === "/meta/connect") {
          // Answer only the first connect (advice timeout 0); later heartbeats stay open like a long-poll.
          if (!answeredConnect) {
            answeredConnect = true;
            ws.send(JSON.stringify([{ channel: "/meta/connect", successful: true, clientId, ext: { ack: 1, timesync: { tc: Date.now(), ts: Date.now() } }, advice: { reconnect: "retry" } }]));
          }
        } else if (p.channel === "/service/controller") {
          const data = p.data as { type?: string; name?: string; cid?: string; id?: number; content?: string } | undefined;
          if (data?.type === "login") {
            const name = String(data.name ?? "");
            if (data.content !== "{}") {
              // Like Kahoot: the login content of a guest is an empty JSON object.
              ws.send(JSON.stringify([{ channel: "/service/controller", successful: true, data: { type: "loginResponse", error: "USER_INPUT", description: "Invalid login content" } }]));
            } else if (logins.includes(name)) {
              ws.send(JSON.stringify([{ channel: "/service/controller", successful: true, data: { type: "loginResponse", error: "USER_INPUT", description: "Duplicate name" } }]));
            } else {
              logins.push(name);
              playerName = name;
              const cid = `player-${logins.length}`;
              players.set(cid, name);
              ws.send(JSON.stringify([{ channel: "/service/controller", successful: true, data: { type: "loginResponse", cid } }]));
              // Like Kahoot: the quiz starts right after the login and the first question begins.
              const player = (id: number, content: unknown) => ws.send(JSON.stringify([{ channel: "/service/player", data: { id, type: "message", gameid: "123456", content: JSON.stringify(content) } }]));
              // Field names of the current kahoot.it controller (type, layout, gameBlockIndex, numberOfChoices).
              player(9, { quizQuestionAnswers: [4] });
              player(1, { gameBlockIndex: 0, type: "quiz", layout: "CLASSIC", numberOfChoices: 4, quizQuestionAnswers: [4] });
              player(2, { gameBlockIndex: 0, type: "quiz", layout: "CLASSIC", numberOfChoices: 4, quizQuestionAnswers: [4], timeAvailable: 20000 });
            }
          } else if (data?.type === "relogin") {
            const cid = String(data.cid ?? "");
            const name = players.get(cid);
            if (!name) {
              ws.send(JSON.stringify([{ channel: "/service/controller", successful: true, data: { type: "loginResponse", error: "NONEXISTING_SESSION", description: "Player not found" } }]));
            } else {
              relogins.push(cid);
              playerName = name;
              ws.send(JSON.stringify([{ channel: "/service/controller", successful: true, data: { type: "loginResponse", cid } }]));
            }
          } else if (data?.id === 45) {
            answers.push({ name: playerName, content: JSON.parse(String(data.content ?? "{}")) });
          }
        }
      }
    });
  });
  await new Promise<void>((resolve) => http.listen(0, "127.0.0.1", resolve));
  const port = (http.address() as AddressInfo).port;
  const server: FakeServer = {
    wss, port, logins, relogins, answers,
    close: async () => {
      for (const c of wss.clients) c.terminate();
      await new Promise<void>((resolve) => wss.close(() => resolve()));
      await new Promise<void>((resolve) => http.close(() => resolve()));
    },
  };
  openServers.push(server);
  return server;
}

function deps(port: number): BotDeps {
  return {
    fetchSession: (pin) => fetchKahootSession(pin, fetch, `http://127.0.0.1:${port}`),
    socketUrl: (pin, token) => botSocketUrl(`http://127.0.0.1:${port}`, pin, token) as string,
    createSocket: (url) => new WebSocket(url, { origin: "https://site.example" }) as unknown as BotSocket,
    now: () => Date.now(),
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
    loginDelayMs: 60,
    joinTimeoutMs: 5000,
    reconnectDelayMs: 50,
    maxReconnectAttempts: 3,
    random: () => 0,
  };
}

async function waitFor(check: () => boolean, ms = 5000): Promise<void> {
  const until = Date.now() + ms;
  while (!check()) {
    if (Date.now() > until) throw new Error("waitFor: Zeit abgelaufen");
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
}

describe("Kahoot-Bots über echte WebSockets", () => {
  it("zwei Bots treten bei, ein doppelter Name wird abgelehnt, Trennen schließt die Verbindung", async () => {
    const srv = await startFakeKahoot();
    let s1: BotStatus = { state: "waiting" };
    let s2: BotStatus = { state: "waiting" };
    let dup: BotStatus = { state: "waiting" };
    const b1 = new KahootBot("Bot 1", deps(srv.port), (s) => { s1 = s; });
    const b2 = new KahootBot("Bot 2", deps(srv.port), (s) => { s2 = s; });
    void b1.start("123456");
    void b2.start("123456");
    await waitFor(() => s1.state === "joined" && s2.state === "joined");
    expect([...srv.logins].sort()).toEqual(["Bot 1", "Bot 2"]);
    expect(srv.wss.clients.size).toBe(2);

    const b3 = new KahootBot("Bot 1", deps(srv.port), (s) => { dup = s; });
    void b3.start("123456");
    await waitFor(() => dup.state === "error");
    expect(dup).toMatchObject({ state: "error", code: "duplicate-name", detail: "Duplicate name" });
    await waitFor(() => srv.wss.clients.size === 2);

    b1.stop();
    expect(s1.state).toBe("left");
    await waitFor(() => srv.wss.clients.size === 1);
    b2.stop();
    await waitFor(() => srv.wss.clients.size === 0);
  });

  it("beantwortet eine gestartete Quizfrage mit der gewählten Farbe", async () => {
    const srv = await startFakeKahoot();
    let s: BotStatus = { state: "waiting" };
    const d = deps(srv.port);
    d.answer = () => ({ mode: "manual", color: 3 });
    const bot = new KahootBot("Bot 1", d, (x) => { s = x; });
    void bot.start("123456");
    await waitFor(() => srv.answers.length === 1);
    expect(srv.answers[0]).toEqual({ name: "Bot 1", content: { type: "quiz", choice: 3, questionIndex: 0 } });
    expect(s).toMatchObject({ state: "joined", answer: { kind: "choice", color: 3 } });
    bot.stop();
    await waitFor(() => srv.wss.clients.size === 0);
  });

  it("verbindet sich nach einem Verbindungsabbruch automatisch neu und meldet sich mit relogin an", async () => {
    const srv = await startFakeKahoot();
    let s: BotStatus = { state: "waiting" };
    const states: BotStatus[] = [];
    const bot = new KahootBot("Bot 1", deps(srv.port), (x) => { s = x; states.push({ ...x }); });
    void bot.start("123456");
    await waitFor(() => s.state === "joined");
    expect(srv.logins).toEqual(["Bot 1"]);

    // Drop the connection from the server side (lost network connection).
    for (const c of srv.wss.clients) c.terminate();
    await waitFor(() => states.some((x) => x.state === "reconnecting"));
    await waitFor(() => srv.relogins.length === 1);
    await waitFor(() => s.state === "joined");
    expect(srv.logins).toEqual(["Bot 1"]); // relogin, not a second login with a duplicate name
    expect(srv.wss.clients.size).toBe(1);

    bot.stop();
    await waitFor(() => srv.wss.clients.size === 0);
  });

  it("ein unbekanntes Spiel meldet 'nicht gefunden'", async () => {
    const srv = await startFakeKahoot();
    let s: BotStatus = { state: "waiting" };
    const bot = new KahootBot("Bot", deps(srv.port), (x) => { s = x; });
    await bot.start("999999");
    expect(s).toMatchObject({ state: "error", code: "not-found" });
    expect(srv.wss.clients.size).toBe(0);
  });
});
