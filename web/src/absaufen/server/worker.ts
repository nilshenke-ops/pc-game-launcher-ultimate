// Cloudflare Durable Object: one object per room code. Bundled into cloud-account-worker/src/absaufen.js
// (npm run build:absaufen-server), so the website's Worker serves the game without another host.
import { RoomHost } from "./host";
import type { RoomSave } from "./room";
import { CODE_RX } from "../shared/balance";

declare const WebSocketPair: new () => { 0: WebSocket; 1: WebSocket & { accept(): void } };
interface Storage { get(k: string): Promise<unknown>; put(k: string, v: unknown): Promise<void>; deleteAll(): Promise<void>; setAlarm(at: number): Promise<void>; deleteAlarm(): Promise<void> }
interface Ctx { storage: Storage; blockConcurrencyWhile(f: () => Promise<void>): void }
interface Env { ABSAUFEN_ROOM?: { idFromName(n: string): unknown; get(id: unknown): { fetch(r: Request): Promise<Response> } } }

const hits = new Map<string, { at: number; n: number }>();
/** Best effort per isolate: slows down guessing room codes. */
function limited(ip: string): boolean {
  const now = Date.now();
  let h = hits.get(ip);
  if (!h || now - h.at > 60_000) { h = { at: now, n: 0 }; hits.set(ip, h); }
  if (hits.size > 5000) hits.clear();
  return ++h.n > 30;
}

export function handleAbsaufen(request: Request, env: Env, url: URL): Response | Promise<Response> {
  const plain = (status: number, error: string) => new Response(JSON.stringify({ ok: false, error }), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  if (!env.ABSAUFEN_ROOM) return plain(503, "absaufen-unavailable");
  if (url.pathname !== "/api/absaufen/ws") return plain(404, "not-found");
  if ((request.headers.get("Upgrade") || "").toLowerCase() !== "websocket") return plain(426, "upgrade-required");
  const code = (url.searchParams.get("room") || "").toUpperCase();
  if (!CODE_RX.test(code)) return plain(400, "invalid-room");
  if (limited(request.headers.get("CF-Connecting-IP") || "?")) return plain(429, "too-many");
  return env.ABSAUFEN_ROOM.get(env.ABSAUFEN_ROOM.idFromName("absaufen:" + code)).fetch(request);
}

/** A copy of a run is only useful while its crew is still trying to reconnect. */
const KEEP_MS = 10 * 60_000;

export class AbsaufenRoom {
  private host: RoomHost | null = null;
  private saved: RoomSave | null = null;
  private alarmAt = 0;
  constructor(private ctx: Ctx) {
    // The website is published several times a day and every publication restarts this object: read the last copy.
    ctx.blockConcurrencyWhile(async () => {
      const s = (await ctx.storage.get("run")) as { at: number; json: string } | undefined;
      if (s && Date.now() - s.at < KEEP_MS) try { this.saved = JSON.parse(s.json) as RoomSave; } catch { /* start fresh */ }
    });
  }
  private store = (s: RoomSave | null) => {
    if (!s) { this.alarmAt = 0; void this.ctx.storage.deleteAll(); void this.ctx.storage.deleteAlarm(); return; }
    void this.ctx.storage.put("run", { at: Date.now(), json: JSON.stringify(s) });
    if (Date.now() - this.alarmAt > KEEP_MS / 2) { this.alarmAt = Date.now(); void this.ctx.storage.setAlarm(Date.now() + KEEP_MS * 2); }
  };
  /** Cleans up after a run nobody came back to. */
  async alarm() { if (!this.host?.room) await this.ctx.storage.deleteAll(); }
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const pair = new WebSocketPair();
    const ws = pair[1];
    ws.accept();
    this.host ??= new RoomHost((url.searchParams.get("room") || "").toUpperCase(), undefined, this.store, this.saved);
    const conn = this.host.connect(ws, { name: url.searchParams.get("name"), token: url.searchParams.get("token"), create: url.searchParams.get("create") });
    if (conn) {
      ws.addEventListener("message", (e: MessageEvent) => conn.message(e.data));
      ws.addEventListener("close", () => conn.close());
      ws.addEventListener("error", () => conn.close());
    }
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }
}
