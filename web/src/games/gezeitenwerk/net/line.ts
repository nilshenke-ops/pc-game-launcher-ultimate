// The wire to the room of the website: comes back by itself, cuts long messages into pieces, keeps their order.
export interface RoomPeer { seat: number; name: string; j?: number }
/** what the website offers; the single file has none of it and plays alone */
export interface OnlineKit { /** address of a room, null when there is no server */ url: (code: string, name: string, key: string, seat: number) => string | null; code: () => string; clean: (s: string) => string; name: () => string; setName: (s: string) => void; link: (code: string) => string; /** both sides need the same version */ version: string }
export type LineState = "open" | "wait" | "closed";
/** the part of a connection the sessions need; tests use their own */
export interface Link { send: (d: unknown, to?: number) => void; /** big things, in small steps so that the rest keeps flowing */ bulk: (d: unknown, to: number) => void; close: () => void }
export interface LineEvents { hello: (seat: number, peers: RoomPeer[]) => void; peers: (p: RoomPeer[]) => void; msg: (d: unknown, from: number) => void; state: (s: LineState, why?: string) => void }
type Part = { $p: number; i: number; n: number; s: string };
/** a frame may have 8 KB with everything around it, and quotes grow when they are packed a second time */
const PIECE = 3400, WHOLE = 6800, RETRY = [400, 1000, 2000, 4000, 8000], DEAD = 6000, LIMIT = 40_000_000;

export function* pieces(text: string, id: number): Generator<Part> { const n = Math.ceil(text.length / PIECE); for (let i = 0; i < n; i++) yield { $p: id, i, n, s: text.slice(i * PIECE, (i + 1) * PIECE) }; }
/** puts pieces together again; anything out of order is dropped */
export class Glue {
  private open = new Map<string, { n: number; size: number; l: string[] }>();
  take(d: unknown, from: number): unknown {
    const p = d as Part; if (!d || typeof d !== "object" || typeof p.$p !== "number") return d; const k = `${from}.${p.$p}`; if (typeof p.s !== "string" || !Number.isInteger(p.i) || !Number.isInteger(p.n) || p.n < 1) return undefined;
    let o = this.open.get(k); if (p.i === 0) { o = { n: p.n, size: 0, l: [] }; this.open.set(k, o); if (this.open.size > 24) this.open.delete(this.open.keys().next().value!); } if (!o || o.l.length !== p.i || o.n !== p.n) { this.open.delete(k); return undefined; }
    o.l.push(p.s); o.size += p.s.length; if (o.size > LIMIT) { this.open.delete(k); return undefined; } if (o.l.length < o.n) return undefined; this.open.delete(k); try { return JSON.parse(o.l.join("")); } catch { return undefined; }
  }
  /** share of the biggest message that is still arriving */
  get part() { let b = 0, r = 0; for (const o of this.open.values()) if (o.n > b) { b = o.n; r = o.l.length / o.n; } return b > 8 ? r : 0; }
  clear() { this.open.clear(); }
}

export class Line implements Link {
  private ws: WebSocket | null = null; private gone = false; private tries = -1; private heard = 0; private asked = 0; private timer = 0; private again = 0; private id = 0; private slow: { p: Generator<Part>; to: number; next?: Part }[] = []; seat: number; readonly glue = new Glue();
  constructor(private kit: OnlineKit, readonly code: string, private name: string, readonly key: string, seat: number, private on: LineEvents) { this.seat = seat; this.timer = window.setInterval(() => this.beat(), 60); this.connect(); }
  private connect() {
    const url = this.kit.url(this.code, this.name, this.key, this.seat); if (!url) { this.end("noserver"); return; } let ws: WebSocket; try { ws = new WebSocket(url); } catch { this.end("noserver"); return; } this.ws = ws; this.heard = Date.now(); this.asked = 0; let refused = "", opened = false;
    ws.onmessage = (e) => {
      if (this.ws !== ws) return; this.heard = Date.now(); let f: { t?: string; seat?: number; peers?: RoomPeer[]; from?: number; d?: unknown; code?: string }; try { f = JSON.parse(String(e.data)); } catch { return; }
      if (f.t === "hello") { opened = true; this.tries = 0; this.seat = f.seat!; this.glue.clear(); this.slow = []; this.on.state("open"); this.on.hello(f.seat!, f.peers ?? []); } else if (f.t === "peers") this.on.peers(f.peers ?? []); else if (f.t === "msg") { const d = this.glue.take(f.d, f.from!); if (d !== undefined) this.on.msg(d, f.from!); } else if (f.t === "error") refused = f.code ?? "error";
    };
    ws.onclose = () => {
      if (this.ws !== ws) return; this.ws = null; if (this.gone) return; if (refused && refused !== "too-fast") { this.end(refused === "room-full" ? "roomfull" : refused === "other-game" ? "othergame" : "lost"); return; }
      if (!opened && this.tries < 0) { this.end("noserver"); return; } const n = opened ? 0 : this.tries++; if (n > 40) { this.end("lost"); return; } this.on.state("wait"); this.again = window.setTimeout(() => this.connect(), RETRY[Math.min(n, RETRY.length - 1)]);
    };
  }
  private end(why: string) { if (this.gone) return; this.shut(); this.on.state("closed", why); }
  private shut() { this.gone = true; window.clearInterval(this.timer); window.clearTimeout(this.again); const w = this.ws; this.ws = null; try { w?.close(1000, "bye"); } catch { /* gone */ } }
  private beat() {
    const w = this.ws, now = Date.now(); if (!w) return; if (w.readyState > 1 || (w.readyState === 0 && now - this.heard > 12000) || (this.asked && this.heard < this.asked && now - this.asked > DEAD)) { w.onclose?.(new CloseEvent("close")); try { w.close(); } catch { /* gone */ } return; }
    if (w.readyState !== 1) return; if (now - Math.max(this.heard, this.asked) > 4000) { this.asked = now; w.send('{"t":"ping"}'); }
    // the room takes 1500 messages or 2 MB in ten seconds: this keeps well below
    const q = this.slow[0]; if (!q) return; for (let k = 0; k < (document.hidden ? 12 : 2); k++) { const r = q.p.next(); if (r.done) { this.slow.shift(); return; } this.raw(r.value, q.to); }
  }
  private raw(d: unknown, to?: number) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(to === undefined ? { t: "msg", d } : { t: "msg", d, to })); }
  send(d: unknown, to?: number) { const s = JSON.stringify(d); if (s.length < WHOLE) this.raw(d, to); else for (const p of pieces(s, ++this.id)) this.raw(p, to); }
  bulk(d: unknown, to: number) { this.slow = this.slow.filter((q) => q.to !== to); this.slow.push({ p: pieces(JSON.stringify(d), ++this.id), to }); }
  close() { this.shut(); }
}

/** short name for a secret: everybody may know the name, only its owner the secret */
export async function publicId(secret: string): Promise<string> { try { const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`gezeitenwerk.${secret}`))); return `c${[...b.slice(0, 6)].map((x) => x.toString(16).padStart(2, "0")).join("")}`; } catch { let a = 2166136261, b = 5381; for (let i = 0; i < secret.length; i++) { a = Math.imul(a ^ secret.charCodeAt(i), 16777619); b = (Math.imul(b, 33) ^ secret.charCodeAt(i)) | 0; } return `c${(a >>> 0).toString(16).padStart(8, "0")}${(b >>> 0).toString(16).slice(0, 4).padStart(4, "0")}`; } }
const b64 = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
const flow = async (b: BlobPart, s: ReadableWritablePair<Uint8Array, BufferSource>) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s as unknown as ReadableWritablePair<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>)).arrayBuffer());
/** a world of a megabyte becomes about a tenth */
export async function pack(text: string): Promise<string> { return typeof CompressionStream === "undefined" ? `t${text}` : `z${b64(await flow(text, new CompressionStream("gzip") as never))}`; }
export async function unpack(s: string): Promise<string> { return s[0] === "z" ? new TextDecoder().decode(await flow(Uint8Array.from(atob(s.slice(1)), (c) => c.charCodeAt(0)), new DecompressionStream("gzip") as never)) : s.slice(1); }
