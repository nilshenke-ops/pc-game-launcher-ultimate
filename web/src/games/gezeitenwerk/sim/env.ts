// Tide, day and weather. The tide is a pure function of the time, so it can be shown ahead.
import { WEATHER, weatherDef } from "../data/weather";
import { rngNext } from "../world/noise";
import type { GameState } from "./types";

export const TIDE = 1440, DAY = 2400, EBB = -11, FLOOD = 2, SPRING_FLOOD = 6, SPRING_EBB = -15;
const PH = [540, 720, 1260, 1440];
const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
export type TidePhase = "ebbe" | "steigend" | "flut" | "fallend";
export interface Tide { level: number; /** 0 … 1, how fast the water moves */ flow: number; phase: TidePhase; left: number; spring: boolean; springIn: number; cycle: number; f: number }
/** s: seconds of play, k: length factor from the world options */
export function tideAt(s: number, k = 1): Tide {
  const T = TIDE * k, cycle = Math.floor(s / T), t = (s / T - cycle) * TIDE, spring = cycle % 5 === 4, prev = (cycle + 4) % 5 === 4 && cycle > 0;
  const hi = spring ? SPRING_FLOOD : FLOOD, lo = spring ? SPRING_EBB : EBB, lo0 = prev ? EBB : lo;
  const f = t / TIDE, springIn = (4 - (cycle % 5) + 5) % 5;
  if (t < PH[0]) return { level: spring ? EBB + (SPRING_EBB - EBB) * ease(Math.min(1, t / 60)) : lo0, flow: 0, phase: "ebbe", left: (PH[0] - t) * k, spring, springIn, cycle, f };
  if (t < PH[1]) { const u = (t - PH[0]) / 180; return { level: lo + (hi - lo) * ease(u), flow: Math.sin(Math.PI * u), phase: "steigend", left: (PH[1] - t) * k, spring, springIn, cycle, f }; }
  if (t < PH[2]) return { level: hi, flow: 0, phase: "flut", left: (PH[2] - t) * k, spring, springIn, cycle, f };
  const u = (t - PH[2]) / 180; return { level: hi + (EBB - hi) * ease(u), flow: Math.sin(Math.PI * u), phase: "fallend", left: (PH[3] - t) * k, spring, springIn, cycle, f };
}
/** 0 … 1, 0.25 sunrise, 0.5 noon, 0.75 sunset */
export const dayAt = (s: number, day0: number) => (s / DAY + day0) % 1;
export const isNight = (d: number) => d < 0.22 || d > 0.78;

export function stepWeather(g: GameState, sec: number) {
  const w = g.weather; if (sec < w.until) return;
  w.now = w.next;
  let sum = 0; for (const x of WEATHER) if (x.id !== w.now) sum += x.weight;
  const s = { r: g.rs }; let v = rngNext(s) * sum, pick = "klar"; for (const x of WEATHER) { if (x.id === w.now) continue; v -= x.weight; if (v <= 0) { pick = x.id; break; } }
  const d = weatherDef(w.now); w.until = sec + d.min + (d.max - d.min) * rngNext(s); w.next = pick; g.rs = s.r;
}
export const weatherNow = (g: GameState) => weatherDef(g.weather.forced ?? g.weather.now);
/** wind with slow gusts */
export const windAt = (g: GameState, sec: number) => { const b = weatherNow(g).wind; return Math.max(0, Math.min(1.05, b * (1 + 0.14 * Math.sin(sec / 11) + 0.08 * Math.sin(sec / 3.7)))); };
