// Glue between one WebSocket-like connection set and the game core. Used by both server adapters.
import { GameRoomCore } from "./room";
import { TICK_HZ } from "../shared/balance";
import { CODE_RX } from "../shared/balance";

export interface Socket { send(data: string): void; close(code?: number, reason?: string): void }
export interface Connection { message(data: unknown): void; close(): void }

export class RoomHost {
  private core: GameRoomCore | null = null;
  private sockets = new Map<string, Socket>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private last = 0;
  private serial = 0;
  constructor(readonly code: string, private onEmpty?: () => void) {}

  get room() { return this.core; }

  connect(socket: Socket, query: { name?: string | null; token?: string | null; create?: string | null }): Connection | null {
    const refuse = (code: "notfound" | "exists" | "bad") => {
      try { socket.send(JSON.stringify({ t: "error", code })); socket.close(4400, code); } catch { /* gone */ }
      return null;
    };
    if (!CODE_RX.test(this.code)) return refuse("bad");
    if (query.create === "1") { if (this.core && !this.core.isEmpty) return refuse("exists"); this.core = null; }
    else if (!this.core || this.core.isEmpty) return refuse("notfound");
    this.core ??= new GameRoomCore({ code: this.code, send: (conn, msg) => { try { this.sockets.get(conn)?.send(JSON.stringify(msg)); } catch { /* closing */ } } });
    const core = this.core;
    const conn = `c${++this.serial}`;
    // A reload reconnects before the old socket is closed: drop the stale one first.
    if (query.token) for (const id of this.sockets.keys()) {
      const p = core.playerByConn(id);
      if (p && p.token === query.token) { core.leave(id); this.sockets.get(id)?.close(4000, "replaced"); this.sockets.delete(id); }
    }
    this.sockets.set(conn, socket);
    const id = core.join(conn, (query.name ?? "").slice(0, 32), query.token ?? undefined);
    if (!id) { this.sockets.delete(conn); try { socket.close(4400, "full"); } catch { /* gone */ } return null; }
    this.start();
    return {
      message: (data) => { if (typeof data === "string" && this.sockets.has(conn)) core.message(conn, data); },
      close: () => { if (!this.sockets.delete(conn)) return; core.leave(conn); },
    };
  }

  private start() {
    if (this.timer) return;
    this.last = Date.now();
    this.timer = setInterval(() => {
      const now = Date.now();
      // catch up in fixed steps so a late timer does not slow the game clock down
      let steps = Math.min(8, Math.floor(((now - this.last) * TICK_HZ) / 1000));
      if (steps >= 8) this.last = now; else this.last += (steps * 1000) / TICK_HZ;
      while (steps-- > 0) this.core?.tick();
      if (this.core?.isEmpty) this.stop();
    }, 1000 / TICK_HZ);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.core = null;
    this.onEmpty?.();
  }
}
