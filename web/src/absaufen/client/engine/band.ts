// The ship's band: plays the sheet music from themes.ts live, note by note, so every place can change tempo, line-up
// and density at the next bar. The instruments are real recordings (band.mp3, made by absaufen-assets/music/samples.py
// from the free sound font FluidR3, MIT). Until they are loaded, or if that fails, computed instruments stand in.
import SAMPLES from "./band.json";
import { chord, melody, THEMES, type Chord, type Drum, type Note, type Theme, type ThemeId } from "./themes";

const TAU = Math.PI * 2, hz = (m: number) => 440 * 2 ** ((m - 69) / 12), SR = 32000;
type Voice = "pluck" | "tuba" | "drone" | "vibes" | "trumpet" | "muted" | "clarinet" | "accordion" | "glass" | "musicbox" | "brass" | "piano" | "strings" | "celesta" | "pad";
/** Seconds, harmonics [number, loudness, how fast it dies], tremolo, detuned copies, attack, whether it is held until the note ends */
interface Recipe { sec: number; h: (f: number) => [number, number, number][]; vib?: number; trem?: number; spread?: number[]; attack: number; hold: boolean; click?: number; gain: number; wet: number }
const bright = (weights: number[], lo: number, hi: number) => (f: number) => weights.map((w, i): [number, number, number] => { const x = f * (i + 1); return [i + 1, w / (Math.sqrt(1 + (x / hi) ** 6) * Math.sqrt(1 + (lo / x) ** 6)), 0]; });
const VOICES: Record<Voice, Recipe> = {
  pluck: { sec: 1.1, h: () => [[1, 1, 2.6], [2, 0.55, 7], [3, 0.28, 11], [5, 0.12, 18]], attack: 0.006, hold: true, click: 0.4, gain: 0.5, wet: 0.05 },
  tuba: { sec: 1.4, h: () => [[1, 1, 0.8], [2, 0.7, 1.2], [3, 0.42, 2], [4, 0.2, 3], [5, 0.1, 4]], attack: 0.03, hold: true, click: 0.12, gain: 0.4, wet: 0.1 },
  drone: { sec: 4, h: () => [[1, 1, 0], [2, 0.4, 0], [3, 0.16, 0]], spread: [0.997, 1.003], attack: 0.5, hold: true, gain: 0.3, wet: 0.3 },
  vibes: { sec: 2, h: () => [[1, 1, 1.9], [4, 0.35, 7], [10, 0.1, 22]], trem: 5.2, attack: 0.003, hold: false, gain: 0.13, wet: 0.35 },
  celesta: { sec: 1.6, h: () => [[1, 1, 2.6], [3, 0.3, 6], [6.3, 0.12, 14]], attack: 0.002, hold: false, gain: 0.14, wet: 0.6 },
  musicbox: { sec: 1.8, h: () => [[1, 1, 2.4], [2.98, 0.4, 5], [5.7, 0.22, 11], [9.1, 0.08, 20]], attack: 0.001, hold: false, click: 0.1, gain: 0.2, wet: 0.45 },
  trumpet: { sec: 2.4, h: bright([0.5, 0.75, 0.9, 0.7, 0.5, 0.36, 0.22, 0.15, 0.1], 480, 2300), vib: 0.006, attack: 0.022, hold: true, gain: 0.17, wet: 0.25 },
  muted: { sec: 2.4, h: bright([0.3, 0.6, 0.9, 1, 0.8, 0.5, 0.4, 0.25, 0.2, 0.1], 900, 2700), vib: 0.008, attack: 0.018, hold: true, gain: 0.2, wet: 0.2 },
  clarinet: { sec: 2.4, h: (f) => [[1, 1, 0], [2, 0.06, 0], [3, 0.55, 0], [5, f > 500 ? 0.12 : 0.28, 0], [7, 0.1, 0]], vib: 0.004, attack: 0.03, hold: true, gain: 0.12, wet: 0.25 },
  brass: { sec: 1.6, h: bright([0.8, 1, 0.8, 0.5, 0.3, 0.16, 0.1], 260, 1700), spread: [0.998, 1.004], attack: 0.03, hold: true, gain: 0.09, wet: 0.2 },
  accordion: { sec: 2.4, h: () => [1, 2, 3, 4, 5, 6, 8, 10].map((k): [number, number, number] => [k, (k % 2 ? 1 : 0.7) / k ** 0.9, 0]), spread: [0.995, 1.004], attack: 0.045, hold: true, gain: 0.075, wet: 0.2 },
  piano: { sec: 1.3, h: (f) => [1, 2, 3, 4, 5, 6, 7].map((k): [number, number, number] => [k * (1 + 0.0004 * k * k), 1 / k ** 1.25, (1.6 + k * 0.9) * (f / 260) ** 0.4]), spread: [0.9995, 1.0006], attack: 0.002, hold: false, click: 0.12, gain: 0.1, wet: 0.15 },
  strings: { sec: 1.8, h: () => [1, 2, 3, 4, 5, 6, 7, 8].map((k): [number, number, number] => [k, 1 / k, 0]), spread: [0.994, 1, 1.006], vib: 0.003, attack: 0.05, hold: true, gain: 0.05, wet: 0.35 },
  pad: { sec: 4, h: () => [1, 2, 3, 4, 5].map((k): [number, number, number] => [k, 1 / k ** 1.5, 0]), spread: [0.995, 1.005], vib: 0.002, attack: 0.35, hold: true, gain: 0.045, wet: 0.6 },
  glass: { sec: 4, h: () => [[1, 1, 0], [2, 0.16, 0], [3, 0.05, 0]], vib: 0.011, attack: 0.14, hold: true, gain: 0.17, wet: 0.7 },
};
const DRUM: Record<Drum, [sec: number, gain: number, sig: (t: number, r: number) => number]> = {
  kick: [0.22, 0.5, (t) => Math.sin(TAU * (52 * t + 5 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 16)],
  tap: [0.16, 0.4, (t, r) => r * Math.exp(-t * 32) * 0.6 + 0.3 * Math.sin(TAU * 190 * t) * Math.exp(-t * 40)],
  snare: [0.14, 0.24, (t, r) => r * Math.exp(-t * 30) + 0.35 * Math.sin(TAU * 210 * t) * Math.exp(-t * 36)],
  swish: [0.4, 0.05, (t, r) => r * Math.sin(Math.PI * Math.min(1, t / 0.4)) ** 1.5],
  ride: [0.4, 0.1, (t, r) => r * Math.exp(-t * 14) * 0.7 + 0.1 * Math.sin(TAU * 5230 * t) * Math.exp(-t * 9)],
  shaker: [0.07, 0.09, (t, r) => r * Math.sin(Math.PI * Math.min(1, t / 0.07))],
  clank: [0.45, 0.17, (t, r) => [523, 811, 1377, 2093].reduce((n, f, i) => n + Math.sin(TAU * f * t) * Math.exp(-t * (9 + i * 5)) * 0.4, 0) + r * Math.exp(-t * 90)],
  wood: [0.07, 0.24, (t) => (Math.sin(TAU * 880 * t) + 0.5 * Math.sin(TAU * 1420 * t)) * Math.exp(-t * 70)],
  timp: [0.9, 0.42, (t, r) => (Math.sin(TAU * 73 * t) + 0.5 * Math.sin(TAU * 110 * t) * Math.exp(-t * 4)) * Math.exp(-t * 4.5) + r * 0.2 * Math.exp(-t * 60)],
  cymbal: [1.6, 0.13, (t, r) => r * Math.exp(-t * 3)],
  hat: [0.09, 0.1, (t, r) => r * Math.exp(-t * 60)],
  brush: [0.2, 0.16, (t, r) => r * Math.exp(-t * 20)],
  tom: [0.4, 0.34, (t) => Math.sin(TAU * (105 * t + 3 * (1 - Math.exp(-t * 20)))) * Math.exp(-t * 9)],
};
/** Simple brightness of the noise in a drum: mixes in the difference to the last sample. */
const HISS: Partial<Record<Drum, number>> = { ride: 1, cymbal: 0.9, shaker: 0.85, swish: 0.6, hat: 1, brush: 0.6 };

/** Left and right: held notes differ a little on both sides, which makes a whole section out of one instrument. */
type Pcm = Float32Array<ArrayBuffer>[];
const cache = new Map<string, Pcm>(), WAVE = 2048;
function render(v: Voice, m: number): Pcm {
  const key = `${v}${m}`, old = cache.get(key); if (old) return old;
  const r = VOICES[v], n = Math.floor(r.sec * SR), f0 = hz(m), hs = r.h(f0).filter(([k]) => k * f0 < SR * 0.45), sum = hs.reduce((a, [, w]) => a + w, 0) || 1, spread = r.spread ?? [1], held = hs.every(([k, , d]) => !d && Number.isInteger(k));
  const sides = (held ? [0, 1] : [0]).map((side) => {
    const out = new Float32Array(n), breath = (i: number) => (r.vib ? 1 + r.vib * Math.sin(TAU * (5.5 + side * 0.4) * (i / SR)) * Math.min(1, Math.max(0, (i / SR - 0.16) * 5)) : 1);
    if (held) { // one round of the wave is enough
      const wave = new Float32Array(WAVE + 1); for (const [k, w] of hs) for (let i = 0; i <= WAVE; i++) wave[i] += (Math.sin((TAU * k * i) / WAVE + k * (1.7 + side * 0.55)) * w) / sum;
      const both = spread.length > 1 ? spread : [1], amp = 1 / Math.sqrt(both.length);
      for (const [j, s] of both.entries()) { const step = (WAVE * f0 * (1 + (s - 1) * (side ? 1.35 : 1) + (side ? 0.0012 : 0))) / SR; let ph = (j * 611 + side * 307) % WAVE; for (let i = 0; i < n; i++) { ph += step * breath(i); while (ph >= WAVE) ph -= WAVE; const q = ph | 0; out[i] += (wave[q] + (wave[q + 1] - wave[q]) * (ph - q)) * amp; } }
    } else for (const s of spread) for (const [k, w, d] of hs) {
      const amp = w / sum / Math.sqrt(spread.length), step = (TAU * f0 * k * s) / SR; let ph = (k * 1.7) % TAU;
      for (let i = 0; i < n; i++) { const t = i / SR; ph += step * breath(i); out[i] += Math.sin(ph) * amp * (d ? Math.exp(-t * d) : 1); }
    }
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      if (r.click && t < 0.04) out[i] += (Math.random() * 2 - 1) * r.click * 0.5 * Math.exp(-t * 130);
      if (r.trem) out[i] *= 1 - 0.35 * (0.5 + 0.5 * Math.sin(TAU * r.trem * t));
      out[i] *= Math.min(1, t / r.attack) * Math.min(1, (r.sec - t) / 0.08);
    }
    return out;
  });
  cache.set(key, sides); return sides;
}
const drums = new Map<Drum, Pcm>();
function renderDrum(d: Drum): Pcm {
  const old = drums.get(d); if (old) return old;
  const [sec, , sig] = DRUM[d], n = Math.floor(sec * 44100), out = new Float32Array(n), hiss = HISS[d] ?? 0.3; let last = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1, r = w - last * hiss; last = w; out[i] = sig(i / 44100, r) * Math.min(1, (n - i) / 200); }
  drums.set(d, [out]); return [out];
}
/** How loud the recorded instruments are in the mix. */
const LOUD: Record<Voice, number> = { pluck: 1.0, tuba: 0.8, drone: 0.75, vibes: 0.5, celesta: 0.5, musicbox: 0.62, trumpet: 0.66, muted: 0.68, clarinet: 0.66, accordion: 0.4, brass: 0.36, piano: 0.42, strings: 0.32, pad: 0.24, glass: 0.62 };
const HIT: Record<Drum, number> = { kick: 0.62, snare: 0.4, tap: 0.3, ride: 0.3, swish: 0.22, brush: 0.4, hat: 0.26, shaker: 0.16, wood: 0.24, clank: 0.2, cymbal: 0.32, tom: 0.5, timp: 0.62 };
type Row = [note: number, at: number, len: number];
/** All recorded notes, cut out of the one file. */
export class Kit {
  private cuts = new Map<string, { m: number; b: AudioBuffer }[]>();
  constructor(c: BaseAudioContext, all: AudioBuffer) {
    const x = all.getChannelData(0), sr = all.sampleRate; let click = 0; while (click < sr * 0.4 && Math.abs(x[click]) < 0.3) click++;
    const shift = click >= sr * 0.4 ? 0 : click / sr - 0.1; // every browser adds a different pause in front of an mp3
    for (const [v, rows] of Object.entries(SAMPLES.voices) as [string, Row[]][]) this.cuts.set(v, rows.map(([m, at, len]) => {
      const from = Math.max(0, Math.round((at + shift) * sr)), n = Math.max(1, Math.min(x.length - from, Math.round(len * sr))), b = c.createBuffer(1, n, sr); b.copyToChannel(x.subarray(from, from + n), 0); return { m, b };
    }));
  }
  note(v: string, m: number) { let best = this.cuts.get(v)![0]; for (const n of this.cuts.get(v)!) if (Math.abs(n.m - m) < Math.abs(best.m - m)) best = n; return best; }
}
/** Only every third note is computed, the ones between are played a little faster or slower. */
const near = (m: number) => Math.round(m / 3) * 3;

interface Score { t: Theme; chords: Chord[]; lead: Note[][]; second: Note[][] | null; riff: Note[] }
const scores = new Map<ThemeId, Score>();
function score(id: ThemeId): Score {
  let s = scores.get(id);
  if (!s) {
    const t = THEMES[id];
    s = { t, chords: t.chords.split(/\s+/).map(chord), lead: melody(t.lead.notes, t.beats), second: t.second ? melody(t.second.notes, t.beats) : null, riff: [] };
    if (t.bass.riff) { let at = 0; for (const w of t.bass.riff.split(" ")) { const [m, l] = w.split(":").map(Number); s.riff.push({ at, m, len: l, slide: false }); at += l; } }
    scores.set(id, s);
  }
  return s;
}

const LAYERS = ["bass", "drums", "comp", "lead"] as const;
type Layer = (typeof LAYERS)[number];
export class Band {
  /** the recorded instruments, once they are there */ kit: Kit | null = null;
  private gain: Record<Layer, GainNode>; private echo: Record<Layer, GainNode>; private wet: GainNode; private bus: GainNode;
  private bufs = new Map<Pcm, AudioBuffer>();
  private now: { id: ThemeId; bar: number; at: number; sources: Set<AudioBufferSourceNode> } | null = null;
  private want: ThemeId | null = null; private level = 3; private rush = false; private timer = 0;
  constructor(private c: BaseAudioContext, out: AudioNode) {
    // a soft squeeze holds the band together like a good recording
    this.bus = c.createGain(); const glue = c.createDynamicsCompressor(), up = c.createGain(); glue.threshold.value = -20; glue.knee.value = 18; glue.ratio.value = 3; glue.attack.value = 0.012; glue.release.value = 0.22; up.gain.value = 1.12;
    this.bus.connect(glue).connect(up).connect(out);
    this.wet = c.createGain(); const conv = c.createConvolver(); conv.buffer = this.hall(); this.wet.connect(conv).connect(this.bus);
    // the band sits in a half circle: chords left, tune right of the middle, bass and drums in the middle
    const layers = (to: AudioNode) => Object.fromEntries(LAYERS.map((l) => { const g = c.createGain(), p = c.createStereoPanner(); g.gain.value = 0; p.pan.value = { bass: 0, drums: 0.08, comp: -0.28, lead: 0.16 }[l]; g.connect(p).connect(to); return [l, g]; })) as Record<Layer, GainNode>;
    this.gain = layers(this.bus); this.echo = layers(this.wet);
  }
  /** The echo of a big hall, different on both sides. */
  private hall() {
    const sr = this.c.sampleRate, n = Math.floor(sr * 1.7), b = this.c.createBuffer(2, n, sr);
    for (const side of [0, 1]) { const d = b.getChannelData(side); let low = 0; for (let i = 0; i < n; i++) { const t = i / sr; low += (Math.random() * 2 - 1 - low) * (0.5 - Math.min(0.3, t * 0.3)); d[i] = low * Math.exp(-t * 4) * Math.min(1, t * 90); } }
    return b;
  }
  /** Fetches the recorded instruments; the band changes over at the next note. */
  async load(url: string) {
    try { const r = await fetch(url); if (!r.ok) return; const b = await this.c.decodeAudioData(await r.arrayBuffer()); this.kit = new Kit(this.c, b); } catch { /* the computed instruments go on */ }
  }
  start() { if (!this.timer) this.timer = window.setInterval(() => this.tick(), 90); }
  stop() { clearInterval(this.timer); this.timer = 0; this.cut(0); this.bus.disconnect(); }
  /** level −1 = silence, 0 bass, 1 + drums, 2 + chords, 3 + melody; rush = denser and faster, from the next bar on. */
  play(id: ThemeId, level: number, rush: boolean) {
    this.want = id; this.rush = rush;
    if (level !== this.level || !this.now) { this.level = level; this.fade(); }
  }
  private fade() {
    const mix = this.want ? THEMES[this.want].mix : undefined, t = this.c.currentTime;
    LAYERS.forEach((l, i) => { for (const g of [this.gain[l], this.echo[l]]) g.gain.setTargetAtTime(this.level >= i ? (mix?.[l] ?? 1) : 0, t, this.level < 0 ? 0.15 : 0.5); });
  }
  private cut(after: number) { const t = this.c.currentTime + after; for (const s of this.now?.sources ?? []) try { s.stop(t); } catch { /* already over */ } }
  private tick() { if (this.c.state === "running" || this.c instanceof OfflineAudioContext) this.fill(this.c.currentTime + 0.35); }
  /** Writes all bars that begin before `until`. */
  fill(until: number) {
    if (!this.want) return;
    if (this.now && this.now.id !== this.want) { this.cut(0.12); this.now = null; }
    if (!this.now) { this.now = { id: this.want, bar: 0, at: this.c.currentTime + 0.14, sources: new Set() }; this.fade(); }
    const n = this.now;
    if (n.at < this.c.currentTime - 0.5) n.at = this.c.currentTime + 0.1; // the device was asleep
    while (n.at < until) { n.at += this.bar(score(n.id), n.bar, n.at); n.bar++; }
  }
  private bar(s: Score, bar: number, at: number): number {
    const { t } = s, rush = this.rush, beat = 60 / (t.bpm * (rush ? t.rush.tempo : 1)), i = bar % s.chords.length, round = Math.floor(bar / s.chords.length) % 3, last8 = i % 8 === 7, ch = s.chords[i], next = s.chords[(i + 1) % s.chords.length];
    const when = (b: number) => { const k = Math.floor(b), f = b - k, late = 0.5 + t.swing / 6; return at + (k + (f <= 0.5 ? f * 2 * late : late + (f - 0.5) * 2 * (1 - late))) * beat; };
    // bass
    const low = (m: number) => (m < 28 ? m + 12 : m), b = t.bass, play = (x: number, m: number, len: number, g = 1) => this.note("bass", b.inst, low(m), when(x), len * beat * 0.94, g);
    if (b.style === "walk") [ch.root, ...(i % 4 === 2 ? [ch.root + 7, ch.root + 12] : [ch.root + ch.third, ch.root + 7]), next.root + (i % 2 ? 1 : -1)].forEach((m, k) => play(k, m, 1, k % 2 ? 0.85 : 1));
    else if (b.style === "oom") { play(0, ch.root, 1); play(2, ch.root + (ch.root > 34 ? -5 : 7), 1, 0.9); if (i % 4 === 3 || rush) play(3, next.root + 2, 1, 0.8); }
    else if (b.style === "waltz") { play(0, i % 2 ? ch.root + (ch.root > 34 ? -5 : 7) : ch.root, 1.2); if (rush) play(2, ch.root, 0.8, 0.7); }
    else if (b.style === "hold") play(0, ch.root + 12, t.beats, 0.9);
    else for (const n of s.riff) play(n.at, ch.root + n.m, n.len, n.at ? 0.85 : 1);
    if (rush && b.style === "walk") [0.5, 1.5, 2.5].forEach((x) => play(x, ch.root + 12, 0.4, 0.5));
    // drums
    const hit = (d: Drum, p: string, g = 1) => { for (let k = 0; k < p.length; k++) if (p[k] !== ".") this.drum(d, when(k / 2), (p[k] === "X" ? 1.5 : 1) * g); };
    for (const [d, p] of Object.entries({ ...t.drums, ...(rush ? t.rush.drums : {}) }) as [Drum, string][]) hit(d, p);
    if (bar && i % 8 === 0) this.drum("cymbal", at, i ? 0.4 : 0.8);
    if (last8 && t.fill && this.level > 0) (t.fill === "tom" ? (["snare", "snare", "tom", "tom"] as const) : (["brush", "snare", "brush", "snare"] as const)).forEach((d, k) => this.drum(d, when(t.beats - 2 + k / 2), 0.55 + k * 0.16));
    // chords
    const hits = (rush ? t.rush.hits : t.comp.hits).split("|"), h = hits[i % hits.length], up = t.comp.inst === "vibes" || t.comp.inst === "celesta" ? 12 : 0;
    if (h.startsWith("arp")) {
      const step = h === "arp2" ? 0.25 : 0.5, order = [...ch.tones, ...ch.tones.slice(1, -1).reverse()];
      for (let k = 0; k * step < t.beats; k++) this.note("comp", t.comp.inst, order[k % order.length] + up, when(k * step), 0.8 * beat, k % 4 ? 0.65 : 0.9);
    } else for (let k = 0; k < h.length; k++) if (h[k] !== ".") ch.tones.forEach((m, j) => this.note("comp", t.comp.inst, m + up, when(k / 2) + j * (t.comp.inst === "vibes" ? 0.009 : 0.003), beat * 0.42, h[k] === "X" ? 1.25 : 0.85));
    if (t.comp.roll && i % 4 === 3) for (let k = 0; k < 4; k++) this.note("comp", "vibes", ch.tones[3 - k] + 24, when(2 + k / 2), beat, 0.8);
    if (t.pad) for (const m of ch.tones) this.note("comp", "pad", m, at, beat * t.beats * 1.04, t.pad * (rush ? 1.3 : 1));
    // melody
    const sing = (list: Note[], v: Voice, g: number) => { for (const n of list) this.note("lead", v, n.m, when(n.at) + 0.012, (when(n.at + n.len) - when(n.at)) * (n.len <= 0.5 ? 0.8 : 0.95), g * (n.slide ? 1.12 : n.at % 1 ? 0.86 : 1), n.slide); };
    // the second time round somebody else has the tune, the third time both play it together
    const solo = round === 1 && t.solo ? t.solo : t.lead.inst; sing(s.lead[i], solo, 1);
    if (round === 2 && t.solo) for (const n of s.lead[i]) this.note("lead", t.solo, n.m > 72 ? n.m - 12 : n.m + (t.solo === "vibes" || t.solo === "celesta" ? 12 : 0), when(n.at) + 0.02, (when(n.at + n.len) - when(n.at)) * 0.85, 0.5);
     if (s.second && (bar >= s.chords.length || (t.hook && i < 8))) sing(s.second[i], t.second!.inst, 0.8);
    return beat * t.beats;
  }
  private buffer(d: Pcm, sr: number) { let b = this.bufs.get(d); if (!b) { b = this.c.createBuffer(d.length, d[0].length, sr); d.forEach((x, i) => b!.copyToChannel(x, i)); this.bufs.set(d, b); } return b; }
  private note(l: Layer, v: Voice, m: number, at: number, len: number, g: number, slide = false) {
    const r = VOICES[v]; if (this.kit) { this.real(this.kit, l, v, m, at, len, g, slide); return; }
    const base = near(m), rate = 2 ** ((m - base) / 12), t = at + (Math.random() - 0.5) * 0.008;
    const s = this.c.createBufferSource(); s.buffer = this.buffer(render(v, base), SR);
    if (slide) { s.playbackRate.setValueAtTime(rate * 0.93, t); s.playbackRate.exponentialRampToValueAtTime(rate, t + 0.09); } else s.playbackRate.value = rate;
    const e = this.c.createGain(), end = r.hold ? Math.min(len, r.sec / rate) : r.sec / rate; e.gain.setValueAtTime(r.gain * g, t);
    if (r.hold) { e.gain.setValueAtTime(r.gain * g, t + Math.max(0.02, end - 0.02)); e.gain.linearRampToValueAtTime(0, t + end + 0.06); }
    this.send(s, e, l, r.wet, t, r.hold ? end + 0.08 : end);
  }
  /** The same with a recorded instrument: loud notes are also brighter, held notes end softly. */
  private real(kit: Kit, l: Layer, v: Voice, m: number, at: number, len: number, g: number, slide: boolean) {
    const r = VOICES[v], { m: base, b } = kit.note(v, m), rate = 2 ** ((m - base) / 12), loud = LOUD[v] * g * (0.92 + Math.random() * 0.16), t = Math.max(this.c.currentTime, at + (Math.random() - 0.5) * 0.012);
    const s = this.c.createBufferSource(), e = this.c.createGain(), f = this.c.createBiquadFilter(), full = b.duration / rate, tail = v === "pad" || v === "strings" || v === "glass" ? 0.35 : r.hold ? 0.09 : 0.25, end = r.hold ? Math.min(len, full - 0.06) : Math.min(full, Math.max(len, 0.5) + 0.5);
    s.buffer = b; if (slide) { s.playbackRate.setValueAtTime(rate * 0.945, t); s.playbackRate.exponentialRampToValueAtTime(rate, t + 0.08); } else s.playbackRate.value = rate;
    f.type = "lowpass"; f.frequency.value = l === "lead" ? 5200 + 5200 * g : l === "bass" ? 3800 : 7000; f.Q.value = 0.3; s.connect(f);
    e.gain.setValueAtTime(loud, t); e.gain.setValueAtTime(loud, t + Math.max(0.03, end - 0.02)); e.gain.setTargetAtTime(0, t + Math.max(0.03, end - 0.02), tail / 3);
    this.send(s, e, l, r.wet, t, Math.min(full, end + tail * 1.6), f);
  }
  private drum(d: Drum, at: number, g: number) {
    if (this.kit) { const s = this.c.createBufferSource(), e = this.c.createGain(), { b } = this.kit.note(d, 0); s.buffer = b; s.playbackRate.value = 0.985 + Math.random() * 0.03; e.gain.value = HIT[d] * g * (0.82 + Math.random() * 0.3); this.send(s, e, "drums", d === "timp" ? 0.4 : 0.14, at + (Math.random() - 0.5) * 0.008, b.duration); return; }
    const s = this.c.createBufferSource(), e = this.c.createGain(); s.buffer = this.buffer(renderDrum(d), 44100); e.gain.value = DRUM[d][1] * g * (0.9 + Math.random() * 0.2);
    this.send(s, e, "drums", 0.1, at, DRUM[d][0]);
  }
  private wets = new Map<string, GainNode>();
  private send(s: AudioBufferSourceNode, e: GainNode, l: Layer, wet: number, at: number, len: number, from: AudioNode = s) {
    from.connect(e); e.connect(this.gain[l]);
    let w = this.wets.get(l + wet); if (!w) { w = this.c.createGain(); w.gain.value = wet; w.connect(this.echo[l]); this.wets.set(l + wet, w); }
    e.connect(w);
    s.start(Math.max(this.c.currentTime, at)); s.stop(at + len);
    const set = this.now!.sources; set.add(s); s.onended = () => { set.delete(s); e.disconnect(); };
  }
}
