// Sound: recordings (public/nullpegel/snd, made by tools/nullpegel/sounds.py) with synthesised stand-ins until they are there. Every sound with a place
// goes round corners and through doors (echo.ts), gets its direction, its height and the reverb of the room the ear is in.
import { Echo, level, reachLevel } from "./echo";
import type { Room } from "./echo";
import type { World } from "../sim/world";
import { HEAR } from "../sim/data";
import { VOICES, cut } from "./speech";
import type { Tongue } from "./speech";
import { PACKS, tune } from "./tunes";
import type { Piece } from "./tunes";
import { WEAPONS } from "../sim/data";
import type { GrenadeId, WeaponId } from "../sim/data";
import type { MapId } from "../sim/map";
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

const asset = (f: string) => `${import.meta.env.BASE_URL}nullpegel/${f}`;

export class Audio {
  /** Radio messages read aloud, 0 = off. */ voice = 0.7;
  ctx: AudioContext; master: GainNode; sfx: GainNode; /** what decides a duel: never pressed down by loud things */ key: GainNode; music: GainNode; amb: GainNode; talk: GainNode; private duck: GainNode; private even: DynamicsCompressorNode; private post: GainNode; verbIn: Record<Room, GainNode>;
  bufs = new Map<string, AudioBuffer>(); musicSrc: AudioBufferSourceNode | null = null; musicKey: "menu" | "buy" | "tense" | "fuse" | "" = ""; ambSrc: AudioBufferSourceNode[] = [];
  listener = { x: 0, y: 0, z: 0 }; private echo: Echo | null = null; /** every sound with a place, also while the speakers are off */ onHear: ((key: string, x: number, y: number, z: number, vol: number, walls: boolean) => void) | null = null; indoor = 0.3; room: Room = "out"; private roomT = 0;
  private set: Settings["sound"]; private live = 0;
  constructor(vol: Settings["vol"], set: Settings["sound"]) {
    this.set = set; const c = this.ctx = new AudioContext({ latencyHint: "interactive" }), bus = (to: AudioNode, v = 1) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, press = (th: number, ratio: number, knee: number, a: number, r: number) => { const d = c.createDynamicsCompressor(); d.threshold.value = th; d.ratio.value = ratio; d.knee.value = knee; d.attack.value = a; d.release.value = r; return d; };
    const lim = press(-4, 20, 2, 0.001, 0.12); lim.connect(c.destination); // nothing gets louder than this, however many shots fall at once
    this.post = bus(lim); this.even = press(-38, 5, 12, 0.004, 0.22); this.even.connect(this.post); this.master = c.createGain();
    const comp = press(-14, 4, 30, 0.003, 0.25); this.duck = bus(this.master); comp.connect(this.duck);
    this.sfx = bus(comp); this.key = bus(this.master); this.music = bus(this.master); this.amb = bus(this.duck); this.talk = bus(this.master);
    // four rooms: length of the tail, how fast it dies, brightness, first reflections (ms), volume
    this.verbIn = Object.fromEntries(([["out", 1.1, 3.4, 2600, [43, 71, 118, 190], 0.32], ["room", 0.55, 3, 5200, [7, 11, 17, 23, 31], 0.6], ["hall", 2.3, 2.6, 3800, [19, 31, 47, 66, 90], 0.62], ["pipe", 1.5, 2.2, 2200, [9, 18, 27, 36, 45, 54], 0.7]] as const).map(([k, sec, dec, cut, first, v]) => { const n = c.createConvolver(), g = c.createGain(); n.buffer = this.impulse(sec, dec, cut, first); g.gain.value = v; g.connect(n); n.connect(comp); return [k, g]; })) as Record<Room, GainNode>;
    c.createPanner().panningModel = "HRTF"; // the browser fetches its head model now, not at the first step of an enemy
    this.setVolumes(vol, set); this.build();
  }
  setVolumes(v: Settings["vol"], set: Settings["sound"] = this.set) {
    this.set = set; this.voice = v.voice; this.master.gain.value = v.master; this.sfx.gain.value = this.key.gain.value = v.sfx; this.music.gain.value = v.music * 0.5; this.amb.gain.value = v.amb * 0.6; this.talk.gain.value = v.voice;
    this.master.disconnect(); this.master.connect(set.even ? this.even : this.post); this.post.gain.value = set.even ? 1.9 : 1; if (this.musicGain && this.musicKey) this.musicGain.gain.setTargetAtTime(this.loud(this.musicKey), this.ctx.currentTime, 0.1);
  }
  resume() { if (this.ctx.state !== "running") void this.ctx.resume(); }
  private impulse(sec: number, decay: number, cut: number, first: readonly number[]) {
    const n = Math.floor(SR * sec), b = this.ctx.createBuffer(2, n, SR);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c), l = this.lp(cut); for (let i = 0; i < n; i++) d[i] = l(rn()) * Math.pow(1 - i / n, decay) * (i < 400 ? i / 400 : 1) * 0.5; first.forEach((ms, k) => { const i = Math.floor((ms + c * 1.7 * (k + 1)) * SR / 1000); if (i < n) d[i] += (k % 2 ? -0.7 : 0.9) / (1 + k * 0.6); }); }
    return b;
  }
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
    this.bufs.set("scope", (() => { const l = this.lp(5200); return this.make(0.16, (t) => (Math.sin(2 * Math.PI * (2100 + t * 5000) * t) * 0.16 + l(rn()) * 0.3) * Math.exp(-t / 0.03) + (t > 0.08 ? (Math.sin(2 * Math.PI * 3100 * t) * 0.22 + rn() * 0.2) * Math.exp(-(t - 0.08) / 0.012) : 0)); })());
    // pin and clip of a grenade, working at the resonator
    this.bufs.set("pin", this.make(0.24, (t) => Math.sin(2 * Math.PI * 3400 * t) * 0.35 * Math.exp(-t / 0.03) + (t > 0.09 ? (Math.sin(2 * Math.PI * 2500 * t) * 0.3 + rn() * 0.4) * Math.exp(-(t - 0.09) / 0.02) : 0)));
    this.bufs.set("arm", this.make(1, (t) => [0, 0.17, 0.31, 0.5, 0.72].reduce((a, q, i) => a + (t > q ? (Math.sin(2 * Math.PI * (900 + i * 140) * t) * 0.25 + rn() * 0.35) * Math.exp(-(t - q) / 0.022) : 0), 0)));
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

  setWorld(w: World) { if (this.echo?.w !== w) this.echo = new Echo(w); }
  /** Play a buffer, optionally at a place. `near`: decides duels, so it is always heard and other things step back a little. */
  play(key: string, opt: { x?: number; y?: number; z?: number; vol?: number; rate?: number; range?: number; verb?: number; bus?: GainNode; noOcclude?: boolean; near?: boolean } = {}) {
    const reach = opt.range ?? 80, y = opt.y ?? 1, z = opt.z ?? 0, flat = opt.x === undefined ? 0 : Math.hypot(opt.x - this.listener.x, z - this.listener.z); if (opt.x !== undefined && flat >= reach) return null;
    const way = opt.x === undefined ? null : opt.noOcclude || !this.echo ? { x: opt.x, y, z, d: Math.hypot(flat, y - this.listener.y), open: 1, gain: 1 } : this.echo.way(opt.x, y, z);
    if (way && this.onHear) this.onHear(key, opt.x!, y, z, (opt.vol ?? 1) * reachLevel(flat, reach) / level(flat), way.open < 1);
    const b = this.bufs.get(key); if (!b || this.ctx.state !== "running" || (this.live > 40 && !opt.near)) return null;
    const c = this.ctx, src = c.createBufferSource(); src.buffer = b; src.playbackRate.value = opt.rate ?? 1; const g = c.createGain(); let vol = opt.vol ?? 1; src.connect(g); let out: AudioNode = g;
    if (way) {
      vol *= Math.min(reachLevel(Math.max(flat, 0.1), reach) , reachLevel(Math.min(way.d, reach * 0.97), reach)) * way.gain; const up = Math.atan2(way.y - this.listener.y, Math.max(1, Math.hypot(way.x - this.listener.x, way.z - this.listener.z)));
      const add = (type: BiquadFilterType, f: number, gain = 0) => { const q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; q.gain.value = gain; out.connect(q); out = q; };
      if (way.open < 1) add("lowpass", 350 + 9000 * way.open ** 1.6); if (way.d > 30) add("lowpass", Math.max(1800, 14000 - way.d * 95)); // the air swallows the high notes
      const h = Math.max(-1, Math.min(1, ((opt.y ?? 1) - this.listener.y + (opt.y !== undefined ? 1 : 0)) / 4)); if (Math.abs(h) > 0.35) { add("highshelf", 4200, h * 8); add("lowshelf", 260, -h * 5); } // above: bright and thin, below: dull and heavy
      const p = c.createPanner(), k = this.set.dir; p.panningModel = this.set.phones ? "HRTF" : "equalpower"; p.distanceModel = "linear"; p.rolloffFactor = 0; p.positionX.value = way.x; p.positionY.value = this.listener.y + Math.tan(Math.max(-1.3, Math.min(1.3, up * 1.25))) * Math.max(1, Math.hypot(way.x - this.listener.x, way.z - this.listener.z)); p.positionZ.value = way.z;
      const sum = c.createGain(), a = c.createGain(); a.gain.value = k; out.connect(p); p.connect(a); a.connect(sum); if (k < 1) { const m = c.createGain(); m.gain.value = (1 - k) * 0.8; out.connect(m); m.connect(sum); } out = sum;
    }
    g.gain.value = vol; out.connect(opt.bus ?? (opt.near ? this.key : this.sfx)); if (opt.near && way && vol > 0.12) { const d = this.duck.gain, t = c.currentTime; d.cancelScheduledValues(t); d.setTargetAtTime(0.72, t, 0.015); d.setTargetAtTime(1, t + 0.16, 0.09); }
    const v = (opt.verb ?? 0.35) * (way ? 1 + (1 - way.open) * 0.8 : 1); if (v > 0) { const q = c.createGain(); q.gain.value = v; out.connect(q); q.connect(this.verbIn[this.room]); }
    this.live++; src.onended = () => { this.live--; src.disconnect(); out.disconnect(); }; src.start(); return src;
  }
  /** Builds one more missing gunshot; called now and then while nothing else is going on. */
  private rest: WeaponId[] = [];
  warm() { const id = this.rest.shift(); if (id) this.shotSound(id); else if (this.tunes.length) this.piece(this.tunes.shift()!); }
  private tunes: Piece[] = ["buy", "tense", "fuse", "win", "loss", "mvp", "start"];
  /** Two takes from close by, one from a distance; recorded ones are named `gun:`. */
  shot(w: WeaponId, x: number, y: number, z: number, mine: boolean, silent = true) {
    const quiet = !!WEAPONS[w]?.silent && silent; if (w === "moewe" && !silent) w = "krabbe"; else if (w === "lotse_s" && !silent) w = "lotse"; // silencer off
    if (!this.bufs.has(`gun:${w}:0`) && !this.bufs.has(`shot:${w}:0`)) this.shotSound(w);
    const d = Math.hypot(x - this.listener.x, z - this.listener.z), far = d > 26 && !mine, rec = this.bufs.has(`gun:${w}:0`), key = rec ? `gun:${w}:${far ? 2 : Math.random() < 0.5 ? 0 : 1}` : `shot:${w}:${far ? 1 : 0}`, rate = 0.97 + Math.random() * 0.06, reach = w === "zitterrochen" ? HEAR.shock : quiet ? HEAR.shotQuiet : HEAR.shot;
    this.play(key, mine ? { vol: 0.85, rate, verb: 0.3 } : { x, y, z, vol: far ? 3.4 : 1.9, range: reach, rate, verb: far ? 0.5 : 0.35 });
  }
  private foot = new Map<number, number>();
  /** Left and right foot in turn; `pace` 0 … 1 = how fast. */
  step(mat: string, x: number, y: number, z: number, mine: boolean, enemy: boolean, who = 0, pace = 1, ladder = false) {
    const n = ((this.foot.get(who) ?? 0) + 1) % 6; this.foot.set(who, n); if (mat === "brick" || mat === "plaster" || mat === "glass") mat = "concrete"; const k = this.bufs.has(`foot:${mat}:${n}`) ? `foot:${mat}:${n}` : `step:${{ sand: "water", snow: "water" }[mat] ?? mat}:${n % 4}`, rate = (0.94 + pace * 0.08) * (0.97 + Math.random() * 0.06);
    if (mine) this.play(k, { vol: 0.22 + pace * 0.12, rate, verb: 0.12 }); else this.play(k, { x, y, z, vol: enemy ? 2.4 : 1.2, range: ladder ? HEAR.ladder : mat === "water" ? HEAR.water : HEAR.step, rate, verb: 0.2, near: enemy });
  }
  nade(kind: GrenadeId, x: number, y: number, z: number) { this.play(`pop:${kind}`, { x, y, z, vol: kind === "spreng" ? 2.2 : 1.2, range: HEAR.shot, verb: 0.6 }); }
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
  private pack = 0; private musicGain: GainNode | null = null;
  setPack(n: number) { if (n === this.pack || n < 0 || n > PACKS.length) return; this.pack = n; this.tunes = ["buy", "tense", "fuse", "win", "loss", "mvp", "start"]; const k = this.musicKey; if (k) { this.playMusic(""); this.playMusic(k); } }
  private piece(key: Piece) { if (!this.pack && this.bufs.has(`music:${key}`)) return `music:${key}`; const k = `music:${key}:${this.pack}`; if (!this.bufs.has(k)) { const d = tune(this.pack, key, 24000), b = this.ctx.createBuffer(1, d.length, 24000); b.copyToChannel(d as Float32Array<ArrayBuffer>, 0); this.bufs.set(k, b); } return k; }
  private loud(k: Piece) { const m = this.set.music; return k === "menu" ? 0.55 * m.menu : k === "buy" ? 0.4 * m.buy : k === "tense" ? 0.7 * m.tense : k === "fuse" ? 0.55 * m.fuse : k === "start" ? 0.7 * m.buy : k === "mvp" ? 0.75 * m.mvp : 0.7 * m.end; }
  playMusic(key: "menu" | "buy" | "tense" | "fuse" | "") {
    if (this.musicKey === key) return; this.musicKey = key; const t = this.ctx.currentTime;
    if (this.musicSrc && this.musicGain) { this.musicGain.gain.setTargetAtTime(0, t, 0.12); try { this.musicSrc.stop(t + 0.6); } catch { /* ignore */ } this.musicSrc = this.musicGain = null; }
    if (!key || this.loud(key) < 0.01) return;
    const s = this.ctx.createBufferSource(); s.buffer = this.bufs.get(this.piece(key))!; s.loop = true; const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(this.loud(key), t + (key === "tense" ? 0.4 : 1)); s.connect(g); g.connect(this.music); s.start(); this.musicSrc = s; this.musicGain = g;
  }
  sting(key: "start" | "win" | "loss" | "mvp") { this.play(this.piece(key), { bus: this.music, vol: this.loud(key), verb: 0 }); }
  setListener(x: number, y: number, z: number, yaw: number) {
    this.listener = { x, y, z }; if (this.echo) { this.echo.listen(x, y, z); if (this.ctx.currentTime > this.roomT) { this.roomT = this.ctx.currentTime + 0.3; this.room = this.echo.room(); this.indoor = this.room === "out" ? 0.25 : 0.7; } } const l = this.ctx.listener, t = this.ctx.currentTime;
    if (l.positionX) { l.positionX.setTargetAtTime(x, t, 0.01); l.positionY.setTargetAtTime(y, t, 0.01); l.positionZ.setTargetAtTime(z, t, 0.01); l.forwardX.setTargetAtTime(-Math.sin(yaw), t, 0.01); l.forwardY.setTargetAtTime(0, t, 0.01); l.forwardZ.setTargetAtTime(-Math.cos(yaw), t, 0.01); l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; }
  }
  // ---------- radio ----------
  private packs = new Map<string, { b: AudioBuffer; at: Record<string, [number, number]> }>(); private asked = new Set<string>(); private saying: { end: number; src: AudioBufferSourceNode[] } = { end: 0, src: [] };
  /** Fetches the two voices of a language with the names of the places of this map. */
  loadVoices(lang: Tongue, map: MapId) {
    for (const v of VOICES[lang]) { const id = `${v}-${map}`; if (this.asked.has(id)) continue; this.asked.add(id);
      void fetch(asset(`voice/${v}.json`)).then((r) => r.json()).then(async (index: Record<string, Record<string, [number, number]>>) => { for (const p of ["base", map]) if (index[p] && !this.packs.has(`${v}-${p}`)) { const b = await this.ctx.decodeAudioData(await (await fetch(asset(`voice/${v}-${p}.mp3`))).arrayBuffer()); this.packs.set(`${v}-${p}`, { b, at: index[p] }); } }).catch(() => { this.asked.delete(id); }); }
  }
  /** A message in the fixed voice of the team: click, the pieces one after another, click. While somebody speaks, only urgent things come through. */
  say(text: string, lang: Tongue, squad: 0 | 1, who: number, map: MapId): string[] | null {
    const t = this.ctx.currentTime, v = VOICES[lang][squad], from = [this.packs.get(`${v}-base`), this.packs.get(`${v}-${map}`)], find = (k: string) => from.find((p) => p && Object.hasOwn(p.at, k)); if (!from[0] || this.voice < 0.02 || this.ctx.state !== "running" || t < this.saying.end) return null;
    const l = cut(text, (k) => !!find(k), lang); if (!l) return null; const rate = 0.96 + (who * 7 % 5) * 0.022, src: AudioBufferSourceNode[] = []; let at = t + 0.07; this.play("squelch", { vol: 0.35, bus: this.talk, verb: 0 });
    for (const k of l) { const p = find(k)!, [a, d] = p.at[k], s = this.ctx.createBufferSource(); s.buffer = p.b; s.playbackRate.value = rate; s.connect(this.talk); s.start(at, a, d); src.push(s); at += d / rate + 0.03; }
    this.saying = { end: at, src }; const e = this.ctx.createBufferSource(), g = this.ctx.createGain(); e.buffer = this.bufs.get("squelch")!; e.playbackRate.value = 0.85; g.gain.value = 0.25; e.connect(g); g.connect(this.talk); e.start(at); src.push(e); return l;
  }
  hush() { for (const s of this.saying.src) try { s.stop(); } catch { /* over */ } this.saying = { end: 0, src: [] }; }
  // ---------- recordings ----------
  /** Replaces the stand-ins by the recordings, the weapons of the match first. */
  async loadSounds() {
    if (this.asked.has("snd")) return; this.asked.add("snd");
    try { const index = await (await fetch(asset("snd/index.json"))).json() as Record<string, Record<string, [number, number]>>; for (const [file, at] of Object.entries(index)) { const b = await this.ctx.decodeAudioData(await (await fetch(asset(`snd/${file}.mp3`))).arrayBuffer()), d = b.getChannelData(0), first = Math.min(...Object.values(at).map((v) => v[0])); let lead = d.findIndex((v) => Math.abs(v) > 0.02) / b.sampleRate - first; if (lead < 0.004 || lead > 0.08) lead = 0; // some browsers leave the start-up gap of the MP3 in
      for (const [k, [a0, n]] of Object.entries(at)) { const a = a0 + lead; const o = this.ctx.createBuffer(1, Math.ceil(n * b.sampleRate), b.sampleRate); o.copyToChannel(d.subarray(Math.floor(a * b.sampleRate), Math.floor(a * b.sampleRate) + o.length), 0); this.bufs.set(k, o); if (k.startsWith("gun:")) { const w = k.split(":")[1]; this.rest = this.rest.filter((x) => x !== w); this.bufs.delete(`shot:${w}:0`); this.bufs.delete(`shot:${w}:1`); } } } } catch { this.asked.delete("snd"); }
  }
  close() { this.hush(); this.stopAmbience(); void this.ctx.close().catch(() => {}); }
}
