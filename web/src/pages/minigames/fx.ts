// Sound effects and confetti for the mini games (3.80). The sounds are synthesised with the Web Audio API –
// no files, nothing loaded from the internet. They can be switched off (stored on this device).
import { readJson, writeJson } from "../../lib/rpc";

export type Sfx = "tap" | "place" | "drop" | "flip" | "hit" | "miss" | "sunk" | "win" | "lose" | "draw" | "eat" | "merge" | "boom" | "right" | "wrong" | "wall" | "goal" | "tick";
const KEY = "pgl.mg.sound";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const listeners = new Set<(on: boolean) => void>();

export const soundOn = () => readJson<boolean>(KEY) ?? true;
export function setSoundOn(on: boolean) { writeJson(KEY, on); listeners.forEach((l) => l(on)); }
export function onSoundChange(l: (on: boolean) => void) { listeners.add(l); return () => { listeners.delete(l); }; }

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !soundOn()) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.22; master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch { return null; }
}
function tone(freq: number, dur: number, { type = "sine", at = 0, vol = 1, slide = 0 }: { type?: OscillatorType; at?: number; vol?: number; slide?: number } = {}) {
  const a = audio(); if (!a || !master) return;
  const t0 = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur: number, { at = 0, vol = 0.6, hp = 600 }: { at?: number; vol?: number; hp?: number } = {}) {
  const a = audio(); if (!a || !master) return;
  const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "highpass"; f.frequency.value = hp; g.gain.value = vol;
  src.buffer = buf; src.connect(f); f.connect(g); g.connect(master); src.start(a.currentTime + at);
}
/** A single musical note (used by Merkmuster). */
export function note(freq: number, dur = 0.35, vol = 0.9) { tone(freq, dur, { type: "triangle", vol }); tone(freq * 2, dur * 0.6, { type: "sine", vol: vol * 0.25 }); }
let lastTick = 0;
export function sfx(name: Sfx) {
  if (!soundOn()) return;
  switch (name) {
    case "tap": tone(660, 0.05, { type: "triangle", vol: 0.5 }); break;
    case "place": tone(520, 0.09, { type: "triangle" }); tone(780, 0.07, { type: "sine", at: 0.03, vol: 0.5 }); break;
    case "drop": tone(300, 0.14, { type: "sine", slide: 0.6 }); noise(0.05, { at: 0.1, vol: 0.25, hp: 1500 }); break;
    case "flip": tone(880, 0.06, { type: "square", vol: 0.25 }); tone(1180, 0.06, { type: "square", at: 0.04, vol: 0.2 }); break;
    case "hit": noise(0.25, { vol: 0.7, hp: 300 }); tone(140, 0.3, { type: "sawtooth", slide: 0.5, vol: 0.5 }); break;
    case "miss": tone(900, 0.18, { type: "sine", slide: 0.4, vol: 0.35 }); noise(0.12, { vol: 0.15, hp: 3000 }); break;
    case "sunk": noise(0.5, { vol: 0.8, hp: 150 }); tone(110, 0.6, { type: "sawtooth", slide: 0.4, vol: 0.6 }); break;
    case "win": [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.22, { type: "triangle", at: k * 0.09 })); break;
    case "lose": [392, 330, 262].forEach((f, k) => tone(f, 0.26, { type: "sine", at: k * 0.13, vol: 0.7 })); break;
    case "draw": tone(440, 0.18, { type: "triangle" }); tone(440, 0.18, { type: "triangle", at: 0.16 }); break;
    case "eat": tone(740, 0.07, { type: "square", vol: 0.25 }); tone(990, 0.08, { type: "square", at: 0.05, vol: 0.2 }); break;
    case "merge": tone(420, 0.1, { type: "triangle", slide: 1.6, vol: 0.6 }); break;
    case "boom": noise(0.7, { vol: 1, hp: 80 }); tone(90, 0.7, { type: "sawtooth", slide: 0.3 }); break;
    case "right": tone(784, 0.1, { type: "triangle" }); tone(1175, 0.16, { type: "triangle", at: 0.08 }); break;
    case "wrong": tone(220, 0.22, { type: "square", vol: 0.3, slide: 0.8 }); break;
    case "wall": tone(250, 0.05, { type: "triangle", vol: 0.4 }); break;
    case "goal": [660, 880, 1320].forEach((f, k) => tone(f, 0.16, { type: "square", at: k * 0.07, vol: 0.3 })); break;
    case "tick": { const n = performance.now(); if (n - lastTick < 40) return; lastTick = n; tone(1200, 0.025, { type: "sine", vol: 0.3 }); break; }
  }
}

/** A burst of confetti across the screen (skipped when reduced motion is on). */
export function confetti(colors: string[] = ["#a78bfa", "#38bdf8", "#34d399", "#fbbf24", "#f472b6", "#f43f5e"]) {
  if (typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce") return;
  const cv = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.className = "mg-confetti"; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  cv.setAttribute("aria-hidden", "true"); (document.fullscreenElement ?? document.body).appendChild(cv);
  const c = cv.getContext("2d"); if (!c) { cv.remove(); return; }
  c.scale(dpr, dpr);
  const parts = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * innerWidth * 0.3, y: innerHeight * 0.55,
    vx: (Math.random() - 0.5) * 900, vy: -500 - Math.random() * 700, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 12,
    w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, col: colors[Math.floor(Math.random() * colors.length)],
  }));
  let last = performance.now(); const end = last + 2200;
  const frame = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000); last = now;
    c.clearRect(0, 0, innerWidth, innerHeight);
    const fade = Math.max(0, Math.min(1, (end - now) / 600));
    for (const p of parts) {
      p.vy += 1400 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      c.save(); c.globalAlpha = fade; c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7))); c.restore();
    }
    if (now < end) requestAnimationFrame(frame); else cv.remove();
  };
  requestAnimationFrame(frame);
}

let brilliantAudio: HTMLAudioElement | null = null;
/** The scream for a brilliant move (3.100.1). */
export function brilliantSound() {
  if (!soundOn() || typeof Audio === "undefined") return;
  try {
    brilliantAudio ??= new Audio(`${import.meta.env.BASE_URL}sounds/brilliant.mp3`);
    brilliantAudio.currentTime = 0; brilliantAudio.volume = 0.9;
    void brilliantAudio.play().catch(() => { /* blocked until the first tap – harmless */ });
  } catch { /* no audio */ }
}

let queenAudio: HTMLAudioElement | null = null;
/** "Sack the queen" – plays when the queen is sacrificed and the move holds up (3.100.1); cut after 6 s. */
export function queenSacSound() {
  if (!soundOn() || typeof Audio === "undefined") return;
  try {
    queenAudio ??= new Audio(`${import.meta.env.BASE_URL}sounds/sack-the-queen.mp3`);
    const a = queenAudio; a.currentTime = 0; a.volume = 0.9;
    void a.play().catch(() => { /* blocked until the first tap */ });
    window.setTimeout(() => { if (a.currentTime > 5.8) a.pause(); }, 6000);
  } catch { /* no audio */ }
}

const clip: Record<string, HTMLAudioElement> = {};
/** A short clip from /sounds (checkmate: "all I do is win" for the winner, the loser tune for the loser). */
export function clipSound(name: "loser-tune" | "all-i-do-is-win") {
  if (!soundOn() || typeof Audio === "undefined") return;
  try {
    const a = (clip[name] ??= new Audio(`${import.meta.env.BASE_URL}sounds/${name}.mp3`));
    a.currentTime = 0; a.volume = 0.9; void a.play().catch(() => { /* blocked until the first tap */ });
  } catch { /* no audio */ }
}

/** Load all clips once up front, so they start the instant they are needed (3.100.2). */
export function preloadSounds() {
  if (typeof Audio === "undefined") return;
  try {
    const mk = (f: string) => { const a = new Audio(`${import.meta.env.BASE_URL}sounds/${f}.mp3`); a.preload = "auto"; a.load(); return a; };
    brilliantAudio ??= mk("brilliant"); queenAudio ??= mk("sack-the-queen");
    (["loser-tune", "all-i-do-is-win"] as const).forEach((n) => { clip[n] ??= mk(n); });
  } catch { /* no audio */ }
}
