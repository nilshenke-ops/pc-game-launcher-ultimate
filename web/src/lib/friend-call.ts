// Voice calls between friends (3.200): audio goes straight from device to device (WebRTC). The Nexus cloud only forwards the
// few connection messages (offer / answer / end) through the friends' presence rooms – it never sees or stores the voice.
// Without the cloud the same messages run over a direct link (friend-direct.ts).
// A public STUN server helps both devices find each other; there is no relay server, so a few strict networks (some mobile
// carriers, company networks) cannot connect – the call then ends with an honest message.
import { useSyncExternalStore } from "react";
import { ROOM_RX } from "./play-online";
import { newMsgId, validMsgId } from "./friend-chat";
import { gathered } from "./friend-direct";
import { CallMedia, NO_MEDIA, pickCamera, pickScreen, type MediaState, type Share } from "./call-media";
import { SoundMix, type CallSound } from "./call-sounds";
import { appCall, appRing } from "./nexus-app";

export type CallPhase = "idle" | "calling" | "ringing" | "connecting" | "live";
export type CallKind = "offer" | "answer" | "end" | "decline" | "busy";
export interface CallMsg { a: "call"; k: CallKind; n: string; c: string; id: string; sdp?: string }
export interface CallSnap { phase: CallPhase; code: string; name: string; id: string; since: number;
  /** my microphone is off · my speaker is off · the friend's microphone is off */ muted: boolean; deaf: boolean; peerMuted: boolean;
  /** who is talking right now */ meTalks: boolean; peerTalks: boolean;
  /** the connection dropped and is being repaired · the browser wants a tap before it plays sound · line quality */ repairing: boolean; needTap: boolean; quality: "" | "good" | "weak";
  /** pictures of both sides · the friend's volume here (0–100) · the last reaction */ media: MediaState; vol: number; react: { id: number; e: string; mine: boolean } | null }
type Route = (m: CallMsg) => boolean;

export const ICE_SERVERS: RTCIceServer[] = [{ urls: "stun:stun.cloudflare.com:3478" }];
export const RING_MS = 45_000;
export const WAKE_MS = 60_000;
export const SDP_MAX = 6000;

/** Only well-formed call messages are used. */
export function validCallMsg(d: Record<string, unknown>): boolean {
  if (!["offer", "answer", "end", "decline", "busy"].includes(d.k as string)) return false;
  if (typeof d.n !== "string" || typeof d.c !== "string" || !ROOM_RX.test(d.c) || !validMsgId(d.id)) return false;
  if (d.k === "offer" || d.k === "answer") return typeof d.sdp === "string" && d.sdp.startsWith("v=0") && d.sdp.length <= SDP_MAX;
  return d.sdp === undefined;
}
export const callSupported = () => typeof RTCPeerConnection !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
export const fmtDuration = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

const IDLE: CallSnap = { phase: "idle", code: "", name: "", id: "", since: 0, muted: false, deaf: false, peerMuted: false, meTalks: false, peerTalks: false, repairing: false, needTap: false, quality: "", media: NO_MEDIA, vol: 100, react: null };
export const CONNECT_MS = 25_000;
/** Above this level (0–1) someone counts as talking. */
export const TALK_LEVEL = 0.015;
/** Line quality from the round trip (seconds) and the share of lost packets. */
export const lineQuality = (rtt: number, lost: number): "good" | "weak" => (rtt > 0.4 || lost > 0.05 ? "weak" : "good");

let snap: CallSnap = IDLE;
const listeners = new Set<() => void>();
const set = (p: Partial<CallSnap>) => {
  if ((Object.keys(p) as (keyof CallSnap)[]).every((k) => snap[k] === p[k])) return;
  snap = { ...snap, ...p }; listeners.forEach((l) => l());
};
export const useCall = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => snap);

let me: () => { n: string; c: string } = () => ({ n: "Gast", c: "AAAAAA" });
export const setCallIdentity = (fn: () => { n: string; c: string }) => { me = fn; };
let notice: ((text: string, name: string) => void) | null = null;
export const onCallNotice = (fn: (text: string, name: string) => void) => { notice = fn; };

let media: CallMedia | null = null, mix: SoundMix | null = null, micStream: MediaStream | null = null, facing: "user" | "environment" = "user";
export const REACTIONS = ["👍", "😂", "👏", "🔥", "😮", "❤️", "🎉", "💀"] as const;
let pc: RTCPeerConnection | null = null, ctl: RTCDataChannel | null = null, sender: RTCRtpSender | null = null;
let stream: MediaStream | null = null, audio: HTMLAudioElement | null = null, lock: { release: () => Promise<void> } | null = null;
let route: Route | null = null, pending: CallMsg | null = null, caller = false;
let ringTimer: number | undefined, giveUp: number | undefined, repairTimer: number | undefined, meter: number | undefined, ringTone: number | undefined, ctx: AudioContext | null = null;

function ring(on: boolean) {
  if (!on || snap.phase === "ringing") appRing(on, snap.name);
  window.clearInterval(ringTone); ringTone = undefined;
  if (!on) return;
  const beep = () => {
    try {
      ctx ??= new AudioContext(); const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 660; g.gain.value = 0.06; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.25);
    } catch { /* sound not allowed yet */ }
  };
  beep(); ringTone = window.setInterval(beep, 2000);
}
const send = (k: CallKind, sdp?: string) => { const who = me(); return route?.({ a: "call", k, n: who.n, c: who.c, id: snap.id, ...(sdp ? { sdp } : {}) }) ?? false; };
/** Between the two devices themselves: mute state and hang-up arrive even when the cloud is gone. */
const tell = (o: object) => { try { if (ctl?.readyState === "open") ctl.send(JSON.stringify(o)); } catch { /* closing */ } };

function cleanup() {
  for (const t of [ringTimer, giveUp, repairTimer]) window.clearTimeout(t);
  window.clearInterval(meter); ring(false);
  stream?.getTracks().forEach((t) => { t.onended = null; t.stop(); });
  if (pc) { const p = pc; p.onconnectionstatechange = null; p.ontrack = null; window.setTimeout(() => p.close(), 200); } // the last "hang up" still gets out
  if (audio) { audio.srcObject = null; audio.remove(); }
  void lock?.release().catch(() => { /* gone */ });
  media?.close(); mix?.close(); media = null; mix = null; micStream = null; facing = "user"; appCall(false);
  pc = null; ctl = null; sender = null; stream = null; audio = null; lock = null; route = null; pending = null;
}
/** Ends the call here. `inform` also tells the other side. `text` is shown to the user. */
function finish(text: string, inform = true) {
  if (snap.phase === "idle") return;
  if (inform) { tell({ e: 1 }); send("end"); }
  const name = snap.name;
  cleanup(); snap = IDLE; listeners.forEach((l) => l()); if (text) notice?.(text, name);
}

const micWish: MediaStreamConstraints = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false };
/** Puts a microphone into the call. Muting switches the track itself off: from then on only silence leaves this device. */
function putMic(s: MediaStream) {
  stream?.getTracks().forEach((t) => { t.onended = null; t.stop(); });
  stream = s; const track = s.getAudioTracks()[0]; track.enabled = !snap.muted; mix?.setMic(s);
  // headset unplugged: carry on with the microphone that is left
  track.onended = () => { const id = snap.id; navigator.mediaDevices.getUserMedia(micWish).then((n) => { if (snap.id !== id || !sender) { n.getTracks().forEach((t) => t.stop()); return; } putMic(n); if (!mix) void sender.replaceTrack(n.getAudioTracks()[0]); }, () => notice?.("Kein Mikrofon gefunden.", snap.name)); };
}

const NO_WAY = "Die direkte Verbindung klappt in diesem Netz nicht – ihr müsst im selben WLAN sein oder ein anderes Netz nutzen.";
/** Microphone and connection for call `id`; null when the call ended while the browser was still asking for the microphone. */
async function prepare(id: string): Promise<RTCPeerConnection | null> {
  const mic = await navigator.mediaDevices.getUserMedia(micWish);
  if (snap.id !== id) { mic.getTracks().forEach((t) => t.stop()); return null; }
  putMic(mic);
  const p = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  pc = p; sender = p.addTrack(mic.getAudioTracks()[0], mic);
  const ch = p.createDataChannel("ctl", { negotiated: true, id: 1 }); ctl = ch;
  const md = new CallMedia(p, !caller, tell, (m) => { if (pc === p) set({ media: m }); }); media = md;
  ch.onopen = () => { tell({ m: snap.muted }); md.hello(); };
  ch.onmessage = (e) => {
    if (pc !== p) return;
    let o: { m?: unknown; e?: unknown; r?: unknown }; try { o = JSON.parse(String(e.data)); } catch { return; }
    if (!o || typeof o !== "object" || md.handle(o as Record<string, unknown>)) return;
    if (typeof o.r === "string" && (REACTIONS as readonly string[]).includes(o.r)) { showReaction(o.r, false); return; }
    if (typeof o?.m === "boolean") set({ peerMuted: o.m, ...(o.m ? { peerTalks: false } : {}) }); else if (o?.e === 1) finish("{n} hat aufgelegt.", false);
  };
  const el = document.createElement("audio"); audio = el;
  el.autoplay = true; el.setAttribute("playsinline", ""); el.style.display = "none"; el.muted = snap.deaf; document.body.appendChild(el);
  p.ontrack = (e) => { if (md.track(e, micStream)) return; micStream = e.streams[0] ?? null; el.srcObject = e.streams[0] ?? new MediaStream([e.track]); el.play().catch(() => { if (audio === el) set({ needTap: true }); }); };
  p.onconnectionstatechange = () => {
    if (pc !== p) return;
    if (p.connectionState === "connected") {
      window.clearTimeout(giveUp); window.clearTimeout(repairTimer); giveUp = undefined;
      if (snap.phase !== "live") { set({ phase: "live", since: Date.now() }); watch(p); appCall(true, snap.name); }
      set({ repairing: false });
    } else if (p.connectionState === "failed" && snap.phase !== "live") finish(NO_WAY);
    else if ((p.connectionState === "failed" || p.connectionState === "disconnected") && !snap.repairing) {
      set({ repairing: true, meTalks: false, peerTalks: false, quality: "" });
      giveUp = window.setTimeout(() => finish("Die Verbindung ist abgebrochen."), CONNECT_MS);
      if (caller) repairTimer = window.setTimeout(() => void repair(p), 2500);
    }
  };
  return p;
}
/** The network changed (WLAN to mobile data …): the caller offers new addresses, again and again until it works or the time is up. */
async function repair(p: RTCPeerConnection) {
  if (pc !== p || !snap.repairing) return;
  repairTimer = window.setTimeout(() => void repair(p), 7000);
  try {
    await p.setLocalDescription(await p.createOffer({ iceRestart: true })); await gathered(p, 2500);
    // Too big for the cloud with pictures in it: the voice is what counts, the pictures end.
    if (pc === p && (p.localDescription?.sdp.length ?? 0) > SDP_MAX) { media?.stop("screen", false); media?.stop("cam", false); for (const x of p.getTransceivers()) if (x.receiver.track.kind === "video") x.stop(); await p.setLocalDescription(await p.createOffer({ iceRestart: true })); await gathered(p, 2500); }
    if (pc === p && p.localDescription?.type === "offer") send("offer", p.localDescription.sdp);
  } catch { /* the next round tries again */ }
}
/** Twice a second: who is talking, and how good the line is. Also keeps the screen on, phones cut the sound otherwise. */
function watch(p: RTCPeerConnection) {
  type Lock = { request: (t: "screen") => Promise<{ release: () => Promise<void> }> };
  const wl = (navigator as unknown as { wakeLock?: Lock }).wakeLock;
  void wl?.request("screen").then((l) => { if (pc === p) lock = l; else void l.release(); }, () => { /* not allowed */ });
  let got = 0, gone = 0, n = 0;
  meter = window.setInterval(() => {
    void p.getStats().then((st) => {
      if (pc !== p || snap.repairing) return;
      let mine = 0, theirs = 0, rtt = 0, rec = 0, lost = 0;
      st.forEach((r) => {
        if (r.type === "media-source" && r.kind === "audio" && r.trackIdentifier === sender?.track?.id) mine = r.audioLevel ?? 0;
        else if (r.type === "inbound-rtp" && r.kind === "audio" && (!r.trackIdentifier || r.trackIdentifier === micStream?.getAudioTracks()[0]?.id)) { theirs = r.audioLevel ?? 0; rec = r.packetsReceived ?? 0; lost = r.packetsLost ?? 0; }
        else if (r.type === "candidate-pair" && r.nominated) rtt = r.currentRoundTripTime ?? rtt;
      });
      set({ meTalks: !snap.muted && mine > TALK_LEVEL, peerTalks: !snap.peerMuted && theirs > TALK_LEVEL });
      if (++n % 8 === 0) { const dr = rec - got, dl = Math.max(0, lost - gone); got = rec; gone = lost; set({ quality: lineQuality(rtt, dr + dl ? dl / (dr + dl) : 0) }); }
    }, () => { /* closed */ });
  }, 500);
}
const micError = (e: unknown) => ((e as DOMException)?.name === "NotAllowedError" ? "Das Mikrofon ist nicht erlaubt – erlaube es in den Browser-Einstellungen." : (e as DOMException)?.name === "NotFoundError" ? "Kein Mikrofon gefunden." : "Der Anruf konnte nicht gestartet werden.");
const connecting = () => { window.clearTimeout(ringTimer); ring(false); set({ phase: "connecting" }); giveUp = window.setTimeout(() => finish(NO_WAY), CONNECT_MS); };

/** Rings a friend. `via` delivers a message to that friend's device. */
/** `wake` rings a friend whose page is closed: it is called now and then until the friend's device is there; `gone` when nobody came. */
export async function startCall(code: string, name: string, via: Route, wake?: { call: () => void; gone: () => void }): Promise<void> {
  if (snap.phase !== "idle") return;
  if (!callSupported()) { notice?.("Dieser Browser kann keine Anrufe.", name); return; }
  const id = newMsgId();
  route = via; caller = true; set({ ...IDLE, phase: "calling", code, name, id });
  try {
    const p = await prepare(id); if (!p) return;
    await p.setLocalDescription(await p.createOffer());
    await gathered(p);
    if (snap.id !== id) return;                                   // cancelled meanwhile
    const offer = () => send("offer", p.localDescription?.sdp ?? "");
    if (!offer()) {
      if (!wake) { finish("Der Freund ist gerade nicht erreichbar.", false); return; }
      ring(true); const t0 = Date.now(); let rang = 0;
      // The friend opens the page from the notification: from then on it is an ordinary call.
      for (;;) { if (Date.now() - rang > 14_000) { rang = Date.now(); wake.call(); } await new Promise((r) => window.setTimeout(r, 700)); if (snap.id !== id) { wake.gone(); return; } if (offer()) break; if (Date.now() - t0 > WAKE_MS) { wake.gone(); finish("Keine Antwort.", false); return; } }
    } else ring(true);
    ringTimer = window.setTimeout(() => finish("Keine Antwort."), RING_MS);
  } catch (e) { if (snap.id === id) finish(micError(e), false); }
}

/** An offer from a friend: a new call, or fresh addresses for the running one. `via` answers that friend. */
export function incomingCall(msg: CallMsg, via: Route) {
  if (snap.phase !== "idle" && msg.id === snap.id) { if (!caller && pc && msg.c === snap.code) { route = via; void reanswer(pc, msg); } return; }
  // both ring each other at the same moment: the smaller code stays the caller, the other side simply picks up
  const cross = snap.phase === "calling" && snap.code === msg.c;
  if (cross && me().c < msg.c) return;
  if (snap.phase !== "idle" && !cross) { via({ a: "call", k: "busy", n: me().n, c: me().c, id: msg.id }); return; }
  const muted = snap.muted;
  if (cross) cleanup();
  pending = msg; route = via; caller = false;
  set({ ...IDLE, phase: "ringing", code: msg.c, name: msg.n, id: msg.id, muted });
  if (cross) { void acceptCall(); return; }
  ring(true);
  ringTimer = window.setTimeout(() => finish("Anruf verpasst.", false), RING_MS);
}
async function reanswer(p: RTCPeerConnection, msg: CallMsg) {
  try {
    await p.setRemoteDescription({ type: "offer", sdp: msg.sdp ?? "" });
    await p.setLocalDescription(await p.createAnswer()); await gathered(p, 2500);
    if (pc === p) send("answer", p.localDescription?.sdp ?? "");
  } catch { /* the caller tries again */ }
}

export async function acceptCall(): Promise<void> {
  const offer = pending; if (snap.phase !== "ringing" || !offer) return;
  window.clearTimeout(ringTimer); ring(false); set({ phase: "connecting" });
  const id = snap.id;
  try {
    const p = await prepare(id); if (!p) return;
    await p.setRemoteDescription({ type: "offer", sdp: offer.sdp ?? "" });
    await p.setLocalDescription(await p.createAnswer());
    await gathered(p);
    if (snap.id !== id) return;
    if (!send("answer", p.localDescription?.sdp ?? "")) finish("Der Anrufer ist nicht mehr da.", false);
    else if (snap.since === 0) connecting(); // not live yet
  } catch (e) { if (snap.id === id) finish(micError(e)); }
}
export function declineCall() { if (snap.phase === "ringing") { send("decline"); finish("", false); } }
export const hangUp = () => finish("");
/** Microphone on / off – works from the first ring on, and the friend sees it. */
export function toggleMute() {
  if (snap.phase === "idle") return;
  const m = !snap.muted; stream?.getAudioTracks().forEach((t) => { t.enabled = !m; });
  set({ muted: m, ...(m ? { meTalks: false } : {}) }); tell({ m });
}
/** The friend's voice on / off, only here. */
export function toggleDeaf() { const d = !snap.deaf; if (audio) audio.muted = d; set({ deaf: d }); }
/** How loud the friend is, only here. */
export function setFriendVolume(v: number) { const vol = Math.round(Math.max(0, Math.min(100, v))); if (audio) audio.volume = vol / 100; set({ vol }); }

/** Screen or camera on / off. Returns an error text, or null. */
export async function toggleShare(kind: Share): Promise<string | null> {
  const m = media, id = snap.id; if (!m || snap.phase !== "live") return null;
  if (m.state.mine[kind]) { m.stop(kind); return null; }
  if (!m.state.can) return "Dein Freund hat noch eine ältere Version offen – er muss die Seite einmal neu laden.";
  try { const s = await (kind === "screen" ? pickScreen() : pickCamera(facing)); if (snap.id !== id || media !== m) { s.getTracks().forEach((t) => t.stop()); return null; } m.share(kind, s); return null; }
  catch (e) { const n = (e as DOMException)?.name; return n === "NotAllowedError" || n === "AbortError" ? (kind === "screen" ? null : "Die Kamera ist nicht erlaubt – erlaube sie in den Einstellungen.") : n === "NotFoundError" ? "Keine Kamera gefunden." : "Das hat nicht geklappt – bitte nochmal versuchen."; }
}
/** Front / back camera. */
export async function flipCamera(): Promise<void> {
  const m = media; if (!m?.state.mine.cam) return; facing = facing === "user" ? "environment" : "user";
  // Phones open only one camera at a time: the old one is let go first.
  m.state.mine.cam.getVideoTracks().forEach((t) => { t.onended = null; t.stop(); });
  try { await m.swap("cam", await pickCamera(facing)); } catch { m.stop("cam"); }
}
/** A sound from the soundboard into the call; the microphone goes on beside it. */
export async function playInCall(s: CallSound): Promise<boolean> {
  if (snap.phase !== "live" || !sender || !stream) return false;
  if (!mix) { mix = new SoundMix(); mix.setMic(stream); await sender.replaceTrack(mix.track); }
  return mix.play(s, !snap.deaf);
}
export const stopCallSounds = () => mix?.stopAll();
let reactNo = 0;
function showReaction(e: string, mine: boolean) { const id = ++reactNo; set({ react: { id, e, mine } }); window.setTimeout(() => { if (snap.react?.id === id) set({ react: null }); }, 2600); }
export function sendReaction(e: (typeof REACTIONS)[number]) { if (snap.phase !== "live") return; tell({ r: e }); showReaction(e, true); }

/** After a tap the browser may play sound. */
export function playSound() { void audio?.play().then(() => set({ needTap: false }), () => { /* still blocked */ }); }
if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("pagehide", () => hangUp());

/** answer / end / decline / busy from the other side of the call we are in. */
export async function onCallSignal(msg: CallMsg): Promise<void> {
  if (msg.id !== snap.id || snap.phase === "idle") return;
  if (msg.k === "answer") {
    if (!caller || !pc || !msg.sdp || pc.signalingState !== "have-local-offer") return;
    const first = snap.phase === "calling"; if (first) connecting();
    try { await pc.setRemoteDescription({ type: "answer", sdp: msg.sdp }); } catch { if (first) finish("Die Antwort des Freundes war ungültig."); }
  } else if (msg.k === "decline") finish("{n} hat den Anruf abgelehnt.", false);
  else if (msg.k === "busy") finish("{n} telefoniert gerade.", false);
  else if (msg.k === "end") finish(snap.phase === "ringing" ? "Anruf verpasst." : "{n} hat aufgelegt.", false);
}
