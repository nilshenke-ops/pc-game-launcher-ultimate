// Optional voice chat: direct WebRTC connections between the crew, audible up to 14 m. Off by default,
// push to talk, nothing is recorded. The game server only passes on the connection messages.
import { T } from "../i18n";
import { me, pushNote, setUi, ui } from "../store";
import type { ClientMessage } from "../../shared/protocol";
import type { Sound } from "./audio";

export type VoiceLink = "wait" | "ok" | "failed";

const ICE: RTCIceServer[] = [{ urls: "stun:stun.cloudflare.com:3478" }];
const turn = String(import.meta.env.VITE_TURN_URL ?? "");
if (turn) ICE.push({ urls: turn, username: String(import.meta.env.VITE_TURN_USER ?? ""), credential: String(import.meta.env.VITE_TURN_PASS ?? "") });
export const VOICE_RANGE = 14;

interface Peer { pc: RTCPeerConnection; polite: boolean; making: boolean; tries: number; gain: GainNode | null; el: HTMLAudioElement }
export class Voice {
  private stream: MediaStream | null = null;
  private peers = new Map<string, Peer>();
  constructor(private send: (m: ClientMessage) => void, private sound: Sound) {}
  get on() { return this.stream !== null; }

  async enable() {
    if (this.stream) return;
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch { setUi({ voice: "denied" }); return; }
    this.talk(false);
    setUi({ voice: "on" });
    this.send({ t: "voice", on: true });
  }
  disable() {
    this.send({ t: "voice", on: false });
    for (const id of [...this.peers.keys()]) this.drop(id);
    for (const t of this.stream?.getTracks() ?? []) t.stop();
    this.stream = null;
    setUi({ voice: "off", talking: false });
  }
  talk(on: boolean) { if (on && me(ui())?.off.includes("mouth")) { setUi({ talking: false }); if (this.stream) pushNote(T.hud.talkGone, "info"); return; } for (const t of this.stream?.getAudioTracks() ?? []) t.enabled = on; if (this.stream) setUi({ talking: on }); }

  /** Connects to everybody who has voice switched on, drops the others. */
  sync(voices: string[]) {
    if (!this.stream) return;
    for (const id of voices) if (!this.peers.has(id)) this.connect(id);
    for (const id of [...this.peers.keys()]) if (!voices.includes(id)) this.drop(id);
  }
  private connect(id: string): Peer {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const peer: Peer = { pc, polite: ui().you < id, making: false, tries: 0, gain: null, el: new Audio() };
    this.peers.set(id, peer);
    for (const t of this.stream!.getTracks()) pc.addTrack(t, this.stream!);
    pc.onicecandidate = (e) => { if (e.candidate) this.send({ t: "rtc", to: id, data: JSON.stringify({ c: e.candidate }) }); };
    pc.onnegotiationneeded = async () => {
      try { peer.making = true; await pc.setLocalDescription(); this.send({ t: "rtc", to: id, data: JSON.stringify({ d: pc.localDescription }) }); } catch { /* retried by the browser */ } finally { peer.making = false; }
    };
    pc.ontrack = (e) => {
      const ctx = this.sound.ctx;
      const s = e.streams[0] ?? new MediaStream([e.track]);
      peer.el.srcObject = s; peer.el.muted = true; void peer.el.play().catch(() => undefined); // Chrome needs a media element to pull the stream
      if (!ctx) return;
      peer.gain?.disconnect();
      peer.gain = ctx.createGain(); peer.gain.gain.value = 0;
      ctx.createMediaStreamSource(s).connect(peer.gain).connect(this.sound.voiceGain);
    };
    // two fresh attempts, then the person is told that this network needs a relay and that writing always works
    pc.onconnectionstatechange = () => {
      const c = pc.connectionState;
      if (c === "connected") { peer.tries = 0; this.mark(id, "ok"); }
      else if (c === "failed") { if (peer.tries++ < 2) { this.mark(id, "wait"); pc.restartIce(); } else this.mark(id, "failed"); }
      else if (c === "disconnected") this.mark(id, "wait");
    };
    this.mark(id, "wait");
    return peer;
  }
  async signal(from: string, raw: string) {
    if (!this.stream) return;
    let m: { d?: RTCSessionDescriptionInit; c?: RTCIceCandidateInit };
    try { m = JSON.parse(raw) as typeof m; } catch { return; }
    const p = this.peers.get(from) ?? this.connect(from), pc = p.pc;
    try {
      if (m.d) {
        const clash = m.d.type === "offer" && (p.making || pc.signalingState !== "stable");
        if (clash && !p.polite) return;
        await pc.setRemoteDescription(m.d);
        if (m.d.type === "offer") { await pc.setLocalDescription(); this.send({ t: "rtc", to: from, data: JSON.stringify({ d: pc.localDescription }) }); }
      } else if (m.c) await pc.addIceCandidate(m.c);
    } catch { /* late or duplicate messages */ }
  }
  level(_id: string) { return 0; }
  volume(id: string, distance: number, everywhere: boolean) {
    const p = this.peers.get(id);
    if (!p?.gain || !this.sound.ctx) return;
    const v = ui().muted.includes(id) ? 0 : everywhere ? 1 : Math.max(0, 1 - distance / VOICE_RANGE);
    p.gain.gain.setTargetAtTime(v, this.sound.ctx.currentTime, 0.08);
  }
  private mark(id: string, link: VoiceLink | null) {
    const { [id]: old, ...rest } = ui().links;
    if (old === (link ?? undefined)) return;
    setUi({ links: link ? { ...rest, [id]: link } : rest });
  }
  private drop(id: string) { this.mark(id, null); const p = this.peers.get(id); if (!p) return; p.pc.close(); p.gain?.disconnect(); p.el.srcObject = null; this.peers.delete(id); }
  dispose() { for (const id of [...this.peers.keys()]) this.drop(id); for (const t of this.stream?.getTracks() ?? []) t.stop(); this.stream = null; }
}
