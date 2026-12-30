// Line to the game server, with automatic reconnect and a shared clock.
import { cloudApi } from "../../../lib/cloud-account";
import { CODE_CHARS, PROTO, type ToClient, type ToServer } from "../sim/protocol";
export const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(5)), (v) => CODE_CHARS[v % CODE_CHARS.length]).join("");
const url = () => { const own = String(import.meta.env.VITE_HOEHENRAUSCH_SERVER ?? ""), b = own || (import.meta.env.DEV ? location.origin : cloudApi() ?? location.origin); return b.replace(/^http/, "ws").replace(/\/+$/, "") + "/api/hoehenrausch/ws"; };
/** a name for this tab: brings the same figure back after a break */
const dev = () => { try { let d = sessionStorage.getItem("hoehenrausch.dev"); if (!d) { d = crypto.randomUUID(); sessionStorage.setItem("hoehenrausch.dev", d); } return d; } catch { return ""; } };
export class Net {
  private ws: WebSocket | null = null; private dead = false; private tries = 0; private timer = 0; private beat = 0; private seen = 0; private ok = false; rtt = 0; /** server time minus own time, ms */ skew = 0; private best = 1e9;
  constructor(public code: string, private name: string, private create: boolean, private on: (m: ToClient) => void, private state: (s: "open" | "lost" | "gone") => void) { this.open(); this.beat = window.setInterval(() => { this.send({ t: "hb", at: performance.now() }); if (this.ws?.readyState === 1 && performance.now() - this.seen > 9000) this.ws.close(); }, 2500); }
  private open() {
    if (this.dead) return; const q = new URLSearchParams({ room: this.code, name: this.name, dev: dev(), v: String(PROTO) }); if (this.create && !this.ok) q.set("create", "1"); const ws = (this.ws = new WebSocket(`${url()}?${q}`)); this.seen = performance.now();
    ws.onmessage = (e) => { if (ws !== this.ws) return; this.seen = performance.now(); let m: ToClient; try { m = JSON.parse(e.data as string) as ToClient; } catch { return; } if (m.t === "hb") { const r = this.seen - m.at; this.rtt = this.rtt ? this.rtt * .8 + r * .2 : r; if (r < this.best * 1.15) { this.best = Math.min(this.best, r); this.skew = m.now + r / 2 - Date.now(); } return; } if (m.t === "welcome") { this.ok = true; this.tries = 0; this.best = 1e9; this.skew = m.now - Date.now(); this.state("open"); this.send({ t: "hb", at: performance.now() }); } if (m.t === "no") { this.stop(); } this.on(m); };
    ws.onclose = () => { if (ws !== this.ws || this.dead) return; if (++this.tries > (this.ok ? 30 : 2)) { this.stop(); this.state("gone"); return; } this.state("lost"); this.timer = window.setTimeout(() => this.open(), Math.min(4000, 400 * 1.5 ** this.tries)); };
  }
  now() { return Date.now() + this.skew; }
  send(m: ToServer) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  /** tests */ drop() { this.ws?.close(); }
  stop() { this.dead = true; clearTimeout(this.timer); clearInterval(this.beat); const w = this.ws; this.ws = null; if (w) { w.onmessage = w.onclose = null; w.close(); } }
}
