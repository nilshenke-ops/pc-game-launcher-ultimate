// Live answers without any key, also without the PC (phone, iPad, the website on its own):
//  • "Such mir ein Spiel für 10 Euro auf Steam" – the Steam price list that GitHub Actions put next to the website every 6 hours
//    (prices/steam-de.json, popular games with today's prices; see steam-index.ts). Nothing is sent anywhere.
//  • "Was kostet Elden Ring auf Steam?" – the same price list, plus the daily list of every Steam game (prices/apps/<letter>.json).
//  • "Ist Papaplatte live?" – the open DecAPI service (decapi.me, no account, no key): uptime, title and game of a Twitch channel.
//  • "Was ist das neueste Video von Papaplatte?" – the open API of public Invidious instances (open-source YouTube front end,
//    no account, no key; only instances that allow browsers). Only the channel name is sent.
// Both are asked only for exactly these questions, results are kept for a while, so this costs nearly nothing.
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";
import { loadCatalogPart, loadSteamIndex, lookup, type SteamIndex } from "./steam-index";

const reply = (text: string, actions: AssistantAction[], sources: string[]): AssistantReply => ({ text, actions, sources, suggestions: [], mode: "device" });
const link = (label: string, url: string): AssistantAction => ({ kind: "openUrl", label, params: { url } });
const euro = (cents: number) => (cents / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

// ---------------------------------------------------------------- Steam: a game for a budget

/** "Spiel für 10 Euro auf Steam", "Steam-Spiele unter 5 €", "gutes Game bis 15 Euro" → the budget in cents; null = another question. */
export function steamBudget(q: string): number | null {
  const s = q.toLowerCase();
  if (!/\b(spiele?|games?|steam)\b/.test(s)) return null;
  const m = s.match(/(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:€|euro\b|eur\b|euros?\b)/) ?? s.match(/(?:€)\s*(\d{1,3}(?:[.,]\d{1,2})?)/);
  if (!m) return /\b(kostenlos|gratis|free)\w*\b/.test(s) && /\b(steam|spiele?|games?)\b/.test(s) && /\b(such|find|empfiehl|zeig|gib|welche|was)\w*/.test(s) ? 0 : null;
  const v = Number(m[1].replace(",", "."));
  return Number.isFinite(v) && v >= 0 && v <= 500 ? Math.round(v * 100) : null;
}

/** Up to five popular games that cost at most the budget today (0 = free games), best known first. */
export function pickBudgetGames(index: SteamIndex, maxCents: number, n = 5) {
  return index.items
    .filter((r) => r[2] != null && (maxCents === 0 ? r[2] === 0 : r[2] > 0 && r[2] <= maxCents) && r[1])
    .slice(0, n)
    .map((r) => ({ appId: r[0], name: r[1], cents: r[2] as number, discount: r[4] }));
}

export async function steamBudgetAnswer(maxCents: number, fetcher: typeof fetch = fetch): Promise<AssistantReply | null> {
  const index = await loadSteamIndex("de", fetcher);
  if (!index) return null;
  const games = pickBudgetGames(index, maxCents);
  const when = new Date(index.updatedAt).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const src = t("Steam-Preisliste (Stand {when})", { when });
  if (!games.length) return reply(t("In der Steam-Liste beliebter Spiele kostet gerade keins höchstens {p}.", { p: euro(maxCents) }), [link(t("Steam-Angebote öffnen"), "https://store.steampowered.com/specials")], [src]);
  const lines = games.map((g, i) => `${i + 1}. ${g.name} – ${g.cents === 0 ? t("kostenlos") : euro(g.cents)}${g.discount > 0 ? ` (−${g.discount} %)` : ""}`);
  const head = maxCents === 0 ? t("Beliebte kostenlose Spiele auf Steam:") : t("Beliebte Spiele auf Steam für höchstens {p} (heutige Preise):", { p: euro(maxCents) });
  return reply(`${head}\n${lines.join("\n")}`, games.slice(0, 3).map((g) => link(g.name, `https://store.steampowered.com/app/${g.appId}/`)), [src]);
}

// ---------------------------------------------------------------- Steam: the price of one game

/** "Was kostet Elden Ring auf Steam?", "Preis von Hades 2", "Wie teuer ist Stardew Valley?" → the game; null = another question. */
export function steamPriceGame(q: string): string | null {
  const s = q.trim().replace(/[?!.]+$/, "");
  const m = s.match(/^(?:was|wieviel|wie\s*viel)\s+kostet\s+(?:gerade\s+|aktuell\s+|eigentlich\s+)?(.{2,60}?)(?:\s+(?:auf|bei|im)\s+steam(?:\s+gerade|\s+aktuell)?)?$/i)
    ?? s.match(/^(?:wie\s+teuer\s+ist|preis\s+(?:von|für))\s+(.{2,60}?)(?:\s+(?:auf|bei|im)\s+steam)?$/i)
    ?? s.match(/^steam[- ]?preis\s+(?:von|für)\s+(.{2,60})$/i);
  if (!m) return null;
  const name = m[1].replace(/^(?:das\s+spiel|das|der|die)\s+/i, "").trim();
  // "Was kostet ein Döner" is no game question; a game name has no article "ein/eine".
  return name.length >= 2 && !/^(eine?|einen?)\b/i.test(name) && !/€|\b(euro|strom|benzin|miete)\b/i.test(name) ? name : null;
}

export async function steamPriceAnswer(game: string, fetcher: typeof fetch = fetch): Promise<AssistantReply | null> {
  const popular = await loadSteamIndex("de", fetcher);
  let hit = popular ? lookup(popular, { title: game }) : null;
  let at = popular?.updatedAt;
  if (!hit) { const part = await loadCatalogPart(game, fetcher); if (part) { hit = lookup(part, { title: game }); at = part.updatedAt; } }
  if (!hit) return null;   // not found: the normal way answers (it says honestly that it cannot check)
  const when = at ? new Date(at).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
  const url = `https://store.steampowered.com/app/${hit.appId}/`;
  const text = hit.finalCents == null ? t("{g} ist auf Steam gerade nicht zu kaufen (noch nicht erschienen oder nicht mehr im Angebot).", { g: hit.name })
    : hit.finalCents === 0 ? t("{g} ist auf Steam kostenlos.", { g: hit.name })
    : hit.discountPercent > 0 && hit.initialCents ? t("{g} kostet auf Steam gerade {p} statt {o} (−{d} %).", { g: hit.name, p: euro(hit.finalCents), o: euro(hit.initialCents), d: hit.discountPercent })
    : t("{g} kostet auf Steam gerade {p}.", { g: hit.name, p: euro(hit.finalCents) });
  return reply(text, [link(t("Auf Steam öffnen"), url)], [t("Steam-Preisliste (Stand {when})", { when })]);
}

// ---------------------------------------------------------------- Twitch: is a channel live?

/** "Ist Papaplatte live?", "Streamt Gronkh gerade?", "Ist MontanaBlack gerade auf Twitch?" → the channel login; null = another question. */
export function twitchLiveChannel(q: string): string | null {
  const s = q.trim().replace(/[?!.]+$/, "");
  const m = s.match(/^ist\s+(.{3,40}?)\s+(?:gerade\s+|grad\s+|jetzt\s+|aktuell\s+)?(?:live|online)(?:\s+(?:auf|bei)\s+twitch)?$/i)
    ?? s.match(/^streamt\s+(.{3,40}?)\s+(?:gerade|grad|jetzt|aktuell|heute)(?:\s+(?:auf|bei)\s+twitch)?$/i)
    ?? s.match(/^ist\s+(.{3,40}?)\s+(?:gerade|grad|jetzt|aktuell)\s+(?:auf|bei)\s+twitch$/i)
    ?? s.match(/^is\s+(.{3,40}?)\s+(?:live|streaming)(?:\s+(?:now|right now|on twitch))?$/i);
  if (!m) return null;
  const login = m[1].replace(/\s+/g, "").toLowerCase();
  return /^[a-z0-9_]{3,25}$/.test(login) && !/^(der|die|das|es|er|sie|jarvis|steam|discord|youtube|twitch|meinpc|derpc)$/.test(login) ? login : null;
}

const decapi = async (fetcher: typeof fetch, what: string, login: string) => {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetcher(`https://decapi.me/twitch/${what}/${encodeURIComponent(login)}`, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r.ok) throw new Error(String(r.status));
    return (await r.text()).trim().slice(0, 200);
  } finally { clearTimeout(timer); }
};

/** "2 hours, 5 minutes" → "2 Stunden, 5 Minuten"; null when the text is no duration. */
export function germanUptime(v: string): string | null {
  const parts = v.toLowerCase().split(/,\s*|\s+and\s+/).map((x) => x.trim()).filter(Boolean);
  const de: Record<string, [string, string]> = { day: ["Tag", "Tage"], hour: ["Stunde", "Stunden"], minute: ["Minute", "Minuten"], second: ["Sekunde", "Sekunden"] };
  const out: string[] = [];
  for (const p of parts) {
    const m = p.match(/^(\d{1,4})\s+(day|hour|minute|second)s?$/);
    if (!m) return null;
    const n = Number(m[1]);
    out.push(`${n} ${de[m[2]][n === 1 ? 0 : 1]}`);
  }
  return out.length ? out.join(", ") : null;
}

export async function twitchLiveAnswer(login: string, fetcher: typeof fetch = fetch): Promise<AssistantReply> {
  const url = `https://www.twitch.tv/${login}`;
  let uptime: string;
  try { uptime = await decapi(fetcher, "uptime", login); }
  catch { return reply(t("Ich konnte bei Twitch gerade nicht nachsehen, ob {c} live ist.", { c: login }), [link(t("Kanal auf Twitch öffnen"), url)], [t("Twitch (Link)")]); }
  const src = [t("Twitch über DecAPI (ohne Konto, ohne Schlüssel)")];
  if (/not found|existiert nicht|no user|error/i.test(uptime)) return reply(t("Einen Twitch-Kanal „{c}“ habe ich nicht gefunden.", { c: login }), [], src);
  if (/offline/i.test(uptime)) return reply(t("{c} ist gerade nicht live auf Twitch.", { c: login }), [link(t("Kanal auf Twitch öffnen"), url)], src);
  // Live only when the answer really is a duration ("2 hours, 5 minutes"); anything else (empty, an error page) is no "live".
  const since = germanUptime(uptime);
  if (!since) return reply(t("Ich konnte bei Twitch gerade nicht nachsehen, ob {c} live ist.", { c: login }), [link(t("Kanal auf Twitch öffnen"), url)], src);
  const [title, game] = await Promise.all([decapi(fetcher, "title", login).catch(() => ""), decapi(fetcher, "game", login).catch(() => "")]);
  const clean = (v: string) => v.replace(/<[^>]*>/g, "").trim();
  const detail = [game && !/not found|error/i.test(game) ? t("spielt {g}", { g: clean(game) }) : "", title && !/not found|error/i.test(title) ? `„${clean(title)}“` : ""].filter(Boolean).join(" – ");
  return reply(`${t("{c} ist gerade live auf Twitch (seit {u})", { c: login, u: since })}${detail ? `: ${detail}` : ""}.`, [link(t("Stream ansehen"), url)], src);
}

// ---------------------------------------------------------------- YouTube: the newest video of a channel

/** "Was ist das neuste Video von Papaplatte?", "letztes Video von MrBeast", "Was hat Papaplatte zuletzt hochgeladen?" → the channel name. */
export function latestVideoChannel(q: string): string | null {
  const s = q.trim().replace(/[?!.]+$/, "");
  const m = s.match(/\b(?:neu(?:e|es|este|este?n|ste|stes|sten)?|letzte[sn]?|aktuellste[sn]?|j[üu]ngste[sn]?)\s+(?:youtube[- ]?)?(?:video|videos|upload|uploads|clip)\s+(?:von|vom|bei)\s+(.{2,60})$/i)
    ?? s.match(/\bwas\s+hat\s+(.{2,60}?)\s+(?:zuletzt|als letztes|neu|gerade)\s+(?:hochgeladen|gepostet|veröffentlicht)/i)
    ?? s.match(/\b(?:latest|newest|last)\s+(?:youtube\s+)?video\s+(?:from|by|of)\s+(.{2,60})$/i);
  if (!m) return null;
  const name = m[1].replace(/\s+(?:auf|on)\s+youtube$/i, "").replace(/^(?:dem|der|den)\s+/i, "").trim();
  return name.length >= 2 ? name : null;
}

export const INVIDIOUS = ["https://inv.nadeko.net", "https://invidious.nerdvpn.de", "https://yewtu.be", "https://invidious.privacyredirect.com"];
let instances: string[] | null = null;
let good = 0;
/** Instances that allow browsers (cors) from the public list, then the fixed ones – fetched once per visit. */
async function invidiousInstances(fetcher: typeof fetch): Promise<string[]> {
  if (instances) return instances;
  const found: string[] = [];
  try {
    const r = await fetcher("https://api.invidious.io/instances.json?sort_by=health", { credentials: "omit", referrerPolicy: "no-referrer" });
    if (r.ok) for (const e of (await r.json()) as unknown[]) {
      const info = Array.isArray(e) ? (e[1] as { api?: boolean; cors?: boolean; type?: string; uri?: string }) : null;
      if (info?.api && info.cors && info.type === "https" && typeof info.uri === "string" && /^https:\/\/[^/]+$/.test(info.uri.replace(/\/$/, ""))) found.push(info.uri.replace(/\/$/, ""));
      if (found.length >= 5) break;
    }
  } catch { /* list not reachable: the fixed ones */ }
  instances = [...new Set([...found, ...INVIDIOUS])];
  return instances;
}
/** For tests. */
export const resetLiveCaches = () => { instances = null; good = 0; videoCache.clear(); };

export interface LatestVideo { channel: string; title: string; url: string; published: number | null; publishedText: string }
const videoCache = new Map<string, { at: number; v: LatestVideo[] }>();
const ID = /^[A-Za-z0-9_-]{11}$/;
const CH = /^UC[A-Za-z0-9_-]{22}$/;
const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "");

async function getJson(fetcher: typeof fetch, url: string, ms = 6000): Promise<unknown> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetcher(url, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally { clearTimeout(timer); }
}

/** The newest videos of a channel (newest first, at most three). Throws when no instance answered. */
export async function latestVideos(channel: string, fetcher: typeof fetch = fetch): Promise<LatestVideo[]> {
  const key = norm(channel);
  const hit = videoCache.get(key);
  if (hit && Date.now() - hit.at < 15 * 60_000) return hit.v;
  const list = await invidiousInstances(fetcher);
  for (let i = 0; i < Math.min(list.length, 4); i++) {
    const base = list[(good + i) % list.length];
    try {
      const found = (await getJson(fetcher, `${base}/api/v1/search?type=channel&q=${encodeURIComponent(channel)}`)) as { type?: string; author?: string; authorId?: string; subCount?: number }[];
      const chans = (Array.isArray(found) ? found : []).filter((c) => c && c.type === "channel" && typeof c.authorId === "string" && CH.test(c.authorId)).slice(0, 5);
      if (!chans.length) continue;
      // The channel whose name matches best; among equals the biggest.
      const ch = chans.find((c) => norm(c.author ?? "") === key) ?? [...chans].sort((a, b) => (b.subCount ?? 0) - (a.subCount ?? 0)).find((c) => norm(c.author ?? "").includes(key) || key.includes(norm(c.author ?? ""))) ?? chans[0];
      const raw = (await getJson(fetcher, `${base}/api/v1/channels/${ch.authorId}/latest`)) as unknown;
      const vids = (Array.isArray(raw) ? raw : (raw as { videos?: unknown[] })?.videos ?? []) as { title?: string; videoId?: string; published?: number; publishedText?: string; author?: string }[];
      const out = vids.filter((v) => v && typeof v.videoId === "string" && ID.test(v.videoId) && typeof v.title === "string" && v.title.trim())
        .sort((a, b) => (b.published ?? 0) - (a.published ?? 0)).slice(0, 3)
        .map((v) => ({ channel: (v.author ?? ch.author ?? channel).slice(0, 100), title: v.title!.trim().slice(0, 200), url: `https://www.youtube.com/watch?v=${v.videoId}`, published: typeof v.published === "number" && v.published > 0 ? v.published * 1000 : null, publishedText: typeof v.publishedText === "string" ? v.publishedText.slice(0, 40) : "" }));
      if (!out.length) continue;
      good = (good + i) % list.length;
      if (videoCache.size > 50) videoCache.clear();
      videoCache.set(key, { at: Date.now(), v: out });
      return out;
    } catch { /* next instance */ }
  }
  throw new Error("no instance");
}

function ago(ms: number, now = Date.now()): string {
  const h = Math.max(0, Math.round((now - ms) / 3_600_000));
  if (h < 1) return t("vor weniger als einer Stunde");
  if (h < 48) return t("vor {n} Stunden", { n: h });
  return t("vor {n} Tagen", { n: Math.round(h / 24) });
}

export async function latestVideoAnswer(channel: string, fetcher: typeof fetch = fetch, now = Date.now()): Promise<AssistantReply> {
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(channel)}`;
  let vids: LatestVideo[];
  try { vids = await latestVideos(channel, fetcher); }
  catch { return reply(t("Ich konnte die YouTube-Videos von {c} gerade nicht abrufen (die offenen Dienste antworten nicht). Hier ist die Suche:", { c: channel }), [link(t("Auf YouTube suchen"), search)], [t("YouTube-Suche (Link)")]); }
  const [first, ...more] = vids;
  const when = first.published ? ` (${ago(first.published, now)})` : "";
  const rest = more.length ? `\n${t("Davor:")} ${more.map((v) => `„${v.title}“`).join(", ")}` : "";
  return reply(`${t("Das neueste Video von {c}:", { c: first.channel })} „${first.title}“${when}.${rest}`, vids.map((v, i) => link(i === 0 ? t("Video ansehen") : v.title.slice(0, 40), v.url)), [t("YouTube über Invidious (ohne Konto, ohne Schlüssel)")]);
}

/** A live answer for this question, or null when it is none of these questions (or the data is not reachable – then the normal way answers). */
export async function liveAnswer(question: string, fetcher: typeof fetch = fetch): Promise<AssistantReply | null> {
  const exact = await (await import("./quick-answers")).exactAnswer(question, fetcher).catch(() => null);
  if (exact) return exact;
  const ch = latestVideoChannel(question);
  if (ch) return latestVideoAnswer(ch, fetcher);
  const budget = steamBudget(question);
  if (budget != null) return steamBudgetAnswer(budget, fetcher).catch(() => null);
  const live = twitchLiveChannel(question);
  if (live) return twitchLiveAnswer(live, fetcher);
  const game = steamPriceGame(question);
  if (game) { const a = await steamPriceAnswer(game, fetcher).catch(() => null); if (a) return a; }
  // Prices across stores and free games (CheapShark, GamerPower; key shops as links).
  const { dealGame, asksFreeGames, gameDealsAnswer } = await import("./game-deals");
  if (dealGame(question) || asksFreeGames(question)) { const d = await gameDealsAnswer(question, fetcher).catch(() => null); if (d) return d; }
  // Own data and open APIs: chess ratings, clock, calculator, Wikipedia (see quick-answers.ts).
  const { quickAnswer } = await import("./quick-answers");
  return quickAnswer(question, fetcher).catch(() => null);
}
