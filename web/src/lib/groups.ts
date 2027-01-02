// Groups live: one line per group to its room, the history on this device, and what somebody missed comes from any member who is there
// (group-core.ts has the rules and the encryption). Pictures travel through the room in small sealed pieces, clips straight from device to device.
import { useSyncExternalStore } from "react";
import { Entry, Group, mergeEntries, missingFor, openSealed, parseGroup, seal, validEntry, validGroup, type Vote } from "./group-core";
import { newMsgId, validMsgId } from "./friend-chat";
import { friendAway, isFriend, friendName, mailTo, myCode, myName } from "./friends-live";
import { giveFile, wantFile, type Fetching } from "./file-pipe";
import { ROOM_RX, roomUrl } from "./play-online";
import { myRing, type Ring, sendRingTo, tellRing, validRing } from "./ring";
import { readJson, writeJson } from "./rpc";

export interface Member { c: string; n: string; r?: Ring | null }
export interface GroupView { g: Group; entries: Entry[]; members: Member[]; online: string[]; open: boolean; unread: number }
interface Stored { entries: Entry[]; members: Member[]; read: number }
const LIST = "pgl.groups", DATA = (room: string) => "pgl.g." + room; export const MAX_GROUPS = 8;
type Pay = { t: "hi"; me: Member; have: string[]; re?: 1 } | { t: "old"; e: unknown[] } | { t: "e"; e: unknown } | { t: "pq"; id: string } | { t: "pc"; id: string; i: number; of: number; d: string } | { t: "pn"; id: string } | { t: "fo"; s: string; id: string; sdp: string } | { t: "fa"; s: string; sdp: string } | { t: "fn"; s: string };

const list = () => (readJson<Group[]>(LIST) ?? []).filter(validGroup).slice(0, MAX_GROUPS);
const rooms = new Map<string, Room>(); const ls = new Set<() => void>(); let snap: GroupView[] = [], started = false, looking = "";
const publish = () => { snap = [...rooms.values()].map((r) => r.view()); ls.forEach((l) => l()); };
export const useGroups = () => useSyncExternalStore((f) => { ls.add(f); return () => { ls.delete(f); }; }, () => snap);
let told: ((g: Group, e: Entry) => void) | null = null; export const onGroupNews = (f: typeof told) => { told = f; };

// ---- pictures and clips on this device
const db = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open("pgl-groups", 1); r.onupgradeneeded = () => { r.result.createObjectStore("pics"); r.result.createObjectStore("files"); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
type Store = "pics" | "files"; const CAP = { pics: 200, files: 12 };
async function keep(s: Store, id: string, b: Blob) { try { const d = await db(), t = d.transaction(s, "readwrite"), o = t.objectStore(s); o.put(b, id); const k = o.getAllKeys(); k.onsuccess = () => { for (const old of k.result.filter((x) => x !== id).slice(0, Math.max(0, k.result.length - CAP[s]))) o.delete(old); }; await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = no; t.onabort = no; }); d.close(); return true; } catch { return false; } }
async function kept(s: Store, id: string): Promise<Blob | null> { try { const d = await db(), r = d.transaction(s).objectStore(s).get(id); const b = await new Promise<Blob | undefined>((ok, no) => { r.onsuccess = () => ok(r.result as Blob | undefined); r.onerror = no; }); d.close(); return b ?? null; } catch { return null; } }
export const hasFile = (id: string) => kept("files", id);

class Room {
  data: Stored; private ws: WebSocket | null = null; private on = true; private tries = 0; private timer = 0; private ping = 0; seat = -1; seats = new Map<number, string>();
  private pics = new Map<string, { got: string[]; n: number; ok: (b: Blob | null) => void; t: number }>(); private files = new Map<string, { f: Fetching; yes: (ok: boolean) => void }>(); private asked = new Map<string, Promise<Blob | null>>();
  constructor(public g: Group) { const d = readJson<Stored>(DATA(g.room)); this.data = { entries: (d?.entries ?? []).filter(validEntry), members: (d?.members ?? []).filter((m) => m && ROOM_RX.test(m.c)), read: d?.read ?? 0 }; this.connect(); }
  view(): GroupView { const me = myCode(); return { g: this.g, entries: this.data.entries, members: this.data.members, online: [...new Set(this.seats.values())].filter((c) => c !== me), open: this.seat >= 0, unread: this.data.entries.filter((e) => e.c !== me && e.k !== "v" && e.at > this.data.read).length }; }
  save() { writeJson(DATA(this.g.room), this.data); publish(); }
  stop() { this.on = false; window.clearTimeout(this.timer); window.clearInterval(this.ping); const s = this.ws; this.ws = null; try { s?.close(1000, "bye"); } catch { /* gone */ } }
  private me(): Member { const r = myRing(); return { c: myCode(), n: myName(), ...(r ? { r } : {}) }; }
  async say(p: Pay, to?: number) { const s = this.ws, d = { g: await seal(this.g, p) }; if (s && s === this.ws && s.readyState === 1) try { s.send(JSON.stringify(to === undefined ? { t: "msg", d } : { t: "msg", d, to })); return true; } catch { /* closing */ } return false; }
  private hi(to?: number, re?: 1) { return this.say({ t: "hi", me: this.me(), have: this.data.entries.slice(-120).map((e) => e.id), ...(re ? { re } : {}) }, to); }
  private connect() {
    const url = roomUrl(this.g.room, "group", "Mitglied"); if (!url || !this.on) return; let s: WebSocket; try { s = new WebSocket(url); } catch { this.lost(); return; } this.ws = s;
    s.onmessage = (e) => { let f: { t: string; seat?: number; peers?: { seat: number }[]; from?: number; d?: { g?: unknown } }; try { f = JSON.parse(String(e.data)); } catch { return; } if (this.ws !== s) return;
      if (f.t === "hello") { this.tries = 0; this.seat = f.seat ?? 0; this.seats.clear(); void this.hi(); publish(); }
      else if (f.t === "peers") { const now = new Set((f.peers ?? []).map((p) => p.seat)); for (const k of [...this.seats.keys()]) if (!now.has(k)) this.seats.delete(k); publish(); }
      else if (f.t === "msg" && typeof f.from === "number") { const from = f.from; void openSealed(this.g, f.d?.g).then((p) => { if (p && this.ws === s) void this.take(p as Pay, from); }); } };
    s.onclose = () => { if (this.ws === s) { this.ws = null; this.lost(); } };
    window.clearInterval(this.ping); this.ping = window.setInterval(() => { try { if (s.readyState === 1) s.send('{"t":"ping"}'); } catch { /* closing */ } }, 25_000);
  }
  private lost() { this.seat = -1; this.seats.clear(); publish(); if (this.on) this.timer = window.setTimeout(() => this.connect(), [1000, 4000, 15_000, 45_000][Math.min(this.tries++, 3)]); }
  /** New entries; `live` = just written, so it may be told. */
  add(more: unknown[], live = false) {
    const good = more.filter(validEntry).filter((e) => !this.data.entries.some((x) => x.id === e.id)); if (!good.length) return; const before = this.data.entries; this.data = { ...this.data, entries: mergeEntries(before, good) };
    if (looking === this.g.room && !document.hidden) this.data.read = Date.now(); this.save(); const me = myCode(); if (live) for (const e of good) if (e.c !== me && e.k !== "v" && looking !== this.g.room) told?.(this.g, e);
  }
  private async take(p: Pay, from: number) {
    switch (p.t) {
      case "hi": {
        if (!p.me || !ROOM_RX.test(p.me.c)) return; const m: Member = { c: p.me.c, n: String(p.me.n).slice(0, 24), ...(validRing(p.me.r) ? { r: p.me.r } : {}) }; this.seats.set(from, m.c);
        this.data = { ...this.data, members: [...this.data.members.filter((x) => x.c !== m.c), m].slice(-40) }; this.save(); void tellGroups();
        if (!p.re) await this.hi(from, 1);
        const miss = missingFor(this.data.entries, Array.isArray(p.have) ? p.have : []); let part: Entry[] = [], size = 0;
        for (const e of miss) { const n = JSON.stringify(e).length * 1.2; if (size + n > 4500 && part.length) { await this.say({ t: "old", e: part }, from); part = []; size = 0; } part.push(e); size += n; } if (part.length) await this.say({ t: "old", e: part }, from); return;
      }
      case "old": if (Array.isArray(p.e)) this.add(p.e); return;
      case "e": this.add([p.e], true); return;
      case "pq": { const b = validMsgId(p.id) ? await kept("pics", p.id) : null; if (!b) { await this.say({ t: "pn", id: p.id }, from); return; } const u = new Uint8Array(await b.arrayBuffer()), N = 3000, of = Math.ceil(u.length / N); for (let i = 0; i < of; i++) { let s = ""; for (const x of u.subarray(i * N, (i + 1) * N)) s += String.fromCharCode(x); await this.say({ t: "pc", id: p.id, i, of, d: btoa(s) }, from); if (i % 6 === 5) await new Promise((r) => window.setTimeout(r, 40)); } return; }
      case "pn": { const w = this.pics.get(p.id); if (w) { this.pics.delete(p.id); window.clearTimeout(w.t); w.ok(null); } return; }
      case "pc": {
        const w = this.pics.get(p.id); if (!w || !(p.of > 0 && p.of <= 200 && p.i >= 0 && p.i < p.of) || typeof p.d !== "string") return; if (w.got[p.i] === undefined) { w.got[p.i] = p.d; w.n++; } window.clearTimeout(w.t); w.t = window.setTimeout(() => { this.pics.delete(p.id); w.ok(null); }, 8000);
        if (w.n === p.of) { this.pics.delete(p.id); window.clearTimeout(w.t); try { const parts = w.got.map((x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0))); w.ok(new Blob(parts, { type: "image/jpeg" })); } catch { w.ok(null); } } return;
      }
      case "fo": { const b = validMsgId(p.id) && typeof p.sdp === "string" && p.sdp.startsWith("v=0") ? await kept("files", p.id) : null; if (!b) { await this.say({ t: "fn", s: p.s }, from); return; } try { await this.say({ t: "fa", s: p.s, sdp: await giveFile(p.sdp, b) }, from); } catch { await this.say({ t: "fn", s: p.s }, from); } return; }
      case "fa": { const w = this.files.get(p.s); if (w) { this.files.delete(p.s); try { await w.f.answer(p.sdp); w.yes(true); } catch { w.yes(false); } } return; }
      case "fn": { const w = this.files.get(p.s); if (w) { this.files.delete(p.s); w.yes(false); } return; }
    }
  }
  private others() { return [...this.seats.keys()].filter((s) => s !== this.seat); }
  /** A picture: from this device, else from whoever is there and has it. */
  picture(id: string): Promise<Blob | null> {
    let p = this.asked.get(id); if (!p) { p = (async () => { const own = await kept("pics", id); if (own) return own; for (const s of this.others()) { const b = await new Promise<Blob | null>((ok) => { this.pics.set(id, { got: [], n: 0, ok, t: window.setTimeout(() => { this.pics.delete(id); ok(null); }, 6000) }); void this.say({ t: "pq", id }, s); }); if (b) { void keep("pics", id, b); return b; } } return null; })(); this.asked.set(id, p); void p.then((b) => { if (!b) this.asked.delete(id); }); } return p;
  }
  async file(f: NonNullable<Entry["file"]>, on: (p: number) => void): Promise<Blob> {
    const own = await kept("files", f.id); if (own) return own; const s0 = this.others(); if (!s0.length) throw new Error("Gerade ist niemand da, der den Clip hat.");
    let why = "Gerade ist niemand da, der den Clip hat.";
    for (const s of s0) { const id = newMsgId(), w = await wantFile(f.size, f.type, on), yes = await new Promise<boolean>((ok) => { const t = window.setTimeout(() => { this.files.delete(id); ok(false); }, 9000); this.files.set(id, { f: w, yes: (x) => { window.clearTimeout(t); ok(x); } }); void this.say({ t: "fo", s: id, id: f.id, sdp: w.sdp }, s); }); if (!yes) { w.stop(); continue; } try { const b = await w.done; await keep("files", f.id, b); return b; } catch (e) { why = (e as Error).message || why; } }
    throw new Error(why);
  }
}

const tellGroups = () => tellRing(null, [...rooms.values()].map((r) => ({ r: r.g.room, n: r.g.name })));
export function startGroups() {
  started = true; const want = list(); for (const [k, r] of rooms) if (!want.some((g) => g.room === k && g.key === r.g.key)) { r.stop(); rooms.delete(k); } for (const g of want) { const r = rooms.get(g.room); if (r) r.g = g; else rooms.set(g.room, new Room(g)); } publish(); if (rooms.size) void tellGroups();
}
export function joinGroup(g: Group): string | null {
  const l = list(); if (l.some((x) => x.room === g.room)) return null; if (l.length >= MAX_GROUPS) return "Höchstens 8 Gruppen."; writeJson(LIST, [...l, g]); startGroups(); return null;
}
export function leaveGroup(room: string) { writeJson(LIST, list().filter((g) => g.room !== room)); writeJson(DATA(room), null); startGroups(); }
export function renameGroup(room: string, name: string) { if (!name.trim()) return; writeJson(LIST, list().map((g) => (g.room === room ? { ...g, name: name.trim().slice(0, 30) } : g))); startGroups(); }
export const groupByLink = parseGroup;
/** The group on the screen: what comes in counts as read. */
export function lookAt(room: string) { looking = room; const r = rooms.get(room); if (r) { r.data = { ...r.data, read: Date.now() }; r.save(); } }
export const groupUnread = () => snap.reduce((n, v) => n + v.unread, 0);

const words = (e: Entry) => (e.k === "p" ? `Wer hat Zeit? ${e.x}` : e.k === "c" ? "hat einen Clip geschickt" : e.pic && !e.x ? "hat ein Bild geschickt" : e.x ?? "");
async function post(room: string, e: Omit<Entry, "id" | "c" | "n" | "at">): Promise<boolean> {
  const r = rooms.get(room); if (!r) return false; const x: Entry = { id: newMsgId(), c: myCode(), n: myName(), at: Date.now(), ...e }; if (!validEntry(x)) return false; r.add([x]); await r.say({ t: "e", e: x });
  if (x.k === "v") return true; const here = new Set(r.seats.values()), sealed = await seal(r.g, x);
  // Whoever is not in the room right now: rung, if they allow it. Without that the message waits on the members' devices.
  for (const m of r.data.members) { if (m.c === x.c || here.has(m.c)) continue; if (isFriend(m.c) && friendAway(m.c)) mailTo(m.c, { a: "gm", n: myName(), c: myCode(), r: room, e: sealed }); else if (m.r) void sendRingTo(m.r, { k: "group", n: myName(), c: myCode(), r: room, e: sealed, x: words(x).slice(0, 200) }); }
  return true;
}
export const writeGroup = (room: string, x: string) => post(room, { k: "m", x: x.replace(/\s+/g, " ").trim().slice(0, 500) });
export const askGroup = (room: string, x: string) => post(room, { k: "p", x: x.trim().slice(0, 100) });
export const voteGroup = (room: string, ask: string, v: Vote) => post(room, { k: "v", ask, v });
/** Makes a picture small enough and sends it. */
export async function pictureToGroup(room: string, f: Blob, x = ""): Promise<boolean> {
  const b = await createImageBitmap(f); let side = 1280, q = 0.74, out: Blob | null = null, w = 0, h = 0;
  for (let i = 0; i < 6; i++) { const s = Math.min(1, side / Math.max(b.width, b.height)); w = Math.max(1, Math.round(b.width * s)); h = Math.max(1, Math.round(b.height * s)); const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(b, 0, 0, w, h); out = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", q)); if (out && out.size <= 260_000) break; side *= 0.8; q -= 0.05; }
  b.close(); if (!out) return false; const id = newMsgId(); await keep("pics", id, out); return post(room, { k: "m", ...(x.trim() ? { x: x.trim().slice(0, 500) } : {}), pic: { id, w, h } });
}
export async function clipToGroup(room: string, b: Blob, name: string): Promise<string | null> {
  if (b.size > 300 * 1024 * 1024) return "Der Clip ist zu groß (höchstens 300 MB)."; const id = newMsgId(); if (!(await keep("files", id, b))) return "Auf diesem Gerät ist nicht genug Platz für den Clip."; return (await post(room, { k: "c", file: { id, name: name.slice(0, 200), size: b.size, type: b.type || "video/mp4" } })) ? null : "Der Clip ließ sich nicht senden.";
}
export const groupPicture = (room: string, id: string) => rooms.get(room)?.picture(id) ?? Promise.resolve(null);
export const groupFile = (room: string, f: NonNullable<Entry["file"]>, on: (p: number) => void) => rooms.get(room)?.file(f, on) ?? Promise.reject(new Error("Diese Gruppe gibt es hier nicht mehr."));
/** An entry that came another way (rung, or through the Android app). */
export async function takeMail(d: { r: string; e: string }) { if (!started) startGroups(); const r = rooms.get(d.r); const e = r && await openSealed(r.g, d.e); if (r && e) r.add([e], true); }
export const memberName = (m: { c: string; n: string }) => (isFriend(m.c) ? friendName(m.c) : m.n);
