// Pure helpers for the "Apps" (3.78): weather codes, world clock, habits, colours and aim-trainer scoring.
// Kept free of React and the DOM so they can be tested.

// ------------------------------------------------------------------ weather (Open-Meteo WMO codes)
export type Sky = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "storm";
export function weatherInfo(code: number): { label: string; sky: Sky } {
  if (code === 0) return { label: "Klar", sky: "clear" };
  if (code === 1) return { label: "Überwiegend klar", sky: "partly" };
  if (code === 2) return { label: "Teils bewölkt", sky: "partly" };
  if (code === 3) return { label: "Bedeckt", sky: "cloudy" };
  if (code === 45 || code === 48) return { label: "Nebel", sky: "fog" };
  if (code >= 51 && code <= 57) return { label: "Nieselregen", sky: "drizzle" };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: code >= 80 ? "Regenschauer" : "Regen", sky: "rain" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: "Schnee", sky: "snow" };
  if (code >= 95) return { label: "Gewitter", sky: "storm" };
  return { label: "Unbekannt", sky: "cloudy" };
}

/** Points for an SVG polyline through `values`, scaled into w×h (with a little padding). */
export function sparkPoints(values: number[], w: number, h: number, pad = 4): string {
  if (!values.length) return "";
  const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const step = values.length > 1 ? (w - pad * 2) / (values.length - 1) : 0;
  return values.map((v, i) => `${(pad + i * step).toFixed(1)},${(h - pad - ((v - min) / span) * (h - pad * 2)).toFixed(1)}`).join(" ");
}

// ------------------------------------------------------------------ world clock
/** Wall-clock parts of `date` in an IANA time zone. */
export function zoneParts(date: Date, timeZone: string): { h: number; m: number; s: number; day: string } {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  const day = new Intl.DateTimeFormat(undefined, { timeZone, weekday: "short" }).format(date);
  return { h: Number(p.hour), m: Number(p.minute), s: Number(p.second), day };
}
/** Offset of a zone from UTC in minutes at `date`. */
export function zoneOffset(date: Date, timeZone: string): number {
  const f = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
  return Math.round((asUtc - Math.floor(date.getTime() / 60000) * 60000) / 60000);
}
export function fmtOffsetDiff(min: number): string {
  if (min === 0) return "gleiche Zeit";
  const sign = min > 0 ? "+" : "−", a = Math.abs(min), h = Math.floor(a / 60), m = a % 60;
  return `${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""} h`;
}
export const ZONES: { zone: string; city: string }[] = [
  { zone: "Europe/Berlin", city: "Berlin" }, { zone: "Europe/London", city: "London" }, { zone: "America/New_York", city: "New York" },
  { zone: "America/Los_Angeles", city: "Los Angeles" }, { zone: "America/Sao_Paulo", city: "São Paulo" }, { zone: "Asia/Tokyo", city: "Tokio" },
  { zone: "Asia/Seoul", city: "Seoul" }, { zone: "Asia/Shanghai", city: "Shanghai" }, { zone: "Asia/Dubai", city: "Dubai" },
  { zone: "Asia/Kolkata", city: "Mumbai" }, { zone: "Australia/Sydney", city: "Sydney" }, { zone: "Europe/Moscow", city: "Moskau" },
  { zone: "Europe/Istanbul", city: "Istanbul" }, { zone: "America/Chicago", city: "Chicago" }, { zone: "America/Mexico_City", city: "Mexiko-Stadt" },
  { zone: "Africa/Johannesburg", city: "Johannesburg" }, { zone: "Pacific/Auckland", city: "Auckland" }, { zone: "Asia/Singapore", city: "Singapur" },
];

// ------------------------------------------------------------------ habits
/** Local calendar day as "YYYY-MM-DD". */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function addDays(d: Date, n: number): Date { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
/** Days in a row up to today (or up to yesterday, if today is not done yet – the streak is still alive). */
export function streak(done: string[], today: Date): number {
  const set = new Set(done);
  let d = set.has(dayKey(today)) ? today : addDays(today, -1), n = 0;
  while (set.has(dayKey(d))) { n++; d = addDays(d, -1); }
  return n;
}
export function bestStreak(done: string[]): number {
  const days = [...new Set(done)].sort();
  let best = 0, run = 0, prev: Date | null = null;
  for (const k of days) {
    const [y, m, dd] = k.split("-").map(Number), d = new Date(y, m - 1, dd);
    run = prev && dayKey(addDays(prev, 1)) === k ? run + 1 : 1;
    best = Math.max(best, run); prev = d;
  }
  return best;
}
/** Share of the last `days` days that are done, 0..1. */
export function rate(done: string[], today: Date, days = 30): number {
  const set = new Set(done); let n = 0;
  for (let i = 0; i < days; i++) if (set.has(dayKey(addDays(today, -i)))) n++;
  return n / days;
}

// ------------------------------------------------------------------ colours
export interface Rgb { r: number; g: number; b: number }
export function hexToRgb(hex: string): Rgb | null {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
export function rgbToHex({ r, g, b }: Rgb): string {
  return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}
export function rgbToHsl({ r, g, b }: Rgb): { h: number; s: number; l: number } {
  const R = r / 255, G = g / 255, B = b / 255, max = Math.max(R, G, B), min = Math.min(R, G, B), l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === R ? (G - B) / d + (G < B ? 6 : 0) : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  h *= 60;
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}
export function hslToRgb(h: number, s: number, l: number): Rgb {
  const S = s / 100, L = l / 100, k = (n: number) => (n + h / 30) % 12, a = S * Math.min(L, 1 - L);
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}
function lum({ r, g, b }: Rgb): number {
  const c = (v: number) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
}
/** WCAG contrast ratio, 1..21. */
export function contrast(a: Rgb, b: Rgb): number {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export type Harmony = "analog" | "komplementär" | "triade" | "töne";
export function harmony(hex: string, kind: Harmony): string[] {
  const rgb = hexToRgb(hex); if (!rgb) return [];
  const { h, s, l } = rgbToHsl(rgb), at = (dh: number, dl = 0) => rgbToHex(hslToRgb((h + dh + 360) % 360, s, Math.max(4, Math.min(96, l + dl))));
  switch (kind) {
    case "analog": return [at(-40), at(-20), at(0), at(20), at(40)];
    case "komplementär": return [at(0, -18), at(0), at(0, 18), at(180), at(180, 18)];
    case "triade": return [at(0), at(120), at(240), at(120, 20), at(240, 20)];
    default: return [at(0, -36), at(0, -18), at(0), at(0, 18), at(0, 34)];
  }
}

// ------------------------------------------------------------------ aim trainer
export interface AimResult { hits: number; misses: number; times: number[] }
export function aimStats(r: AimResult): { accuracy: number; avgMs: number; score: number } {
  const shots = r.hits + r.misses, accuracy = shots ? r.hits / shots : 0;
  const avgMs = r.times.length ? Math.round(r.times.reduce((a, b) => a + b, 0) / r.times.length) : 0;
  // Hits count most, accuracy multiplies, slow reactions cost a little.
  const score = Math.max(0, Math.round(r.hits * 100 * accuracy - avgMs / 10));
  return { accuracy, avgMs, score };
}
/** Reaction-test rating for an average time in ms. */
export function reactionRating(ms: number): string {
  if (ms <= 0) return "";
  if (ms < 180) return "Profi-Niveau";
  if (ms < 230) return "Sehr schnell";
  if (ms < 280) return "Gut";
  if (ms < 350) return "Durchschnitt";
  return "Da geht noch was";
}
