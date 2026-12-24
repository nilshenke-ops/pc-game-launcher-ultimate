// Playing alone: the same game core that runs on the server runs here in the page. Needs no internet once the
// game is stored on the device. The trip is kept in localStorage, so it can be continued any time.
import { RoomHost, type Connection } from "../server/host";
import type { ServerMessage } from "../shared/protocol";
import { readRun, soloSealer, writeRun } from "./saves";

let host: RoomHost | null = null, tour = false;
/** The next trip is the practice round: nothing of it is stored. */
export function practise(on: boolean) { if (on || tour) endSolo(); tour = on; }

/** The few parts of a WebSocket that net.ts uses. */
export function soloSocket(q: URLSearchParams): WebSocket {
  const code = q.get("room") ?? "";
  let conn: Connection | null = null, open = true;
  const early: string[] = [];
  const ws = {
    get readyState() { return open ? WebSocket.OPEN : WebSocket.CLOSED; },
    onopen: null as (() => void) | null, onmessage: null as ((e: { data: string }) => void) | null, onclose: null as (() => void) | null,
    send: (d: string) => { if (conn) conn.message(d); else early.push(d); },
    close: () => { if (!open) return; open = false; conn?.close(); queueMicrotask(() => ws.onclose?.()); },
  };
  const say = (data: string) => queueMicrotask(() => ws.onmessage?.({ data }));
  void (async () => {
    if (host?.code !== code) {
      const { run, bad } = tour ? { run: null, bad: false } : await readRun(code);
      if (!open) return;
      // a changed copy is refused; the last sealed harbour from the list may still open
      if (bad && q.get("load") !== "1") { say(JSON.stringify({ t: "error", code: "badsave" } satisfies ServerMessage)); return; }
      host?.stop(); host = tour ? new RoomHost(code, undefined, { tour }) : new RoomHost(code, undefined, { store: (s) => writeRun(code, s), saved: run, sealer: soloSealer });
    }
    if (!open) return;
    conn = host.connect({ send: say, close: () => ws.close() }, { name: q.get("name"), token: q.get("token"), create: q.get("create"), load: q.get("load"), v: q.get("v") });
    ws.onopen?.();
    for (const d of early.splice(0)) conn?.message(d);
  })();
  return ws as unknown as WebSocket;
}
/** The player left for good: nothing keeps running in the background. */
export function endSolo() { host?.stop(); host = null; }
