// Music packs, written as numbers and played by small synthesised instruments. No recordings, no known melodies.
// Every pack has the same eight pieces: menu loop, buy phase, start of a round, the last ten seconds, resonator planted, won, lost, best person.
export type Piece = "menu" | "buy" | "start" | "tense" | "fuse" | "win" | "loss" | "mvp";
interface Pack {
  bpm: number; root: number; /** chords, one per bar, as steps above the root */ chords: number[][]; /** sixteenth notes of one bar: index into the chord (+10 = an octave higher), -1 = silence */ lead: number[]; bass: number[];
  voice: Voice; pad: number; low: Voice; kick: number[]; snare: number[]; hat: number[]; drum: number; bright: number; swing?: number;
}
type Voice = "sine" | "saw" | "square" | "pluck" | "bell" | "choir" | "box" | "steel";
const X = (s: string) => [...s].map((c, i) => (c === "x" ? i : -1)).filter((i) => i >= 0);
const L = (s: string) => s.split(" ").map((c) => (c === "." ? -1 : Number(c)));
/** Numbers 1 … 6; pack 0 is the first music of the game in audio.ts. */
export const PACKS: Pack[] = [
  // sea fog: slow, wide, single bells
  { bpm: 62, root: 146.83, chords: [[0, 7, 14, 15], [-4, 3, 10, 14], [-7, 5, 8, 12], [-5, 2, 7, 14]], lead: L("0 . . . . . 12 . . . 13 . . . . ."), bass: L("0 . . . . . . . . . . . . . . ."), voice: "bell", pad: 0.9, low: "sine", kick: [], snare: [], hat: [], drum: 0, bright: 900 },
  // steam hammer: heavy strokes on iron
  { bpm: 104, root: 82.41, chords: [[0, 3, 7], [0, 3, 7], [-2, 3, 5], [1, 5, 8]], lead: L("0 . 0 . 11 . 0 . 2 . 0 12 . 0 11 ."), bass: L("0 . 0 0 . 0 . 0 0 . 0 0 . 0 1 ."), voice: "steel", pad: 0.25, low: "saw", kick: X("x...x...x...x.x."), snare: X("....x.......x..x"), hat: X("..x...x...x...x."), drum: 1, bright: 1500 },
  // shanty choir: voices in a rolling rhythm, stamping feet
  { bpm: 96, root: 110, chords: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], lead: L("0 . . 1 2 . . 1 0 . . 2 1 . . ."), bass: L("0 . . . 2 . . . 0 . . . 2 . . ."), voice: "choir", pad: 0.3, low: "sine", kick: X("x.......x......."), snare: X("....x.......x..."), hat: [], drum: 0.7, bright: 2200, swing: 0.3 },
  // neon quay: soft square waves, straight pulse
  { bpm: 118, root: 98, chords: [[0, 3, 7, 10], [-4, 3, 8, 12], [-9, 3, 6, 10], [-2, 2, 5, 10]], lead: L("0 11 2 12 0 11 3 12 0 11 2 12 13 11 2 11"), bass: L("0 . 0 . 0 . 0 . 0 . 0 . 0 . 0 0"), voice: "square", pad: 0.5, low: "saw", kick: X("x...x...x...x..."), snare: X("....x.......x..."), hat: X("..x...x...x...xx"), drum: 0.8, bright: 2600 },
  // hurricane: fast and driving
  { bpm: 146, root: 73.42, chords: [[0, 7, 12, 15], [-2, 5, 10, 14], [-4, 3, 8, 12], [-5, 2, 7, 11]], lead: L("10 11 12 13 12 11 10 11 12 13 12 11 13 12 11 10"), bass: L("0 0 0 . 0 0 0 . 0 0 0 . 0 0 1 1"), voice: "saw", pad: 0.35, low: "saw", kick: X("x..x..x.x..x..x."), snare: X("....x.......x.xx"), hat: X("x.x.x.x.x.x.x.x."), drum: 1, bright: 3000 },
  // music box: tiny and a little crooked
  { bpm: 84, root: 261.63, chords: [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]], lead: L("0 . 2 . 13 . 2 . 1 . 3 . 12 . 1 ."), bass: L("0 . . . . . . . 2 . . . . . . ."), voice: "box", pad: 0, low: "box", kick: [], snare: [], hat: [], drum: 0, bright: 5200, swing: 0.12 },
];
/** The first music of the game, for the pieces audio.ts does not write itself. */
const FIRST: Pack = { bpm: 92, root: 110, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-5, -2, 2]], lead: L("0 . 2 . 11 . 2 . 0 . 2 . 12 . 1 ."), bass: L("0 . . . 0 . . . 0 . . . 0 . 0 ."), voice: "pluck", pad: 0.6, low: "sine", kick: X("x.......x......."), snare: X("....x.......x..."), hat: X("..x...x...x...x."), drum: 0.5, bright: 2400 };
const T = Math.PI * 2, fr = (root: number, st: number) => root * Math.pow(2, st / 12);
/** One note as a function of its age `a` and length `len`. */
function tone(v: Voice, f: number, a: number, len: number): number {
  if (a < 0) return 0; const rel = a > len ? Math.exp(-(a - len) / 0.05) : 1, saw = (p: number) => 2 * (p - Math.floor(p)) - 1;
  switch (v) {
    case "sine": return Math.sin(T * f * a) * Math.min(1, a / 0.01) * Math.exp(-a / 1.4) * rel;
    case "saw": return (saw(f * a) * 0.5 + saw(f * 1.006 * a) * 0.5) * Math.min(1, a / 0.006) * Math.exp(-a / 0.35) * rel * 0.7;
    case "square": return (Math.sin(T * f * a) + Math.sin(T * 3 * f * a) / 3 + Math.sin(T * 5 * f * a) / 5) * Math.min(1, a / 0.004) * Math.exp(-a / 0.18) * 0.6;
    case "pluck": return Math.sin(T * f * a + Math.sin(T * f * 2 * a) * Math.exp(-a / 0.06)) * Math.exp(-a / 0.3);
    case "bell": return (Math.sin(T * f * a) + 0.5 * Math.sin(T * f * 2.76 * a) * Math.exp(-a / 0.5) + 0.25 * Math.sin(T * f * 5.4 * a) * Math.exp(-a / 0.2)) * Math.min(1, a / 0.003) * Math.exp(-a / 1.7) * 0.5;
    case "choir": { const vib = f * (1 + 0.006 * Math.sin(T * 5.2 * a)), e = Math.min(1, a / 0.07) * rel; let s = 0; for (let h = 1; h < 7; h++) s += Math.sin(T * vib * h * a + h) * Math.exp(-Math.pow((f * h - 620) / 420, 2)) + Math.sin(T * vib * 1.004 * h * a) * 0.5 / h; return s * e * 0.4; }
    case "box": return (Math.sin(T * f * 2 * a) + 0.4 * Math.sin(T * f * 6.27 * a) * Math.exp(-a / 0.08)) * Math.exp(-a / 0.55) * 0.5;
    case "steel": return (Math.sin(T * f * 2 * a) + 0.7 * Math.sin(T * f * 5.43 * a) + 0.5 * Math.sin(T * f * 8.9 * a)) * Math.exp(-a / 0.16) * 0.4;
  }
}
/** Samples of one piece; the loops ("menu", "tense") end exactly where they begin. */
export function tune(n: number, piece: Piece, SR = 24000): Float32Array {
  const p = n ? PACKS[n - 1] : FIRST, beat = 60 / p.bpm, s16 = beat / 4, bar = beat * 4; let seed = 7 + n * 31; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
  const len = piece === "menu" ? bar * 8 : piece === "buy" ? bar * 4 : piece === "tense" ? bar : piece === "fuse" ? bar * 2 : piece === "mvp" ? 4.6 : piece === "start" ? 2.4 : 3.4, N = Math.round(len * SR), out = new Float32Array(N), loop = piece === "menu" || piece === "tense" || piece === "buy" || piece === "fuse";
  const put = (at: number, dur: number, vol: number, f: (a: number) => number) => { const i0 = Math.round(at * SR), m = Math.round(dur * SR); for (let i = 0; i < m; i++) { let k = i0 + i; if (k >= N) { if (!loop) break; k %= N; } out[k] += f(i / SR) * vol; } };
  const sh = (i: number) => (i % 2 ? (p.swing ?? 0) * s16 : 0), pick = (c: number[], i: number) => c[(i % 10) % c.length] + (i >= 10 ? 12 : 0);
  const kick = (at: number, v = 1) => put(at, 0.28, 0.75 * v, (a) => Math.sin(T * (46 * a + 26 * (1 - Math.exp(-a / 0.03)))) * Math.exp(-a / 0.09)), snare = (at: number, v = 1) => put(at, 0.2, 0.3 * v, (a) => (rnd() * 0.8 + Math.sin(T * 190 * a) * 0.5) * Math.exp(-a / 0.05)), hat = (at: number, v = 1) => put(at, 0.05, 0.11 * v, (a) => rnd() * Math.exp(-a / 0.012));
  const chord = (c: number[], at: number, dur: number, vol: number, up = 0) => { for (const st of c) for (const d of [0.996, 1.004]) { const f = fr(p.root * 2, st + up) * d; put(at, dur + 0.4, vol * 0.09, (a) => (2 * ((f * a) % 1) - 1) * Math.min(1, a / 0.35) * Math.min(1, Math.max(0, (dur + 0.4 - a) / 0.5))); } };
  if (piece === "menu") for (let b = 0; b < 8; b++) {
    const c = p.chords[b % p.chords.length], at = b * bar, full = b >= 2; if (p.pad) chord(c, at, bar, p.pad);
    for (let i = 0; i < 16; i++) { const t = at + i * s16 + sh(i); if (p.lead[i] >= 0 && (b % 4 !== 3 || i < 12)) put(t, p.voice === "bell" ? 3 : 0.9, 0.2, (a) => tone(p.voice, fr(p.root * 4, pick(c, p.lead[i])) / (p.voice === "box" ? 2 : 1), a, s16 * 1.7)); if (p.bass[i] >= 0) put(t, 1, 0.3, (a) => tone(p.low, fr(p.root, pick(c, p.bass[i])) * (p.low === "box" ? 1 : 0.5 * (p.root < 90 ? 2 : 1)), a, s16 * 1.5)); if (p.drum && full) { if (p.kick.includes(i)) kick(t, p.drum); if (p.snare.includes(i)) snare(t, p.drum); if (p.hat.includes(i)) hat(t, p.drum); } }
  }
  else if (piece === "tense") for (let i = 0; i < 16; i++) { const t = i * s16; if (i % 4 === 0) { kick(t, 1); kick(t + s16 * 1.3, 0.5); } if (i % 2 === 0) hat(t, 0.8); put(t, 0.3, 0.09, (a) => tone(p.voice, fr(p.root * 4, p.chords[0][i % 2] + (i >= 12 ? 1 : 0)), a, s16)); }
  else if (piece === "buy") for (let b = 0; b < 4; b++) { const c = p.chords[b % p.chords.length], at = b * bar; chord(c, at, bar, 0.5 + p.pad * 0.4); for (let i = 0; i < 16; i++) { const t = at + i * s16 + sh(i); if (p.bass[i] >= 0 && i % 4 === 0) put(t, 1, 0.26, (a) => tone(p.low, fr(p.root, pick(c, p.bass[i])) * (p.low === "box" ? 1 : p.root < 90 ? 1 : 0.5), a, s16 * 2.5)); if (p.lead[i] >= 0 && i % 8 === 0) put(t, 1.6, 0.13, (a) => tone(p.voice, fr(p.root * 2, pick(c, p.lead[i])), a, s16 * 3)); if (i % 4 === 2) hat(t, 0.6); } }
  else if (piece === "fuse") for (let i = 0; i < 32; i++) { const t = i * s16, c = p.chords[i < 16 ? 0 : 1 % p.chords.length]; if (i % 4 === 0) kick(t, 0.9); if (i % 8 === 4) snare(t, 0.5); if (i % 2) hat(t, 0.7); put(t, 0.4, 0.2, (a) => tone(p.low, fr(p.root, c[0]) * (p.root < 90 ? 1 : 0.5), a, s16 * 0.8)); if (i % 3 === 0) put(t, 0.5, 0.12, (a) => tone(p.voice, fr(p.root * 4, c[(i / 3) % c.length]), a, s16 * 1.2)); }
  else if (piece === "mvp") { const c = p.chords[0], up = c.map((s) => (s % 12 === 3 ? s + 1 : s)), seq = [0, 1, 2, 1, 2, 3]; chord(up, 0, 1.4, 1.2); seq.forEach((k, i) => put(i * beat * 0.5, 1.4, 0.24, (a) => tone(p.voice, fr(p.root * 4, pick(up, k % up.length + (k >= up.length ? 10 : 0))), a, beat * 0.5))); const e = seq.length * beat * 0.5; chord(up, e, 1.6, 1.8, 0); put(e, 2.4, 0.28, (a) => tone(p.voice, fr(p.root * 8, 0), a, 1.2)); if (p.drum) { kick(0); snare(beat); kick(beat * 2); snare(e - beat * 0.5, 0.7); kick(e, 1.2); } }
  else if (piece === "start") { const c = p.chords[0]; chord(c, 0, 1.5, 2.2); c.forEach((st, i) => put(i * 0.11, 2, 0.24, (a) => tone(p.voice, fr(p.root * 4, st), a, 0.5))); if (p.drum) { kick(0); kick(0.33); snare(0.44); } }
  else { const up = piece === "win", c = p.chords[0], major = c.map((s) => (up && s % 12 === 3 ? s + 1 : s)), order = up ? major : [...c].reverse(), step = up ? 0.16 : 0.3; order.forEach((st, i) => put(i * step, 2.6, 0.26, (a) => tone(p.voice, fr(p.root * (up ? 4 : 2), st), a, up ? 0.5 : 0.8))); if (up) put(order.length * step, 2.4, 0.3, (a) => tone(p.voice, fr(p.root * 8, 0), a, 0.9)); chord(up ? major : c, order.length * step, up ? 1.6 : 1.3, up ? 2 : 1.4, up ? 0 : -5); if (p.drum && up) { kick(0); snare(step * 2); kick(order.length * step); } }
  const cut = piece === "loss" ? p.bright * 0.45 : p.bright, k = 1 - Math.exp(-T * cut / SR); let y = 0; if (loop) for (let i = Math.max(0, N - 2000); i < N; i++) y += k * (out[i] - y); // the filter starts where the loop left it
  let peak = 0; for (let i = 0; i < N; i++) { y += k * (out[i] - y); out[i] = y * 0.8 + out[i] * 0.2; peak = Math.max(peak, Math.abs(out[i])); } for (let i = 0; i < N; i++) out[i] *= 0.62 / (peak || 1); if (!loop) for (let i = 0; i < 400; i++) out[N - 1 - i] *= i / 400; return out;
}
