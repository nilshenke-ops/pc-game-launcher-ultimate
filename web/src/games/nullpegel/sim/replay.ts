// NULLPEGEL recordings: a match as a small file. It keeps the very messages an online guest would get, with numbers written
// as differences to the picture before, so a whole match needs about as much room as a photo. Playing back is following a
// match that is already over, which is why jumping, slow motion and every point of view come for free. Pure logic.
import { TIMES } from "./data";
import type { GrenadeId, WeaponId } from "./data";
import { emptyInput } from "./game";
import type { Ev, Game } from "./game";
import { NetGuest, cleanCfg } from "./net";
import type { HostMsg, NetCfg, Slow, Snap } from "./net";

type KillWith = WeaponId | GrenadeId | "fall" | "boom";
export type Mark = { t: number; k: "round"; n: number; score: [number, number] } | { t: number; k: "end"; side: 0 | 1 } | { t: number; k: "plant" | "defused" | "boom" } | { t: number; k: "kill"; by: number; who: number; w: KillWith; head: boolean; /** side of the one who did it */ s: 0 | 1 };
export interface Person { id: number; name: string; squad: 0 | 1; bot: boolean }
export interface Head { v: 1; cfg: NetCfg; date: number; /** first and last moment on the clock of the match */ t0: number; t1: number; people: Person[]; /** who recorded it */ me: number; score: [number, number]; marks: Mark[]; /** body packed with gzip */ z: 0 | 1 }

/** Steps per column: place in centimetres, angles in thousandths … */
const P = [1, 100, 100, 100, 20, 20, 20, 1000, 1000, 1, 1, 1, 1, 1, 1, 20, 50], O = [1, 1, 1, 1, 1, 100, 100, 200, 200], N = [1, 1, 50, 50, 50, 1, 1], LO = [1, 50, 50, 50];
const KEY = 128, GAP = 0.07;
const enc = new TextEncoder(), dec = new TextDecoder();

class Out {
  buf = new Uint8Array(1 << 16); n = 0;
  private room(k: number) { if (this.n + k <= this.buf.length) return; const b = new Uint8Array(Math.max(this.buf.length * 2, this.n + k)); b.set(this.buf.subarray(0, this.n)); this.buf = b; }
  /** Whole number, small ones need one byte. */
  int(v: number) { this.room(6); let u = v < 0 ? -v * 2 - 1 : v * 2; while (u > 127) { this.buf[this.n++] = (u % 128) | 128; u = Math.floor(u / 128); } this.buf[this.n++] = u; }
  text(s: string) { const b = enc.encode(s); this.int(b.length); this.room(b.length); this.buf.set(b, this.n); this.n += b.length; }
}
class In {
  n = 0; constructor(private buf: Uint8Array) {}
  get end() { return this.n >= this.buf.length; }
  int() { let u = 0, k = 1; for (let i = 0; i < 8; i++) { const b = this.buf[this.n++]; if (b === undefined) throw new Error("cut off"); u += (b & 127) * k; if (b < 128) break; k *= 128; } return u % 2 ? -(u + 1) / 2 : u / 2; }
  text() { const l = this.int(); if (l < 0 || this.n + l > this.buf.length) throw new Error("cut off"); return dec.decode(this.buf.subarray(this.n, this.n += l)); }
  skipText() { const l = this.int(); if (l < 0 || this.n + l > this.buf.length) throw new Error("cut off"); this.n += l; }
}
/** Rows of numbers as differences to the rows before (same first number = same thing). */
function put(o: Out, rows: number[][], scale: number[], old: Map<number, number[]>) {
  o.int(rows.length); const now = new Map<number, number[]>();
  for (const r of rows) { const q = scale.map((s, i) => { const v = Math.round((r[i] ?? 0) * s); return Number.isFinite(v) ? Math.max(-2e9, Math.min(2e9, v)) : 0; }), b = old.get(q[0]); o.int(q[0]); for (let i = 1; i < q.length; i++) o.int(q[i] - (b?.[i] ?? 0)); now.set(q[0], q); }
  old.clear(); for (const [k, v] of now) old.set(k, v);
}
function get(r: In, scale: number[], old: Map<number, number[]>): number[][] {
  const n = r.int(), out: number[][] = [], now = new Map<number, number[]>(); if (n < 0 || n > 4000) throw new Error("broken");
  for (let k = 0; k < n; k++) { const id = r.int(), b = old.get(id), q = [id]; for (let i = 1; i < scale.length; i++) q.push(r.int() + (b?.[i] ?? 0)); now.set(id, q); out.push(q.map((v, i) => v / scale[i])); }
  old.clear(); for (const [k, v] of now) old.set(k, v); return out;
}
const memo = () => [new Map<number, number[]>(), new Map<number, number[]>(), new Map<number, number[]>(), new Map<number, number[]>()];

/** Writes a match down while it runs: gets every message the host sends (or a guest hears). */
export class Taper {
  private o = new Out(); private old = memo(); private frames = 0; private last = 0; private t0 = -1; private snapT = -9; private loose: Ev[] = []; private round = -1; private swap = false; marks: Mark[] = []; private people = new Map<number, Person>(); private score: [number, number] = [0, 0];
  constructor(private cfg: NetCfg) {}
  get seconds() { return this.t0 < 0 ? 0 : this.last - this.t0; } get rounds() { return this.marks.filter((m) => m.k === "end").length; } get bytes() { return this.o.n; }
  private at(t: number) { if (this.t0 < 0) { this.t0 = this.last = t; } t = Math.max(t, this.last); const d = Math.round(t * 1000) - Math.round(this.last * 1000); this.last = t; return d; }
  feed(m: HostMsg) {
    if (m.k === "go") return;
    if (m.k === "s") {
      this.loose.push(...m.e); if (m.t - this.snapT < GAP) return; this.snapT = m.t; const o = this.o, full = this.frames++ % KEY === 0; if (full) this.old = memo();
      o.int(full ? 2 : 1); o.int(this.at(m.t)); put(o, m.p, P, this.old[0]); put(o, m.o.map((r) => (r.length > 9 ? [...r.slice(0, 7), 0, 0] : r)), O, this.old[1]); put(o, m.n, N, this.old[2]); put(o, m.l ?? [], LO, this.old[3]);
      o.text(this.loose.length ? JSON.stringify(this.loose) : ""); this.loose = []; return;
    }
    const t = m.k === "w" || m.k === "e" ? m.t : this.last; this.o.int(0); this.o.int(this.at(t < 0 ? 0 : t)); this.o.int(m.k === "w" ? 0 : m.k === "e" ? 1 : m.k === "c" ? 2 : 3); this.o.text(JSON.stringify(m));
    if (m.k === "w") { this.score = [...m.sc]; this.swap = m.sw; for (const p of m.p) this.people.set(p.i, { id: p.i, name: p.n, squad: p.q, bot: !!p.b }); if (m.rd !== this.round && !m.wa) { this.round = m.rd; this.marks.push({ t, k: "round", n: m.rd, score: [...m.sc] }); } }
    if (m.k === "e") for (const e of m.e) { if (e.t === "kill") this.marks.push({ t, k: "kill", by: e.killer, who: e.victim, w: e.w, head: e.head, s: ((this.people.get(e.killer)?.squad ?? 0) ^ (this.swap ? 1 : 0)) as 0 | 1 }); else if (e.t === "round") this.marks.push({ t, k: "end", side: e.side }); else if (e.t === "plant" || e.t === "defused" || e.t === "boom") this.marks.push({ t, k: e.t }); }
  }
  async file(me: number, date: number): Promise<Uint8Array> {
    const raw = this.o.buf.slice(0, this.o.n), body = await squeeze(raw), head: Head = { v: 1, cfg: this.cfg, date, t0: this.t0, t1: this.last, people: [...this.people.values()], me, score: this.score, marks: this.marks, z: body ? 1 : 0 };
    const h = enc.encode(JSON.stringify(head)), b = body ?? raw, out = new Uint8Array(8 + h.length + b.length); out.set([78, 80, 82, 49]); new DataView(out.buffer).setUint32(4, h.length); out.set(h, 8); out.set(b, 8 + h.length); return out;
  }
}
async function squeeze(b: Uint8Array): Promise<Uint8Array | null> { if (typeof CompressionStream === "undefined") return null; return new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer()); }
const MOST = 160e6;
async function open(b: Uint8Array): Promise<Uint8Array> {
  const r = new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(), parts: Uint8Array[] = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MOST) { void r.cancel(); throw new Error("too big"); } parts.push(value); }
  const out = new Uint8Array(n); let k = 0; for (const p of parts) { out.set(p, k); k += p.length; } return out;
}
/** Only the head: enough for the list. A file may come from anybody, so everything is looked at. */
export function readHead(f: Uint8Array): { head: Head; at: number } | null {
  try {
    if (f.length < 12 || f[0] !== 78 || f[1] !== 80 || f[2] !== 82 || f[3] !== 49) return null; const l = new DataView(f.buffer, f.byteOffset).getUint32(4); if (l > 4e6 || 8 + l > f.length) return null;
    const h = JSON.parse(dec.decode(f.subarray(8, 8 + l))) as Head, cfg = cleanCfg(h.cfg), fin = Number.isFinite; if (!cfg || h.v !== 1 || !fin(h.t0) || !fin(h.t1) || h.t1 < h.t0 || !Array.isArray(h.people) || !Array.isArray(h.marks) || !Array.isArray(h.score)) return null;
    const people = h.people.slice(0, 32).map((p) => ({ id: Number(p.id) | 0, name: String(p.name).slice(0, 24), squad: (p.squad ? 1 : 0) as 0 | 1, bot: !!p.bot })), marks = h.marks.filter((m) => m && fin(m.t) && ["round", "end", "plant", "defused", "boom", "kill"].includes(m.k)).slice(0, 5000).map((m) => (m.k === "kill" ? { t: m.t, k: m.k, by: Number(m.by) | 0, who: Number(m.who) | 0, w: String(m.w) as KillWith, head: !!m.head, s: (m.s ? 1 : 0) as 0 | 1 } : m.k === "round" ? { t: m.t, k: m.k, n: Number(m.n) | 0, score: [Number(m.score?.[0]) | 0, Number(m.score?.[1]) | 0] as [number, number] } : m.k === "end" ? { t: m.t, k: m.k, side: (m.side ? 1 : 0) as 0 | 1 } : { t: m.t, k: m.k }));
    return { head: { v: 1, cfg, date: fin(h.date) ? h.date : 0, t0: h.t0, t1: h.t1, people, me: Number(h.me) | 0, score: [Number(h.score[0]) | 0, Number(h.score[1]) | 0], marks, z: h.z ? 1 : 0 }, at: 8 + l };
  } catch { return null; }
}

/** The best moments: several kills by one person in a short time, best first. */
export interface Scene { t0: number; t1: number; by: number; n: number; heads: number }
export function scenes(h: Pick<Head, "marks" | "people">, most = 8): Scene[] {
  const squad = new Map(h.people.map((p) => [p.id, p.squad])), open = new Map<number, Scene>(), all: Scene[] = [];
  for (const m of h.marks) {
    if (m.k === "round") open.clear(); if (m.k !== "kill" || m.by === m.who || !squad.has(m.by)) continue; // a round over = the scene is over
    const s = open.get(m.by); if (s && m.t - s.t1 < 9) { s.t1 = m.t; s.n++; s.heads += Number(m.head); } else { const n: Scene = { t0: m.t, t1: m.t, by: m.by, n: 1, heads: Number(m.head) }; open.set(m.by, n); all.push(n); }
  }
  return all.filter((s) => s.n > 1).sort((a, b) => b.n * 3 + b.heads - (a.n * 3 + a.heads) || a.t1 - a.t0 - (b.t1 - b.t0)).slice(0, most);
}

interface Rec { t: number; at: number; /** 0 frame, 1 full frame, 2 state, 3 events, 4 cloud, 5 look */ k: number }
/** Plays a recording. `game` is a new one after every jump. */
export class Replay {
  guest!: NetGuest; t = 0; private r: In; private recs: Rec[] = []; private i = 0; private old = memo(); done = false;
  private constructor(public head: Head, body: Uint8Array) {
    this.r = new In(body); const r = this.r; let t = head.t0; const skip = (cols: number) => { const n = r.int(); if (n < 0 || n > 4000) throw new Error("broken"); for (let k = n * cols; k > 0; k--) r.int(); };
    while (!r.end) { const at = r.n, k = r.int(); t += r.int() / 1000; if (k === 0) { const kind = r.int(); r.skipText(); this.recs.push({ t, at, k: 2 + kind }); } else { skip(P.length); skip(O.length); skip(N.length); skip(LO.length); r.skipText(); this.recs.push({ t, at, k: k === 2 ? 1 : 0 }); } }
    if (!this.recs.some((x) => x.k === 1) || !this.recs.some((x) => x.k === 2)) throw new Error("empty"); this.seek(head.t0);
  }
  static async open(f: Uint8Array): Promise<Replay | null> { const h = readHead(f); if (!h) return null; try { const b = f.subarray(h.at); return new Replay(h.head, h.head.z ? await open(b) : b); } catch { return null; } }
  get game(): Game { return this.guest.g; } get length() { return this.head.t1 - this.head.t0; } get pos() { return Math.max(0, Math.min(this.length, this.t - this.head.t0)); }
  private msg(x: Rec): HostMsg | null {
    const r = this.r; r.n = x.at; r.int(); r.int();
    if (x.k > 1) { r.int(); const m = JSON.parse(r.text()) as HostMsg; if (m.k === "w") for (const p of (m as Slow).p) { p.n = String(p.n).slice(0, 24); } return m.k === "w" || m.k === "e" || m.k === "c" || m.k === "wr" ? m : null; }
    if (x.k === 1) this.old = memo(); const p = get(r, P, this.old[0]), o = get(r, O, this.old[1]), n = get(r, N, this.old[2]), l = get(r, LO, this.old[3]), e = r.text();
    return { k: "s", t: x.t, a: {}, p, o, n, l, e: e ? JSON.parse(e) as Ev[] : [] } as Snap;
  }
  /** Jump to a moment on the clock of the match. */
  seek(t: number) {
    t = Math.max(this.head.t0, Math.min(this.head.t1 - 0.1, t)); this.done = false; const R = this.recs; this.guest = new NetGuest(this.head.cfg, -1, -1, () => undefined, () => undefined); const n = this.guest; let hi = 0; while (hi < R.length && R[hi].t <= t) hi++; hi = Math.max(hi, R.findIndex((x) => x.k === 2) + 1);
    const looks = new Map<number, Rec>(); let state: Rec | undefined, key = -1;
    for (let i = 0; i < hi; i++) { const x = R[i]; if (x.k === 1) key = i; else if (x.k === 2) state = x; }
    const w = this.msg(state!)!; n.message(w, state!.t);
    for (let i = 0; i < hi; i++) { const x = R[i]; if (x.k === 5) { const m = this.msg(x); if (m?.k === "wr") looks.set(m.id, x); } else if (x.k === 4 && t - x.t < 40) n.message(this.msg(x)!, x.t); }
    for (const x of looks.values()) n.message(this.msg(x)!, x.t);
    n.g.floodLevel = n.g.world.flood = (w as Slow).fl; this.i = key < 0 ? 0 : key;
    if (key >= 0) { for (; this.i < hi; this.i++) if (R[this.i].k < 2) { const m = this.msg(R[this.i]) as Snap; m.e = []; n.message(m, m.t); } } else for (; this.i < hi; this.i++) if (R[this.i].k < 2) n.message(this.msg(R[this.i])!, R[this.i].t);
    this.t = t; n.g.time = t; n.g.events.length = 0; this.feed(); n.tick(emptyInput(), t); for (const p of n.g.players) { p.px = p.x; p.py = p.y; p.pz = p.z; } n.g.events.length = 0;
  }
  private feed() { const R = this.recs; while (this.i < R.length && R[this.i].t <= this.t) { const x = R[this.i++], m = this.msg(x); if (m) this.guest.message(m, x.t); } }
  /** One tick of the match. */
  tick() { if (this.t >= this.head.t1) { this.done = true; return; } this.t += TIMES.tick; this.feed(); this.guest.tick(emptyInput(), this.t); }
}
