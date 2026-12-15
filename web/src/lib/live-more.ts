// More live, short-lived facts without a key and without the PC (all open APIs that browsers may call):
//  • Crypto prices (CoinGecko), world clocks (this device's time zone database), public holidays (Nager.Date),
//    the ISS right now (wheretheiss.at), earthquakes of the last day (USGS), the day's headlines (Tagesschau, else Wikipedia "In the news").
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";

type Fetcher = typeof fetch;
const reply = (text: string, sources: string[], actions: AssistantAction[] = []): AssistantReply => ({ text, actions, sources, suggestions: [], mode: "device" });
const link = (label: string, url: string): AssistantAction => ({ kind: "openUrl", label, params: { url } });
async function getJson<T>(url: string, f: Fetcher, ms = 6000): Promise<T> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  try { const r = await f(url, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(String(r.status)); return (await r.json()) as T; }
  finally { clearTimeout(timer); }
}

// ---------------------------------------------------------------- Crypto

const COINS: Record<string, [string, string]> = { bitcoin: ["bitcoin", "Bitcoin"], btc: ["bitcoin", "Bitcoin"], ethereum: ["ethereum", "Ethereum"], eth: ["ethereum", "Ethereum"], solana: ["solana", "Solana"], dogecoin: ["dogecoin", "Dogecoin"], doge: ["dogecoin", "Dogecoin"], xrp: ["ripple", "XRP"], ripple: ["ripple", "XRP"], litecoin: ["litecoin", "Litecoin"], cardano: ["cardano", "Cardano"] };
export function coinQuery(q: string): [string, string] | null {
  const s = q.toLowerCase();
  if (!/\b(kurs|preis|wert|kostet|steht|wie\s+viel|wieviel|price)\b/.test(s)) return null;
  const m = s.match(/\b(bitcoin|btc|ethereum|eth|solana|dogecoin|doge|xrp|ripple|litecoin|cardano)\b/);
  return m ? COINS[m[1]] : null;
}
export async function cryptoAnswer(q: string, f: Fetcher = fetch): Promise<AssistantReply | null> {
  const c = coinQuery(q);
  if (!c) return null;
  try {
    const j = await getJson<Record<string, { eur?: number; usd?: number; eur_24h_change?: number }>>(`https://api.coingecko.com/api/v3/simple/price?ids=${c[0]}&vs_currencies=eur,usd&include_24hr_change=true`, f);
    const r = j[c[0]];
    if (!r?.eur) return null;
    const ch = r.eur_24h_change;
    return reply(t("{n} kostet gerade {e} € ({u} $){c}.", { n: c[1], e: r.eur.toLocaleString("de-DE", { maximumFractionDigits: r.eur < 10 ? 4 : 2 }), u: (r.usd ?? 0).toLocaleString("en-US", { maximumFractionDigits: 2 }), c: typeof ch === "number" ? t(", in 24 Stunden {p} %", { p: (ch >= 0 ? "+" : "") + ch.toFixed(1).replace(".", ",") }) : "" }), [t("CoinGecko (frei, ohne Konto)")], [link(t("Auf CoinGecko ansehen"), `https://www.coingecko.com/de/munze/${c[0]}`)]);
  } catch { return null; }
}

// ---------------------------------------------------------------- World clock

const ZONES: Record<string, [string, string]> = { tokio: ["Asia/Tokyo", "Tokio"], tokyo: ["Asia/Tokyo", "Tokio"], "new york": ["America/New_York", "New York"], newyork: ["America/New_York", "New York"], london: ["Europe/London", "London"], paris: ["Europe/Paris", "Paris"], berlin: ["Europe/Berlin", "Berlin"], "los angeles": ["America/Los_Angeles", "Los Angeles"], sydney: ["Australia/Sydney", "Sydney"], moskau: ["Europe/Moscow", "Moskau"], peking: ["Asia/Shanghai", "Peking"], shanghai: ["Asia/Shanghai", "Shanghai"], dubai: ["Asia/Dubai", "Dubai"], istanbul: ["Europe/Istanbul", "Istanbul"], seoul: ["Asia/Seoul", "Seoul"], mumbai: ["Asia/Kolkata", "Mumbai"], indien: ["Asia/Kolkata", "Indien"], kalifornien: ["America/Los_Angeles", "Kalifornien"], chicago: ["America/Chicago", "Chicago"], toronto: ["America/Toronto", "Toronto"], rom: ["Europe/Rome", "Rom"], madrid: ["Europe/Madrid", "Madrid"], wien: ["Europe/Vienna", "Wien"], zürich: ["Europe/Zurich", "Zürich"], singapur: ["Asia/Singapore", "Singapur"], "hong kong": ["Asia/Hong_Kong", "Hongkong"], hongkong: ["Asia/Hong_Kong", "Hongkong"], "rio": ["America/Sao_Paulo", "Rio"], kairo: ["Africa/Cairo", "Kairo"], bangkok: ["Asia/Bangkok", "Bangkok"] };
export function worldClockAnswer(q: string, now = new Date()): AssistantReply | null {
  const m = q.toLowerCase().replace(/[?!.]+$/, "").match(/^(?:wie\s+sp[äa]t|wieviel\s+uhr|wie\s+viel\s+uhr|wie\s+sp[äa]t\s+ist\s+es|welche\s+uhrzeit)\s+(?:ist\s+es\s+)?(?:gerade\s+|jetzt\s+)?(?:in|bei)\s+(.{3,25})$/);
  const z = m && ZONES[m[1].trim()];
  if (!z) return null;
  const time = new Intl.DateTimeFormat("de-DE", { timeZone: z[0], hour: "2-digit", minute: "2-digit", weekday: "long" }).format(now);
  return reply(t("In {c} ist es {z} Uhr.", { c: z[1], z: time }), [t("Zeitzonen-Datenbank dieses Geräts")]);
}

// ---------------------------------------------------------------- Public holidays

export async function holidayAnswer(q: string, f: Fetcher = fetch, now = new Date()): Promise<AssistantReply | null> {
  if (!/\b(feiertag\w*|freier tag)\b/i.test(q) || !/\b(n[aä]chste\w*|wann|kommende\w*|demnächst)\b/i.test(q)) return null;
  try {
    const year = now.getFullYear(), today = now.toISOString().slice(0, 10);
    const list = [...await getJson<{ date: string; localName: string }[]>(`https://date.nager.at/api/v3/PublicHolidays/${year}/DE`, f), ...await getJson<{ date: string; localName: string }[]>(`https://date.nager.at/api/v3/PublicHolidays/${year + 1}/DE`, f).catch(() => [])];
    const next = list.filter((h) => h.date >= today).slice(0, 3);
    if (!next.length) return null;
    const day0 = (s: string) => new Date(s + "T00:00:00").getTime();
    return reply(t("Die nächsten Feiertage in Deutschland:") + "\n" + next.map((h) => { const n = Math.round((day0(h.date) - day0(today)) / 86_400_000); return `• ${h.localName} – ${new Date(h.date + "T00:00:00").toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })} (${n === 0 ? t("heute") : t("in {n} Tagen", { n })})`; }).join("\n"), [t("Nager.Date (bundesweite Feiertage; regionale können abweichen)")]);
  } catch { return null; }
}

// ---------------------------------------------------------------- ISS

export async function issAnswer(q: string, f: Fetcher = fetch): Promise<AssistantReply | null> {
  if (!/\b(iss|raumstation)\b/i.test(q) || !/\b(wo|position|gerade|aktuell\w*|jetzt)\b/i.test(q)) return null;
  try {
    const j = await getJson<{ latitude: number; longitude: number; altitude: number; velocity: number; visibility?: string }>("https://api.wheretheiss.at/v1/satellites/25544", f);
    if (typeof j.latitude !== "number") return null;
    const ns = j.latitude >= 0 ? "N" : "S", ew = j.longitude >= 0 ? "O" : "W";
    return reply(t("Die ISS ist gerade bei {a}° {ns}, {b}° {ew} – in {h} km Höhe mit {v} km/h.", { a: Math.abs(j.latitude).toFixed(1), ns, b: Math.abs(j.longitude).toFixed(1), ew, h: Math.round(j.altitude), v: Math.round(j.velocity).toLocaleString("de-DE") }), [t("wheretheiss.at (frei, ohne Konto)")], [link(t("Live-Karte"), "https://wheretheiss.at/")]);
  } catch { return null; }
}

// ---------------------------------------------------------------- Earthquakes

export async function quakeAnswer(q: string, f: Fetcher = fetch): Promise<AssistantReply | null> {
  if (!/\berdbeben\b/i.test(q)) return null;
  try {
    const j = await getJson<{ features: { properties: { mag: number; place: string; time: number; url: string } }[] }>("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson", f);
    const top = [...j.features].sort((a, b) => b.properties.mag - a.properties.mag).slice(0, 3);
    if (!top.length) return reply(t("In den letzten 24 Stunden gab es weltweit kein Erdbeben ab Stärke 4,5."), [t("USGS (frei, ohne Konto)")]);
    return reply(t("Stärkste Erdbeben der letzten 24 Stunden:") + "\n" + top.map((e) => `• M ${e.properties.mag.toFixed(1).replace(".", ",")} – ${e.properties.place} (${new Date(e.properties.time).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr)`).join("\n"), [t("USGS (frei, ohne Konto)")], top.slice(0, 1).map((e) => link(t("Details"), e.properties.url)));
  } catch { return null; }
}

// ---------------------------------------------------------------- Headlines

export const asksNews = (q: string) => /\b(nachrichten|news|schlagzeilen|was ist (?:heute )?passiert|was gibt'?s neues in der welt)\b/i.test(q) && !/\b(hacker|tech|spiel\w*|game\w*|gaming|steam|patch|update)\b/i.test(q);
export async function newsAnswer(f: Fetcher = fetch): Promise<AssistantReply | null> {
  try {
    const j = await getJson<{ news?: { title?: string; shareURL?: string }[] }>("https://www.tagesschau.de/api2u/homepage/", f);
    const items = (j.news ?? []).filter((n) => n.title).slice(0, 5);
    if (items.length) return reply(t("Aktuelle Schlagzeilen (Tagesschau):") + "\n" + items.map((n, i) => `${i + 1}. ${n.title}`).join("\n"), [t("Tagesschau (offene Schnittstelle)")], items.slice(0, 2).filter((n) => n.shareURL).map((n) => link(String(n.title).slice(0, 40), n.shareURL!)));
  } catch { /* the second source */ }
  try {
    const d = new Date();
    const j = await getJson<{ news?: { story?: string }[] }>(`https://en.wikipedia.org/api/rest_v1/feed/featured/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`, f);
    const items = (j.news ?? []).map((n) => (n.story ?? "").replace(/<[^>]*>/g, "").replace(/&[a-z#0-9]+;/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 5);
    return items.length ? reply(t("Aktuelle Meldungen (Wikipedia „In the news“, englisch):") + "\n" + items.map((n, i) => `${i + 1}. ${n}`).join("\n"), [t("Wikipedia „In the news“")]) : null;
  } catch { return null; }
}

/** The first live answer that applies (cheap checks first). */
export async function liveMoreAnswer(q: string, f: Fetcher = fetch): Promise<AssistantReply | null> {
  const w = worldClockAnswer(q); if (w) return w;
  if (coinQuery(q)) { const c = await cryptoAnswer(q, f); if (c) return c; }
  const h = await holidayAnswer(q, f); if (h) return h;
  const i = await issAnswer(q, f); if (i) return i;
  const e = await quakeAnswer(q, f); if (e) return e;
  return asksNews(q) ? newsAnswer(f) : null;
}
