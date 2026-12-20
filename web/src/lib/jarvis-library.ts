// More answers about the user's own things, instantly and on this device (also with the PC off, from the cloud copy):
// "Ist mein PC an?", "Wie viele Spiele habe ich?", "Meine Favoriten", "Welche Spiele habe ich auf Steam?", "Was habe ich noch nie gespielt?".
import { t } from "./i18n";
import { fold } from "./knowledge";
import { client } from "./rpc";
import { cloudSyncStatus } from "./cloud-sync-status";
import { load, type PlayStat } from "./jarvis-playtime";
import type { AssistantReply } from "./assistant";
import type { LibraryItem } from "./types";

const reply = (text: string, sources: string[] = []): AssistantReply => ({ text, actions: [], sources, suggestions: [], mode: "device" });

export type LibIntent = { kind: "pc" | "count" | "favorites" | "unplayed" | "rated" } | { kind: "source"; source: "steam" | "epic" | "exe" | "appsFolder" };

export function libIntent(raw: string): LibIntent | null {
  const q = fold(raw).replace(/[?!.]+$/g, "").trim();
  if (q.length > 80) return null;
  if (/^(?:ist|laeuft|bin ich mit) (?:mein |der |dein )?(?:pc|computer|rechner)(?: gerade| jetzt| aktuell)?(?: an| online| erreichbar| verbunden| aus| offline| da| wach)?$|^(?:ist|bin) (?:mein pc|der pc)\b.*\b(?:an|online|erreichbar|verbunden|aus|offline)$|^(?:bin ich )?(?:mit dem pc )?verbunden$|^pc status$|^wie ist (?:die verbindung|der pc status)$/.test(q)) return { kind: "pc" };
  if (/\bwie viele (?:spiele|games)\b.*\b(?:habe|hab|besitze|gibt es)\b|\banzahl (?:meiner )?(?:spiele|games)\b|\bwie gross ist meine (?:bibliothek|spielebibliothek)\b/.test(q)) return { kind: "count" };
  if (/^(?:was|welche)\b.*\bfavorit\w*|^(?:meine |zeig meine |zeig mir meine )?favoriten$|\bmeine lieblingsspiele\b/.test(q)) return { kind: "favorites" };
  if (/\b(?:noch nie|nie|nicht|ungespielt\w*)\b.*\b(?:gespielt|gestartet|angefasst)\b|\bungespielte spiele\b|\bspiele (?:die )?ich (?:noch )?nie gespielt habe\b/.test(q) && /\bspiel|games?\b/.test(q)) return { kind: "unplayed" };
  if (/\b(?:bestbewertet\w*|hoechst bewertet\w*|beste[sn]? spiel\b.*\bbewert\w*|meine besten spiele|am besten bewertet\w*)\b/.test(q)) return { kind: "rated" };
  const m = /\b(?:spiele|games)\b.*\b(?:auf|bei|von|in)\s+(steam|epic(?: games)?|game ?pass|xbox)\b|\b(steam|epic)[- ]?spiele\b/.exec(q);
  if (m) { const w = (m[1] ?? m[2]) as string; return { kind: "source", source: w.startsWith("steam") ? "steam" : w.startsWith("epic") ? "epic" : "appsFolder" }; }
  return null;
}

const names = (xs: LibraryItem[], max = 12) => xs.slice(0, max).map((i) => i.name).join(", ") + (xs.length > max ? " …" : "");
const real = (items: LibraryItem[]) => items.filter((i) => i.kind === "game" && !i.duplicateOf && !i.backlogArchived);

/** Pure: the answer to a library question (null = nothing to say). */
export function libAnswer(intent: Exclude<LibIntent, { kind: "pc" }>, items: LibraryItem[], stats: PlayStat[], measured: "live" | "cache"): AssistantReply {
  const games = real(items);
  const src = [measured === "live" ? t("Bibliothek vom PC") : t("Bibliothek (zuletzt vom PC in die Cloud übertragen)")];
  if (!games.length) return reply(t("In deiner Bibliothek ist noch kein Spiel – sie wird vom PC gefüllt."), src);
  if (intent.kind === "count") {
    const fav = games.filter((g) => g.favorite).length, prog = items.filter((i) => i.kind === "program").length;
    return reply(t("Bibliothek: {n} Spiele (davon {f} Favoriten), außerdem {p} Apps.", { n: games.length, f: fav, p: prog }), src);
  }
  if (intent.kind === "favorites") {
    const f = games.filter((g) => g.favorite);
    return reply(f.length ? t("Deine Favoriten ({n}): {l}.", { n: f.length, l: names(f, 20) }) : t("Du hast noch keine Favoriten – tippe bei einem Spiel auf den Stern."), src);
  }
  if (intent.kind === "unplayed") {
    const played = new Set(stats.filter((s) => s.totalMinutes > 0).map((s) => s.itemId));
    const un = games.filter((g) => !played.has(g.id));
    if (!stats.length) return reply(t("Ohne Spielverlauf kann ich nicht sagen, was du noch nie gespielt hast – er kommt vom PC."), src);
    return reply(un.length ? t("Noch nie gespielt ({n}): {l}.", { n: un.length, l: names(un, 12) }) : t("Du hast schon alle Spiele deiner Bibliothek gespielt – Respekt!"), src);
  }
  if (intent.kind === "rated") {
    const r = games.filter((g) => (g.rating ?? 0) > 0).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 5);
    return reply(r.length ? t("Am besten bewertet: {l}.", { l: r.map((g) => `${g.name} (${g.rating}/5)`).join(", ") }) : t("Du hast noch keine Spiele bewertet."), src);
  }
  if (intent.kind !== "source") return reply(t("Dazu habe ich nichts."), src);
  const k = intent.source, label = k === "steam" ? "Steam" : k === "epic" ? "Epic" : t("Xbox / Game Pass");
  const sel = games.filter((g) => g.source === k);
  return reply(sel.length ? t("Spiele auf {s} ({n}): {l}.", { s: label, n: sel.length, l: names(sel, 12) }) : t("Auf {s} habe ich keine Spiele von dir gefunden.", { s: label }), src);
}

export function pcStatusAnswer(now = Date.now()): AssistantReply {
  const online = client.status.phase === "online" && client.status.auth === "ok";
  if (online) return reply(t("Ja, dein PC ist verbunden und erreichbar. 🟢"), [t("Verbindungsstatus")]);
  const at = cloudSyncStatus().pcSyncedAt;
  const age = at ? Math.max(0, Math.round((now - at) / 60_000)) : null;
  const when = age == null ? "" : age < 2 ? t("gerade eben") : age < 90 ? t("vor {n} Minuten", { n: age }) : age < 2880 ? t("vor {n} Stunden", { n: Math.round(age / 60) }) : t("vor {n} Tagen", { n: Math.round(age / 1440) });
  return reply(t("Dein PC ist gerade nicht erreichbar (aus oder Begleiter nicht gestartet). Er verbindet sich von selbst, sobald er läuft.") + (when ? " " + t("Seine Daten in der Cloud sind von {w}.", { w: when }) : ""), [t("Verbindungsstatus")]);
}

export async function libraryAnswer(q: string, now = Date.now()): Promise<AssistantReply | null> {
  const intent = libIntent(q);
  if (!intent) return null;
  if (intent.kind === "pc") return pcStatusAnswer(now);
  const d = await load();
  if (!d) return reply(t("Deine Bibliothek ist noch nicht auf diesem Gerät. Sobald der PC einmal verbunden war (oder dein Cloud-Konto sie geladen hat), antworte ich sofort."), [t("Bibliothek")]);
  return libAnswer(intent, d.items, d.stats, d.measured);
}
