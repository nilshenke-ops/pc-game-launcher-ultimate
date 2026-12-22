// Sound without a library: four music stems that build up with the water, and effects synthesised
// on the fly (three variants for the frequent ones, slightly different pitch every time).
import { settings, useSettings } from "../settings";

type Synth = (s: Sfx, r: number, v: number) => void;
const STEMS = ["bass", "drums", "vibes", "trumpet"] as const;
const PAD = 0.1; // wrapped lead-in inside the files, so encoder padding never lands in the loop

/** A tiny toolbox for one effect: every helper schedules nodes relative to `t`. */
class Sfx {
  constructor(public c: AudioContext, public out: AudioNode, public t: number, private noiseBuf: AudioBuffer) {}
  tone(type: OscillatorType, f0: number, f1: number, at: number, dur: number, gain: number, attack = 0.005) {
    const o = this.c.createOscillator(), g = this.c.createGain(), t = this.t + at;
    o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(type: BiquadFilterType, f0: number, f1: number, q: number, at: number, dur: number, gain: number, attack = 0.004) {
    const n = this.c.createBufferSource(), f = this.c.createBiquadFilter(), g = this.c.createGain(), t = this.t + at;
    n.buffer = this.noiseBuf; n.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    n.connect(f).connect(g).connect(this.out); n.start(t, Math.random() * 1.5); n.stop(t + dur + 0.02);
  }
  bell(f: number, at: number, dur: number, gain: number) { for (const [k, a, d] of [[1, 1, 1], [2.01, 0.55, 0.7], [2.76, 0.4, 0.5], [5.4, 0.22, 0.25]]) this.tone("sine", f * k, f * k * 0.998, at, dur * d, gain * a, 0.002); }
  brass(f: number, at: number, dur: number, gain: number) { this.tone("sawtooth", f * 0.97, f, at, dur, gain * 0.35, 0.03); this.tone("square", f * 0.97, f, at, dur, gain * 0.16, 0.03); this.noise("bandpass", 1200, 900, 1, at, 0.05, gain * 0.2); }
}
const drop: Synth = (s, r, v) => s.tone("sine", 500 * r + v * 90, 1500 * r, 0, 0.07, 0.22);
const SOUNDS: Record<string, Synth> = {
  step: (s, r, v) => { s.noise("lowpass", 420 * r + v * 60, 120, 1, 0, 0.09, 0.32); s.tone("sine", 95 * r, 55, 0, 0.07, 0.2); s.tone("triangle", 1900 * r, 1500, 0.01, 0.02, 0.02); },
  wade: (s, r, v) => { s.noise("bandpass", 700 * r + v * 150, 300, 1.2, 0, 0.26, 0.3, 0.05); drop(s, r, v); },
  swim: (s, r) => s.noise("lowpass", 700 * r, 220, 1, 0, 0.5, 0.26, 0.15),
  jump: (s, r) => { s.tone("sine", 170 * r, 340, 0, 0.14, 0.2); s.noise("highpass", 1800, 900, 1, 0, 0.06, 0.06); },
  land: (s, r) => { s.tone("sine", 130 * r, 48, 0, 0.16, 0.42); s.noise("lowpass", 600, 140, 1, 0, 0.12, 0.3); s.bell(1500 * r, 0.01, 0.14, 0.02); },
  splash: (s, r) => { s.noise("bandpass", 1600 * r, 350, 0.8, 0, 0.6, 0.5, 0.01); for (let i = 0; i < 4; i++) s.tone("sine", 500 + Math.random() * 700, 1300, 0.15 + i * 0.07, 0.06, 0.1); },
  chips: (s, r, v) => { for (let i = 0; i < 3 + v; i++) s.tone("triangle", (2300 + Math.random() * 1500) * r, 1900, i * 0.045, 0.05, 0.17); },
  coin: (s, r) => { s.bell(1250 * r, 0, 0.3, 0.14); s.bell(1680 * r, 0.09, 0.5, 0.14); },
  win: (s, r) => { [523, 659, 784, 1046].forEach((f, i) => s.bell(f * r, i * 0.075, 0.5, 0.14)); },
  lose: (s, r) => { [330, 294, 233].forEach((f, i) => s.brass(f * r, i * 0.17, i === 2 ? 0.55 : 0.2, 0.17)); },
  jackpot: (s) => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => { s.bell(f, i * 0.08, 0.9, 0.14); s.brass(f / 2, i * 0.08, 0.3, 0.1); }); for (let i = 0; i < 14; i++) s.tone("triangle", 2200 + Math.random() * 1800, 2000, 0.4 + i * 0.05, 0.06, 0.1); },
  bell: (s) => { s.bell(660, 0, 1.6, 0.22); s.bell(660, 0.32, 2, 0.22); },
  round_start: (s) => { s.brass(196, 0, 0.18, 0.3); s.brass(261, 0.2, 0.18, 0.3); s.brass(392, 0.4, 0.6, 0.34); },
  payday: (s) => { for (let i = 0; i < 3; i++) s.bell(520, i * 0.42, 1.2, 0.22); s.noise("lowpass", 180, 60, 1, 0, 1.6, 0.5, 0.2); },
  lever: (s, r) => { s.noise("bandpass", 500 * r, 1500, 4, 0, 0.28, 0.35, 0.03); s.tone("square", 110, 60, 0.26, 0.12, 0.22); s.bell(900, 0.28, 0.4, 0.09); },
  paid: (s) => { [392, 523, 659, 784].forEach((f, i) => s.brass(f, i * 0.13, i === 3 ? 0.7 : 0.13, 0.22)); s.bell(1568, 0.5, 1, 0.1); },
  lifebuoy: (s) => { [440, 415, 392, 370].forEach((f, i) => s.brass(f, i * 0.2, 0.22, 0.2)); s.noise("bandpass", 900, 300, 1, 0.7, 0.9, 0.35, 0.08); },
  sink: (s) => { s.tone("sawtooth", 130, 32, 0, 3.4, 0.24, 0.2); s.noise("lowpass", 900, 90, 1, 0, 3.6, 0.6, 0.5); [392, 370, 349, 262].forEach((f, i) => s.brass(f, i * 0.4, 0.42, 0.18)); },
  finale: (s) => { [262, 330, 392, 523, 659].forEach((f, i) => s.brass(f, i * 0.16, 0.9 - i * 0.1, 0.18)); s.bell(1046, 0.8, 2, 0.14); },
  victory: (s) => { [392, 392, 523, 659, 784, 1046].forEach((f, i) => { s.brass(f, [0, 0.15, 0.3, 0.45, 0.6, 0.9][i], i === 5 ? 1.2 : 0.16, 0.2); }); s.bell(2093, 1, 1.6, 0.08); },
  horn: (s, r) => { for (const d of [1, 1.26, 0.5]) s.tone("sawtooth", 116 * r * d, 110 * r * d, 0, 1.1, 0.2, 0.06); s.noise("bandpass", 400, 300, 2, 0, 1.0, 0.12, 0.05); },
  pickup: (s, r) => { s.tone("sine", 300 * r, 620, 0, 0.09, 0.2); s.noise("highpass", 2500, 1500, 1, 0, 0.04, 0.08); },
  throw: (s, r) => s.noise("bandpass", 500 * r, 1900, 1.5, 0, 0.2, 0.3, 0.05),
  push: (s, r) => { s.tone("sine", 190 * r, 80, 0, 0.12, 0.35); s.noise("lowpass", 900, 250, 1, 0, 0.1, 0.25); },
  bonk: (s, r) => { s.bell(420 * r, 0, 0.35, 0.3); s.tone("sine", 210 * r, 90, 0, 0.12, 0.4); },
  tumble: (s, r) => { for (let i = 0; i < 4; i++) { s.tone("sine", (190 - i * 25) * r, 60, i * 0.16, 0.12, 0.3); s.bell(700 + i * 90, i * 0.16, 0.12, 0.05); } },
  chore_start: (s, r) => { s.noise("bandpass", 900 * r, 700, 3, 0, 0.12, 0.2); s.noise("bandpass", 1100 * r, 800, 3, 0.16, 0.12, 0.2); },
  scrub: (s, r, v) => s.noise("bandpass", (1500 + v * 300) * r, 2300, 2.5, 0, 0.16, 0.13, 0.05),
  task: (s) => { [784, 988, 1175].forEach((f, i) => s.bell(f, i * 0.1, 0.8, 0.13)); },
  buy: (s) => { s.noise("bandpass", 1800, 1100, 3, 0, 0.07, 0.2); s.bell(1320, 0.08, 0.7, 0.16); s.tone("triangle", 2600, 2400, 0.12, 0.05, 0.1); },
  ping: (s) => { s.tone("sine", 880, 880, 0, 0.12, 0.2); s.tone("sine", 1320, 1320, 0.13, 0.22, 0.2); },
  bubble: (s) => { for (let i = 0; i < 6; i++) s.tone("sine", 300 + i * 90, 700 + i * 130, i * 0.06, 0.08, 0.16); },
  salute: (s) => { [523, 523, 698].forEach((f, i) => s.brass(f, i * 0.14, i === 2 ? 0.5 : 0.12, 0.18)); },
  item: (s, r) => { s.tone("sine", 420 * r, 1100, 0, 0.18, 0.2); s.bell(1400 * r, 0.12, 0.5, 0.1); },
  event_blackout: (s) => { s.tone("sawtooth", 240, 28, 0, 1.4, 0.25); s.noise("highpass", 5000, 1500, 1, 0, 0.09, 0.2); },
  event_leak: (s) => { s.noise("highpass", 2600, 1200, 1, 0, 1.6, 0.35, 0.05); s.bell(330, 0, 0.8, 0.2); },
  event_seagull: (s) => { for (let i = 0; i < 4; i++) { s.tone("sawtooth", 900 + i * 60, 1500, i * 0.24, 0.11, 0.1, 0.02); s.tone("sawtooth", 1500, 850, i * 0.24 + 0.1, 0.12, 0.1, 0.01); } },
  event_tilt: (s) => { s.tone("sawtooth", 62, 41, 0, 2.2, 0.35, 0.4); s.noise("bandpass", 260, 140, 6, 0.1, 1.9, 0.5, 0.4); },
  event_happy: (s) => { [659, 784, 988, 1318, 988, 1318].forEach((f, i) => s.bell(f, i * 0.09, 0.4, 0.12)); },
  leak_at: (s) => s.noise("highpass", 3000, 1600, 1, 0, 1.2, 0.3, 0.02),
  flood1: (s) => { s.noise("lowpass", 500, 130, 1, 0, 2.6, 0.7, 0.6); s.bell(290, 0.1, 1.4, 0.2); s.bell(290, 0.8, 1.4, 0.2); },
  flood2: (s) => { for (let i = 0; i < 4; i++) { s.tone("square", 440, 440, i * 0.5, 0.22, 0.09); s.tone("square", 330, 330, i * 0.5 + 0.24, 0.22, 0.09); } s.noise("lowpass", 600, 120, 1, 0, 3, 0.7, 0.5); },
  countdown: (s) => { for (let i = 0; i < 10; i++) s.tone("square", i > 7 ? 1040 : 780, 760, i, 0.07, 0.08); },
  boiler_start: (s) => { s.noise("bandpass", 200, 900, 2, 0, 1.2, 0.3, 0.4); s.tone("sine", 70, 120, 0, 1.0, 0.3, 0.2); },
  boiler_burst: (s) => { s.noise("lowpass", 3500, 120, 0.7, 0, 1.3, 0.9, 0.003); s.tone("sine", 150, 30, 0, 0.7, 0.7); s.noise("highpass", 3000, 5000, 1, 0.08, 1.5, 0.22, 0.05); s.bell(240, 0.02, 0.8, 0.14); },
  cannon_fire: (s) => { s.noise("highpass", 4200, 6000, 1, 0, 1.15, 0.12, 0.05); s.bell(500, 0, 0.2, 0.1); },
  cannon_boom: (s) => { s.tone("sine", 120, 26, 0, 0.8, 0.9); s.noise("lowpass", 1800, 90, 1, 0, 0.7, 0.8, 0.003); s.tone("sawtooth", 500, 1300, 0.1, 0.55, 0.06, 0.1); },
  wheel_tick: (s, r) => s.tone("triangle", 1500 * r, 900, 0, 0.03, 0.14),
  wheel_stop: (s) => { s.bell(880, 0, 0.8, 0.16); s.bell(1108, 0.12, 0.9, 0.16); },
  slots_spin: (s) => { s.tone("square", 130, 70, 0, 0.16, 0.2); s.noise("bandpass", 600, 1800, 3, 0.1, 0.4, 0.2, 0.05); for (let i = 0; i < 18; i++) s.tone("triangle", 700 + (i % 5) * 120, 600, 0.45 + i * 0.09, 0.05, 0.05); },
  slots_win: (s) => { [784, 988, 1175, 1568].forEach((f, i) => s.bell(f, i * 0.08, 0.5, 0.14)); },
  slots_lose: (s) => { s.tone("triangle", 300, 170, 0, 0.24, 0.14); },
  reel_stop: (s, r) => { s.tone("square", 210 * r, 120, 0, 0.06, 0.16); s.bell(1200 * r, 0, 0.12, 0.05); },
  crabs_start: (s) => { s.noise("lowpass", 2600, 400, 1, 0, 0.12, 0.6, 0.002); s.brass(523, 0.18, 0.12, 0.14); s.brass(659, 0.32, 0.3, 0.14); },
  clack: (s, r, v) => s.tone("triangle", (900 + v * 260) * r, 700, 0, 0.028, 0.11),
  feed: (s, r) => { for (let i = 0; i < 5; i++) s.tone("sine", 700 * r + Math.random() * 500, 300, i * 0.04, 0.05, 0.12); },
  crabs_end: (s) => { [659, 784, 659, 1046].forEach((f, i) => s.brass(f, i * 0.1, i === 3 ? 0.5 : 0.1, 0.16)); },
  dice_throw: (s) => { for (let i = 0; i < 9; i++) s.tone("triangle", 1300 + Math.random() * 900, 900, i * 0.05, 0.035, 0.15); },
  die_land: (s, r) => { s.tone("triangle", 1500 * r, 800, 0, 0.05, 0.24); s.tone("sine", 260 * r, 160, 0, 0.05, 0.2); },
  splash_card: (s, r) => { s.noise("bandpass", 1500 * r, 500, 1, 0, 0.3, 0.3, 0.01); s.tone("sine", 480 * r, 1300, 0.04, 0.08, 0.14); },
  octopus_grumble: (s) => { for (let i = 0; i < 4; i++) s.tone("sawtooth", 95 - i * 8, 62, i * 0.17, 0.16, 0.2, 0.03); },
  octopus_laugh: (s) => { for (let i = 0; i < 5; i++) s.tone("sawtooth", 150 + (i % 2) * 40, 95, i * 0.13, 0.1, 0.18, 0.015); },
  puffer: (s) => { s.noise("bandpass", 800, 3200, 2, 0, 0.35, 0.5, 0.02); s.tone("sawtooth", 200, 850, 0, 0.3, 0.14); s.tone("sine", 900, 120, 0.4, 0.7, 0.2); },
  chest_open: (s, r) => { s.noise("bandpass", 420 * r, 900, 7, 0, 0.3, 0.4, 0.05); [988, 1318].forEach((f, i) => s.bell(f * r, 0.22 + i * 0.07, 0.5, 0.1)); },
  allin_now: (s) => { s.brass(392, 0, 0.5, 0.35); s.bell(1046, 0, 0.8, 0.2); },
  press: (s, r) => { s.tone("square", 160 * r, 90, 0, 0.09, 0.3); s.bell(700 * r, 0.02, 0.3, 0.1); },
  allin_wave: (s) => { s.noise("lowpass", 180, 1600, 1, 0, 3.6, 0.9, 2.6); for (let i = 0; i < 16; i++) s.tone("sine", 90, 60, i * 0.22, 0.1, 0.12 + i * 0.012); },
  allin_lose: (s) => { s.noise("bandpass", 1500, 200, 0.7, 0, 1.6, 0.8, 0.01); [294, 277, 262, 196].forEach((f, i) => s.brass(f, 0.2 + i * 0.22, 0.26, 0.2)); },
  tick: (s) => s.tone("triangle", 1700, 1300, 0, 0.03, 0.1),
  click: (s, r) => { s.tone("triangle", 1000 * r, 700, 0, 0.04, 0.12); },
  count: (s, r) => s.tone("triangle", 1600 * r, 1500, 0, 0.03, 0.08),
};
export const SOUND_COUNT = Object.keys(SOUNDS).length;
/** These arrive for every bet of everybody and would be noise if played for the whole ship at full volume. */
const MIN_GAP: Record<string, number> = { chips: 0.05, coin: 0.08, lose: 0.3, clack: 0.05, wheel_tick: 0.03, count: 0.03 };

export class Sound {
  ctx: AudioContext | null = null;
  private master!: GainNode; private low!: BiquadFilterNode; private fxGain!: GainNode; private musicGain!: GainNode; voiceGain!: GainNode;
  private noise!: AudioBuffer;
  private stemGain: GainNode[] = [];
  private sets = new Map<number, AudioBuffer[]>();
  private playing: { bpm: number; start: number; src: AudioBufferSourceNode[] } | null = null;
  private wantBpm = 112; private wantLevel = 1; private levelNow = -1;
  private last = new Map<string, number>();
  private off: () => void;
  private started = false;
  played = new Set<string>();

  constructor(private base: string) {
    const go = () => void this.unlock();
    for (const e of ["pointerdown", "keydown", "touchend"]) window.addEventListener(e, go);
    const un = useSettings.subscribe(() => this.volumes());
    const vis = () => { if (document.hidden) void this.ctx?.suspend(); else if (this.started) void this.ctx?.resume(); };
    document.addEventListener("visibilitychange", vis);
    this.off = () => { for (const e of ["pointerdown", "keydown", "touchend"]) window.removeEventListener(e, go); un(); document.removeEventListener("visibilitychange", vis); };
  }
  private async unlock() {
    if (this.ctx) { if (this.ctx.state === "suspended" && !document.hidden) void this.ctx.resume(); return; }
    let c: AudioContext;
    try { c = this.ctx = new AudioContext({ latencyHint: "interactive" }); } catch { return; }
    this.started = true;
    this.master = c.createGain(); this.low = c.createBiquadFilter(); this.low.type = "lowpass"; this.low.frequency.value = 20000; this.low.Q.value = 0.6;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    this.fxGain = c.createGain(); this.musicGain = c.createGain(); this.voiceGain = c.createGain();
    this.fxGain.connect(this.low); this.musicGain.connect(this.low); this.low.connect(this.master); this.voiceGain.connect(this.master); this.master.connect(comp).connect(c.destination);
    this.stemGain = STEMS.map(() => { const g = c.createGain(); g.gain.value = 0; g.connect(this.musicGain); return g; });
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.volumes();
    try { await this.loadSet(112); } catch { return; }
    this.startMusic(112, c.currentTime + 0.1, 0);
    void this.loadSet(132).catch(() => undefined);
  }
  private volumes() {
    if (!this.ctx) return;
    const s = settings(), t = this.ctx.currentTime;
    this.fxGain.gain.setTargetAtTime(s.effects * 0.9, t, 0.05); this.musicGain.gain.setTargetAtTime(s.music * 0.62, t, 0.05); this.voiceGain.gain.setTargetAtTime(s.voices, t, 0.05);
  }
  private async loadSet(bpm: number) {
    const set = await Promise.all(STEMS.map(async (n) => {
      const r = await fetch(`${this.base}absaufen/audio/${n}_${bpm}.mp3`);
      if (!r.ok) throw new Error("audio " + r.status);
      return this.ctx!.decodeAudioData(await r.arrayBuffer());
    }));
    this.sets.set(bpm, set);
  }
  private startMusic(bpm: number, when: number, offset: number) {
    const c = this.ctx, set = this.sets.get(bpm);
    if (!c || !set) return;
    const len = (16 * 4 * 60) / bpm;
    const src = set.map((buffer, i) => {
      const s = c.createBufferSource();
      s.buffer = buffer; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + len;
      s.connect(this.stemGain[i]); s.start(when, PAD + offset);
      return s;
    });
    this.playing = { bpm, start: when - offset, src };
    this.levelNow = -1; this.applyLevel();
  }
  /** 1 = bass and brushes … 3 = everything; fast = the 132 BPM version, switched at the next bar. */
  music(level: number, fast: boolean) {
    this.wantLevel = level; this.wantBpm = fast ? 132 : 112;
    if (!this.ctx || !this.playing) return;
    this.applyLevel();
    if (this.playing.bpm === this.wantBpm || !this.sets.has(this.wantBpm)) return;
    const { bpm, start, src } = this.playing, bar = (4 * 60) / bpm, now = this.ctx.currentTime;
    const next = Math.ceil((now + 0.05 - start) / bar), when = start + next * bar;
    for (const s of src) s.stop(when);
    this.startMusic(this.wantBpm, when, (next % 16) * ((4 * 60) / this.wantBpm));
  }
  private applyLevel() {
    if (this.levelNow === this.wantLevel || !this.ctx) return;
    this.levelNow = this.wantLevel;
    const on = [1, this.wantLevel >= 1 ? 1 : 0, this.wantLevel >= 2 ? 1 : 0.0, this.wantLevel >= 3 ? 1 : 0];
    this.stemGain.forEach((g, i) => g.gain.setTargetAtTime(on[i], this.ctx!.currentTime, 0.6));
  }
  underwater(on: boolean) { if (this.ctx) this.low.frequency.setTargetAtTime(on ? 700 : 20000, this.ctx.currentTime, on ? 0.08 : 0.18); }
  listener(x: number, y: number, z: number, yaw: number) {
    const l = this.ctx?.listener;
    if (!l) return;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    if (l.positionX) { l.positionX.value = x; l.positionY.value = y; l.positionZ.value = z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { (l as unknown as { setPosition(x: number, y: number, z: number): void }).setPosition(x, y, z); (l as unknown as { setOrientation(...a: number[]): void }).setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  has(name: string) { return name in SOUNDS; }
  play(name: string, at?: { x: number; y: number; z: number } | null, o: { gain?: number; rate?: number } = {}) {
    const c = this.ctx, f = SOUNDS[name];
    if (!f) return;
    this.played.add(name);
    if (!c || c.state !== "running") return;
    const t = c.currentTime;
    if (t - (this.last.get(name) ?? -1) < (MIN_GAP[name] ?? 0.02)) return;
    this.last.set(name, t);
    const g = c.createGain(); g.gain.value = o.gain ?? 1;
    let tail: AudioNode = g;
    if (at) {
      const p = c.createPanner(); p.panningModel = "equalpower"; p.distanceModel = "inverse"; p.refDistance = 2.2; p.maxDistance = 40; p.rolloffFactor = 1.3;
      p.positionX.value = at.x; p.positionY.value = at.y; p.positionZ.value = at.z;
      g.connect(p); tail = p;
    }
    tail.connect(this.fxGain);
    f(new Sfx(c, g, t + 0.002, this.noise), (o.rate ?? 1) * (0.94 + Math.random() * 0.12), Math.floor(Math.random() * 3));
    window.setTimeout(() => tail.disconnect(), 12000);
  }
  dispose() {
    this.off();
    if (this.playing) for (const s of this.playing.src) try { s.stop(); } catch { /* not started */ }
    this.playing = null; this.sets.clear();
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}
