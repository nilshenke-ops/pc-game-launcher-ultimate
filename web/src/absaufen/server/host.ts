// Glue between one WebSocket-like connection set and the game core. Used by both server adapters.
import { GameRoomCore, type RoomSave } from "./room";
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
  private savedAt = 0;
  /** `store` keeps a copy of the run outside of the process (null = run is over). `saved` is the copy of a previous process. */
  constructor(readonly code: string, private onEmpty?: (parked: boolean) => void, private store?: (s: RoomSave | null) => void, private saved: RoomSave | null = null) {}

  get room() { return this.core; }

  connect(socket: Socket, query: { name?: string | null; token?: string | null; create?: string | null }): Connection | null {
    const refuse = (code: "notfound" | "exists" | "bad") => {
      try { socket.send(JSON.stringify({ t: "error", code })); socket.close(4400, code); } catch { /* gone */ }
      return null;
    };
    if (!CODE_RX.test(this.code)) return refuse("bad");
    // a parked trip continues for everybody who has the code
    if (!this.core && this.saved && query.create !== "1") {
      this.core = GameRoomCore.restore(this.options(), this.saved);
      this.saved = null;
    }
    if (query.create === "1") { if ((this.core && !this.core.isEmpty) || this.parked) return refuse("exists"); this.core = null; }
    else if (!this.core) return refuse("notfound");
    this.core ??= new GameRoomCore(this.options());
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

  private options() {
    return { code: this.code, send: (conn: string, msg: unknown) => { try { this.sockets.get(conn)?.send(JSON.stringify(msg)); } catch { /* closing */ } } };
  }
  private keep(now: number) {
    if (!this.store || !this.core || now - this.savedAt < 5000) return;
    this.savedAt = now;
    if (this.core.connectedCount > 0) this.store(this.core.running ? this.core.save() : null);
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
      if (this.core?.isEmpty) this.park(); else this.keep(now);
    }, 1000 / TICK_HZ);
  }

  /** Everybody is gone. A trip that is still under way waits for its crew, anything else is thrown away. */
  private park() {
    const run = this.core?.running ? this.core.save() : null;
    this.halt(); this.saved = run; this.store?.(run); this.onEmpty?.(!!run);
  }
  get parked() { return !this.core && this.saved !== null; }
  private halt() { if (this.timer) clearInterval(this.timer); this.timer = null; this.core = null; }
  /** Stops at once. What is under way has already been stored. */
  stop() { const keep = !!this.core?.running; if (keep) this.store?.(this.core!.save()); else if (this.core) this.store?.(null); this.halt(); this.onEmpty?.(keep); }
}
