// WebSocket connection to the game server with automatic reconnect. After a reload the token in
// sessionStorage brings the same figure back.
import { PROTOCOL, type ClientMessage, type ServerMessage } from "../shared/protocol";
import { cloudApi } from "../../lib/cloud-account";
import { CODE_ALPHABET } from "../shared/balance";

const TOKEN = "pgl.absaufen.session";
/** So long the game goes on looking for the line by itself; the server lets the same person back in at any time during the trip. */
const KEEP_TRYING = 600_000;
export interface Session { code: string; token: string; solo?: boolean }
export const savedSession = (): Session | null => { try { return JSON.parse(sessionStorage.getItem(TOKEN) ?? "null") as Session | null; } catch { return null; } };
export const saveSession = (s: Session | null) => { try { if (s) sessionStorage.setItem(TOKEN, JSON.stringify(s)); else sessionStorage.removeItem(TOKEN); } catch { /* private mode */ } };
export const forgetSession = () => saveSession(null);

/** A line that says nothing for this long counts as lost. */
export const SILENCE = 6000;
const BEAT = 2000;

/** VITE_GAME_SERVER_URL points to a separate server; otherwise the website's own service is used. */
export function serverUrl(): string {
  const custom = String(import.meta.env.VITE_GAME_SERVER_URL ?? "");
  const base = custom || (import.meta.env.DEV ? location.origin : cloudApi() ?? location.origin);
  return base.replace(/^http/, "ws").replace(/\/+$/, "") + "/api/absaufen/ws";
}
export function newCode(): string {
  const a = new Uint32Array(5);
  crypto.getRandomValues(a);
  return Array.from(a, (v) => CODE_ALPHABET[v % CODE_ALPHABET.length]).join("");
}

/** A random name for this browser. It only keeps people out of a room they were sent off from. */
function deviceId(): string {
  const KEY = "pgl.absaufen.device";
  try { let id = localStorage.getItem(KEY); if (!id) { id = crypto.randomUUID(); localStorage.setItem(KEY, id); } return id; } catch { return ""; }
}

export interface NetHandlers {
  message(m: ServerMessage): void;
  status(s: "open" | "lost" | "gone", tries: number): void;
  refused(code: string): void;
}
export class Net {
  private ws: WebSocket | null = null;
  private closed = false;
  private timer = 0;
  private beat = 0;
  private lostAt = 0;
  private tries = 0;
  private hiddenAt = 0;
  private lastSeen = 0;
  private lastBeat = 0;
  private token: string | undefined;
  rtt = 0;
  bytes = 0;

  constructor(private code: string, private name: string, private create: boolean, /** sealed trip, in case the server no longer has it */ private file: string, private h: NetHandlers, private solo?: (q: URLSearchParams) => WebSocket) {
    const s = savedSession();
    if (s?.code === code) this.token = s.token;
    this.open();
    this.lastBeat = performance.now();
    this.beat = window.setInterval(() => {
      const now = performance.now(), stalled = now - this.lastBeat > BEAT * 1.75; this.lastBeat = now;
      if (!document.hidden) this.hiddenAt = 0; else this.hiddenAt ||= now;
      const away = this.hiddenAt > 0 && now - this.hiddenAt > 10_000;
      this.send(away ? { t: "hb", at: now, away } : { t: "hb", at: now });
      // The page itself stood still (a hall was being built): what arrived meanwhile has not been read yet, so the silence says nothing.
      if (stalled) { this.lastSeen = now; return; }
      // a silent line (e.g. phone changed the network) counts as lost, but the messages that are waiting get their turn first
      const ws = this.ws;
      if (ws?.readyState === WebSocket.OPEN && now - this.lastSeen > SILENCE) window.setTimeout(() => { if (ws === this.ws && performance.now() - this.lastSeen > SILENCE) ws.close(); }, 50);
    }, BEAT);
    window.addEventListener("online", this.retryNow);
  }

  private open() {
    if (this.closed) return;
    const q = new URLSearchParams({ room: this.code, name: this.name, v: String(PROTOCOL), device: deviceId() });
    const file = this.token ? this.file : "";
    if (file) q.set("load", "1");
    if (this.token) q.set("token", this.token);
    else if (this.create) q.set("create", "1");
    let ws: WebSocket;
    try { ws = this.solo ? this.solo(q) : new WebSocket(`${serverUrl()}?${q}`); } catch { this.h.refused("offline"); return; }
    this.ws = ws;
    this.lastSeen = performance.now();
    let opened = false;
    if (file) ws.onopen = () => ws.send(JSON.stringify({ t: "load", file }));
    ws.onmessage = (e) => {
      if (ws !== this.ws) return;
      this.lastSeen = performance.now();
      this.bytes += (e.data as string).length;
      let m: ServerMessage;
      try { m = JSON.parse(e.data as string) as ServerMessage; } catch { return; }
      if (m.t === "error") { this.stop(); this.h.refused(m.code); return; }
      if (m.t === "hb") { const r = performance.now() - m.at; this.rtt = this.rtt ? this.rtt * 0.8 + r * 0.2 : r; return; }
      if (m.t === "welcome") {
        opened = true; this.file = ""; this.token = m.token; this.tries = 0; this.lostAt = 0; this.create = false;
        saveSession({ code: m.code, token: m.token, ...(this.solo ? { solo: true } : {}) });
        this.h.status("open", 0);
      }
      this.h.message(m);
    };
    ws.onclose = () => {
      if (ws !== this.ws || this.closed) return;
      if (!opened && !this.token) { this.stop(); this.h.refused("offline"); return; }
      this.lostAt ||= performance.now();
      this.tries++;
      if (performance.now() - this.lostAt > KEEP_TRYING) { this.h.status("gone", this.tries); return; }
      this.h.status("lost", this.tries);
      this.timer = window.setTimeout(() => this.open(), Math.min(4000, 300 * 1.6 ** this.tries));
    };
  }

  private retryNow = () => { if (this.lostAt && this.ws?.readyState !== WebSocket.OPEN) { clearTimeout(this.timer); this.open(); } };
  send(m: ClientMessage) { if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(m)); }
  /** Tests: cut the line without telling the game. */
  drop() { this.ws?.close(); }
  stop() {
    this.closed = true;
    clearTimeout(this.timer); clearInterval(this.beat);
    window.removeEventListener("online", this.retryNow);
    const ws = this.ws; this.ws = null;
    if (ws) { ws.onopen = ws.onmessage = ws.onclose = null; ws.close(); }
  }
}
