// Optional voice chat: direct WebRTC connections between the crew, audible up to 14 m, from the direction where
// the person stands. Off by default, nothing is recorded. The game server only passes on the connection messages.
import { T } from "../i18n";
import { settings } from "../settings";
import { me, pushNote, setUi, ui } from "../store";
import type { ClientMessage } from "../../shared/protocol";
import type { Sound } from "./audio";

export type VoiceLink = "wait" | "ok" | "failed";

const ICE: RTCIceServer[] = [{ urls: "stun:stun.cloudflare.com:3478" }];
const turn = String(import.meta.env.VITE_TURN_URL ?? "");
if (turn) ICE.push({ urls: turn, username: String(import.meta.env.VITE_TURN_USER ?? ""), credential: String(import.meta.env.VITE_TURN_PASS ?? "") });
export const VOICE_RANGE = 14;
/** From this level on somebody counts as speaking; the open microphone keeps the line open for a moment after the last sound. */
const SPEAK = 0.045, HOLD = 0.6;
/** Milliseconds a line may take before it is called again. */
const PATIENCE = 6000;

const scratch = new Float32Array(256);
/** Loudness of the last few milliseconds, 0…1. */
export function loudness(a: AnalyserNode): number { a.getFloatTimeDomainData(scratch); let n = 0; for (const x of scratch) n += x * x; return Math.min(1, Math.sqrt(n / scratch.length) * 4); }

interface Chain { src: MediaStreamAudioSourceNode; meter: AnalyserNode; low: BiquadFilterNode; pan: StereoPannerNode; gain: GainNode; dry: GainNode; sends: { echo: GainNode; box: GainNode; wobble: GainNode } }
/** `run` numbers the attempts: a new offer always starts with a fresh connection on both sides. */
interface Peer { pc: RTCPeerConnection; run: number; since: number; tries: number; early: RTCIceCandidateInit[]; chain: Chain | null; el: HTMLAudioElement; level: number }
export interface Heard { distance: number; /** −1 left … 1 right */ side: number; /** megaphone */ everywhere: boolean; /** water or a wall between you */ muffled: boolean; /** what the place does to a voice */ room: Room }
/** Big rooms echo, the lift is narrow, under water everything wobbles. */
export type Room = "open" | "hall" | "lift" | "water";
const ROOMS: Record<Room, { echo: number; box: number; wobble: number; dry: number }> = { open: { echo: 0, box: 0, wobble: 0, dry: 1 }, hall: { echo: 0.32, box: 0, wobble: 0, dry: 1 }, lift: { echo: 0, box: 0.75, wobble: 0, dry: 0.7 }, water: { echo: 0.12, box: 0, wobble: 1, dry: 0.12 } };
export class Voice {
  private stream: MediaStream | null = null;
  /** a second copy of the microphone for the level meter: the real one is silent while you do not talk */
  private ear: { stream: MediaStream; src: MediaStreamAudioSourceNode; meter: AnalyserNode } | null = null;
  private peers = new Map<string, Peer>();
  private pressed = false; private openUntil = 0;
  constructor(private send: (m: ClientMessage) => void, private sound: Sound) {}
  get on() { return this.stream !== null; }

  private capture(id: string) { return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(id ? { deviceId: { exact: id } } : {}) } }); }
  async enable() {
    if (this.stream) return;
    try { this.stream = await this.capture(settings().mic).catch((e: Error) => { if (!settings().mic || e.name === "NotAllowedError") throw e; settings().set({ mic: "" }); return this.capture(""); }); }
    catch { setUi({ voice: "denied" }); return; }
    this.listenToMyself(); this.gate(false);
    setUi({ voice: "on" });
    this.send({ t: "voice", on: true });
    await this.listMics();
  }
  /** The names of the microphones are only known after permission. */
  async listMics() { try { setUi({ mics: (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput" && d.deviceId && d.deviceId !== "communications").map((d) => ({ id: d.deviceId === "default" ? "" : d.deviceId, name: d.label })) }); } catch { /* the list stays as it is */ } }
  async choose(id: string) {
    settings().set({ mic: id });
    if (!this.stream) return;
    let next: MediaStream; try { next = await this.capture(id); } catch { pushNote(T.settings.micGone, "bad"); return; }
    const old = this.stream, track = next.getAudioTracks()[0], open = old.getAudioTracks()[0]?.enabled ?? false;
    this.stream = next; track.enabled = open;
    for (const p of this.peers.values()) for (const s of p.pc.getSenders()) if (s.track?.kind === "audio" || !s.track) void s.replaceTrack(track).catch(() => undefined);
    for (const t of old.getTracks()) t.stop();
    this.listenToMyself();
  }
  private listenToMyself() {
    this.deaf(); const c = this.sound.ctx; if (!c || !this.stream) return;
    const stream = new MediaStream(this.stream.getAudioTracks().map((t) => { const k = t.clone(); k.enabled = true; return k; })), src = c.createMediaStreamSource(stream), meter = c.createAnalyser();
    meter.fftSize = 256; src.connect(meter); this.ear = { stream, src, meter };
  }
  private deaf() { this.ear?.src.disconnect(); for (const t of this.ear?.stream.getTracks() ?? []) t.stop(); this.ear = null; }
  disable() {
    this.send({ t: "voice", on: false });
    for (const id of [...this.peers.keys()]) this.drop(id);
    this.deaf(); for (const t of this.stream?.getTracks() ?? []) t.stop();
    this.stream = null; this.pressed = false;
    setUi({ voice: "off", talking: false, micLevel: 0 });
  }
  /** The talk key: hold it, or press once for on and once for off. */
  talk(down: boolean) {
    if (!this.stream) return;
    if (settings().talkToggle) { if (down) this.pressed = !this.pressed; } else this.pressed = down;
    if (down && this.gagged()) { this.pressed = false; pushNote(T.hud.talkGone, "info"); }
    if (!settings().openMic) this.gate(this.pressed);
  }
  private gagged() { return !!me(ui())?.off.includes("mouth"); }
  private gate(open: boolean) { for (const t of this.stream?.getAudioTracks() ?? []) t.enabled = open; if (ui().talking !== open) setUi({ talking: open }); }
  /** Ten times a second: level meters, open microphone. */
  tick(now: number) {
    for (const p of this.peers.values()) p.level = p.chain ? loudness(p.chain.meter) : 0;
    if (!this.stream) return;
    this.watchLines();
    if (!this.ear && this.sound.ctx) this.listenToMyself();
    const l = this.ear ? loudness(this.ear.meter) : 0;
    if (Math.abs(l - ui().micLevel) > 0.015) setUi({ micLevel: l });
    if (settings().openMic) { if (l > SPEAK) this.openUntil = now + HOLD; this.gate(now < this.openUntil && !this.gagged()); }
    else if (ui().talking && (this.gagged() || !this.pressed)) { this.pressed = false; this.gate(false); }
  }

  /** Connects to everybody who has voice switched on, drops the others. Of two people always the same one calls, so two offers never cross. */
  sync(voices: string[]) {
    if (!this.stream) return;
    for (const id of voices) if (!this.peers.has(id)) { if (this.calls(id)) this.call(id, 0); else if (!ui().links[id]) this.mark(id, "wait"); }
    for (const id of [...this.peers.keys(), ...Object.keys(ui().links)]) if (!voices.includes(id)) this.drop(id);
  }
  private rooms: { echo: AudioNode; box: AudioNode; wobble: AudioNode } | null = null;
  /** The three places a voice can be sent through; shared by everybody, built when the first voice arrives. */
  private places(c: AudioContext) {
    if (this.rooms) return this.rooms;
    const tail = (sec: number, fall: number, soft: number) => { const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate); for (const s of [0, 1]) { const d = b.getChannelData(s); let low = 0; for (let i = 0; i < n; i++) { low += (Math.random() * 2 - 1 - low) * soft; d[i] = low * Math.exp((-i / c.sampleRate) * fall); } } const v = c.createConvolver(); v.buffer = b; return v; };
    const out = this.sound.voiceGain, echo = tail(1.9, 3.2, 0.4), box = tail(0.16, 26, 0.8), tin = c.createBiquadFilter(); tin.type = "peaking"; tin.frequency.value = 620; tin.Q.value = 1.6; tin.gain.value = 9;
    echo.connect(out); box.connect(tin).connect(out);
    // under water: the pitch sways and the loudness bubbles
    const wobble = c.createDelay(0.05), pump = c.createGain(), sway = c.createOscillator(), blub = c.createOscillator(), a = c.createGain(), b = c.createGain();
    wobble.delayTime.value = 0.012; sway.frequency.value = 5.2; a.gain.value = 0.0045; sway.connect(a).connect(wobble.delayTime); pump.gain.value = 0.9; blub.frequency.value = 9; b.gain.value = 0.5; blub.connect(b).connect(pump.gain); sway.start(); blub.start();
    wobble.connect(pump).connect(out); return (this.rooms = { echo, box, wobble });
  }
  private calls(id: string) { return ui().you < id; }
  private runs = Math.floor(Math.random() * 1e6);
  private call(id: string, tries: number) { this.unhook(id); const p = this.connect(id, ++this.runs, tries); void p.pc.setLocalDescription().then(() => this.post(id, p, { d: p.pc.localDescription }), () => undefined); }
  private post(id: string, p: Peer, m: object) { if (this.peers.get(id) === p) this.send({ t: "rtc", to: id, data: JSON.stringify({ n: p.run, ...m }) }); }
  private connect(id: string, run: number, tries: number): Peer {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const peer: Peer = { pc, run, since: performance.now(), tries, early: [], chain: null, el: new Audio(), level: 0 };
    this.peers.set(id, peer);
    for (const t of this.stream!.getTracks()) pc.addTrack(t, this.stream!);
    pc.onicecandidate = (e) => { if (e.candidate) this.post(id, peer, { c: e.candidate }); };
    pc.ontrack = (e) => {
      const c = this.sound.ctx, s = e.streams[0] ?? new MediaStream([e.track]);
      peer.el.srcObject = s; peer.el.muted = true; void peer.el.play().catch(() => undefined); // Chrome needs a media element to pull the stream
      if (!c) return;
      this.unplug(peer);
      const src = c.createMediaStreamSource(s), meter = c.createAnalyser(), low = c.createBiquadFilter(), pan = c.createStereoPanner(), gain = c.createGain();
      meter.fftSize = 256; low.type = "lowpass"; low.frequency.value = 18000; low.Q.value = 0.5; gain.gain.value = 0;
      const dry = c.createGain(), rooms = this.places(c), send = (to: AudioNode) => { const g = c.createGain(); g.gain.value = 0; gain.connect(g).connect(to); return g; };
      src.connect(meter); src.connect(low).connect(pan).connect(gain).connect(dry).connect(this.sound.voiceGain);
      peer.chain = { src, meter, low, pan, gain, dry, sends: { echo: send(rooms.echo), box: send(rooms.box), wobble: send(rooms.wobble) } };
    };
    pc.onconnectionstatechange = () => {
      if (this.peers.get(id) !== peer) return;
      if (pc.connectionState === "connected") { peer.tries = 0; this.mark(id, "ok"); }
      else if (pc.connectionState === "failed" || pc.connectionState === "disconnected") { peer.since = performance.now() - (pc.connectionState === "failed" ? PATIENCE : 0); if (ui().links[id] === "ok") this.mark(id, "wait"); }
    };
    if (ui().links[id] !== "failed") this.mark(id, "wait");
    return peer;
  }
  /** Lines that do not come up are called again; after three attempts the person is told that this network needs a relay and that writing always works. */
  private watchLines() {
    for (const [id, p] of this.peers) {
      if (p.pc.connectionState === "connected" || performance.now() - p.since < PATIENCE) continue;
      p.since = performance.now(); p.tries++;
      if (p.tries > 2) this.mark(id, "failed");
      if (this.calls(id)) this.call(id, p.tries);
    }
  }
  async signal(from: string, raw: string) {
    if (!this.stream) return;
    let m: { n?: number; d?: RTCSessionDescriptionInit; c?: RTCIceCandidateInit };
    try { m = JSON.parse(raw) as typeof m; } catch { return; }
    if (typeof m?.n !== "number") return;
    let p = this.peers.get(from);
    try {
      if (m.d?.type === "offer" && !this.calls(from)) {
        const tries = p?.tries ?? 0; this.unhook(from); p = this.connect(from, m.n, tries);
        const pc = p.pc; await pc.setRemoteDescription(m.d); await this.flush(p); await pc.setLocalDescription(); this.post(from, p, { d: pc.localDescription });
      } else if (p && p.run === m.n) {
        if (m.d?.type === "answer") { await p.pc.setRemoteDescription(m.d); await this.flush(p); }
        else if (m.c) { if (p.pc.remoteDescription) await p.pc.addIceCandidate(m.c); else if (p.early.length < 40) p.early.push(m.c); }
      }
    } catch { /* a stale message: the next attempt starts afresh */ }
  }
  /** Addresses that came before the description they belong to. */
  private async flush(p: Peer) { for (const c of p.early.splice(0)) await p.pc.addIceCandidate(c).catch(() => undefined); }
  /** How loud somebody is speaking right now; muted people keep their mouths shut for you. */
  level(id: string) { const l = this.peers.get(id)?.level ?? 0; return l > SPEAK && !ui().muted.includes(id) ? l : 0; }
  place(id: string, h: Heard) {
    const p = this.peers.get(id)?.chain, c = this.sound.ctx;
    if (!p || !c) return;
    const near = h.everywhere ? 1 : Math.max(0, 1 - h.distance / VOICE_RANGE), v = ui().muted.includes(id) ? 0 : near * (ui().volumes[id] ?? 1) * (h.muffled && !h.everywhere ? 0.75 : 1), t = c.currentTime;
    p.gain.gain.setTargetAtTime(v, t, 0.08); p.pan.pan.setTargetAtTime(h.everywhere ? 0 : Math.max(-0.85, Math.min(0.85, h.side)), t, 0.06);
    p.low.frequency.setTargetAtTime(h.muffled && !h.everywhere ? (h.room === "water" ? 900 : 520) : 18000, t, 0.1);
    const room = ROOMS[h.room]; p.dry.gain.setTargetAtTime(room.dry, t, 0.1); for (const k of ["echo", "box", "wobble"] as const) p.sends[k].gain.setTargetAtTime(room[k], t, 0.1);
  }
  /** For checks: what the crew currently sounds like. */
  report() { return [...this.peers].map(([id, p]) => ({ id, link: p.pc.connectionState, level: p.level, gain: p.chain?.gain.gain.value ?? 0, pan: p.chain?.pan.pan.value ?? 0, low: p.chain?.low.frequency.value ?? 0, echo: p.chain?.sends.echo.gain.value ?? 0, box: p.chain?.sends.box.gain.value ?? 0, wobble: p.chain?.sends.wobble.gain.value ?? 0 })); }
  private mark(id: string, link: VoiceLink | null) {
    const { [id]: old, ...rest } = ui().links;
    if (old === (link ?? undefined)) return;
    setUi({ links: link ? { ...rest, [id]: link } : rest });
  }
  private unplug(p: Peer) { const c = p.chain; if (!c) return; for (const n of [c.src, c.meter, c.low, c.pan, c.gain, c.dry, c.sends.echo, c.sends.box, c.sends.wobble]) n.disconnect(); p.chain = null; p.level = 0; }
  private drop(id: string) { this.mark(id, null); this.unhook(id); }
  private unhook(id: string) { const p = this.peers.get(id); if (!p) return; p.pc.onconnectionstatechange = p.pc.onicecandidate = p.pc.ontrack = null; p.pc.close(); this.unplug(p); p.el.srcObject = null; this.peers.delete(id); }
  dispose() { for (const id of [...this.peers.keys()]) this.drop(id); this.deaf(); for (const t of this.stream?.getTracks() ?? []) t.stop(); this.stream = null; }
}
