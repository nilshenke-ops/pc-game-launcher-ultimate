// Stand-alone game server for local development, tests and self-hosting (Docker).
import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { RoomHost } from "./host";
import { makeSealer, newSecret } from "./seal";
import { SAVE_MAX } from "../shared/protocol";

/** Without `secret`, saved trips only open as long as this process runs. */
export function startServer(port: number, secret = newSecret()) {
  const sealing = makeSealer(secret), sealer = () => sealing;
  const rooms = new Map<string, RoomHost>();
  const http = createServer((req, res) => {
    res.writeHead(req.url?.startsWith("/healthz") ? 200 : 404, { "content-type": "text/plain" });
    res.end(req.url?.startsWith("/healthz") ? "ok" : "not found");
  });
  const wss = new WebSocketServer({ server: http, maxPayload: SAVE_MAX + 1024 });
  wss.on("connection", (ws, req) => {
    const url = new URL(req.url ?? "/", "http://x"), q = url.searchParams;
    if (url.pathname !== "/api/absaufen/ws") return ws.close(4404);
    const code = (url.searchParams.get("room") ?? "").toUpperCase();
    let host = rooms.get(code);
    if (!host) { host = new RoomHost(code, (parked) => { if (!parked || rooms.size > 500) rooms.delete(code); }, { sealer }); rooms.set(code, host); }
    const conn = host.connect(ws, { name: q.get("name"), token: q.get("token"), create: q.get("create"), load: q.get("load"), device: q.get("device"), v: q.get("v") });
    if (!conn) { if (!host.room && !host.parked) rooms.delete(code); return; }
    ws.on("message", (data) => conn.message(String(data)));
    ws.on("close", () => conn.close());
    ws.on("error", () => conn.close());
  });
  http.listen(port);
  return { http, wss, rooms, close: () => { for (const r of rooms.values()) r.stop(); wss.close(); http.close(); } };
}

const env = (globalThis as unknown as { process?: { env: Record<string, string | undefined>; argv: string[] } }).process;
if (env && env.argv[1]?.endsWith("absaufen-server.mjs")) {
  const port = Number(env.env.PORT ?? 2567);
  startServer(port, env.env.ABSAUFEN_SAVE_KEY);
  console.log(`ABSAUFEN server on :${port}`);
}
