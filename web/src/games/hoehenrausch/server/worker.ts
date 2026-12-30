// Cloudflare Durable Object: one object per room code. Bundled into cloud-account-worker/src/hoehenrausch.js (npm run build:hoehenrausch-server).
import { Room } from "./room";
import { CODE_RX } from "../sim/protocol";
declare const WebSocketPair: new () => { 0: WebSocket; 1: WebSocket & { accept(): void } };
interface Env { HOEHENRAUSCH_ROOM?: { idFromName(n: string): unknown; get(id: unknown): { fetch(r: Request): Promise<Response> } } }
const hits = new Map<string, { at: number; n: number }>();
function limited(ip: string): boolean { const now = Date.now(); let h = hits.get(ip); if (!h || now - h.at > 60_000) { h = { at: now, n: 0 }; hits.set(ip, h); } if (hits.size > 5000) hits.clear(); return ++h.n > 40; }
export function handleHoehenrausch(request: Request, env: Env, url: URL): Response | Promise<Response> {
  const plain = (status: number, error: string) => new Response(JSON.stringify({ ok: false, error }), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  if (!env.HOEHENRAUSCH_ROOM) return plain(503, "unavailable"); if (url.pathname !== "/api/hoehenrausch/ws") return plain(404, "not-found"); if ((request.headers.get("Upgrade") || "").toLowerCase() !== "websocket") return plain(426, "upgrade-required");
  const code = (url.searchParams.get("room") || "").toUpperCase(); if (!CODE_RX.test(code)) return plain(400, "invalid-room"); if (limited(request.headers.get("CF-Connecting-IP") || "?")) return plain(429, "too-many");
  return env.HOEHENRAUSCH_ROOM.get(env.HOEHENRAUSCH_ROOM.idFromName("hoehenrausch:" + code)).fetch(request);
}
export class HoehenrauschRoom {
  private room: Room | null = null;
  async fetch(request: Request): Promise<Response> {
    const q = new URL(request.url).searchParams, pair = new WebSocketPair(), ws = pair[1]; ws.accept(); this.room ??= new Room((q.get("room") || "").toUpperCase());
    const c = this.room.connect(ws, { name: q.get("name"), dev: q.get("dev"), create: q.get("create"), v: q.get("v") });
    if (c) { ws.addEventListener("message", (e: MessageEvent) => c.message(e.data)); ws.addEventListener("close", () => c.close()); ws.addEventListener("error", () => c.close()); }
    return new Response(null, { status: 101, webSocket: pair[0] } as ResponseInit);
  }
}
