// Cloudflare Durable Object: one object per room code. Bundled into cloud-account-worker/src/absaufen.js
// (npm run build:absaufen-server), so the website's Worker serves the game without another host.
import { RoomHost } from "./host";
import type { RoomSave } from "./room";
import { makeSealer, newSecret, type Sealer } from "./seal";
import { CODE_RX } from "../shared/balance";

declare const WebSocketPair: new () => { 0: WebSocket; 1: WebSocket & { accept(): void } };
interface Storage { get(k: string): Promise<unknown>; put(k: string, v: unknown): Promise<void>; deleteAll(): Promise<void>; setAlarm(at: number): Promise<void>; deleteAlarm(): Promise<void> }
interface Ctx { storage: Storage; blockConcurrencyWhile(f: () => Promise<void>): void }
interface Env { /** optional: any long random text; without it the service makes up its own key once */ ABSAUFEN_SAVE_KEY?: string; ABSAUFEN_ROOM?: { idFromName(n: string): unknown; get(id: unknown): { fetch(r: Request): Promise<Response> } } }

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

/** A trip waits this long for its crew. */
const KEEP_MS = 30 * 24 * 3600_000;

export class AbsaufenRoom {
  private host: RoomHost | null = null;
  private saved: RoomSave | null = null;
  private alarmAt = 0;
  constructor(private ctx: Ctx, private env: Env = {}) {
    // The website is published several times a day and every publication restarts this object: read the last copy.
    ctx.blockConcurrencyWhile(async () => {
      const s = (await ctx.storage.get("run")) as { at: number; json: string } | undefined;
      if (s && Date.now() - s.at < KEEP_MS) try { this.saved = JSON.parse(s.json) as RoomSave; } catch { /* start fresh */ }
    });
  }
  private store = (s: RoomSave | null) => {
    if (!s) { this.alarmAt = 0; void this.ctx.storage.deleteAll(); void this.ctx.storage.deleteAlarm(); return; }
    void this.ctx.storage.put("run", { at: Date.now(), json: JSON.stringify(s) });
    if (Date.now() - this.alarmAt > 24 * 3600_000) { this.alarmAt = Date.now(); void this.ctx.storage.setAlarm(Date.now() + KEEP_MS); }
  };
  /** Cleans up after a run nobody came back to. */
  async alarm() { if (!this.host?.room) await this.ctx.storage.deleteAll(); }
  /** One object of this class only keeps the key for saved trips. handleAbsaufen never forwards this path, so nobody outside can ask for it. */
  private async secret(): Promise<string> {
    let k = (await this.ctx.storage.get("secret")) as string | undefined;
    if (!k) { k = newSecret(); await this.ctx.storage.put("secret", k); }
    return k;
  }
  private sealing: Promise<Sealer> | null = null;
  private sealer = () => (this.sealing ??= (async () => {
    const own = this.env.ABSAUFEN_SAVE_KEY, ns = this.env.ABSAUFEN_ROOM;
    if (own) return makeSealer(own);
    return makeSealer(await (await ns!.get(ns!.idFromName("absaufen#key")).fetch(new Request("https://room/key"))).text());
  })().catch((e: unknown) => { this.sealing = null; throw e; }));
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url), q = url.searchParams;
    if (url.pathname === "/key") return new Response(await this.secret());
    const pair = new WebSocketPair();
    const ws = pair[1];
    ws.accept();
    this.host ??= new RoomHost((q.get("room") || "").toUpperCase(), undefined, { store: this.store, saved: this.saved, sealer: this.sealer });
    const conn = this.host.connect(ws, { name: q.get("name"), token: q.get("token"), create: q.get("create"), load: q.get("load"), device: q.get("device"), v: q.get("v") });
    if (conn) {
      ws.addEventListener("message", (e: MessageEvent) => conn.message(e.data));
      ws.addEventListener("close", () => conn.close());
      ws.addEventListener("error", () => conn.close());
    }
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }
}
