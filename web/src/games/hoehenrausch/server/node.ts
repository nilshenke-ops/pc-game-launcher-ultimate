// Game server for development and tests: npm run hoehenrausch:server
import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { Room } from "./room";
export function startServer(port: number) {
  const rooms = new Map<string, Room>(), http = createServer((_q, r) => { r.writeHead(200); r.end("ok"); }), wss = new WebSocketServer({ server: http, maxPayload: 4096 });
  wss.on("connection", (ws, req) => { const u = new URL(req.url ?? "/", "http://x"), q = u.searchParams, code = (q.get("room") ?? "").toUpperCase(); let r = rooms.get(code); if (!r) rooms.set(code, (r = new Room(code))); const c = r.connect(ws, { name: q.get("name"), dev: q.get("dev"), create: q.get("create"), v: q.get("v") }); if (!c) return; ws.on("message", (d) => c.message(String(d))); ws.on("close", () => c.close()); ws.on("error", () => c.close()); });
  http.listen(port); return { rooms, port: () => (http.address() as { port: number }).port, close: () => { for (const c of wss.clients) c.terminate(); wss.close(); http.close(); } };
}
if (process.argv[1]?.endsWith("hoehenrausch-server.mjs")) { const p = Number(process.env.PORT ?? 2568); startServer(p); console.log(`HÖHENRAUSCH server on :${p}`); }
