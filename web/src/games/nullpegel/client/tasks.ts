// Three small tasks per day and three bigger ones per week. They change at midnight (on Monday) on this device and pay XP once.
export type Metric = "kill" | "head" | "pistol" | "knife" | "nade" | "far" | "assist" | "plant" | "defuse" | "round" | "win" | "multi";
export interface Task { id: Metric; need: number; de: string; en: string; xp: number; week?: boolean }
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
const WEEK: Task[] = [
  { id: "kill", need: 120, de: "Schalte 120 Gegner aus", en: "Take out 120 enemies", xp: 600 },
  { id: "head", need: 35, de: "Lande 35 Kopftreffer", en: "Land 35 headshots", xp: 600 },
  { id: "pistol", need: 25, de: "Schalte 25 Gegner mit der Pistole aus", en: "Take out 25 enemies with a pistol", xp: 600 },
  { id: "nade", need: 8, de: "Schalte 8 Gegner mit Bojen aus", en: "Take out 8 enemies with grenades", xp: 700 },
  { id: "assist", need: 20, de: "Hilf bei 20 Treffern", en: "Get 20 assists", xp: 500 },
  { id: "plant", need: 8, de: "Bring den Resonator 8-mal an", en: "Plant the resonator 8 times", xp: 600 },
  { id: "round", need: 45, de: "Gewinne 45 Runden", en: "Win 45 rounds", xp: 600 },
  { id: "win", need: 5, de: "Gewinne 5 Matches", en: "Win 5 matches", xp: 700 },
  { id: "multi", need: 10, de: "Schalte 10-mal zwei Gegner kurz nacheinander aus", en: "Take out two enemies in a row, 10 times", xp: 700 },
].map((t) => ({ ...t, week: true }) as Task);
const KEY = "nullpegel.tasks.v1";
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** Monday of the week. */
export const weekOf = (now = new Date()) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)); return `w${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** The same three for a whole day (or for a whole week, when the text starts with "w"). */
export function tasksFor(day: string): Task[] {
  let h = 2166136261; for (const c of day) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const left = [...(day[0] === "w" ? WEEK : POOL)], out: Task[] = [];
  while (out.length < 3) { h = (Math.imul(h ^ (h >>> 13), 1274126177) + 12345) >>> 0; out.push(left.splice(h % left.length, 1)[0]); } return out;
}
type Done = Partial<Record<Metric, number>>;
const part = (v: unknown): Done => (v && typeof v === "object" ? (v as Done) : {});
function read(): { n: Done; w: Done } { try { const s = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return { n: s.day === today() ? part(s.n) : {}, w: s.week === weekOf() ? part(s.w) : {} }; } catch { return { n: {}, w: {} }; } }
export function loadTasks(week = false): (Task & { n: number })[] { const all = read(), n = week ? all.w : all.n; return tasksFor(week ? weekOf() : today()).map((t) => ({ ...t, n: Math.min(t.need, Number(n[t.id]) || 0) })); }
/** Count something; returns the tasks that got finished by it. */
export function count(id: Metric, by = 1): Task[] {
  const all = read(), out: Task[] = []; let any = false;
  for (const [list, n] of [[tasksFor(today()), all.n], [tasksFor(weekOf()), all.w]] as const) { const t = list.find((x) => x.id === id), was = Number(n[id]) || 0; if (!t || was >= t.need) continue; n[id] = was + by; any = true; if (was + by >= t.need) out.push(t); }
  if (!any) return []; try { localStorage.setItem(KEY, JSON.stringify({ day: today(), n: all.n, week: weekOf(), w: all.w })); } catch { return []; /* nowhere to remember it: do not pay it again and again */ } return out;
}
