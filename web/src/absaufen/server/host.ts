// Glue between one WebSocket-like connection set and the game core. Used by both server adapters and by the page itself.
import { GameRoomCore, type RoomSave } from "./room";
import type { Sealer } from "./seal";
import { CODE_RX, TICK_HZ, TOUR } from "../shared/balance";
import { PROTOCOL, SAVE_MAX, type ErrorCode, type SaveInfo, type ServerMessage } from "../shared/protocol";

export interface Socket { send(data: string): void; close(code?: number, reason?: string): void }
export interface Connection { message(data: unknown): void; close(): void }
export interface Query { name?: string | null; token?: string | null; create?: string | null; /** the browser holds a saved trip */ load?: string | null; device?: string | null; v?: string | null }
export interface HostOptions {
  /** keeps a copy of the run outside of the process (null = run is over) */ store?: (s: RoomSave | null) => void;
  /** the copy of a previous process */ saved?: RoomSave | null;
  /** seals the trips that the captain keeps */ sealer?: () => Promise<Sealer>;
  /** the practice trip, only used by the page itself */ tour?: boolean;
}
const LOAD_WAIT = 15_000;

export class RoomHost {
  private core: GameRoomCore | null = null;
  private sockets = new Map<string, Socket>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private last = 0;
  private serial = 0;
  private savedAt = 0;
  /** what the last copy was worth; "" = there is none */
  private kept = "";
  private loading = 0;
  private store: HostOptions["store"];
  private saved: RoomSave | null;
  private sealer: HostOptions["sealer"];
  private tour: boolean;
  constructor(readonly code: string, private onEmpty?: (parked: boolean) => void, o: HostOptions = {}) { this.tour = !!o.tour; this.store = o.store; this.saved = o.saved ?? null; if (this.saved) this.kept = "old"; this.sealer = o.sealer; }

  get room() { return this.core; }

  connect(socket: Socket, query: Query): Connection | null {
    const refuse = (code: ErrorCode) => {
      try { socket.send(JSON.stringify({ t: "error", code } satisfies ServerMessage)); socket.close(4400, code); } catch { /* gone */ }
      return null;
    };
    if (query.v !== String(PROTOCOL)) return refuse("version");
    if (!CODE_RX.test(this.code)) return refuse("bad");
    // a parked trip continues for everybody who has the code
    if (!this.core && this.saved && query.create !== "1") {
      this.core = GameRoomCore.restore(this.options(), this.saved);
      this.saved = null;
    }
    if (query.load === "1" && this.sealer) {
      // The trip may still be here, and then it is at least as new as the file. Anybody else's room is taken.
      if (this.core) return this.core.knows(query.token ?? "") ? this.enter(socket, query) : refuse("exists");
      return this.waitForFile(socket, query, refuse);
    }
    if (query.create === "1") { if ((this.core && !this.core.isEmpty) || this.parked || this.loading) return refuse("exists"); this.core = null; }
    else if (!this.core) return refuse("notfound");
    this.core ??= new GameRoomCore(this.options());
    return this.enter(socket, query);
  }

  private unload() { if (!this.core && !this.parked && !this.loading) this.onEmpty?.(false); }
  /** The first message has to be the sealed trip. Only what this server has sealed itself opens. */
  private waitForFile(socket: Socket, query: Query, refuse: (c: ErrorCode) => null): Connection {
    let inner: Connection | null = null, done = false, asked = false;
    const later: unknown[] = [], stop = () => { if (!done) { done = true; this.loading--; clearTimeout(timer); } };
    this.loading++;
    const timer = setTimeout(() => { if (!done) { stop(); refuse("badsave"); this.unload(); } }, LOAD_WAIT);
    const load = async (raw: unknown) => {
      let file = "";
      if (typeof raw === "string" && raw.length <= SAVE_MAX + 100) try { const m = JSON.parse(raw) as { t?: string; file?: unknown }; if (m.t === "load" && typeof m.file === "string") file = m.file; } catch { /* not a file */ }
      const text = file ? await (await this.sealer!()).open(file) : null;
      if (done) return;
      stop();
      if (this.core) { if (!this.core.knows(query.token ?? "")) { refuse("exists"); return; } }
      else { let run: RoomSave | null = null; try { run = text ? JSON.parse(text) as RoomSave : null; } catch { /* broken */ } this.core = run && GameRoomCore.restore(this.options(), run); }
      if (!this.core) { refuse("badsave"); this.unload(); return; }
      inner = this.enter(socket, query);
      for (const d of later) inner?.message(d);
    };
    return {
      message: (d) => { if (inner) inner.message(d); else if (!asked) { asked = true; void load(d); } else if (later.length < 20) later.push(d); },
      close: () => { if (inner) inner.close(); else if (!done) { stop(); this.unload(); } },
    };
  }

  private enter(socket: Socket, query: Query): Connection | null {
    const core = this.core!, conn = `c${++this.serial}`;
    // A reload reconnects before the old socket is closed: drop the stale one first.
    if (query.token) for (const id of this.sockets.keys()) {
      const p = core.playerByConn(id);
      if (p && p.token === query.token) { core.leave(id); this.sockets.get(id)?.close(4000, "replaced"); this.sockets.delete(id); }
    }
    this.sockets.set(conn, socket);
    const id = core.join(conn, (query.name ?? "").slice(0, 32), query.token ?? undefined, (query.device ?? "").slice(0, 40));
    if (!id) { this.sockets.delete(conn); try { socket.close(4400, "refused"); } catch { /* gone */ } return null; }
    this.start();
    return {
      message: (data) => { if (typeof data === "string" && this.sockets.has(conn)) core.message(conn, data); },
      close: () => { if (!this.sockets.delete(conn)) return; core.leave(conn); },
    };
  }

  private options() {
    const send = (conn: string, msg: ServerMessage) => { try { this.sockets.get(conn)?.send(JSON.stringify(msg)); } catch { /* closing */ } };
    return {
      code: this.code, send, ...(this.tour ? { tour: true, seed: TOUR.seed } : {}),
      hangUp: (conn: string) => { const s = this.sockets.get(conn); this.sockets.delete(conn); try { s?.close(4400, "removed"); } catch { /* gone */ } },
      keep: () => { if (!this.store || !this.core) return false; this.savedAt = Date.now(); this.kept = this.core.worth; this.store(this.core.save()); return true; },
      keepsake: (conn: string, run: RoomSave | null, info: SaveInfo | null) => {
        if (!run || !info) { send(conn, { t: "save", file: "" }); return; }
        const text = JSON.stringify(run);
        void this.sealer?.().then((s) => s.seal(text)).then((file) => send(conn, { t: "save", file, info }), () => { /* the trip still waits on the server */ });
      },
    };
  }
  /** Copies cost: every one is a write in the store. So at most one in 10 s, and one in 60 s while nothing of value changes. */
  private keep(now: number) {
    if (!this.store || !this.core || now - this.savedAt < 10_000 || !this.core.connectedCount) return;
    if (!this.core.running) { if (this.kept) { this.kept = ""; this.store(null); } return; }
    const value = this.core.worth;
    if (value === this.kept && now - this.savedAt < 60_000) return;
    this.savedAt = now; this.kept = value; this.store(this.core.save());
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
