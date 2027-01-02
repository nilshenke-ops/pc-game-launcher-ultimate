// Pictures in a friend call (screen, camera): added to and taken from the running connection. What both devices have to agree on for that
// goes over the connection itself (the call's data channel), never through the cloud. Older versions of the page do not announce
// themselves ("v") – then nothing is offered to them.
import { appSharesScreen, pickAppScreen } from "./app-screen";
export type Share = "screen" | "cam";
export interface MediaState { /** the friend's page understands pictures */ can: boolean; mine: Partial<Record<Share, MediaStream>>; theirs: Partial<Record<Share, MediaStream>> }
export const NO_MEDIA: MediaState = { can: false, mine: {}, theirs: {} };
type Out = { v: 2 } | { d: { type: string; sdp: string } } | { s: Partial<Record<Share, string>> };

/** One codec is enough and keeps the connection messages small: the repair of a call goes through the cloud, which takes at most 6000 characters. */
function slim(t: RTCRtpTransceiver) {
  try { const all = RTCRtpSender.getCapabilities("video")?.codecs ?? [], vp8 = all.filter((c) => /vp8/i.test(c.mimeType)); if (vp8.length) t.setCodecPreferences(vp8); } catch { /* the browser decides */ }
}

export class CallMedia {
  state: MediaState = NO_MEDIA;
  private senders: Partial<Record<Share, RTCRtpSender[]>> = {};
  private names: Partial<Record<Share, string>> = {};
  private seen = new Map<string, MediaStream>();
  private making = false; private skip = false; private closed = false;
  private line: Promise<unknown> = Promise.resolve();
  constructor(private pc: RTCPeerConnection, private polite: boolean, private say: (o: Out) => void, private on: (s: MediaState) => void) {}

  private set(p: Partial<MediaState>) { if (!this.closed) this.on((this.state = { ...this.state, ...p })); }
  hello() { this.say({ v: 2 }); }

  /** One message of the other side. Returns whether it was one of these. */
  handle(o: Record<string, unknown>): boolean {
    if (o.v === 2) { this.set({ can: true }); return true; }
    if (o.s && typeof o.s === "object") {
      const n: Partial<Record<Share, string>> = {}; for (const k of ["screen", "cam"] as const) { const id = (o.s as Record<string, unknown>)[k]; if (typeof id === "string" && id.length < 100) n[k] = id; }
      this.names = n; this.match(); return true;
    }
    const d = o.d as { type?: unknown; sdp?: unknown } | undefined;
    if (d && (d.type === "offer" || d.type === "answer") && typeof d.sdp === "string" && d.sdp.length < 60_000) { const x = { type: d.type, sdp: d.sdp } as RTCSessionDescriptionInit; this.line = this.line.then(() => this.take(x)).catch(() => undefined); return true; }
    return false;
  }
  /** Is this arriving track part of a picture (and not the friend's microphone)? */
  track(e: RTCTrackEvent, mic: MediaStream | null): boolean {
    const s = e.streams[0]; if (!s || (e.track.kind === "audio" && (!mic || s.id === mic.id))) return false;
    this.seen.set(s.id, s); this.match(); return true;
  }
  private match() {
    const theirs: MediaState["theirs"] = {}; for (const k of ["screen", "cam"] as const) { const s = this.names[k] && this.seen.get(this.names[k]!); if (s) theirs[k] = s; }
    for (const id of this.seen.keys()) if (!Object.values(this.names).includes(id) && Object.keys(this.names).length === 0) this.seen.delete(id);
    this.set({ theirs });
  }

  /** Both may change something at the same moment: one side gives way, the other carries on (the browser takes its own offer back). */
  private async take(d: RTCSessionDescriptionInit) {
    const p = this.pc; if (this.closed || p.signalingState === "closed") return;
    const clash = d.type === "offer" && (this.making || p.signalingState !== "stable");
    this.skip = !this.polite && clash; if (this.skip) return;
    if (d.type === "answer" && p.signalingState !== "have-local-offer") return;
    await p.setRemoteDescription(d);
    if (d.type === "offer") { for (const t of p.getTransceivers()) if (t.receiver.track.kind === "video") slim(t); await p.setLocalDescription(); this.say({ d: { type: "answer", sdp: p.localDescription!.sdp } }); if (clash) await this.offer(); }
  }
  private async offer() {
    try { this.making = true; await this.pc.setLocalDescription(); const l = this.pc.localDescription; if (l?.type === "offer") this.say({ d: { type: "offer", sdp: l.sdp } }); } catch { /* closing */ } finally { this.making = false; }
  }
  private tell() { const s: Partial<Record<Share, string>> = {}; for (const k of ["screen", "cam"] as const) if (this.state.mine[k]) s[k] = this.state.mine[k]!.id; this.say({ s }); }

  share(kind: Share, stream: MediaStream) {
    this.stop(kind, false);
    const video = stream.getVideoTracks()[0]; if (!video || this.closed) { stream.getTracks().forEach((t) => t.stop()); return; }
    try { video.contentHint = kind === "screen" ? "detail" : "motion"; } catch { /* optional */ }
    const senders = stream.getTracks().map((t) => this.pc.addTrack(t, stream)); this.senders[kind] = senders;
    for (const t of this.pc.getTransceivers()) if (t.sender.track === video) slim(t);
    const vs = senders.find((x) => x.track === video);
    if (vs) { const q = vs.getParameters(); if (q.encodings?.[0]) { q.encodings[0].maxBitrate = kind === "screen" ? 3_000_000 : 1_200_000; void vs.setParameters(q).catch(() => undefined); } }
    video.onended = () => this.stop(kind);                                  // "Freigabe beenden" in the browser's own bar
    this.set({ mine: { ...this.state.mine, [kind]: stream } });
    this.tell(); this.line = this.line.then(() => this.offer());
  }
  stop(kind: Share, inform = true) {
    const s = this.state.mine[kind]; if (!s) return;
    s.getTracks().forEach((t) => { t.onended = null; t.stop(); });
    for (const x of this.senders[kind] ?? []) { try { this.pc.removeTrack(x); } catch { /* closed */ } }
    delete this.senders[kind]; const mine = { ...this.state.mine }; delete mine[kind]; this.set({ mine });
    if (inform) { this.tell(); this.line = this.line.then(() => this.offer()); }
  }
  /** Front and back camera: only the picture changes, nothing has to be agreed again. */
  async swap(kind: Share, stream: MediaStream) {
    const old = this.state.mine[kind], v = stream.getVideoTracks()[0], snd = this.senders[kind]?.find((x) => x.track?.kind === "video"); if (!old || !v || !snd) { stream.getTracks().forEach((t) => t.stop()); return; }
    await snd.replaceTrack(v); for (const t of old.getVideoTracks()) { t.onended = null; old.removeTrack(t); t.stop(); } old.addTrack(v); v.onended = () => this.stop(kind); this.set({ mine: { ...this.state.mine } });
  }
  close() { for (const k of ["screen", "cam"] as const) this.state.mine[k]?.getTracks().forEach((t) => { t.onended = null; t.stop(); }); this.closed = true; this.state = NO_MEDIA; }
}

export const canShareScreen = () => appSharesScreen() || typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getDisplayMedia === "function" && !/Android|iPhone|iPad/.test(navigator.userAgent);
/** Asks for a screen, window or tab – with its sound where the browser can keep the friend's own voice out of it. */
export function pickScreen(): Promise<MediaStream> {
  if (appSharesScreen()) return pickAppScreen();
  const own = !!(navigator.mediaDevices.getSupportedConstraints() as Record<string, boolean>).restrictOwnAudio;
  return navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 30, max: 30 }, width: { max: 1920 }, height: { max: 1080 } },
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, ...(own ? { restrictOwnAudio: true } : {}) }, systemAudio: own ? "include" : "exclude", selfBrowserSurface: "exclude" } as DisplayMediaStreamOptions);
}
export const pickCamera = (facing: "user" | "environment" = "user") => navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false });
