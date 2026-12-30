// One online round: up to four climbers. The server keeps the clock, the settings and the highest rest fire, and passes movements on.
import { MAX_PLAYERS, PROTO, STATE_N, cleanName, cleanSet, parse, DEFAULT_RUN, type RunSet, type ToClient, type Who } from "../sim/protocol";
export interface Sock { send(s: string): void; close(code?: number, why?: string): void }
interface P extends Who { ws: Sock | null; dev: string; n: number; at: number; left: number }
export class Room {
  private P: P[] = []; private set: RunSet = { ...DEFAULT_RUN }; private start = 0; private hub = 0; private host = -1; private next = 1;
  constructor(public code: string, private now: () => number = Date.now) {}
  get empty() { return !this.P.some((p) => p.ws); }
  private all(m: ToClient, but = -1) { const s = JSON.stringify(m); for (const p of this.P) if (p.ws && p.id !== but) try { p.ws.send(s); } catch { /* closing */ } }
  private who(): Who[] { return this.P.map(({ id, name, skin, here, best }) => ({ id, name, skin, here, best })); }
  private tell() { this.all({ t: "who", who: this.who(), host: this.host }); }
  connect(ws: Sock, q: { name?: string | null; dev?: string | null; create?: string | null; v?: string | null }): { message(raw: unknown): void; close(): void } | null {
    const no = (why: "full" | "none" | "taken" | "old") => { ws.send(JSON.stringify({ t: "no", why } satisfies ToClient)); ws.close(4000, why); return null; }, t = this.now(), dev = String(q.dev ?? "").slice(0, 40); if (Number(q.v) !== PROTO) return no("old");
    this.P = this.P.filter((p) => p.ws || t - p.left < 120_000); let p = dev ? this.P.find((x) => x.dev === dev) : undefined;
    if (!p) { if (q.create === "1" && this.P.some((x) => x.ws)) return no("taken"); if (q.create !== "1" && !this.P.length) return no("none"); if (this.P.length >= MAX_PLAYERS) return no("full"); if (!this.P.length) { this.set = { ...DEFAULT_RUN }; this.start = 0; this.hub = 0; this.host = -1; } p = { id: this.next++, name: cleanName(q.name), skin: null, here: true, best: 0, ws, dev, n: 0, at: t, left: 0 }; this.P.push(p); }
    else { const old = p.ws; p.ws = null; try { old?.close(4001, "again"); } catch { /* gone */ } p.ws = ws; p.here = true; p.name = cleanName(q.name); }
    if (!this.P.some((x) => x.id === this.host && x.ws)) this.host = p.id; const me = p;
    ws.send(JSON.stringify({ t: "welcome", you: me.id, code: this.code, host: this.host, now: t, start: this.start, set: this.set, who: this.who(), hub: this.hub } satisfies ToClient)); this.tell();
    return {
      message: (raw) => {
        if (me.ws !== ws) return; const n = this.now(); if (n - me.at > 1000) { me.at = n; me.n = 0; } if (++me.n > 70) return; const m = parse(raw); if (!m) return; const boss = me.id === this.host;
        switch (m.t) {
          case "s": if (m.d.length === STATE_N) { me.best = Math.max(me.best, m.d[12]); this.all({ t: "s", id: me.id, d: m.d }, me.id); } break; case "hb": ws.send(JSON.stringify({ t: "hb", at: m.at, now: n } satisfies ToClient)); break; case "skin": me.skin = m.skin; this.tell(); break;
          case "set": if (boss && !this.start) { this.set = cleanSet(m.set); this.all({ t: "set", set: this.set }); } break; case "go": if (boss && !this.start) { this.start = n + 1500; this.hub = 0; for (const x of this.P) x.best = 0; this.all({ t: "go", start: this.start, now: n }); } break; case "lobby": if (boss && this.start) { this.start = 0; this.all({ t: "lobby" }); } break;
          case "touch": if (this.start) this.all({ t: "touch", i: m.i, at: m.at }, me.id); break; case "hub": if (this.start && m.h > this.hub) { this.hub = m.h; } this.all({ t: "hub", h: m.h, id: me.id }, me.id); break; case "tp": if (this.start && this.set.fires && m.h <= this.hub) this.all({ t: "tp", h: m.h, id: me.id }, me.id); break;
          case "say": this.all({ t: "say", id: me.id, text: m.text }); break; case "done": if (this.start) this.all({ t: "done", id: me.id, time: m.time }); break;
        }
      },
      close: () => { if (me.ws !== ws) return; me.ws = null; me.here = false; me.left = this.now(); if (!this.start) this.P = this.P.filter((x) => x !== me); if (this.host === me.id) this.host = this.P.find((x) => x.ws)?.id ?? -1; this.tell(); },
    };
  }
}
