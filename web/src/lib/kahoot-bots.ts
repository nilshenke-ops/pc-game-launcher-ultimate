// Kahoot bots: join a live game with several players at once. The browser reserves one session per bot and opens
// its WebSocket through our worker (cloud-account-worker/src/kahoot.js – the browser cannot read Kahoot's session
// header cross-origin, and the relay sends Kahoot's own Origin on the upgrade), solves the challenge Kahoot sends
// for the connection key and then speaks the CometD/Bayeux handshake over that relay. In the game the bots answer
// single-choice quiz questions (the colored buttons, including true/false): automatically with a random color, or
// with a color the user picks on the page.
import { cloudApi } from "./cloud-account";

export const MAX_BOTS = 50;
export const MAX_NAME = 15;
export const validPin = (pin: string) => /^\d{4,10}$/.test(pin);

/** Bot names: one per line or separated by commas/semicolons. Control characters are removed; Kahoot allows 15 characters. */
export function botNamesFromText(text: string): string[] {
  return text
    .split(/[\n,;]+/)
    .map((s) => s.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_NAME).trim())
    .filter(Boolean);
}

/** Number of bots from an input field: an integer from 1 to MAX_BOTS, or null. */
export function parseBotCount(raw: string): number | null {
  const s = raw.trim();
  if (!/^\d{1,3}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= MAX_BOTS ? n : null;
}

/** First name that appears twice (ignoring case), or null when all names are unique. */
export function duplicateBotName(names: string[]): string | null {
  const seen = new Set<string>();
  for (const n of names) {
    const key = n.trim().toLowerCase();
    if (seen.has(key)) return n;
    seen.add(key);
  }
  return null;
}

export type BotColor = 0 | 1 | 2 | 3;
export type AnswerMode = "auto" | "manual";
export interface AnswerSettings { mode: AnswerMode; color: BotColor }
export const DEFAULT_ANSWER: AnswerSettings = { mode: "auto", color: 0 };

export interface KahootQuestion { index: number; layout: string; choices: number }

/**
 * Reads the content of a QuestionReady/QuestionStart packet. Only single-choice quiz blocks are answered – the ones
 * with colored answer buttons, including true/false. Other blocks (text, puzzle, multiple select …) return null.
 * The current kahoot.it controller reads type, layout, gameBlockIndex and numberOfChoices; older spellings
 * (gameBlockType, gameBlockLayout, questionIndex) are still supported.
 */
export function parseKahootQuestion(raw: unknown, quizChoiceCounts?: number[] | null): KahootQuestion | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  if ((text(c.type) || text(c.gameBlockType)) !== "quiz") return null;
  const layout = (text(c.layout) || text(c.gameBlockLayout)).toUpperCase();
  const rawIndex = [c.gameBlockIndex, c.questionIndex, c.index].find((v): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0);
  const index = rawIndex === undefined ? 0 : Math.floor(rawIndex);
  const listed = (v: unknown) => (Array.isArray(v) && typeof v[index] === "number" ? Math.floor(v[index] as number) : 0);
  let choices = layout === "TRUE_FALSE" ? 2 : typeof c.numberOfChoices === "number" && Number.isFinite(c.numberOfChoices) ? Math.floor(c.numberOfChoices) : 0;
  if (choices < 1) choices = listed(c.quizQuestionAnswers) || listed(quizChoiceCounts) || 4;
  if (choices < 1) choices = 4;
  return { index, layout, choices: Math.min(4, choices) };
}

/** Color index (0 red, 1 blue, 2 yellow, 3 green) for one question: the chosen color in manual mode, else random. */
export function pickBotChoice(settings: AnswerSettings, choices: number, random: () => number): BotColor {
  const n = Math.max(1, Math.min(4, Math.floor(choices) || 1));
  if (settings.mode === "manual" && settings.color >= 0 && settings.color < n) return settings.color;
  return Math.min(n - 1, Math.max(0, Math.floor(random() * n))) as BotColor;
}

/** Numbered bot names: "Bot 1", "Bot 2", … The base is shortened so every name fits into 15 characters. */
export function numberedBotNames(base: string, count: number): string[] {
  const clean = base.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim() || "Bot";
  const n = Math.max(0, Math.min(MAX_BOTS, Math.floor(count) || 0));
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    const suffix = ` ${i}`;
    out.push(`${clean.slice(0, Math.max(1, MAX_NAME - suffix.length)).trimEnd()}${suffix}`);
  }
  return out;
}

/** Evaluates + - * / % with parentheses and unary signs, e.g. Kahoot's "((84*33)*28)+28*61". No eval. */
export function evalArithmetic(expr: string): number {
  const s = expr.replace(/\s+/g, "");
  let i = 0;
  const parseSum = (): number => {
    let v = parseProduct();
    while (s[i] === "+" || s[i] === "-") { const op = s[i++]; const r = parseProduct(); v = op === "+" ? v + r : v - r; }
    return v;
  };
  const parseProduct = (): number => {
    let v = parseUnary();
    while (s[i] === "*" || s[i] === "/" || s[i] === "%") { const op = s[i++]; const r = parseUnary(); v = op === "*" ? v * r : op === "/" ? v / r : v % r; }
    return v;
  };
  const parseUnary = (): number => {
    if (s[i] === "+") { i++; return parseUnary(); }
    if (s[i] === "-") { i++; return -parseUnary(); }
    if (s[i] === "(") { i++; const v = parseSum(); if (s[i++] !== ")") throw new Error("bad expression"); return v; }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error("bad expression");
    i += m[0].length;
    return Number(m[0]);
  };
  const v = parseSum();
  if (i !== s.length || !Number.isFinite(v)) throw new Error("bad expression");
  return v;
}

/**
 * Solves the challenge snippet from /reserve/session the same way the current kahoot.it controller does: the message
 * is the first single-quoted word string, the offset is the expression between the first "=" and the next ";".
 * The key is ((charCode * position + offset) % 77) + 48. Kahoot hides unicode spaces in the snippet.
 * Older snippets ("var offset = …; decode.call(this, '…')") are still supported as a fallback.
 */
export function solveChallenge(challenge: string): string {
  const ascii = challenge.replace(/[^\x20-\x7E]/g, " ");
  const message =
    /'(\d*[a-z]*[A-Z]*\w+)'/.exec(ascii)?.[1] ??
    /decode\.call\(\s*this\s*,\s*['"]([^'"]+)['"]\s*\)/.exec(ascii)?.[1];
  if (!message) throw new Error("challenge message not found");
  let offset: number | null = null;
  const eq = ascii.indexOf("=");
  if (eq >= 0) {
    const rest = ascii.slice(eq + 1);
    const semi = rest.indexOf(";");
    const expr = (semi >= 0 ? rest.slice(0, semi) : rest).trim();
    try { offset = evalArithmetic(expr); } catch { /* try the legacy form below */ }
  }
  if (offset === null) {
    const legacy = /(?:var\s+)?offset\s*=\s*([^;]+);/.exec(ascii)?.[1];
    if (!legacy) throw new Error("challenge offset not found");
    offset = evalArithmetic(legacy);
  }
  let out = "";
  for (let i = 0; i < message.length; i++) out += String.fromCharCode(((message.charCodeAt(i) * i + offset) % 77) + 48);
  return out;
}

/** Connection token for wss://kahoot.it/cometd/<pin>/<token>: base64-decoded session token XOR challenge key (cyclic). */
export function combineSessionToken(headerB64: string, challenge: string): string {
  const key = solveChallenge(challenge);
  if (!key) throw new Error("empty challenge key");
  const raw = atob(headerB64);
  let out = "";
  for (let i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  return out;
}

export interface KahootSession { token: string; challenge: string; namerator: boolean }
export type SessionErrorCode = "service" | "not-found" | "invalid-pin" | "rate-limited";
export type BotErrorCode = SessionErrorCode | "timeout" | "websocket" | "duplicate-name" | "join-rejected" | "locked" | "two-step" | "unknown";

export class BotError extends Error {
  constructor(public readonly code: SessionErrorCode, message?: string) { super(message || code); this.name = "BotError"; }
}

/** Reserves a Kahoot session through the worker (the only call that cannot happen directly in the browser). */
export async function fetchKahootSession(pin: string, fetchImpl: typeof fetch = fetch, base: string | null = cloudApi()): Promise<KahootSession> {
  if (!validPin(pin)) throw new BotError("invalid-pin");
  if (!base) throw new BotError("service");
  let res: Response;
  try {
    res = await fetchImpl(`${base}/api/kahoot/session?pin=${encodeURIComponent(pin)}`, { headers: { Accept: "application/json" } });
  } catch {
    throw new BotError("service");
  }
  let data: { ok?: boolean; token?: string; challenge?: string; namerator?: boolean; error?: string } = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  if (res.status === 404 || data.error === "not-found") throw new BotError("not-found");
  if (res.status === 400 || data.error === "invalid-pin") throw new BotError("invalid-pin");
  if (res.status === 429 || data.error === "rate-limited") throw new BotError("rate-limited");
  if (!res.ok || data.ok !== true || typeof data.token !== "string" || typeof data.challenge !== "string") throw new BotError("service");
  return { token: data.token, challenge: data.challenge, namerator: !!data.namerator };
}

/** WebSocket address of the worker relay for one bot: <base>/api/kahoot/ws?pin=…&token=… (ws:// for an http base). */
export function botSocketUrl(base: string | null, pin: string, token: string): string | null {
  if (!base) return null;
  let u: URL;
  try { u = new URL(base); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  u.protocol = u.protocol === "http:" ? "ws:" : "wss:";
  u.pathname = `${u.pathname.replace(/\/+$/, "")}/api/kahoot/ws`;
  u.search = `?pin=${encodeURIComponent(pin)}&token=${encodeURIComponent(token)}`;
  u.hash = "";
  return u.toString();
}

export type BotState = "waiting" | "connecting" | "joining" | "joined" | "ended" | "kicked" | "disconnected" | "left" | "error";
export interface BotStatus { state: BotState; code?: BotErrorCode; detail?: string; choice?: BotColor }

export interface BotSocket {
  readyState: number;
  onopen: (() => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: (() => void) | null;
  onerror: (() => void) | null;
  send(data: string): void;
  close(): void;
}

export interface BotDeps {
  fetchSession: (pin: string) => Promise<KahootSession>;
  /** Browser: WebSocket address of the worker relay (see botSocketUrl). */
  socketUrl: (pin: string, token: string) => string;
  createSocket: (url: string) => BotSocket;
  now: () => number;
  setTimeout: (fn: () => void, ms: number) => unknown;
  clearTimeout: (id: unknown) => void;
  loginDelayMs: number;
  joinTimeoutMs: number;
  /** Supplies the current answer setting (auto/random or a fixed color); read at every question. Default: auto. */
  answer?: () => AnswerSettings;
  /** Random number in [0, 1); defaults to Math.random. */
  random?: () => number;
  /** Base delay after QuestionStart before the answer goes out (0–250 ms jitter is added). Default: 250 ms. */
  answerDelayMs?: number;
}

export function browserBotDeps(): BotDeps {
  return {
    fetchSession: (pin) => fetchKahootSession(pin),
    socketUrl: (pin, token) => {
      const url = botSocketUrl(cloudApi(), pin, token);
      if (!url) throw new Error("cloud service not configured");
      return url;
    },
    createSocket: (url) => new WebSocket(url) as unknown as BotSocket,
    now: () => Date.now(),
    setTimeout: (fn, ms) => window.setTimeout(fn, ms),
    clearTimeout: (id) => window.clearTimeout(id as number),
    loginDelayMs: 800,
    joinTimeoutMs: 20_000,
    answerDelayMs: 250,
  };
}

interface Packet {
  channel?: string;
  clientId?: string;
  successful?: boolean;
  ext?: { ack?: number; timesync?: { tc?: number; ts?: number; p?: number } };
  advice?: { reconnect?: string; timeout?: number };
  data?: { type?: string; id?: number; cid?: string; error?: unknown; description?: string; status?: string; content?: string };
}

const WS_OPEN = 1;
type Phase = "idle" | "reserving" | "opening" | "handshaking" | "connecting" | "login" | "joined" | "done";

/** One bot: reserve session → WebSocket → Bayeux handshake → login → stays in the game. */
export class KahootBot {
  status: BotStatus = { state: "waiting" };
  private ws: BotSocket | null = null;
  private phase: Phase = "idle";
  private stopped = false;
  private pin = "";
  private clientId = "";
  private msgId = 0;
  private ack = 0;
  private timesync = { l: 0, o: 0 };
  private loginTimer: unknown = null;
  private timeoutTimer: unknown = null;
  private namerator = false;
  private choiceCounts: number[] | null = null;
  private pendingReady: Record<string, unknown> | null = null;
  private lastQuestionIndex: number | null = null;
  private answerTimer: unknown = null;

  constructor(public readonly name: string, private readonly deps: BotDeps, private readonly onChange: (s: BotStatus) => void) {}

  private emit(state: BotState, extra?: { code?: BotErrorCode; detail?: string; choice?: BotColor }) {
    this.status = { state, ...extra };
    this.onChange(this.status);
  }

  async start(pin: string): Promise<void> {
    if (this.stopped || this.phase !== "idle") return;
    this.pin = pin;
    this.phase = "reserving";
    this.emit("connecting");
    let session: KahootSession;
    try {
      session = await this.deps.fetchSession(pin);
    } catch (e) {
      if (this.stopped) return;
      this.fail(e instanceof BotError ? e.code : "service", e instanceof Error ? e.message : undefined);
      return;
    }
    if (this.stopped) return;
    let token: string;
    try { token = combineSessionToken(session.token, session.challenge); } catch { this.fail("unknown"); return; }
    this.namerator = session.namerator;
    let ws: BotSocket;
    try { ws = this.deps.createSocket(this.deps.socketUrl(pin, token)); } catch { this.fail("websocket"); return; }
    this.ws = ws;
    this.phase = "opening";
    this.timeoutTimer = this.deps.setTimeout(() => {
      this.timeoutTimer = null;
      if (this.phase !== "joined") this.fail("timeout");
    }, this.deps.joinTimeoutMs);
    ws.onopen = () => { if (this.stopped || this.phase === "done" || this.ws !== ws) return; this.sendHandshake(); };
    ws.onmessage = (ev) => { if (this.stopped || this.phase === "done" || this.ws !== ws) return; this.onMessage(ev.data); };
    ws.onerror = () => {
      if (this.stopped || this.phase === "done" || this.ws !== ws) return;
      if (this.phase === "joined") this.finish("disconnected");
      else this.fail("websocket");
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ws = null;
      if (this.stopped || this.phase === "done") return;
      // Closed by Kahoot itself (game ended / kicked) the bot already finished in onPacket; any other close after
      // joining is a lost connection, not a finished game.
      if (this.phase === "joined") this.finish("disconnected");
      else this.fail("websocket");
    };
  }

  /** Disconnect because the user pressed "Alle trennen". */
  stop(): void {
    if (this.phase === "done") return;
    this.stopped = true;
    this.finish("left", undefined, true);
  }

  private clearTimers() {
    if (this.loginTimer !== null) { this.deps.clearTimeout(this.loginTimer); this.loginTimer = null; }
    if (this.timeoutTimer !== null) { this.deps.clearTimeout(this.timeoutTimer); this.timeoutTimer = null; }
    if (this.answerTimer !== null) { this.deps.clearTimeout(this.answerTimer); this.answerTimer = null; }
  }

  private finish(state: BotState, extra?: { code?: BotErrorCode; detail?: string }, disconnect = false) {
    if (this.phase === "done") return;
    this.phase = "done";
    this.clearTimers();
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      if (disconnect && ws.readyState === WS_OPEN) {
        try { ws.send(JSON.stringify([{ id: this.nextId(), channel: "/meta/disconnect", clientId: this.clientId }])); } catch { /* closing */ }
      }
      try { ws.close(); } catch { /* gone */ }
    }
    if (state === "error") this.emit("error", extra); else this.emit(state, extra);
  }

  private fail(code: BotErrorCode, detail?: string) { this.finish("error", { code, detail }); }

  private nextId() { return String(++this.msgId); }

  private send(messages: Record<string, unknown>[]) {
    const ws = this.ws;
    if (!ws || ws.readyState !== WS_OPEN) return;
    const framed = messages.map((m) => ({ id: this.nextId(), ...(this.clientId ? { clientId: this.clientId } : {}), ...m }));
    try { ws.send(JSON.stringify(framed)); } catch { /* socket closing */ }
  }

  private sendHandshake() {
    this.phase = "handshaking";
    this.send([{
      channel: "/meta/handshake",
      version: "1.0",
      minimumVersion: "1.0",
      supportedConnectionTypes: ["websocket", "long-polling", "callback-polling"],
      advice: { timeout: 60000, interval: 0 },
      ext: { ack: true, timesync: { l: 0, o: 0, tc: this.deps.now() } },
    }]);
  }

  private sendConnect(advice?: { timeout: number }) {
    const msg: Record<string, unknown> = {
      channel: "/meta/connect",
      connectionType: "websocket",
      ext: { ack: this.ack, timesync: { l: this.timesync.l, o: this.timesync.o, tc: this.deps.now() } },
    };
    if (advice) msg.advice = advice;
    this.send([msg]);
  }

  private sendLogin() {
    this.phase = "login";
    this.emit("joining");
    this.send([{
      channel: "/service/controller",
      data: {
        gameid: this.pin,
        host: "kahoot.it",
        name: this.name,
        type: "login",
        // Current controller: an empty JSON object (only optional fields would go in here).
        content: "{}",
      },
      ext: {},
    }]);
  }

  /** After login the controller asks for recovery data (id 16); a fresh guest sends just its namerator flag. */
  private sendInit() {
    this.send([{
      channel: "/service/controller",
      data: { id: 16, type: "message", gameid: this.pin, host: "kahoot.it", content: JSON.stringify({ usingNamerator: this.namerator }) },
      ext: {},
    }]);
  }

  private onMessage(data: unknown) {
    if (typeof data !== "string") return;
    let parsed: unknown;
    try { parsed = JSON.parse(data); } catch { return; }
    const list = Array.isArray(parsed) ? parsed : [parsed];
    for (const item of list) if (item && typeof item === "object") this.onPacket(item as Packet);
    if (this.phase === "done") return;
  }

  private onPacket(packet: Packet) {
    if (packet.channel === "/meta/handshake") {
      if (packet.successful === false || !packet.clientId) return this.fail("websocket");
      this.clientId = packet.clientId;
      const ts = packet.ext?.timesync;
      if (ts && typeof ts.tc === "number" && typeof ts.ts === "number") {
        const p = typeof ts.p === "number" ? ts.p : 0;
        const l = Math.round((this.deps.now() - ts.tc - p) / 2);
        this.timesync = { l, o: ts.ts - ts.tc - l };
      }
      this.phase = "connecting";
      this.sendConnect({ timeout: 0 });
      return;
    }

    if (packet.channel === "/meta/connect") {
      if (typeof packet.ext?.ack === "number") this.ack = packet.ext.ack;
      // A failed connect or an advice to stop/handshake again means this socket is finished.
      if (packet.successful === false) { this.fail("websocket"); return; }
      const reconnect = packet.advice?.reconnect;
      if (reconnect === "none" || reconnect === "handshake") { this.fail("websocket"); return; }
      this.sendConnect();
      if (this.phase === "connecting" && this.loginTimer === null) {
        this.loginTimer = this.deps.setTimeout(() => {
          this.loginTimer = null;
          if (this.phase === "connecting" && !this.stopped) this.sendLogin();
        }, this.deps.loginDelayMs);
      }
      return;
    }

    if (packet.channel === "/service/status") {
      if (packet.data?.status === "LOCKED") this.fail("locked");
      return;
    }

    if (packet.channel === "/service/controller" && packet.data) {
      const d = packet.data;
      if (d.type === "loginResponse") {
        if (d.error) {
          const reason = (typeof d.description === "string" && d.description) || (typeof d.error === "string" ? d.error : "") || undefined;
          if (reason && /duplicate/i.test(reason)) this.fail("duplicate-name", reason);
          else if (reason && /two.?step|two.?factor/i.test(reason)) this.fail("two-step", reason);
          else this.fail("join-rejected", reason);
          return;
        }
        if (this.phase === "joined" || this.phase === "done") return;
        this.phase = "joined";
        if (this.timeoutTimer !== null) { this.deps.clearTimeout(this.timeoutTimer); this.timeoutTimer = null; }
        this.emit("joined");
        this.sendInit();
      }
      return;
    }

    if (packet.channel === "/service/player" && packet.data) {
      const d = packet.data;
      if (d.id === 10) {
        let kicked = false;
        try { kicked = !!JSON.parse(String(d.content ?? "{}")).kickCode; } catch { /* no content */ }
        this.finish(kicked ? "kicked" : "ended");
        return;
      }
      // 53 = 2-step join pattern required, 51 = wrong pattern: a bot cannot read the host's screen.
      if (d.id === 53 || d.id === 51) { this.fail("two-step"); return; }
      if (d.id === 9) {
        // Quiz start: remember how many choices each question has (fallback when a question packet omits it).
        const content = this.parseContent(d.content);
        if (Array.isArray(content?.quizQuestionAnswers)) this.choiceCounts = content.quizQuestionAnswers.filter((n): n is number => typeof n === "number");
        this.lastQuestionIndex = null;
        this.pendingReady = null;
        return;
      }
      if (d.id === 5) {
        // The host started the quiz again: the same question indexes may be answered once more.
        this.lastQuestionIndex = null;
        this.pendingReady = null;
        return;
      }
      if (d.id === 1) {
        // Question ready: the question is shown, the timer has not started yet.
        this.pendingReady = this.parseContent(d.content);
        return;
      }
      if (d.id === 2) {
        const content = this.parseContent(d.content);
        if (content) {
          // QuestionStart can carry fewer fields than QuestionReady; merge both before answering.
          const question = { ...(this.pendingReady ?? {}), ...content };
          this.pendingReady = null;
          this.startAnswer(question);
        }
      }
    }
  }

  private parseContent(raw: unknown): Record<string, unknown> | null {
    if (typeof raw !== "string") return null;
    try {
      const v: unknown = JSON.parse(raw);
      return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }

  /** Schedules one answer for a started quiz question, after a short per-bot delay so the clicks look natural. */
  private startAnswer(raw: Record<string, unknown>) {
    if (this.phase !== "joined" || this.stopped) return;
    const q = parseKahootQuestion(raw, this.choiceCounts);
    if (!q || this.lastQuestionIndex === q.index) return;
    this.lastQuestionIndex = q.index;
    const rand = this.deps.random ?? Math.random;
    const delay = (this.deps.answerDelayMs ?? 250) + Math.floor(rand() * 250);
    if (this.answerTimer !== null) { this.deps.clearTimeout(this.answerTimer); this.answerTimer = null; }
    this.answerTimer = this.deps.setTimeout(() => {
      this.answerTimer = null;
      if (this.stopped || this.phase !== "joined") return;
      // Read the setting when the answer goes out, so a colour change applies to this question if it is still waiting.
      const settings = this.deps.answer?.() ?? DEFAULT_ANSWER;
      this.sendAnswer(q, pickBotChoice(settings, q.choices, rand));
    }, delay);
  }

  private sendAnswer(q: KahootQuestion, choice: BotColor) {
    const ws = this.ws;
    if (!ws || ws.readyState !== WS_OPEN) return;
    this.send([{
      channel: "/service/controller",
      data: {
        gameid: this.pin,
        host: "kahoot.it",
        id: 45,
        type: "message",
        // Same answer packet as the current kahoot.it controller: type, choice and the question's gameBlockIndex.
        content: JSON.stringify({ type: "quiz", choice, questionIndex: q.index }),
      },
      ext: {},
    }]);
    this.emit("joined", { choice });
  }
}
