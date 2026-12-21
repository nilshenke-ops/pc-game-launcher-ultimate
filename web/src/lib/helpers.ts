// Pure logic for the "Helfer" page: small calculators and text tools. No DOM, so everything here is unit-tested.

const round = (n: number, d = 2) => { const f = 10 ** d; return Math.round(n * f) / f; };
const ok = (...n: number[]) => n.every((x) => Number.isFinite(x));

/** x % of y, the share x is of y, and the change from a to b in percent. */
export const percentOf = (p: number, of: number) => (ok(p, of) ? round((p / 100) * of) : NaN);
export const shareOf = (part: number, whole: number) => (ok(part, whole) && whole !== 0 ? round((part / whole) * 100) : NaN);
export const changePct = (from: number, to: number) => (ok(from, to) && from !== 0 ? round(((to - from) / Math.abs(from)) * 100) : NaN);

const DAY = 86_400_000;
const utc = (d: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
/** Whole days from date a to date b (yyyy-mm-dd); negative when b is earlier. */
export const daysBetween = (a: string, b: string) => { const x = utc(a), y = utc(b); return ok(x, y) ? Math.round((y - x) / DAY) : NaN; };
/** Days until the next time this month/day comes round (0 = today). */
export function daysUntilNext(month: number, day: number, today: Date): number {
  const t0 = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  let y = today.getFullYear(), t1 = Date.UTC(y, month - 1, day);
  if (t1 < t0) t1 = Date.UTC(++y, month - 1, day);
  return Math.round((t1 - t0) / DAY);
}
/** Age in full years on a given day. */
export function age(birth: string, on: string): number {
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth), o = /^(\d{4})-(\d{2})-(\d{2})$/.exec(on);
  if (!b || !o) return NaN;
  let a = +o[1] - +b[1];
  if (+o[2] < +b[2] || (+o[2] === +b[2] && +o[3] < +b[3])) a--;
  return a;
}

export function bmi(kg: number, cm: number): { value: number; label: string } {
  if (!ok(kg, cm) || kg <= 0 || cm <= 0) return { value: NaN, label: "" };
  const v = round(kg / (cm / 100) ** 2, 1);
  return { value: v, label: v < 18.5 ? "Untergewicht" : v < 25 ? "Normalgewicht" : v < 30 ? "Übergewicht" : "Starkes Übergewicht" };
}

/** Bill with tip split between people; each share rounded up to the cent so the total is always covered. */
export function splitBill(total: number, tipPct: number, people: number): { tip: number; sum: number; each: number } {
  if (!ok(total, tipPct, people) || people < 1 || total < 0) return { tip: NaN, sum: NaN, each: NaN };
  const tip = round(total * tipPct / 100), sum = round(total + tip);
  return { tip, sum, each: Math.ceil((sum / Math.floor(people)) * 100 - 1e-9) / 100 };
}

export const randomInt = (min: number, max: number, rnd = Math.random) => { const a = Math.ceil(Math.min(min, max)), b = Math.floor(Math.max(min, max)); return a + Math.floor(rnd() * (b - a + 1)); };
export const pickOne = <T,>(list: T[], rnd = Math.random): T | undefined => (list.length ? list[Math.floor(rnd() * list.length)] : undefined);
export const splitList = (s: string) => s.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);

export function textStats(s: string): { chars: number; noSpace: number; words: number; sentences: number; lines: number; readMin: number } {
  const words = (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
  return {
    chars: [...s].length, noSpace: [...s.replace(/\s/g, "")].length, words,
    sentences: s.trim() ? (s.match(/[.!?]+(?=\s|$)/g) ?? []).length + (/[.!?]\s*$/.test(s) ? 0 : 1) : 0,
    lines: s ? s.split("\n").length : 0, readMin: words ? Math.max(1, Math.round(words / 200)) : 0,
  };
}

export type CaseKind = "upper" | "lower" | "title" | "sentence" | "reverse" | "alternating";
export function changeCase(s: string, k: CaseKind): string {
  switch (k) {
    case "upper": return s.toLocaleUpperCase("de");
    case "lower": return s.toLocaleLowerCase("de");
    case "title": return s.toLocaleLowerCase("de").replace(/(^|[\s\-(])(\p{L})/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("de"));
    case "sentence": return s.toLocaleLowerCase("de").replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("de"));
    case "reverse": return [...s].reverse().join("");
    case "alternating": { let i = 0; return [...s].map((c) => (/\p{L}/u.test(c) ? (i++ % 2 ? c.toLocaleUpperCase("de") : c.toLocaleLowerCase("de")) : c)).join(""); }
  }
}

/** Parse in one base and show in the common ones. Returns null for invalid input. */
export function baseConvert(input: string, from: 2 | 8 | 10 | 16): { bin: string; oct: string; dec: string; hex: string } | null {
  const s = input.trim().toLowerCase().replace(/^0[xbo]/, "").replace(/[\s_]/g, "");
  const digits = "0123456789abcdef".slice(0, from);
  if (!s || [...s].some((c) => !digits.includes(c))) return null;
  let n = 0n; for (const c of s) n = n * BigInt(from) + BigInt(digits.indexOf(c));
  return { bin: n.toString(2), oct: n.toString(8), dec: n.toString(10), hex: n.toString(16).toUpperCase() };
}

const ROMAN: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export function toRoman(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return "";
  let out = ""; for (const [v, r] of ROMAN) while (n >= v) { out += r; n -= v; } return out;
}
export function fromRoman(s: string): number {
  const u = s.trim().toUpperCase(); if (!/^[MDCLXVI]+$/.test(u)) return NaN;
  const val: Record<string, number> = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
  let n = 0; for (let i = 0; i < u.length; i++) { const a = val[u[i]], b = val[u[i + 1]] ?? 0; n += a < b ? -a : a; }
  return toRoman(n) === u ? n : NaN; // only canonical numerals
}

/** WCAG contrast ratio between two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const lum = (h: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(h.trim()); if (!m) return NaN;
    const c = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const x = lum(a), y = lum(b); if (!ok(x, y)) return NaN;
  return round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05), 2);
}

/** German school grades: weighted average of grades 1–6. */
export function gradeAverage(rows: { grade: number; weight: number }[]): number {
  const v = rows.filter((r) => r.grade >= 1 && r.grade <= 6 && r.weight > 0);
  const w = v.reduce((a, r) => a + r.weight, 0);
  return w ? round(v.reduce((a, r) => a + r.grade * r.weight, 0) / w, 2) : NaN;
}

/** Compound interest with optional monthly saving. */
export function compound(start: number, ratePct: number, years: number, monthly = 0): { end: number; paid: number; interest: number } {
  if (!ok(start, ratePct, years, monthly) || years < 0) return { end: NaN, paid: NaN, interest: NaN };
  const r = ratePct / 100 / 12; let v = start; const months = Math.round(years * 12);
  for (let i = 0; i < months; i++) v = v * (1 + r) + monthly;
  const paid = start + monthly * months;
  return { end: round(v), paid: round(paid), interest: round(v - paid) };
}

/** Months needed to save a goal; Infinity when it can never be reached. */
export const monthsToGoal = (goal: number, have: number, perMonth: number) => (goal <= have ? 0 : perMonth > 0 ? Math.ceil((goal - have) / perMonth) : Infinity);

/** Speed/distance/time: give two, get the third (km, h, km/h). */
export function sdt(km?: number, h?: number, kmh?: number): { km: number; h: number; kmh: number } | null {
  const has = (x?: number) => x !== undefined && Number.isFinite(x) && x > 0;
  if (has(km) && has(h)) return { km: km!, h: h!, kmh: round(km! / h!) };
  if (has(km) && has(kmh)) return { km: km!, h: round(km! / kmh!, 3), kmh: kmh! };
  if (has(h) && has(kmh)) return { km: round(h! * kmh!), h: h!, kmh: kmh! };
  return null;
}

export const frameTime = (fps: number) => (fps > 0 ? round(1000 / fps, 2) : NaN);
export const ppi = (w: number, h: number, inch: number) => (w > 0 && h > 0 && inch > 0 ? round(Math.hypot(w, h) / inch, 1) : NaN);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export function aspect(w: number, h: number): string { if (!(w > 0 && h > 0) || !Number.isInteger(w) || !Number.isInteger(h)) return ""; const g = gcd(w, h); return `${w / g}:${h / g}`; }
/** Keep the ratio of w:h and compute the missing side. */
export const scaleTo = (w: number, h: number, newW: number) => (w > 0 && h > 0 && newW > 0 ? Math.round((newW * h) / w) : NaN);

const MORSE: Record<string, string> = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.", ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", Ä: ".-.-", Ö: "---.", Ü: "..--" };
const UNMORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
export const toMorse = (s: string) => s.toUpperCase().replace(/ß/g, "SS").split(/\s+/).filter(Boolean).map((w) => [...w].map((c) => MORSE[c] ?? "").filter(Boolean).join(" ")).join(" / ");
export const fromMorse = (s: string) => s.trim().split(/\s*\/\s*/).map((w) => w.split(/\s+/).map((c) => UNMORSE[c] ?? "").join("")).join(" ");
/** Is the text Morse code (only dots, dashes, spaces and slashes)? */
export const looksMorse = (s: string) => /^[.\-\s/]+$/.test(s.trim()) && /[.-]/.test(s);

export function b64encode(s: string): string { const b = new TextEncoder().encode(s); let bin = ""; b.forEach((x) => { bin += String.fromCharCode(x); }); return btoa(bin); }
export function b64decode(s: string): string | null { try { const bin = atob(s.trim()); return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); } catch { return null; } }
export function urlDecode(s: string): string | null { try { return decodeURIComponent(s.replace(/\+/g, " ")); } catch { return null; } }

const ADJ = ["Flinker", "Stiller", "Wilder", "Eiserner", "Goldener", "Frostiger", "Feuriger", "Schneller", "Listiger", "Mutiger", "Dunkler", "Leuchtender", "Krasser", "Verrückter", "Cooler"];
const NOUN = ["Fuchs", "Drache", "Ninja", "Falke", "Wolf", "Pixel", "Blitz", "Titan", "Phantom", "Komet", "Tiger", "Ritter", "Panda", "Hai", "Golem"];
export function gamerTag(rnd = Math.random, withNumber = true): string {
  const a = ADJ[Math.floor(rnd() * ADJ.length)], n = NOUN[Math.floor(rnd() * NOUN.length)];
  return `${a}${n}${withNumber ? Math.floor(rnd() * 90 + 10) : ""}`;
}

/** Dice notation such as "2d6+3", "d20", "4d6-1". */
export function rollNotation(expr: string, rnd = Math.random): { rolls: number[]; mod: number; total: number } | null {
  const m = /^\s*(\d*)\s*[dDwW]\s*(\d+)\s*(?:([+-])\s*(\d+))?\s*$/.exec(expr);
  if (!m) return null;
  const n = m[1] ? +m[1] : 1, sides = +m[2], mod = m[3] ? (m[3] === "-" ? -1 : 1) * +m[4] : 0;
  if (n < 1 || n > 100 || sides < 2 || sides > 1000) return null;
  const rolls = Array.from({ length: n }, () => 1 + Math.floor(rnd() * sides));
  return { rolls, mod, total: rolls.reduce((a, b) => a + b, 0) + mod };
}

/** First round of a knockout bracket: shuffled pairs, byes ("Freilos") filled up to a power of two. */
export function bracket(names: string[], rnd = Math.random): [string, string][] {
  const list = [...new Set(names.map((s) => s.trim()).filter(Boolean))];
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  if (list.length < 2) return [];
  let size = 2; while (size < list.length) size *= 2;
  const byes = size - list.length, pairs: [string, string][] = [];
  let i = 0;
  for (let k = 0; k < byes; k++) pairs.push([list[i++], "Freilos"]);
  while (i < list.length) { pairs.push([list[i], list[i + 1]]); i += 2; }
  return pairs;
}

/** Mouse sensitivity between shooters via their yaw (degrees per count). */
export const SENS_GAMES: Record<string, { label: string; yaw: number }> = {
  cs2: { label: "CS2 / Apex", yaw: 0.022 }, valorant: { label: "Valorant", yaw: 0.07 }, overwatch: { label: "Overwatch 2", yaw: 0.0066 },
  fortnite: { label: "Fortnite (%)", yaw: 0.5555 }, r6: { label: "Rainbow Six (Siege)", yaw: 0.00572958 }, cod: { label: "Call of Duty", yaw: 0.0066 },
};
export function convertSens(sens: number, from: string, to: string): number {
  const a = SENS_GAMES[from], b = SENS_GAMES[to]; if (!a || !b || !(sens > 0)) return NaN;
  return round((sens * a.yaw) / b.yaw, 3);
}
/** Centimetres for a full 360° turn. */
export const cm360 = (sens: number, dpi: number, game: string) => { const g = SENS_GAMES[game]; return g && sens > 0 && dpi > 0 ? round((360 / (sens * g.yaw * dpi)) * 2.54, 1) : NaN; };

export async function sha256(s: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function formatJson(s: string, indent = 2): { ok: true; text: string } | { ok: false; error: string } {
  try { return { ok: true, text: JSON.stringify(JSON.parse(s), null, indent) }; } catch (e) { return { ok: false, error: (e as Error).message }; }
}

/** Rough password strength 0–4 with a reason. */
export function passwordStrength(p: string): { score: 0 | 1 | 2 | 3 | 4; label: string; bits: number } {
  if (!p) return { score: 0, label: "Leer", bits: 0 };
  let pool = 0;
  if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/\d/.test(p)) pool += 10; if (/[^A-Za-z0-9]/.test(p)) pool += 33;
  let bits = Math.round(p.length * Math.log2(Math.max(pool, 2)));
  if (/^(.)\1+$/.test(p) || /^(123|abc|qwert|passw|hallo|admin)/i.test(p)) bits = Math.min(bits, 20);
  const score = (bits < 28 ? 0 : bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4) as 0 | 1 | 2 | 3 | 4;
  return { score, bits, label: ["Sehr schwach", "Schwach", "Mittel", "Stark", "Sehr stark"][score] };
}

/** Good wake-up or bed times: full 90-minute sleep cycles plus 15 minutes to fall asleep. */
export function sleepTimes(hhmm: string, mode: "wake" | "bed"): string[] {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm); if (!m) return [];
  const base = +m[1] * 60 + +m[2], out: string[] = [];
  for (const c of mode === "wake" ? [6, 5, 4] : [4, 5, 6]) {
    const v = mode === "wake" ? base - c * 90 - 15 : base + c * 90 + 15;
    const x = ((v % 1440) + 1440) % 1440; out.push(`${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`);
  }
  return out;
}

export function vat(amount: number, ratePct: number, gross: boolean): { net: number; tax: number; gross: number } {
  if (!ok(amount, ratePct)) return { net: NaN, tax: NaN, gross: NaN };
  const net = gross ? amount / (1 + ratePct / 100) : amount;
  return { net: round(net), tax: round(net * ratePct / 100), gross: round(net * (1 + ratePct / 100)) };
}

export const fuelCost = (km: number, lPer100: number, pricePerL: number, people = 1) => {
  if (!(km >= 0 && lPer100 >= 0 && pricePerL >= 0 && people >= 1)) return { liters: NaN, cost: NaN, each: NaN };
  const liters = round((km * lPer100) / 100), cost = round(liters * pricePerL);
  return { liters, cost, each: round(cost / Math.floor(people)) };
};

/** Scale every number in a recipe line list from one portion count to another. */
export function scaleRecipe(text: string, from: number, to: number): string {
  if (!(from > 0 && to > 0)) return text;
  const f = to / from;
  return text.replace(/(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?/g, (_, a: string, d?: string) => {
    const v = (d ? parseFloat(a) / +d : parseFloat(a.replace(",", "."))) * f;
    const r = v >= 10 ? Math.round(v) : Math.round(v * 100) / 100;
    return String(r).replace(".", ",");
  });
}

/** Clicks per second over a time window. */
export const cps = (clicks: number, ms: number) => (ms > 0 ? round(clicks / (ms / 1000), 2) : 0);

/** Box breathing phases: in, hold, out, hold – `sec` each. Returns the phase at time t (seconds). */
export function breathPhase(t: number, sec = 4): { phase: "Einatmen" | "Halten" | "Ausatmen" | "Pause"; left: number } {
  const cyc = ((t % (4 * sec)) + 4 * sec) % (4 * sec), i = Math.floor(cyc / sec);
  return { phase: (["Einatmen", "Halten", "Ausatmen", "Pause"] as const)[i], left: Math.ceil(sec - (cyc - i * sec)) };
}

/** Lap/split stats for a list of times in ms. */
export function lapStats(laps: number[]): { best: number; worst: number; avg: number } | null {
  if (!laps.length) return null;
  return { best: Math.min(...laps), worst: Math.max(...laps), avg: Math.round(laps.reduce((a, b) => a + b, 0) / laps.length) };
}

/** Unit-less temperature conversion. */
export const cToF = (c: number) => round(c * 9 / 5 + 32, 1);
export const fToC = (f: number) => round((f - 32) * 5 / 9, 1);

/** Number to German words up to 999 999 (for cheques, learning). */
export function numberWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999) return "";
  if (n === 0) return "null";
  const one = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const ten = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
  const below100 = (x: number) => (x < 20 ? one[x] : (x % 10 ? one[x % 10] + "und" : "") + ten[Math.floor(x / 10)]);
  const below1000 = (x: number) => (x >= 100 ? one[Math.floor(x / 100)] + "hundert" : "") + below100(x % 100);
  const th = Math.floor(n / 1000), rest = n % 1000;
  let s = (th ? below1000(th) + "tausend" : "") + below1000(rest);
  if (rest % 100 === 1) s += "s"; // "eins" at the very end
  return s;
}

/* ---------- round 2 (3.199) ---------- */
const UNITS = { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3, TiB: 1024 ** 4 } as const;
export type DataUnit = keyof typeof UNITS;
export const DATA_UNITS = Object.keys(UNITS) as DataUnit[];
export const dataConvert = (v: number, from: DataUnit, to: DataUnit) => (Number.isFinite(v) ? (v * UNITS[from]) / UNITS[to] : NaN);

const WD = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
export function weekInfo(d: string): { weekday: string; week: number; dayOfYear: number; leap: boolean } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d); if (!m) return null;
  const y = +m[1], ms = Date.UTC(y, +m[2] - 1, +m[3]), dt = new Date(ms), wd = dt.getUTCDay();
  const th = new Date(ms + (3 - ((wd + 6) % 7)) * DAY), y1 = Date.UTC(th.getUTCFullYear(), 0, 1);
  return { weekday: WD[wd], week: 1 + Math.floor((th.getTime() - y1) / DAY / 7), dayOfYear: 1 + Math.round((ms - Date.UTC(y, 0, 1)) / DAY), leap: (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 };
}

/** k distinct numbers from 1..n, sorted (e.g. Lotto 6 aus 49). */
export function draw(k: number, n: number, rnd = Math.random): number[] {
  if (!(k >= 1 && n >= k && n <= 1000)) return [];
  const pool = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = 0; i < k; i++) { const j = i + Math.floor(rnd() * (n - i)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, k).sort((a, b) => a - b);
}

export function shuffleWord(w: string, rnd = Math.random): string {
  const a = [...w]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join("");
}
export function findReplace(s: string, find: string, rep: string, caseSensitive = false): { text: string; count: number } {
  if (!find) return { text: s, count: 0 };
  const re = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), caseSensitive ? "g" : "gi");
  let count = 0; const text = s.replace(re, () => { count++; return rep; });
  return { text, count };
}
export type LineOp = "sort" | "sortDesc" | "unique" | "reverse" | "trim" | "shuffle" | "number";
export function lineTool(s: string, op: LineOp, rnd = Math.random): string {
  const l = s.split("\n");
  switch (op) {
    case "sort": return [...l].sort((a, b) => a.localeCompare(b, "de", { numeric: true })).join("\n");
    case "sortDesc": return [...l].sort((a, b) => b.localeCompare(a, "de", { numeric: true })).join("\n");
    case "unique": return [...new Set(l)].join("\n");
    case "reverse": return [...l].reverse().join("\n");
    case "trim": return l.map((x) => x.trim()).filter(Boolean).join("\n");
    case "shuffle": { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join("\n"); }
    case "number": return l.map((x, i) => `${i + 1}. ${x}`).join("\n");
  }
}
const LEET: Record<string, string> = { a: "4", e: "3", i: "1", o: "0", s: "5", t: "7", g: "9", b: "8" };
export const leet = (s: string) => [...s].map((c) => LEET[c.toLowerCase()] ?? c).join("");
const FANCY = "𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ";
/** Gothic-looking capitals for names (only A–Z change). */
export const fancy = (s: string) => [...s].map((c) => { const i = c.toUpperCase().charCodeAt(0) - 65; return i >= 0 && i < 26 && /[a-z]/i.test(c) ? [...FANCY][i] : c; }).join("");
export const spaced = (s: string) => [...s.toUpperCase()].join(" ");

/** Price per hour played – is the game worth it? */
export const costPerHour = (price: number, hours: number) => (price >= 0 && hours > 0 ? round(price / hours) : NaN);
/** How many games of size `each` (GB) fit in `free` GB, keeping 10 % reserve. */
export const gamesFit = (free: number, each: number) => (free > 0 && each > 0 ? Math.floor((free * 0.9) / each) : 0);

export function stats(list: number[]): { n: number; sum: number; mean: number; median: number; min: number; max: number; sd: number } | null {
  const v = list.filter(Number.isFinite); if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b), n = v.length, sum = v.reduce((a, b) => a + b, 0), mean = sum / n;
  const median = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  return { n, sum: round(sum, 4), mean: round(mean, 4), median: round(median, 4), min: s[0], max: s[n - 1], sd: round(Math.sqrt(v.reduce((a, x) => a + (x - mean) ** 2, 0) / n), 4) };
}
export const parseNums = (s: string) => s.split(/[\s;]+|,(?=\s)|,$/).map((x) => parseFloat(x.replace(",", "."))).filter(Number.isFinite);

/** a/b op c/d, reduced. */
export function fraction(a: number, b: number, op: "+" | "-" | "*" | "/", c: number, d: number): { n: number; d: number; text: string } | null {
  if (![a, b, c, d].every(Number.isInteger) || b === 0 || d === 0 || (op === "/" && c === 0)) return null;
  let n = op === "+" ? a * d + c * b : op === "-" ? a * d - c * b : op === "*" ? a * c : a * d, m = op === "+" || op === "-" ? b * d : op === "*" ? b * d : b * c;
  if (m < 0) { n = -n; m = -m; }
  const g = gcd(Math.abs(n), m) || 1; n /= g; m /= g;
  const whole = Math.trunc(n / m), rest = Math.abs(n % m);
  return { n, d: m, text: m === 1 ? String(n) : whole ? `${n}/${m} = ${whole} ${rest}/${m}` : `${n}/${m}` };
}
/** Rule of three: a is to b as c is to x. */
export const ruleOfThree = (a: number, b: number, c: number) => (a !== 0 && ok(a, b, c) ? round((b * c) / a, 4) : NaN);
export const discount = (price: number, pct: number) => (ok(price, pct) ? { now: round(price * (1 - pct / 100)), saved: round(price * pct / 100) } : { now: NaN, saved: NaN });
/** Which discount was it, from old and new price? */
export const discountPct = (was: number, now: number) => (was > 0 && now >= 0 ? round((1 - now / was) * 100, 1) : NaN);

const WORDS = "spiel level punkte runde held drache schatz karte pixel boss quest burg wald stern insel turm portal rakete zauber schild".split(" ");
/** German-looking placeholder text with gaming words. */
export function placeholder(sentences: number, rnd = Math.random): string {
  const out: string[] = [];
  for (let i = 0; i < Math.max(1, Math.min(50, sentences)); i++) {
    const n = 5 + Math.floor(rnd() * 7), w = Array.from({ length: n }, () => WORDS[Math.floor(rnd() * WORDS.length)]);
    w[0] = w[0][0].toUpperCase() + w[0].slice(1); out.push(w.join(" ") + ".");
  }
  return out.join(" ");
}
/** Median frame interval from rAF timestamps → refresh rate in Hz. */
export function refreshFromFrames(stamps: number[]): number {
  if (stamps.length < 3) return NaN;
  const d = stamps.slice(1).map((v, i) => v - stamps[i]).filter((x) => x > 0).sort((a, b) => a - b);
  if (!d.length) return NaN; const med = d[Math.floor(d.length / 2)];
  const hz = 1000 / med, common = [30, 50, 60, 75, 90, 100, 120, 144, 165, 180, 240, 360];
  const near = common.reduce((a, b) => (Math.abs(b - hz) < Math.abs(a - hz) ? b : a));
  return Math.abs(near - hz) / near < 0.04 ? near : Math.round(hz);
}
