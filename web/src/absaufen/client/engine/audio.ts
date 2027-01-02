// Sound without a library and without files: the band plays live (band.ts), and the effects are synthesised
// on the fly (three variants for the frequent ones, slightly different pitch every time).
import type { GameId, ItemId } from "../../shared/balance";
import { settings, useSettings } from "../settings";
import { Band } from "./band";
import type { ThemeId } from "./themes";

type Synth = (s: Sfx, r: number, v: number) => void;

/** A tiny toolbox for one effect: every helper schedules nodes relative to `t`. */
class Sfx {
  constructor(public c: BaseAudioContext, public out: AudioNode, public t: number, private noiseBuf: AudioBuffer) {}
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
  /** the bubble language of the guests */
  blub: (s, r, v) => { for (let i = 0; i < 4 + v; i++) { const f = (190 + Math.random() * 170) * r, at = i * 0.13 + Math.random() * 0.03; s.tone("sine", f, f * (1.6 + Math.random()), at, 0.1, 0.34, 0.012); s.tone("triangle", f * 2, f * 2.6, at, 0.07, 0.09, 0.01); if (i % 2) s.noise("bandpass", 900 * r, 1700, 5, at + 0.05, 0.05, 0.12); } },
  ratchet: (s, r) => { s.noise("bandpass", 2400 * r, 1500, 5, 0, 0.03, 0.5); s.tone("square", 210 * r, 150, 0, 0.03, 0.08); s.noise("bandpass", 1500 * r, 900, 4, 0.07, 0.03, 0.3); },
  // the wood, the mountain and things to find
  ex_tone: (s, r) => { s.bell(392 * r, 0, 1.5, 0.34); s.tone("sine", 196 * r, 196 * r, 0, 1.1, 0.2, 0.02); }, ex_key: (s, r) => { s.tone("triangle", 262 * r, 262 * r, 0, 0.7, 0.3, 0.004); s.tone("sine", 524 * r, 524 * r, 0, 0.4, 0.14, 0.004); },
  ride_go: (s) => { s.bell(880, 0, 0.5, 0.2); s.bell(880, 0.22, 0.5, 0.2); s.bell(1175, 0.44, 0.9, 0.24); s.noise("lowpass", 900, 200, 1, 0.5, 0.25, 0.35, 0.002); }, ride_click: (s, r) => { s.noise("bandpass", 1900 * r, 1500, 5, 0, 0.035, 0.3, 0.001); s.tone("square", 210 * r, 150, 0, 0.03, 0.07); },
  ride_brake: (s) => { s.noise("highpass", 3200, 1600, 0.8, 0, 0.9, 0.24, 0.03); s.tone("sine", 90, 50, 0, 0.35, 0.4); }, ride_scream: (s, r) => { for (const [f, at] of [[520, 0], [660, 0.07], [430, 0.12]]) { s.tone("triangle", f * r, f * r * 1.5, at, 0.5, 0.11, 0.05); s.tone("triangle", f * r * 1.5, f * r * 0.9, at + 0.5, 0.75, 0.1, 0.02); s.tone("sine", f * r * 2.02, f * r * 2.8, at, 0.9, 0.03, 0.08); } },
  lukas: (s) => { s.noise("lowpass", 700, 90, 1, 0, 0.18, 0.9, 0.001); s.tone("sine", 120, 45, 0, 0.3, 0.8); s.tone("triangle", 260, 900, 0.03, 0.4, 0.08); }, lukas_bell: (s) => { for (let i = 0; i < 4; i++) { s.bell(1320, i * 0.16, 1.3, 0.3); s.bell(1980, i * 0.16, 0.9, 0.14); } },
  ex_star: (s) => { [1047, 1319, 1568, 2093].forEach((f, i) => s.bell(f, i * 0.07, 0.6, 0.2)); }, ex_place: (s) => { [523, 659, 784].forEach((f, i) => s.bell(f, i * 0.12, 0.8, 0.18)); }, ex_rune: (s) => { s.tone("sine", 110, 220, 0, 1.1, 0.4, 0.1); s.bell(880, 0.3, 1.2, 0.2); s.bell(1320, 0.5, 1.2, 0.15); },
  ex_open: (s) => { s.noise("lowpass", 260, 90, 1, 0, 2.6, 0.9, 0.2); s.tone("sine", 60, 42, 0, 2.4, 0.6, 0.2); [330, 415, 494, 659].forEach((f, i) => s.bell(f, 1.6 + i * 0.14, 1.2, 0.2)); }, ex_song: (s) => { [392, 494, 587, 784, 988].forEach((f, i) => s.bell(f, i * 0.1, 1.6, 0.26)); }, ex_wrong: (s) => { s.tone("sine", 190, 120, 0, 0.4, 0.4); s.tone("sine", 140, 90, 0.16, 0.5, 0.36); },
  ex_chest: (s) => { s.noise("bandpass", 420, 900, 3, 0, 0.35, 0.3, 0.1); [659, 784, 988, 1319].forEach((f, i) => s.bell(f, 0.3 + i * 0.08, 0.7, 0.24)); }, ex_dig: (s, r) => { for (let i = 0; i < 3; i++) s.noise("lowpass", 900 * r, 240, 1, i * 0.16, 0.13, 0.55, 0.01); },
  ex_cow: (s) => { s.tone("sawtooth", 150, 190, 0, 0.35, 0.22, 0.05); s.tone("sawtooth", 190, 118, 0.35, 0.95, 0.24, 0.02); }, ex_sheep: (s) => { for (let i = 0; i < 9; i++) s.tone("sawtooth", 330 - i * 6, 300 - i * 6, i * 0.075, 0.065, 0.17, 0.01); }, ex_pig: (s) => { for (let i = 0; i < 3; i++) { s.noise("bandpass", 420, 260, 3, i * 0.2, 0.14, 0.5, 0.01); s.tone("sawtooth", 130, 90, i * 0.2, 0.13, 0.2, 0.01); } }, ex_hen: (s) => { for (let i = 0; i < 4; i++) s.tone("square", i === 3 ? 620 : 430, i === 3 ? 820 : 380, i * 0.15, i === 3 ? 0.24 : 0.07, 0.1, 0.005); }, ex_crab: (s) => { for (let i = 0; i < 6; i++) s.noise("highpass", 3200, 2600, 2, i * 0.09, 0.03, 0.4, 0.001); },
  ex_armour: (s) => { s.bell(520, 0.24, 0.7, 0); s.bell(810, 0.16, 0.5, 0.05); s.noise("bandpass", 2400, 1400, 2, 0, 0.16, 0.35, 0.001); s.tone("sine", 210, 150, 0.4, 0.5, 0.12, 0.05); }, ex_bell: (s) => { for (let i = 0; i < 3; i++) { s.bell(196, 0.5, 2.6, i * 0.8); s.bell(392, 0.22, 1.8, i * 0.8); } }, ex_scarecrow: (s) => { s.noise("highpass", 1800, 900, 1, 0, 0.35, 0.3, 0.05); for (let i = 0; i < 3; i++) s.tone("sawtooth", 680, 480, 0.35 + i * 0.22, 0.13, 0.12, 0.01); }, ex_frog: (s) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 7; j++) s.tone("square", 210 + j * 14, 200 + j * 14, i * 0.42 + j * 0.035, 0.025, 0.13, 0.004); },
  ex_cat: (s, r) => { s.tone("sine", 640 * r, 900 * r, 0, 0.12, 0.26, 0.03); s.tone("sine", 900 * r, 520 * r, 0.12, 0.3, 0.24, 0.01); for (let i = 0; i < 16; i++) s.noise("lowpass", 180, 120, 2, 0.5 + i * 0.05, 0.03, 0.3, 0.01); }, ex_owl: (s) => { s.tone("sine", 392, 370, 0, 0.3, 0.32, 0.05); s.tone("sine", 392, 340, 0.45, 0.7, 0.34, 0.06); },
  ex_fire: (s) => { s.noise("bandpass", 700, 1900, 0.8, 0, 0.5, 0.4, 0.08); for (let i = 0; i < 6; i++) s.noise("highpass", 2600, 2000, 1, 0.3 + Math.random() * 0.8, 0.02, 0.35, 0.001); }, ex_duck: (s) => { for (let i = 0; i < 3; i++) s.tone("sawtooth", 360 - i * 20, 250, i * 0.2, 0.12, 0.16, 0.01); }, ex_goat: (s) => { for (let i = 0; i < 7; i++) s.tone("sawtooth", 430 - i * 8, 400 - i * 8, i * 0.07, 0.06, 0.17, 0.01); s.bell(1400, 0.1, 0.5, 0.14); },
  ex_dragon: (s) => { s.noise("lowpass", 190, 70, 2, 0, 1.3, 0.9, 0.3); s.tone("sawtooth", 78, 50, 0, 1.2, 0.25, 0.3); s.tone("sine", 300, 420, 1.3, 0.25, 0.2, 0.05); }, ex_snow: (s) => { s.noise("highpass", 1700, 3300, 0.8, 0, 0.3, 0.3, 0.05); s.bell(1760, 0.1, 0.5, 0.12); }, ex_fly: (s) => { s.noise("bandpass", 500, 1400, 0.7, 0, 1.1, 0.5, 0.25); s.bell(784, 0.5, 0.9, 0.16); s.bell(1047, 0.7, 0.9, 0.16); }, ex_glide: (s) => { s.noise("bandpass", 420, 1100, 0.7, 0, 1.3, 0.6, 0.3); },
  // the sports ground
  sport_tennis: (s, r, v) => { s.noise("bandpass", 1300 * r, 500, 1.6, 0, 0.07, 0.62, 0.001); s.tone("sine", 330 * r + v * 40, 170, 0, 0.12, 0.42); s.tone("triangle", 900 * r, 700, 0, 0.05, 0.12); },
  sport_pingpong: (s, r, v) => { s.tone("sine", 1250 * r + v * 90, 1050 * r, 0, 0.045, 0.5, 0.001); s.noise("highpass", 2600, 2200, 1, 0, 0.02, 0.3, 0.001); },
  sport_volley: (s, r, v) => { s.noise("lowpass", 900 * r, 200, 1, 0, 0.09, 0.62, 0.001); s.tone("sine", 210 * r + v * 30, 110, 0, 0.13, 0.5); },
  sport_tick: (s, r) => { s.tone("sine", 1700 * r, 1500 * r, 0, 0.035, 0.36, 0.001); }, sport_bounce: (s, r) => { s.tone("sine", 190 * r, 95, 0, 0.09, 0.42); s.noise("lowpass", 800, 200, 1, 0, 0.05, 0.3, 0.001); },
  sport_swing: (s, r) => { s.noise("bandpass", 420 * r, 1700, 1.1, 0, 0.15, 0.2, 0.03); },
  sport_toss: (s, r) => { s.noise("bandpass", 700 * r, 1500, 1.4, 0, 0.18, 0.14, 0.05); }, sport_block: (s) => { s.noise("lowpass", 1200, 180, 1, 0, 0.14, 0.7, 0.001); s.tone("sine", 160, 70, 0, 0.2, 0.55); s.bell(700, 0.05, 0.4, 0.14); },
  sport_bowling: (s, r) => { s.tone("sine", 95 * r, 60, 0, 0.14, 0.5); s.noise("lowpass", 260, 150, 1.2, 0.1, 1.7, 0.42, 0.25); s.noise("bandpass", 420, 300, 2, 0.1, 1.6, 0.12, 0.3); }, sport_gutter: (s) => { s.tone("triangle", 180, 70, 0, 0.3, 0.4); s.noise("lowpass", 500, 120, 1, 0, 0.5, 0.35); },
  sport_pins: (s, r) => { for (let i = 0; i < 9; i++) { const at = i * 0.035 + Math.random() * 0.05; s.tone("triangle", (620 + Math.random() * 520) * r, 380, at, 0.09, 0.26, 0.001); s.noise("bandpass", 1700 + Math.random() * 1200, 900, 3, at, 0.05, 0.34, 0.001); } },
  sport_archery: (s, r) => { s.tone("triangle", 190 * r, 120, 0, 0.22, 0.4, 0.001); s.noise("bandpass", 2600, 900, 1.2, 0.02, 0.28, 0.2, 0.02); }, sport_thunk: (s, r) => { s.noise("lowpass", 700 * r, 160, 1, 0, 0.1, 0.8, 0.001); s.tone("sine", 150 * r, 80, 0, 0.14, 0.5); s.tone("triangle", 420, 400, 0.03, 0.3, 0.08); },
  sport_miss: (s) => { s.noise("lowpass", 420, 120, 1, 0, 0.16, 0.4); }, sport_basket: (s, r) => { s.noise("bandpass", 600 * r, 1300, 1.1, 0, 0.2, 0.2, 0.06); }, sport_swish: (s) => { s.noise("highpass", 2400, 5200, 0.8, 0, 0.28, 0.42, 0.03); s.bell(1320, 0.05, 0.4, 0.1); }, sport_rim: (s, r) => { s.bell(310 * r, 0, 0.5, 0.34); s.tone("sine", 150, 90, 0, 0.12, 0.4); s.bell(290 * r, 0.16, 0.35, 0.16); },
  sport_steal: (s, r) => { s.noise("bandpass", 1500 * r, 700, 1.5, 0, 0.08, 0.5, 0.001); s.tone("sine", 240, 420, 0.03, 0.14, 0.3); }, sport_dunk: (s) => { s.noise("lowpass", 500, 110, 1, 0, 0.3, 0.9, 0.001); s.bell(210, 0, 0.9, 0.5); s.tone("sine", 110, 48, 0, 0.35, 0.7); s.noise("bandpass", 1300, 1700, 0.7, 0.15, 1.2, 0.22, 0.2); },
  sport_cans: (s, r) => { s.noise("bandpass", 800 * r, 1700, 1.2, 0, 0.22, 0.24, 0.05); }, sport_clank: (s, r) => { for (let i = 0; i < 6; i++) { const at = i * 0.05 + Math.random() * 0.04; s.bell((900 + Math.random() * 900) * r, at, 0.18, 0.18); s.noise("bandpass", 3200, 1800, 4, at, 0.05, 0.28, 0.001); } },
  card: (s) => { s.noise("highpass", 2600, 4200, 1, 0, 0.09, 0.3, 0.004); s.tone("sine", 620, 880, 0.02, 0.12, 0.2); }, last_open: (s) => { [392, 370, 349, 330].forEach((f, i) => s.brass(f, i * 0.32, i === 3 ? 1.1 : 0.28, 0.34)); s.bell(196, 1.3, 1.6, 0.3); },
  last_spin: (s) => { for (let i = 0, at = 0; i < 62; i++) { at += 0.035 + (i / 62) ** 3 * 0.26; if (at < 6.4) { s.noise("bandpass", 2400, 1500, 5, at, 0.03, 0.34, 0.001); s.tone("sine", 520, 380, at, 0.04, 0.12); } } }, last_won: (s) => { [523, 659, 784, 1047, 1319].forEach((f, i) => s.brass(f, i * 0.12, i === 4 ? 1.2 : 0.16, 0.46)); for (let i = 0; i < 8; i++) s.bell(1046 + i * 130, 0.5 + i * 0.09, 0.6, 0.12); s.noise("bandpass", 1400, 1700, 0.7, 0.4, 2, 0.3, 0.3); }, last_lost: (s) => { [330, 311, 294, 220].forEach((f, i) => s.brass(f, i * 0.28, i === 3 ? 1.3 : 0.26, 0.4)); s.noise("lowpass", 240, 60, 1, 0.9, 1.6, 0.8, 0.1); },
  duel_open: (s) => { s.bell(330, 0, 0.9, 0.4); s.bell(333, 0.02, 1.2, 0.3); }, duel_start: (s) => { for (const [i, f] of [440, 440, 440].entries()) s.tone("square", f, f, i, 0.12, 0.09, 0.005); s.tone("square", 880, 880, 3, 0.3, 0.1, 0.005); }, duel_lamp: (s) => { s.tone("square", 1175, 1175, 0, 0.16, 0.14, 0.002); s.bell(1760, 0, 0.4, 0.2); }, duel_hit: (s) => { s.noise("lowpass", 900, 200, 1, 0, 0.09, 0.7, 0.001); s.tone("sine", 190, 90, 0, 0.1, 0.5); },
  duel_push: (s, r) => { s.noise("lowpass", 420 * r, 160, 1, 0, 0.14, 0.5, 0.004); s.tone("triangle", 150, 210, 0, 0.13, 0.3); }, duel_roll: (s) => { for (let i = 0; i < 9; i++) s.noise("bandpass", 1900 + Math.random() * 900, 1200, 4, i * 0.045, 0.03, 0.4, 0.001); for (const at of [0.5, 0.62, 0.72]) s.noise("bandpass", 1500, 800, 3, at, 0.05, 0.5, 0.001); }, duel_point: (s) => { s.brass(587, 0, 0.13, 0.36); s.brass(880, 0.12, 0.24, 0.4); }, duel_level: (s) => { s.tone("sine", 392, 370, 0, 0.3, 0.24); s.tone("sine", 392, 370, 0.32, 0.3, 0.2); }, duel_won: (s) => { [523, 659, 784, 1047].forEach((f, i) => s.brass(f, i * 0.12, i === 3 ? 0.8 : 0.15, 0.44)); s.bell(262, 0, 1.4, 0.4); },
  sport_join: (s) => { s.bell(660, 0, 0.3, 0.16); s.bell(880, 0.1, 0.35, 0.16); }, sport_leave: (s) => { s.bell(660, 0, 0.3, 0.14); s.bell(495, 0.1, 0.35, 0.14); }, sport_start: (s) => { s.noise("bandpass", 2900, 2700, 9, 0, 0.12, 0.5, 0.01); s.noise("bandpass", 3000, 2600, 9, 0.18, 0.38, 0.6, 0.01); },
  sport_point: (s) => { s.brass(523, 0, 0.14, 0.4); s.brass(784, 0.13, 0.26, 0.44); }, sport_win: (s) => { [523, 659, 784, 1047].forEach((f, i) => s.brass(f, i * 0.13, i === 3 ? 0.7 : 0.16, 0.46)); s.noise("bandpass", 1400, 1700, 0.7, 0.4, 1.6, 0.24, 0.3); },
  sport_good: (s) => { s.bell(1046, 0, 0.35, 0.14); }, sport_perfect: (s) => { s.bell(1318, 0, 0.35, 0.16); s.bell(1760, 0.07, 0.5, 0.14); },
  seat: (s) => { s.noise("lowpass", 500, 140, 1, 0, 0.18, 0.4); s.tone("sine", 420, 180, 0.03, 0.22, 0.2); s.noise("bandpass", 900, 2600, 4, 0.2, 0.3, 0.08); },
  hat_off: (s, r) => { s.tone("sine", 260 * r, 980, 0, 0.09, 0.3); s.noise("highpass", 2600, 1200, 1, 0.02, 0.05, 0.14); },
  bouncer: (s) => { for (let i = 0; i < 2; i++) { s.tone("square", 2050, 2350, i * 0.34, 0.26, 0.05, 0.02); s.tone("sine", 2100, 2400, i * 0.34, 0.26, 0.14, 0.02); } for (let i = 0; i < 9; i++) s.noise("lowpass", 900, 200, 1, 0.5 + i * 0.12, 0.05, 0.3); },
  /** the shrill telephone of a certain lady */
  phone: (s) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { s.bell(1480, k * 1.1 + i * 0.075, 0.09, 0.12); s.bell(1190, k * 1.1 + i * 0.075 + 0.037, 0.09, 0.12); } },
  /** four sizes of luck: this is the smallest */
  won: (s, r) => { [659, 784, 988].forEach((f, i) => s.bell(f * r, i * 0.07, 0.4, 0.13)); for (let i = 0; i < 4; i++) s.tone("triangle", 2300 + Math.random() * 900, 1900, 0.1 + i * 0.05, 0.05, 0.12); },
  cash: (s, r) => { s.tone("triangle", 1900 * r, 2600 * r, 0, 0.05, 0.08); },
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
  kettle: (s, r) => { s.tone("sine", 900 * r, 1250 * r, 0, 0.34, 0.12, 0.08); s.tone("sine", 906 * r, 1262 * r, 0, 0.34, 0.08, 0.08); s.noise("highpass", 3500 * r, 5000, 1, 0, 0.36, 0.12, 0.08); },
  key: (s, r) => { s.tone("sine", 620 * r, 880 * r, 0, 0.05, 0.2); s.noise("highpass", 3200, 1600, 1, 0, 0.03, 0.12); },
  push_big: (s, r) => { s.tone("sine", 240 * r, 120, 0, 0.09, 0.32); s.noise("lowpass", 1600, 500, 1, 0, 0.05, 0.2); s.tone("triangle", 660 * r, 990 * r, 0.05, 0.08, 0.12); },
  flap: (s, r) => { s.noise("bandpass", 1500 * r, 2600, 3, 0, 0.06, 0.2); s.tone("square", 900 * r, 1300, 0.03, 0.03, 0.05); },
  place: (s, r) => { s.tone("triangle", 2500 * r, 1800, 0, 0.05, 0.2); s.noise("highpass", 4000, 2500, 1, 0, 0.03, 0.1); },
  siren: (s) => { for (let i = 0; i < 4; i++) { s.tone("sawtooth", 520, 940, i * 0.55, 0.28, 0.13, 0.03); s.tone("sawtooth", 940, 520, i * 0.55 + 0.28, 0.27, 0.13, 0.02); } },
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
  whack: (s, r) => { s.noise("bandpass", 1500, 420, 1.2, 0, 0.09, 0.6, 0.002); s.tone("triangle", 260 * r, 70, 0, 0.22, 0.6); s.bell(880 * r, 0.03, 0.5, 0.2); s.bell(1318 * r, 0.12, 0.5, 0.12); s.bell(1760 * r, 0.2, 0.6, 0.08); },
  pop: (s, r) => { s.tone("sine", 300 * r, 900, 0, 0.07, 0.4); s.noise("highpass", 2000, 900, 1, 0, 0.05, 0.2); },
  eat: (s, r) => { for (let i = 0; i < 3; i++) { s.noise("bandpass", (1700 - i * 250) * r, 800, 2, i * 0.13, 0.06, 0.34, 0.003); s.tone("triangle", 190 * r, 110, i * 0.13, 0.05, 0.12); } },
  sip: (s, r) => { for (let i = 0; i < 3; i++) s.tone("sine", (330 + i * 70) * r, 180, i * 0.14, 0.09, 0.24, 0.02); s.noise("lowpass", 900, 400, 1, 0.02, 0.36, 0.09, 0.08); },
  popcorn: (s, r) => { for (let i = 0; i < 9; i++) s.noise("bandpass", (900 + (i * 379) % 900) * r, 700, 3, i * 0.027 + ((i * 7) % 5) * 0.006, 0.03, 0.28, 0.002); },
  squeak: (s, r) => { s.tone("sine", 880 * r, 1720 * r, 0, 0.09, 0.26, 0.01); s.tone("sine", 1720 * r, 980 * r, 0.1, 0.13, 0.22, 0.01); s.tone("triangle", 1760 * r, 3300 * r, 0, 0.08, 0.05, 0.01); },
  clunk: (s, r) => { s.tone("triangle", 170 * r, 80, 0, 0.09, 0.32); s.noise("bandpass", 620 * r, 300, 2, 0, 0.06, 0.22, 0.002); },
  bonk: (s, r) => { s.bell(420 * r, 0, 0.35, 0.3); s.tone("sine", 210 * r, 90, 0, 0.12, 0.4); },
  tumble: (s, r) => { for (let i = 0; i < 4; i++) { s.tone("sine", (190 - i * 25) * r, 60, i * 0.16, 0.12, 0.3); s.bell(700 + i * 90, i * 0.16, 0.12, 0.05); } },
  wreck_crack: (s, r) => { for (let i = 0; i < 4; i++) s.noise("bandpass", (700 + i * 260) * r, 300, 3, i * 0.055, 0.07, 0.4, 0.004); s.tone("sawtooth", 150 * r, 70, 0.02, 0.3, 0.07, 0.03); },
  wreck_cp: (s) => { s.bell(784, 0, 0.7, 0.18); s.bell(1047, 0.14, 1, 0.18); },
  wreck_coin: (s, r) => { s.bell(1320 * r, 0, 0.3, 0.16); s.bell(1980 * r, 0.08, 0.5, 0.14); },
  wreck_hit: (s, r) => { s.noise("lowpass", 700 * r, 200, 1, 0, 0.16, 0.7, 0.004); s.tone("triangle", 190 * r, 70, 0, 0.2, 0.35); },
  wreck_bridge: (s, r) => { for (let i = 0; i < 6; i++) s.noise("bandpass", 1900 * r, 900, 5, i * 0.07, 0.05, 0.3, 0.003); s.tone("triangle", 130 * r, 210, 0, 0.5, 0.2); s.bell(520, 0.48, 0.5, 0.16); },
  wreck_bell: (s) => { for (let i = 0; i < 3; i++) s.bell(880, i * 0.34, 1.6, 0.26); s.bell(1320, 1.05, 1.8, 0.16); },
  ding: (s, r) => { s.bell(1240 * r, 0, 0.5, 0.2); s.bell(1240 * r, 0.16, 0.7, 0.2); },
  night: (s, r) => { for (const [i, f] of [392, 330, 262, 196].entries()) s.tone("sine", f * r, f * r * 0.995, i * 0.42, 0.9, 0.12, 0.04); },
  morning: (s, r) => { for (const [i, f] of [262, 330, 392, 523].entries()) s.tone("triangle", f * r, f * r, i * 0.16, 0.5, 0.14, 0.01); },
  chore_start: (s, r) => { s.noise("bandpass", 900 * r, 700, 3, 0, 0.12, 0.2); s.noise("bandpass", 1100 * r, 800, 3, 0.16, 0.12, 0.2); },
  scrub: (s, r, v) => s.noise("bandpass", (1500 + v * 300) * r, 2300, 2.5, 0, 0.16, 0.13, 0.05),
  feat: (s) => { [523, 784, 1046, 1568].forEach((f, i) => s.bell(f, i * 0.13, 1.4, 0.13)); s.brass(262, 0.39, 0.7, 0.12); s.brass(392, 0.39, 0.7, 0.1); },
  task: (s) => { [784, 988, 1175].forEach((f, i) => s.bell(f, i * 0.1, 0.8, 0.13)); },
  buy: (s) => { s.noise("bandpass", 1800, 1100, 3, 0, 0.07, 0.2); s.bell(1320, 0.08, 0.7, 0.16); s.tone("triangle", 2600, 2400, 0.12, 0.05, 0.1); },
  ping: (s) => { s.tone("sine", 880, 880, 0, 0.12, 0.2); s.tone("sine", 1320, 1320, 0.13, 0.22, 0.2); },
  bubble: (s) => { for (let i = 0; i < 6; i++) s.tone("sine", 300 + i * 90, 700 + i * 130, i * 0.06, 0.08, 0.16); },
  salute: (s) => { [523, 523, 698].forEach((f, i) => s.brass(f, i * 0.14, i === 2 ? 0.5 : 0.12, 0.18)); },
  item: (s, r) => { s.tone("sine", 420 * r, 1100, 0, 0.18, 0.2); s.bell(1400 * r, 0.12, 0.5, 0.1); },
  event_blackout: (s) => { s.tone("sawtooth", 240, 28, 0, 1.4, 0.25); s.noise("highpass", 5000, 1500, 1, 0, 0.09, 0.2); },
  event_leak: (s) => { s.noise("highpass", 2600, 1200, 1, 0, 1.6, 0.35, 0.05); s.bell(330, 0, 0.8, 0.2); },
  cast: (s, r) => { s.noise("bandpass", 1400 * r, 500, 3, 0, 0.3, 0.2, 0.05); s.tone("sine", 260 * r, 120, 0.34, 0.14, 0.3); },
  bite: (s, r) => { s.tone("sine", 520 * r, 210, 0, 0.12, 0.42); s.tone("sine", 620 * r, 260, 0.16, 0.12, 0.36); },
  reel: (s, r) => { for (let i = 0; i < 6; i++) s.noise("bandpass", 2400 * r, 1800, 6, i * 0.055, 0.03, 0.16, 0.002); },
  gull_hat: (s, r) => { s.tone("sawtooth", 960 * r, 1500, 0, 0.14, 0.12, 0.02); s.tone("sawtooth", 1500 * r, 820, 0.16, 0.2, 0.12, 0.01); },
  event_seagull: (s) => { for (let i = 0; i < 4; i++) { s.tone("sawtooth", 900 + i * 60, 1500, i * 0.24, 0.11, 0.1, 0.02); s.tone("sawtooth", 1500, 850, i * 0.24 + 0.1, 0.12, 0.1, 0.01); } },
  event_tilt: (s) => { s.tone("sawtooth", 62, 41, 0, 2.2, 0.35, 0.4); s.noise("bandpass", 260, 140, 6, 0.1, 1.9, 0.5, 0.4); },
  event_happy: (s) => { [659, 784, 988, 1318, 988, 1318].forEach((f, i) => s.bell(f, i * 0.09, 0.4, 0.12)); },
  lift_call: (s) => { s.bell(880, 0, 0.7, 0.14); },
  lift_go: (s) => { s.noise("lowpass", 700, 260, 1, 0, 0.25, 0.4); s.tone("sawtooth", 48, 66, 0.2, 0.7, 0.2, 0.2); s.tone("sawtooth", 66, 62, 0.8, 1.6, 0.2, 0.1); s.noise("bandpass", 320, 260, 5, 0.2, 2.2, 0.25, 0.3); },
  lift_open: (s) => { s.bell(1175, 0, 0.8, 0.16); s.bell(988, 0.16, 1, 0.14); s.noise("lowpass", 500, 900, 1, 0.1, 0.5, 0.25, 0.1); },
  secret: (s) => { s.noise("lowpass", 220, 420, 2, 0, 1.3, 0.7, 0.15); s.tone("sawtooth", 70, 92, 0, 1.2, 0.2, 0.2); [523, 622, 784, 1047].forEach((f, i) => s.bell(f, 0.8 + i * 0.12, 0.9, 0.1)); },
  hoard: (s) => { s.tone("sawtooth", 180, 420, 0, 0.35, 0.1, 0.05); [784, 988, 1319].forEach((f, i) => s.bell(f, 0.3 + i * 0.08, 0.7, 0.13)); },
  sting: (s) => { s.tone("sine", 900, 200, 0, 0.35, 0.25); s.noise("highpass", 3500, 1800, 2, 0, 0.18, 0.15); s.tone("triangle", 240, 620, 0.12, 0.3, 0.15); },
  stow_caught: (s) => { s.noise("lowpass", 900, 300, 1, 0, 0.12, 0.5); [392, 523, 659].forEach((f, i) => s.brass(f, 0.1 + i * 0.11, 0.18, 0.15)); },
  flood_warn: (s) => { for (let i = 0; i < 3; i++) s.bell(350, i * 0.42, 1.1, 0.2); s.noise("lowpass", 380, 160, 1, 0, 1.8, 0.45, 0.5); },
  event_safe: (s) => { s.noise("lowpass", 300, 120, 1, 0, 0.5, 0.8); s.bell(196, 0.05, 1.6, 0.2); },
  event_moray: (s) => { [330, 311, 294].forEach((f, i) => s.brass(f, i * 0.2, i === 2 ? 0.6 : 0.16, 0.16)); },
  event_jellies: (s) => { [1047, 1245, 1397, 1661, 1397].forEach((f, i) => s.tone("sine", f, f * 1.03, i * 0.13, 0.5, 0.09, 0.05)); },
  event_band: (s) => { [523, 659, 784, 1047].forEach((f, i) => s.brass(f, i * 0.1, i === 3 ? 0.4 : 0.09, 0.18)); s.noise("highpass", 6000, 4000, 1, 0.3, 0.5, 0.12); },
  event_stowaway: (s) => { for (let i = 0; i < 6; i++) s.noise("lowpass", 700, 300, 2, i * 0.13, 0.06, 0.35); s.tone("triangle", 520, 700, 0.85, 0.15, 0.12); },
  safe_at: (s) => { s.noise("lowpass", 260, 90, 1, 0, 0.45, 0.9); s.bell(147, 0, 1.4, 0.24); },
  moray_claps: (s) => { for (let i = 0; i < 7; i++) s.noise("bandpass", 1500 + (i % 2) * 300, 1000, 2, i * 0.15, 0.05, 0.3); },
  job_ok: (s, r) => { s.noise("bandpass", 1400 * r, 900, 3, 0, 0.05, 0.2); s.bell(1320 * r, 0.01, 0.2, 0.07); },
  heartbeat: (s) => { s.tone("sine", 70, 42, 0, 0.14, 0.55); s.tone("sine", 62, 38, 0.2, 0.16, 0.4); },
  bang: (s) => { s.tone("sine", 140, 55, 0, 0.16, 0.6); s.noise("lowpass", 1200, 200, 1, 0, 0.1, 0.45); s.tone("square", 320, 210, 0.03, 0.07, 0.08); },
  job_miss: (s, r) => { s.tone("sawtooth", 170 * r, 110, 0, 0.2, 0.13); s.noise("lowpass", 500, 200, 1, 0, 0.12, 0.2); },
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
  // the expansion: harbour, clothes, items, new tables
  photo: (s) => { s.noise("highpass", 3200, 5200, 1, 0, 0.05, 0.4, 0.002); s.tone("square", 1200, 500, 0.06, 0.05, 0.12); s.noise("bandpass", 1500, 700, 3, 0.12, 0.22, 0.16); },
  quest: (s) => { [523, 659, 784, 1046, 1318].forEach((f, i) => { s.bell(f, i * 0.09, 0.9, 0.13); s.brass(f / 2, i * 0.09, 0.22, 0.12); }); },
  hoop: (s, r) => { s.noise("bandpass", 1300 * r, 500, 2, 0, 0.22, 0.24, 0.02); s.bell(1046 * r, 0.05, 0.6, 0.14); s.bell(1568 * r, 0.15, 0.7, 0.1); },
  seesaw: (s, r) => { s.tone("sawtooth", 300 * r, 520, 0, 0.22, 0.07, 0.05); s.tone("sine", 180, 90, 0.18, 0.12, 0.3); },
  zap: (s) => { for (let i = 0; i < 9; i++) s.tone("sawtooth", 200 + Math.random() * 1600, 120, i * 0.045, 0.05, 0.16); s.noise("highpass", 3500, 2500, 1, 0, 0.45, 0.2); },
  fizz: (s, r) => { s.noise("highpass", 4200 * r, 7000, 1, 0, 1.0, 0.14, 0.03); for (let i = 0; i < 8; i++) s.tone("sine", 500 + Math.random() * 900, 1600, 0.05 + i * 0.09, 0.06, 0.09); s.tone("sawtooth", 130, 70, 0.95, 0.28, 0.2, 0.03); },
  ask: (s) => { s.brass(330, 0, 0.16, 0.22); s.brass(440, 0.2, 0.36, 0.22); s.bell(880, 0.2, 0.7, 0.1); },
  camera: (s) => { s.tone("square", 700, 900, 0, 0.05, 0.1); s.tone("square", 900, 1200, 0.08, 0.06, 0.1); s.noise("bandpass", 900, 2600, 4, 0.05, 0.3, 0.1); },
  song: (s) => { [392, 494, 587, 494, 392, 587].forEach((f, i) => { s.tone("triangle", f, f, i * 0.15, 0.16, 0.18, 0.02); s.tone("sawtooth", f / 2, f / 2, i * 0.15, 0.14, 0.05, 0.02); }); },
  figure: (s) => { s.tone("sine", 90, 45, 0, 0.5, 0.5); [262, 330, 392].forEach((f, i) => s.bell(f, 0.08 + i * 0.05, 1.5, 0.13)); },
  crate_open: (s, r) => { s.noise("bandpass", 420 * r, 1100, 5, 0, 0.3, 0.45, 0.02); s.tone("square", 140, 70, 0.02, 0.1, 0.2); s.bell(1175, 0.3, 0.6, 0.13); },
  rewind: (s) => { for (let i = 0; i < 12; i++) s.tone("triangle", 1800 - i * 110, 2100 - i * 90, i * 0.05, 0.06, 0.13); s.tone("sine", 900, 180, 0.05, 0.7, 0.14, 0.1); },
  part_off: (s, r) => { s.noise("bandpass", 900 * r, 2400, 3, 0, 0.18, 0.4, 0.01); s.tone("sine", 700 * r, 160, 0.12, 0.2, 0.32); s.bell(330 * r, 0.28, 0.6, 0.16); },
  part_on: (s, r) => { s.tone("sine", 180 * r, 720, 0, 0.16, 0.28); s.bell(880 * r, 0.15, 0.6, 0.16); s.noise("bandpass", 1800, 900, 3, 0.14, 0.07, 0.3); },
  sing: (s, r, v) => { const f = [392, 440, 523][v] * r; s.tone("triangle", f, f * 1.01, 0, 0.34, 0.2, 0.03); s.tone("sawtooth", f * 0.5, f * 0.5, 0, 0.3, 0.06, 0.03); },
  beat: (s) => { s.tone("sine", 150, 70, 0, 0.09, 0.3); s.noise("highpass", 5200, 4200, 1, 0, 0.05, 0.1); },
  sing_miss: (s, r) => { s.tone("sawtooth", 233 * r, 150, 0, 0.26, 0.13, 0.02); },
  putdown: (s, r) => { s.tone("sine", 200 * r, 90, 0, 0.09, 0.28); s.noise("lowpass", 800, 250, 1, 0, 0.06, 0.18); },
  harbour: (s) => { s.bell(494, 0, 1.6, 0.16); s.bell(659, 0.45, 1.8, 0.16); s.noise("lowpass", 420, 170, 1, 0, 2.6, 0.24, 0.9); for (let i = 0; i < 2; i++) s.tone("sawtooth", 1150, 900, 0.9 + i * 0.3, 0.18, 0.04, 0.03); },
  coin_flip: (s) => { s.bell(1480, 0, 1.8, 0.2); for (let i = 0; i < 20; i++) s.bell(1900 + (i % 2) * 260, 0.12 + i * (0.06 + i * 0.004), 0.12, 0.05); },
  coin_won: (s) => { s.bell(740, 0, 1.2, 0.3); [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => { s.brass(f, 0.25 + i * 0.13, i === 5 ? 1.4 : 0.16, 0.2); s.bell(f * 2, 0.25 + i * 0.13, 0.9, 0.07); }); },
  coin_lost: (s) => { s.bell(220, 0, 1.6, 0.35); [262, 247, 233, 165].forEach((f, i) => s.brass(f, 0.5 + i * 0.34, i === 3 ? 1.3 : 0.3, 0.2)); },
  sunk: (s) => { for (let i = 0; i < 14; i++) s.tone("sine", 220 + Math.random() * 240, 600, i * 0.16, 0.12, 0.13); s.noise("lowpass", 500, 90, 1, 0, 2.8, 0.45, 0.4); s.brass(131, 1.4, 1.2, 0.18); },
  reroll: (s, r) => { for (let i = 0; i < 9; i++) s.tone("triangle", (900 + i * 90) * r, 700, i * 0.04, 0.035, 0.13); s.bell(1175, 0.4, 0.5, 0.12); },
  stamp: (s, r) => { s.tone("sine", 150 * r, 50, 0, 0.14, 0.6); s.noise("lowpass", 1400, 300, 1, 0, 0.08, 0.4); s.bell(1318, 0.12, 0.6, 0.08); },
  depart: (s) => { for (const d of [1, 1.26]) s.tone("sawtooth", 150 * d, 146 * d, 0, 1.1, 0.13, 0.08); s.bell(660, 0.1, 1.4, 0.15); for (let i = 0; i < 5; i++) s.noise("bandpass", 600, 280, 1.2, 0.7 + i * 0.55, 0.42, 0.26, 0.1); },
  helm_spin: (s) => { s.tone("sawtooth", 90, 60, 0, 0.7, 0.1, 0.1); for (let i = 0; i < 22; i++) s.tone("triangle", 1200, 800, i * (0.07 + i * 0.006), 0.03, 0.12); },
  tentacle: (s, r) => { s.noise("lowpass", 1100 * r, 220, 2, 0, 0.45, 0.6, 0.01); s.tone("sine", 320, 70, 0, 0.35, 0.4); s.tone("sawtooth", 90, 55, 0.1, 0.5, 0.18, 0.05); },
  hatch_open: (s, r) => { s.noise("bandpass", 500 * r, 1300, 6, 0, 0.2, 0.35, 0.03); s.bell(880 * r, 0.16, 0.5, 0.12); },
  point: (s) => { s.bell(784, 0, 0.6, 0.18); s.bell(784, 0.18, 0.8, 0.18); },
  plumb_drop: (s) => { s.noise("bandpass", 1200, 300, 1, 0, 0.35, 0.4, 0.01); s.tone("sine", 900, 160, 0.05, 1.5, 0.15, 0.05); },
  crossing_hit: (s) => { s.noise("lowpass", 1500, 160, 1, 0, 0.6, 0.7, 0.003); s.brass(196, 0.05, 0.3, 0.25); s.brass(147, 0.35, 0.5, 0.25); },
  crossing_step: (s, r) => { s.noise("bandpass", 700 * r, 350, 1.4, 0, 0.3, 0.26, 0.06); s.bell(988 * r, 0.16, 0.4, 0.1); },
  keno_start: (s) => { for (let i = 0; i < 12; i++) s.tone("sine", 700 + Math.random() * 900, 500, i * 0.06, 0.06, 0.12); },
  bubbles_up: (s, r) => { for (let i = 0; i < 12; i++) s.tone("sine", (260 + i * 60) * r, 520 + i * 90, i * 0.07, 0.09, 0.12); },
  mine_boom: (s) => { s.tone("sine", 140, 26, 0, 0.9, 0.85); s.noise("lowpass", 2200, 90, 0.8, 0, 1.0, 0.8, 0.003); s.noise("bandpass", 900, 250, 1, 0.3, 1.0, 0.3, 0.1); },
  mine_safe: (s, r) => { s.tone("sine", 500 * r, 900, 0, 0.09, 0.2); s.bell(1318 * r, 0.05, 0.4, 0.09); },
  whirl_spin: (s) => { s.noise("bandpass", 500, 900, 2, 0, 2.6, 0.2, 0.5); for (let i = 0; i < 26; i++) s.tone("triangle", 1500, 1100, i * (0.05 + i * 0.0035), 0.02, 0.07); },
  whirl_stop: (s) => { for (let i = 0; i < 4; i++) s.tone("triangle", 1700 - i * 150, 1200, i * 0.09, 0.04, 0.2); s.bell(1046, 0.4, 0.8, 0.14); },
};
const ground = (thud: number, body: number, more: Synth): Synth => (s, r, v) => { s.noise("lowpass", thud * r + v * 50, 110, 1, 0, 0.09, 0.3); s.tone("sine", body * r, body * 0.6, 0, 0.07, 0.18); more(s, r, v); };
/** What you walk on: each kind of floor answers differently. */
const STEPS: Record<string, Synth> = {
  carpet: ground(260, 80, (s, r) => s.noise("bandpass", 900 * r, 500, 0.7, 0.01, 0.11, 0.05, 0.03)),
  wood: ground(520, 130, (s, r, v) => { s.tone("triangle", (240 + v * 30) * r, 170, 0, 0.06, 0.16); if (v === 2) s.tone("sawtooth", 300 * r, 360, 0.04, 0.12, 0.012, 0.04); }),
  metal: ground(700, 110, (s, r, v) => { s.bell((620 + v * 90) * r, 0, 0.3, 0.05); s.tone("square", 180 * r, 120, 0, 0.03, 0.05); }),
  tile: ground(900, 120, (s, r) => { s.tone("triangle", 2100 * r, 1500, 0, 0.03, 0.09); s.noise("highpass", 3000, 2000, 1, 0, 0.02, 0.06); }),
  marble: ground(800, 100, (s, r, v) => { s.tone("sine", (1500 + v * 200) * r, 1300, 0, 0.05, 0.07); s.tone("sine", 1500 * r, 1300, 0.09, 0.05, 0.02); }),
  glass: ground(600, 140, (s, r, v) => { s.bell((1750 + v * 160) * r, 0, 0.35, 0.03); s.tone("sine", 420 * r, 380, 0, 0.12, 0.08); }),
  sand: ground(300, 70, (s, r) => { s.noise("bandpass", 2600 * r, 1500, 0.8, 0, 0.16, 0.12, 0.03); }),
  planks: ground(430, 105, (s, r, v) => { s.tone("triangle", (170 + v * 25) * r, 120, 0, 0.09, 0.2); s.noise("lowpass", 300, 120, 2, 0.05, 0.12, 0.1, 0.03); }),
};
for (const [k, f] of Object.entries(STEPS)) SOUNDS[`step_${k}`] = f;

/** Every table has its own little tune: the beginning of it when a game starts, all of it when somebody wins. */
type Timbre = "bell" | "brass" | "reed" | "pluck" | "chirp";
const TUNES: Record<GameId, [Timbre, number[]]> = {
  allin: ["brass", [60, 67, 72, 79, 84]], baccarat: ["pluck", [69, 73, 76, 81]], blackjack: ["pluck", [62, 66, 69, 74]], boiler: ["reed", [52, 55, 59, 64, 67]], cannon: ["brass", [55, 60, 64, 67]],
  chests: ["bell", [67, 71, 74, 79]], crabs: ["chirp", [76, 79, 76, 83]], craps: ["pluck", [64, 64, 71, 76]], crossing: ["reed", [57, 60, 64, 69]], depth: ["bell", [84, 79, 72, 76]], dice: ["pluck", [72, 74, 79, 78]],
  helm: ["bell", [60, 64, 67, 72, 76]], keno: ["chirp", [72, 79, 74, 81]], mines: ["chirp", [65, 72, 77, 84]], plinko: ["chirp", [84, 81, 77, 72]], poker: ["reed", [62, 65, 69, 74, 77]], roulette: ["bell", [76, 74, 71, 67]],
  slots: ["bell", [79, 83, 86, 91]], tower: ["reed", [48, 55, 60, 67]],
};
const TIMBRE: Record<Timbre, (s: Sfx, f: number, at: number, last: boolean) => void> = {
  bell: (s, f, at, l) => s.bell(f, at, l ? 0.9 : 0.4, 0.13), brass: (s, f, at, l) => s.brass(f, at, l ? 0.6 : 0.12, 0.2), pluck: (s, f, at, l) => { s.tone("triangle", f, f, at, l ? 0.7 : 0.25, 0.2, 0.003); s.tone("sine", f * 2, f * 2, at, 0.12, 0.08, 0.002); },
  reed: (s, f, at, l) => { s.tone("sawtooth", f, f, at, l ? 0.6 : 0.16, 0.06, 0.03); s.tone("square", f * 1.004, f * 1.004, at, l ? 0.6 : 0.16, 0.05, 0.03); }, chirp: (s, f, at, l) => s.tone("sine", f * 0.8, f, at, l ? 0.35 : 0.11, 0.2, 0.01),
};
for (const [id, [how, notes]] of Object.entries(TUNES)) {
  const play = (n: number[], gap: number): Synth => (s) => n.forEach((m, i) => TIMBRE[how](s, 440 * 2 ** ((m - 69) / 12), i * gap, i === n.length - 1));
  SOUNDS[`start_${id}`] = play(notes.slice(0, 2), 0.13); SOUNDS[`win_${id}`] = play(notes, 0.095);
}

const ITEM_SOUNDS: Record<ItemId, Synth> = {
  grate: (s) => { s.noise("bandpass", 700, 1500, 9, 0, 0.35, 0.5, 0.02); s.noise("lowpass", 900, 200, 1, 0.25, 0.5, 0.35, 0.05); for (let i = 0; i < 4; i++) s.tone("triangle", 2400 + i * 150, 2000, 0.35 + i * 0.06, 0.06, 0.12); },
  pump: (s) => { for (let i = 0; i < 4; i++) { s.noise("lowpass", 500, 1400, 1, i * 0.26, 0.2, 0.45, 0.06); s.tone("sine", 90, 60, i * 0.26 + 0.12, 0.12, 0.35); } },
  police: (s) => { s.noise("bandpass", 2400, 1800, 2, 0, 0.3, 0.16, 0.05); s.tone("sine", 130, 55, 0.3, 0.14, 0.5); s.bell(1046, 0.42, 0.6, 0.12); },
  hook: (s) => { s.noise("bandpass", 900, 3400, 3, 0, 0.35, 0.2, 0.05); s.tone("sine", 900, 260, 0.35, 0.12, 0.25); s.noise("bandpass", 1500, 500, 1, 0.44, 0.2, 0.25); },
  lock: (s) => { s.tone("square", 900, 600, 0, 0.03, 0.2); s.noise("bandpass", 1800, 900, 5, 0.12, 0.06, 0.4); s.tone("square", 260, 140, 0.24, 0.08, 0.3); s.bell(520, 0.24, 0.5, 0.12); },
  whistle: (s) => { for (const x of [0, 0.22]) { s.tone("sine", 2300, 2600, x, 0.18, 0.2, 0.02); s.tone("triangle", 2330, 2640, x, 0.18, 0.08, 0.02); } },
  megaphone: (s) => { s.noise("bandpass", 1400, 1200, 6, 0, 0.12, 0.4); s.tone("square", 880, 1320, 0.12, 0.2, 0.08); },
  glove: (s) => { s.tone("sine", 180, 720, 0, 0.16, 0.25); s.tone("sine", 240, 80, 0.16, 0.12, 0.5); s.tone("sine", 700, 200, 0.28, 0.22, 0.2); },
  boots: (s) => { for (const x of [0, 0.28]) { s.tone("sine", 85, 45, x, 0.2, 0.7); s.bell(260, x, 0.4, 0.16); } },
  bell: (s) => { s.noise("lowpass", 400, 1200, 1, 0, 0.5, 0.3, 0.2); s.bell(392, 0.35, 1.8, 0.24); },
  bubble: (s) => { s.tone("sine", 220, 900, 0, 0.45, 0.24, 0.2); s.tone("sine", 1100, 1500, 0.42, 0.06, 0.2); },
  hat: (s) => { [392, 392, 523, 659].forEach((f, i) => s.brass(f, i * 0.13, i === 3 ? 0.6 : 0.11, 0.2)); },
  tooth: (s) => { for (let i = 0; i < 7; i++) s.tone("square", 1500 + (i % 2) * 400, 1200, i * 0.055, 0.03, 0.12); s.tone("sawtooth", 80, 55, 0.4, 0.4, 0.2, 0.05); },
  oyster: (s) => { s.noise("bandpass", 500, 1300, 5, 0, 0.25, 0.4, 0.04); [1318, 1760, 2093].forEach((f, i) => s.bell(f, 0.22 + i * 0.08, 0.9, 0.1)); },
  crate: (s) => { s.noise("bandpass", 420, 1100, 5, 0, 0.3, 0.45, 0.02); s.tone("square", 140, 70, 0.02, 0.1, 0.2); },
  eel: (s) => { for (let i = 0; i < 6; i++) s.tone("sawtooth", 300 + Math.random() * 1200, 90, i * 0.05, 0.05, 0.16); },
  fizz: (s) => { s.tone("sine", 900, 1500, 0, 0.05, 0.3); s.noise("highpass", 4200, 7000, 1, 0.05, 0.9, 0.14, 0.03); },
  harpoon: (s) => { s.noise("bandpass", 600, 3600, 2, 0, 0.18, 0.45, 0.005); s.tone("sawtooth", 160, 240, 0.02, 0.3, 0.1, 0.01); },
  camera: (s) => { s.tone("square", 700, 900, 0, 0.05, 0.1); s.noise("bandpass", 900, 2600, 4, 0.05, 0.3, 0.12); s.tone("sine", 1800, 1800, 0.32, 0.08, 0.14); },
  mic: (s) => { s.tone("sine", 1900, 2100, 0, 0.16, 0.08, 0.05); s.tone("sine", 130, 70, 0.18, 0.1, 0.5); s.tone("sine", 130, 70, 0.34, 0.1, 0.5); },
  figure: (s) => { s.noise("lowpass", 700, 200, 1, 0, 0.5, 0.4, 0.1); [262, 330, 392, 523].forEach((f, i) => s.bell(f, 0.1 + i * 0.09, 1.3, 0.11)); },
  hourglass: (s) => { for (let i = 0; i < 14; i++) s.tone("triangle", 2000 - i * 100, 2300 - i * 90, i * 0.05, 0.05, 0.13); s.noise("highpass", 5000, 3000, 1, 0, 0.8, 0.09, 0.2); },
  paddle: (s) => { s.noise("bandpass", 400, 1700, 1.5, 0, 0.18, 0.35, 0.05); s.tone("triangle", 330, 190, 0.17, 0.12, 0.45); },
  jelly: (s) => { for (let i = 0; i < 5; i++) s.tone("sine", 300 + (i % 2) * 160, 520 - (i % 2) * 120, i * 0.13, 0.15, 0.2, 0.04); },
  rat: (s) => { for (let i = 0; i < 4; i++) s.tone("sine", 2300 + Math.random() * 500, 3100, i * 0.1, 0.06, 0.12, 0.01); s.noise("bandpass", 3000, 2000, 3, 0.4, 0.3, 0.08, 0.05); },
};
for (const [k, f] of Object.entries(ITEM_SOUNDS)) SOUNDS[`use_${k}`] = f;

/** Many voices at once: a crew that cheers or groans. */
const crowd = (up: boolean): Synth => (s) => { for (let i = 0; i < 9; i++) { const f = 190 + i * 34 + Math.random() * 40, at = Math.random() * 0.25, d = 0.9 + Math.random() * 0.7; s.tone("sawtooth", f * (up ? 0.8 : 1.1), f * (up ? 1.25 : 0.6), at, d, 0.028, 0.12); s.tone("triangle", f * 2 * (up ? 0.8 : 1.1), f * 2 * (up ? 1.25 : 0.6), at, d, 0.03, 0.12); } s.noise("bandpass", up ? 1100 : 700, up ? 1700 : 380, 1.2, 0, 1.7, 0.16, 0.2); };
Object.assign(SOUNDS, {
  crowd_cheer: crowd(true), crowd_groan: crowd(false),
  hush: (s) => { s.noise("bandpass", 600, 2200, 1.4, 0, 0.5, 0.2, 0.35); for (const x of [0.55, 0.78, 1.5, 1.73]) s.tone("sine", 74, 40, x, 0.18, 0.85); },
  bigwin: (s) => { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => { s.brass(f / 2, i * 0.11, i === 6 ? 0.8 : 0.12, 0.2); s.bell(f, i * 0.11, 0.6, 0.1); }); },
  bigloss: (s) => { s.tone("sine", 95, 30, 0, 0.9, 0.6); [349, 330, 311, 233].forEach((f, i) => s.brass(f, 0.15 + i * 0.2, i === 3 ? 0.9 : 0.18, 0.18)); },
  broke: (s) => { for (let i = 0; i < 5; i++) s.tone("triangle", 1900 - i * 260, 900 - i * 100, i * 0.16, 0.09, 0.16); s.brass(147, 0.9, 0.9, 0.24); s.noise("bandpass", 1500, 1200, 3, 1.7, 0.5, 0.05, 0.1); s.tone("sine", 620, 590, 2, 0.4, 0.06, 0.05); },
  paper: (s) => { s.noise("bandpass", 2200, 3600, 1.4, 0, 0.18, 0.25, 0.03); s.noise("bandpass", 3000, 1600, 1.2, 0.16, 0.22, 0.2, 0.03); },
} satisfies Record<string, Synth>);
const clap = (s: Sfx, at: number, v: number) => { s.noise("bandpass", 1500 + Math.random() * 500, 900, 1.6, at, 0.05, v); s.tone("sine", 320, 190, at, 0.05, v * 0.4); };
/** Voices without words: short glides through a throat-like filter. */
const voice = (s: Sfx, f: number, g: number, at: number, d: number, v = 0.09) => { s.tone("sawtooth", f, g, at, d, v * 0.7, 0.02); s.tone("triangle", f * 2, g * 2, at, d, v, 0.02); };
Object.assign(SOUNDS, {
  announce: (s) => { [659, 523].forEach((f, i) => s.bell(f, i * 0.34, 1.1, 0.22)); s.noise("bandpass", 1800, 1500, 3, 0, 0.12, 0.06); s.noise("bandpass", 1500, 1800, 3, 0.95, 0.1, 0.05); },
  highfive: (s) => { clap(s, 0, 0.8); s.tone("sine", 190, 90, 0, 0.14, 0.4); [784, 1046].forEach((f, i) => s.bell(f, 0.07 + i * 0.07, 0.5, 0.1)); },
  hug: (s) => { s.noise("lowpass", 420, 180, 1, 0, 0.5, 0.35, 0.12); voice(s, 180, 240, 0.12, 0.45, 0.07); s.tone("sine", 392, 392, 0.3, 0.7, 0.08, 0.1); s.tone("sine", 494, 494, 0.3, 0.7, 0.07, 0.1); },
  rps: (s) => { for (let i = 0; i < 3; i++) s.tone("triangle", 330, 250, i * 0.16, 0.08, 0.3); s.bell(880, 0.5, 0.5, 0.14); },
  e_cheer: (s) => { voice(s, 260, 420, 0, 0.35); voice(s, 300, 480, 0.4, 0.4); }, e_clap: (s) => { for (let i = 0; i < 7; i++) clap(s, i * 0.17, 0.35); },
  e_laugh: (s) => { for (let i = 0; i < 6; i++) voice(s, 300 - i * 12, 220 - i * 10, i * 0.15, 0.1); }, e_cry: (s) => { for (let i = 0; i < 3; i++) voice(s, 420, 250, i * 0.5, 0.42, 0.06); },
  e_trumpet: (s) => { [392, 523, 659, 523, 784].forEach((f, i) => s.brass(f, i * 0.16, i === 4 ? 0.6 : 0.13, 0.18)); }, e_dance: (s) => { for (let i = 0; i < 6; i++) { s.tone("sine", 150, 70, i * 0.24, 0.1, 0.35); clap(s, i * 0.24 + 0.12, 0.12); } },
  e_facepalm: (s) => { clap(s, 0.12, 0.5); voice(s, 200, 130, 0.3, 0.5, 0.05); }, e_wave: (s) => voice(s, 240, 330, 0, 0.22, 0.07), e_salute: (s) => { s.brass(392, 0, 0.1, 0.12); s.brass(523, 0.13, 0.3, 0.12); },
  e_no: (s) => { voice(s, 250, 200, 0, 0.14, 0.07); voice(s, 200, 150, 0.2, 0.2, 0.07); }, e_shrug: (s) => voice(s, 220, 300, 0, 0.3, 0.05), e_beg: (s) => voice(s, 330, 260, 0, 0.6, 0.05),
} satisfies Record<string, Synth>);
/** One effect into any context, also an offline one for checks. */
export function soundInto(c: BaseAudioContext, out: AudioNode, name: string, noise: AudioBuffer) { SOUNDS[name](new Sfx(c, out, 0.002, noise), 1, 0); }
export const SOUND_NAMES = Object.keys(SOUNDS);
export const SOUND_COUNT = Object.keys(SOUNDS).length;
/** These arrive for every bet of everybody and would be noise if played for the whole ship at full volume. */
const MIN_GAP: Record<string, number> = { sing: 0.1, chips: 0.05, coin: 0.08, lose: 0.3, clack: 0.05, wheel_tick: 0.03, count: 0.03 };

/** Lengths of the blubs of a sentence, 1 = one syllable, 2 = the breath between two words. */
export function syllables(text: string): number[] {
  const out: number[] = [];
  for (const w of text.trim().split(/\s+/)) { const n = Math.max(1, Math.min(4, (w.match(/[aeiouyäöüáàâéèêíîóôúûąęıаеёиоуыэюяіїє]+/gi) ?? w.match(/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/g) ?? [w]).length)); if (out.length) out.push(1.6); for (let i = 0; i < n; i++) out.push(1); }
  return out.slice(0, 26);
}
export class Sound {
  ctx: AudioContext | null = null;
  private master!: GainNode; private low!: BiquadFilterNode; private fxGain!: GainNode; private musicGain!: GainNode; voiceGain!: GainNode;
  private noise!: AudioBuffer;
  private band: Band | null = null; private duck!: GainNode;
  private wanted: [ThemeId, number, boolean] = ["main", 2, false];
  private last = new Map<string, number>();
  private off: () => void;
  private started = false;
  played = new Set<string>();

  constructor() {
    const go = () => this.unlock();
    for (const e of ["pointerdown", "keydown", "touchend"]) window.addEventListener(e, go);
    const un = useSettings.subscribe(() => this.volumes());
    const vis = () => { if (document.hidden) void this.ctx?.suspend(); else if (this.started) void this.ctx?.resume(); };
    document.addEventListener("visibilitychange", vis);
    this.off = () => { for (const e of ["pointerdown", "keydown", "touchend"]) window.removeEventListener(e, go); un(); document.removeEventListener("visibilitychange", vis); };
  }
  private unlock() {
    if (this.ctx) { if (this.ctx.state === "suspended" && !document.hidden) void this.ctx.resume(); return; }
    let c: AudioContext;
    try { c = this.ctx = new AudioContext({ latencyHint: "interactive" }); } catch { return; }
    this.started = true;
    this.master = c.createGain(); this.low = c.createBiquadFilter(); this.low.type = "lowpass"; this.low.frequency.value = 20000; this.low.Q.value = 0.6;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    this.fxGain = c.createGain(); this.musicGain = c.createGain(); this.voiceGain = c.createGain();
    this.fxGain.connect(this.low); this.duck = c.createGain(); this.musicGain.connect(this.duck).connect(this.low); this.low.connect(this.master); this.voiceGain.connect(this.master); this.master.connect(comp).connect(c.destination);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.volumes();
    this.band = new Band(c, this.musicGain); this.band.play(...(this.film ?? this.wanted)); this.band.start(); void this.band.load(`${import.meta.env.BASE_URL}absaufen/music/band.mp3`);
  }
  private volumes() {
    if (!this.ctx) return;
    const s = settings(), t = this.ctx.currentTime;
    this.fxGain.gain.setTargetAtTime(s.effects * 0.9, t, 0.05); this.musicGain.gain.setTargetAtTime(s.music * 0.62, t, 0.05); this.voiceGain.gain.setTargetAtTime(s.voices, t, 0.05);
  }
  /** −1 = silence, 0 = bass … 3 = everything; rush = denser and faster, from the next bar on. */
  music(theme: ThemeId, level: number, rush = false) { this.wanted = [theme, level, rush]; if (!this.film) this.band?.play(theme, level, rush); }
  private film: [ThemeId, number, boolean] | null = null;
  /** The explanation film has its own music as long as it runs; null = back to the game. */
  score(theme: ThemeId | null, level = 3) { this.film = theme ? [theme, level, false] : null; this.band?.play(...(this.film ?? this.wanted)); }
  get playing() { return this.wanted; }
  /** Softer music while somebody speaks. */
  soft(on: boolean) { if (this.ctx) this.duck.gain.setTargetAtTime(on ? 0.4 : 1, this.ctx.currentTime, 0.2); }
  /** The band holds its breath. */
  hush(seconds: number) {
    const g = this.duck?.gain, t = this.ctx?.currentTime ?? 0; if (!g) return;
    g.cancelScheduledValues(t); g.setTargetAtTime(0.04, t, 0.08); g.setTargetAtTime(1, t + seconds, 0.35);
  }
  underwater(on: boolean) { if (this.ctx) this.low.frequency.setTargetAtTime(on ? 700 : 20000, this.ctx.currentTime, on ? 0.08 : 0.18); }
  private ear = { x: 0, z: 0, yaw: 0 };
  /** Set by the interface: hears what is played and from where (0 = front or everywhere, -1 left, 1 right, 2 behind). */
  heard: ((name: string, side: number) => void) | null = null;
  private side(at?: { x: number; z: number } | null): number {
    if (!at) return 0;
    const dx = at.x - this.ear.x, dz = at.z - this.ear.z, ahead = -dx * Math.sin(this.ear.yaw) - dz * Math.cos(this.ear.yaw), right = dx * Math.cos(this.ear.yaw) - dz * Math.sin(this.ear.yaw);
    return Math.hypot(dx, dz) < 1.5 || ahead > Math.abs(right) ? 0 : -ahead > Math.abs(right) ? 2 : right > 0 ? 1 : -1;
  }
  listener(x: number, y: number, z: number, yaw: number) {
    this.ear.x = x; this.ear.z = z; this.ear.yaw = yaw;
    const l = this.ctx?.listener;
    if (!l) return;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    if (l.positionX) { l.positionX.value = x; l.positionY.value = y; l.positionZ.value = z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { (l as unknown as { setPosition(x: number, y: number, z: number): void }).setPosition(x, y, z); (l as unknown as { setOrientation(...a: number[]): void }).setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  private air: { wind: GainNode; tone: BiquadFilterNode; rail: GainNode; low: BiquadFilterNode } | null = null;
  /** Wind in the ears and the rumble of the wheels, as long as a ride goes on. 0 to 1 each. */
  riding(wind: number, rail: number, wet = false) {
    const c = this.ctx; if (!c || c.state !== "running") return; if (!this.air) { if (wind < 0.01 && rail < 0.01) return; const make = (type: BiquadFilterType, f: number, q: number, rate: number) => { const b = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); b.buffer = this.noise; b.loop = true; b.playbackRate.value = rate; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; b.connect(k).connect(g).connect(this.fxGain); b.start(); return [k, g] as const; }; const [tone, windy] = make("bandpass", 500, 0.7, 1), [low, railed] = make("lowpass", 160, 1.1, 0.5); this.air = { tone, wind: windy, low, rail: railed }; }
    const t = c.currentTime, a = this.air; a.wind.gain.setTargetAtTime(wind * 0.42, t, 0.12); a.tone.frequency.setTargetAtTime(380 + wind * 1100, t, 0.15); a.rail.gain.setTargetAtTime(rail * (wet ? 0.5 : 0.85), t, 0.1); a.low.frequency.setTargetAtTime(wet ? 620 : 110 + rail * 130, t, 0.15);
  }
  has(name: string) { return name in SOUNDS; }
  play(name: string, at?: { x: number; y: number; z: number } | null, o: { gain?: number; rate?: number } = {}) {
    const c = this.ctx, f = SOUNDS[name];
    if (!f) return;
    this.played.add(name);
    if (this.heard && (!at || Math.hypot(at.x - this.ear.x, at.z - this.ear.z) < 26)) this.heard(name, this.side(at));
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
  /** The bubble language of everybody who plays without a microphone: one blub per syllable, the pitch belongs to the person.
   * A question rises at the end, an exclamation is louder and faster. Returns how long it takes. */
  babble(text: string, who: string, at?: { x: number; y: number; z: number } | null, gain = 0.6): number {
    const beats = syllables(text), hot = /[!！]/.test(text), ask = /[?？]/.test(text), long = beats.reduce((n, b) => n + b, 0) * (hot ? 0.105 : 0.13), c = this.ctx;
    this.played.add("babble"); this.heard?.("babble", this.side(at));
    if (!c || c.state !== "running") return long;
    let h = 0; for (const x of who) h = (h * 31 + x.charCodeAt(0)) >>> 0; const base = 150 + (h % 7) * 26, g = c.createGain(); g.gain.value = gain * (hot ? 1.25 : 1);
    let tail: AudioNode = g; if (at) { const p = c.createPanner(); p.panningModel = "equalpower"; p.distanceModel = "inverse"; p.refDistance = 2.4; p.maxDistance = 40; p.rolloffFactor = 1.2; p.positionX.value = at.x; p.positionY.value = at.y; p.positionZ.value = at.z; g.connect(p); tail = p; }
    tail.connect(this.fxGain); const s = new Sfx(c, g, c.currentTime + 0.01, this.noise); let t = 0;
    beats.forEach((b, i) => {
      const d = b * (hot ? 0.105 : 0.13), k = beats.length > 1 ? i / (beats.length - 1) : 1, f = base * (1 + 0.28 * Math.sin(h + i * 2.4) + (ask ? 0.5 * k * k : -0.16 * k)), up = i % 3 ? 1.35 : 0.8;
      if (b < 1.5) { s.tone("sine", f, f * up, t, d * 0.95, 0.34, 0.014); s.tone("triangle", f * 2, f * 2 * up, t, d * 0.7, 0.11, 0.012); s.noise("bandpass", f * 5, f * 3.2, 6, t, d * 0.6, 0.05, 0.01); s.tone("sine", f * 3.4, f * 6, t + d * 0.72, 0.05, 0.09, 0.006); }
      t += d;
    });
    window.setTimeout(() => tail.disconnect(), (long + 1) * 1000); return long;
  }
  dispose() {
    this.off();
    this.band?.stop(); this.band = null;
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}
