// What machines sound like: every kind has its material, its own beat, and noises for starting, stopping and being stuck.
import { buildingModel } from "../render/models";
export type Stuff = "keramik" | "messing" | "holz" | "tuch" | "wasser" | "glas" | "eisen" | "dampf";
/** [running loop, material of the beat, pitch, second material] */
export const MACHINE: Record<string, [string, Stuff, number, Stuff?]> = {
  bohr1: ["bohr", "messing", 196, "eisen"], bohr2: ["bohr", "messing", 165, "eisen"], bohr3: ["bohr", "messing", 131, "eisen"], solepumpe: ["pumpe", "wasser", 260, "messing"], oelheber: ["pumpe", "holz", 150, "wasser"], gashaube: ["pumpe", "dampf", 700, "messing"],
  ofen: ["ofen", "keramik", 420, "dampf"], presse: ["presse", "eisen", 150, "keramik"], mischer: ["mischer", "wasser", 220, "holz"], montage: ["montage", "holz", 330, "messing"], feinwerk: ["feinwerk", "messing", 880, "glas"], destille: ["destille", "glas", 660, "wasser"], reaktion: ["reaktion", "wasser", 170, "keramik"], leuchtkammer: ["leuchtkammer", "glas", 990, "keramik"],
  handkurbel: ["montage", "holz", 260], torfkessel: ["kessel", "dampf", 420, "eisen"], oelturbine: ["kessel", "messing", 240, "dampf"], glutschacht: ["kessel", "dampf", 300, "keramik"], windsegel: ["segel", "tuch", 260, "holz"], tidenrad: ["rad", "holz", 140, "wasser"], algengarten: ["pumpe", "wasser", 320], rohrpumpe: ["pumpe", "wasser", 280, "messing"], schoepfwerk: ["pumpe", "wasser", 150, "holz"],
};
export interface Hit { at: number; vol: number }
const known = new Map<string, Hit[]>();
/** when in its cycle something arrives, read off the moving parts of the model itself: so the ear follows the eye */
export function hitsOf(def: string): Hit[] {
  let l = known.get(def); if (l) return l; l = []; const all: Hit[] = []; try { for (const p of buildingModel(def, 0, false).parts) if (p.t >= 6 && p.amp) { const v = Math.min(1, 0.45 + Math.abs(p.amp) * (p.t === 7 ? 0.2 : 0.5)); for (const [at, vol] of [[p.speed + (p.ease ?? 0.1), v], [(p.off ?? 1) + (p.back ?? 0.1), v * 0.55]]) if (at >= 0 && at < 1) all.push({ at, vol }); /* outside the cycle: out from the start or never back */ } } catch { /* a building without a model stays quiet */ }
  all.sort((a, b) => b.vol - a.vol); for (const h of all) if (l.length < 3 && !l.some((o) => Math.min(Math.abs(o.at - h.at), 1 - Math.abs(o.at - h.at)) < 0.14)) l.push(h); l.sort((a, b) => a.at - b.at); if (!l.length && MACHINE[def]) l = [{ at: 0.5, vol: 0.7 }]; known.set(def, l); return l;
}
/** the hit passed between two pictures, or none */
export function passed(l: Hit[], from: number, to: number): Hit | null { if (from === to) return null; for (const h of l) if (from < to ? h.at > from && h.at <= to : (h.at > from || h.at <= to) && from - to > 0.35) return h; return null; }
type Ctx = BaseAudioContext;
export interface Tools { osc: (o: Ctx, out: AudioNode, type: OscillatorType, f0: number, f1: number, t: number, len: number, g: number, at?: number) => void; hiss: (o: Ctx, out: AudioNode, type: BiquadFilterType, f0: number, f1: number, q: number, t: number, len: number, g: number, at?: number) => void }
/** partials of struck things: [ratio, loudness, seconds] */
const MODES: Partial<Record<Stuff, [number, number, number][]>> = { keramik: [[1, 0.4, 0.14], [2.71, 0.26, 0.08], [5.15, 0.14, 0.04]], messing: [[1, 0.34, 0.6], [2.76, 0.18, 0.4], [5.4, 0.1, 0.22], [8.93, 0.05, 0.1]], holz: [[1, 0.55, 0.09], [2.42, 0.25, 0.05], [4.2, 0.1, 0.03]], glas: [[1, 0.24, 0.7], [2.32, 0.12, 0.45], [4.25, 0.06, 0.2]], eisen: [[1, 0.42, 0.2], [1.59, 0.26, 0.16], [2.92, 0.16, 0.1], [4.6, 0.09, 0.07]] };
/** v: 0 to 2, three ways the same blow can fall */
export function strike(k: Tools, o: Ctx, d: AudioNode, m: Stuff, f: number, v: number, t = 0, g = 1) {
  const p = f * [1, 0.965, 1.045][v]; const l = MODES[m]; if (l) { l.forEach(([r, a, s], i) => k.osc(o, d, "sine", p * r * (1 + (i ? (v - 1) * 0.006 : 0)), p * r * 0.995, t, s * (1 + v * 0.12), a * g * (i === 1 ? 0.8 + v * 0.2 : 1), 0.002)); k.hiss(o, d, "bandpass", m === "holz" ? 900 : m === "eisen" ? 1400 : 3200, 700, 1.4, t, m === "eisen" ? 0.06 : 0.03, 0.5 * g); if (m === "eisen") k.osc(o, d, "sine", 95, 48, t, 0.16, 0.6 * g); }
  else if (m === "tuch") { k.hiss(o, d, "bandpass", 420 + v * 90, 1500, 0.7, t, 0.34 + v * 0.05, 0.55 * g, 0.1); k.hiss(o, d, "lowpass", 260, 140, 1, t + 0.05, 0.25, 0.6 * g, 0.04); }
  else if (m === "wasser") { k.hiss(o, d, "bandpass", 700 + v * 160, 380, 0.8, t, 0.3, 0.45 * g, 0.03); for (let i = 0; i < 3 + v; i++) k.osc(o, d, "sine", p * (1.1 + i * 0.35), p * (2 + i * 0.4), t + 0.04 + i * 0.055, 0.06, 0.2 * g, 0.008); }
  else { k.hiss(o, d, "highpass", p * 3.2, p * 6, 0.8, t, 0.42 + v * 0.08, 0.34 * g, 0.03); k.osc(o, d, "sine", p * 0.25, p * 0.18, t, 0.12, 0.35 * g); }
}
/** all noises of one machine: three beats, start, stop, stuck */
export function machineSounds(def: string, k: Tools): Record<string, [number, (o: OfflineAudioContext, d: AudioNode) => void]> {
  const [, m, f, n] = MACHINE[def], out: ReturnType<typeof machineSounds> = {};
  for (let v = 0; v < 3; v++) out[`m_${def}_${v}`] = [0.95, (o, d) => { strike(k, o, d, m, f, v); if (n) strike(k, o, d, n, f * 1.5, (v + 1) % 3, 0.035 + v * 0.012, 0.35); }];
  out[`m_${def}_on`] = [1.3, (o, d) => { k.osc(o, d, "triangle", 42, Math.min(130, f * 0.5), 0, 1.1, 0.3, 0.5); k.hiss(o, d, "bandpass", 180, 900, 0.8, 0, 1.0, 0.2, 0.45); for (let i = 0; i < 4; i++) strike(k, o, d, m, f, i % 3, 0.05 + 0.95 * (1 - (1 - i / 4) ** 1.6), 0.25 + i * 0.12); }];
  out[`m_${def}_off`] = [1.5, (o, d) => { k.osc(o, d, "triangle", Math.min(130, f * 0.5), 34, 0, 1.25, 0.3, 0.02); k.hiss(o, d, "bandpass", 800, 140, 0.8, 0, 1.1, 0.18, 0.02); for (let i = 0; i < 4; i++) strike(k, o, d, m, f * 0.94, i % 3, 0.05 + 0.32 * i + i * i * 0.03, 0.5 - i * 0.1); }];
  out[`m_${def}_jam`] = [0.8, (o, d) => { for (const [t, g] of [[0, 0.8], [0.17, 0.6], [0.42, 0.35]] as const) strike(k, o, d, m === "tuch" || m === "wasser" || m === "dampf" ? "holz" : m, Math.max(90, f * 0.5), 1, t, g); k.osc(o, d, "sawtooth", 92, 70, 0, 0.4, 0.1, 0.04); }];
  return out;
}
