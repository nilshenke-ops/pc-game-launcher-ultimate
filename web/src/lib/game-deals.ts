// Game prices and deals WITHOUT a key and without the PC, as far as honest open sources go:
//  • CheapShark (open API): today's prices of one game across ~30 official stores (Steam, Epic, GOG, Humble, Fanatical, Green Man Gaming …).
//  • GamerPower (open API): games that are free or giveaways right now (Steam, Epic, GOG, …).
//  • Key shops (Eneba, Instant Gaming, Gamivo, Kinguin, K4G, Allkeyshop) and the Xbox/PlayStation stores have NO open price API and block
//    browsers – JARVIS cannot read their prices and says so; he opens the search for the game there instead.
// Results are kept for ten minutes, so repeated questions answer at once.
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";

type Fetcher = typeof fetch;
const reply = (text: string, sources: string[], actions: AssistantAction[] = []): AssistantReply => ({ text, actions, sources, suggestions: [], mode: "device" });
const link = (label: string, url: string): AssistantAction => ({ kind: "openUrl", label, params: { url } });

const cache = new Map<string, { at: number; v: unknown }>();
export const resetDealCache = () => cache.clear();
async function getJson<T>(url: string, f: Fetcher, ms = 6000): Promise<T> {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.v as T;
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await f(url, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r.ok) throw new Error(String(r.status));
    const v = (await r.json()) as T;
    if (cache.size > 80) cache.clear();
    cache.set(url, { at: Date.now(), v });
    return v;
  } finally { clearTimeout(timer); }
}

// ---------------------------------------------------------------- questions

const SHOPS = "steam|epic(?:\\s*games)?|xbox|game\\s*pass|playstation|ps\\s?store|gog|humble|fanatical|eneba|instant[\\s-]*gaming|gamivo|kinguin|k4g|steam\\s*for\\s*key|allkeyshop|green\\s*man\\s*gaming|gmg|key\\s*shops?|keys?";
const clean = (s: string) => s.replace(/\b(?:aktuell|gerade|heute|eigentlich|am\s+besten|am\s+günstigsten|günstig\w*|billig\w*|bitte|mal)\b/gi, " ").replace(/\s+/g, " ").replace(/^(?:das\s+spiel|den|dem|der|die|das)\s+/i, "").trim();

/** "Preisvergleich für Elden Ring", "Wo kaufe ich Hades 2 günstig?", "Was kostet Cyberpunk bei Eneba?" → the game; null = another question. */
export function dealGame(q: string): string | null {
  const s = q.trim().replace(/[?!.]+$/, "");
  const m = s.match(/^(?:preisvergleich|bester\s+preis|günstigste[rn]?\s+preis|deals?|angebote?|rabatte?|sales?)\s+(?:für|von|zu|bei|auf)\s+(.{2,60})$/i)
    ?? s.match(/^wo\s+(?:kaufe|bekomme|finde|kriege)\s+ich\s+(.{2,60}?)\s+(?:am\s+)?(?:günstig\w*|billig\w*|am\s+besten|zum\s+besten\s+preis)$/i)
    ?? s.match(/^(.{2,60}?)\s+(?:günstig|billig)\s+(?:kaufen|kriegen|bekommen)$/i)
    ?? s.match(new RegExp(`^(?:was|wie\\s*viel|wieviel)\\s+kostet\\s+(.{2,60}?)\\s+(?:bei|auf|im|in|für)\\s+(?:${SHOPS})(?:\\s+store)?$`, "i"))
    ?? s.match(/^(?:gibt\s+es|gibt's)\s+(.{2,60}?)\s+(?:gerade\s+)?(?:im\s+angebot|reduziert|im\s+sale)$/i)
    ?? s.match(/^ist\s+(.{2,60}?)\s+(?:gerade\s+)?(?:im\s+angebot|reduziert|im\s+sale)$/i);
  if (!m) return null;
  const name = clean(m[1]);
  return name.length >= 2 && !/^(eine?|einen?|etwas|was)\b/i.test(name) && !new RegExp(`^(?:${SHOPS})$`, "i").test(name) ? name : null;
}

export const asksFreeGames = (q: string) => /\b(kostenlos\w*|gratis|free|geschenkt\w*|verschenk\w*)\b/i.test(q) && /\b(spiele?|games?|epic|steam|gog|giveaways?)\b/i.test(q) && /\b(gerade|aktuell\w*|heute|diese\s+woche|jetzt|gibt|welche|was|aktion\w*)\b/i.test(q);

// ---------------------------------------------------------------- CheapShark

interface CsStore { storeID: string; storeName: string }
const STORES = "https://www.cheapshark.com/api/1.0/stores";
let storeNames: Map<string, string> | null = null;
async function stores(f: Fetcher): Promise<Map<string, string>> {
  if (storeNames) return storeNames;
  const list = await getJson<CsStore[]>(STORES, f);
  storeNames = new Map(list.map((s) => [s.storeID, s.storeName]));
  return storeNames;
}
export const resetStores = () => { storeNames = null; };

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export function storeSearchLinks(game: string): AssistantAction[] {
  const q = encodeURIComponent(game);
  return [
    link("Eneba", `https://www.eneba.com/store/all?text=${q}`),
    link("Instant Gaming", `https://www.instant-gaming.com/de/suche/?q=${q}`),
    link("Gamivo", `https://www.gamivo.com/search/${q}`),
    link("Kinguin", `https://www.kinguin.net/listing?phrase=${q}`),
    link("Allkeyshop", `https://www.allkeyshop.com/blog/catalogue/search-${q}/`),
    link("Xbox Store", `https://www.xbox.com/de-DE/search?q=${q}`),
    link("Epic Games", `https://store.epicgames.com/de/browse?q=${q}`),
  ];
}

export async function dealsAnswer(game: string, f: Fetcher = fetch): Promise<AssistantReply> {
  const links = storeSearchLinks(game);
  const note = t("Eneba, Instant Gaming, Gamivo, Kinguin & Co. bieten keine offene Preisschnittstelle – deren Preise kann ich nicht auslesen. Über die Knöpfe öffnest du die Suche dort. Vorsicht bei Keys von Drittanbietern: Prüfe Bewertungen des Verkäufers und die Region (z. B. „Global“ oder „EU“).");
  try {
    const found = await getJson<{ gameID: string; external: string; cheapest: string }[]>(`https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(game)}&limit=5`, f);
    const key = norm(game);
    const hit = found.find((g) => norm(g.external) === key) ?? found.find((g) => norm(g.external).includes(key)) ?? found[0];
    if (!hit) return reply(`${t("Zu „{g}“ habe ich in den offenen Preislisten nichts gefunden.", { g: game })}\n${note}`, [t("CheapShark (offene Preisliste)")], links);
    const [info, names] = await Promise.all([getJson<{ info: { title: string }; cheapestPriceEver?: { price: string }; deals: { storeID: string; price: string; retailPrice: string; savings: string; dealID: string }[] }>(`https://www.cheapshark.com/api/1.0/games?id=${hit.gameID}`, f), stores(f).catch(() => new Map<string, string>())]);
    const deals = [...info.deals].sort((a, b) => Number(a.price) - Number(b.price)).slice(0, 5);
    if (!deals.length) return reply(`${t("Zu „{g}“ habe ich in den offenen Preislisten nichts gefunden.", { g: game })}\n${note}`, [t("CheapShark (offene Preisliste)")], links);
    // CheapShark prices are in US dollars; best effort conversion to euro (ECB rate), otherwise dollars only.
    let rate = 0;
    try { rate = (await getJson<{ rates?: { EUR?: number } }>("https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR", f)).rates?.EUR ?? 0; } catch { /* dollars only */ }
    const money = (usd: string) => rate ? `${(Number(usd) * rate).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} € (≈ ${usd} $)` : `${usd} $`;
    const lines = deals.map((d) => `• ${names.get(d.storeID) ?? t("Shop {n}", { n: d.storeID })}: ${money(d.price)}${Number(d.savings) >= 1 ? ` (−${Math.round(Number(d.savings))} %)` : ""}`);
    const ever = info.cheapestPriceEver?.price ? `\n${t("Bisheriger Bestpreis: {p}.", { p: money(info.cheapestPriceEver.price) })}` : "";
    const acts = [...deals.slice(0, 2).map((d) => link(t("Zum Angebot: {s}", { s: names.get(d.storeID) ?? d.storeID }), `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(d.dealID)}`)), ...links];
    return reply(`${t("Günstigste Preise für {g} bei offiziellen Shops (heute):", { g: info.info.title })}\n${lines.join("\n")}${ever}\n\n${note}`, [t("CheapShark (offene Preisliste, Preise in US-Dollar umgerechnet)")], acts);
  } catch { return reply(`${t("Die offene Preisliste ist gerade nicht erreichbar.")}\n${note}`, [], links); }
}

// ---------------------------------------------------------------- GamerPower: free games right now

export async function freeGamesAnswer(q: string, f: Fetcher = fetch): Promise<AssistantReply | null> {
  const s = q.toLowerCase();
  const platform = /epic/.test(s) ? "epic-games-store" : /steam/.test(s) ? "steam" : /gog/.test(s) ? "gog" : "pc";
  try {
    const list = await getJson<{ title: string; worth?: string; end_date?: string; open_giveaway_url?: string; type?: string; platforms?: string }[]>(`https://www.gamerpower.com/api/giveaways?platform=${platform}&type=game&sort-by=popularity`, f);
    const items = (Array.isArray(list) ? list : []).slice(0, 6);
    if (!items.length) return null;
    const when = (d?: string) => { const x = d && d !== "N/A" ? new Date(d.replace(" ", "T")) : null; return x && !Number.isNaN(x.getTime()) ? t(" – bis {d}", { d: x.toLocaleDateString("de-DE") }) : ""; };
    return reply(t("Gerade kostenlos zu haben:") + "\n" + items.map((g) => `• ${g.title}${g.worth && g.worth !== "N/A" ? ` (${t("sonst {w}", { w: g.worth })})` : ""}${when(g.end_date)}`).join("\n"), [t("GamerPower (offene Liste kostenloser Spiele)")], items.slice(0, 3).filter((g) => g.open_giveaway_url).map((g) => link(g.title.slice(0, 40), g.open_giveaway_url!)));
  } catch { return null; }
}

export async function gameDealsAnswer(q: string, f: Fetcher = fetch): Promise<AssistantReply | null> {
  if (asksFreeGames(q)) return freeGamesAnswer(q, f);
  const g = dealGame(q);
  return g ? dealsAnswer(g, f) : null;
}
