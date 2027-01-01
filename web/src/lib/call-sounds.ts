// The soundboard inside a call: microphone and sounds are mixed on this device and leave it as one voice – like on Discord. The sounds are the
// person's own ones (the copies this device keeps, sound-cache.ts) and a few that are made here on the spot, so there is always something to press.
import { readCache } from "./offline-cache";
import { getCachedSound } from "./sound-cache";
import type { Sound } from "./types";

export const MADE = [["tusch", "Tusch", "🎺"], ["hupe", "Hupe", "📯"], ["trommel", "Trommelwirbel", "🥁"], ["pech", "Pech gehabt", "😢"], ["treffer", "Treffer", "🎯"], ["grille", "Grillen", "🦗"]] as const;
export interface CallSound { id: string; name: string; icon: string; own: boolean; volume: number }

/** What can be pressed in the call: the own sounds that are on this device, favourites first, then the made ones. */
export function callSounds(cached: ReadonlySet<string>): CallSound[] {
  const d = readCache<Sound[] | { sounds?: Sound[] }>("sounds.list")?.data, list = Array.isArray(d) ? d : d?.sounds ?? [];
  return [...list.filter((s) => cached.has(s.id)).sort((a, b) => Number(b.favorite) - Number(a.favorite)).map((s) => ({ id: s.id, name: s.name, icon: s.icon || "🔊", own: true, volume: Math.min(1, s.volume / 100) })),
    ...MADE.map(([id, name, icon]) => ({ id, name, icon, own: false, volume: 0.8 }))];
}

type Note = [at: number, hz: number, len: number, wave?: OscillatorType, to?: number];
const TUNES: Record<string, Note[]> = {
  tusch: [[0, 392, .14, "sawtooth"], [.15, 523, .14, "sawtooth"], [.3, 659, .14, "sawtooth"], [.45, 784, .7, "sawtooth"], [.45, 523, .7, "sawtooth"]],
  hupe: [[0, 440, .35, "square"], [0, 554, .35, "square"], [.42, 440, .8, "square"], [.42, 554, .8, "square"]],
  pech: [[0, 311, .3, "triangle"], [.32, 293, .3, "triangle"], [.64, 277, .3, "triangle"], [.96, 261, .9, "triangle", 196]],
  treffer: [[0, 1046, .09, "sine"], [.09, 1568, .5, "sine"]],
  grille: [0, .18, .36, 1, 1.18, 1.36].map((at) => [at, 4200, .09, "sine"] as Note),
};
function make(ctx: BaseAudioContext, id: string): AudioBuffer {
  const rate = ctx.sampleRate, notes = TUNES[id], len = notes ? Math.max(...notes.map((n) => n[0] + n[2])) + .1 : 1.9, b = ctx.createBuffer(1, Math.ceil(len * rate), rate), d = b.getChannelData(0);
  if (!notes) { // drum roll: ever denser hits and a crash
    let at = 0; const hit = (t0: number, l: number, v: number) => { for (let i = 0, a = Math.floor(t0 * rate); i < l * rate && a + i < d.length; i++) d[a + i] += (Math.random() * 2 - 1) * v * Math.exp(-6 * i / (l * rate)); };
    while (at < 1.2) { hit(at, .06, .22 + at * .2); at += .05; } hit(1.25, .6, .7); return b;
  }
  for (const [at, hz, l, wave = "sine", to = hz] of notes) {
    let ph = 0; for (let i = 0, a = Math.floor(at * rate), n = Math.floor(l * rate); i < n && a + i < d.length; i++) {
      ph += (hz + (to - hz) * (i / n)) / rate; const x = ph % 1, v = wave === "square" ? (x < .5 ? .6 : -.6) : wave === "sawtooth" ? 2 * x - 1 : wave === "triangle" ? 4 * Math.abs(x - .5) - 1 : Math.sin(2 * Math.PI * x);
      d[a + i] += v * .3 * Math.min(1, i / (.01 * rate), (n - i) / (.04 * rate));
    }
  }
  return b;
}

/** Microphone plus sounds as one track. */
export class SoundMix {
  private ctx = new AudioContext(); private out = this.ctx.createMediaStreamDestination(); private mic: MediaStreamAudioSourceNode | null = null;
  private ready = new Map<string, AudioBuffer>(); private live = new Set<AudioBufferSourceNode>();
  get track() { return this.out.stream.getAudioTracks()[0]; }
  setMic(s: MediaStream) { try { this.mic?.disconnect(); } catch { /* none */ } this.mic = this.ctx.createMediaStreamSource(s); this.mic.connect(this.out); void this.ctx.resume(); }
  async play(s: CallSound, heard = true): Promise<boolean> {
    await this.ctx.resume().catch(() => undefined);
    let b = this.ready.get(s.id);
    if (!b) { try { const rec = s.own ? await getCachedSound(s.id) : null; if (s.own && !rec) return false; b = rec ? await this.ctx.decodeAudioData(await rec.blob.arrayBuffer()) : make(this.ctx, s.id); this.ready.set(s.id, b); } catch { return false; } }
    const n = this.ctx.createBufferSource(), g = this.ctx.createGain(); n.buffer = b; g.gain.value = s.volume; n.connect(g); g.connect(this.out);
    if (heard) { const h = this.ctx.createGain(); h.gain.value = .6; g.connect(h); h.connect(this.ctx.destination); }
    this.live.add(n); n.onended = () => { this.live.delete(n); g.disconnect(); }; n.start(0, 0, 30); return true;
  }
  stopAll() { for (const n of this.live) { try { n.stop(); } catch { /* over */ } } this.live.clear(); }
  close() { this.stopAll(); this.track.stop(); void this.ctx.close().catch(() => undefined); }
}
