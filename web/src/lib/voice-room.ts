// "Sprachkanal": several friends talk at once, like in a voice channel on Discord – with screen, camera, soundboard and reactions. Every device talks
// straight to every other one (WebRTC); the cloud room only passes the messages that set the lines up and never hears anything.
// A channel is a room code (6) plus a secret (10). Only who knows the secret can sign those messages (HMAC), so a guessed room code is worth nothing.
import { useSyncExternalStore } from "react";
import { CallMedia, NO_MEDIA, pickCamera, pickScreen, type MediaState, type Share } from "./call-media";
import { SoundMix, type CallSound } from "./call-sounds";
import { ICE_SERVERS, REACTIONS, TALK_LEVEL } from "./friend-call";
import { gathered } from "./friend-direct";
import { appCall } from "./nexus-app";
import { newRoomCode, ROOM_ALPHABET, ROOM_RX, roomUrl } from "./play-online";
import { readJson, writeJson } from "./rpc";
import { hmacSha256, toHex, utf8 } from "./sha256";

const KEY_RX = /^[A-HJ-NP-Z2-9]{10}$/;
import { newer, placeNow, validWatch, type Watch } from "./watch-sync";
export interface Channel { room: string; key: string; name: string; /** the channel of a group: not kept in the list */ group?: boolean }
export interface Person { seat: number; name: string; up: boolean; talks: boolean; muted: boolean; media: MediaState }
export interface VoiceSnap { phase: "off" | "joining" | "in"; channel: Channel | null; muted: boolean; deaf: boolean; talks: boolean; people: Person[]; mine: Partial<Record<Share, MediaStream>>; react: { id: number; e: string; who: string } | null; error: string; /** watched together */ watch: Watch | null; /** JARVIS in the channel: the last question and answer */ jarvis: { id: number; who: string; q: string; a: string } | null }

// ---- channels of this device
const MINE = "pgl.voice.mine", SAVED = "pgl.voice.saved";
const secret = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => ROOM_ALPHABET[b % ROOM_ALPHABET.length]).join("");
const good = (c: unknown): c is Channel => { const x = c as Channel; return !!x && ROOM_RX.test(x.room) && KEY_RX.test(x.key) && typeof x.name === "string"; };
export function myChannel(owner: string): Channel { const c = readJson<Channel>(MINE); if (good(c)) return c; const n = { room: newRoomCode(), key: secret(), name: owner }; writeJson(MINE, n); return n; }
/** A new secret: links given out before stop working. */
export function renewChannel(owner: string): Channel { writeJson(MINE, null); return myChannel(owner); }
export const savedChannels = (): Channel[] => (readJson<Channel[]>(SAVED) ?? []).filter(good).slice(0, 12);
export const forgetChannel = (room: string) => writeJson(SAVED, savedChannels().filter((c) => c.room !== room));
export const channelCode = (c: Channel) => c.room + c.key;
/** Reads a pasted link or code. */
export function parseChannel(text: string, name = ""): Channel | null {
  const m = /voice=([A-Za-z0-9]{16})/.exec(text) ?? /^\s*([A-Za-z0-9]{6}[\s-]?[A-Za-z0-9]{10})\s*$/.exec(text); if (!m) return null;
  const s = m[1].replace(/[\s-]/g, "").toUpperCase(), n = /[?&]n=([^&#]+)/.exec(text)?.[1]; let who = name; try { if (n) who = decodeURIComponent(n).slice(0, 24); } catch { /* as it is */ }
  const c = { room: s.slice(0, 6), key: s.slice(6), name: who }; return good(c) ? c : null;
}
export const channelLink = (c: Channel) => `${typeof location !== "undefined" ? location.href.split("#")[0] : ""}#/friends?tab=live&voice=${channelCode(c)}&n=${encodeURIComponent(c.name)}`;

// ---- state
const OFF: VoiceSnap = { phase: "off", channel: null, muted: false, deaf: false, talks: false, people: [], mine: {}, react: null, error: "", watch: null, jarvis: null };
let snap = OFF; const listeners = new Set<() => void>();
const set = (p: Partial<VoiceSnap>) => { snap = { ...snap, ...p }; listeners.forEach((l) => l()); };
export const useVoice = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => snap);
export const voiceNow = () => snap;
let notice: ((text: string, name: string) => void) | null = null;
export const onVoiceNotice = (f: (text: string, name: string) => void) => { notice = f; };

interface Sig { v: "o" | "a"; id: string; sdp: string; p: string }
/** The signature binds the message to its two seats and its content. */
export const proofOf = (key: string, kind: string, id: string, from: number, to: number, sdp: string) => toHex(hmacSha256(utf8(key), utf8(`voice|${kind}|${id}|${from}|${to}|${sdp}`)));
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

let ws: WebSocket | null = null, seat = -1, myName = "", roomKey = "", tries = 0, retry: number | undefined, ping: number | undefined, meter: number | undefined;
let mic: MediaStream | null = null, mix: SoundMix | null = null, facing: "user" | "environment" = "user", wake: { release: () => Promise<void> } | null = null;
const lines = new Map<number, Line>();
const patch = (s: number, p: Partial<Person>) => set({ people: snap.people.map((x) => (x.seat === s ? { ...x, ...p } : x)) });
const toSeat = (d: Sig, to: number) => { try { if (ws?.readyState === 1) ws.send(JSON.stringify({ t: "msg", d, to })); } catch { /* closing */ } };

const out = (w: Watch) => ({ id: w.id, p: w.p, t: Math.round(placeNow(w) * 10) / 10, n: w.n });
/** Starts, stops or moves the common video for everybody in the channel. id "" ends it. */
export function voiceWatch(x: { id?: string; p?: boolean; t?: number }) {
  if (snap.phase !== "in") return; const w = snap.watch, n: Watch = { id: x.id ?? w?.id ?? "", p: x.p ?? w?.p ?? true, t: x.t ?? (x.id !== undefined && x.id !== w?.id ? 0 : w ? placeNow(w) : 0), n: (w?.n ?? 0) + 1, at: Date.now() }; set({ watch: n }); for (const l of lines.values()) l.tell({ w: out(n) });
}
let jno = 0; let onJarvis: ((a: string) => void) | null = null; export const onVoiceJarvis = (f: typeof onJarvis) => { onJarvis = f; };
function heardJarvis(who: string, q: string, a: string) { set({ jarvis: { id: ++jno, who, q, a } }); if (!snap.deaf) onJarvis?.(a); }
/** An answer of JARVIS for everybody: each device reads it out itself. */
export function voiceJarvis(q: string, a: string) { if (snap.phase !== "in") return; const j = { q: q.slice(0, 200), a: a.slice(0, 1200) }; for (const l of lines.values()) l.tell({ j }); heardJarvis("", j.q, j.a); }
export const voiceJarvisOff = () => set({ jarvis: null });

/** The line to one other device. The smaller seat makes the offer. */
class Line {
  pc = new RTCPeerConnection({ iceServers: ICE_SERVERS }); ctl: RTCDataChannel; media: CallMedia; audio = document.createElement("audio"); sender: RTCRtpSender; remote: MediaStream | null = null; id = ""; dead = false; private again: number | undefined;
  constructor(public other: number, public j: number | undefined) {
    const track = mix?.track ?? mic!.getAudioTracks()[0]; this.sender = this.pc.addTrack(track, mic!);
    this.ctl = this.pc.createDataChannel("ctl", { negotiated: true, id: 1 });
    this.media = new CallMedia(this.pc, seat > other, (o) => this.tell(o), (m) => { if (this.dead) return; const was = snap.people.find((x) => x.seat === other)?.media.can; patch(other, { media: m }); if (m.can && !was) this.offerShares(); });
    this.ctl.onopen = () => { this.tell({ m: snap.muted }); this.media.hello(); if (snap.watch?.id) this.tell({ w: out(snap.watch) }); };
    this.ctl.onmessage = (e) => { let o: Record<string, unknown>; try { o = JSON.parse(String(e.data)) as Record<string, unknown>; } catch { return; } if (!o || this.media.handle(o)) return; if (o.w) { if (validWatch(o.w) && newer(snap.watch, o.w)) set({ watch: { id: o.w.id, p: o.w.p, t: o.w.t, n: o.w.n, at: Date.now() } }); return; }
      if (o.j) { const j = o.j as { q?: unknown; a?: unknown }; if (typeof j.q === "string" && typeof j.a === "string") heardJarvis(snap.people.find((x) => x.seat === other)?.name ?? "", j.q.slice(0, 200), j.a.slice(0, 1200)); return; }
      if (typeof o.m === "boolean") patch(other, { muted: o.m }); else if (typeof o.r === "string" && (REACTIONS as readonly string[]).includes(o.r)) react(o.r, snap.people.find((x) => x.seat === other)?.name ?? ""); };
    this.audio.autoplay = true; this.audio.style.display = "none"; this.audio.muted = snap.deaf; document.body.appendChild(this.audio);
    this.pc.ontrack = (e) => { if (this.media.track(e, this.remote)) return; this.remote = e.streams[0] ?? null; this.audio.srcObject = this.remote ?? new MediaStream([e.track]); void this.audio.play().catch(() => undefined); };
    this.pc.onconnectionstatechange = () => {
      if (this.dead) return; const s = this.pc.connectionState;
      if (s === "connected") { window.clearTimeout(this.again); patch(other, { up: true }); }
      else if (s === "failed" || s === "disconnected") { patch(other, { up: false, talks: false }); window.clearTimeout(this.again); if (seat < other) this.again = window.setTimeout(() => { if (!this.dead && this.pc.connectionState !== "connected") renew(other); }, s === "failed" ? 300 : 4000); }
    };
    // Nothing for 15 seconds: one fresh start.
    this.again = window.setTimeout(() => { if (!this.dead && this.pc.connectionState !== "connected" && seat < other) renew(other); }, 15_000);
  }
  tell(o: object) { try { if (this.ctl.readyState === "open") this.ctl.send(JSON.stringify(o)); } catch { /* closing */ } }
  offerShares() { for (const k of ["screen", "cam"] as const) if (snap.mine[k] && !this.media.state.mine[k]) this.media.share(k, snap.mine[k]!.clone()); }
  async call() { this.id = secret(); await this.pc.setLocalDescription(await this.pc.createOffer()); await gathered(this.pc, 2500); this.say("o"); }
  say(v: "o" | "a") { if (this.dead) return; const sdp = this.pc.localDescription?.sdp ?? ""; toSeat({ v, id: this.id, sdp, p: proofOf(roomKey, v, this.id, seat, this.other, sdp) }, this.other); }
  close() { this.dead = true; window.clearTimeout(this.again); this.media.close(); this.pc.onconnectionstatechange = null; this.pc.ontrack = null; this.pc.close(); this.audio.srcObject = null; this.audio.remove(); }
}
function renew(other: number) { const old = lines.get(other); if (!old) return; old.close(); const l = new Line(other, old.j); lines.set(other, l); patch(other, { up: false, media: NO_MEDIA }); void l.call().catch(() => undefined); }

function people(peers: { seat: number; name: string; j?: number }[]) {
  const others = peers.filter((p) => p.seat !== seat), before = new Set(snap.people.map((p) => p.seat));
  for (const [s, l] of lines) { const p = others.find((x) => x.seat === s); if (!p || p.j !== l.j) { l.close(); lines.delete(s); before.delete(s); } }
  set({ people: others.map((p) => { const old = before.has(p.seat) ? snap.people.find((x) => x.seat === p.seat) : undefined; return old ? { ...old, name: p.name } : { seat: p.seat, name: p.name, up: false, talks: false, muted: false, media: NO_MEDIA }; }) });
  for (const p of others) if (!lines.has(p.seat)) { const l = new Line(p.seat, p.j); lines.set(p.seat, l); if (seat < p.seat) void l.call().catch(() => undefined); }
}
async function signal(d: Sig, from: number) {
  if (!d || (d.v !== "o" && d.v !== "a") || typeof d.sdp !== "string" || !d.sdp.startsWith("v=0") || d.sdp.length > 7000 || typeof d.id !== "string" || typeof d.p !== "string" || !same(d.p, proofOf(roomKey, d.v, d.id, from, seat, d.sdp))) return;
  let l = lines.get(from); if (!l) return;
  if (d.v === "o") {
    if (seat < from) return;
    if (l.pc.signalingState !== "stable" || l.pc.remoteDescription) { const j = l.j; l.close(); l = new Line(from, j); lines.set(from, l); patch(from, { up: false, media: NO_MEDIA }); }   // the other side starts afresh
    l.id = d.id; await l.pc.setRemoteDescription({ type: "offer", sdp: d.sdp }); await l.pc.setLocalDescription(await l.pc.createAnswer()); await gathered(l.pc, 2500); if (lines.get(from) === l) l.say("a");
  } else if (l.id === d.id && l.pc.signalingState === "have-local-offer") await l.pc.setRemoteDescription({ type: "answer", sdp: d.sdp });
}

function connect() {
  const c = snap.channel; if (!c) return; const url = roomUrl(c.room, "voice", myName, { key: reKey, seat }); if (!url) { leaveVoice(); set({ error: "Die Cloud ist für Sprachkanäle nötig und gerade nicht eingerichtet." }); return; }
  let s: WebSocket; try { s = new WebSocket(url); } catch { lost(); return; } ws = s;
  s.onmessage = (e) => {
    if (ws !== s) return; let f: { t: string; seat?: number; peers?: { seat: number; name: string; j?: number }[]; from?: number; d?: Sig; message?: string }; try { f = JSON.parse(String(e.data)); } catch { return; }
    if (f.t === "hello") { tries = 0; if (seat >= 0 && seat !== f.seat) { for (const l of lines.values()) l.close(); lines.clear(); set({ people: [] }); } seat = f.seat ?? 0; set({ phase: "in", error: "" }); people(f.peers ?? []); }
    else if (f.t === "peers") people(f.peers ?? []); else if (f.t === "msg" && f.d && typeof f.from === "number") void signal(f.d, f.from).catch(() => undefined);
    else if (f.t === "error") { const m = f.message ?? ""; leaveVoice(); set({ error: m === "Der Raum ist voll." ? "Der Kanal ist voll (höchstens 8)." : m }); }
  };
  s.onclose = () => { if (ws === s) lost(); };
  window.clearInterval(ping); ping = window.setInterval(() => { try { if (s.readyState === 1) s.send('{"t":"ping"}'); } catch { /* closing */ } }, 25_000);
}
/** The cloud is gone: who is connected goes on talking, only new people cannot come in until it is back. */
function lost() { ws = null; window.clearInterval(ping); if (!snap.channel) return; if (snap.phase === "joining" && tries > 2) { leaveVoice(); set({ error: "Der Sprachkanal ist gerade nicht erreichbar." }); return; } retry = window.setTimeout(connect, [500, 2000, 5000, 10_000][Math.min(tries++, 3)]); }
let reKey = "";

export async function joinVoice(c: Channel, name: string): Promise<string | null> {
  if (snap.phase !== "off") { if (snap.channel?.room === c.room) return null; leaveVoice(); }
  set({ ...OFF, phase: "joining", channel: c }); myName = name; roomKey = c.key; reKey = secret() + secret(); seat = -1; tries = 0;
  try { const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }); if (snap.channel !== c) { m.getTracks().forEach((t) => t.stop()); return null; } mic = m; }
  catch (e) { set(OFF); return (e as DOMException)?.name === "NotAllowedError" ? "Das Mikrofon ist nicht erlaubt – erlaube es in den Browser-Einstellungen." : "Kein Mikrofon gefunden."; }
  const mineRoom = readJson<Channel>(MINE)?.room; if (c.room !== mineRoom && !c.group) writeJson(SAVED, [c, ...savedChannels().filter((x) => x.room !== c.room)].slice(0, 12));
  appCall(true, c.name); connect();
  const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock; void wl?.request("screen").then((l) => { if (snap.channel === c) wake = l; else void l.release(); }, () => undefined);
  meter = window.setInterval(() => { for (const l of lines.values()) void l.pc.getStats().then((st) => { let mine = 0, theirs = 0; const rid = l.remote?.getAudioTracks()[0]?.id; st.forEach((r) => { if (r.type === "media-source" && r.kind === "audio" && r.trackIdentifier === l.sender.track?.id) mine = r.audioLevel ?? 0; else if (r.type === "inbound-rtp" && r.kind === "audio" && (!rid || r.trackIdentifier === rid)) theirs = r.audioLevel ?? 0; });
    const p = snap.people.find((x) => x.seat === l.other), talks = !p?.muted && theirs > TALK_LEVEL, me = mine > TALK_LEVEL && !snap.muted; if (p && p.talks !== talks) patch(l.other, { talks }); if (me !== snap.talks) set({ talks: me }); }, () => undefined); }, 600);
  return null;
}
export function leaveVoice() {
  const s = ws; ws = null; window.clearTimeout(retry); window.clearInterval(ping); window.clearInterval(meter);
  for (const l of lines.values()) l.close(); lines.clear(); for (const k of ["screen", "cam"] as const) snap.mine[k]?.getTracks().forEach((t) => { t.onended = null; t.stop(); });
  mic?.getTracks().forEach((t) => t.stop()); mic = null; mix?.close(); mix = null; void wake?.release().catch(() => undefined); wake = null; seat = -1; facing = "user"; if (snap.phase !== "off") appCall(false);
  try { s?.close(1000, "bye"); } catch { /* gone */ } set(OFF);
}
export function voiceMute() { const m = !snap.muted; mic?.getAudioTracks().forEach((t) => { t.enabled = !m; }); set({ muted: m, ...(m ? { talks: false } : {}) }); for (const l of lines.values()) l.tell({ m }); }
export function voiceDeaf() { const d = !snap.deaf; for (const l of lines.values()) l.audio.muted = d; set({ deaf: d }); }
function unshare(k: Share) { snap.mine[k]?.getTracks().forEach((t) => { t.onended = null; t.stop(); }); const mine = { ...snap.mine }; delete mine[k]; set({ mine }); for (const l of lines.values()) l.media.stop(k); }
export async function voiceShare(k: Share): Promise<string | null> {
  if (snap.phase !== "in") return null; if (snap.mine[k]) { unshare(k); return null; } const c = snap.channel;
  try { const s = await (k === "screen" ? pickScreen() : pickCamera(facing)); if (snap.channel !== c) { s.getTracks().forEach((t) => t.stop()); return null; } s.getVideoTracks()[0].onended = () => unshare(k); set({ mine: { ...snap.mine, [k]: s } }); for (const l of lines.values()) if (l.media.state.can) l.offerShares(); return null; }
  catch (e) { const n = (e as DOMException)?.name; return n === "NotAllowedError" || n === "AbortError" ? (k === "screen" ? null : "Die Kamera ist nicht erlaubt – erlaube sie in den Einstellungen.") : n === "NotFoundError" ? "Keine Kamera gefunden." : "Das hat nicht geklappt – bitte nochmal versuchen."; }
}
export async function voiceFlip() { if (!snap.mine.cam) return; facing = facing === "user" ? "environment" : "user"; unshare("cam"); await voiceShare("cam"); }
export async function voiceSound(s: CallSound): Promise<boolean> { if (snap.phase !== "in" || !mic) return false; if (!mix) { mix = new SoundMix(); mix.setMic(mic); await Promise.all([...lines.values()].map((l) => l.sender.replaceTrack(mix!.track))); } return mix.play(s, !snap.deaf); }
export const voiceStopSounds = () => mix?.stopAll();
let no = 0;
function react(e: string, who: string) { const id = ++no; set({ react: { id, e, who } }); window.setTimeout(() => { if (snap.react?.id === id) set({ react: null }); }, 2600); }
export function voiceReact(e: (typeof REACTIONS)[number]) { if (snap.phase !== "in") return; for (const l of lines.values()) l.tell({ r: e }); react(e, ""); }
if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("pagehide", () => { if (snap.phase !== "off") leaveVoice(); });
export const voiceTold = (text: string, name: string) => notice?.(text, name);
