// Pure helpers of the "Werkzeuge" page (3.74): calculator, unit conversion, download time, team draw, password, Windows shortcuts.
// No network, no PC needed – everything is computed in the browser.

// ------------------------------------------------------------------ calculator (own parser – never eval)
/** Evaluates + - * / ^ % ( ) with decimals (point or comma). Returns null for anything that is not a clean calculation. */
export function calc(input: string): number | null {
  if (/[\d.,]\s+[\d.,]/.test(input)) return null;   // "2 2" is not 22
  const s = input.replace(/,/g, ".").replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
  if (!s || s.length > 200 || !/^[0-9.+\-*/^%()]+$/.test(s)) return null;
  let i = 0;
  const peek = () => s[i];
  function number(): number {
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (!m) throw new Error("num");
    i += m[0].length;
    return parseFloat(m[0]);
  }
  function atom(): number {
    if (peek() === "(") { i++; const v = expr(); if (peek() !== ")") throw new Error("paren"); i++; return postfix(v); }
    if (peek() === "-") { i++; return -pow(); }
    if (peek() === "+") { i++; return pow(); }
    return postfix(number());
  }
  function postfix(v: number): number { while (peek() === "%") { i++; v /= 100; } return v; }
  function pow(): number { const b = atom(); if (peek() === "^") { i++; return Math.pow(b, pow()); } return b; }
  function term(): number {
    let v = pow();
    while (peek() === "*" || peek() === "/") { const op = s[i++]; const r = pow(); v = op === "*" ? v * r : v / r; }
    return v;
  }
  function expr(): number {
    let v = term();
    while (peek() === "+" || peek() === "-") { const op = s[i++]; const r = term(); v = op === "+" ? v + r : v - r; }
    return v;
  }
  try { const v = expr(); return i === s.length && Number.isFinite(v) ? v : null; } catch { return null; }
}

export const fmtNum = (n: number, digits = 8) => {
  if (!Number.isFinite(n)) return "–";
  const r = Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-6 && n !== 0) ? n.toExponential(4) : String(Number(n.toPrecision(digits)));
  return r.replace(".", ",");
};

// ------------------------------------------------------------------ units
export interface Unit { id: string; label: string; f: number }
export interface Category { id: string; label: string; units: Unit[]; custom?: "temp" }
export const CATEGORIES: Category[] = [
  { id: "len", label: "Länge", units: [{ id: "mm", label: "Millimeter", f: 0.001 }, { id: "cm", label: "Zentimeter", f: 0.01 }, { id: "m", label: "Meter", f: 1 }, { id: "km", label: "Kilometer", f: 1000 }, { id: "in", label: "Zoll", f: 0.0254 }, { id: "ft", label: "Fuß", f: 0.3048 }, { id: "mi", label: "Meilen", f: 1609.344 }] },
  { id: "mass", label: "Gewicht", units: [{ id: "g", label: "Gramm", f: 0.001 }, { id: "kg", label: "Kilogramm", f: 1 }, { id: "t", label: "Tonnen", f: 1000 }, { id: "oz", label: "Unzen", f: 0.028349523125 }, { id: "lb", label: "Pfund (lb)", f: 0.45359237 }] },
  { id: "data", label: "Datenmenge", units: [{ id: "B", label: "Byte", f: 1 }, { id: "KB", label: "Kilobyte (1000)", f: 1e3 }, { id: "MB", label: "Megabyte", f: 1e6 }, { id: "GB", label: "Gigabyte", f: 1e9 }, { id: "TB", label: "Terabyte", f: 1e12 }, { id: "KiB", label: "Kibibyte (1024)", f: 1024 }, { id: "MiB", label: "Mebibyte", f: 1024 ** 2 }, { id: "GiB", label: "Gibibyte", f: 1024 ** 3 }] },
  { id: "speed", label: "Tempo", units: [{ id: "kmh", label: "km/h", f: 1 / 3.6 }, { id: "ms", label: "m/s", f: 1 }, { id: "mph", label: "mph", f: 0.44704 }, { id: "kn", label: "Knoten", f: 0.514444 }] },
  { id: "temp", label: "Temperatur", custom: "temp", units: [{ id: "C", label: "Celsius", f: 1 }, { id: "F", label: "Fahrenheit", f: 1 }, { id: "K", label: "Kelvin", f: 1 }] },
];
export function convert(cat: Category, from: string, to: string, v: number): number | null {
  if (!Number.isFinite(v)) return null;
  if (cat.custom === "temp") {
    const c = from === "C" ? v : from === "F" ? (v - 32) * 5 / 9 : v - 273.15;
    return to === "C" ? c : to === "F" ? c * 9 / 5 + 32 : c + 273.15;
  }
  const a = cat.units.find((u) => u.id === from), b = cat.units.find((u) => u.id === to);
  return a && b ? v * a.f / b.f : null;
}

/** How long a download takes: size in GB (1 GB = 10^9 bytes) at a line speed in Mbit/s. Returns seconds (null if unusable). */
export function downloadSeconds(gb: number, mbit: number): number | null {
  if (!(gb > 0) || !(mbit > 0)) return null;
  return (gb * 8000) / mbit;
}
export function fmtDuration(sec: number): string {
  sec = Math.round(sec);
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p: string[] = [];
  if (d) p.push(`${d} d`); if (h) p.push(`${h} h`); if (m) p.push(`${m} min`); if (!d && !h && (s || !m)) p.push(`${s} s`);
  return p.join(" ");
}
export const clock = (sec: number) => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`; };

// ------------------------------------------------------------------ randomness (crypto, unbiased)
export function randInt(n: number): number {
  if (n <= 1) return 0;
  const max = Math.floor(0x100000000 / n) * n;
  const a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while (a[0] >= max);
  return a[0] % n;
}
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Splits names into n teams, as even as possible (first teams get the extra person). */
export function makeTeams(names: string[], teams: number): string[][] {
  const clean = names.map((n) => n.trim()).filter(Boolean);
  const k = Math.max(1, Math.min(teams, clean.length || 1));
  const out: string[][] = Array.from({ length: k }, () => []);
  shuffle(clean).forEach((n, i) => out[i % k].push(n));
  return out;
}
export const SETS = { lower: "abcdefghijkmnopqrstuvwxyz", upper: "ABCDEFGHJKLMNPQRSTUVWXYZ", digits: "23456789", symbols: "!@#$%&*?+-=_" };
export function makePassword(len: number, sets: (keyof typeof SETS)[]): string {
  const use = sets.length ? sets : (["lower"] as (keyof typeof SETS)[]);
  len = Math.max(use.length, Math.min(64, Math.floor(len)));
  const pool = use.map((k) => SETS[k]).join("");
  const chars = use.map((k) => SETS[k][randInt(SETS[k].length)]);   // at least one of every chosen kind
  while (chars.length < len) chars.push(pool[randInt(pool.length)]);
  return shuffle(chars).join("");
}
export const rollDice = (sides: number, count = 1) => Array.from({ length: Math.max(1, Math.min(20, count)) }, () => randInt(Math.max(2, sides)) + 1);

// ------------------------------------------------------------------ Windows shortcuts (all standard Windows 10/11 combinations)
export interface Shortcut { keys: string; what: string; group: string }
export const SHORTCUTS: Shortcut[] = [
  { group: "Spielen & Aufnehmen", keys: "Win + G", what: "Xbox Game Bar öffnen" },
  { group: "Spielen & Aufnehmen", keys: "Win + Alt + R", what: "Aufnahme in der Game Bar starten/stoppen" },
  { group: "Spielen & Aufnehmen", keys: "Win + Alt + G", what: "Letzte 30 Sekunden aufnehmen (wenn aktiviert)" },
  { group: "Spielen & Aufnehmen", keys: "Win + Shift + S", what: "Bildschirmausschnitt aufnehmen" },
  { group: "Spielen & Aufnehmen", keys: "Win + Alt + Druck", what: "Screenshot des Spiels in der Game Bar speichern" },
  { group: "Spielen & Aufnehmen", keys: "Win + Ctrl + Shift + B", what: "Grafiktreiber neu starten (bei schwarzem Bild)" },
  { group: "Fenster & Desktop", keys: "Alt + Tab", what: "Zwischen Fenstern wechseln" },
  { group: "Fenster & Desktop", keys: "Win + Tab", what: "Aufgabenansicht / virtuelle Desktops" },
  { group: "Fenster & Desktop", keys: "Win + D", what: "Desktop anzeigen / zurück" },
  { group: "Fenster & Desktop", keys: "Win + Ctrl + D", what: "Neuen virtuellen Desktop anlegen" },
  { group: "Fenster & Desktop", keys: "Win + Ctrl + ← / →", what: "Zwischen virtuellen Desktops wechseln" },
  { group: "Fenster & Desktop", keys: "Win + ← / →", what: "Fenster links/rechts andocken" },
  { group: "Fenster & Desktop", keys: "Win + ↑ / ↓", what: "Fenster maximieren / verkleinern" },
  { group: "Fenster & Desktop", keys: "Win + Shift + ← / →", what: "Fenster auf anderen Monitor verschieben" },
  { group: "Fenster & Desktop", keys: "Win + P", what: "Bildschirm projizieren (Duplizieren, Erweitern …)" },
  { group: "Fenster & Desktop", keys: "Win + M", what: "Alle Fenster minimieren" },
  { group: "System & Tools", keys: "Ctrl + Shift + Esc", what: "Task-Manager direkt öffnen" },
  { group: "System & Tools", keys: "Win + X", what: "Schnellzugriffsmenü (Geräte-Manager, Datenträger …)" },
  { group: "System & Tools", keys: "Win + I", what: "Einstellungen öffnen" },
  { group: "System & Tools", keys: "Win + R", what: "Ausführen-Dialog" },
  { group: "System & Tools", keys: "Win + L", what: "PC sperren" },
  { group: "System & Tools", keys: "Win + E", what: "Explorer öffnen" },
  { group: "System & Tools", keys: "Win + V", what: "Zwischenablage-Verlauf (wenn aktiviert)" },
  { group: "System & Tools", keys: "Win + .", what: "Emoji-Auswahl" },
  { group: "System & Tools", keys: "Win + Ctrl + C", what: "Farbfilter ein/aus (wenn aktiviert)" },
  { group: "System & Tools", keys: "Win + +/−", what: "Bildschirmlupe ein/aus" },
  { group: "System & Tools", keys: "Win + A", what: "Schnelleinstellungen (WLAN, Helligkeit, Ton)" },
  { group: "Text & Browser", keys: "Ctrl + Shift + T", what: "Zuletzt geschlossenen Tab wieder öffnen" },
  { group: "Text & Browser", keys: "Ctrl + T / W", what: "Neuer Tab / Tab schließen" },
  { group: "Text & Browser", keys: "Ctrl + L", what: "Adressleiste markieren" },
  { group: "Text & Browser", keys: "Ctrl + Z / Y", what: "Rückgängig / Wiederholen" },
  { group: "Text & Browser", keys: "Ctrl + Shift + V", what: "Ohne Formatierung einfügen" },
  { group: "Text & Browser", keys: "F11", what: "Vollbild ein/aus" },
];
export const shortcutMatches = (s: Shortcut, q: string) => !q.trim() || `${s.keys} ${s.what} ${s.group}`.toLowerCase().includes(q.trim().toLowerCase());
