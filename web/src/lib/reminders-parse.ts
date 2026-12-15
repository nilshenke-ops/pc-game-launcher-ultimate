// "Erstell mir eine Erinnerung für das Wetter morgens um 8 Uhr" / "Pin mir den Spielstand von Bayern" / "Erinner mich um 18 Uhr an Training":
// understands such sentences (pure, no network) and turns them into a rule for the cloud's lock-screen notifications (see cloud-account-worker/src/push.js).
import { placeFrom } from "./weather";

export type Days = "daily" | "weekdays" | "once";
export interface ClockRule { id: string; kind: "weather" | "remind"; time: string; days: Days; place?: string; text?: string; st?: string }
export interface TeamRule { id: string; kind: "team"; teamId: number; team: string; st?: unknown }
export type Rule = ClockRule | TeamRule;

export type Intent =
  | { type: "weather"; time: string; days: Days; place: string | null; defaultTime: boolean; startTomorrow: boolean }
  | { type: "remind"; time: string; days: Days; text: string; startTomorrow: boolean }
  | { type: "team"; query: string }
  | { type: "list" }
  | { type: "remove"; what: "weather" | "team" | "remind" | "all"; text: string };

const TRIGGER = /\b(erinner\w*|benachrichtig\w*|schick\w*\s+mir|send\w*\s+mir|pin\w*|anpinn\w*|heft\w*\s+(?:mir\s+)?an|meld\w*\s+(?:dich|mir)|push\w*|weck\w*|sag\w*\s+mir\s+bescheid|ping\w*)\b/i;
const REMINDER_WORD = /\b(erinnerung\w*|erinner\w*|benachrichtigung\w*|benachrichtig\w*)\b/i;

/** "um 8 Uhr", "um 18:30", "8.30 Uhr", "um halb 9" → "08:00"; null if no time is named. */
export function timeFrom(q: string): string | null {
  const s = q.toLowerCase();
  const half = /\bum\s+halb\s+(\d{1,2})\b/.exec(s);
  if (half) { const h = (Number(half[1]) + 23) % 24; return `${String(h).padStart(2, "0")}:30`; }
  const m = /\b(?:um|gegen|ab)?\s*(\d{1,2})(?:[:.](\d{2}))?\s*(?:uhr|h)\b/.exec(s) ?? /\bum\s+(\d{1,2})(?:[:.](\d{2}))?\b/.exec(s);
  if (!m) return null;
  let h = Number(m[1]); const min = Number(m[2] ?? 0);
  if (h > 23 || min > 59) return null;
  if (h <= 12 && /\b(abends|nachmittags|nachts)\b/.test(s) && h < 12) h += 12;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

const daysFrom = (s: string, dflt: Days): Days =>
  /\b(werktags|wochentags|unter der woche|montags? bis freitags?|mo\.? ?- ?fr\.?)\b/.test(s) ? "weekdays"
  : /\b(jeden|jeder|jedes|täglich|taeglich|immer|morgens|abends|mittags|nachmittags|regelmäßig|regelmaessig|dauerhaft|jeden tag)\b/.test(s) ? "daily"
  : /\b(einmal|einmalig|nur heute|nur morgen)\b/.test(s) ? "once" : dflt;

export function parseReminder(question: string): Intent | null {
  const q = question.trim().replace(/[?!]+$/, "");
  const s = q.toLowerCase();
  if (q.length < 6) return null;

  // Manage: "Welche Erinnerungen habe ich", "Lösch die Wetter-Erinnerung"
  if (/\b(welche|was für|zeig\w*|liste\w*|nenn\w*)\b.*\b(erinnerungen|benachrichtigungen|pins?)\b/.test(s) || /\bmeine\s+(erinnerungen|benachrichtigungen)\b/.test(s) && !/\b(lösch|entfern|stopp|beend|deaktivier|abbestell)/.test(s)) return { type: "list" };
  const rm = /\b(lösch\w*|entfern\w*|stopp\w*|beend\w*|deaktivier\w*|abbestell\w*|abschalt\w*|ausschalt\w*|hör\w* auf)\b/.exec(s);
  if (rm && (REMINDER_WORD.test(s) || /\b(pin|pins|anpinn\w*|spielstand)\b/.test(s))) {
    const what = /\b(alle|alles)\b/.test(s) ? "all" : /wetter|regen|temperatur/.test(s) ? "weather" : /spielstand|ergebnis|tore|pin|fc |bayern|bvb|dortmund|spiel/.test(s) ? "team" : "remind";
    return { type: "remove", what, text: s };
  }

  if (!TRIGGER.test(q)) return null;
  const time = timeFrom(q);
  const startTomorrow = /\bab morgen\b|\bmorgen\s+(?:früh\s+)?um\b/.test(s);

  // Weather
  const recurring = /\b(jeden|jeder|täglich|taeglich|immer|morgens|abends|werktags|wochentags)\b/.test(s) || /\b(erinner\w*|benachrichtig\w*|pin\w*|anpinn\w*|push\w*)\b/.test(s);
  if (/\b(wetter|wettervorhersage|wetterbericht|vorhersage|prognose\w*)\b/.test(s) && (time !== null || recurring)) {
    const morning = /\b(morgens|früh|frueh|morgen früh)\b/.test(s);
    return { type: "weather", time: time ?? (/\babends\b/.test(s) ? "19:00" : morning ? "08:00" : "08:00"), days: daysFrom(s, "daily"), place: placeFrom(q), defaultTime: time === null, startTomorrow };
  }
  // Football
  if (/\b(spielstand|ergebnis\w*|live-?stand|tor(?:e|en)?|torstand|spiel\b|spiele\b|anpfiff|endstand)\b/.test(s) && !/\bschach\b/.test(s)) {
    const query = q.replace(/\b(pin\w*|anpinn\w*|schick\w*|mir|den|die|das|immer|bitte|benachrichtig\w*|erinner\w*|mich|an|bei|zum|von|vom|des|der|spielstand|ergebnis\w*|live|tor(?:e|en)?|torstand|spiel\w*|endstand|anpfiff|gegen|ihren|ihrem|ihre|jeden|egal|wen|gegner|und|oder|auf|sperrbildschirm|handy)\b/gi, " ").replace(/\s+/g, " ").trim();
    return { type: "team", query: query || q };
  }
  // Free reminder: "Erinner mich um 18 Uhr an Training"
  if (time && /\b(erinner\w*|ping\w*|weck\w*|sag\w*\s+mir\s+bescheid|meld\w*)\b/.test(s)) {
    const m = /\b(?:an|daran,?(?:\s+dass)?|dass)\s+(.+)$/i.exec(q) ?? /\b(?:uhr|h)\b[,:]?\s*(.+)$/i.exec(q) ?? /\b\d{1,2}(?:[:.]\d{2})?\s*,?\s+(.+)$/i.exec(q);
    let text = (m?.[1] ?? "").replace(/\b(jeden tag|täglich|taeglich|jeden morgen|jeden abend|immer|bitte)\b/gi, "").replace(/\s+/g, " ").trim().replace(/[.,]+$/, "");
    if (!text) return null;
    text = text[0].toUpperCase() + text.slice(1);
    return { type: "remind", time, days: daysFrom(s, "once"), text: text.slice(0, 120), startTomorrow };
  }
  return null;
}

export const dayText = (d: Days) => (d === "daily" ? "jeden Tag" : d === "weekdays" ? "werktags" : "einmal");
export function describeRule(r: Rule): string {
  if (r.kind === "team") return `Spielstand ${r.team}: Anpfiff, Tore und Endstand`;
  if (r.kind === "weather") return `Wetter für ${r.place}: ${dayText(r.days)} um ${r.time} Uhr`;
  return `„${r.text}“: ${dayText(r.days)} um ${r.time} Uhr`;
}
