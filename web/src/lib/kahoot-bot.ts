// One Kahoot bot: reserve session → WebSocket → Bayeux handshake → login → stays in the game and answers the questions.
// The WebSocket goes directly to kahoot.it; the worker only reserves the session and releases an old controller.
// If the connection drops during the game, the bot automatically reconnects (relogin with the same cid) with backoff.
import { combineSessionToken } from "./kahoot-challenge";
import { DEFAULT_ANSWER, parseKahootQuestion, pickBotChoice, pickJumbleOrder, pickMultiChoices, pickPinPoint, pickScaleValue, pickSliderValue, pickTextAnswer, type AnswerSettings, type BotAnswer, type KahootQuestion } from "./kahoot-question";
import { pickQuizAnswer, type KahootQuiz } from "./kahoot-quiz";
import { BotError, disconnectKahootSession, fetchKahootSession, kahootSocketUrl, type KahootSession, type SessionErrorCode } from "./kahoot-session";

export type BotErrorCode = SessionErrorCode | "timeout" | "websocket" | "duplicate-name" | "join-rejected" | "locked" | "two-step" | "unknown";

export type BotState = "waiting" | "connecting" | "joining" | "joined" | "reconnecting" | "ended" | "kicked" | "disconnected" | "left" | "error";
export interface BotStatus { state: BotState; code?: BotErrorCode; detail?: string; answer?: BotAnswer }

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
  /** WebSocket address of Kahoot's CometD endpoint (see kahootSocketUrl). */
  socketUrl: (pin: string, token: string) => string;
  createSocket: (url: string) => BotSocket;
  now: () => number;
  setTimeout: (fn: () => void, ms: number) => unknown;
  clearTimeout: (id: unknown) => void;
  loginDelayMs: number;
  joinTimeoutMs: number;
  /** Supplies the current answer setting (auto/random or a fixed color); read at every question. Default: auto. */
  answer?: () => AnswerSettings;
  /** Supplies the loaded quiz of the running game; read at every question. Without it the bots only guess. */
  quiz?: () => KahootQuiz | null;
  /** Called with the game id Kahoot sends on joining (packet 17) and on quiz start (packet 9); may fire more than once. */
  onGameId?: (gameId: string) => void;
  /** Random number in [0, 1); defaults to Math.random. */
  random?: () => number;
  /** Base delay after QuestionStart before the answer goes out (0–250 ms jitter is added). Default: 250 ms. */
  answerDelayMs?: number;
  /** Releases the old controller at Kahoot before a reconnect attempt. Optional: without it relogin may still work. */
  disconnectSession?: (pin: string, token: string, cid: string, cometSessionId: string) => Promise<void>;
  /** First wait before an automatic reconnect attempt; doubles per attempt. Default: 1000 ms. */
  reconnectDelayMs?: number;
  /** Automatic reconnect attempts after a lost connection before the bot gives up. Default: 8. */
  maxReconnectAttempts?: number;
}

export function browserBotDeps(): BotDeps {
  return {
    fetchSession: (pin) => fetchKahootSession(pin),
    socketUrl: (pin, token) => kahootSocketUrl(pin, token),
    createSocket: (url) => new WebSocket(url) as unknown as BotSocket,
    now: () => Date.now(),
    setTimeout: (fn, ms) => window.setTimeout(fn, ms),
    clearTimeout: (id) => window.clearTimeout(id as number),
    loginDelayMs: 800,
    joinTimeoutMs: 20_000,
    answerDelayMs: 250,
    disconnectSession: (pin, token, cid, cometSessionId) => disconnectKahootSession(pin, token, cid, cometSessionId),
    reconnectDelayMs: 1000,
    maxReconnectAttempts: 8,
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
type Phase = "idle" | "reserving" | "opening" | "handshaking" | "connecting" | "login" | "joined" | "reconnecting" | "done";

/** One bot: reserve session → WebSocket → Bayeux handshake → login → stays in the game. */
export class KahootBot {
  status: BotStatus = { state: "waiting" };
  private ws: BotSocket | null = null;
  private phase: Phase = "idle";
  private stopped = false;
  private pin = "";
  private token = "";
  private clientId = "";
  /** Bayeux clientId of the joined session (before a reconnect); needed to release the old controller. */
  private cometSessionId = "";
  private cid = "";
  private msgId = 0;
  private ack = 0;
  private timesync = { l: 0, o: 0 };
  private loginTimer: unknown = null;
  private timeoutTimer: unknown = null;
  private reconnectTimer: unknown = null;
  private namerator = false;
  private choiceCounts: number[] | null = null;
  private pendingReady: Record<string, unknown> | null = null;
  private lastQuestionIndex: number | null = null;
  private answerTimer: unknown = null;
  private reconnecting = false;
  private reconnectAttempts = 0;
  private cleanupDone = false;
  /** Token that belonged to the joined session; kept for the cleanup even if the token gets refreshed. */
  private cleanupToken = "";
  private refreshToken = false;

  constructor(public readonly name: string, private readonly deps: BotDeps, private readonly onChange: (s: BotStatus) => void) {}

  private emit(state: BotState, extra?: { code?: BotErrorCode; detail?: string; answer?: BotAnswer }) {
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
    this.token = token;
    this.namerator = session.namerator;
    this.openSocket(token);
  }

  /** Starts a failed or disconnected bot again with the same PIN and name. Returns true if it was restarted. */
  retry(): boolean {
    if (this.phase !== "done" || this.stopped) return false;
    if (this.status.state !== "error" && this.status.state !== "disconnected") return false;
    this.ws = null;
    this.phase = "idle";
    this.stopped = false;
    this.token = "";
    this.clientId = "";
    this.cometSessionId = "";
    this.cid = "";
    this.msgId = 0;
    this.ack = 0;
    this.timesync = { l: 0, o: 0 };
    this.loginTimer = null;
    this.timeoutTimer = null;
    this.reconnectTimer = null;
    this.answerTimer = null;
    this.namerator = false;
    this.choiceCounts = null;
    this.pendingReady = null;
    this.lastQuestionIndex = null;
    this.reconnecting = false;
    this.reconnectAttempts = 0;
    this.cleanupDone = false;
    this.cleanupToken = "";
    this.refreshToken = false;
    void this.start(this.pin);
    return true;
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
    if (this.reconnectTimer !== null) { this.deps.clearTimeout(this.reconnectTimer); this.reconnectTimer = null; }
  }

  private finish(state: BotState, extra?: { code?: BotErrorCode; detail?: string }, disconnect = false) {
    if (this.phase === "done") return;
    this.phase = "done";
    this.reconnecting = false;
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

  private openSocket(token: string) {
    let ws: BotSocket;
    try { ws = this.deps.createSocket(this.deps.socketUrl(this.pin, token)); } catch { this.onAttemptFailed(); return; }
    this.ws = ws;
    this.clientId = "";
    this.msgId = 0;
    this.ack = 0;
    this.phase = "opening";
    this.timeoutTimer = this.deps.setTimeout(() => {
      this.timeoutTimer = null;
      if (this.phase === "joined" || this.ws !== ws) return;
      if (this.reconnecting) this.onAttemptFailed();
      else this.fail("timeout");
    }, this.deps.joinTimeoutMs);
    ws.onopen = () => { if (this.stopped || this.phase === "done" || this.ws !== ws) return; this.sendHandshake(); };
    ws.onmessage = (ev) => { if (this.stopped || this.phase === "done" || this.ws !== ws) return; this.onMessage(ev.data); };
    ws.onerror = () => {
      if (this.stopped || this.phase === "done" || this.ws !== ws) return;
      if (this.phase === "joined") this.beginReconnect(ws);
      else if (this.reconnecting) this.onAttemptFailed(this.phase === "opening");
      else this.fail("websocket");
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ws = null;
      if (this.stopped || this.phase === "done") return;
      if (this.phase === "joined") this.beginReconnect(ws);
      else if (this.reconnecting) this.onAttemptFailed(this.phase === "opening");
      else this.fail("websocket");
    };
  }

  /** Called when an attempt (initial join or reconnect) fails with a socket/protocol error. */
  private onAttemptFailed(refreshToken = false) {
    if (this.stopped || this.phase === "done") return;
    if (refreshToken) this.refreshToken = true;
    const ws = this.ws;
    this.ws = null;
    this.clearTimers();
    if (ws) { try { ws.close(); } catch { /* gone */ } }
    if (this.reconnecting) {
      this.phase = "reconnecting";
      this.scheduleReconnect();
    } else {
      this.fail("websocket");
    }
  }

  private protocolFailed() {
    if (this.reconnecting) this.onAttemptFailed();
    else this.fail("websocket");
  }

  /** Lost the connection after joining: keep the player and try to relogin automatically. */
  private beginReconnect(ws: BotSocket | null) {
    if (this.stopped || this.phase === "done") return;
    this.clearTimers();
    if (ws && this.ws === ws) {
      this.ws = null;
      if (ws.readyState === WS_OPEN) {
        try { ws.send(JSON.stringify([{ id: this.nextId(), channel: "/meta/disconnect", clientId: this.clientId }])); } catch { /* gone */ }
      }
      try { ws.close(); } catch { /* gone */ }
    }
    this.reconnecting = true;
    this.reconnectAttempts = 0;
    this.cleanupDone = false;
    // openSocket clears clientId for the new handshake, so keep the old comet session and token for the cleanup.
    if (this.clientId) this.cometSessionId = this.clientId;
    this.cleanupToken = this.token;
    this.refreshToken = false;
    this.pendingReady = null;
    this.lastQuestionIndex = null;
    this.phase = "reconnecting";
    this.emit("reconnecting");
    this.scheduleReconnect();
  }

  private scheduleReconnect() {
    if (this.stopped || this.phase === "done" || !this.reconnecting) return;
    const max = this.deps.maxReconnectAttempts ?? 8;
    if (this.reconnectAttempts >= max) {
      this.reconnecting = false;
      this.finish("disconnected");
      return;
    }
    const base = this.deps.reconnectDelayMs ?? 1000;
    const random = this.deps.random ?? Math.random;
    const delay = Math.min(10_000, base * 2 ** this.reconnectAttempts) + Math.floor(random() * 250);
    this.reconnectAttempts++;
    this.phase = "reconnecting";
    this.reconnectTimer = this.deps.setTimeout(() => {
      this.reconnectTimer = null;
      void this.reconnectAttempt();
    }, delay);
  }

  private canReconnect() { return !this.stopped && this.phase !== "done" && this.reconnecting; }

  private async reconnectAttempt() {
    if (!this.canReconnect()) return;
    // After an abrupt drop Kahoot still has the old Bayeux controller registered; relogin only works once it is released.
    // A failed cleanup is retried on the next attempt with the saved old comet session and token.
    if (!this.cleanupDone && this.cid && this.cleanupToken && this.cometSessionId && this.deps.disconnectSession) {
      try {
        await this.deps.disconnectSession(this.pin, this.cleanupToken, this.cid, this.cometSessionId);
        this.cleanupDone = true;
      } catch { /* retried on the next attempt */ }
      if (!this.canReconnect()) return;
    }
    let token = this.token;
    if (this.refreshToken || !token) {
      try {
        const session = await this.deps.fetchSession(this.pin);
        if (!this.canReconnect()) return;
        token = combineSessionToken(session.token, session.challenge);
        this.token = token;
        this.namerator = session.namerator;
        this.refreshToken = false;
      } catch (e) {
        if (!this.canReconnect()) return;
        if (e instanceof BotError && e.code === "not-found") {
          this.reconnecting = false;
          this.finish("ended");
          return;
        }
        this.scheduleReconnect();
        return;
      }
    }
    this.openSocket(token);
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
    if (!this.reconnecting) this.emit("joining");
    const data = this.reconnecting && this.cid
      ? { gameid: this.pin, host: "kahoot.it", cid: this.cid, type: "relogin", content: "{}" }
      : { gameid: this.pin, host: "kahoot.it", name: this.name, type: "login", content: "{}" };
    this.send([{ channel: "/service/controller", data, ext: {} }]);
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
      if (packet.successful === false || !packet.clientId) { this.protocolFailed(); return; }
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
      if (packet.successful === false) { this.protocolFailed(); return; }
      const reconnect = packet.advice?.reconnect;
      if (reconnect === "none" || reconnect === "handshake") { this.protocolFailed(); return; }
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
          if (this.reconnecting) {
            // The old controller may still be registered for a moment; try again on a fresh socket.
            this.onAttemptFailed();
            return;
          }
          const reason = (typeof d.description === "string" && d.description) || (typeof d.error === "string" ? d.error : "") || undefined;
          if (reason && /duplicate/i.test(reason)) this.fail("duplicate-name", reason);
          else if (reason && /two.?step|two.?factor/i.test(reason)) this.fail("two-step", reason);
          else this.fail("join-rejected", reason);
          return;
        }
        if (this.phase === "joined" || this.phase === "done") return;
        if (typeof d.cid === "string" && d.cid) this.cid = d.cid;
        this.phase = "joined";
        this.reconnecting = false;
        this.reconnectAttempts = 0;
        this.cleanupDone = false;
        this.cometSessionId = this.clientId;
        this.cleanupToken = "";
        this.refreshToken = false;
        if (this.timeoutTimer !== null) { this.deps.clearTimeout(this.timeoutTimer); this.timeoutTimer = null; }
        this.emit("joined");
        this.sendInit();
      }
      return;
    }

    if (packet.channel === "/service/player" && packet.data) {
      const d = packet.data;
      if (d.id === 17) {
        // Join info of the lobby: carries the id of the live game, which the worker resolves to the quiz.
        const content = this.parseContent(d.content);
        if (typeof content?.gameApiId === "string" && content.gameApiId) this.deps.onGameId?.(content.gameApiId);
        return;
      }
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
        if (typeof content?.gameId === "string" && content.gameId) this.deps.onGameId?.(content.gameId);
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

  /** Schedules one guessed answer for a started question, after a short per-bot delay so the clicks look natural. */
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
      // Read the setting and quiz when the answer goes out, so a change applies to this question if it is still waiting.
      const settings = this.deps.answer?.() ?? DEFAULT_ANSWER;
      const known = pickQuizAnswer(q, this.deps.quiz?.() ?? null, settings, rand);
      let answer: BotAnswer;
      if (known) answer = known;
      else switch (q.kind) {
        case "choice": answer = { kind: "choice", color: pickBotChoice(settings, q.choices, rand) }; break;
        case "multi": answer = { kind: "multi", choices: pickMultiChoices(q.choices, rand) }; break;
        case "jumble": answer = { kind: "jumble", order: pickJumbleOrder(q.tiles, rand) }; break;
        case "slider": answer = { kind: "slider", value: pickSliderValue(q.min, q.max, q.step, rand) }; break;
        case "text": answer = { kind: "text", type: q.type, text: pickTextAnswer(q.maxLength, rand) }; break;
        case "scale": answer = { kind: "scale", type: q.type, value: pickScaleValue(q.min, q.max, rand) }; break;
        case "pin": {
          const p = pickPinPoint(rand);
          answer = { kind: "pin", type: q.type, x: p.x, y: p.y };
          break;
        }
      }
      this.sendAnswer(q, answer);
    }, delay);
  }

  private sendAnswer(q: KahootQuestion, answer: BotAnswer) {
    const ws = this.ws;
    if (!ws || ws.readyState !== WS_OPEN) return;
    // Same answer packets as the current kahoot.it controller: type plus the answer field (color, list of indexes,
    // tile order, number, text or pin) and the question's gameBlockIndex. Verified live against kahoot.it.
    const content = answer.kind === "choice" ? { type: q.type, choice: answer.color, questionIndex: q.index }
      : answer.kind === "multi" ? { type: q.type, choice: answer.choices, questionIndex: q.index }
      : answer.kind === "jumble" ? { type: "jumble", choice: answer.order, questionIndex: q.index }
      : answer.kind === "slider" ? { type: "slider", choice: answer.value, questionIndex: q.index }
      : answer.kind === "text" ? { type: answer.type, text: answer.text, questionIndex: q.index }
      : answer.kind === "scale" ? { type: answer.type, choice: answer.value, questionIndex: q.index }
      : answer.type === "pin_it" ? { type: "pin_it", pin: { x: answer.x, y: answer.y }, choice: [answer.x, answer.y], questionIndex: q.index }
      : { type: "drop_pin", pin: { x: answer.x, y: answer.y }, questionIndex: q.index };
    this.send([{
      channel: "/service/controller",
      data: {
        gameid: this.pin,
        host: "kahoot.it",
        id: 45,
        type: "message",
        content: JSON.stringify(content),
      },
      ext: {},
    }]);
    this.emit("joined", { answer });
  }
}
