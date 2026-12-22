// Playing alone: the same game core that runs on the server runs here in the page. Needs no internet once the
// game is stored on the device. The run is kept in localStorage, so a reload continues it.
import { RoomHost, type Connection } from "../server/host";
import type { RoomSave } from "../server/room";

const KEY = "pgl.absaufen.solo";
let host: RoomHost | null = null;
const read = (code: string): RoomSave | null => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as { code: string; run: RoomSave } | null; return s?.code === code ? s.run : null; } catch { return null; } };
const write = (code: string, run: RoomSave | null) => { try { if (run) localStorage.setItem(KEY, JSON.stringify({ code, run })); else localStorage.removeItem(KEY); } catch { /* private mode: only the reload is lost */ } };

/** The few parts of a WebSocket that net.ts uses. */
export function soloSocket(q: URLSearchParams): WebSocket {
  const code = q.get("room") ?? "";
  if (host?.code !== code) { host?.stop(); host = new RoomHost(code, undefined, (s) => write(code, s), read(code)); }
  let conn: Connection | null = null, open = true;
  const ws = {
    get readyState() { return open ? WebSocket.OPEN : WebSocket.CLOSED; },
    onmessage: null as ((e: { data: string }) => void) | null, onclose: null as (() => void) | null,
    send: (d: string) => conn?.message(d),
    close: () => { if (!open) return; open = false; conn?.close(); queueMicrotask(() => ws.onclose?.()); },
  };
  const h = host;
  queueMicrotask(() => { if (open) conn = h.connect({ send: (data) => queueMicrotask(() => ws.onmessage?.({ data })), close: () => ws.close() }, { name: q.get("name"), token: q.get("token"), create: q.get("create") }); });
  return ws as unknown as WebSocket;
}
/** The player left for good: nothing keeps running in the background. */
export function endSolo() { host?.stop(); host = null; }
