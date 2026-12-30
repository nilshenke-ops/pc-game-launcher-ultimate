// Small everyday helpers for the JARVIS chat that need no key, no PC and no AI – they run on this device:
//  • Lists: "Setz Milch und Eier auf die Einkaufsliste", "Was steht auf meiner Einkaufsliste?", "Streich Milch", "Leere die Liste".
//  • Timer: "Stell einen Timer auf 10 Minuten", "Pomodoro starten", "Timer stoppen" (the timers of the JARVIS island).
//  • Chance: "Würfle", "Wirf eine Münze", "Zufallszahl zwischen 1 und 50", "Entscheide: Pizza oder Pasta".
//  • Sun: "Wann geht die Sonne unter?" (Open-Meteo, the home place or a named one).
//  • Briefing: "Guten Morgen" / "Tagesbriefing" – date, weather, reminders and the headlines in one answer.
import { t } from "./i18n";
import type { AssistantReply } from "./assistant";
import { readJson, writeJson } from "./rpc";

const reply = (text: string, sources: string[] = [], actions: AssistantReply["actions"] = []): AssistantReply => ({ text, actions, sources, suggestions: [], mode: "device" });

// ---------------------------------------------------------------- Lists

const LISTS_KEY = "pgl.lists";
type Lists = Record<string, string[]>;
const lists = (): Lists => { const v = readJson<Lists>(LISTS_KEY); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
const saveLists = (l: Lists) => writeJson(LISTS_KEY, l);

/** "Einkaufsliste", "To-do-Liste", "Packliste", plain "Liste" → the list's name. */
export function listName(s: string): string {
  const m = /\b(einkaufs|to-?do|aufgaben|pack|wunsch|spiele|film|serien|geschenk)\w*[- ]?liste\b/i.exec(s);
  if (!m) return "Einkaufsliste";
  const k = m[1].toLowerCase().replace(/[- ]/g, "");
  return ({ einkaufs: "Einkaufsliste", todo: "To-do-Liste", aufgaben: "To-do-Liste", pack: "Packliste", wunsch: "Wunschliste", spiele: "Spieleliste", film: "Filmliste", serien: "Serienliste", geschenk: "Geschenkliste" } as Record<string, string>)[k] ?? "Einkaufsliste";
}
const LIST_WORD = /\b(?:einkaufs|to-?do|aufgaben|pack|wunsch|spiele|film|serien|geschenk)?[- ]?(?:liste|list)\b/i;
const split = (s: string) => s.split(/\s*(?:,|\bund\b|\+|;)\s*/i).map((x) => x.replace(/^(?:ein(?:e|en)?|der|die|das|etwas|noch)\s+/i, "").trim()).filter((x) => x && x.length <= 60);

export type ListIntent = { kind: "add"; list: string; items: string[] } | { kind: "show"; list: string } | { kind: "remove"; list: string; items: string[] } | { kind: "clear"; list: string };

export function listIntent(raw: string): ListIntent | null {
  const q = raw.trim().replace(/[?!.]+$/, "");
  if (!LIST_WORD.test(q)) return null;
  const list = listName(q);
  let m = /^(?:setz|schreib|pack|tu|tue|f[üu]g|pack|leg|trag|nimm|notier)\w*\s+(.+?)\s+(?:auf|in|zu|zur|zum)\s+(?:die|der|meine|meiner|meinen|unsere|unserer)?\s*[\w-]*liste\b.*$/i.exec(q);
  if (m) { const items = split(m[1]); return items.length ? { kind: "add", list, items } : null; }
  m = /^(?:streich|l[öo]sch|entfern|nimm|hak)\w*\s+(.+?)\s+(?:von|aus|auf)\s+(?:der|die|meiner|meine|unserer)?\s*[\w-]*liste\b.*$/i.exec(q);
  if (m) { const items = split(m[1]); return items.length ? { kind: "remove", list, items } : null; }
  if (/^(?:leer|l[öo]sch|r[äa]um)\w*\s+(?:die|der|meine|meiner|unsere)?\s*[\w-]*liste\b/i.test(q)) return { kind: "clear", list };
  if (/\b(?:was\s+steht|zeig|lies|sag|gib|was\s+ist|was\s+hab\w*\s+ich|was\s+brauch\w*)\b/i.test(q) || /^(?:meine|die|unsere)\s+[\w-]*liste$/i.test(q)) return { kind: "show", list };
  return null;
}

export function applyList(i: ListIntent): string {
  const all = lists(), cur = all[i.list] ?? [];
  if (i.kind === "show") return cur.length ? `${i.list}:\n${cur.map((x, n) => `${n + 1}. ${x}`).join("\n")}` : t("Auf der {l} steht nichts.", { l: i.list });
  if (i.kind === "clear") { delete all[i.list]; saveLists(all); return t("Die {l} ist jetzt leer.", { l: i.list }); }
  if (i.kind === "add") {
    const fresh = i.items.filter((x) => !cur.some((c) => c.toLowerCase() === x.toLowerCase()));
    all[i.list] = [...cur, ...fresh].slice(-100); saveLists(all);
    return fresh.length ? t("Auf die {l} gesetzt: {x}. Jetzt {n} Einträge.", { l: i.list, x: fresh.join(", "), n: all[i.list].length }) : t("Das steht schon auf der {l}.", { l: i.list });
  }
  const gone: string[] = [];
  const keep = cur.filter((c) => { const hit = i.items.some((x) => c.toLowerCase().includes(x.toLowerCase())); if (hit) gone.push(c); return !hit; });
  all[i.list] = keep; saveLists(all);
  return gone.length ? t("Von der {l} gestrichen: {x}.", { l: i.list, x: gone.join(", ") }) : t("Das habe ich auf der {l} nicht gefunden.", { l: i.list });
}

// ---------------------------------------------------------------- Timer

export type TimerIntent = { kind: "start"; minutes: number; what?: string } | { kind: "tooLong"; minutes: number; what?: string } | { kind: "pomodoro" } | { kind: "stop" } | { kind: "status" };
const NUMW: Record<string, number> = { einer: 1, eine: 1, einem: 1, einen: 1, ein: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, fünfzehn: 15, zwanzig: 20, dreißig: 30, vierzig: 40, fünfundvierzig: 45, sechzig: 60 };

export function timerIntent(raw: string): TimerIntent | null {
  const q = raw.toLowerCase().trim().replace(/[?!.]+$/, "");
  if (/\bpomodoro\b/.test(q) && /\b(start|los|beginn|mach|setz|stell)\w*/.test(q)) return { kind: "pomodoro" };
  // "Erinnere mich in 10 Minuten an die Pizza", "Weck mich in 20 min"
  const re = new RegExp(`\\b(?:erinner\\w*|weck\\w*|sag\\w*\\s+mir)\\b.*?\\bin\\s+(\\d+(?:[.,]\\d+)?|${Object.keys(NUMW).join("|")})\\s*(stunden?|std|h|minuten?|min)\\b\\s*(.*)$`, "i").exec(raw.trim().replace(/[?!.]+$/, ""));
  if (re) {
    const n = (/^\d/.test(re[1]) ? parseFloat(re[1].replace(",", ".")) : NUMW[re[1].toLowerCase()] ?? NaN) * (/^(?:stunden?|std|h)$/i.test(re[2]) ? 60 : 1);
    const what = re[3].replace(/^(?:bescheid\b\s*)?[,:]?\s*(?:daran\b\s*,?\s*(?:dass\b)?|an\b|dass\b|:)?\s*/i, "").trim();
    if (isFinite(n) && n > 0) return { kind: n > 180 ? "tooLong" : "start", minutes: Math.max(1, Math.round(n)), ...(what ? { what } : {}) };
  }
  if (!/\b(timer|stoppuhr|wecker|countdown)\b/.test(q)) return null;
  if (/\b(stopp|stop|abbrech|beend|lösch|aus)\w*/.test(q)) return { kind: "stop" };
  if (/\b(wie lange|wie viel|wieviel|noch|rest)\b/.test(q) && !/\b\d/.test(q)) return { kind: "status" };
  const m = /(\d+(?:[.,]\d+)?|\b(?:eine?n?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|fünfzehn|zwanzig|dreißig|vierzig|fünfundvierzig|sechzig)\b)\s*(?:und\s+eine\s+halbe\s+)?(stunden?|std|h|minuten?|min|m)\b/.exec(q);
  if (!m) return null;
  const n = /^\d/.test(m[1]) ? parseFloat(m[1].replace(",", ".")) : NUMW[m[1]] ?? NaN;
  if (!isFinite(n) || n <= 0) return null;
  const minutes = /^(stunde|stunden|std|h)$/.test(m[2]) ? n * 60 : n;
  return { kind: "start", minutes: Math.max(1, Math.min(180, Math.round(minutes))) };
}

export async function applyTimer(i: TimerIntent): Promise<string> {
  const tm = await import("./island-timer");
  if (i.kind === "tooLong") return t("So lange läuft mein Timer nicht (höchstens 3 Stunden). Sag mir stattdessen eine Uhrzeit, z. B. „Erinnere mich um {u} Uhr an {w}“.", { u: new Date(Date.now() + i.minutes * 60_000).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }), w: i.what ?? t("den Raid") });
  if (i.kind === "start") { tm.startCountdown(i.minutes, undefined, i.what); if (i.what) return t("Mach ich: In {m} Minuten erinnere ich dich – „{w}“. Lass die Seite dafür offen, der Timer steht auch in der kleinen Insel.", { m: i.minutes, w: i.what }); return t("Timer läuft: {m} Minuten. Er zeigt sich auch in der kleinen Insel und klingelt am Ende.", { m: i.minutes }); }
  if (i.kind === "pomodoro") { tm.startPomodoro(); return t("Pomodoro gestartet: 25 Minuten Fokus, dann Pause – es läuft von selbst weiter."); }
  if (i.kind === "stop") { const live = tm.timerLive(tm.timerState()); tm.stopCountdown(); return live ? t("Timer gestoppt.") : t("Es lief gerade kein Timer."); }
  const v = tm.countdownView(tm.timerState(), Date.now());
  if (!v) return t("Es läuft gerade kein Timer.");
  const s = Math.ceil(v.left / 1000);
  return t("Noch {m} Min. {s} Sek.", { m: Math.floor(s / 60), s: s % 60 });
}

// ---------------------------------------------------------------- Chance

const rnd = (n: number) => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch { return Math.floor(Math.random() * n); } };
export function chanceAnswer(raw: string): string | null {
  const q = raw.toLowerCase().trim().replace(/[?!.]+$/, "");
  if (/\b(münze|muenze|kopf oder zahl)\b/.test(q) && /\b(wirf|werf|wurf|wirf|flip|wer)\w*|kopf oder zahl/.test(q)) return rnd(2) ? t("🪙 Kopf!") : t("🪙 Zahl!");
  let m = /\b(?:würfel|wuerfel|würfle|wuerfle)\w*(?:\s+(?:mit\s+)?(?:einem\s+)?w?(\d{1,3}))?(?:\s+(\d)\s*(?:mal|x))?/.exec(q);
  if (m) {
    const sides = Math.max(2, Math.min(100, +(m[1] ?? 6))), times = Math.max(1, Math.min(10, +(m[2] ?? 1)));
    const rolls = Array.from({ length: times }, () => rnd(sides) + 1);
    return t("🎲 {r}", { r: rolls.join(", ") + (times > 1 ? ` = ${rolls.reduce((a, b) => a + b, 0)}` : "") });
  }
  m = /\bzufallszahl\b.*?(?:zwischen|von)\s+(-?\d+)\s+(?:und|bis)\s+(-?\d+)/.exec(q);
  if (m) { const a = Math.min(+m[1], +m[2]), b = Math.max(+m[1], +m[2]); return t("🎯 {n}", { n: a + rnd(b - a + 1) }); }
  m = /^(?:entscheid\w*|such\w*\s+(?:mir\s+)?(?:was\s+)?aus|w[äa]hl\w*)[:,]?\s+(?:f[üu]r\s+mich\s*[:,]?\s*)?(.+?\s+oder\s+.+)$/i.exec(raw.trim().replace(/[?!.]+$/, ""));
  if (m) {
    const opts = m[1].split(/\s*(?:,|\boder\b)\s*/).map((x) => x.trim()).filter(Boolean);
    if (opts.length >= 2 && opts.length <= 10) return t("🤔 Ich nehme: {x}", { x: opts[rnd(opts.length)] });
  }
  return null;
}

// ---------------------------------------------------------------- Sun

type Fetcher = typeof fetch;
const hhmm = (iso: string) => iso.slice(11, 16);
export const asksSun = (q: string) => /\b(sonnenaufgang|sonnenuntergang|sonne\s+(?:geht|auf|unter)|wann\s+(?:wird\s+es\s+)?(?:hell|dunkel)|dämmerung)\b/i.test(q);

export async function sunAnswer(q: string, f: Fetcher = fetch): Promise<AssistantReply | null> {
  if (!asksSun(q)) return null;
  const { placeFrom, homePlace } = await import("./weather");
  const place = placeFrom(q) ?? homePlace();
  if (!place) return reply(t("Für welchen Ort? Sag zum Beispiel „Wann geht die Sonne unter in Hamburg?“ – oder merk dir mit „Ich wohne in …“ deinen Wohnort."));
  try {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 6000);
    try {
      const g = (await (await f(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=de&format=json`, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" })).json()) as { results?: { name: string; latitude: number; longitude: number }[] };
      const hit = g.results?.[0]; if (!hit) return null;
      const d = (await (await f(`https://api.open-meteo.com/v1/forecast?latitude=${hit.latitude}&longitude=${hit.longitude}&daily=sunrise,sunset&timezone=auto&forecast_days=2`, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" })).json()) as { daily?: { sunrise?: string[]; sunset?: string[] } };
      const rise = d.daily?.sunrise, set = d.daily?.sunset; if (!rise?.[0] || !set?.[0]) return null;
      const tomorrow = /\bmorgen\b/i.test(q) ? 1 : 0;
      const label = tomorrow ? t("Morgen") : t("Heute");
      return reply(t("☀️ {l} in {p}: Sonnenaufgang {a} Uhr, Sonnenuntergang {u} Uhr.", { l: label, p: hit.name, a: hhmm(rise[tomorrow] ?? rise[0]), u: hhmm(set[tomorrow] ?? set[0]) }), [t("Open-Meteo (frei, ohne Konto)")]);
    } finally { clearTimeout(timer); }
  } catch { return null; }
}

// ---------------------------------------------------------------- Briefing

export const asksBriefing = (q: string) => /^(?:guten\s+(?:morgen|tag|abend)|moin|hallo\s+jarvis)?[\s,!.]*(?:(?:gib|zeig|mach|erz[äa]hl)\w*\s+(?:mir\s+)?(?:das|ein|mein)?\s*)?(?:tages)?(?:briefing|überblick|[üu]berblick|zusammenfassung f[üu]r heute|was\s+steht\s+heute\s+an)\b/i.test(q.trim()) || /^guten\s+morgen[\s,!.]*(?:jarvis)?[\s!.]*$/i.test(q.trim());

export async function briefingAnswer(f: Fetcher = fetch, now = new Date()): Promise<AssistantReply> {
  const out: string[] = [];
  const day = now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
  const hour = now.getHours();
  out.push(`${hour < 11 ? t("Guten Morgen") : hour < 18 ? t("Guten Tag") : t("Guten Abend")}! ${t("Heute ist {d}.", { d: day })}`);
  const [{ weatherFor, homePlace }, { newsAnswer }] = await Promise.all([import("./weather"), import("./live-more")]);
  const home = homePlace();
  const [w, news] = await Promise.all([
    home ? weatherFor(`Wetter heute in ${home}`, { fetcher: f, home }).catch(() => null) : Promise.resolve(null),
    newsAnswer(f).catch(() => null),
  ]);
  if (w?.brief.length) out.push(`${t("Wetter in {p}:", { p: w.place })}\n${w.brief.join("\n")}`);
  else if (!home) out.push(t("Wetter: sag mir „Ich wohne in …“, dann nehme ich dein Wetter ins Briefing."));
  try {
    const rules = readJson<{ kind: string; on?: boolean }[]>("pgl.notify.rules");
    const n = Array.isArray(rules) ? rules.length : 0;
    if (n) out.push(t("🔔 Du hast {n} aktive Erinnerungen.", { n }));
  } catch { /* none */ }
  const l = lists();
  const open = Object.entries(l).filter(([, v]) => v.length);
  if (open.length) out.push(open.map(([k, v]) => `📝 ${k}: ${v.length}`).join(" · "));
  if (news?.text) out.push(news.text.split("\n").slice(0, 4).join("\n"));
  return reply(out.join("\n\n"), [t("Open-Meteo, Tagesschau (frei, ohne Konto)")]);
}

// ---------------------------------------------------------------- Entry

/** The first helper that fits, or null (the usual ways answer). Cheap regex checks first – nothing is fetched unless the question fits. */
export async function helperAnswer(q: string, f: Fetcher = fetch, now = new Date()): Promise<AssistantReply | null> {
  const li = listIntent(q); if (li) return reply(applyList(li), [t("Auf diesem Gerät gespeichert")]);
  const ti = timerIntent(q); if (ti) return reply(await applyTimer(ti));
  const ch = chanceAnswer(q); if (ch) return reply(ch);
  const { libraryAnswer } = await import("./jarvis-library");
  const lb = await libraryAnswer(q, now.getTime()); if (lb) return lb;
  const { playtimeAnswer } = await import("./jarvis-playtime");
  const pt = await playtimeAnswer(q, now.getTime()); if (pt) return pt;
  const { worldTimeAnswer } = await import("./jarvis-worldtime");
  const wt = worldTimeAnswer(q, now); if (wt) return wt;
  const { shopAnswer } = await import("./jarvis-shop");
  const { searchRaw, readySearch, extractPages } = await import("./free-ai-local");
  const sh = await shopAnswer(q, readySearch().length ? (qq, o) => searchRaw(qq, { ...o, fetcher: f }) : null, (urls) => extractPages(urls, { query: "Preis in Euro", fetcher: f })); if (sh) return sh;
  const { soundAnswer } = await import("./jarvis-sounds");
  const sn = await soundAnswer(q); if (sn) return sn;
  const { funAnswer } = await import("./jarvis-fun");
  const fn = funAnswer(q, now); if (fn) return fn;
  const { translateIntent, translateAnswer } = await import("./jarvis-translate");
  const tr = translateIntent(q); if (tr) { const a = await translateAnswer(tr, f); if (a) return a; }
  if (asksSun(q)) { const s = await sunAnswer(q, f); if (s) return s; }
  if (asksBriefing(q)) return briefingAnswer(f, now);
  return null;
}
