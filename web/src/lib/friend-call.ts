// Voice calls between friends (3.200): audio goes straight from device to device (WebRTC). The Nexus cloud only forwards the
// few connection messages (offer / answer / end) through the friends' presence rooms – it never sees or stores the voice.
// A public STUN server helps both devices find each other; there is no relay server, so a few strict networks (some mobile
// carriers, company networks) cannot connect – the call then ends with an honest message.
import { useSyncExternalStore } from "react";
import { ROOM_RX } from "./play-online";
import { validMsgId } from "./friend-chat";

export type CallPhase = "idle" | "calling" | "ringing" | "connecting" | "live";
export type CallKind = "offer" | "answer" | "end" | "decline" | "busy";
export interface CallMsg { a: "call"; k: CallKind; n: string; c: string; id: string; sdp?: string }
export interface CallSnap { phase: CallPhase; code: string; name: string; id: string; muted: boolean; since: number }
type Route = (m: CallMsg) => boolean;

export const ICE_SERVERS: RTCIceServer[] = [{ urls: "stun:stun.cloudflare.com:3478" }];
export const RING_MS = 45_000;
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

const IDLE: CallSnap = { phase: "idle", code: "", name: "", id: "", muted: false, since: 0 };
let snap: CallSnap = IDLE;
const listeners = new Set<() => void>();
const set = (p: Partial<CallSnap>) => { snap = { ...snap, ...p }; listeners.forEach((l) => l()); };
export const useCall = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => snap);

let me: () => { n: string; c: string } = () => ({ n: "Gast", c: "AAAAAA" });
export const setCallIdentity = (fn: () => { n: string; c: string }) => { me = fn; };
let notice: ((text: string) => void) | null = null;
export const onCallNotice = (fn: (text: string) => void) => { notice = fn; };

let pc: RTCPeerConnection | null = null, stream: MediaStream | null = null, audio: HTMLAudioElement | null = null;
let route: Route | null = null, pending: { msg: CallMsg; route: Route } | null = null;
let ringTimer: number | undefined, dropTimer: number | undefined, ringTone: number | undefined, ctx: AudioContext | null = null;

function ring(on: boolean) {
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

function cleanup() {
  window.clearTimeout(ringTimer); window.clearTimeout(dropTimer); ring(false);
  try { stream?.getTracks().forEach((t) => t.stop()); } catch { /* gone */ }
  if (pc) { pc.onconnectionstatechange = null; pc.ontrack = null; try { pc.close(); } catch { /* gone */ } }
  if (audio) { audio.srcObject = null; audio.remove(); }
  pc = null; stream = null; audio = null; route = null; pending = null;
}
/** Ends the call here. `tell` also informs the other side. `text` is shown to the user. */
function finish(text: string, tell = true) {
  if (snap.phase === "idle") return;
  if (tell) send("end");
  cleanup(); snap = IDLE; listeners.forEach((l) => l()); if (text) notice?.(text);
}

const gathered = (p: RTCPeerConnection) => new Promise<void>((res) => {
  if (p.iceGatheringState === "complete") return res();
  const done = () => { window.clearTimeout(t); p.removeEventListener("icegatheringstatechange", chk); res(); };
  const chk = () => { if (p.iceGatheringState === "complete") done(); };
  const t = window.setTimeout(done, 4000); // the addresses found so far are enough
  p.addEventListener("icegatheringstatechange", chk);
});

async function prepare(): Promise<RTCPeerConnection> {
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
  const p = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  pc = p;
  stream.getTracks().forEach((t) => p.addTrack(t, stream!));
  audio = document.createElement("audio"); audio.autoplay = true; audio.setAttribute("playsinline", ""); audio.style.display = "none"; document.body.appendChild(audio);
  p.ontrack = (e) => { if (audio) { audio.srcObject = e.streams[0] ?? new MediaStream([e.track]); void audio.play().catch(() => { /* needs a tap on some phones */ }); } };
  p.onconnectionstatechange = () => {
    if (pc !== p) return;
    window.clearTimeout(dropTimer);
    if (p.connectionState === "connected") set({ phase: "live", since: Date.now() });
    else if (p.connectionState === "failed") finish("Die direkte Verbindung klappt in diesem Netz nicht – ihr müsst im selben WLAN sein oder ein anderes Netz nutzen.");
    else if (p.connectionState === "disconnected") dropTimer = window.setTimeout(() => { if (pc === p && p.connectionState !== "connected") finish("Die Verbindung ist abgebrochen."); }, 8000);
  };
  return p;
}
const micError = (e: unknown) => ((e as DOMException)?.name === "NotAllowedError" ? "Das Mikrofon ist nicht erlaubt – erlaube es in den Browser-Einstellungen." : (e as DOMException)?.name === "NotFoundError" ? "Kein Mikrofon gefunden." : "Der Anruf konnte nicht gestartet werden.");

/** Rings a friend. `via` delivers a message to that friend's device. */
export async function startCall(code: string, name: string, via: Route): Promise<void> {
  if (snap.phase !== "idle") return;
  if (!callSupported()) { notice?.("Dieser Browser kann keine Anrufe."); return; }
  route = via; set({ phase: "calling", code, name, id: newId(), muted: false, since: 0 });
  const id = snap.id;
  try {
    const p = await prepare();
    await p.setLocalDescription(await p.createOffer());
    await gathered(p);
    if (snap.id !== id) return;                                   // cancelled meanwhile
    const sdp = p.localDescription?.sdp ?? "";
    if (!send("offer", sdp)) { finish("Der Freund ist gerade nicht erreichbar.", false); return; }
    ring(true);
    ringTimer = window.setTimeout(() => finish("Keine Antwort."), RING_MS);
  } catch (e) { if (snap.id === id) finish(micError(e), false); }
}
function newId() { return Date.now().toString(36) + Math.floor(Math.random() * 36 ** 5).toString(36).padStart(5, "0"); }

/** A friend rings us. `via` answers that friend. */
export function incomingCall(msg: CallMsg, via: Route) {
  if (snap.phase !== "idle") { via({ a: "call", k: "busy", n: me().n, c: me().c, id: msg.id }); return; }
  pending = { msg, route: via }; route = via;
  set({ phase: "ringing", code: msg.c, name: msg.n, id: msg.id, muted: false, since: 0 });
  ring(true);
  ringTimer = window.setTimeout(() => finish("Anruf verpasst.", false), RING_MS);
}

export async function acceptCall(): Promise<void> {
  const p0 = pending; if (snap.phase !== "ringing" || !p0) return;
  window.clearTimeout(ringTimer); ring(false); set({ phase: "connecting" });
  const id = snap.id;
  try {
    const p = await prepare();
    await p.setRemoteDescription({ type: "offer", sdp: p0.msg.sdp ?? "" });
    await p.setLocalDescription(await p.createAnswer());
    await gathered(p);
    if (snap.id !== id) return;
    if (!send("answer", p.localDescription?.sdp ?? "")) finish("Der Anrufer ist nicht mehr da.", false);
  } catch (e) { if (snap.id === id) finish(micError(e)); }
}
export function declineCall() { if (snap.phase === "ringing") { send("decline"); cleanup(); snap = IDLE; listeners.forEach((l) => l()); } }
export const hangUp = () => finish("");
export function toggleMute() {
  const m = !snap.muted; stream?.getAudioTracks().forEach((t) => { t.enabled = !m; }); set({ muted: m });
}

/** answer / end / decline / busy from the other side of the call we are in. */
export async function onCallSignal(msg: CallMsg): Promise<void> {
  if (msg.id !== snap.id || snap.phase === "idle") return;
  if (msg.k === "answer" && snap.phase === "calling" && pc && msg.sdp) {
    window.clearTimeout(ringTimer); ring(false); set({ phase: "connecting" });
    try { await pc.setRemoteDescription({ type: "answer", sdp: msg.sdp }); } catch { finish("Die Antwort des Freundes war ungültig."); }
  } else if (msg.k === "decline") finish("{n} hat den Anruf abgelehnt.", false);
  else if (msg.k === "busy") finish("{n} telefoniert gerade.", false);
  else if (msg.k === "end") finish(snap.phase === "ringing" ? "Anruf verpasst." : "{n} hat aufgelegt.", false);
}
