// Direct link between two friends WITHOUT the cloud (3.205). One friend makes an invitation (a link or code), sends it with any
// messenger, the other sends an answer code back – from then on both browsers talk to each other over a WebRTC data channel.
// Chat, invites, two-player rooms and the set-up of voice calls all run over it. It lasts as long as both pages stay open.
import { ROOM_RX, registerRoom, type RoomSocket } from "./play-online";
import { validMsgId, newMsgId } from "./friend-chat";

export interface Token { t: "o" | "a"; c: string; n: string; id: string; sdp: string }
export const TOKEN_RX = /D[01]\.[A-Za-z0-9_-]{20,}/;
const MAX_TOKEN = 9000, MAX_PLAIN = 20_000;
const ICE: RTCIceServer[] = [{ urls: "stun:stun.cloudflare.com:3478" }]; // only asked for our own address; in the same WLAN it works without

const toB64 = (b: Uint8Array) => { let s = ""; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const r = new Blob([data as BlobPart]).stream().pipeThrough(stream as unknown as ReadableWritablePair<Uint8Array, Uint8Array>).getReader();
  const parts: Uint8Array[] = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX_PLAIN) { void r.cancel(); throw new Error("too big"); } parts.push(value); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
export async function encodeToken(x: Token): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(x));
  try { return "D1." + toB64(await pipe(raw, new CompressionStream("deflate-raw"))); } catch { return "D0." + toB64(raw); }
}
/** Finds and checks a connection code in any pasted text (a link, a whole message, the bare code). */
export async function decodeToken(text: string): Promise<Token | null> {
  const m = TOKEN_RX.exec(text); if (!m || m[0].length > MAX_TOKEN) return null;
  try {
    const b = fromB64(m[0].slice(3)), plain = m[0][1] === "1" ? await pipe(b, new DecompressionStream("deflate-raw")) : b;
    const x = JSON.parse(new TextDecoder().decode(plain)) as Token;
    if ((x.t !== "o" && x.t !== "a") || typeof x.c !== "string" || !ROOM_RX.test(x.c) || typeof x.n !== "string" || !validMsgId(x.id)) return null;
    if (typeof x.sdp !== "string" || !x.sdp.startsWith("v=0")) return null;
    return { t: x.t, c: x.c, n: x.n.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 24), id: x.id, sdp: x.sdp };
  } catch { return null; }
}

// ---------------------------------------------------------------------------------- links

interface Link { code: string; pc: RTCPeerConnection; dc: RTCDataChannel; up: boolean }
interface Hooks { me: () => { c: string; n: string }; onUp: (code: string, name: string) => void; onDown: (code: string) => void; onMsg: (code: string, d: unknown) => void }
let hooks: Hooks | null = null;
export const configureDirect = (h: Hooks) => { hooks = h; };
const links = new Map<string, Link>();
let waiting: { id: string; pc: RTCPeerConnection; dc: RTCDataChannel } | null = null;

export const directSupported = () => typeof RTCPeerConnection !== "undefined";
export const directUp = (code: string) => !!links.get(code)?.up;
const raw = (code: string, o: unknown): boolean => { const l = links.get(code); if (!l?.up) return false; try { l.dc.send(JSON.stringify(o)); return true; } catch { return false; } };
export const sendDirect = (code: string, d: unknown) => raw(code, { d });
export function closeDirect(code: string) { const l = links.get(code); if (l) { try { l.pc.close(); } catch { /* gone */ } down(l); links.delete(code); } }

// leaving the page: the friend sees it at once instead of after a timeout
if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("pagehide", () => { for (const c of [...links.keys()]) closeDirect(c); });

/** Resolves when all own addresses are known (or after a few seconds with those found so far). */
export const gathered = (p: RTCPeerConnection, ms = 4000) => new Promise<void>((res) => {
  if (p.iceGatheringState === "complete") return res();
  const done = () => { clearTimeout(t); p.removeEventListener("icegatheringstatechange", chk); res(); };
  const chk = () => { if (p.iceGatheringState === "complete") done(); };
  const t = setTimeout(done, ms);
  p.addEventListener("icegatheringstatechange", chk);
});
function newPc() { const pc = new RTCPeerConnection({ iceServers: ICE }); return { pc, dc: pc.createDataChannel("nexus", { negotiated: true, id: 7 }) }; }

function down(l: Link) { if (!l.up) return; l.up = false; if (links.get(l.code) !== l) return; for (const r of rooms.values()) if (r.code === l.code) r.lost(); hooks?.onDown(l.code); }
function adopt(code: string, name: string, pc: RTCPeerConnection, dc: RTCDataChannel) {
  const old = links.get(code), l: Link = { code, pc, dc, up: false };
  links.set(code, l); if (old) { try { old.pc.close(); } catch { /* gone */ } }
  const check = () => {
    const ok = dc.readyState === "open" && pc.connectionState === "connected";
    if (ok && !l.up) { l.up = true; if (links.get(code) === l) hooks?.onUp(code, name); } else if (!ok) down(l);
  };
  pc.onconnectionstatechange = check; dc.onopen = check; dc.onclose = check;
  dc.onmessage = (e) => {
    if (typeof e.data !== "string" || e.data.length > 16_384 || links.get(code) !== l) return;
    let f: { d?: unknown; rm?: string; k?: string; n?: string }; try { f = JSON.parse(e.data); } catch { return; }
    if (typeof f?.rm === "string") { const r = rooms.get(f.rm); if (r?.code === code) r.receive(f); } else if (f?.d !== undefined) hooks?.onMsg(code, f.d);
  };
  check();
}

/** Step 1: an invitation code. Making a new one drops an unanswered earlier one. */
export async function makeInvite(): Promise<string> {
  cancelInvite();
  const { pc, dc } = newPc(), id = newMsgId(), me = hooks!.me(), mine = { id, pc, dc };
  waiting = mine;
  await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
  return encodeToken({ t: "o", ...me, id, sdp: pc.localDescription!.sdp });
}
export function cancelInvite() { if (waiting) { try { waiting.pc.close(); } catch { /* gone */ } waiting = null; } }
/** Step 2 (the friend): takes the invitation, returns the answer code to send back. */
export async function answerInvite(x: Token): Promise<string> {
  const { pc, dc } = newPc();
  try { await pc.setRemoteDescription({ type: "offer", sdp: x.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc); }
  catch (e) { pc.close(); throw e; }
  adopt(x.c, x.n, pc, dc);
  return encodeToken({ t: "a", ...hooks!.me(), id: x.id, sdp: pc.localDescription!.sdp });
}
/** Step 3: the answer belongs to the invitation that is still open here, or false. */
export async function acceptAnswer(x: Token): Promise<boolean> {
  const w = waiting; if (!w || w.id !== x.id) return false;
  await w.pc.setRemoteDescription({ type: "answer", sdp: x.sdp });
  waiting = null; adopt(x.c, x.n, w.pc, w.dc); return true;
}

// The same three steps without codes: friends-live carries the messages through the cloud while it is there (3.208).
const offers = new Map<string, { id: string; pc: RTCPeerConnection; dc: RTCDataChannel }>();
export async function offerTo(code: string, id: string): Promise<string> {
  const { pc, dc } = newPc(), mine = { id, pc, dc }; dropOffer(code); offers.set(code, mine);
  setTimeout(() => { if (offers.get(code) === mine) dropOffer(code); }, 40_000);
  await pc.setLocalDescription(await pc.createOffer()); await gathered(pc, 2500);
  return pc.localDescription!.sdp;
}
function dropOffer(code: string) { const o = offers.get(code); if (o) { offers.delete(code); try { o.pc.close(); } catch { /* gone */ } } }
export async function answerFrom(code: string, name: string, sdp: string): Promise<string> {
  const { pc, dc } = newPc();
  try { await pc.setRemoteDescription({ type: "offer", sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc, 2500); }
  catch (e) { pc.close(); throw e; }
  if (directUp(code)) { pc.close(); throw new Error("already connected"); }
  adopt(code, name, pc, dc); return pc.localDescription!.sdp;
}
export async function acceptFrom(code: string, name: string, id: string, sdp: string): Promise<void> {
  const o = offers.get(code); if (!o || o.id !== id) return;
  offers.delete(code);
  try { await o.pc.setRemoteDescription({ type: "answer", sdp }); } catch { o.pc.close(); return; }
  if (directUp(code)) o.pc.close(); else adopt(code, name, o.pc, o.dc);
}

// ---------------------------------------------------------------------------------- two-player rooms over a link

/** Behaves like a room of the cloud (hello / peers / msg frames) for exactly two players; the inviter has seat 0. */
export class DirectRoom {
  private sock: (RoomSocket & { closed?: boolean }) | null = null; private name = ""; private other: string | null = null;
  constructor(readonly code: string, readonly room: string, readonly seat: 0 | 1, private tx: (o: unknown) => boolean) {}
  private peers() { const l = [{ seat: this.seat as number, name: this.name }]; if (this.other !== null) l.push({ seat: 1 - this.seat, name: this.other }); return l.sort((a, b) => a.seat - b.seat); }
  private emit(f: unknown) { this.sock?.onmessage?.({ data: JSON.stringify(f) }); }
  open(name: string): RoomSocket {
    if (this.sock) this.sock.close();
    this.name = name;
    const s: RoomSocket & { closed?: boolean } = {
      readyState: 0, onmessage: null, onclose: null,
      send: (t) => { if (s.closed) return; const f = JSON.parse(t) as { t: string; d?: unknown }; if (f.t === "msg") this.tx({ rm: this.room, k: "msg", d: f.d }); },
      close: () => { if (s.closed) return; s.closed = true; s.readyState = 3; if (this.sock === s) { this.sock = null; this.tx({ rm: this.room, k: "bye" }); } s.onclose?.(); },
    };
    this.sock = s;
    setTimeout(() => {
      if (s.closed) return;
      s.readyState = 1; this.emit({ t: "hello", seat: this.seat, peers: this.peers() });
      if (!this.tx({ rm: this.room, k: "join", n: name })) this.lost();
    }, 0);
    return s;
  }
  receive(f: { k?: string; n?: unknown; d?: unknown }) {
    if (f.k === "join" || f.k === "here") {
      this.other = String(f.n ?? "").replace(/[\u0000-\u001f<>]/g, "").slice(0, 24) || "Gast";
      if (f.k === "join" && this.sock?.readyState === 1) this.tx({ rm: this.room, k: "here", n: this.name });
      if (this.sock?.readyState === 1) this.emit({ t: "peers", peers: this.peers() });
    } else if (f.k === "bye") { this.other = null; if (this.sock?.readyState === 1) this.emit({ t: "peers", peers: this.peers() }); }
    else if (f.k === "msg" && this.sock?.readyState === 1) this.emit({ t: "msg", from: 1 - this.seat, d: f.d });
  }
  lost() { this.other = null; this.sock?.close(); }
}
const rooms = new Map<string, DirectRoom>();
/** Both sides call this for an invite that went over the direct link, before the game page opens. */
export function openDirectRoom(code: string, room: string, host: boolean) {
  const r = new DirectRoom(code, room, host ? 0 : 1, (o) => raw(code, o));
  rooms.set(room, r); registerRoom(room, (name) => r.open(name));
}
