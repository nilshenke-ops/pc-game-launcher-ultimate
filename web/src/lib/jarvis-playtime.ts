// "Was habe ich zuletzt gespielt?", "Meistgespielt", "Wie lange habe ich Minecraft gespielt?", "Wie viel Spielzeit insgesamt?" –
// answered from the PC's play history. It works with the PC off too: the cloud copy of the library and history on this device is used then
// (the same data the Home page shows). Nothing is sent anywhere.
import { asksFootball } from "./sports-direct";
import { t } from "./i18n";
import { fold } from "./knowledge";
import { client } from "./rpc";
import { readCache } from "./offline-cache";
import type { AssistantReply } from "./assistant";
import type { LibraryItem } from "./types";

export type PlayStat = { itemId: string; totalMinutes: number; lastPlayed: string; sessions: number };

const reply = (text: string, sources: string[]): AssistantReply => ({ text, actions: [], sources, suggestions: [], mode: "device" });

export type PlayIntent = { kind: "last" | "top" | "total" } | { kind: "game"; game: string };

export function playIntent(raw: string): PlayIntent | null {
  const q = fold(raw).replace(/[?!.]+$/g, "").trim();
  if (q.length > 90 || asksFootball(raw)) return null;   // "Wie hat Bayern das letzte Spiel gespielt" is football
  if (/\b(zuletzt|zuletzt|als letztes|letzte[sn]?|kuerzlich|neulich)\b.*\b(gespielt|gezockt|gestartet|benutzt|verwendet)\b|\bwas (habe|hab) ich (zuletzt|gestern|heute|kuerzlich|neulich) (gespielt|gezockt)\b|\bwas ich zuletzt\b/.test(q)) return { kind: "last" };
  if (/\b(meistgespielt\w*|am meisten gespielt|am haeufigsten gespielt|lieblingsspiel|top[- ]?spiele?|haeufigsten gezockt|am meisten gezockt)\b/.test(q)) return { kind: "top" };
  if (/\b(wie viel|wieviel|wie viele|wie lange)\b.*\b(spielzeit|stunden|zeit)\b.*\b(insgesamt|gesamt|total|ueberhaupt|alles)\b|\b(gesamt|insgesamt)\w*\s*spielzeit\b|\bspielzeit\s+(gesamt|insgesamt)\b/.test(q)) return { kind: "total" };
  const m = /\bwie (?:lange|viel(?:e)? (?:stunden|zeit)) (?:habe|hab|hatte) ich (?:schon |bisher |insgesamt |so )*(.+?) (?:gespielt|gezockt)\b/.exec(q) ?? /\bspielzeit (?:von|in|bei|fuer) (.+)$/.exec(q);
  if (m && m[1] && !/^(?:alles|insgesamt|ueberhaupt|schon|bisher)$/.test(m[1])) return { kind: "game", game: m[1].replace(/^(?:das spiel|dem spiel|spiel)\s+/, "").trim() };
  return null;
}

const hours = (min: number) => min >= 120 ? t("{h} Stunden", { h: Math.round(min / 6) / 10 }) : min >= 60 ? t("{h} Std. {m} Min.", { h: Math.floor(min / 60), m: Math.round(min % 60) }) : t("{m} Minuten", { m: Math.round(min) });
const when = (iso: string, now: number): string => {
  const ts = Date.parse(iso); if (!Number.isFinite(ts)) return "";
  const day = (x: number) => { const k = new Date(x); return Date.UTC(k.getFullYear(), k.getMonth(), k.getDate()); };   // calendar days, not 24-hour blocks
  const d = Math.round((day(now) - day(ts)) / 86_400_000);
  return d <= 0 ? t("heute") : d === 1 ? t("gestern") : d < 14 ? t("vor {n} Tagen", { n: d }) : d < 60 ? t("vor {n} Wochen", { n: Math.round(d / 7) }) : t("am {d}", { d: new Date(ts).toLocaleDateString("de-DE") });
};

/** Pure: the answer from library items and stats (null = nothing to say). `measured` says where the data came from. */
export function playAnswer(intent: PlayIntent, items: LibraryItem[], stats: PlayStat[], measured: "live" | "cache", now = Date.now()): AssistantReply | null {
  const byId = new Map(items.map((i) => [i.id, i]));
  const rows = stats.map((s) => ({ s, item: byId.get(s.itemId) })).filter((r): r is { s: PlayStat; item: LibraryItem } => !!r.item && r.item.kind === "game" && r.s.totalMinutes > 0);
  const src = [measured === "live" ? t("Spielverlauf vom PC") : t("Spielverlauf (zuletzt vom PC in die Cloud übertragen)")];
  if (!rows.length) return reply(t("Ich habe noch keinen Spielverlauf – er entsteht, sobald der PC Spiele mitzählt, und kommt dann auch hierher."), src);
  if (intent.kind === "last") {
    const top = [...rows].filter((r) => r.s.lastPlayed).sort((a, b) => Date.parse(b.s.lastPlayed) - Date.parse(a.s.lastPlayed)).slice(0, 5);
    if (!top.length) return null;
    return reply(t("Zuletzt gespielt: {l}.", { l: top.map((r) => `${r.item.name} (${when(r.s.lastPlayed, now)})`).join(", ") }), src);
  }
  if (intent.kind === "top") {
    const top = [...rows].sort((a, b) => b.s.totalMinutes - a.s.totalMinutes).slice(0, 5);
    return reply(t("Am meisten gespielt: {l}.", { l: top.map((r) => `${r.item.name} (${hours(r.s.totalMinutes)})`).join(", ") }), src);
  }
  if (intent.kind === "total") {
    const sum = rows.reduce((a, r) => a + r.s.totalMinutes, 0);
    return reply(t("Insgesamt hast du {h} gespielt, verteilt auf {n} Spiele.", { h: hours(sum), n: rows.length }), src);
  }
  if (intent.kind !== "game") return null;
  const g = fold(intent.game);
  const hit = rows.find((r) => fold(r.item.name) === g) ?? rows.find((r) => fold(r.item.name).includes(g)) ?? rows.find((r) => g.split(/\s+/).every((w) => fold(r.item.name).includes(w)));
  if (!hit) return reply(t("Zu „{g}“ habe ich keine gemessene Spielzeit.", { g: intent.game }), src);
  return reply(t("„{n}“: {h} in {s} Sitzungen, zuletzt {w}.", { n: hit.item.name, h: hours(hit.s.totalMinutes), s: hit.s.sessions, w: when(hit.s.lastPlayed, now) }), src);
}

/** The data: live from the PC if connected, otherwise this device's copy of it. Null = no data at all. */
export async function load(): Promise<{ items: LibraryItem[]; stats: PlayStat[]; measured: "live" | "cache" } | null> {
  if (client.status.phase === "online" && client.status.auth === "ok") {
    try {
      const [lib, hist] = await Promise.all([client.call<{ items: LibraryItem[] }>("library.list"), client.call<{ stats: PlayStat[] }>("history.get")]);
      return { items: lib.items ?? [], stats: hist.stats ?? [], measured: "live" };
    } catch { /* the stored copy */ }
  }
  const lib = readCache<{ items: LibraryItem[] }>("library.list"), hist = readCache<{ stats: PlayStat[] }>("history.get");
  return lib && hist ? { items: lib.data.items ?? [], stats: hist.data.stats ?? [], measured: "cache" } : null;
}

export async function playtimeAnswer(q: string, now = Date.now()): Promise<AssistantReply | null> {
  const intent = playIntent(q);
  if (!intent) return null;
  const d = await load();
  if (!d) return reply(t("Dazu brauche ich den Spielverlauf deines PCs – er ist noch nicht auf diesem Gerät. Sobald der PC einmal verbunden war (oder dein Cloud-Konto ihn geladen hat), antworte ich sofort."), [t("Spielverlauf")]);
  return playAnswer(intent, d.items, d.stats, d.measured, now);
}
