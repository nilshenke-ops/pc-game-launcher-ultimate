// Three small tasks per day. They change at midnight on this device and pay XP once.
export type Metric = "kill" | "head" | "pistol" | "knife" | "nade" | "far" | "assist" | "plant" | "defuse" | "round" | "win" | "multi";
export interface Task { id: Metric; need: number; de: string; en: string; xp: number }
const POOL: Task[] = [
  { id: "kill", need: 20, de: "Schalte 20 Gegner aus", en: "Take out 20 enemies", xp: 120 },
  { id: "head", need: 6, de: "Lande 6 Kopftreffer", en: "Land 6 headshots", xp: 120 },
  { id: "pistol", need: 5, de: "Schalte 5 Gegner mit der Pistole aus", en: "Take out 5 enemies with a pistol", xp: 120 },
  { id: "knife", need: 1, de: "Triff einen Gegner entscheidend mit dem Messer", en: "Finish an enemy with the knife", xp: 150 },
  { id: "nade", need: 2, de: "Schalte 2 Gegner mit Bojen aus", en: "Take out 2 enemies with grenades", xp: 150 },
  { id: "far", need: 3, de: "Triff 3 Gegner aus über 30 Metern", en: "Take out 3 enemies from over 30 metres", xp: 120 },
  { id: "assist", need: 4, de: "Hilf bei 4 Treffern", en: "Get 4 assists", xp: 100 },
  { id: "plant", need: 2, de: "Bring den Resonator 2-mal an", en: "Plant the resonator twice", xp: 120 },
  { id: "defuse", need: 1, de: "Schalte einen Resonator ab", en: "Shut down a resonator", xp: 150 },
  { id: "round", need: 8, de: "Gewinne 8 Runden", en: "Win 8 rounds", xp: 100 },
  { id: "win", need: 1, de: "Gewinne ein Match", en: "Win a match", xp: 120 },
  { id: "multi", need: 2, de: "Schalte 2-mal zwei Gegner kurz nacheinander aus", en: "Take out two enemies in a row, twice", xp: 140 },
];
const KEY = "nullpegel.tasks.v1";
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** The same three for a whole day. */
export function tasksFor(day: string): Task[] {
  let h = 2166136261; for (const c of day) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const left = [...POOL], out: Task[] = [];
  while (out.length < 3) { h = (Math.imul(h ^ (h >>> 13), 1274126177) + 12345) >>> 0; out.push(left.splice(h % left.length, 1)[0]); } return out;
}
type Done = Partial<Record<Metric, number>>;
function read(): Done { try { const s = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return s.day === today() && s.n && typeof s.n === "object" ? s.n : {}; } catch { return {}; } }
export function loadTasks(): (Task & { n: number })[] { const n = read(); return tasksFor(today()).map((t) => ({ ...t, n: Math.min(t.need, Number(n[t.id]) || 0) })); }
/** Count something; returns the tasks that got finished by it. */
export function count(id: Metric, by = 1): Task[] {
  const t = tasksFor(today()).find((x) => x.id === id); if (!t) return []; const n = read(), was = Number(n[id]) || 0; if (was >= t.need) return []; n[id] = was + by;
  try { localStorage.setItem(KEY, JSON.stringify({ day: today(), n })); } catch { return []; /* nowhere to remember it: do not pay it again and again */ } return was + by >= t.need ? [t] : [];
}
