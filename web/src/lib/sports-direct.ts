// Football questions with one clear answer (last match, next match, table, matchday), straight from OpenLigaDB: exact, at once, no AI. Everything else about football
// (why, who is better) goes to the AI together with the same data (sports.ts).
import { t } from "./i18n";
import { findTeam } from "./sports";

type Fetcher = typeof fetch;
interface M { matchDateTimeUTC?: string; leagueName?: string; leagueShortcut?: string; group?: { groupName?: string; groupOrderID?: number }; team1: { teamId: number; teamName: string }; team2: { teamId: number; teamName: string }; matchIsFinished?: boolean; matchResults?: { resultTypeID: number; pointsTeam1: number; pointsTeam2: number }[]; goals?: { goalGetterName?: string; scoreTeam1?: number; scoreTeam2?: number }[] }
interface Row { teamInfoId: number; teamName: string; points: number; matches: number; goals: number; opponentGoals: number }
const BASE = "https://api.openligadb.de";

const CLUB = /\b(?:fc ?bayern|bayern(?:s| münchen)?|fcb|bvb|dortmund\w*|leverkusen|leipzig|rb ?leipzig|stuttgart|vfb|frankfurt|eintracht|gladbach|mönchengladbach|wolfsburg|freiburg|mainz|augsburg|hoffenheim|bremen|werder|köln|effzeh|hsv|hamburger sv|union berlin|st\.? ?pauli|heidenheim|schalke\w*|s04|hertha\w*|elversberg|paderborn|hannover ?96|hannover|nürnberg|düsseldorf|fortuna|kaiserslautern|magdeburg|karlsruhe|ksc|bielefeld|arminia|dresden|dynamo|darmstadt|fürth|bochum|kiel|braunschweig|münster|real madrid|barcelona|arsenal|liverpool|manchester|juventus|inter mailand|paris)\b/i;
const LEAGUE: [RegExp, string, string][] = [[/\b(?:2\.|zweite[nr]?) (?:bundes)?liga\b/i, "bl2", "2. Bundesliga"], [/\b(?:3\.|dritte[nr]?) liga\b/i, "bl3", "3. Liga"], [/\bbundesliga\b/i, "bl1", "Bundesliga"]];
const SPORT = /\b(?:spielt?e?n?|spiele?s?|gespielt|gewonnen|gewinnt|verloren|verliert|unentschieden|ergebnis\w*|ausgegangen|tabelle\w*|tabellenplatz|platz|punkte|tore?|torsch\w*|gegner|gegen|spieltag|anpfiff|liga|pokal|champions league|fußball|fussball)\b/i;
/** Is this about a football club or league – not about games on the PC? */
export const asksFootball = (q: string) => !/\b(?:wetter|fifa|ea ?fc|football manager|ferien|starte?|öffne|wecke?)\b/i.test(q) && ((CLUB.test(q) && SPORT.test(q)) || LEAGUE.some(([re]) => re.test(q)));

const get = async <T,>(path: string, f: Fetcher): Promise<T> => { const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 7000); try { const r = await f(`${BASE}/${path}`, { signal: ctl.signal, referrerPolicy: "no-referrer", credentials: "omit" }); if (!r.ok) throw new Error(String(r.status)); return await r.json() as T; } finally { clearTimeout(timer); } };
const at = (m: M) => new Date(m.matchDateTimeUTC!).getTime(), Z = { timeZone: "Europe/Berlin" } as const;
const day = (x: number | Date) => new Date(x).toLocaleDateString("de-DE", Z);
const date = (m: M) => `${new Date(at(m)).toLocaleDateString("de-DE", { ...Z, weekday: "short" }).replace(/\.$/, "")}., ${new Date(at(m)).toLocaleDateString("de-DE", { ...Z, day: "2-digit", month: "2-digit" })}`;
const clock = (m: M) => new Date(at(m)).toLocaleTimeString("de-DE", { ...Z, hour: "2-digit", minute: "2-digit" });
const cup = (m: M) => [m.leagueName?.replace(/\s*\d{4}\/\d{2,4}.*$/, "").replace(/^1\. Fußball-/, ""), m.group?.groupName].filter(Boolean).join(", ");
const result = (m: M, type: number) => { const r = m.matchResults?.find((x) => x.resultTypeID === type); return r ? [r.pointsTeam1, r.pointsTeam2] as const : null; };
const end = (m: M) => result(m, 2) ?? (m.matchResults?.length ? [m.matchResults.at(-1)!.pointsTeam1, m.matchResults.at(-1)!.pointsTeam2] as const : null);
const season = (now: Date) => (now.getUTCMonth() >= 6 ? now.getUTCFullYear() : now.getUTCFullYear() - 1);
const line = (m: M) => { const s = end(m); return `${m.team1.teamName} – ${m.team2.teamName}${s ? ` ${s[0]}:${s[1]}` : ` (${date(m)} ${clock(m)} Uhr)`}`; };

function lastText(team: { id: number; name: string }, m: M): string {
  const home = m.team1.teamId === team.id, other = home ? m.team2.teamName : m.team1.teamName, s = end(m), h = result(m, 1);
  if (!s) return t("{t} hat zuletzt am {d} gegen {o} gespielt. Das Ergebnis liegt mir noch nicht vor.", { t: team.name, d: date(m), o: other });
  const [a, b] = home ? s : [s[1], s[0]], half = h ? (home ? h : [h[1], h[0]]) : null, goals = [...new Set((m.goals ?? []).map((g) => g.goalGetterName).filter(Boolean))];
  const how = a > b ? t("gewonnen") : a < b ? t("verloren") : null;
  return (how ? t("{t} hat das letzte Spiel {a}:{b} gegen {o} {h}.", { t: team.name, a, b, o: other, h: how }) : t("{t} hat im letzten Spiel {a}:{b} gegen {o} gespielt, also unentschieden.", { t: team.name, a, b, o: other }))
    + ` ${t("Es war am {d} ({c}, {w}).", { d: date(m), c: cup(m), w: home ? t("zu Hause") : t("auswärts") })}${half ? ` ${t("Halbzeit {a}:{b}.", { a: half[0], b: half[1] })}` : ""}${goals.length ? ` ${t("Tore: {g}.", { g: goals.join(", ") })}` : ""}`;
}

/** The answer, or null when the question wants more than a fact (then the AI answers with the data). */
export async function sportDirect(q: string, f: Fetcher = fetch, now = new Date()): Promise<string | null> {
  if (!asksFootball(q) || /\b(?:warum|wieso|weshalb|besser|beste[rn]?|meinst|glaubst|prognose|tipp|chancen?|wird .* gewinnen|erkläre?)\b/i.test(q)) return null;
  try {
    const league = LEAGUE.find(([re]) => re.test(q)), table = /\btabelle\w*|\btabellenplatz\b|\b(?:welche[mnr]?|auf) platz\b|\bwie viele punkte\b/i.test(q);
    const team = CLUB.test(q) ? await findTeam(q, f) : null;
    if (table) {
      const [, code, name] = league ?? LEAGUE[2], rows = await get<Row[]>(`getbltable/${code}/${season(now)}`, f), i = team ? rows.findIndex((r) => r.teamInfoId === team.id) : -1;
      if (!rows.length || (team && i < 0)) return null;
      if (team) { const r = rows[i]; return t("{t} steht auf Platz {p} der {l}: {n} Punkte nach {m} Spielen, {g}:{o} Tore.", { t: r.teamName, p: i + 1, l: name, n: r.points, m: r.matches, g: r.goals, o: r.opponentGoals }) + (i > 0 ? ` ${t("Vorn ist {f} mit {n} Punkten.", { f: rows[0].teamName, n: rows[0].points })}` : ""); }
      return `${name}:\n${rows.slice(0, /ganze|komplett|alle/i.test(q) ? 20 : 8).map((r, k) => `${k + 1}. ${r.teamName} – ${r.points} ${t("Punkte")}`).join("\n")}`;
    }
    if (team) {
      const all = (await get<M[]>(`getmatchesbyteamid/${team.id}/8/8`, f)).filter((m) => m.matchDateTimeUTC).sort((a, b) => at(a) - at(b)), n = now.getTime();
      const live = all.find((m) => !m.matchIsFinished && at(m) <= n && n - at(m) < 170 * 60_000), last = all.filter((m) => m.matchIsFinished).at(-1), next = all.find((m) => !m.matchIsFinished && at(m) > n);
      const past = /\b(?:letzte[sn]?|zuletzt|gestern|gespielt|gewonnen|verloren|ausgegangen|ergebnis|war|hat|haben)\b/i.test(q), future = /\b(?:nächste[sn]?|wann|morgen|gegen wen|gegner|heute|spielt|spielen|anpfiff)\b/i.test(q);
      if (live && !/letzte|nächste/i.test(q)) { const g = live.goals?.filter((x) => typeof x.scoreTeam1 === "number").at(-1); return t("Es läuft gerade: {a} – {b} {x}:{y} (Anpfiff {z} Uhr, der Stand kann einige Minuten verzögert sein).", { a: live.team1.teamName, b: live.team2.teamName, x: g?.scoreTeam1 ?? 0, y: g?.scoreTeam2 ?? 0, z: clock(live) }); }
      if (past && last && !(future && /\bnächste|\bmorgen\b|\bheute\b/i.test(q))) return lastText(team, last);
      if (future && next) { const home = next.team1.teamId === team.id, soon = day(at(next)) === day(now) ? t("heute") : null; return (/\bheute\b/i.test(q) && !soon ? t("Heute spielt {t} nicht.", { t: team.name }) + " " : "") + t("{t} spielt als Nächstes {d} um {z} Uhr {w} ({c}).", { t: team.name, d: soon ?? t("am {d}", { d: date(next) }), z: clock(next), w: home ? t("zu Hause gegen {o}", { o: next.team2.teamName }) : t("bei {o}", { o: next.team1.teamName }), c: cup(next) }); }
      return null;
    }
    if (league) {
      const [, code, name] = league, cur = (await get<M[]>(`getmatchdata/${code}`, f)).filter((m) => m.matchDateTimeUTC), k = cur[0]?.group?.groupOrderID ?? 0;
      const before = !cur.some((m) => m.matchIsFinished) && k > 1 ? await get<M[]>(`getmatchdata/${code}/${season(now)}/${k - 1}`, f) : [], all = [...before, ...cur], done = all.filter((m) => m.matchIsFinished);
      const wanted = /\bgestern\b/i.test(q) ? -1 : /\bheute\b/i.test(q) ? 0 : /\bmorgen\b/i.test(q) ? 1 : null;
      if (wanted !== null) {
        const d = day(now.getTime() + wanted * 86_400_000), hit = all.filter((m) => day(at(m)) === d), word = wanted < 0 ? t("Gestern") : wanted ? t("Morgen") : t("Heute");
        if (hit.length) return `${word} (${name}):\n${hit.map(line).join("\n")}`;
        const nx = all.find((m) => !m.matchIsFinished && at(m) > now.getTime());
        return [wanted < 0 ? t("Gestern gab es kein Spiel in der {l}.", { l: name }) : t("{w} ist kein Spiel in der {l}.", { w: word, l: name }), done.length ? `${t("Zuletzt ({g}):", { g: done.at(-1)!.group?.groupName ?? "" })}\n${done.map(line).join("\n")}` : "", nx ? t("Weiter geht es am {d} um {z} Uhr.", { d: date(nx), z: clock(nx) }) : ""].filter(Boolean).join("\n");
      }
      if (/\b(?:ergebnisse?|spieltag|gewonnen|gespielt|spiele|letzte[rn]?)\b/i.test(q)) { const show = done.length && !/nächste/i.test(q) ? done : cur; return show.length ? `${name}, ${show[0].group?.groupName ?? ""}:\n${show.map(line).join("\n")}` : null; }
    }
    return null;
  } catch { return null; }
}
