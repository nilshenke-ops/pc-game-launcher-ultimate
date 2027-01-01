// Messages in the Nexus app for Android without any cloud: this page works out what is due in the next days, the phone keeps the list and shows each
// message at its time – also with the app closed (android/…/Notices.java). Everywhere else the cloud sends them (reminders.ts).
import { askApp, inApp } from "./nexus-app";
import type { Rule } from "./reminders-parse";

export interface Notice { id: string; at: number; title: string; body: string; go: string; lat?: number; lon?: number }
export interface Kick { at: number; home: string; away: string }
const DAYS = 14, MAX = 60;

export function buildNotices(rules: Rule[], now: number, games: Record<number, Kick[]>, places: Record<string, { lat: number; lon: number }>): Notice[] {
  const out: Notice[] = [];
  for (const r of rules) {
    if (r.kind === "team") { for (const g of games[r.teamId] ?? []) if (g.at - 1_800_000 > now) out.push({ id: `${r.id}-${g.at}`, at: g.at - 1_800_000, title: `${r.team} spielt in 30 Minuten`, body: `${g.home} – ${g.away}`, go: "#/fussball" }); continue; }
    const [h, m] = r.time.split(":").map(Number), where = r.kind === "weather" ? places[r.place ?? ""] : undefined;
    for (let d = 0, n = 0; d < DAYS && !(r.days === "once" && n); d++) {
      const x = new Date(now); x.setDate(x.getDate() + d); x.setHours(h, m, 0, 0);
      if (x.getTime() <= now || (r.days === "weekdays" && (x.getDay() === 0 || x.getDay() === 6)) || r.st === x.toLocaleDateString("sv-SE")) continue;
      n++; out.push(r.kind === "weather" ? { id: `${r.id}-${d}`, at: x.getTime(), title: `Wetter in ${r.place}`, body: "", go: "#/wetter", ...where } : { id: `${r.id}-${d}`, at: x.getTime(), title: "Erinnerung", body: r.text ?? "", go: "#/notifications" });
    }
  }
  return out.sort((a, b) => a.at - b.at).slice(0, MAX);
}

/** From app 1.8.0 on. */
export const appNotices = () => { try { return inApp() && (window.JarvisApp?.versionCode() ?? 0) >= 11; } catch { return false; } };

async function kicks(teamId: number): Promise<Kick[]> {
  const r = await fetch(`https://api.openligadb.de/getmatchesbyteamid/${teamId}/0/8`, { signal: AbortSignal.timeout(8000), credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) return [];
  return ((await r.json()) as { matchDateTimeUTC?: string; matchIsFinished?: boolean; team1: { teamName: string }; team2: { teamName: string } }[]).filter((x) => x.matchDateTimeUTC && !x.matchIsFinished).map((x) => ({ at: Date.parse(x.matchDateTimeUTC!), home: x.team1.teamName, away: x.team2.teamName }));
}
async function spot(place: string) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=de&format=json`, { signal: AbortSignal.timeout(8000), credentials: "omit", referrerPolicy: "no-referrer" });
  const h = ((await r.json()) as { results?: { latitude: number; longitude: number }[] }).results?.[0]; return h ? { lat: h.latitude, lon: h.longitude } : undefined;
}
/** Hands the phone what is due. `ask` = the person just switched it on, so Android may ask for the permission. Returns whether messages are allowed. */
export async function sendNotices(rules: Rule[], ask = false): Promise<boolean> {
  const games: Record<number, Kick[]> = {}, places: Record<string, { lat: number; lon: number }> = {};
  await Promise.all(rules.map(async (r) => { try { if (r.kind === "team") games[r.teamId] = await kicks(r.teamId); else if (r.kind === "weather" && r.place) { const p = await spot(r.place); if (p) places[r.place] = p; } } catch { /* the next start fills it in */ } }));
  const a = await askApp({ do: "notices", list: buildNotices(rules, Date.now(), games, places), ask }) as { ok: boolean; may?: boolean };
  return !!a.ok && a.may !== false;
}
export const testNotice = () => askApp({ do: "notice", title: "Nexus Gaming Hub", body: "Test: So sieht dein Hinweis auf dem Sperrbildschirm aus." });
