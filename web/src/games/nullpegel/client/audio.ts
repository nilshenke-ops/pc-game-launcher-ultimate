// All sounds and music are synthesised at start-up into AudioBuffers (no sample files). 3D playback through HRTF panners,
// wall occlusion via a low-pass, room reverb via a generated impulse response.
import { PACKS, tune } from "./tunes";
import type { Piece } from "./tunes";
import type { GrenadeId, WeaponId } from "../sim/data";
import type { Settings } from "./settings";

const SR = 44100;
type Gen = (t: number, i: number) => number;
let R = 12345; const rn = () => { R = (R * 16807) % 2147483647; return R / 2147483647 * 2 - 1; };

/** `tone`: pitch of the thump (Hz), `ring`: metal that keeps singing (Hz), `gas`: hiss of a silencer, `spark`: electric crackle. */
interface ShotSpec { low: number; body: number; decay: number; crack: number; thump: number; mech: number; vol: number; tone?: number; ring?: number; gas?: number; spark?: number }
const SHOT: Record<WeaponId, ShotSpec> = {
  moewe: { low: 1800, body: 0.5, decay: 0.07, crack: 0.25, thump: 0.25, mech: 0.6, vol: 0.45 },
  krabbe: { low: 2600, body: 0.8, decay: 0.09, crack: 0.6, thump: 0.4, mech: 0.5, vol: 0.7 },
  anker: { low: 1500, body: 1.0, decay: 0.22, crack: 0.9, thump: 1.0, mech: 0.4, vol: 1.0 },
  stint: { low: 3200, body: 0.7, decay: 0.07, crack: 0.5, thump: 0.3, mech: 0.6, vol: 0.62 },
  kescher: { low: 1200, body: 1.0, decay: 0.3, crack: 0.6, thump: 1.0, mech: 0.3, vol: 1.0 },
  lotse: { low: 2400, body: 0.85, decay: 0.12, crack: 0.8, thump: 0.6, mech: 0.4, vol: 0.85 },
  brecher: { low: 1900, body: 0.95, decay: 0.15, crack: 0.9, thump: 0.75, mech: 0.4, vol: 0.92 },
  dorn: { low: 2800, body: 0.9, decay: 0.2, crack: 1.0, thump: 0.6, mech: 0.5, vol: 0.95 },
  leuchtturm: { low: 1300, body: 1.0, decay: 0.42, crack: 1.0, thump: 1.0, mech: 0.6, vol: 1.0 },
  walross: { low: 1700, body: 1.0, decay: 0.14, crack: 0.8, thump: 0.85, mech: 0.5, vol: 0.95 },
  sprotte: { low: 2900, body: 0.75, decay: 0.08, crack: 0.65, thump: 0.38, mech: 0.6, vol: 0.68, tone: 58 },
  zwilling: { low: 2300, body: 0.85, decay: 0.095, crack: 0.62, thump: 0.5, mech: 0.75, vol: 0.72, tone: 48, ring: 2100 },
  lachs: { low: 2100, body: 0.85, decay: 0.075, crack: 0.5, thump: 0.6, mech: 0.35, vol: 0.7, tone: 52 },
  aal: { low: 4200, body: 0.6, decay: 0.07, crack: 0.95, thump: 0.25, mech: 0.45, vol: 0.7, tone: 70 },
  flunder: { low: 2000, body: 0.95, decay: 0.11, crack: 0.7, thump: 0.55, mech: 0.5, vol: 0.76, tone: 46 },
  hering: { low: 3400, body: 0.7, decay: 0.06, crack: 0.6, thump: 0.3, mech: 0.8, vol: 0.66, tone: 64, ring: 2900 },
  poller: { low: 1250, body: 1.0, decay: 0.26, crack: 1.0, thump: 1.15, mech: 0.1, vol: 1.0, tone: 36 },
  seeschwalbe: { low: 3900, body: 0.65, decay: 0.055, crack: 0.55, thump: 0.28, mech: 0.75, vol: 0.6, tone: 66 },
  barsch: { low: 2700, body: 0.72, decay: 0.08, crack: 0.45, thump: 0.4, mech: 0.5, vol: 0.64, tone: 54 },
  nebelkraehe: { low: 1300, body: 0.4, decay: 0.05, crack: 0.1, thump: 0.25, mech: 0.9, vol: 0.42, tone: 60, gas: 0.35 },
  dorsch: { low: 1700, body: 0.9, decay: 0.11, crack: 0.45, thump: 0.75, mech: 0.6, vol: 0.74, tone: 44, ring: 1300 },
  qualle: { low: 3000, body: 0.62, decay: 0.065, crack: 0.42, thump: 0.3, mech: 0.9, vol: 0.6, tone: 62, ring: 3600 },
  schwarm: { low: 4400, body: 0.6, decay: 0.05, crack: 0.8, thump: 0.25, mech: 0.6, vol: 0.62, tone: 74 },
  brandungsbrecher: { low: 1500, body: 1.0, decay: 0.21, crack: 0.65, thump: 0.95, mech: 0.7, vol: 0.95, tone: 40 },
  stummel: { low: 950, body: 1.0, decay: 0.38, crack: 0.7, thump: 1.25, mech: 0.2, vol: 1.0, tone: 32 },
  schott: { low: 1400, body: 1.0, decay: 0.27, crack: 0.75, thump: 1.0, mech: 0.35, vol: 0.98, tone: 44, ring: 900 },
  kutter: { low: 2100, body: 0.9, decay: 0.12, crack: 0.75, thump: 0.62, mech: 0.75, vol: 0.86, tone: 47, ring: 1700 },
  barkasse: { low: 2700, body: 0.82, decay: 0.105, crack: 0.85, thump: 0.52, mech: 0.6, vol: 0.83, tone: 53 },
  lotse_s: { low: 1500, body: 0.5, decay: 0.075, crack: 0.22, thump: 0.38, mech: 0.6, vol: 0.52, tone: 50, gas: 0.3 },
  harpune: { low: 1800, body: 0.95, decay: 0.16, crack: 1.0, thump: 0.7, mech: 0.35, vol: 0.92, tone: 45, ring: 2400 },
  sextant: { low: 2900, body: 0.85, decay: 0.11, crack: 0.92, thump: 0.5, mech: 0.45, vol: 0.84, tone: 57 },
  sturmflut: { low: 1500, body: 1.0, decay: 0.3, crack: 1.0, thump: 0.9, mech: 0.6, vol: 1.0, tone: 38 },
  deichgraf: { low: 1750, body: 1.0, decay: 0.27, crack: 1.0, thump: 0.8, mech: 0.7, vol: 1.0, tone: 42, ring: 1900 },
  nebelhorn: { low: 1600, body: 0.95, decay: 0.12, crack: 0.65, thump: 0.8, mech: 0.85, vol: 0.88, tone: 41, ring: 700 },
  zitterrochen: { low: 5200, body: 0.25, decay: 0.09, crack: 0.5, thump: 0.1, mech: 0.4, vol: 0.7, tone: 90, spark: 1 },
  messer: { low: 6000, body: 0.1, decay: 0.05, crack: 0, thump: 0, mech: 0, vol: 0.3 },
};

export class Audio {
  /** Radio messages read aloud, 0 = off. */ voice = 0.7; private voices: SpeechSynthesisVoice[] = [];
  ctx: AudioContext; master: GainNode; sfx: GainNode; music: GainNode; amb: GainNode; verb: ConvolverNode; verbIn: GainNode;
  bufs = new Map<string, AudioBuffer>(); musicSrc: AudioBufferSourceNode | null = null; musicKey = ""; ambSrc: AudioBufferSourceNode[] = [];
  listener = { x: 0, y: 0, z: 0 }; occlude: (x: number, y: number, z: number) => boolean = () => false; /** every sound with a place, also while the speakers are off */ onHear: ((key: string, x: number, y: number, z: number, vol: number, walls: boolean) => void) | null = null; indoor = 0.3;
  constructor(vol: Settings["vol"]) {
    this.ctx = new AudioContext({ latencyHint: "interactive" });
    this.master = this.ctx.createGain(); const lim = this.ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.12; this.master.connect(lim); lim.connect(this.ctx.destination); // nothing gets louder than this, however many shots fall at once
    const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(this.master);
    this.sfx = this.ctx.createGain(); this.sfx.connect(comp); this.music = this.ctx.createGain(); this.music.connect(this.master); this.amb = this.ctx.createGain(); this.amb.connect(this.master);
    this.verb = this.ctx.createConvolver(); this.verb.buffer = this.impulse(1.8, 2.6); this.verbIn = this.ctx.createGain(); this.verbIn.gain.value = 0.5; this.verbIn.connect(this.verb); this.verb.connect(comp);
    this.setVolumes(vol); this.build();
  }
  setVolumes(v: Settings["vol"]) { this.voice = v.voice * v.master; this.master.gain.value = v.master; this.sfx.gain.value = v.sfx; this.music.gain.value = v.music * 0.5; this.amb.gain.value = v.amb * 0.6; }
  resume() { if (this.ctx.state !== "running") void this.ctx.resume(); }
  private impulse(sec: number, decay: number) { const n = Math.floor(SR * sec), b = this.ctx.createBuffer(2, n, SR); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = rn() * Math.pow(1 - i / n, decay) * (i < 200 ? i / 200 : 1); } return b; }
  private make(sec: number, gen: Gen) { const n = Math.max(1, Math.floor(SR * sec)), b = this.ctx.createBuffer(1, n, SR), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = gen(i / SR, i); let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i])); if (peak > 0.98) for (let i = 0; i < n; i++) d[i] *= 0.98 / peak; const f = Math.min(n >> 2, 160); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f; return b; } // the last 4 ms fade out: no click at the end
  private lp(cut: number) { const a = 1 - Math.exp(-2 * Math.PI * cut / SR); let y = 0; return (x: number) => (y += a * (x - y)); }
  private hp(cut: number) { const l = this.lp(cut); return (x: number) => x - l(x); }

  /** One gunshot, near and far: transient, body, low thump, mechanism, echo. */
  private shotSound(id: WeaponId) {
    const s = SHOT[id];
    for (const far of [false, true]) {
      const lpB = this.lp(far ? 500 + s.low * 0.2 : s.low), base = s.tone ?? 42, hpG = this.hp(3500), hpC = this.hp(2500), lpT = this.lp(180), len = far ? s.decay * 3 + 0.5 : s.decay * 2.4 + 0.12;
      this.bufs.set(`shot:${id}:${far ? 1 : 0}`, this.make(len, (t) => {
        const crack = t < 0.006 ? hpC(rn()) * s.crack * (1 - t / 0.006) * (far ? 0.2 : 1.6) : 0;
        const body = lpB(rn()) * s.body * Math.exp(-t / (s.decay * (far ? 1.8 : 1))) * 1.6;
        const f = base * 2.6 * Math.exp(-t * 18) + base; const thump = Math.sin(2 * Math.PI * f * t) * s.thump * Math.exp(-t / 0.09) * (far ? 0.6 : 1.1);
        const mech = !far && t > 0.03 && t < 0.036 ? hpC(rn()) * s.mech * 0.5 : 0;
        const echo = far ? lpT(rn()) * 0.4 * Math.exp(-Math.abs(t - 0.25) / 0.12) : 0;
        const ring = s.ring && !far ? Math.sin(2 * Math.PI * s.ring * t) * 0.07 * Math.exp(-t / 0.05) : 0;
        const gas = s.gas ? hpG(rn()) * s.gas * Math.exp(-t / 0.045) * (far ? 0.3 : 1) : 0;
        const spark = s.spark && t < 0.32 ? (rn() > 0.55 ? 1 : 0.15) * rn() * s.spark * 0.7 * (Math.sin(2 * Math.PI * 47 * t) > 0 ? 1 : 0.2) * (1 - t / 0.32) : 0;
        return (crack + body + thump + mech + echo + ring + gas + spark) * s.vol;
      }));
    }
  }
  private build() {
    // gunshots: transient + body + low thump + mechanism; near and far versions
    for (const id of ["moewe", "krabbe", "lotse", "brecher", "stint"] as WeaponId[]) this.shotSound(id); // the others follow one by one, see `warm`
    this.rest = (Object.keys(SHOT) as WeaponId[]).filter((id) => id !== "messer" && !this.bufs.has(`shot:${id}:0`));
    // footsteps per material, 4 variants each
    const mats: Record<string, [number, number, number]> = { concrete: [1400, 0.05, 0.0], metal: [3200, 0.09, 1.0], grate: [2600, 0.12, 0.8], wood: [700, 0.07, 0.0], water: [900, 0.22, 0.0], rail: [3000, 0.08, 1] };
    for (const [m, [cut, dec, ring]] of Object.entries(mats)) for (let v = 0; v < 4; v++) {
      const even = { concrete: 1.3, wood: 1.5, water: 0.8 }[m] ?? 0.6; // about equally loud on every ground
      const l = this.lp(cut * (0.85 + v * 0.1)), l2 = this.lp(400 + v * 60), fr = 380 + v * 70 + (m === "grate" ? 260 : 0);
      this.bufs.set(`step:${m}:${v}`, this.make(m === "water" ? 0.4 : 0.2, (t) => {
        const heel = l(rn()) * Math.exp(-t / dec) * (t < 0.002 ? t / 0.002 : 1);
        const toe = t > 0.06 ? l2(rn()) * 0.5 * Math.exp(-(t - 0.06) / dec) : 0;
        const r = ring ? Math.sin(2 * Math.PI * fr * t) * ring * 0.25 * Math.exp(-t / 0.08) : 0;
        const splash = m === "water" ? l(rn()) * 0.8 * Math.exp(-Math.abs(t - 0.08) / 0.07) : 0;
        return (heel + toe + r + splash) * even;
      }));
    }
    // impacts
    const imp: Record<string, [number, number]> = { concrete: [2500, 0.04], metal: [5000, 0.12], wood: [1100, 0.05], grate: [4200, 0.1], water: [1500, 0.18], body: [500, 0.06], smoke: [800, 0.02], rail: [4000, 0.1] };
    for (const [m, [cut, dec]] of Object.entries(imp)) { const l = this.lp(cut), f = 1800 + cut * 0.3; this.bufs.set(`imp:${m}`, this.make(0.25, (t) => l(rn()) * Math.exp(-t / dec) * 1.2 + (m === "metal" || m === "grate" || m === "rail" ? Math.sin(2 * Math.PI * f * t) * 0.3 * Math.exp(-t / 0.07) : 0))); }
    // mechanics: reload pieces, draw, empty click, knife swish
    const click = (f: number, d: number) => { const h = this.hp(f); return this.make(d + 0.03, (t) => h(rn()) * Math.exp(-t / d) * 0.8); };
    this.bufs.set("magout", click(1500, 0.03)); this.bufs.set("magin", click(2200, 0.025)); this.bufs.set("bolt", this.make(0.18, (t) => { const h = this.hp(1800); return (t < 0.02 ? h(rn()) : 0) + (t > 0.09 && t < 0.11 ? rn() * 0.7 : 0); }));
    this.bufs.set("shell", this.make(0.12, (t) => Math.sin(2 * Math.PI * 3800 * t) * 0.3 * Math.exp(-t / 0.03) + Math.sin(2 * Math.PI * 5200 * t) * 0.15 * Math.exp(-t / 0.02)));
    this.bufs.set("spray", (() => { const h = this.hp(2600), l = this.lp(9000); return this.make(0.95, (t) => (t < 0.16 ? Math.sin(t * 6.2832 * 1900) * Math.exp(-((t * 14) % 1) * 9) * 0.22 : l(h(rn())) * Math.min(1, (t - 0.16) / 0.03) * Math.min(1, (0.95 - t) / 0.12) * (0.42 + 0.1 * Math.sin(t * 31)))); })());
    this.bufs.set("squelch", (() => { const h = this.hp(900), l = this.lp(3200); return this.make(0.09, (t) => l(h(rn())) * Math.min(1, t / 0.004) * Math.exp(-t / 0.045)); })());
    this.bufs.set("empty", click(3000, 0.01)); this.bufs.set("draw", (() => { const l = this.lp(3000); return this.make(0.3, (t) => l(rn()) * 0.4 * Math.sin(Math.PI * Math.min(1, t / 0.3))); })());
    // knife: into cloth and flesh, or scraping along something hard; hammer of the revolver
    this.bufs.set("stab", (() => { const l = this.lp(900), h = this.hp(2600); return this.make(0.2, (t) => l(rn()) * 1.5 * Math.exp(-t / 0.035) + h(rn()) * 0.35 * Math.exp(-Math.abs(t - 0.03) / 0.02)); })());
    this.bufs.set("scrape", (() => { const h = this.hp(3000); return this.make(0.26, (t) => h(rn()) * 0.5 * Math.exp(-t / 0.05) + (Math.sin(2 * Math.PI * 3150 * t) + Math.sin(2 * Math.PI * 4720 * t) * 0.6) * 0.22 * Math.exp(-t / 0.07)); })());
    this.bufs.set("cock", this.make(0.16, (t) => (t < 0.008 || (t > 0.085 && t < 0.1) ? rn() * 0.7 : 0) + Math.sin(2 * Math.PI * 2300 * t) * 0.12 * Math.exp(-Math.abs(t - 0.09) / 0.02)));
    this.bufs.set("swish", (() => { const l = this.lp(2500); return this.make(0.22, (t) => l(rn()) * Math.sin(Math.PI * t / 0.22) * 0.9); })());
    this.bufs.set("jump", (() => { const l = this.lp(600); return this.make(0.12, (t) => l(rn()) * Math.exp(-t / 0.04)); })());
    // UI and feedback
    this.bufs.set("hit", this.make(0.08, (t) => Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-t / 0.025) * 0.5));
    this.bufs.set("head", this.make(0.3, (t) => (Math.sin(2 * Math.PI * 2600 * t) * 0.5 + Math.sin(2 * Math.PI * 3900 * t) * 0.3) * Math.exp(-t / 0.08)));
    this.bufs.set("hurt", (() => { const l = this.lp(400); return this.make(0.2, (t) => l(rn()) * Math.exp(-t / 0.05) * 1.4); })());
    this.bufs.set("kill", this.make(0.35, (t) => Math.sin(2 * Math.PI * (500 + t * 900) * t) * Math.exp(-t / 0.12) * 0.4));
    this.bufs.set("ui", this.make(0.06, (t) => Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-t / 0.015) * 0.4));
    this.bufs.set("buy", this.make(0.2, (t) => (Math.sin(2 * Math.PI * 880 * t) + Math.sin(2 * Math.PI * 1320 * t) * (t > 0.06 ? 1 : 0)) * Math.exp(-t / 0.08) * 0.3));
    // resonator
    this.bufs.set("beep", this.make(0.14, (t) => (Math.sin(2 * Math.PI * 1760 * t) * 0.6 + Math.sin(2 * Math.PI * 2640 * t) * 0.25) * (t < 0.1 ? 1 : Math.exp(-(t - 0.1) / 0.01))));
    this.bufs.set("hum", this.make(1, (t) => (Math.sin(2 * Math.PI * 110 * t) + Math.sin(2 * Math.PI * 165 * t) * 0.5) * 0.25));
    this.bufs.set("boom", (() => { const l = this.lp(260), l2 = this.lp(2000); return this.make(3.5, (t) => l(rn()) * 2.2 * Math.exp(-t / 0.9) + l2(rn()) * Math.exp(-t / 0.08) + Math.sin(2 * Math.PI * (60 * Math.exp(-t * 2) + 28) * t) * Math.exp(-t / 0.7)); })());
    this.bufs.set("defuse", this.make(0.8, (t) => Math.sin(2 * Math.PI * (1200 - t * 900) * t) * Math.exp(-t / 0.3) * 0.5));
    // grenades
    const l1 = this.lp(250), l2 = this.lp(1500);
    this.bufs.set("pop:spreng", this.make(2.2, (t) => l1(rn()) * 2 * Math.exp(-t / 0.5) + l2(rn()) * Math.exp(-t / 0.05) * 1.4 + Math.sin(2 * Math.PI * (70 * Math.exp(-t * 3) + 30) * t) * Math.exp(-t / 0.4)));
    const hs = this.hp(3000); this.bufs.set("pop:blitz", this.make(1.2, (t) => hs(rn()) * Math.exp(-t / 0.04) * 1.5 + Math.sin(2 * Math.PI * 3100 * t) * 0.2 * Math.exp(-t / 0.6)));
    const lh = this.lp(5000), hh = this.hp(800); this.bufs.set("pop:nebel", this.make(2.5, (t) => hh(lh(rn())) * 0.6 * Math.min(1, t / 0.05) * Math.exp(-t / 1.2)));
    const lb = this.lp(1200); this.bufs.set("pop:brand", this.make(1.0, (t) => lb(rn()) * Math.exp(-t / 0.25) * 1.2 + (rn() > 0.995 ? rn() : 0)));
    this.bufs.set("pop:koeder", this.make(0.2, (t) => Math.sin(2 * Math.PI * 900 * t) * Math.exp(-t / 0.05) * 0.3));
    this.bufs.set("fire", (() => { const l = this.lp(1600); return this.make(2, (t) => l(rn()) * 0.35 + (rn() > 0.997 ? rn() * 0.8 : 0) * Math.sin(Math.PI * t / 2)); })());
    // movable world: latch and creak of a door, bursting glass, a cover coming off, tin and cardboard
    for (const [id, f, ring] of [["door:wood", 240, 0], ["door:metal", 520, 1]] as const) { const l = this.lp(1300), h = this.hp(1700); this.bufs.set(id, this.make(0.75, (t) => (t < 0.02 ? h(rn()) * 0.7 : 0) + Math.max(0, Math.sin(2 * Math.PI * (f + 90 * Math.sin(t * 9)) * t)) ** 6 * 0.18 * Math.sin(Math.PI * Math.min(1, t / 0.5)) + (t > 0.42 ? l(rn()) * 1.3 * Math.exp(-(t - 0.42) / 0.05) + ring * Math.sin(2 * Math.PI * 310 * t) * 0.3 * Math.exp(-(t - 0.42) / 0.12) : 0))); }
    { const h = this.hp(2600), hits = Array.from({ length: 26 }, () => ({ at: Math.random() ** 2 * 0.8, f: 2600 + Math.random() * 5200, v: 0.1 + Math.random() * 0.25 })); this.bufs.set("glass", this.make(1.1, (t) => h(rn()) * 0.9 * Math.exp(-t / 0.06) + hits.reduce((a, q) => a + (t > q.at ? Math.sin(2 * Math.PI * q.f * (t - q.at)) * q.v * Math.exp(-(t - q.at) / 0.045) : 0), 0) * 0.7)); }
    this.bufs.set("cover", this.make(0.6, (t) => [0, 0.16, 0.3].reduce((a, q, i) => a + (t > q ? (Math.sin(2 * Math.PI * 840 * t) * 0.4 + Math.sin(2 * Math.PI * 1370 * t) * 0.3 + rn() * 0.4) * Math.exp(-(t - q) / 0.05) / (i + 1) : 0), 0)));
    for (const [id, f, d] of [["kick:bucket", 620, 0.11], ["kick:can", 2300, 0.05]] as const) this.bufs.set(id, this.make(0.35, (t) => (Math.sin(2 * Math.PI * f * t) * 0.4 + Math.sin(2 * Math.PI * f * 1.63 * t) * 0.3 + Math.sin(2 * Math.PI * f * 2.41 * t) * 0.2) * Math.exp(-t / d) + rn() * 0.4 * Math.exp(-t / 0.008)));
    { const l = this.lp(500), l2 = this.lp(380); this.bufs.set("kick:carton", this.make(0.2, (t) => l(rn()) * 1.6 * Math.exp(-t / 0.04))); this.bufs.set("kick:cone", this.make(0.2, (t) => l2(rn()) * 1.7 * Math.exp(-t / 0.05))); }
    this.bufs.set("bounce", this.make(0.08, (t) => Math.sin(2 * Math.PI * 2100 * t) * Math.exp(-t / 0.02) * 0.5 + rn() * 0.2 * Math.exp(-t / 0.01)));
    this.bufs.set("ring", this.make(3, (t) => Math.sin(2 * Math.PI * 4100 * t) * 0.25 * Math.exp(-t / 1.4)));
    this.bufs.set("throw", (() => { const l = this.lp(1800); return this.make(0.25, (t) => l(rn()) * Math.sin(Math.PI * t / 0.25) * 0.6); })());
    // ambience: waves, wind, pump hum (loops)
    const lw = this.lp(500), lw2 = this.lp(180);
    this.bufs.set("amb:waves", this.make(8, (t) => lw(rn()) * (0.45 + 0.4 * Math.sin(2 * Math.PI * t / 4) ** 2) * 1.3 * Math.min(1, t * 2, (8 - t) * 2)));
    this.bufs.set("amb:wind", this.make(8, (t) => lw2(rn()) * (0.6 + 0.4 * Math.sin(2 * Math.PI * t / 8 + 1)) * 1.6 * Math.min(1, t * 2, (8 - t) * 2)));
    { const l = this.lp(5200), h = this.hp(900), l2 = this.lp(240); this.bufs.set("amb:rain", this.make(6, (t) => { const e = Math.min(1, t * 4, (6 - t) * 4); return (h(l(rn())) * 0.5 + (rn() > 0.9985 ? rn() * 0.5 : 0) + l2(rn()) * 0.5) * e; })); }
    { const l = this.lp(150), l2 = this.lp(70); this.bufs.set("thunder", this.make(5, (t) => (l(rn()) * 1.6 * Math.exp(-t / 0.9) + l2(rn()) * 4 * Math.min(1, t * 3) * Math.exp(-t / 1.7) * (0.6 + 0.4 * Math.sin(t * 7 + Math.sin(t * 3)))))); }
    this.bufs.set("gull", this.make(0.9, (t) => { const f = 1700 + 600 * Math.sin(t * 9) - t * 500; return Math.sin(2 * Math.PI * f * t + Math.sin(2 * Math.PI * 30 * t) * 2) * Math.exp(-t / 0.4) * 0.3 * (t % 0.3 < 0.22 ? 1 : 0.2); }));
    this.bufs.set("drip", this.make(0.15, (t) => Math.sin(2 * Math.PI * (1400 - t * 3000) * t) * Math.exp(-t / 0.03) * 0.3));
    // music
    this.buildMusic();
  }
  private buildMusic() {
    const note = (n: number) => 220 * Math.pow(2, (n - 9) / 12);
    const pad = (freqs: number[], t: number, env: number) => { let s = 0; for (const f of freqs) for (const d of [-0.003, 0.003]) { const ph = (t * f * (1 + d)) % 1; s += (ph * 2 - 1) * 0.12; } return s * env; };
    // menu theme: minor chords (Am – F – C – Em) with a plucked arpeggio, 16 s loop
    const chords = [[9, 12, 16], [5, 9, 12], [0, 4, 7], [4, 7, 11]].map((c) => c.map((n) => note(n - 12)));
    const lpad = this.lp(900), lpl = this.lp(2400);
    this.bufs.set("music:menu", this.make(16, (t) => {
      const ci = Math.floor(t / 4) % 4, lt = t % 4, env = Math.min(1, lt / 0.8) * Math.min(1, (4 - lt) / 0.6 + 0.3);
      const arp = chords[ci], step = Math.floor(t / 0.25), at = t % 0.25, f = arp[step % 3] * (step % 6 < 3 ? 2 : 4);
      const pl = Math.sin(2 * Math.PI * f * t) * Math.exp(-at / 0.12) * 0.22 * (step % 8 === 7 ? 0 : 1);
      const bass = Math.sin(2 * Math.PI * arp[0] / 2 * t) * 0.25 * Math.min(1, lt / 0.1) * Math.exp(-lt / 3);
      return lpad(pad(chords[ci], t, env)) + lpl(pl) + bass;
    }));
    // round start: rising horn chord
    const lh = this.lp(1400); this.bufs.set("music:start", this.make(2.2, (t) => lh(pad([note(-3), note(4), note(9), note(12)], t, Math.min(1, t / 0.15) * Math.exp(-t / 1.1))) * 1.6));
    // last 10 seconds: heartbeat pulse loop (1 s)
    this.bufs.set("music:tense", this.make(1, (t) => { const a = t % 0.5; return Math.sin(2 * Math.PI * 55 * t) * Math.exp(-a / 0.09) * 0.7 * (a < 0.25 ? 1 : 0.5) + Math.sin(2 * Math.PI * note(21) * t) * 0.05 * Math.exp(-t / 0.4); }));
    const lw = this.lp(2000); this.bufs.set("music:win", this.make(3, (t) => { const seq = [note(0), note(4), note(7), note(12)], i = Math.min(3, Math.floor(t / 0.18)); return lw(pad([seq[i], seq[i] * 1.5], t, Math.exp(-Math.max(0, t - i * 0.18) / 0.9))) * 1.4; }));
    const ll = this.lp(900); this.bufs.set("music:loss", this.make(3, (t) => { const seq = [note(7), note(3), note(0), note(-5)], i = Math.min(3, Math.floor(t / 0.3)); return ll(pad([seq[i], seq[i] * 1.2], t, Math.exp(-Math.max(0, t - i * 0.3) / 1.1))) * 1.4; }));
  }

  /** Play a buffer, optionally in 3D. */
  play(key: string, opt: { x?: number; y?: number; z?: number; vol?: number; rate?: number; range?: number; verb?: number; bus?: GainNode; noOcclude?: boolean } = {}) {
    if (this.onHear && opt.x !== undefined && Math.hypot(opt.x - this.listener.x, (opt.z ?? 0) - this.listener.z) <= (opt.range ?? 80)) this.onHear(key, opt.x, opt.y ?? 1, opt.z ?? 0, opt.vol ?? 1, !opt.noOcclude && this.occlude(opt.x, opt.y ?? 1, opt.z ?? 0));
    const b = this.bufs.get(key); if (!b || this.ctx.state !== "running") return null;
    const src = this.ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = opt.rate ?? 1;
    const g = this.ctx.createGain(); g.gain.value = opt.vol ?? 1; src.connect(g);
    let out: AudioNode = g;
    if (opt.x !== undefined) {
      const p = this.ctx.createPanner(); p.panningModel = "HRTF"; p.distanceModel = "inverse"; p.refDistance = 2.5; p.maxDistance = opt.range ?? 80; p.rolloffFactor = 1.2;
      p.positionX.value = opt.x; p.positionY.value = opt.y ?? 1; p.positionZ.value = opt.z ?? 0;
      const d = Math.hypot(opt.x - this.listener.x, (opt.z ?? 0) - this.listener.z);
      if (d > (opt.range ?? 80)) return null;
      if (!opt.noOcclude && d > 1.5 && this.occlude(opt.x, opt.y ?? 1, opt.z ?? 0)) { const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 700; g.connect(f); f.connect(p); g.gain.value *= 0.7; } else g.connect(p);
      out = p;
    }
    out.connect(opt.bus ?? this.sfx);
    const v = opt.verb ?? this.indoor * 0.5; if (v > 0) { const s = this.ctx.createGain(); s.gain.value = v; out.connect(s); s.connect(this.verbIn); }
    src.start(); return src;
  }
  /** Builds one more missing gunshot; called now and then while nothing else is going on. */
  private rest: WeaponId[] = [];
  warm() { const id = this.rest.shift(); if (id) this.shotSound(id); }
  shot(w: WeaponId, x: number, y: number, z: number, mine: boolean, silent = true) {
    if (w === "moewe" && !silent) w = "krabbe"; else if (w === "lotse_s" && !silent) w = "lotse"; // silencer off
    if (!this.bufs.has(`shot:${w}:0`)) this.shotSound(w);
    const d = Math.hypot(x - this.listener.x, z - this.listener.z), far = d > 28 && !mine;
    this.play(`shot:${w}:${far ? 1 : 0}`, mine ? { vol: 0.9, rate: 0.97 + Math.random() * 0.06, verb: 0.25 + this.indoor * 0.4 } : { x, y, z, vol: 1.6, range: 140, rate: 0.96 + Math.random() * 0.08, verb: 0.3 });
  }
  step(mat: string, x: number, y: number, z: number, mine: boolean, enemy: boolean) {
    const k = `step:${mat}:${Math.floor(Math.random() * 4)}`;
    if (mine) this.play(k, { vol: 0.32, verb: 0.05 }); else this.play(k, { x, y, z, vol: enemy ? 2.6 : 1.4, range: 26, verb: 0.05 });
  }
  nade(kind: GrenadeId, x: number, y: number, z: number) { this.play(`pop:${kind}`, { x, y, z, vol: kind === "spreng" ? 2.2 : 1.2, range: 120, verb: 0.5 }); }
  startAmbience() {
    this.stopAmbience();
    for (const [k, v] of [["amb:waves", 0.6], ["amb:wind", 0.35]] as const) { const s = this.ctx.createBufferSource(); s.buffer = this.bufs.get(k)!; s.loop = true; const g = this.ctx.createGain(); g.gain.value = v; s.connect(g); g.connect(this.amb); s.start(); this.ambSrc.push(s); }
  }
  private wet: { s: AudioBufferSourceNode; g: GainNode } | null = null;
  /** Rain on steel, quiet enough that steps stay clear; 0 switches it off. */
  rain(v: number) {
    if (v <= 0) { this.wet?.s.stop(); this.wet = null; return; }
    if (!this.wet) { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.bufs.get("amb:rain")!; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.amb); s.start(); this.wet = { s, g }; }
    this.wet.g.gain.setTargetAtTime(v * 0.4, this.ctx.currentTime, 0.25);
  }
  stopAmbience() { this.rain(0); for (const s of this.ambSrc) try { s.stop(); } catch { /* already stopped */ } this.ambSrc = []; }
  /** The music pack one has chosen (0 = the first music of the game). Its pieces are written when they are needed for the first time. */
  private pack = 0;
  setPack(n: number) { if (n === this.pack || n < 0 || n > PACKS.length) return; this.pack = n; const k = this.musicKey as "menu" | "tense" | ""; if (k) { this.playMusic(""); this.playMusic(k); } }
  private piece(key: Piece) { if (!this.pack) return `music:${key}`; const k = `music:${key}:${this.pack}`; if (!this.bufs.has(k)) { const d = tune(this.pack, key, SR), b = this.ctx.createBuffer(1, d.length, SR); b.copyToChannel(d as Float32Array<ArrayBuffer>, 0); this.bufs.set(k, b); } return k; }
  playMusic(key: "menu" | "tense" | "") {
    if (this.musicKey === key) return; this.musicKey = key;
    if (this.musicSrc) { const old = this.musicSrc; try { old.stop(this.ctx.currentTime + 0.4); } catch { /* ignore */ } this.musicSrc = null; }
    if (!key) return;
    const s = this.ctx.createBufferSource(); s.buffer = this.bufs.get(this.piece(key))!; s.loop = true; const g = this.ctx.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(key === "tense" ? 0.7 : 0.55, this.ctx.currentTime + 1); s.connect(g); g.connect(this.music); s.start(); this.musicSrc = s;
  }
  sting(key: "start" | "win" | "loss") { this.play(this.piece(key), { bus: this.music, vol: 0.7 }); }
  setListener(x: number, y: number, z: number, yaw: number) {
    this.listener = { x, y, z }; const l = this.ctx.listener, t = this.ctx.currentTime;
    if (l.positionX) { l.positionX.setTargetAtTime(x, t, 0.01); l.positionY.setTargetAtTime(y, t, 0.01); l.positionZ.setTargetAtTime(z, t, 0.01); l.forwardX.setTargetAtTime(-Math.sin(yaw), t, 0.01); l.forwardY.setTargetAtTime(0, t, 0.01); l.forwardZ.setTargetAtTime(-Math.cos(yaw), t, 0.01); l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; }
  }
  /** Radio message in the voice of the device (nothing leaves it): click, short sentence, click. Every speaker sounds a little different. */
  say(text: string, lang: "de" | "en", who: number) {
    const s = typeof speechSynthesis === "undefined" ? null : speechSynthesis; if (!s || this.voice < 0.02 || this.ctx.state !== "running" || s.pending) return;
    if (!this.voices.length) this.voices = s.getVoices(); const own = this.voices.filter((v) => v.localService && v.lang.toLowerCase().startsWith(lang)); if (!own.length) { this.voices = []; return; }
    const u = new SpeechSynthesisUtterance(text.replace(/–/g, ",")); u.voice = own[who % own.length]; u.lang = u.voice.lang; u.volume = Math.min(1, this.voice); u.rate = 1.18 + (who % 3) * 0.05; u.pitch = 0.8 + (who * 7 % 5) * 0.08;
    u.onstart = () => this.play("squelch", { vol: 0.35 * this.voice }); u.onend = () => this.play("squelch", { vol: 0.25 * this.voice, rate: 0.85 }); s.speak(u);
  }
  hush() { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); }
  close() { this.hush(); this.stopAmbience(); void this.ctx.close(); }
}
