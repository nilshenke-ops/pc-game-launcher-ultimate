// Instant answers without a key, without the PC and without an AI: JARVIS looks at THIS device's own data and at open APIs.
//  • "Wie viel Elo habe ich in Lichess und Chess.com?" – the accounts saved in the chess page, public rating APIs.
//  • "Wie spät ist es?", "Welcher Tag ist heute?", "Wie viele Tage bis Weihnachten?" – the device clock.
//  • "Was ist 15 % von 80?", "12 * 7 + 3" – a small, safe calculator (no eval).
//  • "Wer war Albert Einstein?", "Was ist ein Quasar?" – the first paragraph of the German Wikipedia (open REST API).
import { t } from "./i18n";
import type { AssistantAction, AssistantReply } from "./assistant";
import { readJson } from "./rpc";
import { lichessAuth } from "./lichess-play";
import { asksWeather, homePlace, weatherFor } from "./weather";

const reply = (text: string, sources: string[], actions: AssistantAction[] = []): AssistantReply => ({ text, actions, sources, suggestions: [], mode: "device" });
const link = (label: string, url: string): AssistantAction => ({ kind: "openUrl", label, params: { url } });

async function getJson<T>(url: string, f: typeof fetch, ms = 6000): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await f(url, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json()) as T;
  } finally { clearTimeout(timer); }
}

// ---------------------------------------------------------------- Chess ratings

export const asksChessRating = (q: string) => /\b(elo|wertung|rating|dwz)\b/i.test(q) && /\b(lichess|chess\.?com|schach)\b/i.test(q) && /\b(ich|mein\w*|meine[nrm]?)\b/i.test(q);

const stored = (key: string): string => { try { const v = readJson<string>(key); return typeof v === "string" ? v.trim() : ""; } catch { return ""; } };
const LI = /^[A-Za-z0-9_-]{2,30}$/, CC = /^[A-Za-z0-9_-]{3,25}$/;

export async function chessRatingAnswer(q: string, f: typeof fetch = fetch, lichessLogin = ""): Promise<AssistantReply | null> {
  const s = q.toLowerCase();
  const wantLi = /lichess/.test(s) || !/chess\.?com/.test(s), wantCc = /chess\.?com/.test(s) || !/lichess/.test(s);
  const li = lichessLogin || stored("pgl.mg.ch.liAccount"), cc = stored("pgl.mg.ch.ccAccount");
  const lines: string[] = [], missing: string[] = [], src: string[] = [], acts: AssistantAction[] = [];
  const jobs: Promise<void>[] = [];
  if (wantLi) {
    if (!LI.test(li)) missing.push("Lichess");
    else jobs.push(getJson<{ perfs?: Record<string, { rating?: number; games?: number; prov?: boolean }> }>(`https://lichess.org/api/user/${encodeURIComponent(li)}`, f).then((u) => {
      const names: Record<string, string> = { bullet: "Bullet", blitz: "Blitz", rapid: "Rapid", classical: "Klassisch", puzzle: t("Aufgaben") };
      const parts = Object.entries(names).flatMap(([k, n]) => { const p = u.perfs?.[k]; return p?.rating && (p.games ?? 1) > 0 ? [`${n} ${p.rating}${p.prov ? "?" : ""}`] : []; });
      lines.push(`Lichess (${li}): ${parts.length ? parts.join(" · ") : t("noch keine Wertung")}`); src.push("Lichess"); acts.push(link(t("Lichess-Profil"), `https://lichess.org/@/${li}`));
    }).catch(() => { lines.push(t("Lichess ({u}): gerade nicht erreichbar", { u: li })); }));
  }
  if (wantCc) {
    if (!CC.test(cc)) missing.push("Chess.com");
    else jobs.push(getJson<Record<string, { last?: { rating: number } } | undefined>>(`https://api.chess.com/pub/player/${encodeURIComponent(cc.toLowerCase())}/stats`, f).then((st) => {
      const parts = ([["chess_bullet", "Bullet"], ["chess_blitz", "Blitz"], ["chess_rapid", "Rapid"], ["chess_daily", t("Täglich")]] as const).flatMap(([k, n]) => { const r = st[k]?.last?.rating; return r ? [`${n} ${r}`] : []; });
      lines.push(`Chess.com (${cc}): ${parts.length ? parts.join(" · ") : t("noch keine Wertung")}`); src.push("Chess.com"); acts.push(link(t("Chess.com-Profil"), `https://www.chess.com/member/${cc}`));
    }).catch(() => { lines.push(t("Chess.com ({u}): gerade nicht erreichbar", { u: cc })); }));
  }
  await Promise.all(jobs);
  if (!lines.length && !missing.length) return null;
  const tip = missing.length ? `\n${t("Für {n} ist noch kein Name gespeichert – trag ihn im Schach unter „Konto“ ein, dann kann ich nachsehen.", { n: missing.join(" / ") })}` : "";
  if (!lines.length) return reply(tip.trim(), [], [link(t("Schach öffnen"), "#/schach")]);
  return reply(lines.join("\n") + tip, src.map((x) => t("{s} (öffentliche Wertung, ohne Anmeldung)", { s: x })), acts);
}

// ---------------------------------------------------------------- Date & time

const DAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** Easter Sunday (Gauss) – for "wie lange bis Ostern". */
export function easter(y: number): Date {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da);
}
const EVENTS: [RegExp, string, (y: number) => Date][] = [
  [/weihnacht/, "Weihnachten", (y) => new Date(y, 11, 24)], [/silvester|neujahr/, "Silvester", (y) => new Date(y, 11, 31)],
  [/ostern/, "Ostern", easter], [/halloween/, "Halloween", (y) => new Date(y, 9, 31)], [/valentin/, "Valentinstag", (y) => new Date(y, 1, 14)],
];

export function timeAnswer(q: string, now = new Date()): AssistantReply | null {
  const s = q.toLowerCase().replace(/[?!.]+$/, "").trim();
  const src = [t("Uhr dieses Geräts")];
  const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  if (/^(wie sp[äa]t|wieviel uhr|wie viel uhr|welche uhrzeit|was ist die uhrzeit)\b/.test(s)) return reply(t("Es ist {z} Uhr.", { z: now.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) }), src);
  if (/^(welcher|was f[üu]r ein) (tag|wochentag)|^(welches|was ist (das|heute für ein)) datum|^den wievielten|^was ist heute\b|^welcher tag ist heute/.test(s)) return reply(t("Heute ist {d}, der {n}. {m} {y}.", { d: DAYS[now.getDay()], n: now.getDate(), m: MONTHS[now.getMonth()], y: now.getFullYear() }), src);
  const m = s.match(/(?:wie\s+(?:viele?\s+tage?|lange)|wann)\s+(?:noch\s+)?(?:bis|ist)\s+(.+)$/);
  if (m) {
    for (const [re, name, at] of EVENTS) if (re.test(m[1])) {
      let d = at(now.getFullYear());
      if (day0(d) < day0(now)) d = at(now.getFullYear() + 1);
      const n = Math.round((day0(d) - day0(now)) / 86_400_000);
      return reply(n === 0 ? t("{e} ist heute!", { e: name }) : t("Bis {e} sind es noch {n} Tage ({w}, {d}.{mo}.).", { e: name, n, w: DAYS[d.getDay()], d: d.getDate(), mo: d.getMonth() + 1 }), src);
    }
  }
  return null;
}

// ---------------------------------------------------------------- Calculator

/** A tiny recursive-descent parser: + − * / ^ ( ) and decimal numbers. No eval, nothing else is accepted. */
export function calc(expr: string): number | null {
  const src = expr.replace(/,/g, ".").replace(/[x×·]/gi, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\s+/g, "");
  if (!/^[0-9+\-*/^().]+$/.test(src) || src.length > 80) return null;
  let i = 0;
  const peek = () => src[i];
  function num(): number { if (peek() === "(") { i++; const v = add(); if (peek() !== ")") throw new Error("x"); i++; return v; } if (peek() === "-") { i++; return -pow(); } const m = /^\d+(?:\.\d+)?/.exec(src.slice(i)); if (!m) throw new Error("x"); i += m[0].length; return Number(m[0]); }
  function pow(): number { const b = num(); if (peek() === "^") { i++; return Math.pow(b, pow()); } return b; }
  function mul(): number { let v = pow(); while (peek() === "*" || peek() === "/") { const o = src[i++]; const r = pow(); v = o === "*" ? v * r : v / r; } return v; }
  function add(): number { let v = mul(); while (peek() === "+" || peek() === "-") { const o = src[i++]; const r = mul(); v = o === "+" ? v + r : v - r; } return v; }
  try { const v = add(); return i === src.length && Number.isFinite(v) ? v : null; } catch { return null; }
}
const fmt = (n: number) => (Math.abs(n) >= 1e15 ? n.toExponential(4) : n.toLocaleString("de-DE", { maximumFractionDigits: 6 }));

export function calcAnswer(q: string): AssistantReply | null {
  const s = q.toLowerCase().trim().replace(/[?=.!]+$/, "").replace(/^jarvis,?\s+/, "").replace(/^(?:was ist|wie viel ist|wieviel ist|wie viel sind|rechne|berechne|was sind|was ergibt)\s+/, "").replace(/(?<=\d\s*)\s(mal|plus|minus|geteilt durch|durch|hoch)\s(?=\s*\d)/g, (_, w: string) => ({ mal: "*", plus: "+", minus: "-", "geteilt durch": "/", durch: "/", hoch: "^" })[w]!).trim();
  const src = [t("Rechner in der App")];
  const pct = s.match(/^(\d+(?:[.,]\d+)?)\s*(?:%|prozent)\s*(?:von|aus)\s*(\d+(?:[.,]\d+)?)$/);
  if (pct) { const a = Number(pct[1].replace(",", ".")), b = Number(pct[2].replace(",", ".")); return reply(t("{p} % von {b} sind {r}.", { p: fmt(a), b: fmt(b), r: fmt((a * b) / 100) }), src); }
  const sq = s.match(/^(?:die\s+)?wurzel\s+(?:aus|von)\s+(\d+(?:[.,]\d+)?)$/);
  if (sq) return reply(t("Die Wurzel aus {a} ist {r}.", { a: sq[1], r: fmt(Math.sqrt(Number(sq[1].replace(",", ".")))) }), src);
  if (/\d/.test(s) && /[+\-*/^x×÷]/i.test(s) && !/[a-wyzäöü]{2,}/i.test(s)) { const v = calc(s); if (v != null) return reply(`${s} = ${fmt(v)}`, src); }
  return null;
}

// ---------------------------------------------------------------- Weather (Open-Meteo, as plain text)

export async function weatherAnswer(q: string, f: typeof fetch = fetch): Promise<AssistantReply | null> {
  if (!asksWeather(q) || !/\b(wetter|regen\w*|schnee\w*|temperatur\w*|gewitter\w*|wärmer|kälter|sonnig\w*|bewölkt\w*)\b/i.test(q)) return null;
  const w = await weatherFor(q, { fetcher: f, home: homePlace() }).catch(() => null);
  if (!w) return null;
  const lines = w.brief.length ? w.brief : w.block.split("\n").slice(1).filter(Boolean);
  return lines.length ? reply(lines.join("\n"), [t("Open-Meteo (frei, ohne Konto)")], [link(t("Wetter-App öffnen"), "#/wetter")]) : null;
}

// ---------------------------------------------------------------- Currency (ECB rates via frankfurter.dev) and units

const CUR: Record<string, string> = { euro: "EUR", eur: "EUR", "€": "EUR", dollar: "USD", usd: "USD", "$": "USD", pfund: "GBP", gbp: "GBP", "£": "GBP", franken: "CHF", chf: "CHF", yen: "JPY", jpy: "JPY", zloty: "PLN", pln: "PLN", kronen: "SEK", sek: "SEK", lira: "TRY", "try": "TRY", cad: "CAD", aud: "AUD" };
const NUM = "(\\d+(?:[.,]\\d+)?)";
export function currencyQuery(q: string): { amount: number; from: string; to: string } | null {
  const s = q.toLowerCase().replace(/[?!]+$/, "").replace(/\bus[- ]?dollar\b/g, "dollar").replace(/\bbritische[sn]? pfund\b/g, "pfund");
  const m = s.match(new RegExp(`${NUM}\\s*(euro|eur|€|dollar|usd|\\$|pfund|gbp|£|franken|chf|yen|jpy|zloty|pln|kronen|sek|lira|try|cad|aud)s?\\s+(?:in|zu|nach|auf)\\s+(euro|eur|€|dollar|usd|\\$|pfund|gbp|£|franken|chf|yen|jpy|zloty|pln|kronen|sek|lira|try|cad|aud)s?\\b`));
  if (!m) return null;
  const amount = Number(m[1].replace(",", ".")), from = CUR[m[2]], to = CUR[m[3]];
  return from && to && from !== to && amount > 0 && amount < 1e9 ? { amount, from, to } : null;
}
export async function currencyAnswer(q: string, f: typeof fetch = fetch): Promise<AssistantReply | null> {
  const c = currencyQuery(q);
  if (!c) return null;
  try {
    const r = await getJson<{ date?: string; rates?: Record<string, number> }>(`https://api.frankfurter.dev/v1/latest?base=${c.from}&symbols=${c.to}&amount=${c.amount}`, f);
    const v = r.rates?.[c.to];
    if (typeof v !== "number") return null;
    return reply(t("{a} {f} sind etwa {v} {t} (Referenzkurs der EZB, Stand {d}).", { a: fmt(c.amount), f: c.from, v: v.toLocaleString("de-DE", { maximumFractionDigits: 2, minimumFractionDigits: 2 }), t: c.to, d: r.date ?? "heute" }), [t("Frankfurter / Europäische Zentralbank (frei, ohne Konto)")]);
  } catch { return null; }
}

const UNITS: [RegExp, RegExp, (v: number) => number, string, string][] = [
  [/^(?:km|kilometer)$/, /^(?:mi|meilen?|miles?)$/, (v) => v / 1.609344, "km", "Meilen"],
  [/^(?:mi|meilen?|miles?)$/, /^(?:km|kilometer)$/, (v) => v * 1.609344, "Meilen", "km"],
  [/^(?:kg|kilo\w*)$/, /^(?:lbs?|pfund|pounds?)$/, (v) => v * 2.2046226, "kg", "Pfund (lb)"],
  [/^(?:lbs?|pounds?)$/, /^(?:kg|kilo\w*)$/, (v) => v / 2.2046226, "lb", "kg"],
  [/^(?:cm|zentimeter)$/, /^(?:zoll|inch|inches|in)$/, (v) => v / 2.54, "cm", "Zoll"],
  [/^(?:zoll|inch|inches)$/, /^(?:cm|zentimeter)$/, (v) => v * 2.54, "Zoll", "cm"],
  [/^(?:°c|grad celsius|celsius)$/, /^(?:°f|fahrenheit|grad fahrenheit)$/, (v) => (v * 9) / 5 + 32, "°C", "°F"],
  [/^(?:°f|fahrenheit|grad fahrenheit)$/, /^(?:°c|celsius|grad celsius)$/, (v) => ((v - 32) * 5) / 9, "°F", "°C"],
  [/^(?:gb|gigabyte)$/, /^(?:mb|megabyte)$/, (v) => v * 1000, "GB", "MB"],
  [/^(?:mb|megabyte)$/, /^(?:gb|gigabyte)$/, (v) => v / 1000, "MB", "GB"],
];
export function unitAnswer(q: string): AssistantReply | null {
  const s = q.toLowerCase().replace(/[?!]+$/, "").replace(/^(?:was sind|wie viel sind|wieviel sind|rechne|wandle|konvertiere)\s+/, "").trim();
  const m = s.match(new RegExp(`^${NUM}\\s*([a-zäöü°]+(?:\\s+celsius|\\s+fahrenheit)?)\\s+(?:in|zu|nach)\\s+([a-zäöü°]+(?:\\s+celsius|\\s+fahrenheit)?)$`));
  if (!m) return null;
  const v = Number(m[1].replace(",", "."));
  const u = UNITS.find(([a, b]) => a.test(m[2]) && b.test(m[3]));
  return u ? reply(`${fmt(v)} ${u[3]} = ${fmt(Math.round(u[2](v) * 1000) / 1000)} ${u[4]}`, [t("Umrechner in der App")]) : null;
}

// ---------------------------------------------------------------- Wikipedia

/** "Wer war Albert Einstein?", "Was ist ein Quasar?", "Erkläre mir Photosynthese" → the subject; null for anything about the app, games or personal. */
export function wikiSubject(q: string): string | null {
  const s = q.trim().replace(/[?!.]+$/, "");
  const m = s.match(/^(?:wer\s+(?:ist|war|sind|waren)|was\s+(?:ist|sind|war|bedeutet)|was\s+versteht\s+man\s+unter|erkl[äa]re?(?:\s+mir)?|erz[äa]hl(?:e)?(?:\s+mir)?\s+(?:was\s+)?(?:über|ueber|von))\s+(?:ein(?:e[nrms]?)?\s+|der\s+|die\s+|das\s+)?(.{2,50})$/i);
  if (!m) return null;
  const subj = m[1].trim();
  if (/\b(ich|mir|mein\w*|dein\w*|du|jarvis|app|launcher|steam|pc|spiel\w*|gerade|heute|jetzt|los|hier|das|dies\w*|dabei|besser|schlechter|schneller|günstig\w*|teuer|live|neu\w*|bester?|beste|tresor|deck|soundboard|mods?|profile?|widgets?|plugins?|overlay|backlog|journal|bingo|hotkeys?|makros?|companion|begleiter|minispiel\w*|kartenwirbel|rommé|schach zu viert)\b/i.test(subj) || subj.split(/\s+/).length > 5) return null;
  return subj;
}

export async function wikiAnswer(subject: string, f: typeof fetch = fetch): Promise<AssistantReply | null> {
  try {
    const found = await getJson<{ pages?: { title: string }[] }>(`https://de.wikipedia.org/w/rest.php/v1/search/title?q=${encodeURIComponent(subject)}&limit=1`, f);
    const title = found.pages?.[0]?.title;
    if (!title) return null;
    const sum = await getJson<{ type?: string; title?: string; extract?: string; content_urls?: { desktop?: { page?: string } } }>(`https://de.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`, f);
    if (!sum.extract || sum.type === "disambiguation") return null;
    const url = sum.content_urls?.desktop?.page;
    const text = sum.extract.length > 600 ? sum.extract.slice(0, 600).replace(/\s+\S*$/, "") + " …" : sum.extract;
    return reply(`${sum.title ?? title}: ${text}`, [t("Wikipedia (frei, ohne Konto)")], url && /^https:\/\/de\.wikipedia\.org\//.test(url) ? [link(t("Ganzen Artikel lesen"), url)] : []);
  } catch { return null; }
}

/** The first of these answers that applies; null = none (the usual ways answer). Cheap checks first – nothing is fetched unless the question fits. */
export async function quickAnswer(question: string, f: typeof fetch = fetch, now = new Date()): Promise<AssistantReply | null> {
  const { accountAnswer } = await import("./jarvis-accounts");
  const acc = await accountAnswer(question, f); if (acc) return acc;
  const { helperAnswer } = await import("./jarvis-helpers");
  const hp = await helperAnswer(question, f, now).catch(() => null); if (hp) return hp;
  if (asksChessRating(question)) return chessRatingAnswer(question, f, lichessAuth()?.user ?? "");
  const { liveMoreAnswer, worldClockAnswer } = await import("./live-more");
  const wc = worldClockAnswer(question, now); if (wc) return wc;
  const tm = timeAnswer(question, now); if (tm) return tm;
  const c = calcAnswer(question); if (c) return c;
  const u = unitAnswer(question); if (u) return u;
  if (currencyQuery(question)) { const cu = await currencyAnswer(question, f); if (cu) return cu; }
  if (asksWeather(question)) { const we = await weatherAnswer(question, f); if (we) return we; }
  const lm = await liveMoreAnswer(question, f).catch(() => null); if (lm) return lm;
  const w = wikiSubject(question);
  return w ? wikiAnswer(w, f) : null;
}

/** Questions with one exact answer – asked before anything else, so no search for games or prices takes them away: football, sums, Minecraft recipes. */
export async function exactAnswer(question: string, f: typeof fetch = fetch, now = new Date()): Promise<AssistantReply | null> {
  { const { asksFootball, sportDirect } = await import("./sports-direct"); if (asksFootball(question)) { const r = await sportDirect(question, f, now); if (r) return reply(r, [t("OpenLigaDB (frei, ohne Konto)")]); } }
  { const { everydayMath } = await import("./everyday-math"), r = everydayMath(question); if (r) return reply(r, [t("Rechner in der App")]); }
  { const { asksFact, factAnswer } = await import("./wikidata-facts"); if (asksFact(question)) { const r = await factAnswer(question, f, now); if (r) return reply(r.text, ["Wikidata"], [link(t("Quelle ansehen"), r.url)]); } }
  { const { asksRecipe, recipeFor } = await import("./minecraft-recipe"); if (asksRecipe(question)) { const r = await recipeFor(question, f); if (r) return reply(r.text, [t("Minecraft Wiki")], [link(t("Im Minecraft Wiki ansehen"), r.url)]); } }
  return null;
}
