// Playing alone: the same game core that runs on the server runs here in the page. Needs no internet once the
// game is stored on the device. The trip is kept in localStorage, so it can be continued any time.
import { RoomHost, type Connection } from "../server/host";
import { readRun, writeRun } from "./saves";

let host: RoomHost | null = null;

/** The few parts of a WebSocket that net.ts uses. */
export function soloSocket(q: URLSearchParams): WebSocket {
  const code = q.get("room") ?? "";
  if (host?.code !== code) { host?.stop(); host = new RoomHost(code, undefined, (s) => writeRun(code, s), readRun(code)); }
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
