// More places JARVIS looks at for every knowledge question, each only when it fits the question: the wiki of the named game (over 80), Stack Exchange
// (Arqade, Super User, Stack Overflow), Tagesschau, Hacker News, TVmaze, exchange rates, GitHub releases, Klexikon, Wiktionary, Wikivoyage.
// All are asked straight from this device, without a key, an account or our cloud. Counterpart on the PC: companion/…/OpenSources.cs.
import { gameMentioned, gameSources, KLEXIKON, WIKIVOYAGE, type Source } from "./knowledge-sources";
import { bestParts, exact, intent, matches, plainHtml, terms, tries } from "./retrieve";

export interface Passage { title: string; text: string; url: string; src: string }
type Get = <T>(url: string) => Promise<T>;

const strip = (s: unknown, max = 600) => { const x = String(s ?? "").replace(/<[^>]*>/g, " ").replace(/&quot;/g, "\"").replace(/&#39;|&#039;|&apos;/g, "'").replace(/&hellip;/g, "…").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(); return x.length > max ? x.slice(0, max) + "…" : x; };
const enc = encodeURIComponent;

export const IS = {
  pc: /\b(windows|bluescreen|treiber|driver|grafikkarte|gpu|cpu|ram|ssd|bios|uefi|discord|obs|monitor|router|wlan|bluetooth|drucker|bildschirm|installier\w*|absturz|abst[üu]rz\w*|st[üu]rzt|fehlercode|fps|dlss|fsr)\b/i,
  trouble: /\b(fehler\w*|problem\w*|abst[üu]rz\w*|absturz|st[üu]rzt|bluescreen|geht nicht|funktionier\w*|startet nicht|kein\w*|langsam|ruckel\w*|h[äa]ngt|friert|einstell\w*|installier\w*|aktivier\w*|deaktivier\w*|erkennt|wie (?:kann|mache|stelle|bekomme))\b/i,
  code: /\b(javascript|typescript|python|c#|java|html|css|sql|regex|git|programmier\w*|code|funktion schreiben|script|skript)\b/i,
  news: /\b(nachrichten|news|aktuell\w*|heute|gestern|passiert|wahl\w*|politik|regierung|krieg|streik|unwetter|b[öo]rse|\w*kanzler\w*|\w*minister\w*|\w*pr[äa]sident\w*|papst|kommt raus|erscheint|release\w*)\b/i,
  tech: /\b(k[iü]nstliche intelligenz|ki|ai|openai|nvidia|amd|intel|apple|google|microsoft|valve|steam deck|startup|chip\w*|software|open source|sicherheitsl[üu]cke)\b/i,
  show: /\b(serie\w*|staffel\w*|folge|folgen|episode\w*|anime|netflix|sitcom)\b/i,
  money: /\b(\d+(?:[.,]\d+)?)\s*(euro|eur|€|dollar|usd|\$|us-dollar|pfund|gbp|franken|chf|yen|jpy|zloty|pln|kronen|sek|lira|try)\b.*\b(euro|eur|dollar|usd|us-dollar|pfund|gbp|franken|chf|yen|jpy|zloty|pln|kronen|sek|lira|try)\b/i,
  release: /\b(?:neueste|neuste|aktuelle|letzte|latest)\s+(?:version|release)\s+(?:von|vom|of)\s+([\w .+-]{2,40})/i,
  word: /\b(?:was (?:bedeutet|hei[ßs]t)|bedeutung von|definition von|synonym\w* (?:f[üu]r|von)|woher kommt das wort)\s+(?:das wort |der begriff )?[„"“]?([\wäöüß-]{3,40})/i,
  travel: /\b(reise\w*|urlaub|sehensw[üu]rdigkeit\w*|besuchen|hotel\w*|ausflug\w*)\b/i,
  simple: /^(was|wer) (?:ist|sind|war|waren)\b|\berkl[äa]r/i,
};
const CODE: Record<string, string> = { euro: "EUR", eur: "EUR", "€": "EUR", dollar: "USD", usd: "USD", $: "USD", "us-dollar": "USD", pfund: "GBP", gbp: "GBP", franken: "CHF", chf: "CHF", yen: "JPY", jpy: "JPY", zloty: "PLN", pln: "PLN", kronen: "SEK", sek: "SEK", lira: "TRY", try: "TRY" };

const core = (words: string, max = 4) => terms(words, max).join(" ");
/** The pages of one wiki that fit, each with the paragraphs that answer the question. Nothing found with all words: fewer are tried. */
export async function wiki(s: Source, question: string, t: string[], get: Get, pages = 2): Promise<Passage[]> {
  let hits: { title: string; snippet?: string }[] = [];
  for (const words of tries(t)) {
    const found = await get<{ query?: { search?: { title: string; snippet?: string }[] } }>(`${s.api}?action=query&list=search&srsearch=${enc(words)}&srlimit=10&srprop=snippet${s.ns !== undefined ? `&srnamespace=${s.ns}` : ""}&format=json&origin=*`);
    hits = found.query?.search ?? []; if (hits.length) break;
  }
  // The page whose title is about it comes first ("Diamant" before "Erfolge"); sub-pages and lists of versions rarely answer anything.
  const rank = (x: { title: string }, i: number) => matches(x.title, t) * 2 + exact(x.title, t) - i * 0.15 - (/[/]|version|changelog|snapshot|alpha \d|\d\dw\d\d|^gallery:|liste? (der|von)|\(begriffskl|\(disambig/i.test(x.title) ? 1.5 : 0) - Math.min(x.title.length, 60) / 120;
  hits = hits.map((h, i) => ({ h, r: rank(h, i) })).sort((a, b) => b.r - a.r).slice(0, pages + 2).map((x) => x.h);
  const out = await Promise.all(hits.map(async (h): Promise<Passage | null> => {
    const sn = /\|\s*\w+\s*=|File:|\{\{|\[\[/.test(h.snippet ?? "") ? "" : strip(h.snippet, 300);
    let full = "";
    try {
      if (s.extracts) { const p = await get<{ query?: { pages?: Record<string, { extract?: string }> } }>(`${s.api}?action=query&titles=${enc(h.title)}&redirects=1&prop=extracts&explaintext=1&format=json&origin=*`); full = Object.values(p.query?.pages ?? {})[0]?.extract ?? ""; }
      else { const p = await get<{ parse?: { text?: { "*"?: string } } }>(`${s.api}?action=parse&page=${enc(h.title)}&prop=text&redirects=1&disabletoc=1&format=json&origin=*`); full = plainHtml((p.parse?.text?.["*"] ?? "").slice(0, 400_000)); }
    } catch { /* the snippet still helps */ }
    const text = bestParts(full, question, t) || sn;
    if (/^.{0,160}(steht für:|kann sich beziehen|disambiguation page)/i.test(text)) return null;      // a signpost, no answer
    return text.length > 40 ? { title: h.title, text, url: s.page(h.title), src: s.name } : null;
  }));
  // Read a few pages, keep the ones whose text really answers.
  const worth = (p: Passage) => matches(p.title, t) * 1.5 + exact(p.title, t) + matches(p.text, t) + Math.min(intent(question, p.text), 2) * 0.7;
  return out.filter((x): x is Passage => !!x).map((p, i) => ({ p, w: worth(p) - i * 0.1 })).sort((a, b) => b.w - a.w).slice(0, pages).map((x) => x.p);
}
async function stack(site: string, name: string, words: string, get: Get): Promise<Passage[]> {
  const r = await get<{ items?: { title?: string; excerpt?: string; body?: string; question_id: number; item_type?: string; score?: number }[] }>(`https://api.stackexchange.com/2.3/search/excerpts?order=desc&sort=relevance&q=${enc(core(words))}&site=${site}&pagesize=5`);
  const host = site === "stackoverflow" ? "stackoverflow.com" : site === "superuser" ? "superuser.com" : `${site}.stackexchange.com`;
  return (r.items ?? []).filter((x) => (x.score ?? 0) >= 1).sort((a, b) => Number(b.item_type === "answer") - Number(a.item_type === "answer")).map((x) => ({ title: strip(x.title, 120), text: strip(x.excerpt ?? x.body), url: `https://${host}/q/${x.question_id}`, src: name })).filter((p) => p.text.length > 40 && matches(p.title, terms(words)) >= 0.6);   // another question of the same topic helps nobody
}

/** The searches that fit this question, already running. `english` = the search words for English sources. */
export function moreSources(question: string, words: string, english: string, get: Get): Promise<Passage[]>[] {
  const q = question, jobs: Promise<Passage[]>[] = [], game = gameMentioned(q), g = gameSources(game);
  if (g) {
    const rest = (w: string) => { const r = w.replace(new RegExp([g.name, ...g.aliases].sort((a, b) => b.length - a.length).map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "gi"), " ").replace(/\s+/g, " ").trim(); return r.length > 2 ? r : g.name; };
    for (const s of g.wikis.slice(0, 2)) jobs.push(wiki(s, `${q} ${s.lang === "en" ? english : ""}`, terms(rest(s.lang === "en" ? english : words)), get));
    jobs.push(stack("gaming", "Arqade", english, get));
  } else if (IS.code.test(q)) jobs.push(stack("stackoverflow", "Stack Overflow", english, get));
  if (IS.pc.test(q) && IS.trouble.test(q)) jobs.push(stack("superuser", "Super User", english, get));
  if (IS.news.test(q) && !g) jobs.push(get<{ searchResults?: { title?: string; topline?: string; firstSentence?: string; date?: string; shareURL?: string }[] }>(`https://www.tagesschau.de/api2u/search/?searchText=${enc(core(words, 3))}&pageSize=3`).then((r) => (r.searchResults ?? []).slice(0, 3).map((x) => ({ title: strip(x.title, 120), text: strip(`${(x.date ?? "").slice(0, 10)} ${x.topline ?? ""}: ${x.firstSentence ?? x.title ?? ""}`), url: x.shareURL ?? "https://www.tagesschau.de/", src: "Tagesschau" }))));
  if (IS.tech.test(q) && IS.news.test(q)) jobs.push(get<{ hits?: { title?: string; url?: string; created_at?: string; points?: number; objectID: string }[] }>(`https://hn.algolia.com/api/v1/search_by_date?query=${enc(core(english, 2))}&tags=story&hitsPerPage=3&numericFilters=points%3E20`).then((r) => (r.hits ?? []).map((x) => ({ title: strip(x.title, 140), text: `${(x.created_at ?? "").slice(0, 10)}: ${strip(x.title, 200)}`, url: `https://news.ycombinator.com/item?id=${x.objectID}`, src: "Hacker News" }))));
  if (IS.show.test(q)) jobs.push(get<{ name: string; url: string; status?: string; premiered?: string; ended?: string; genres?: string[]; summary?: string; rating?: { average?: number }; _embedded?: { nextepisode?: { season: number; number: number; airdate: string; name?: string } } }>(`https://api.tvmaze.com/singlesearch/shows?q=${enc(core(words, 6))}&embed=nextepisode`).then((s) => { const n = s._embedded?.nextepisode; return [{ title: s.name, url: s.url, src: "TVmaze", text: strip(`${s.name}: gestartet ${s.premiered ?? "?"}, Status ${s.status ?? "?"}${s.ended ? `, beendet ${s.ended}` : ""}. ${n ? `Nächste Folge: Staffel ${n.season}, Folge ${n.number} am ${n.airdate}.` : "Keine nächste Folge angekündigt."} ${s.genres?.join(", ") ?? ""}. Bewertung ${s.rating?.average ?? "–"}/10. ${strip(s.summary, 300)}`, 700) }]; }));
  const pc = /(\d+(?:[.,]\d+)?)\s*(?:%|prozent)\s*(?:von|aus|of)\s*(\d+(?:[.,]\d+)?)/i.exec(q);
  if (pc) { const [a, b] = [pc[1], pc[2]].map((x) => Number(x.replace(",", "."))), de = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 4 }); jobs.push(Promise.resolve([{ title: `${pc[1]} Prozent von ${pc[2]}`, text: `Genau gerechnet: ${pc[1]} Prozent von ${pc[2]} = ${de((a * b) / 100)}. Abgezogen bleiben ${de(b - (a * b) / 100)}, dazugerechnet sind es ${de(b + (a * b) / 100)}.`, url: "", src: "Rechner" }])); }
  const m = IS.money.exec(q), from = m && CODE[m[2].toLowerCase()], to = m && CODE[m[3].toLowerCase()];
  if (m && from && to && from !== to) jobs.push(get<{ date: string; rates: Record<string, number> }>(`https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`).then((r) => { const n = Number(m[1].replace(",", ".")), rate = r.rates[to]; return rate ? [{ title: `${from} in ${to}`, text: `Kurs der Europäischen Zentralbank vom ${r.date}: 1 ${from} = ${rate} ${to}. ${n} ${from} = ${(n * rate).toFixed(2)} ${to}.`, url: "https://frankfurter.dev/", src: "EZB-Kurs" }] : []; }));
  const rel = IS.release.exec(q);
  if (rel && !g) jobs.push(get<{ items?: { full_name: string; html_url: string }[] }>(`https://api.github.com/search/repositories?q=${enc(rel[1].trim())}&per_page=1`).then(async (r) => { const repo = r.items?.[0]; if (!repo) return []; const v = await get<{ tag_name: string; name?: string; published_at: string; body?: string }>(`https://api.github.com/repos/${repo.full_name}/releases/latest`); return [{ title: `${repo.full_name} ${v.tag_name}`, text: strip(`Neueste Version ${v.tag_name} (${v.name ?? ""}) vom ${v.published_at.slice(0, 10)}. ${v.body ?? ""}`, 500), url: repo.html_url, src: "GitHub" }]; }));
  const w = IS.word.exec(q);
  if (w) jobs.push(get<{ query?: { pages?: Record<string, { title: string; extract?: string }> } }>(`https://de.wiktionary.org/w/api.php?action=query&titles=${enc(w[1])}&redirects=1&prop=extracts&explaintext=1&exchars=700&format=json&origin=*`).then((r) => Object.values(r.query?.pages ?? {}).filter((p) => p.extract).map((p) => ({ title: p.title, text: strip(p.extract, 700), url: `https://de.wiktionary.org/wiki/${enc(p.title)}`, src: "Wiktionary" }))));
  if (IS.travel.test(q)) jobs.push(wiki(WIKIVOYAGE, q, terms(words, 3), get, 1));
  else if (!g && !IS.pc.test(q) && !IS.news.test(q) && IS.simple.test(q)) jobs.push(wiki(KLEXIKON, q, terms(words, 2), get, 1).then((p) => p.filter((x) => matches(x.title, terms(words, 2)) >= 0.5).map((x) => ({ ...x, src: "Klexikon" }))));
  return jobs;
}
