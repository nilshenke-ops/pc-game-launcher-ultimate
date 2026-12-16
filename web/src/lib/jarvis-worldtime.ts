// "Wie spät ist es in Tokio?", "Zeitunterschied zu New York", "Wann ist 20 Uhr in Los Angeles bei uns?" – offline through Intl, no network.
import type { AssistantReply } from "./assistant";

const ZONES: [RegExp, string, string][] = [
  [/new york|nyc|ostk[üu]ste/i, "America/New_York", "New York"], [/los angeles|kalifornien|westk[üu]ste|san francisco/i, "America/Los_Angeles", "Los Angeles"], [/chicago|texas/i, "America/Chicago", "Chicago"],
  [/london|england|gro(?:ß|ss)britannien|uk\b/i, "Europe/London", "London"], [/paris|frankreich/i, "Europe/Paris", "Paris"], [/madrid|spanien/i, "Europe/Madrid", "Madrid"], [/rom\b|italien/i, "Europe/Rome", "Rom"], [/moskau/i, "Europe/Moscow", "Moskau"], [/istanbul|t[üu]rkei/i, "Europe/Istanbul", "Istanbul"], [/athen|griechenland/i, "Europe/Athens", "Athen"],
  [/tokio|tokyo|japan/i, "Asia/Tokyo", "Tokio"], [/seoul|s[üu]dkorea|korea/i, "Asia/Seoul", "Seoul"], [/peking|beijing|china|shanghai/i, "Asia/Shanghai", "Peking"], [/dubai/i, "Asia/Dubai", "Dubai"], [/indien|delhi|mumbai/i, "Asia/Kolkata", "Indien"], [/bangkok|thailand/i, "Asia/Bangkok", "Bangkok"], [/singapur/i, "Asia/Singapore", "Singapur"],
  [/sydney|australien/i, "Australia/Sydney", "Sydney"], [/auckland|neuseeland/i, "Pacific/Auckland", "Auckland"], [/brasilien|s[ãa]o paulo/i, "America/Sao_Paulo", "São Paulo"], [/mexiko/i, "America/Mexico_City", "Mexiko-Stadt"], [/kanada|toronto/i, "America/Toronto", "Toronto"], [/kairo|[äa]gypten/i, "Africa/Cairo", "Kairo"], [/hawaii/i, "Pacific/Honolulu", "Hawaii"],
];
const zoneOf = (s: string) => ZONES.find(([r]) => r.test(s));
const fmt = (d: Date, tz: string) => new Intl.DateTimeFormat("de-DE", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit" }).format(d);
const offsetMin = (d: Date, tz: string) => { const p = (z: string) => { const f = new Intl.DateTimeFormat("en-US", { timeZone: z, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(d); const g = (t: string) => +f.find((x) => x.type === t)!.value; return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) / 60000; }; return p(tz) - p("UTC"); };
const home = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin";
const reply = (text: string): AssistantReply => ({ text, actions: [], sources: ["Gerätezeit (offline)"], suggestions: [], mode: "device" });

export function worldTimeAnswer(q: string, now = new Date(), homeTz = home()): AssistantReply | null {
  const s = q.trim().replace(/[?!.]+$/, "");
  const z = zoneOf(s);
  if (!z) return null;
  const [, tz, name] = z;
  // "Wann ist 20 Uhr in Tokio bei uns?"
  const m = /\b(\d{1,2})(?::(\d{2}))?\s*uhr\b.*\b(?:in|bei|um)\b/i.exec(s);
  if (m && /bei uns|hier|bei mir|deutsche zeit|unsere zeit/i.test(s)) {
    const h = +m[1], mi = +(m[2] ?? 0); if (h > 24 || mi > 59) return null;
    const diff = offsetMin(now, tz) - offsetMin(now, homeTz), mins = ((h * 60 + mi - diff) % 1440 + 1440) % 1440, day = h * 60 + mi - diff < 0 ? " (am Vortag)" : h * 60 + mi - diff >= 1440 ? " (am Folgetag)" : "";
    return reply(`🕒 ${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")} Uhr in ${name} = ${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")} Uhr bei dir${day}.`);
  }
  if (/\b(zeitunterschied|zeitverschiebung|stunden\s+(?:vor|hinter)|wie\s+viele\s+stunden)\b/i.test(s)) {
    const d = (offsetMin(now, tz) - offsetMin(now, homeTz)) / 60;
    return reply(d === 0 ? `🕒 ${name} hat dieselbe Zeit wie du.` : `🕒 ${name} ist dir ${Math.abs(d)} Stunde${Math.abs(d) === 1 ? "" : "n"} ${d > 0 ? "voraus" : "hinterher"} (jetzt ${fmt(now, tz)} Uhr).`);
  }
  if (/\b(wie sp[äa]t|uhrzeit|zeit)\b/i.test(s) && /\b(in|bei|von)\b/i.test(s)) return reply(`🕒 In ${name} ist es jetzt ${fmt(now, tz)} Uhr (bei dir ${fmt(now, homeTz)} Uhr).`);
  return null;
}
